/* Unified 28px NavigatorsLab Ecosystem Top Bar + Global ⌘K / Ctrl+K Utility Launcher */

export interface LauncherEntry {
  label: string;
  group: string;
  hint: string;
  href: string;
  keywords: string;
}

export const STUDIO_LAUNCHER_ITEMS: ReadonlyArray<LauncherEntry> = [
  { label: 'Playwright Trace Forensics', group: 'Dev & QA Sandboxes', hint: '0 Uploads', href: '/tools/playwrighttrace.html', keywords: 'playwright trace har selector hydration 5xx qa' },
  { label: 'A11y Tree Diff (WCAG-AAA)', group: 'Dev & QA Sandboxes', hint: '0 Uploads', href: '/tools/a11ytreediff.html', keywords: 'accessibility a11y aria role diff keyboard wcag' },
  { label: 'Webhook & Idempotency Harness', group: 'Dev & QA Sandboxes', hint: '0 Uploads', href: '/tools/webhookharness.html', keywords: 'webhook hmac idempotency replay stripe retry' },
  { label: 'SQL Migration Rig (Lock & Checksum)', group: 'Dev & QA Sandboxes', hint: '0 Uploads', href: '/tools/migrationrig.html', keywords: 'sql migration ddl lock checksum rollback postgres' },
  { label: 'Contract Harness (Consumer/Provider)', group: 'Dev & QA Sandboxes', hint: '0 Uploads', href: '/tools/contractharness.html', keywords: 'contract api json schema breaking change provider' },
  { label: 'Flake Radar (CI Entropy & JUnit)', group: 'Dev & QA Sandboxes', hint: '0 Uploads', href: '/tools/flakeradar.html', keywords: 'flake ci junit retry entropy quarantine test' },
  { label: 'Photo Privacy Kit (Strip EXIF GPS)', group: 'Browser Utilities', hint: '0 Uploads', href: '/tools/exif.html', keywords: 'exif gps metadata camera photo strip jpg png webp' },
  { label: 'Metadata Checker (PDF / DOCX / Image)', group: 'Browser Utilities', hint: '0 Uploads', href: '/tools/metadata.html', keywords: 'metadata author audit pdf docx xlsx pptx exif' },
  { label: 'Image Shrinker & WebP Compressor', group: 'Browser Utilities', hint: '0 Uploads', href: '/tools/shrink.html', keywords: 'shrink compress resize image webp jpg png' },
  { label: 'PDF Pages (Merge / Split / Rotate)', group: 'Browser Utilities', hint: '0 Uploads', href: '/tools/pdfpages.html', keywords: 'pdf merge split reorder rotate pages' },
  { label: 'Document Scanner & Crop', group: 'Browser Utilities', hint: '0 Uploads', href: '/tools/scan.html', keywords: 'scan camera document perspective crop straighten' },
  { label: 'E-Sign Pad (Draw Signature)', group: 'Browser Utilities', hint: '0 Uploads', href: '/tools/sign.html', keywords: 'sign signature draw transparent png ink' },
  { label: 'Receipt OCR → Text & CSV (Local WASM)', group: 'Browser Utilities', hint: '0 Uploads', href: '/tools/ocr.html', keywords: 'ocr receipt tesseract scan text csv' },
  { label: 'Receipts-to-PDF Expense Bundler', group: 'Browser Utilities', hint: '0 Uploads', href: '/tools/receipts.html', keywords: 'receipts expense pdf bundle reimbursement' },
  { label: 'Invoice PDF Generator', group: 'Browser Utilities', hint: '0 Uploads', href: '/tools/invoice.html', keywords: 'invoice pdf freelance billing' },
  { label: 'Text & Code Diff Checker', group: 'Browser Utilities', hint: '0 Uploads', href: '/tools/textdiff.html', keywords: 'diff compare text code contract json' },
  { label: 'Audio Trimmer (MP3 / WAV)', group: 'Browser Utilities', hint: '0 Uploads', href: '/tools/audio.html', keywords: 'audio trim cut mp3 wav waveform' },
  { label: 'Offline QR Code Generator', group: 'Browser Utilities', hint: '0 Uploads', href: '/tools/qr.html', keywords: 'qr wifi vcard svg png' },
  { label: 'Password Breach Check (k-Anonymity)', group: 'Browser Utilities', hint: 'Local SHA-1', href: '/tools/breachcheck.html', keywords: 'breach password pwned security sha1' },
  { label: 'Batch File Renamer', group: 'Browser Utilities', hint: '0 Uploads', href: '/tools/rename.html', keywords: 'rename batch regex files zip' },
  { label: 'Text Stats & Readability', group: 'Browser Utilities', hint: '0 Uploads', href: '/tools/textstats.html', keywords: 'word count readability stats text' },
  { label: 'Print Prep & Crop Marks', group: 'Browser Utilities', hint: '0 Uploads', href: '/tools/printprep.html', keywords: 'print bleed crop marks pdf' },
  { label: 'All 29 NavigatorsLab Tools Catalog', group: 'Ecosystem', hint: 'Main Catalog', href: 'https://navigatorslab.com/#catalog', keywords: 'all tools catalog pwa offline hub' },
  { label: 'PDF Studio — Redact PDF (+ SHA-256 Receipt)', group: 'PDF Studio', hint: '3-Pass Gate', href: 'https://navigatorslab.com/pdf-studio/?tool=redact', keywords: 'pdf redact permanent hipaa legal receipt' },
  { label: 'PDF Studio — Edit Text & Sign Offline', group: 'PDF Studio', hint: '0 Uploads', href: 'https://navigatorslab.com/pdf-studio/', keywords: 'pdf studio edit sign merge forms ocr' },
  { label: 'NavigatorsLab Studio Home', group: 'Ecosystem', hint: 'navigatorslab.com', href: 'https://navigatorslab.com/', keywords: 'home studio flagships architecture' },
  { label: 'Navigators Insights — Multi-Source News', group: 'Ecosystem', hint: '4-Col Splits', href: 'https://insights.navigatorslab.com/', keywords: 'insights news briefing trends podcast' },
  { label: 'Navigators Predictions — Kalshi & Polymarket', group: 'Ecosystem', hint: 'SHA-256 Ledger', href: 'https://predictions.navigatorslab.com/', keywords: 'predictions kalshi polymarket odds brier' },
  { label: 'Beat the Engine — Daily 3-Market Challenge', group: 'Ecosystem', hint: 'Daily Game', href: 'https://predictions.navigatorslab.com/challenge', keywords: 'beat engine challenge daily streak brier' },
  { label: '$0/mo Cloudflare Edge Architecture Postmortem', group: 'Ecosystem', hint: 'Engineering', href: 'https://navigatorslab.com/engineering/zero-dollar-edge-architecture', keywords: 'architecture postmortem zero dollar cloudflare' },
];

