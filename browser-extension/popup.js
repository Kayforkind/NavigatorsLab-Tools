/* Zero-dependency fuzzy launcher for NavigatorsLab Local Studio Companion */
const TOOLS = [
  { name: "PDF Studio — Redact Locally", tag: "PDF", desc: "3-pass verified redaction + SHA-256 receipt", url: "https://navigatorslab.com/pdf-studio/?tool=redact", kw: "redact pdf censor ssn compliance" },
  { name: "PDF Studio — Edit & Sign", tag: "PDF", desc: "Full offline PDF editor, text rewrite & OCR", url: "https://navigatorslab.com/pdf-studio/", kw: "pdf edit merge split sign ocr" },
  { name: "Photo Privacy Kit (EXIF Strip)", tag: "PRIVACY", desc: "Remove GPS, camera & timestamps byte-for-byte", url: "https://navigatorslab.com/tools/exif.html", kw: "exif gps photo metadata strip privacy" },
  { name: "Metadata & Hidden-Data Checker", tag: "PRIVACY", desc: "Inspect PDF, DOCX, XLSX & JPEG metadata leaks", url: "https://navigatorslab.com/tools/metadata.html", kw: "metadata audit pdf exif docx hidden" },
  { name: "Image Shrinker", tag: "IMAGE", desc: "Hit exact KB portal limits offline", url: "https://navigatorslab.com/tools/shrink.html", kw: "compress shrink resize image jpg webp" },
  { name: "Local E-Sign Pad", tag: "PDF", desc: "Sign leases & forms with flattened vector ink", url: "https://navigatorslab.com/tools/sign.html", kw: "esign signature sign pdf contract" },
  { name: "PDF Pages (Merge / Split / Reorder)", tag: "PDF", desc: "Drag, rotate, delete, or merge pages in RAM", url: "https://navigatorslab.com/tools/pdfpages.html", kw: "pdf merge split reorder rotate pages" },
  { name: "QR Studio", tag: "UTIL", desc: "Generate & decode QR codes completely offline", url: "https://navigatorslab.com/tools/qr.html", kw: "qr code barcode wifi encode decode" },
  { name: "Scan & Screenshot Cleaner", tag: "IMAGE", desc: "Turn phone snaps into crisp straight PDFs", url: "https://navigatorslab.com/tools/scan.html", kw: "scan document deskew clean pdf" },
  { name: "Receipt OCR → CSV", tag: "OCR", desc: "Self-hosted Tesseract WASM receipt scanner", url: "https://navigatorslab.com/tools/ocr.html", kw: "ocr receipt tesseract csv expense" },
  { name: "Text Diff", tag: "TEXT", desc: "Word-level diff comparison in local memory", url: "https://navigatorslab.com/tools/textdiff.html", kw: "diff compare text changes" },
  { name: "Text Stats", tag: "TEXT", desc: "Word count, reading time & keyword density", url: "https://navigatorslab.com/tools/textstats.html", kw: "word count characters reading time" },
  { name: "Password Breach Checker", tag: "PRIVACY", desc: "k-Anonymity SHA-1 prefix check (5 chars only)", url: "https://navigatorslab.com/tools/breachcheck.html", kw: "password breach pwned hibp security" },
  { name: "Audio Trimmer", tag: "AUDIO", desc: "Cut MP3/WAV clips with Web Audio locally", url: "https://navigatorslab.com/tools/audio.html", kw: "audio trim mp3 wav cut sound" },
  { name: "Invoice / Quote Generator", tag: "DOCS", desc: "Clean PDF invoices with zero accounts", url: "https://navigatorslab.com/tools/invoice.html", kw: "invoice quote billing pdf freelancer" },
  { name: "Reimagine HTML Engine", tag: "DESIGN", desc: "Restyle any HTML page across 17 visual systems", url: "https://navigatorslab.com/reimagine/", kw: "reimagine html css redesign design" },
  { name: "Playwright Trace Forensics", tag: "QA", desc: "Pinpoint dead clicks, fragile selectors & 5xx traces", url: "https://navigatorslab.com/tools/playwrighttrace.html", kw: "playwright trace selector hydration 5xx debug" },
  { name: "A11y Tree Diff", tag: "QA", desc: "Catch stripped ARIA labels & role demotions locally", url: "https://navigatorslab.com/tools/a11ytreediff.html", kw: "accessibility aria role wcag keyboard tree diff" },
  { name: "Webhook & Idempotency Harness", tag: "QA", desc: "Verify HMAC gates, replay skew & duplicate locks", url: "https://navigatorslab.com/tools/webhookharness.html", kw: "webhook hmac idempotency stripe replay retry" },
  { name: "Migration Rig", tag: "QA", desc: "Detect SQL ACCESS EXCLUSIVE locks & rollback drift", url: "https://navigatorslab.com/tools/migrationrig.html", kw: "sql migration ddl lock checksum rollback" },
  { name: "Contract Harness", tag: "QA", desc: "Brokerless consumer vs provider JSON verifier", url: "https://navigatorslab.com/tools/contractharness.html", kw: "contract json schema breaking change consumer provider" },
  { name: "Flake Radar", tag: "QA", desc: "Score CI pass/fail entropy & retry-masked flakes", url: "https://navigatorslab.com/tools/flakeradar.html", kw: "ci flake junit retry entropy quarantine" },
  { name: "Navigators Insights", tag: "NEWS", desc: "Multi-source synthesized news & daily audio brief", url: "https://insights.navigatorslab.com/", kw: "insights news synthesis audio podcast" },
  { name: "Navigators Predictions", tag: "ODDS", desc: "Price-blind Kalshi/Polymarket SHA-256 forecasts", url: "https://predictions.navigatorslab.com/", kw: "predictions kalshi polymarket odds brier" },
  { name: "Beat the Engine (Daily Challenge)", tag: "GAME", desc: "Daily 3-market blind calibration game", url: "https://predictions.navigatorslab.com/challenge", kw: "challenge game calibration brier daily" },
];

