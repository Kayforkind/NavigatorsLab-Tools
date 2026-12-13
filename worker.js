/* Edge worker for navigatorslab.com/tools — serves the static suite from the
 * ASSETS binding and stamps the security policy onto EVERY response, so the
 * headers we assert in scripts/security.cjs are exactly what production sends. */
import { resolvePrettyTarget } from './mcp.ts';
const CSP =
  "default-src 'none'; script-src 'self' 'wasm-unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; " +
  "img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self' data:; manifest-src 'self'; " +
  "connect-src 'self' blob: data: https://api.pwnedpasswords.com; " +
  "worker-src 'self' blob:; child-src 'self' blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
const SW_CSP = "default-src 'self'; script-src 'self'; connect-src 'self'";

import { handleRpc } from './mcp.ts';

const HEADERS = {
  'content-security-policy': CSP,
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'no-referrer',
  'cross-origin-opener-policy': 'same-origin',
  'cross-origin-resource-policy': 'same-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'x-dns-prefetch-control': 'off',
};

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj) + '\n', {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

/** Strict same-origin allow-list for the MCP endpoint (DNS-rebinding defense). */
const MCP_ALLOWED_ORIGINS = new Set([
  'https://navigatorslab.com',
  'https://www.navigatorslab.com',
]);

/** Best-effort per-IP rate limit for the free public MCP endpoint.
 * Lives in isolate memory (resets on eviction, per-colo) — not a hard
 * guarantee, but it makes naive floods of the compute tools expensive. */
const RATE = new Map();
const RATE_LIMIT = 30;            // requests…
const RATE_WINDOW_MS = 60_000;    // …per minute per IP

const SUB_RATE = new Map();
const SUB_LIMIT = 10;
const SUB_WINDOW_MS = 600_000;

function geoFromRequest(request) {
  const cf = request.cf || {};
  const city = String(request.headers.get('cf-ipcity') || cf.city || '').trim();
  const region = String(request.headers.get('cf-region') || cf.region || '').trim();
  const country = String(request.headers.get('cf-ipcountry') || cf.country || '').trim().toUpperCase();
  if (!country || country === 'XX' || country === 'T1') return null;
  const parts = [];
  if (city) parts.push(city);
  if (region && region.toLowerCase() !== city.toLowerCase()) parts.push(region);
  if (parts.length > 0) {
    parts.push(country);
    return parts.join(', ');
  }
  try {
    const names = new Intl.DisplayNames(['en'], { type: 'region' });
    return names.of(country) || country;
  } catch {
    return country;
  }
}

function cleanText(raw, minLen, maxLen) {
  if (typeof raw !== 'string') return null;
  const s = raw.replace(/[\u0000-\u001F<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLen);
  return s.length >= minLen ? s : null;
}

function cleanEmail(raw) {
  if (typeof raw !== 'string') return null;
  const e = raw.trim().toLowerCase();
  if (e.length < 6 || e.length > 254 || /\s/.test(e)) return null;
  const parts = e.split('@');
  if (parts.length !== 2) return null;
  const [local, domain] = parts;
  if (!local || local.length > 64) return null;
  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local)) return null;
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(domain)) return null;
  if (domain.endsWith('.invalid') || domain.endsWith('.test')) return null;
  return e;
}

async function handleSubscribe(request, env) {
  if (request.method === 'GET') {
    return json({ ok: true, suggestedLocation: geoFromRequest(request) }, 200);
  }
  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405);
  }
  const origin = request.headers.get('origin');
  if (origin && !MCP_ALLOWED_ORIGINS.has(origin) && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
    return json({ error: 'Origin not allowed' }, 403);
  }
  const len = Number(request.headers.get('content-length') || 0);
  if (len > 16_384) {
    return json({ error: 'Request body too large' }, 413);
  }
  const ip = request.headers.get('cf-connecting-ip') || 'unknown';
  const now = Date.now();
  const win = SUB_RATE.get(ip);
  if (!win || now > win.reset) {
    SUB_RATE.set(ip, { count: 1, reset: now + SUB_WINDOW_MS });
  } else if (++win.count > SUB_LIMIT) {
    return json({ error: 'Too many signup attempts — please wait a few minutes.' }, 429);
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Send JSON: { name, email, location }' }, 400);
  }
  if (body && typeof body.company_fax === 'string' && body.company_fax.trim() !== '') {
    return json({ ok: true, created: false }, 200);
  }
  const email = cleanEmail(body && body.email);
  if (!email) return json({ error: 'Please enter a valid email address.' }, 400);
  const name = cleanText(body && body.name, 2, 80);
  if (!name) return json({ error: 'Please enter your name (at least 2 characters).' }, 400);
  const location = cleanText(body && body.location, 2, 100);
  if (!location) return json({ error: 'Please enter your city or country.' }, 400);
  const safeSource = cleanText(body && body.source, 2, 40) || 'navigatorslab-tools';
  const detectedGeo = geoFromRequest(request) || undefined;
  const marketingConsent = !(body && body.marketingConsent === false);
  const kv = env && env.STORE_KV;
  if (!kv) {
    return json({ error: 'Subscriber store unavailable.' }, 503);
  }
  let store = { subscribers: [] };
  try {
    const raw = await kv.get('subscribers.json', 'text');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.subscribers)) store = parsed;
    }
  } catch {
    store = { subscribers: [] };
  }
  let created = false;
  const existing = store.subscribers.find((s) => s && s.email === email);
  if (existing) {
    existing.name = name;
    existing.location = location;
    if (detectedGeo) existing.detectedGeo = detectedGeo;
    existing.marketingConsent = marketingConsent;
    existing.tags = [...new Set([...(existing.tags || []), 'Developer tooling'])];
    existing.updatedAt = now;
    if (!existing.source) existing.source = safeSource;
  } else {
    created = true;
    store.subscribers.push({
      email,
      name,
      location,
      detectedGeo,
      marketingConsent,
      tags: ['Developer tooling'],
      addedAt: now,
      source: safeSource,
    });
  }
  await kv.put('subscribers.json', JSON.stringify(store));
  return json({ ok: true, created, total: store.subscribers.length }, 200);
}