export function filterLauncherEntries(query: string): LauncherEntry[] {
  const toks = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!toks.length) return [...STUDIO_LAUNCHER_ITEMS];
  return STUDIO_LAUNCHER_ITEMS.filter((it) => {
    const hay = `${it.label} ${it.group} ${it.hint} ${it.keywords}`.toLowerCase();
    return toks.every((tok) => hay.includes(tok));
  });
}

let launcherOverlay: HTMLElement | null = null;

export function closeQuickLauncher(): void {
  if (launcherOverlay) {
    launcherOverlay.remove();
    launcherOverlay = null;
  }
}

export function openQuickLauncher(): void {
  if (typeof document === 'undefined') return;
  if (launcherOverlay) {
    closeQuickLauncher();
    return;
  }

  const wrap = document.createElement('div');
  wrap.className = 'nl-ql-backdrop';
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'true');
  wrap.setAttribute('aria-label', 'NavigatorsLab Quick Utility Launcher');

  const panel = document.createElement('div');
  panel.className = 'nl-ql-panel';

  const head = document.createElement('div');
  head.className = 'nl-ql-head';

  const input = document.createElement('input');
  input.type = 'search';
  input.className = 'nl-ql-input';
  input.placeholder = 'Jump to any of 29 local tools, PDF Studio, Insights, or Predictions…';
  input.setAttribute('aria-label', 'Search NavigatorsLab utilities');

  const escBtn = document.createElement('button');
  escBtn.type = 'button';
  escBtn.className = 'nl-ql-esc';
  escBtn.textContent = 'Esc';
  escBtn.addEventListener('click', closeQuickLauncher);

  head.appendChild(input);
  head.appendChild(escBtn);

  const list = document.createElement('div');
  list.className = 'nl-ql-list';
  list.setAttribute('role', 'listbox');

  const foot = document.createElement('div');
  foot.className = 'nl-ql-foot';
  foot.innerHTML = '<span>↑↓ Navigate · Enter Launch · Esc Close</span><span>100% Local RAM · Zero Uploads</span>';

  panel.appendChild(head);
  panel.appendChild(list);
  panel.appendChild(foot);
  wrap.appendChild(panel);
  wrap.addEventListener('click', (e) => {
    if (e.target === wrap) closeQuickLauncher();
  });

  let activeIdx = 0;
  let visible: LauncherEntry[] = [];

  const renderRows = () => {
    visible = filterLauncherEntries(input.value);
    if (activeIdx >= visible.length) activeIdx = 0;
    list.innerHTML = '';
    if (!visible.length) {
      const empty = document.createElement('div');
      empty.className = 'nl-ql-empty';
      empty.textContent = 'No matching tool — try "exif", "redact", "ocr", "pdf", or "challenge".';
      list.appendChild(empty);
      return;
    }
    visible.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `nl-ql-row${idx === activeIdx ? ' active' : ''}`;
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', idx === activeIdx ? 'true' : 'false');
      const main = document.createElement('span');
      main.className = 'nl-ql-main';
      const grp = document.createElement('span');
      grp.className = 'nl-ql-group';
      grp.textContent = item.group;
      const lbl = document.createElement('span');
      lbl.className = 'nl-ql-label';
      lbl.textContent = item.label;
      main.appendChild(grp);
      main.appendChild(lbl);
      const hint = document.createElement('span');
      hint.className = 'nl-ql-hint';
      hint.textContent = item.hint;
      btn.appendChild(main);
      btn.appendChild(hint);
      btn.addEventListener('mouseenter', () => {
        activeIdx = idx;
        list.querySelectorAll('.nl-ql-row').forEach((r, ri) => {
          r.classList.toggle('active', ri === activeIdx);
          r.setAttribute('aria-selected', ri === activeIdx ? 'true' : 'false');
        });
      });
      btn.addEventListener('click', () => {
        closeQuickLauncher();
        location.href = item.href;
      });
      list.appendChild(btn);
    });
  };

  input.addEventListener('input', () => {
    activeIdx = 0;
    renderRows();
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeQuickLauncher();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeIdx = Math.min(Math.max(0, visible.length - 1), activeIdx + 1);
      renderRows();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeIdx = Math.max(0, activeIdx - 1);
      renderRows();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = visible[activeIdx];
      if (target) {
        closeQuickLauncher();
        location.href = target.href;
      }
    }
  });

  renderRows();
  document.body.appendChild(wrap);
  launcherOverlay = wrap;
  setTimeout(() => input.focus(), 10);
}

