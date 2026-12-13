/* In-app changelog: versions newest-first. Bump VERSION when shipping user-visible
 * changes; returning users get a "what's new" toast listing entries newer than
 * the last version they saw. localStorage only — no analytics, as always. */
export const VERSION = '2.0.0';

interface Entry {
  version: string;
  date: string;
  items: string[];
}

export const CHANGELOG: Entry[] = [
  {
    version: '2.0.0',
    date: 'December 2026',
    items: [
      '🧪 New: Six Testing & QA cleanroom sandboxes added — Playwright Trace Forensics, A11y Tree Diff, Webhook & Idempotency Harness, Migration Rig, Contract Harness, and Flake Radar',
      '🧭 Unified Catalog: Browsing moves directly to navigatorslab.com/#catalog while every tool keeps its dedicated standalone page, telemetry, and MCP support',
    ],
  },
  {
    version: '1.9.0',
    date: 'September 2026',
    items: [
      '🔐 New: Password Breach Checker — check any password against 800M+ breached credentials. K-anonymous: only 5 SHA-1 characters leave the browser; the password itself never does',
    ],
  },
  {
    version: '1.8.0',
    date: 'September 2026',
    items: [
      '📋 New: Copy sits beside every Download — cleaned photos, QR PNGs, OCR CSVs and Text Stats (as Markdown) go straight to the clipboard',
      '↩️ New: undo & redo in PDF Pages, on Ctrl+Z / Ctrl+Shift+Z and buttons — deleting a page is reversible now',
      '💾 New: your work survives a refresh — the invoice draft and next invoice number, the last six signatures, the QR session gallery and your reading goal all stay on your device',
      '🔍 New: hold-to-compare in Image Shrinker — press and hold to see the original while you judge the shrunk version',
      '⌨️ New: press ? on any page for a keyboard cheat-sheet (Esc closes it; g then h / a / s jump to hub / agents / status)',
      '🔊 New: screen readers now hear results — one polite live region per page announces every output and every error',
    ],
  },
  {
    version: '1.7.0',
    date: 'September 2026',
    items: [
      '🖼️ New: the library now features every public Kayforkind project — 23 cards across 10 rails (Privacy, Documents, Money, Images, Media, Files, Design, Agents, Intelligence, Games)',
      '📜 New: PDF Studio — the full client-side PDF editor (edit text inside PDFs, OCR, sign, redact, on-device AI) — now featured in the library with its own detail page',
      '🤖 New: Agents rail — Skill Slice, liecatchers and Book Guide MCP; 📡 Data Insights; 🪓 Iron Axe: Legacy (Godot 4)',
      '🩺 New: Design Health joins the Design rail — 18 deterministic HTML quality checks',
      '🔗 Fixed: card links on the hub were 404ing on production (absolute page URLs were double-prefixed) — every card now resolves',
      '📊 Hub copy, OG art and the PWA manifest now say twenty-three',
    ],
  },
  {
    version: '1.6.0',
    date: 'September 2026',
    items: [
      '🎬 New: the hub is now a streaming-style library — billboard spotlight, category rows with poster art, hover previews',
      '📖 New: a dedicated detail page for every tool (with /p/<id> deep links): what it does, features, how it works, verification, related tools',
      '🖼️ New: real in-action screenshots as poster art for all 16 tools',
      '🩺 Fixed: grid cards stayed invisible past the first scroll on the old hub (lost scroll-reveal observer)',
      '🩺 Fixed: deep links with query params (qr.html?text=…, detail.html?id=…) were hijacked by the offline service worker on repeat visits',
    ],
  },
  {
    version: '1.5.0',
    date: 'September 2026',
    items: [
      '🧰 New: every tool has its own full product repo — the real tool runs free on each repo\'s GitHub Pages (demo.html), with in-depth READMEs and in-task screenshots',
      '🩺 New: live Pages-deployment + "live check" badges on every per-tool repo README, refreshed by the weekly production watch',
      '🤖 Automation: per-tool repos regenerate and push from CI on every catalog change, with a job summary',
      '🎨 New: Reimagine — redesign any HTML page in 17 directions from its own content (lives at /reimagine/)',
      '🎨 New: Design category chip on the hub',
    ],
  },
  {
    version: '1.4.3',
    date: 'September 2026',
    items: [
      '🔗 New: pretty short links — navigatorslab.com/QR-Studio and 14 more',
      '🩺 New: live status page — every tool verified against production, weekly',
      '🎵 Audio: MP3 export now byte-verified in end-to-end tests',
    ],
  },
  {
    version: '1.4.0',
    date: 'September 2026',
    items: [
      '🤖 New: Agent Mode — MCP endpoint (POST /tools/mcp) for AI agents',
      '🔗 New: deep-link parameters on every tool (?text=, ?url=, ?format=…)',
      '📚 New: llms.txt + llms-full.txt + a full Agent Mode reference page',
      '🎨 Visual: aurora hero, glowing tool cards, scroll-reveal animations',
    ],
  },
  {
    version: '1.2.0',
    date: 'September 2026',
    items: [
      '📑 New: PDF Pages — reorder, rotate, delete, extract & merge PDF pages',
      '🔬 New: Text Diff — word-level comparison for contracts and drafts',
      '📊 New: Text Stats — words, reading time, readability, keywords',
      '✂️ Fixed: crop dragging in Scan Cleaner now works on touch and never fights page scroll',
      '⚡ Faster first paint on the PDF tools',
      '🌍 The hub now speaks English, Türkçe, and Deutsch (selector in the header)',
    ],
  },
  {
    version: '1.1.0',
    date: 'September 2026',
    items: [
      '🔢 New: Receipt OCR → CSV — on-device Tesseract, editable totals',
      '🖼️ Each tool got its own social preview image',
    ],
  },
];

const KEY = 'nl-seen-version';

/** entries newer than the last version this browser saw */
export function whatsNew(): Entry[] {
  try {
    const seen = localStorage.getItem(KEY);
    if (!seen) return []; // first visit: no toast, they'll discover the hub
    return CHANGELOG.filter((e) => compare(e.version, seen) > 0);
  } catch {
    return [];
  }
}

export function markSeen(version: string = VERSION): void {
  try { localStorage.setItem(KEY, version); } catch { /* private mode */ }
}

/** semantic-ish comparison: "1.2.0" vs "1.1.0" → >0 */
function compare(a: string, b: string): number {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d;
  }
  return 0;
}
