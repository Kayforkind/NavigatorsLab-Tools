/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { VitePWA } from 'vite-plugin-pwa';

// base './' keeps every asset URL relative, so the same dist/ works at a site
// root, under /tools/ on navigatorslab.com, AND on a GitHub Pages project
// subpath (/user.github.io/repo/) — one build, three homes.
const base = process.env.VITE_BASE ?? './';

export default defineConfig({
  base,
  plugins: [
    /* Meta CSP in every page: GitHub Pages (the mirror host) cannot send HTTP
     * headers, so the policy ships inside the HTML. On navigatorslab.com the
     * worker's header CSP also applies — identical policy, so no change. */
    {
      name: 'meta-csp',
      transformIndexHtml() {
        const csp =
          "default-src 'none'; script-src 'self' 'wasm-unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; " +
          "img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self' data:; manifest-src 'self'; " +
          "connect-src 'self' blob: data: https://api.pwnedpasswords.com; " +
          "worker-src 'self' blob:; child-src 'self' blob:; form-action 'none'; base-uri 'none'";
        return [
          {
            tag: 'meta',
            attrs: { 'http-equiv': 'Content-Security-Policy', content: csp },
            injectTo: 'head-prepend' as const,
          },
        ];
      },
    },
    VitePWA({
      registerType: 'autoUpdate',
      // Everything below is covered by workbox's globPatterns; the heavy OCR
      // engines (tess/tessdata, ~25 MB) are deliberately left OUT of the
      // precache — they are fetched on first OCR use and held by the runtime
      // NetworkFirst rule, so install stays fast and the SW activates on the
      // first visit even on slow connections.
      manifest: {
        name: 'NavigatorsLab Tools — private, in-browser utilities',
        short_name: 'NL Tools',
        description:
          'Twenty-four free projects that run on your device: in-browser tools (photo GPS strip, image shrink, scan clean, PDF sign/edit/organize, receipts, OCR, QR, diff, stats, metadata, audio, invoices, rename, print prep, password breach check), Reimagine (redesign any HTML page from its own content), plus PDF Studio, Design Health, Skill Slice, liecatchers, Book Guide MCP, Data Insights and Iron Axe: Legacy. No uploads.',
        theme_color: '#0b0f17',
        background_color: '#0b0f17',
        display: 'standalone',
        id: '/tools/',
        start_url: '/tools/',
        scope: '/tools/',
        icons: [
          { src: './pwa-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: './pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: './pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        // supporting OSes can offer "open with → NavigatorsLab Tools" for images;
        // exif.html consumes them via launchQueue (all processing stays local)
        file_handlers: [
          {
            action: './exif.html',
            accept: {
              'image/jpeg': ['.jpg', '.jpeg'],
              'image/png': ['.png'],
              'image/webp': ['.webp'],
            },
          },
        ],
        // (informational) images can also be routed to the QR decoder the same way
      },
      workbox: {
        // Precache static hashed JS/CSS/icons/manifests, while serving HTML via
        // NetworkFirst runtimeCaching below so fresh deploys (including local-RAM
        // ?handoff=1 tool chaining) take effect on the very first visit while still
        // working offline in Airplane Mode after a single visit.
        globPatterns: ['**/*.{js,css,svg,png,woff2,mjs,webmanifest,json,gz,wasm,txt}'],
        // Heavy lazy-loaded engines + dev fixtures are fetched at first use and
        // held by the runtime NetworkFirst rule below — precaching them made
        // first-visit install ~58 MB and the SW activate slowly on real
        // networks (offline-pwa e2e flaked against production).
        globIgnores: ['**/tess/**', '**/tessdata/**', '**/lamejs/**', '**/fx/**', '**/shots/**', '**/videos/**', 'reimagine.html', 'seo/**', '**/*.html'],
        maximumFileSizeToCacheInBytes: 12 * 1024 * 1024,
        navigateFallback: null,
        ignoreURLParametersMatching: [/./],
        runtimeCaching: [
          {
            urlPattern: ({ request, url }) => request.mode === 'navigate' && url.origin === self.location.origin,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'nl-tools-pages-v2',
              networkTimeoutSeconds: 3,
              matchOptions: { ignoreSearch: true },
            },
          },
          {
            urlPattern: ({ url }) => url.origin === self.location.origin,
            handler: 'NetworkFirst',
            options: { cacheName: 'nl-tools-runtime' },
          },
        ],
      },
    }),
  ],
  build: {
    rollupOptions: {
      input: {
        index: resolve(__dirname, 'index.html'),
        exif: resolve(__dirname, 'exif.html'),
        shrink: resolve(__dirname, 'shrink.html'),
        scan: resolve(__dirname, 'scan.html'),
        sign: resolve(__dirname, 'sign.html'),
        receipts: resolve(__dirname, 'receipts.html'),
        metadata: resolve(__dirname, 'metadata.html'),
        audio: resolve(__dirname, 'audio.html'),
        invoice: resolve(__dirname, 'invoice.html'),
        rename: resolve(__dirname, 'rename.html'),
        printprep: resolve(__dirname, 'printprep.html'),
        ocr: resolve(__dirname, 'ocr.html'),
        qr: resolve(__dirname, 'qr.html'),
        pdfpages: resolve(__dirname, 'pdfpages.html'),
        textdiff: resolve(__dirname, 'textdiff.html'),
        textstats: resolve(__dirname, 'textstats.html'),
        reimagine: resolve(__dirname, 'reimagine.html'),
        agents: resolve(__dirname, 'agents.html'),
        status: resolve(__dirname, 'status.html'),
        detail: resolve(__dirname, 'detail.html'),
        breachcheck: resolve(__dirname, 'breachcheck.html'),
      },
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