const qEl = document.getElementById("q");
const listEl = document.getElementById("list");
let selIdx = 0;
let filtered = TOOLS;

function openUrl(url) {
  const api = typeof browser !== "undefined" ? browser : chrome;
  if (api && api.tabs && api.tabs.create) {
    api.tabs.create({ url });
    window.close();
  } else {
    window.open(url, "_blank", "noopener");
  }
}

function render() {
  listEl.innerHTML = "";
  if (filtered.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "No matching local tool found.";
    listEl.appendChild(empty);
    return;
  }
  if (selIdx >= filtered.length) selIdx = 0;
  filtered.forEach((t, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "item" + (idx === selIdx ? " sel" : "");
    btn.setAttribute("role", "option");
    btn.setAttribute("aria-selected", idx === selIdx ? "true" : "false");

    const left = document.createElement("div");
    const title = document.createElement("span");
    title.className = "item-title";
    title.textContent = t.name;
    const desc = document.createElement("span");
    desc.className = "item-desc";
    desc.textContent = t.desc;
    left.appendChild(title);
    left.appendChild(desc);

    const tag = document.createElement("span");
    tag.className = "item-tag";
    tag.textContent = t.tag;

    btn.appendChild(left);
    btn.appendChild(tag);
    btn.addEventListener("click", () => openUrl(t.url));
    listEl.appendChild(btn);
  });
}

function filter() {
  const tokens = (qEl.value || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!tokens.length) {
    filtered = TOOLS;
  } else {
    filtered = TOOLS.filter((t) => {
      const hay = `${t.name} ${t.desc} ${t.tag} ${t.kw}`.toLowerCase();
      return tokens.every((tok) => hay.includes(tok));
    });
  }
  selIdx = 0;
  render();
}

qEl.addEventListener("input", filter);
qEl.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown") {
    e.preventDefault();
    if (filtered.length) {
      selIdx = (selIdx + 1) % filtered.length;
      render();
    }
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    if (filtered.length) {
      selIdx = (selIdx - 1 + filtered.length) % filtered.length;
      render();
    }
  } else if (e.key === "Enter" && filtered[selIdx]) {
    e.preventDefault();
    openUrl(filtered[selIdx].url);
  }
});

render();