export function mountStudioBar(): void {
  if (typeof document === 'undefined' || document.querySelector('.nl-studio-bar')) return;
  const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');
  const kbd = isMac ? '⌘K' : 'Ctrl K';
  const nav = document.createElement('nav');
  nav.className = 'nl-studio-bar';
  nav.setAttribute('aria-label', 'NavigatorsLab Ecosystem');
  nav.innerHTML =
    '<div class="nl-studio-bar-inner">' +
      '<div class="nl-studio-bar-links">' +
        '<span class="nl-studio-bar-brand" aria-hidden="true">NL</span>' +
        '<a class="nl-studio-bar-link" href="https://navigatorslab.com/">Studio</a>' +
        '<a class="nl-studio-bar-link" href="https://navigatorslab.com/pdf-studio/">PDF Studio</a>' +
        '<a class="nl-studio-bar-link active" aria-current="page" href="https://navigatorslab.com/#catalog">All Tools</a>' +
        '<a class="nl-studio-bar-link" href="https://insights.navigatorslab.com/">Insights</a>' +
        '<a class="nl-studio-bar-link" href="https://predictions.navigatorslab.com/">Predictions</a>' +
        '<a class="nl-studio-bar-link" href="https://predictions.navigatorslab.com/challenge">Daily Challenge</a>' +
      '</div>' +
      `<button type="button" class="nl-studio-bar-cmd" id="nlToolsCmdBtn" aria-label="Open Quick Launcher (${kbd})" title="Quick jump across NavigatorsLab (${kbd})">` +
        `<span class="nl-studio-bar-cmd-label">Quick Jump</span><kbd>${kbd}</kbd>` +
      '</button>' +
    '</div>';
  document.body.insertBefore(nav, document.body.firstChild);
  nav.querySelector('#nlToolsCmdBtn')?.addEventListener('click', openQuickLauncher);
}
