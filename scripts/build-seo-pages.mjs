#!/usr/bin/env node
/**
 * Generate 10 statically prerendered, zero-JS, CSP-compliant task-intent SEO
 * landing pages inside dist/seo/<slug>.html for https://navigatorslab.com/tools/<slug>.
 * Combined with the 15 PDF Studio task pages, this gives NavigatorsLab 25 static
 * zero-upload task landing pages on the apex domain.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const BASE = 'https://navigatorslab.com/tools';

export const TOOLS_SEO_PAGES = [
  {
    slug: 'remove-exif-metadata',
    target: '/tools/exif.html',
    kicker: 'ZERO-UPLOAD PHOTO PRIVACY',
    h1: 'Remove EXIF GPS & Camera Metadata from Photos Offline',
    title: 'Remove EXIF GPS Metadata from Photos Offline (0 Uploads) — NavigatorsLab',
    desc: 'Strip hidden GPS coordinates, phone model, serial numbers, and timestamps from JPG, PNG, and WebP photos in local browser RAM. Zero uploads, batch ZIP export, SHA-256 verification.',
    lead: 'Every smartphone photo silently embeds exact latitude/longitude coordinates, camera model, lens metadata, and capture timestamps. Inspect every hidden field and strip it across unlimited photos in one click — 0 bytes ever touch a server.',
    steps: [
      'Open Photo Privacy Kit and drop any number of JPG, PNG, or WebP photos (or press Ctrl+V to paste a screenshot).',
      'Inspect detected GPS coordinates, camera model, and timestamp leaks immediately inside your browser tab.',
      'Click "Strip metadata & download all" (or export as a single .zip) and optionally verify SHA-256 fingerprints.',
    ],
    faqs: [
      ['Does removing EXIF metadata reduce photo resolution or visual quality?', 'No. Photo Privacy Kit removes EXIF, XMP, and IPTC metadata blocks cleanly without shrinking resolution or adding watermarks.'],
      ['Can I verify my photos are not uploaded anywhere?', 'Yes. NavigatorsLab Tools enforces a strict Content-Security-Policy (connect-src blocks external file uploads) and works fully offline after loading.'],
      ['Can I batch-scrub 50 vacation photos at once?', 'Yes. Drop an entire folder of photos and download every scrubbed image in one .zip archive locally.'],
      ['What about metadata inside PDFs or Word documents?', 'Use our companion Metadata Checker (/tools/strip-pdf-metadata) or PDF Studio (/pdf-studio/remove-pdf-metadata) for documents.'],
    ],
  },
  {
    slug: 'strip-pdf-metadata',
    target: '/tools/metadata.html',
    kicker: 'LOCAL DOCUMENT METADATA INSPECTOR',
    h1: 'Inspect & Strip PDF, Office & Image Metadata Offline',
    title: 'Inspect & Strip PDF, DOCX & Image Metadata Offline — NavigatorsLab',
    desc: 'Audit hidden Author, Company, software version, GPS, and edit-history tags inside PDF, DOCX, XLSX, PPTX, and image files locally in browser RAM.',
    lead: 'Before emailing a proposal, court filing, or vendor spreadsheet, audit what hidden Author names, company templates, file paths, and timestamps are riding inside the file — strictly inside local browser memory.',
    steps: [
      'Launch Metadata Checker and drop any PDF, DOCX, XLSX, PPTX, or image file.',
      'Review every hidden property grouped by risk level (identity, location, device, edit history).',
      'Scrub clean or jump straight into PDF Studio to permanently purge PDF Info/XMP dictionaries.',
    ],
    faqs: [
      ['Which file formats can Metadata Checker inspect offline?', 'PDF, DOCX, XLSX, PPTX (OOXML), JPEG, PNG, and WebP files are parsed 100% locally in your browser.'],
      ['Why is checking document metadata important before sharing externally?', 'Office and PDF files routinely leak internal employee usernames, prior client names from reused templates, and document revision histories.'],
      ['Are my documents sent to a backend analyzer?', 'Never. Binary parsing runs completely in local JavaScript/WASM inside your tab.'],
      ['How do I permanently redact text inside a PDF as well?', 'Open PDF Studio (/pdf-studio/redact-pdf-locally) for 3-pass verified vector redaction plus a downloadable REDACTION_RECEIPT.json certificate.'],
    ],
  },
  {
    slug: 'compress-images-offline',
    target: '/tools/shrink.html',
    kicker: 'PRIVATE BATCH IMAGE COMPRESSOR',
    h1: 'Compress & Resize Images Offline in Your Browser',
    title: 'Compress Images Offline Without Uploading (JPG, PNG, WebP) — NavigatorsLab',
    desc: 'Shrink and resize JPG, PNG, and WebP images locally inside browser memory with live byte-savings preview, WebP conversion, and batch ZIP export.',
    lead: 'Cut multi-megabyte screenshots, product photos, and ID scans down to web-ready kilobytes without uploading private pictures to third-party compression servers.',
    steps: [
      'Open Image Shrinker and drop one or many JPG, PNG, or WebP images.',
      'Set your target max width, quality slider, and output format (WebP, JPEG, or PNG).',
      'Preview exact before/after byte savings and download individual images or a batch .zip locally.',
    ],
    faqs: [
      ['Does Image Shrinker strip hidden GPS EXIF tags automatically?', 'Yes. Re-encoding through local browser canvas naturally strips hidden EXIF GPS and camera serial metadata.'],
      ['Is there a 20-image limit like TinyPNG?', 'No. Compress unlimited images at any resolution strictly in local RAM for free.'],
      ['Can I convert PNG screenshots into smaller WebP files?', 'Yes — choose WebP output for 50–80% smaller payloads on web and documentation pages.'],
      ['Does it work offline?', 'Yes. Once loaded or installed as a PWA, Image Shrinker runs with zero network connection.'],
    ],
  },
  {
    slug: 'sign-document-offline',
    target: '/tools/sign.html',
    kicker: 'ZERO-CLOUD E-SIGN PAD',
    h1: 'Draw & Stamp Signatures on Documents Offline',
    title: 'Sign Documents & Create Transparent Signature PNG Offline — NavigatorsLab',
    desc: 'Draw crisp ink signatures with mouse, trackpad, or touch and export transparent PNGs or stamp directly onto PDFs locally with zero cloud uploads.',
    lead: 'Capture a clean handwritten signature or stamp a PDF in seconds without handing your signature image or legal documents to DocuSign/HelloSign accounts.',
    steps: [
      'Open E-Sign Pad and draw your signature with pen, trackpad, or finger (choose black, navy, or blue ink).',
      'Download a clean transparent PNG signature or load your PDF right into the page to stamp and date it.',
      'Save the final signed file directly from local browser memory — nothing is ever uploaded.',
    ],
    faqs: [
      ['Can I download just a transparent PNG of my signature?', 'Yes. Export a crisp cropped transparent PNG ready for Word, Google Docs, or PDF Studio.'],
      ['Is my handwritten signature stored in the cloud?', 'Never. Canvas strokes stay exclusively in your browser tab RAM and clear when you close the tab.'],
      ['What if I also need to edit PDF text or fill form boxes?', 'Use PDF Studio (/pdf-studio/sign-pdf-offline) for full multi-page PDF editing, form filling, redaction, and signing.'],
      ['Does it work on mobile touch screens?', 'Yes, smooth vector-interpolated ink strokes work cleanly on phones, tablets, and styluses.'],
    ],
  },
  {
    slug: 'ocr-receipt-locally',
    target: '/tools/ocr.html',
    kicker: 'LOCAL WASM RECEIPT OCR → CSV',
    h1: 'Scan & OCR Receipts to CSV Locally Offline',
    title: 'OCR Receipts & Images to Text/CSV Offline (Local WASM) — NavigatorsLab',
    desc: 'Extract text, dates, merchant totals, and line items from receipt photos and screenshots using local browser Tesseract WASM — zero cloud OCR uploads.',
    lead: 'Turn stacks of expense receipts and scanned screenshots into copyable text and expense-ready CSV rows locally in your browser without sending financial records to cloud OCR APIs.',
    steps: [
      'Launch Receipt OCR and drop receipt photos, scans, or pasted screenshots.',
      'Local Tesseract WebAssembly extracts text right inside your browser tab.',
      'Review extracted text and totals, copy to clipboard, or export structured CSV locally.',
    ],
    faqs: [
      ['Do my financial receipts get sent to OpenAI or Google Vision?', 'No. All OCR inference executes on-device via Tesseract compiled to WebAssembly.'],
      ['Can I scan multiple receipts in one batch?', 'Yes — drop multiple photos and export combined text or CSV output locally.'],
      ['Can I bundle the same receipt images into a single PDF for reimbursement?', 'Yes — open Receipts-to-PDF (/tools/receipts.html) to pack receipt images into a neat expense PDF locally.'],
      ['Is there any monthly scan quota?', 'Zero quotas, zero accounts, 100% free MIT open-source software.'],
    ],
  },
  {
    slug: 'merge-split-pdf-pages',
    target: '/tools/pdfpages.html',
    kicker: 'INSTANT LOCAL PDF PAGE ORGANIZER',
    h1: 'Merge, Split, Rotate & Reorder PDF Pages Offline',
    title: 'Merge, Split & Reorder PDF Pages Offline (Free, No Uploads) — NavigatorsLab',
    desc: 'Fast, lightweight browser utility to merge PDFs, extract page ranges, delete unwanted sheets, and rotate sideways scans strictly in local RAM.',
    lead: 'Need to rearrange, combine, or extract pages from a PDF in 10 seconds? Drop your files into PDF Pages for instant visual thumbnail organizing with zero uploads.',
    steps: [
      'Open PDF Pages and drop one or multiple PDF files onto the workspace.',
      'Drag thumbnails to reorder, rotate sideways pages, or uncheck blank sheets.',
      'Download your merged or extracted PDF directly from local browser RAM.',
    ],
    faqs: [
      ['When should I use PDF Pages vs. full PDF Studio?', 'PDF Pages is an ultra-fast organizer for merging, splitting, and rotating; PDF Studio (/pdf-studio/) adds in-place text editing, redaction, signing, forms, and OCR.'],
      ['Are vector fonts and links preserved?', 'Yes. Native pdf-lib page copying keeps text selectable and crisp.'],
      ['Does it support combining multiple PDFs?', 'Yes — drop as many PDFs as you need and reorder pages freely across files.'],
      ['Are files uploaded to Cloudflare or any server?', 'Never. Zero bytes leave your browser.'],
    ],
  },
  {
    slug: 'trim-audio-offline',
    target: '/tools/audio.html',
    kicker: 'LOCAL WAVEFORM AUDIO TRIMMER',
    h1: 'Trim & Cut MP3 / WAV Audio Locally Offline',
    title: 'Trim MP3 & WAV Audio Offline in Browser (Zero Uploads) — NavigatorsLab',
    desc: 'Cut voice memos, podcast clips, and WAV/MP3 recordings visually on a waveform directly inside your browser with fade-in/out and local MP3/WAV export.',
    lead: 'Clip interviews, clean silence off voice memos, or cut podcast segments without waiting to upload gigabyte audio recordings to online trimmers.',
    steps: [
      'Open Audio Trimmer and drop any MP3, WAV, M4A, or OGG file.',
      'Drag start and end handles directly on the visual waveform and audition your exact loop.',
      'Export trimmed WAV or MP3 locally in browser RAM via built-in lamejs encoding.',
    ],
    faqs: [
      ['Can it export directly to MP3 without a server?', 'Yes. Audio Trimmer bundles a local MP3 encoder (lamejs) alongside lossless WAV export right inside your browser.'],
      ['Are private voice notes or client interviews uploaded?', 'Never. Audio decoding and encoding run 100% locally in Web Audio API + JS.'],
      ['Can I add smooth fade-in or fade-out?', 'Yes — apply optional fades before exporting your trimmed clip.'],
      ['Is there a file duration cap?', 'No server upload cap — trim recordings smoothly within your local device RAM.'],
    ],
  },
  {
    slug: 'generate-invoice-pdf',
    target: '/tools/invoice.html',
    kicker: 'PRIVATE FREELANCE INVOICE BUILDER',
    h1: 'Generate Clean PDF Invoices Offline (Zero Account)',
    title: 'Free PDF Invoice Generator Offline (No Account, Zero Watermark) — NavigatorsLab',
    desc: 'Create clean, client-ready PDF invoices with automatic tax, discount, and line-item totals entirely in your browser. Zero accounts, zero cloud billing storage.',
    lead: 'Build crisp, professional freelance or B2B invoices with custom branding, tax rates, and payment terms — generated locally as a vector PDF without storing client rates in a SaaS database.',
    steps: [
      'Open Invoice Generator and enter your business header, client details, and invoice number.',
      'Add line items, quantities, rates, and tax/discount percentages with automatic live math.',
      'Click Download PDF to generate a clean, watermark-free vector invoice locally.',
    ],
    faqs: [
      ['Does Invoice Generator save my client list or rates on a server?', 'No. All invoice fields stay strictly on your own device — zero accounts and zero cloud tracking.'],
      ['Does it add a "Powered by" watermark?', 'Never. Your exported PDF is clean and ready to send straight to clients.'],
      ['Can I customize currency and tax percentages?', 'Yes — configure currency symbol, tax rate, notes, and due dates directly in the builder.'],
      ['Can I sign the generated invoice PDF too?', 'Yes — drop the exported PDF into PDF Studio (/pdf-studio/sign-pdf-offline) or E-Sign Pad if a signature is needed.'],
    ],
  },
  {
    slug: 'create-qr-code-offline',
    target: '/tools/qr.html',
    kicker: 'ZERO-TRACKING QR STUDIO',
    h1: 'Create & Decode QR Codes Offline (No Dynamic Redirects)',
    title: 'Offline QR Code Generator & Scanner (Wi-Fi, vCard, URL) — NavigatorsLab',
    desc: 'Generate permanent static QR codes for URLs, Wi-Fi credentials, vCards, and email offline — zero tracking redirects, zero expiring links, SVG/PNG export.',
    lead: 'Many "free" QR generators wrap your URL inside a tracking redirect that expires after 14 days unless you pay. QR Studio encodes your exact payload directly into a permanent, scannable SVG or PNG offline.',
    steps: [
      'Open QR Studio and pick URL, Wi-Fi network, vCard contact, Email, or plain text mode.',
      'Type your payload (Wi-Fi passwords stay strictly in local browser memory — never transmitted).',
      'Download crisp vector SVG or high-DPI PNG, or drop an existing QR image to decode it locally.',
    ],
    faqs: [
      ['Will my QR codes ever expire?', 'Never. Every code is a direct static ISO QR payload with zero redirect server in the middle.'],
      ['Is it safe to generate a Wi-Fi password QR code here?', 'Yes — QR Studio runs completely offline in browser RAM and never transmits your SSID or password anywhere.'],
      ['Can I also decode an existing QR screenshot to check where it points?', 'Yes. Drop or paste any QR image into QR Studio to inspect its raw URL before visiting it.'],
      ['Can AI agents generate Wi-Fi or vCard QR strings via MCP?', 'Yes — NavigatorsLab Tools exposes pure deterministic QR payload tools over POST /tools/mcp.'],
    ],
  },
  {
    slug: 'compare-text-diff-offline',
    target: '/tools/textdiff.html',
    kicker: 'PRIVATE SIDE-BY-SIDE TEXT & CODE DIFF',
    h1: 'Compare Text, Configs & Code Diff Offline',
    title: 'Compare Text & Code Diff Offline Locally (Zero Uploads) — NavigatorsLab',
    desc: 'Compare two blocks of text, JSON, environment configs, SQL, or legal clauses side-by-side locally in your browser without pasting secrets into online diff tools.',
    lead: 'Never paste production `.env` files, API responses, or proprietary source code into cloud diff sites. Run fast line-level LCS diffs strictly inside local browser RAM.',
    steps: [
      'Open Text Diff and paste Original and Modified text (or drop two local text/code files).',
      'Toggle whitespace or case-sensitivity options to highlight exact additions and removals.',
      'Review unified or split diff output cleanly with zero network traffic.',
    ],
    faqs: [
      ['Is it safe to paste sensitive configs or code into Text Diff?', 'Yes. Diff computation executes 100% locally in your browser tab with a strict CSP blocking outbound uploads.'],
      ['Does it support ignoring whitespace or case changes?', 'Yes — toggle whitespace and case-sensitivity options instantly.'],
      ['Can I also check word counts, readability, and keyword density offline?', 'Yes — open companion Text Stats (/tools/textstats.html) right beside it.'],
      ['How do I diff two PDF documents instead of plain text?', 'Use PDF Studio Compare (/pdf-studio/compare-pdf-offline) for local PDF-to-PDF diffing.'],
    ],
  },
];

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderPage(page) {
  const canonical = `${BASE}/${page.slug}`;
  const launchUrl = `https://navigatorslab.com${page.target}`;
  const siblings = TOOLS_SEO_PAGES.filter((p) => p.slug !== page.slug).slice(0, 6);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: `${page.h1} — NavigatorsLab Tools`,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any modern web browser',
        url: canonical,
        image: 'https://navigatorslab.com/tools/og-image.png',
        description: page.desc,
        isAccessibleForFree: true,
        license: 'https://opensource.org/licenses/MIT',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        author: { '@type': 'Organization', name: 'NavigatorsLab', url: 'https://navigatorslab.com/' },
        codeRepository: 'https://github.com/Kayforkind/NavigatorsLab-Tools',
      },
      {
        '@type': 'FAQPage',
        mainEntity: page.faqs.map(([q, a]) => ({
          '@type': 'Question',
          name: q,
          acceptedAnswer: { '@type': 'Answer', text: a },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'NavigatorsLab', item: 'https://navigatorslab.com/' },
          { '@type': 'ListItem', position: 2, name: 'Browser Tools', item: `${BASE}/` },
          { '@type': 'ListItem', position: 3, name: page.h1, item: canonical },
        ],
      },
    ],
  };

  const ldRaw = JSON.stringify(jsonLd).replace(/</g, '\\u003c');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(page.title)}</title>
  <meta name="description" content="${esc(page.desc)}" />
  <meta name="robots" content="index, follow, max-image-preview:large" />
  <link rel="canonical" href="${esc(canonical)}" />
  <link rel="icon" href="https://navigatorslab.com/favicon.ico" />
  <meta name="theme-color" content="#0b0f17" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="NavigatorsLab" />
  <meta property="og:title" content="${esc(page.title)}" />
  <meta property="og:description" content="${esc(page.desc)}" />
  <meta property="og:url" content="${esc(canonical)}" />
  <meta property="og:image" content="https://navigatorslab.com/tools/og-image.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(page.title)}" />
  <meta name="twitter:description" content="${esc(page.desc)}" />
  <meta name="twitter:image" content="https://navigatorslab.com/tools/og-image.png" />
  <script type="application/ld+json">${ldRaw}</script>
  <style>
    :root{--bg:#0b0f17;--card:#111827;--card2:#0f172a;--ink:#f8fafc;--muted:#94a3b8;--line:rgba(148,163,184,.2);--accent:#38bdf8;--ok:#10b981}
    *{box-sizing:border-box}
    body{margin:0;background:radial-gradient(circle at top left,rgba(16,185,129,.12),transparent 42%),var(--bg);color:var(--ink);font:15px/1.6 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
    a{color:var(--accent);text-decoration:none}
    a:hover{text-decoration:underline}
    .sbar{height:28px;background:#071120;border-bottom:1px solid rgba(148,163,184,.2);font-size:11px;display:flex;align-items:center}
    .sbar-in{max-width:980px;width:100%;margin:0 auto;padding:0 20px;display:flex;align-items:center;gap:6px;overflow-x:auto;scrollbar-width:none;white-space:nowrap}
    .sbar-in::-webkit-scrollbar{display:none}
    .sbar-mark{padding:2px 5px;border-radius:4px;background:rgba(56,189,248,.16);border:1px solid rgba(56,189,248,.35);color:#7dd3fc;font:800 10px/1 ui-monospace,Consolas,monospace}
    .sbar a{color:#94a3b8;font-weight:600;padding:3px 7px;border-radius:5px;border:1px solid transparent}
    .sbar a:hover{color:#f8fafc;background:rgba(255,255,255,.07);text-decoration:none}
    .sbar a.active{color:#5eead4;background:rgba(45,212,191,.14);border-color:rgba(45,212,191,.35)}
    .top{position:sticky;top:0;z-index:20;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 20px;border-bottom:1px solid var(--line);background:rgba(11,15,23,.92);backdrop-filter:blur(10px)}
    .brand{display:flex;align-items:center;gap:10px;font-weight:800;color:var(--ink);font-size:15px}
    .pill-ram{display:inline-flex;align-items:center;gap:7px;padding:4px 10px;border-radius:999px;background:rgba(16,185,129,.14);border:1px solid rgba(16,185,129,.4);color:#34d399;font-size:11.5px;font-weight:700}
    .wrap{max-width:980px;margin:0 auto;padding:28px 20px 64px}
    .crumbs{font-size:12.5px;color:var(--muted);margin-bottom:16px}
    .crumbs a{color:var(--muted)}
    .hero{background:linear-gradient(180deg,rgba(17,24,39,.95),rgba(15,23,42,.92));border:1px solid var(--line);border-radius:16px;padding:28px}
    .kicker{font-size:11px;font-weight:800;letter-spacing:.18em;color:var(--ok);text-transform:uppercase}
    h1{margin:8px 0 12px;font-size:clamp(26px,4vw,38px);line-height:1.15;letter-spacing:-.02em}
    .lead{margin:0 0 20px;color:#cbd5e1;font-size:16px;max-width:74ch}
    .ctas{display:flex;flex-wrap:wrap;gap:12px;margin-bottom:18px}
    .btn{display:inline-flex;align-items:center;gap:8px;padding:12px 18px;border-radius:10px;font-weight:700;font-size:14.5px;border:1px solid var(--line);color:var(--ink);background:rgba(255,255,255,.06);transition:.15s}
    .btn:hover{text-decoration:none;border-color:var(--accent);transform:translateY(-1px)}
    .btn.primary{background:linear-gradient(135deg,#10b981,#059669);border-color:#10b981;color:#042419}
    .btn.secondary{background:rgba(56,189,248,.14);border-color:rgba(56,189,248,.45);color:#e0f2fe}
    .proof-bar{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-top:16px;padding-top:16px;border-top:1px solid var(--line)}
    .proof-item{background:rgba(255,255,255,.03);border:1px solid var(--line);border-radius:10px;padding:10px 12px}
    .proof-item b{display:block;font-size:13px;color:var(--ink)}
    .proof-item span{font-size:12px;color:var(--muted)}
    .grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:18px;margin-top:22px}
    .card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:22px}
    h2{margin:0 0 12px;font-size:20px;letter-spacing:-.01em}
    ol.steps{margin:0;padding-left:20px;display:grid;gap:10px;color:#cbd5e1}
    table{width:100%;border-collapse:collapse;font-size:13.5px}
    th,td{text-align:left;padding:10px 10px;border-bottom:1px solid var(--line)}
    th{color:var(--muted);font-size:11.5px;text-transform:uppercase;letter-spacing:.08em}
    .good{color:#34d399;font-weight:700}
    .bad{color:#fb7185}
    .faq{margin-top:22px;display:grid;gap:10px}
    details{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px 16px}
    summary{cursor:pointer;font-weight:700;color:var(--ink)}
    details p{margin:10px 0 0;color:#cbd5e1;font-size:14px}
    .links-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-top:12px}
    .link-chip{display:block;padding:11px 13px;border-radius:10px;border:1px solid var(--line);background:var(--card2);color:var(--ink);font-size:13.5px;font-weight:600}
    .link-chip:hover{border-color:var(--accent);text-decoration:none}
    footer{margin-top:36px;padding-top:20px;border-top:1px solid var(--line);display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;font-size:12.5px;color:var(--muted)}
  </style>
</head>
<body>
  <nav class="sbar" aria-label="NavigatorsLab Ecosystem">
    <div class="sbar-in">
      <span class="sbar-mark" aria-hidden="true">NL</span>
      <a href="https://navigatorslab.com/">Studio</a>
      <a href="https://navigatorslab.com/pdf-studio/">PDF Studio</a>
      <a class="active" aria-current="page" href="${BASE}/">24 Tools</a>
      <a href="https://insights.navigatorslab.com/">Insights</a>
      <a href="https://predictions.navigatorslab.com/">Predictions</a>
      <a href="https://predictions.navigatorslab.com/challenge">Daily Challenge</a>
    </div>
  </nav>
  <header class="top">
    <a class="brand" href="${BASE}/">NavigatorsLab <span style="color:var(--accent)">Tools</span></a>
    <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
      <span class="pill-ram">● 0 Bytes Uploaded · Local RAM</span>
      <a href="https://navigatorslab.com/pdf-studio/" style="font-size:13px;font-weight:600">PDF Studio</a>
      <a href="https://navigatorslab.com/" style="font-size:13px;font-weight:600">Studio Home</a>
    </div>
  </header>

  <main class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb">
      <a href="https://navigatorslab.com/">NavigatorsLab</a> /
      <a href="${BASE}/">Browser Tools</a> /
      <span>${esc(page.h1)}</span>
    </nav>

    <section class="hero">
      <div class="kicker">${esc(page.kicker)}</div>
      <h1>${esc(page.h1)}</h1>
      <p class="lead">${esc(page.lead)}</p>
      <div class="ctas">
        <a class="btn primary" href="${esc(launchUrl)}">Launch Tool Now (0 Uploads) →</a>
        <a class="btn secondary" href="${BASE}/">Browse All 24 Offline Tools</a>
        <a class="btn" href="https://navigatorslab.com/pdf-studio/redact-pdf-locally">Need PDF Redaction?</a>
      </div>
      <div class="proof-bar">
        <div class="proof-item"><b>Airplane-Mode Safe</b><span>Runs offline in local tab RAM with strict CSP headers.</span></div>
        <div class="proof-item"><b>Zero Uploads &amp; Logs</b><span>Your private files never hit a remote cloud bucket.</span></div>
        <div class="proof-item"><b>Zero Accounts or Caps</b><span>Unlimited batch runs · no watermarks · MIT open source.</span></div>
        <div class="proof-item"><b>Verifiable Source</b><span>Auditable headers + open GitHub repository.</span></div>
      </div>
    </section>

    <div class="grid2">
      <section class="card">
        <h2>How It Works in 3 Local Steps</h2>
        <ol class="steps">
          ${page.steps.map((s) => `<li>${esc(s)}</li>`).join('\n          ')}
        </ol>
      </section>

      <section class="card">
        <h2>NavigatorsLab Tools vs. Cloud Uploaders</h2>
        <table>
          <thead>
            <tr><th>Check</th><th>NavigatorsLab (Local)</th><th>Online Cloud Sites</th></tr>
          </thead>
          <tbody>
            <tr><td>File transmission</td><td class="good">0 bytes uploaded</td><td class="bad">Uploaded to remote server</td></tr>
            <tr><td>Works offline</td><td class="good">Yes (PWA + local RAM)</td><td class="bad">No</td></tr>
            <tr><td>Accounts &amp; trackers</td><td class="good">None (0 ad-tech JS)</td><td class="bad">Sign-in &amp; ad scripts</td></tr>
            <tr><td>Batch limits</td><td class="good">Unlimited · \$0 forever</td><td class="bad">File/day caps &amp; upsells</td></tr>
          </tbody>
        </table>
      </section>
    </div>

    <section class="faq" aria-label="Frequently Asked Questions">
      <h2 style="margin:6px 0 4px">Frequently Asked Questions</h2>
      ${page.faqs
        .map(
          ([q, a], idx) => `<details${idx === 0 ? ' open' : ''}>
        <summary>${esc(q)}</summary>
        <p>${esc(a)}</p>
      </details>`,
        )
        .join('\n      ')}
    </section>

    <section class="card" style="margin-top:24px">
      <h2>More Private Browser Utilities &amp; PDF Workflows</h2>
      <div class="links-grid">
        ${siblings.map((s) => `<a class="link-chip" href="${BASE}/${esc(s.slug)}">${esc(s.h1)} →</a>`).join('\n        ')}
        <a class="link-chip" href="https://navigatorslab.com/pdf-studio/redact-pdf-locally">Redact PDF Locally (+ SHA-256 Receipt) →</a>
        <a class="link-chip" href="https://navigatorslab.com/pdf-studio/edit-pdf-text-offline">Edit PDF Text Offline →</a>
      </div>
    </section>

    <footer>
      <span>NavigatorsLab Tools · MIT Open Source · Runs strictly in local browser memory</span>
      <span>
        <a href="${BASE}/">All Tools</a> ·
        <a href="https://navigatorslab.com/pdf-studio/">PDF Studio</a> ·
        <a href="https://insights.navigatorslab.com/">Insights</a> ·
        <a href="https://predictions.navigatorslab.com/">Predictions</a> ·
        <a href="https://github.com/Kayforkind/NavigatorsLab-Tools">GitHub</a>
      </span>
    </footer>
  </main>
</body>
</html>
`;
}

const distSeoDir = resolve(process.cwd(), 'dist', 'seo');
mkdirSync(distSeoDir, { recursive: true });
for (const page of TOOLS_SEO_PAGES) {
  writeFileSync(join(distSeoDir, `${page.slug}.html`), renderPage(page), 'utf8');
}
console.log(`build-seo-pages: generated ${TOOLS_SEO_PAGES.length} static task landing pages under dist/seo/`);