/** Handle one MCP JSON-RPC POST (stateless; GET/SSE unsupported by design). */
async function handleMcp(request) {
  if (request.method === 'GET') {
    return new Response('Method Not Allowed — POST JSON-RPC 2.0 messages here', {
      status: 405,
      headers: { allow: 'POST', 'content-type': 'text/plain; charset=utf-8' },
    });
  }
  if (request.method !== 'POST') {
    return json({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid Request: use POST' } }, 405);
  }
  const origin = request.headers.get('origin');
  // Origin policy: browsers always send Origin (must be allow-listed); absent
  // Origin = a non-browser agent (curl, MCP client) — allowed, but subject to
  // the same body cap + rate limit below. Nothing here is stateful or authed
  // because everything is stateless local compute over caller-supplied text.
  if (origin && !MCP_ALLOWED_ORIGINS.has(origin)) {
    return json({ jsonrpc: '2.0', id: null, error: { code: -32001, message: 'Origin not allowed' } }, 403);
  }
  /* ---- abuse guards: this is a free public endpoint ---- */
  const len = Number(request.headers.get('content-length') || 0);
  if (len > 1_000_000) {
    return json({ jsonrpc: '2.0', id: null, error: { code: -32000, message: 'Request body too large (1 MB cap)' } }, 413);
  }
  const ip = request.headers.get('cf-connecting-ip') || 'unknown';
  const now = Date.now();
  const win = RATE.get(ip);
  if (!win || now > win.reset) {
    RATE.set(ip, { count: 1, reset: now + RATE_WINDOW_MS });
  } else if (++win.count > RATE_LIMIT) {
    return json({ jsonrpc: '2.0', id: null, error: { code: -32002, message: `Rate limit exceeded (${RATE_LIMIT} requests per minute)` } }, 429);
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }, 400);
  }
  const { status, json: out } = handleRpc(body);
  return out === null ? new Response(null, { status: 202 }) : json(out, status);
}

