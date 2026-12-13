# 🧭 NavigatorsLab Tools

<div align="center">

<img src="docs/banner.png" alt="NavigatorsLab Tools — sixteen private, in-browser utilities" width="800" />

**By NavigatorsLab** · free & open source · nothing you drop in ever leaves your device

[![CI](https://github.com/Kayforkind/NavigatorsLab-Tools/actions/workflows/ci.yml/badge.svg)](https://github.com/Kayforkind/NavigatorsLab-Tools/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-3fb27f.svg)](LICENSE)
[![Live site](https://img.shields.io/badge/live-navigatorslab.com-4f8dd9.svg)](https://navigatorslab.com/#catalog)
![No uploads](https://img.shields.io/badge/uploads-none-red.svg)
![Offline ready](https://img.shields.io/badge/offline-ready-8a6fd1.svg)

**Twenty-four local-first projects & browser tools. Zero uploads. Zero accounts. Zero telemetry.**

</div>

---

## 🎙️ NotebookLM Audio & Video Deep Dive + 24-Tool Input → Output Showcase

<p align="center">
  <a href="https://navigatorslab.com/tools/videos/notebooklm-overview.mp4">
    <img src="public/shots/notebooklm-overview.jpg" alt="NotebookLM Audio and Video Deep Dive on NavigatorsLab Tools" width="840" />
  </a>
  <br>
  <b>▶ <a href="https://navigatorslab.com/tools/videos/notebooklm-overview.mp4">Watch the Dual-Host NotebookLM Video Overview (MP4, 16:9)</a></b> ·
  <b>🧭 <a href="https://navigatorslab.com/#catalog">Browse the Unified 29-Tool NavigatorsLab Catalog</a></b>
</p>

### ⚡ All 29 Projects — Concrete Input → Output Examples & Demo Videos

| Project | Concrete Input → Output Transformation | Sample Output & E2E Proof | 16:9 Media |
|---|---|---|---|
| 🛡️ **[`Photo Privacy Kit`](https://navigatorslab.com/tools/exif.html)** | **IN:** vacation-photo.jpg (3.4 MB)<br>**OUT:** vacation-photo.clean.jpg (3.34 MB) | `GPS: REMOVED \| Camera: REMOVED \| Thumbnail: REMOVED \| Pixels SHA-256: IDENTICAL [OK]` | [▶ Video](https://navigatorslab.com/tools/videos/exif.mp4) · [Poster](https://navigatorslab.com/tools/shots/exif.jpg) |
| 🔐 **[`Password Breach Checker`](https://navigatorslab.com/tools/breachcheck.html)** | **IN:** Candidate password typed in tab<br>**OUT:** Breach Exposure Verdict | `GET /range/5BAA6 -> Local suffix match: 1E4C9...8FD8:10693022 (Exposed)` | [▶ Video](https://navigatorslab.com/tools/videos/breachcheck.mp4) · [Poster](https://navigatorslab.com/tools/shots/breachcheck.jpg) |
| 🔍 **[`Metadata & Hidden-Data Checker`](https://navigatorslab.com/tools/metadata.html)** | **IN:** Board-Proposal-v4.docx & Q3-Model.pdf<br>**OUT:** Board-Proposal-v4.clean.docx | `dc:creator: REMOVED \| cp:revision: REMOVED \| TotalTime: 0 \| Re-check: 0 hidden fields [OK]` | [▶ Video](https://navigatorslab.com/tools/videos/metadata.mp4) · [Poster](https://navigatorslab.com/tools/shots/metadata.jpg) |
| 🗜️ **[`Image Shrinker`](https://navigatorslab.com/tools/shrink.html)** | **IN:** passport-scan.png (16.0 MB, 4000×3000)<br>**OUT:** passport-scan.shrunk.jpg (294 KB) | `Target: <=300 KB \| Binary Search: q=0.50 -> q=0.72 -> q=0.68 \| Output: 294,112 bytes [OK]` | [▶ Video](https://navigatorslab.com/tools/videos/shrink.mp4) · [Poster](https://navigatorslab.com/tools/shots/shrink.jpg) |
| 📄 **[`Scan & Screenshot Cleaner`](https://navigatorslab.com/tools/scan.html)** | **IN:** 3 Phone Photos of a Lease on a Gray Desk<br>**OUT:** lease-cleaned-300dpi.pdf (3 Pages) | `Deskew: -2.8 deg \| Auto-Levels: 18..238 -> 0..255 \| Output: 3-page 300-DPI PDF [OK]` | [▶ Video](https://navigatorslab.com/tools/videos/scan.mp4) · [Poster](https://navigatorslab.com/tools/shots/scan.jpg) |
| ✍️ **[`Local E-Sign Pad`](https://navigatorslab.com/tools/sign.html)** | **IN:** Mutual-NDA-2026.pdf (Unsigned)<br>**OUT:** Mutual-NDA-2026-signed.pdf | `Signature embedded in Page 1 /Resources/XObject \| AcroForm fields: 0 (Flattened) [OK]` | [▶ Video](https://navigatorslab.com/tools/videos/sign.mp4) · [Poster](https://navigatorslab.com/tools/shots/sign.jpg) |
| 🧾 **[`Receipts → One PDF`](https://navigatorslab.com/tools/receipts.html)** | **IN:** 18 Unsorted Receipt Photos from Camera Roll<br>**OUT:** 2026-Q3-Receipts-Sorted.pdf | `Page 1: 2026-09-03 \| Page 2: 2026-09-12 \| Page 3: 2026-09-19 \| Stamped & Merged [OK]` | [▶ Video](https://navigatorslab.com/tools/videos/receipts.mp4) · [Poster](https://navigatorslab.com/tools/shots/receipts.jpg) |
| 🔢 **[`Receipt OCR → CSV`](https://navigatorslab.com/tools/ocr.html)** | **IN:** Photos of Coffee, Hardware & Grocery Receipts<br>**OUT:** expenses-2026.csv (Excel / Sheets Ready) | `date,vendor,category,currency,total,confidence 2026-09-14,GREEN GROCER,Groceries,USD,23.98,94%` | [▶ Video](https://navigatorslab.com/tools/videos/ocr.mp4) · [Poster](https://navigatorslab.com/tools/shots/ocr.jpg) |
| 🔳 **[`QR Studio`](https://navigatorslab.com/tools/qr.html)** | **IN:** Office Wi-Fi Credentials / vCard / URL<br>**OUT:** wifi-qr.svg (Vector) & wifi-qr.png | `Payload: WIFI:T:WPA;S:NavLab-Guest;P:ultra-secret\!2026;; \| Round-trip decode: EXACT [OK]` | [▶ Video](https://navigatorslab.com/tools/videos/qr.mp4) · [Poster](https://navigatorslab.com/tools/shots/qr.jpg) |
| 🎧 **[`Audio Trimmer`](https://navigatorslab.com/tools/audio.html)** | **IN:** 40-Minute Interview Voice Note (voice-memo.wav)<br>**OUT:** interview-clip-normalized.mp3 (or .wav) | `Slice: 1.00s..2.50s (66,150 samples) \| Peak: 0.99 \| Export: WAV PCM + LAME MP3 (0xFFFB) [OK]` | [▶ Video](https://navigatorslab.com/tools/videos/audio.mp4) · [Poster](https://navigatorslab.com/tools/shots/audio.jpg) |
| 🧮 **[`Invoice / Quote Generator`](https://navigatorslab.com/tools/invoice.html)** | **IN:** Freelance Consulting Hours & Line Items<br>**OUT:** INV-2026-042.pdf ($408.00 Total) | `Subtotal: $400.00 \| Discount (10%): -$40.00 \| Tax: +$48.00 \| PDF Total: $408.00 [OK]` | [▶ Video](https://navigatorslab.com/tools/videos/invoice.mp4) · [Poster](https://navigatorslab.com/tools/shots/invoice.jpg) |
| 🗂️ **[`Batch Rename & Sort`](https://navigatorslab.com/tools/rename.html)** | **IN:** Camera Roll Dump: IMG_5847.jpg, DSC_0019.jpg...<br>**OUT:** renamed-photos.zip | `IMG_5847.jpg -> 2026-09-05-receipt-001.jpg \| IMG_5848.jpg -> 2026-09-06-receipt-002.jpg [OK]` | [▶ Video](https://navigatorslab.com/tools/videos/rename.mp4) · [Poster](https://navigatorslab.com/tools/shots/rename.jpg) |
| 🖨️ **[`Print-Shop Prep`](https://navigatorslab.com/tools/printprep.html)** | **IN:** Family-Portrait.jpg (2400×1800 px)<br>**OUT:** Portrait-4x6-with-bleed-300dpi.pdf | `Size: 4x6 in + 0.125 in bleed \| Effective DPI: 384 DPI (Sharp [OK]) \| MediaBox: 306x450 pt` | [▶ Video](https://navigatorslab.com/tools/videos/printprep.mp4) · [Poster](https://navigatorslab.com/tools/shots/printprep.jpg) |
| 📑 **[`PDF Pages`](https://navigatorslab.com/tools/pdfpages.html)** | **IN:** 40-Page Scanned Packet (Pages 2–3 Upside Down)<br>**OUT:** Packet-Reordered-Merged.pdf | `Input: [p1, p2, p3] -> Drag & Rotate 90° -> Output: [p2(90°), p1, p3] (Valid PDF-1.7) [OK]` | [▶ Video](https://navigatorslab.com/tools/videos/pdfpages.mp4) · [Poster](https://navigatorslab.com/tools/shots/pdfpages.jpg) |
| 🔬 **[`Text Diff`](https://navigatorslab.com/tools/textdiff.html)** | **IN:** Contract-v1.txt vs Counterparty-Redline-v2.txt<br>**OUT:** Inline Word-Diff + Unified Patch (.diff) | `@@ -14,1 +14,1 @@ -terminate with [-30-] {+90 business+} days written notice \| Similarity: 91.4%` | [▶ Video](https://navigatorslab.com/tools/videos/textdiff.mp4) · [Poster](https://navigatorslab.com/tools/shots/textdiff.jpg) |
| 🎨 **[`Reimagine`](https://navigatorslab.com/reimagine/)** | **IN:** Any Raw HTML Page, Documentation or Report<br>**OUT:** 17 Redesigned HTML Pages (Infographic, 3D, Cinematic...) | `Extracted: 14 metrics, 6 dates, 4 sections -> Rebuilt into 17 directions (Infographic, 3D, Editorial)` | [▶ Video](https://navigatorslab.com/tools/videos/reimagine.mp4) · [Poster](https://navigatorslab.com/tools/shots/reimagine.jpg) |
| 📊 **[`Text Stats`](https://navigatorslab.com/tools/textstats.html)** | **IN:** Keynote Draft / Fellowship Essay (620 Words)<br>**OUT:** Readability & Rhythm Report + Markdown Table | `Words: 620/650 (95%) \| Read: 2.5m \| Flesch: 64.2 \| Avg Sentence: 14.8 words \| Top: privacy (3.2%)` | [▶ Video](https://navigatorslab.com/tools/videos/textstats.mp4) · [Poster](https://navigatorslab.com/tools/shots/textstats.jpg) |
| 📜 **[`PDF Studio`](https://navigatorslab.com/pdf-studio/)** | **IN:** Any Multi-Page PDF, Scanned Contract or Tax Form<br>**OUT:** Edited, Signed, Redacted & Searchable PDF | `In-Place Text Stream Edit [OK] \| Vector Redact (Bytes Purged) [OK] \| OCR Layer [OK] \| 213★ Flagship` | [▶ Video](https://navigatorslab.com/tools/videos/pdfstudio.mp4) · [Poster](https://navigatorslab.com/tools/shots/pdfstudio.jpg) |
| 🩺 **[`Design Health`](https://github.com/Kayforkind/design-health-action)** | **IN:** Built HTML Pages in Pull Request (`**/*.html`)<br>**OUT:** Deterministic CI Gate Verdict (Pass / Fail Report) | `uses: Kayforkind/design-health-action@v1 -> 18/18 checks PASSED (Typography 3/3, Motion 3/3) [OK]` | [▶ Video](https://navigatorslab.com/tools/videos/designhealth.mp4) · [Poster](https://navigatorslab.com/tools/shots/designhealth.jpg) |
| 🔪 **[`Skill Slice`](https://github.com/Kayforkind/skill-slice)** | **IN:** Agent Task Requiring One Specific Verified Skill<br>**OUT:** Single Verified Skill Folder Installed | `$ npx skills add kazimrmerchant/skill-slice --skill systematic-debugging -> 1 slice installed [OK]` | [▶ Video](https://navigatorslab.com/tools/videos/skillslice.mp4) · [Poster](https://navigatorslab.com/tools/shots/skillslice.jpg) |
| 🕵️ **[`liecatchers`](https://github.com/Kayforkind/liecatchers)** | **IN:** Coding Agent Claims 'All Done & Tested!'<br>**OUT:** Signed `RECEIPT.json` Verification Proof | `$ uvx --from . liecatcher run -> 10/10 sensors green -> Wrote signed RECEIPT.json [OK]` | [▶ Video](https://navigatorslab.com/tools/videos/liecatchers.mp4) · [Poster](https://navigatorslab.com/tools/shots/liecatchers.jpg) |
| 📚 **[`Book Guide MCP`](https://github.com/Kayforkind/book-guide-mcp)** | **IN:** Your Local Technical Library (EPUB / PDF / Markdown)<br>**OUT:** Grounded Agent Citations & Executable Playbooks | `mcp: book-guide -> cite_locator('Designing Data-Intensive Apps', ch=5) + run_playbook() [OK]` | [▶ Video](https://navigatorslab.com/tools/videos/bookguide.mp4) · [Poster](https://navigatorslab.com/tools/shots/bookguide.jpg) |
| 📡 **[`Data Insights`](https://github.com/Kayforkind/data-insights)** | **IN:** Public Tech, Startup, Security & Research Feeds<br>**OUT:** Daily 5W1H Brief + Weekly Executive Synthesis + JSON API | `GET /api/briefs/daily -> 5W1H synthesis, top 5 momentum signals, 3 experiments [OK]` | [▶ Video](https://navigatorslab.com/tools/videos/datainsights.mp4) · [Poster](https://navigatorslab.com/tools/shots/datainsights.jpg) |
| 🪓 **[`Iron Axe: Legacy`](https://github.com/Kayforkind/iron-axe-legacy)** | **IN:** Player Input (Keyboard / Gamepad) in Godot 4.3+<br>**OUT:** 60 FPS Side-Scrolling Arcade Action | `FighterStateMachine -> AttackCombo(3) -> Hitstop(0.06s) + ScreenShake + TeamMagic [OK]` | [▶ Video](https://navigatorslab.com/tools/videos/ironaxe.mp4) · [Poster](https://navigatorslab.com/tools/shots/ironaxe.jpg) |
| 🔍 **[`Playwright Trace Forensics`](https://navigatorslab.com/tools/playwrighttrace.html)** | **IN:** Playwright Trace ZIP / HAR JSON<br>**OUT:** Dead-Click & 5xx Waterfall Audit | `locator_fragility: 2 \| dead_clicks: 1 pre-hydration \| HTTP 502 waterfall pinpointed [OK]` | [▶ Video](https://navigatorslab.com/tools/videos/playwrighttrace.mp4) · [Poster](https://navigatorslab.com/tools/og-playwrighttrace.png) |
| ♿ **[`A11y Tree Diff`](https://navigatorslab.com/tools/a11ytreediff.html)** | **IN:** Baseline vs PR WAI-ARIA Snapshot<br>**OUT:** WCAG-AAA Semantic Regression Diff | `role: button -> div DEMOTED \| aria-label: stripped \| tabIndex=-1 lockout flagged [OK]` | [▶ Video](https://navigatorslab.com/tools/videos/a11ytreediff.mp4) · [Poster](https://navigatorslab.com/tools/og-a11ytreediff.png) |
| 🔐 **[`Webhook & Idempotency Harness`](https://navigatorslab.com/tools/webhookharness.html)** | **IN:** Signed Webhook Event & Retry Stream<br>**OUT:** Idempotency & 300s Replay Verdict | `dup_retry: BLOCKED \| skew: 312s > 300s REJECTED \| stale version: SKIPPED [OK]` | [▶ Video](https://navigatorslab.com/tools/videos/webhookharness.mp4) · [Poster](https://navigatorslab.com/tools/og-webhookharness.png) |
| 🛡️ **[`Migration Rig`](https://navigatorslab.com/tools/migrationrig.html)** | **IN:** SQL Up/Down Migrations & Schema Sizes<br>**OUT:** Lock Blast-Radius & Checksum Parity | `ACCESS EXCLUSIVE on 18M rows: CRITICAL \| up->down->up SHA-256 parity: EXACT [OK]` | [▶ Video](https://navigatorslab.com/tools/videos/migrationrig.mp4) · [Poster](https://navigatorslab.com/tools/og-migrationrig.png) |
| 📜 **[`Contract Harness`](https://navigatorslab.com/tools/contractharness.html)** | **IN:** Consumer & Provider JSON Schemas<br>**OUT:** Brokerless Breaking-Change Report | `field: amount_cents -> renamed BREAKING \| enum stripped \| optional nullability [OK]` | [▶ Video](https://navigatorslab.com/tools/videos/contractharness.mp4) · [Poster](https://navigatorslab.com/tools/og-contractharness.png) |
| 📡 **[`Flake Radar`](https://navigatorslab.com/tools/flakeradar.html)** | **IN:** CI Build Ledger / JUnit XML Reports<br>**OUT:** Transition Entropy & Quarantine SLA | `retry_masked: checkout.spec (entropy 0.89) -> AUTO-QUARANTINED [OK]` | [▶ Video](https://navigatorslab.com/tools/videos/flakeradar.mp4) · [Poster](https://navigatorslab.com/tools/og-flakeradar.png) |

---

## 🎬 A streaming-style library, not a list of links

The unified catalog at [navigatorslab.com/#catalog](https://navigatorslab.com/#catalog) organizes every tool cleanly by category, each opening on its own dedicated client-side page:

- **Billboard spotlight** — one tool takes the stage each day with its real screenshot, headline features and one-click open
- **Category rows** — 🔥 Trending now · 🛡️ Privacy first · 📄 Documents & PDF · 💰 Money & work · 🖼️ Images & print · 🎧 Media & text, each a horizontally scrolling shelf of poster cards (16:9 captures of the tools actually mid-task)
- **Hover previews** — poster cards expand into a mini-billboard with description, chips and direct repo link
- **A dedicated page per tool** — every standalone utility and Dev & QA sandbox launches directly on its own fast `/tools/<id>.html` page, paired with a full guide at `navigatorslab.com/apps/<slug>/` and telemetry via `POST /tools/api/telemetry`. Every claim and deep link is driven by [`public/tools.json`](public/tools.json) — one source of truth for humans, READMEs and AI agents alike.

## The toolbox

| | Tool | The problem it kills | Verified in CI |
|---|------|----------------------|----------------|
| 🛡️ | [**Photo Privacy Kit**](#️-photo-privacy-kit) | Vacation photos that leak your GPS location | APP1 segment absent in output JPEG |
| 🔍 | [**Metadata Checker**](#-metadata--hidden-data-checker) | Word/PDF files that remember every author | `docx` author shown, then stripped |
| 🗜️ | [**Image Shrinker**](#️-image-shrinker) | "This portal only accepts 2 MB" | 16 MB → 294 KB under a 300 KB target |
| 📄 | [**Scan & Screenshot Cleaner**](#-scan--screenshot-cleaner) | Crooked phone photos of documents | 2-page straight PDF out |
| ✍️ | [**Local E-Sign Pad**](#️-local-e-sign-pad) | "Just sign and send it back" at 11pm | Flattened (visual) signature inside the PDF |
| 🧾 | [**Receipts → One PDF**](#-receipts--one-pdf) | A shoebox of receipts at tax time | 3 pages, EXIF date order |
| 🔢 | [**Receipt OCR → CSV**](#-receipt-ocr--csv) | Expense-tracking data entry | Same-origin engine, CSV out |
| 🔳 | [**QR Studio**](#-qr-studio) | Sketchy generator sites and upload-to-decode scanners | Generate → decode round-trip matches |
| 📑 | [**PDF Pages**](#-pdf-pages) | "How do I even delete one page of a PDF?" | Rebuilt PDF has exactly the kept pages |
| 🔬 | [**Text Diff**](#-text-diff) | "What actually changed in this contract?" | 2 added · 2 removed with word highlights |
| 📊 | [**Text Stats**](#-text-stats) | Word limits and unreadable drafts | 62-word fixture counted exactly |
| 🎧 | [**Audio Trimmer**](#-audio-trimmer) | Cutting clips without uploading them | WAV data chunk = exact 1.000 s |
| 🧮 | [**Invoice Generator**](#-invoice--quote-generator) | Monthly fees for "text on a PDF" | $408.00 total in exported PDF |
| 🗂️ | [**Batch Rename & Sort**](#️-batch-rename--sort) | `IMG_5847.jpg` forever | `2026-09-05-home-depot.jpg` in ZIP |
| 🖨️ | [**Print-Shop Prep**](#️-print-shop-prep) | Bleed? DPI? What the shop actually needs | MediaBox = 306 pt (4.25 in) |

Every "Verified" cell is asserted by an automated browser test on every push — see [the security & verification gate](#-security--verification-gate).

Companion project: **[PDF Studio](https://github.com/Kayforkind/NavigatorsLab-PDF-Studio)** — the full in-browser PDF editor (edit PDF text in place, OCR, forms, redaction).

### One repo per tool

Prefer a standalone repo? Each tool has its own home — every one links straight back to the hub, where all 16 live together:

| | Tool | Standalone repo |
|---|------|-----------------|
| 🛡️ | Photo Privacy Kit | [NavigatorsLab-Photo-Privacy-Kit](https://github.com/Kayforkind/NavigatorsLab-Photo-Privacy-Kit) |
| 🔍 | Metadata & Hidden-Data Checker | [NavigatorsLab-Metadata-Checker](https://github.com/Kayforkind/NavigatorsLab-Metadata-Checker) |
| 🗜️ | Image Shrinker | [NavigatorsLab-Image-Shrinker](https://github.com/Kayforkind/NavigatorsLab-Image-Shrinker) |
| 📄 | Scan & Screenshot Cleaner | [NavigatorsLab-Scan-Cleaner](https://github.com/Kayforkind/NavigatorsLab-Scan-Cleaner) |
| ✍️ | Local E-Sign Pad | [NavigatorsLab-E-Sign-Pad](https://github.com/Kayforkind/NavigatorsLab-E-Sign-Pad) |
| 🧾 | Receipts → One PDF | [NavigatorsLab-Receipts-to-PDF](https://github.com/Kayforkind/NavigatorsLab-Receipts-to-PDF) |
| 🔢 | Receipt OCR → CSV | [NavigatorsLab-Receipt-OCR](https://github.com/Kayforkind/NavigatorsLab-Receipt-OCR) |
| 🔳 | QR Studio | [NavigatorsLab-QR-Studio](https://github.com/Kayforkind/NavigatorsLab-QR-Studio) |
| 🎧 | Audio Trimmer | [NavigatorsLab-Audio-Trimmer](https://github.com/Kayforkind/NavigatorsLab-Audio-Trimmer) |
| 🧮 | Invoice / Quote Generator | [NavigatorsLab-Invoice-Generator](https://github.com/Kayforkind/NavigatorsLab-Invoice-Generator) |
| 🗂️ | Batch Rename & Sort | [NavigatorsLab-Batch-Rename](https://github.com/Kayforkind/NavigatorsLab-Batch-Rename) |
| 🖨️ | Print-Shop Prep | [NavigatorsLab-Print-Shop-Prep](https://github.com/Kayforkind/NavigatorsLab-Print-Shop-Prep) |
| 📑 | PDF Pages | [NavigatorsLab-PDF-Pages](https://github.com/Kayforkind/NavigatorsLab-PDF-Pages) |
| 🔬 | Text Diff | [NavigatorsLab-Text-Diff](https://github.com/Kayforkind/NavigatorsLab-Text-Diff) |
| 📊 | Text Stats | [NavigatorsLab-Text-Stats](https://github.com/Kayforkind/NavigatorsLab-Text-Stats) |

---

## What the tools can do — v1.5 highlights

Every claim below is exercised by the automated gate (38 E2E checks, 84 unit tests, 28 security checks — all at the production URL shape). Not marketing — test results.

- **Copy is a first-class output, everywhere.** Shrunken images, cleaned photos, QR PNGs, stats tables and CSV rows all go to the clipboard with one click — plus the download for archiving. Single cleaned photo copies automatically; paste it in the tab that is already open.
- **Image Shrinker** has **hold-to-compare**: press the eye to see the original, release for the shrunk file — quality judgment is a comparison, not a guess.
- **QR Studio** keeps a **session gallery**: every code you generate stays on the page — click to restore the payload, shift-click to re-download — and Copy PNG puts it straight on the clipboard.
- **Text Stats** gained a **word-goal tracker** (type the limit, watch the bar; remembered between visits) and **Copy stats as Markdown** — the table goes where the writing goes.
- **Receipt OCR** shows a **running total of selected rows** and flags **possible duplicates** (same merchant + amount) — the most common expense-report rejection, caught before submission. CSV copies as text for a direct Sheets paste.
- **PDF Pages** has real **undo/redo** (Ctrl+Z / Ctrl+Shift+Z, buttons too) over every page mutation — delete, drag, rotate, insert are all reversible now.
- **Invoice / Quote** **saves your draft** in this browser as you type (refresh-safe, device-local) and **auto-numbers** documents: export INV-001 and the form is already showing INV-002.
- **Local E-Sign Pad** remembers your **last six signatures** (device-local) — sign once, click to reuse forever.
- **Everything accepts paste.** Ctrl/Cmd+V a screenshot or copied file on any tool page and it lands in the drop zone. Snip → paste → done.
- **Fully keyboard-driven.** Every drop zone is a real tab stop: Enter/Space opens the file picker with the tool's own constraints (PDF-only for Sign, single-file for QR decode, `image/*` batches for Shrink). Press **?** on any page for the live cheat-sheet; **g h** hops to the hub, **g a** to agent docs, **g s** to status. QR Studio adds **m** (make) and **d** (decode tab); PDF Pages adds Ctrl+Z / Ctrl+Shift+Z undo and redo.
- **Screen readers hear the results.** Every tool's status line routes through one polite aria-live region (WCAG 2.2 4.1.3), so "12 photos cleaned, 3.1 MB saved" is announced, not just painted.
- Drop zones carry real semantics now: `role=button`, labels, visible focus — and native controls (the text tools' textareas) keep theirs.
- **Photo Privacy Kit** strips GPS/camera/timestamps and now shows **SHA-256 fingerprints** of original vs. cleaned files — cryptographic proof that "same picture, minus the metadata" (the E2E suite verifies pixel-identical output). Paste support means screenshots get scrubbed in two keystrokes.
- **Image Shrinker** targets an exact byte size via binary-searched quality in **JPG, WebP or AVIF**, streams per-file progress, survives unreadable images, and zips multi-file batches.
- **Scan & Screenshot Cleaner** gained **auto-levels** (content-aware black/white point stretch) and **threshold** (pure photocopy black-on-white), alongside auto-straighten, fit-to-view crop, and 300 DPI PDF export.
- **Local E-Sign Pad** can stamp **today's date under the signature** — the gate parses the signed PDF and asserts the year is embedded next to the flattened ink.
- **PDF Pages** now has **extract-selected** and **insert blank page** (sized to its neighbor) on top of reorder/rotate/delete/merge.
- **Receipt OCR → CSV** adds per-row **expense categories** and a **currency** for the CSV, on top of on-device totals and confidence flags.
- **QR Studio** speaks the **Wi-Fi payload format** (with spec-correct escaping of `;` , `:` `,` and `\` in SSIDs/passwords — round-tripped through the decoder in CI), plus URL/mail/phone/vCard presets and selectable error correction.
- **Audio Trimmer** can **peak-normalize** the selection (quiet voice memos → uniform loudness) before WAV/MP3 export.
- **Text Diff** shows a **similarity percentage** and has a swap button; **Text Stats** draws a live **sentence-rhythm histogram**.

## 🤖 Built for AI agents, too (MCP + deep links)

This suite is not just for humans. Every tool is scriptable, and an **MCP (Model Context Protocol) server** speaks directly to AI agents:

- **MCP endpoint** — `POST https://navigatorslab.com/tools/mcp` — JSON-RPC 2.0, Streamable-HTTP-style, stateless, no auth. Methods: `initialize`, `tools/list`, `tools/call`. Compute tools: `nl_catalog`, `qr_payload` (Wi-Fi/vCard/mailto/text with spec-correct escaping), `text_diff` (LCS), `text_stats`.
- **Deep links** — every page accepts a strict allow-list of URL parameters: `qr.html?text=<payload>&ec=M` renders a QR with zero clicks, `shrink.html?url=<image>&format=webp&targetKB=300` pre-loads a same-origin file and pre-sets the target, `textdiff.html?a=<u1>&b=<u2>` compares two texts. The `?url=` loader is **same-origin only, enforced in code** — a crafted link can never make a tool pull files from a third-party host.
- **Machine-readable docs** — [`llms.txt`](public/llms.txt) + [`llms-full.txt`](public/llms-full.txt) (served at both `/tools/` and the site root), [`tools.json`](public/tools.json), and the full reference at **[/tools/agents](https://navigatorslab.com/tools/agents.html)**.

Quick check from any terminal:

```bash
curl -s https://navigatorslab.com/tools/mcp   -H 'content-type: application/json'   -H 'accept: application/json'   -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

## Privacy is the architecture, not a promise

These are static pages. There is **no server that could receive your files** — no upload endpoint, no queue, no storage bucket, no analytics, no cookies, no accounts. We keep **no attachments and no user information**, ever. What you drop in is processed by your own device and forgotten when you close the tab.

- ❌ **No attachments kept** — files never leave your machine; nothing is transmitted, retained, or backed up
- ❌ **No user information kept** — no accounts, no emails, no tracking cookies, no analytics, no fingerprinting
- ✅ **Free to use, open source (MIT)** — no premium tier, no watermarks, no file-size limits
- ✅ **Works fully offline** — PWA precaches every page and engine (including the 11 MB compressed OCR model); verified by a test that disables the network and runs a tool

Open devtools → Network while using any tool and watch it stay silent after load. Or don't take our word for it — the test suite asserts it on every release.

---

## 🛡️ Photo Privacy Kit

**The problem:** your vacation photo contains the GPS coordinates of your hotel — or your home. Phones embed latitude/longitude, the exact camera model, and the precise timestamp into every JPEG.

**How it works:** drop one or a hundred photos. Each is scanned locally with a byte-level EXIF parser that reads the JPEG APP1 segment; GPS coordinates are decoded from degrees-minutes-seconds rationals, camera and dates from the IFD chains. Stripping rewrites the JPEG by removing every APP1 Exif segment while keeping the image data byte-identical — no re-encode, zero quality loss.

**Verified example (this exact run):** a fixture photo tagged at 41.0°N 29.0°E with camera "NavCam Pixel 99" was scanned → GPS leak flagged → stripped → the output JPEG contains no APP1 segment at all.

![Photo Privacy Kit](docs/shots/01-privacy-kit.png)

- Bulk: drop the whole camera folder, get one ZIP of clean copies
- GPS detected? The file is flagged red before you export anything
- Non-JPEG formats pass through untouched (no wasteful re-compression)
- Installed as an app? Right-click any photo on your desktop → *Open with → NavigatorsLab Tools* — it lands straight in the privacy kit

## 🔍 Metadata & Hidden-Data Checker

**The problem:** files carry more than you think — Word documents remember every author and revision, spreadsheets remember the company name and total editing time, photos remember where you stood.

**How it works:** three parsers run locally — the JPEG EXIF reader, pdf-lib's info dictionary (Title/Author/Subject/Keywords/Creator/Producer/dates), and an OOXML reader that unzips `.docx/.xlsx/.pptx` in memory and reads `docProps/core.xml` + `app.xml`. Stripping rewrites what's safe: PDF info fields are blanked via pdf-lib re-save; OOXML core/app properties are emptied and re-zipped, leaving document content byte-faithful.

**Verified example:** a fixture `.docx` authored by "J. Hidden", last modified by "Editor Person", at company "Stealth Co" with 240 editing minutes — all shown in the UI; the GPS fixture photo showed `GPS 41.000000, 29.000000`. Stripped downloads were produced for both.

![Metadata Checker](docs/shots/06-metadata.png)

## 🗜️ Image Shrinker

**The problem:** "This portal only accepts files up to 2 MB." Every online compressor wants your photo uploaded to their servers first.

**How it works:** the image is decoded in your browser to canvas pixels, optionally downscaled to your max width, then binary-searched across JPEG/WebP quality levels — 8 iterations of encode-and-measure — until the output lands **under your exact target size**. PNG (lossless, no quality knob) is handled by progressive downscaling until it fits.

**Verified example:** a ~16 MB 4000×3000 PNG was compressed to a **294 KB JPEG under a 300 KB target**, downloaded as `big-photo-shrunk.jpg`.

![Image Shrinker](docs/shots/02-shrinker.png)

- Target-size mode: "make it ≤ 500 KB" — done
- Quality-slider mode when you just want "smaller, same format"
- Converts JPG ↔ PNG ↔ WebP; HEIC works wherever your browser decodes it

## 📄 Scan & Screenshot Cleaner

**The problem:** you photographed a 3-page contract with your phone. It's crooked, grayish, and 8 MB per page.

**How it works:** each photo becomes a canvas page. Auto-straighten estimates skew by correlating column darkness profiles across a ±4° search and rotates to cancel it. Grayscale uses proper luma weights (0.299/0.587/0.114); contrast uses the classic factor formula. Pages stack into a single PDF at ~150 DPI via pdf-lib — pages sized to the content.

**Verified example:** two receipt photos → grayscale + contrast 40 applied → exported as a **2-page 70 KB PDF**.

![Scan Cleaner](docs/shots/03-scan-cleaner.png)

- Drag-rectangle crop with live dashed preview
- Per-page editing, thumbnail navigation, rotate ±90°
- Save any page as PNG instead of the whole PDF

## ✍️ Local E-Sign Pad

**The problem:** "just sign this and send it back" — at 11pm, with no printer and no DocuSign account.

**How it works:** draw on the pressure-friendly pointer-capture pad (or type your name in a handwriting font). The signature is trimmed to its ink bounding box, embedded as a transparent PNG, and you click exactly where it lands on any PDF page. pdf-lib burns it into the page content stream — flattened, so no editable signature field remains, it's just ink on the document - a **visual** signature, not a cryptographic/PKCS one.

**Verified example:** a drawn squiggle was placed mid-page on a fixture PDF and exported as `signed.pdf` — 6 KB, signature image confirmed inside the page resources.

![E-Sign Pad](docs/shots/04-esign.png)

- Ink color + thickness controls; typed-signature mode with two font styles
- Click again to reposition, size field in PDF points
- Multiple pages: pick the page from the dropdown, the preview follows

## 🧾 Receipts → One PDF

**The problem:** freelancers and landlords photograph receipts all month, then face a folder of `IMG_5847.jpg … IMG_6113.jpg` at tax time.

**How it works:** every dropped photo's capture date is read from EXIF `DateTimeOriginal` (the real date taken — not the copy date), falling back to the file modification date. Rows sort oldest→newest and can be nudged manually. Export builds one PDF with each receipt fitted to the page (A4/Letter), stamped with its date and original filename — auditable without opening the photos again.

**Verified example:** three receipts dropped in shuffled order (3, 1, 2) exported as a **3-page 108 KB PDF, correctly ordered**, each page stamped with its date and filename.

![Receipts to PDF](docs/shots/05-receipts.png)

## 🔢 Receipt OCR → CSV

**The problem:** expense tracking dies at data entry. Twelve paper receipts, one spreadsheet, zero motivation.

**How it works:** the Tesseract OCR engine (WASM build) runs **inside your browser** — engine, WASM core and English model are served from this same site and precached by the service worker, so after the first visit it works fully offline. Each receipt photo is recognized on-device, and a domain parser picks the merchant (first meaningful line) and the most plausible total from candidates like `TOTAL $23.98` and `AMOUNT DUE`. EXIF `DateTimeOriginal` provides the expense date; every row shows its OCR confidence and stays editable before you export.

**Verified example:** a receipt fixture was recognized entirely locally → `expenses.csv` exported with the correct header (`date,merchant,amount,file,ocr_confidence`) and one editable row — no byte ever left the browser.

![Receipt OCR](docs/shots/13-ocr.png)

- Confidence badges (green ≥80%, amber ≥55%) show which rows deserve a human glance
- Amounts are editable in the table before export — OCR proposes, you decide
- CSV opens directly in Excel, Numbers, Google Sheets, or any accounting import

## 🔳 QR Studio

**The problem:** every "free QR generator" site logs what you encode (a Wi-Fi password is a secret), and every "scan this QR" web app wants camera or upload access to your images.

**How it works:** generation uses `qrcode-generator` locally — text or URLs in, auto-sized module grids out, rendered crisp at 256–1024 px with optional quiet zone, exported as PNG (nearest-neighbor, perfectly square modules) or infinite-resolution SVG. Decoding uses jsQR on canvas pixel data with both inversion attempts, so dark-on-light and light-on-dark codes both read. Nothing touches the network.

**Verified example:** a unique payload was encoded → a 29×29-module PNG exported (6 KB) → that exact PNG fed to the decoder → the decoded text **matched the original payload character-for-character**.

![QR Studio](docs/shots/14-qr.png)

- Wi-Fi credentials, payment links, tickets — encoded and decoded on-device
- Custom foreground/background colors (contrast-safe defaults)
- SVG export stays vector-crisp at any print size

## 📑 PDF Pages

**The problem:** deleting, rotating, or reordering PDF pages usually means paid software or an upload-to-a-server service — with your documents as the price.

**How it works:** pages render to thumbnails locally with pdf.js, you drag to reorder, rotate/delete per page or in bulk, and the output PDF is rebuilt with pdf-lib by copying pages in visual order — rotations applied as real page attributes. Multiple dropped documents merge into one grid.

**Verified example:** a 2-page fixture → delete page 1 → rebuilt PDF contains exactly the remaining page.

![PDF Pages](docs/shots/15-pdfpages.png)

## 🔬 Text Diff

**The problem:** comparing contract revisions means either squinting or pasting confidential text into a web service.

**How it works:** an LCS dynamic-programming engine (unit-tested, pure TypeScript) aligns lines; adjacent removed/added line pairs get **word-level inner highlights** so the actual change inside a line is visible. Whitespace and case options, unified-diff copy/download.

**Verified example:** "30 days → 45 days" style edits produce `2 added · 2 removed` with the changed words highlighted.

![Text Diff](docs/shots/16-textdiff.png)

## 📊 Text Stats

**The problem:** word counters online are fine until you paste something private — or want more than a count.

**How it works:** a pure stats engine counts words/sentences/paragraphs (Unicode-aware), estimates reading (238 wpm) and speaking (140 wpm) time, computes the **Flesch Reading Ease** score with a grade interpretation, and extracts top keywords with stopwords removed. All live, all local.

**Verified example:** a 62-word fixture counted exactly, top keyword surfaced, reading ease bounded 0–100.

![Text Stats](docs/shots/17-textstats.png)

## 🎧 Audio Trimmer

**The problem:** you need the first 40 seconds of a voice note, and every online cutter wants the upload first.

**How it works:** the file is decoded with the Web Audio API to raw Float32 samples; the waveform is drawn min/max-per-pixel for honest peak display. Drag the region handles (or type exact seconds), optionally add fade-in/out shaped per-sample, then export — WAV as a hand-built canonical 44-byte-header PCM file, MP3 through lamejs encoding at 128–320 kbps.

**Verified example:** a 3 s 440 Hz tone loaded at 48 kHz; a 1.000 s selection (1.0 s→2.0 s) exported as a WAV whose data chunk is **exactly 96000 bytes = 1.0 s × 48000 Hz × 2 bytes**, sample-rate-checked from the output header itself.

![Audio Trimmer](docs/shots/07-audio.png)

## 🧮 Invoice / Quote Generator

**The problem:** invoicing sites charge monthly for what is ultimately "text on a PDF."

**How it works:** a live canvas preview mirrors the PDF renderer exactly — same layout, same right-aligned math. Subtotal → discount → tax → total is computed per keystroke. Export redraws the identical layout with real vector text via pdf-lib (StandardFonts, no font uploads), so the PDF is crisp at any zoom and searchable.

**Verified example:** "Deck repair, 4 × $85" with 20% tax → live preview showed **$408.00** and the exported PDF carried the same total; `INV-2026-001.pdf` produced.

![Invoice Generator](docs/shots/08-invoice.png)

- Invoice/Quote toggle, Clean & Classic templates, 5 currency symbols
- Multiple line items with add/remove, notes field for payment terms

## 🗂️ Batch Rename & Sort

**The problem:** every photographer and every Downloads folder: hundreds of files named by a camera that doesn't know your life.

**How it works:** names are built from a pattern (`{date}-{slug}`, `{date}-{n}`, `{n}-{slug}`…), where **date comes from EXIF `DateTimeOriginal`** — the moment you pressed the shutter, not when the file was copied. Slugs are slugified (lowercase, hyphenated, punctuation-stripped), collisions are auto-deduped (`-1`, `-2`), and the result ships as a ZIP built in-memory with renamed entries.

**Verified example:** two photos (one EXIF-dated 2026-09-05, one from file date) renamed with the fixed slug "home-depot" → `2026-09-05-home-depot.jpg`, `2026-09-06-home-depot.jpg`.

![Batch Rename](docs/shots/09-rename.png)

## 🖨️ Print-Shop Prep

**The problem:** the print shop asks for "4×6 with 0.125in bleed at 300 DPI" and suddenly you're reading a Wikipedia article.

**How it works:** choose an output size (4×6, 5×7, A4, Letter, 8×8 square), orientation, and bleed; the tool renders the print at **exactly 300 DPI** (4×6 + bleed = 1275×1875 px), center-cropping to fill or letterboxing with white bars. The DPI checker warns **before** you pay for a blurry print when the source doesn't have enough pixels. Export produces PNGs and a PDF whose MediaBox is the *exact physical size in points* (4.25 in → 306 pt) — print at "Actual size / 100%" and it comes out true.

**Verified example:** fixture photo → 4×6 in with 0.125 in bleed → **1275×1875 px** canvas at 300 DPI, exported PDF page measured at **306.0 pt wide**, DPI-per-source shown in the UI.

![Print Prep](docs/shots/10-printprep.png)

---

## Works on your phone

The suite is fully responsive — the redesigned hub and every tool verified at a 390×844 mobile viewport with **zero horizontal overflow**:

![Mobile](docs/shots/11-mobile-hub.png)

---

## 🔐 Security & verification gate

Every push runs a **44-check automated gate** in GitHub Actions before anything ships:

**Functional (20 checks)** — Playwright drives every tool with real files and validates the downloaded bytes: page counts via pdf-lib, WAV data-chunk math against the header's own sample rate, APP1 absence in stripped JPEGs, MediaBox points, invoice totals, CSV structure, ZIP entries, a full QR generate→export→decode round-trip, and a PDF delete→rebuild page-count check.

**Security (24 checks)** — `scripts/security.cjs`:

- **Network silence** — on every page, zero requests to any non-self origin, at load and idle
- **Exfil scan** — no non-GET request (fetch/POST/beacon) is even attempted
- **Storage hygiene** — no cookies ever; localStorage limited to recents, the invoice draft, and SW cache keys
- **Malicious inputs** — garbage "JPEG"s, corrupt ZIP/DOCX, malformed PDFs, and `<img onerror>`-payload filenames are dropped into the tools; nothing crashes, nothing executes
- **Parser fuzzing** — 14 property-based tests hammer the EXIF parser with random buffers and adversarial TIFF offsets (`0x7fffffff`, lying lengths, out-of-bounds IFD pointers); it never throws
- **Headers** — a strict CSP (`default-src 'none'`, no third-party origins, `frame-ancestors 'none'`) plus HSTS, nosniff, no-referrer, and a locked-down Permissions-Policy, delivered on every page
- **Secrets scan** — every shipped file checked against key/token patterns
- **Dependency audit** — `npm audit` on production dependencies (currently **0 vulnerabilities**)

```text
E2E:       20/20 ✅   (offline-PWA, exif, shrink, scan, esign, receipts, metadata,
                      audio, invoice, rename, printprep, ocr, qr, hub)
Security:  24/24 ✅   (headers, traversal, secrets, net×13, storage, fuzz×3, xss)
Units:     48/48 ✅   (EXIF parser + fuzzing, WAV math, receipt totals, diff engine, text stats)
Mobile:    0px  ✅    (horizontal overflow, 390×844, 5 pages)
Lighthouse: 98–100 ✅ (perf / a11y / best-practices / SEO, all 13 pages)
```

---

## Run it yourself

```bash
npm install
npm run dev          # http://localhost:5177 — the hub with the whole catalog
npm test             # unit tests incl. EXIF fuzzing
npm run typecheck    # strict TypeScript
npm run build        # static build in dist/ — deployable anywhere
npm run serve:dist   # serve dist/ with correct MIME types

# full gate (needs playwright + fixtures):
node scripts/make-fixtures.cjs
node scripts/serve.cjs &      # serves dist/ on :5178
node scripts/e2e.cjs          # 20 functional checks
node scripts/security.cjs     # 24 security checks (serves itself on :5199)
node scripts/mobile-shot.cjs  # mobile overflow check
```

Test fixtures are generated in-repo by `scripts/make-fixtures.cjs` — the GPS-tagged JPEG is spliced byte-by-byte and independently confirmed by an external EXIF parser; the sample PDF is built with pdf-lib. No Python, no network, no hand-placed files. Screenshots in `docs/shots/` are captured by the same scripts, so this documentation can be regenerated from the code at any time.

## Stack & structure

- Vite multi-page app — one `dist/` serves the site root, `/tools/`, and GitHub Pages subpaths (relative base)
- **PWA**: Workbox precache of every page, asset, and engine — all eleven tools work offline after first load; images can be opened straight from the OS via `file_handlers`
- Hub rendered from a single `public/tools.json` (one source of truth for names, taglines, categories)
- Social-ready: per-page Open Graph/Twitter cards, `sitemap.xml`, `robots.txt`
- Hub chrome speaks **English, Türkçe, and Deutsch** (EN/TR/DE switcher, persisted locally)
- Zero UI frameworks; shared CSS design system in `src/styles.css`
- `src/lib/exif.ts` — byte-level JPEG/TIFF EXIF parser + APP1 stripper (fuzz-tested)
- pdf-lib for every PDF operation · Web Audio API + lamejs for audio · JSZip for archives · self-hosted Tesseract WASM for OCR · qrcode-generator + jsQR for QR · pdf.js for local page rendering
- Each tool ships its own Open Graph preview image (`og-<tool>.png`) — every page looks right when shared
- **Lighthouse 98–100** on all 13 pages (performance, accessibility, best-practices, SEO)
- Strict CSP on every response — `public/_headers` in production, the same policy asserted by the security suite

## License

MIT. Use it, fork it, self-host it. If it saves you a subscription, tell someone where you got it.

**NavigatorsLab** — local-first, private-by-default software. [PDF Studio](https://github.com/Kayforkind/NavigatorsLab-PDF-Studio) · [navigatorslab.com](https://navigatorslab.com/)

<div align="center">
<sub>No accounts. No uploads. No telemetry. Just tools that respect you.</sub>
</div>