const TOOLS_SEO_SLUGS = new Set([
  'remove-exif-metadata',
  'strip-pdf-metadata',
  'compress-images-offline',
  'sign-document-offline',
  'ocr-receipt-locally',
  'merge-split-pdf-pages',
  'trim-audio-offline',
  'generate-invoice-pdf',
  'create-qr-code-offline',
  'compare-text-diff-offline',
]);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    /* ---- Forward root `/` & `/index.html` (including query-string variants) to navigatorslab-home ---- */
    if ((url.pathname === '/' || url.pathname === '/index.html') && env && env.HOME_WORKER) {
      return env.HOME_WORKER.fetch(request);
    }

    /* ---- MCP endpoint for AI agents (Model Context Protocol) ---- */
    if (url.pathname === '/tools/mcp' || url.pathname === '/tools/mcp/') {
      const mcpRes = await handleMcp(request);
      const h = new Headers(mcpRes.headers);
      for (const [k, v] of Object.entries(HEADERS)) h.set(k, v);
      return new Response(mcpRes.body, { status: mcpRes.status, statusText: mcpRes.statusText, headers: h });
    }

    /* ---- Legacy unverified subscribe endpoints permanently closed (410 Gone) ---- */
    if (
      url.pathname === '/tools/subscribe' ||
      url.pathname === '/tools/subscribe/' ||
      url.pathname === '/subscribe' ||
      url.pathname === '/subscribe/'
    ) {
      return new Response(
        JSON.stringify({
          ok: false,
          error: 'Deprecated endpoint. Use https://navigatorslab.com/apps/subscribe with Turnstile verification.',
        }),
        {
          status: 410,
          headers: {
            'content-type': 'application/json; charset=utf-8',
            'cache-control': 'no-store',
            'x-robots-tag': 'noindex',
            'x-content-type-options': 'nosniff',
          },
        },
      );
    }

    /* ---- Canonicalize /tools (no trailing slash) -> /tools/ so subpath PWA scope matches ---- */
    if (url.pathname === '/tools') {
      return Response.redirect(url.origin + '/tools/' + url.search, 301);
    }

    // map pretty paths: /tools/<id> -> /tools/<id>.html (and /tools -> /tools/index.html).
    // assets run with html_handling:none, so this worker owns all URL normalization.
    let assetPath = url.pathname.replace(/\/+$/, ''); // drop trailing slashes
    const lowerPath = assetPath.toLowerCase();
    if (
      lowerPath === '/about' ||
      lowerPath === '/about-us' ||
      lowerPath === '/aboutus' ||
      lowerPath === '/about_us'
    ) {
      return new Response(null, {
        status: 301,
        headers: {
          location: 'https://insights.navigatorslab.com/about',
          'cache-control': 'public, max-age=3600',
        },
      });
    }
    if (
      lowerPath === '/contact' ||
      lowerPath === '/contact-us' ||
      lowerPath === '/privacy' ||
      lowerPath === '/terms'
    ) {
      const target = lowerPath === '/contact-us' ? '/contact' : lowerPath;
      return new Response(null, {
        status: 302,
        headers: {
          location: `https://insights.navigatorslab.com${target}`,
          'cache-control': 'public, max-age=3600',
        },
      });
    }
    if (assetPath === '/tools' || assetPath === '') assetPath = '/tools/index.html';
    else if (assetPath === '/llms.txt') assetPath = '/tools/llms.txt'; // site-root alias for agents
    else if (assetPath === '/llms-full.txt') assetPath = '/tools/llms-full.txt';
    else if (assetPath === '/status' || assetPath === '/status.html') assetPath = '/tools/status.html';
    else if (/^\/p\/[A-Za-z0-9-]+$/.test(assetPath)) {
      // library deep link: /p/<tool-id> -> the tool's detail page (?id=…)
      return new Response(null, { status: 301, headers: { location: `/tools/detail.html?id=${assetPath.slice(3)}`, 'cache-control': 'public, max-age=86400' } });
    }
    else if (!assetPath.startsWith('/tools/')) {
      // Pretty tool URLs at the site root: /QR-Studio, /qr, /Photo-Privacy-Kit…
      // 301 to the canonical /tools/<id>.html (which is what the funnel repos
      // and search results should index). External tools (Reimagine, at
      // /reimagine/) 301 to their own path.
      const pretty = assetPath.replace(/^\//, '');
      const target = resolvePrettyTarget(pretty);
      if (target) {
        return new Response(null, { status: 301, headers: { location: target, 'cache-control': 'public, max-age=86400' } });
      }
      assetPath = '/tools/' + pretty;
    }
    else {
      const tail = assetPath.slice('/tools/'.length);
      const bareTail = tail.replace(/\.html$/i, '');
      if (TOOLS_SEO_SLUGS.has(bareTail)) {
        if (url.pathname.endsWith('/') || tail.endsWith('.html')) {
          return Response.redirect(`${url.origin}/tools/${bareTail}${url.search}`, 301);
        }
        assetPath = `/tools/seo/${bareTail}.html`;
      } else if (tail && !tail.includes('.')) {
        assetPath = `/tools/${tail}.html`;
      }
    }

    const asset = await env.ASSETS.fetch(new Request(new URL(assetPath, url.origin), request));
    const res = new Response(asset.body, asset);
    const headers = new Headers(res.headers);
    for (const [k, v] of Object.entries(HEADERS)) headers.set(k, v);
    // Isolate Workbox Service Worker script CSP & disable stale SW caching
    if (assetPath === '/tools/sw.js' || assetPath === '/sw.js' || assetPath === '/tools/registerSW.js') {
      headers.set('content-security-policy', SW_CSP);
      headers.set('cache-control', 'no-cache, no-store, must-revalidate');
    }
    if (assetPath.startsWith('/tools/seo/')) {
      headers.set('cache-control', 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400');
    } else if (assetPath.startsWith('/tools/downloads/') && assetPath.endsWith('.zip')) {
      headers.set('cache-control', 'public, max-age=3600');
      headers.set('content-type', 'application/zip');
    } else if (assetPath.endsWith('.html')) {
      headers.set('cache-control', 'public, max-age=0, must-revalidate');
    }
    // shields.io endpoint badges must flip colors fast after a prod-watch run
    if (url.pathname.startsWith('/tools/badge-')) headers.set('cache-control', 'public, max-age=300');
    // text docs (llms.txt, robots, etc.) must declare UTF-8 so agents parse them right
    const ct = headers.get('content-type');
    if (ct && ct.startsWith('text/') && !ct.includes('charset')) headers.set('content-type', ct + '; charset=utf-8');
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
  },
};
