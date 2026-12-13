/* ---------- shared helpers ---------- */
import { closeQuickLauncher, mountStudioBar, openQuickLauncher } from './studioBar';
import { consumeChainFile, getChainTargetsForFile, stashChainFile } from './localChain';

/* ---------- announcements: one polite live region per page ----------
 * Every tool reports its result through status(); routing that through an
 * aria-live region means screen readers finally hear the outcome of async
 * work (WCAG 2.2 4.1.3 Status Messages). One region per page, created on
 * first use, reused for the session. */
let liveRegion: HTMLElement | null = null;
function liveEl(): HTMLElement {
  if (liveRegion && liveRegion.isConnected) return liveRegion;
  liveRegion = document.createElement('div');
  liveRegion.id = 'nl-live';
  liveRegion.setAttribute('aria-live', 'polite');
  liveRegion.setAttribute('role', 'status');
  liveRegion.className = 'nl-sr-only';
  // Inline so it works even before styles.css loads.
  liveRegion.style.cssText =
    'position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;';
  document.body.appendChild(liveRegion);
  return liveRegion;
}
export function announce(msg: string): void {
  if (!msg) return;
  const el = liveEl();
  // Swap through empty so repeated identical messages re-announce.
  el.textContent = '';
  setTimeout(() => { el.textContent = msg; }, 30);
}

/* ---------- keyboard: dropzones + global shortcuts ----------
 * Dropzones are divs: invisible to Enter/Space and to assistive tech unless
 * we make them interactive. onDrop() now wires role/tabindex/activation and
 * reads the tool's own intent from data-accept / data-multiple attributes.
 * A global driver adds the "?" cheat-sheet, Escape, and g-then-key navigation
 * between hub surfaces — all optional per page, zero per-tool code. */

/** Activates the platform file picker inside a user-gesture handler. */
function pickNow(el: HTMLElement): void {
  const inp = document.createElement('input');
  inp.type = 'file';
  if (el.dataset.accept) inp.accept = el.dataset.accept;
  inp.multiple = el.dataset.multiple !== 'false';
  inp.style.display = 'none';
  // Attached to the DOM before click(): some engines (Safari) ignore
  // click() on detached file inputs, and automation tooling only
  // intercepts choosers for in-document inputs.
  inp.onchange = () => {
    if (inp.files?.length) el.dispatchEvent(new CustomEvent('nl-pick', { detail: Array.from(inp.files) }));
    inp.remove();
  };
  document.body.appendChild(inp);
  inp.click();
}

function makeDropzoneKeyboardAccessible(el: HTMLElement): void {
  // Native form controls (textarea, input, button, …) are already focusable
  // and keyboard-activatable — adding role=button would clobber their
  // semantics. Their drop/paste path needs no extra wiring.
  const tag = el.tagName;
  const native = tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT' || tag === 'BUTTON' || (tag === 'A' && el.hasAttribute('href'));
  if (native || el.getAttribute('role')) return;
  el.setAttribute('role', 'button');
  if (!el.getAttribute('aria-label')) {
    el.setAttribute('aria-label', 'Add files: press Enter to open the file picker, or drop files here');
  }
  el.setAttribute('tabindex', '0');
  el.addEventListener('keydown', (e) => {
    const on = e.target === el; // ignore keydowns bubbling from inner controls
    if (on && (e.key === 'Enter' || (e.key === ' ' && !e.repeat))) {
      e.preventDefault();
      pickNow(el);
    }
  });
  el.addEventListener('nl-pick', (e) => {
    const files = (e as CustomEvent<File[]>).detail;
    if (files.length) el.dispatchEvent(new CustomEvent('nl-files', { detail: files }));
  });
}

let shortcutDriverInstalled = false;
type ShortcutSpec = { keys: string; label: string; run: () => void };
const pageShortcuts: ShortcutSpec[] = [];

/** Register a page-level shortcut, shown in the "?" cheat-sheet. */
export function onKey(keys: string, label: string, run: () => void): void {
  pageShortcuts.push({ keys, label, run });
  installShortcutDriver();
}

function keyMatches(e: KeyboardEvent, combo: string): boolean {
  const parts = combo.toLowerCase().split('+');
  const wantKey = parts[parts.length - 1];
  const wantMod = (name: 'mod' | 'shift' | 'alt') =>
    name === 'mod' ? (e.ctrlKey || e.metaKey) : name === 'shift' ? e.shiftKey : e.altKey;
  const mods = parts.slice(0, -1) as ('mod' | 'shift' | 'alt')[];
  const key = e.key.toLowerCase();
  if (key !== wantKey && !(wantKey === 'esc' && key === 'escape')) return false;
  return (['mod', 'shift', 'alt'] as const).every((m) => mods.includes(m) === wantMod(m));
}

function installShortcutDriver(): void {
  if (shortcutDriverInstalled || typeof document === 'undefined') return;
  shortcutDriverInstalled = true;
  let gPending = false;
  let gTimer = 0;
  let overlay: HTMLElement | null = null;

  const hideOverlay = () => { overlay?.remove(); overlay = null; };
  const showOverlay = () => {
    if (overlay) { hideOverlay(); return; }
    overlay = document.createElement('div');
    overlay.className = 'nl-shortcuts';
    const rows: string[] = [];
    const all = [
      ...pageShortcuts,
      { keys: '?', label: 'Toggle this cheat-sheet', run: () => {} },
      { keys: 'g h', label: 'Go to the hub', run: () => {} },
      { keys: 'g a', label: 'Go to agent mode docs', run: () => {} },
    ];
    for (const s of all) rows.push(`<div class="nl-sc-row"><kbd>${s.keys}</kbd><span>${s.label}</span></div>`);
    overlay.innerHTML =
      '<div class="nl-sc-panel" role="dialog" aria-label="Keyboard shortcuts">' +
      '<h2>Keyboard shortcuts</h2>' + rows.join('') +
      '<p class="nl-sc-foot">Press ? to close · Esc always closes</p></div>';
    overlay.addEventListener('click', (e) => { if (e.target === overlay) hideOverlay(); });
    document.body.appendChild(overlay);
    announce('Keyboard shortcuts overlay open. Escape closes it.');
  };

  document.addEventListener('keydown', (e) => {
    const t = e.target as HTMLElement | null;
    const typing = !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
    // Escape closes overlays even from inside fields.
    if (e.key === 'Escape') { hideOverlay(); closeQuickLauncher(); return; }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      hideOverlay();
      openQuickLauncher();
      return;
    }
    if (typing || e.defaultPrevented) return;
    if (gPending) {
      gPending = false;
      clearTimeout(gTimer);
      if (e.key === 'h') { location.href = 'https://navigatorslab.com/#catalog'; return; }
      if (e.key === 'a') { location.href = './agents.html'; return; }
      if (e.key === 's') { location.href = './status.html'; return; }
      if (e.key === '?') { showOverlay(); return; }
      return;
    }
    if (e.key === 'g' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      gPending = true;
      gTimer = window.setTimeout(() => { gPending = false; }, 1200);
      return;
    }
    if (e.key === '?') { e.preventDefault(); showOverlay(); return; }
    for (const s of pageShortcuts) {
      if (keyMatches(e, s.keys)) {
        e.preventDefault();
        s.run();
        return;
      }
    }
  });
}

/** await an <input type=file> (or drop) → File[] */
export function pickFiles(accept: string, { multiple = true }: { multiple?: boolean } = {}): Promise<File[]> {
  return new Promise((resolve) => {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = accept;
    inp.multiple = multiple;
    inp.onchange = () => resolve(inp.files ? Array.from(inp.files) : []);
    inp.click();
  });
}

/** Wire a drop zone element; returns a cleanup fn.
 *  The element becomes keyboard-activatable (Enter/Space open the picker).
 *  Pass { accept, multiple } (or set data-accept / data-multiple in markup)
 *  so the picker matches the tool's own constraints; the tool's drop callback
 *  then handles those files exactly like a drop. */
let handoffConsumed = false;

export function onDrop(
  el: HTMLElement,
  cb: (files: File[]) => void,
  opts: { accept?: string; multiple?: boolean } = {},
): () => void {
  if (opts.accept) el.dataset.accept = opts.accept;
  if (opts.multiple === false) el.dataset.multiple = 'false';
  makeDropzoneKeyboardAccessible(el);
  const onFiles = (files: File[]) => {
    if (files.length) cb(files);
  };
  el.addEventListener('nl-files', (e) => onFiles((e as CustomEvent<File[]>).detail));
  if (!handoffConsumed && typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('handoff') === '1') {
      handoffConsumed = true;
      try {
        const cleanUrl = new URL(window.location.href);
        cleanUrl.searchParams.delete('handoff');
        window.history.replaceState(null, '', cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
      } catch { /* ignore */ }
      void consumeChainFile().then((incoming) => {
        if (!incoming) return;
        onFiles([incoming.file]);
        toast(`Loaded ${incoming.file.name} from local RAM (0 bytes uploaded)`);
      });
    }
  }
  const over = (e: DragEvent) => { e.preventDefault(); el.classList.add('dz-over'); };
  const leave = () => el.classList.remove('dz-over');
  const drop = (e: DragEvent) => {
    e.preventDefault();
    el.classList.remove('dz-over');
    const files = e.dataTransfer?.files ? Array.from(e.dataTransfer.files) : [];
    onFiles(files);
  };
  el.addEventListener('dragover', over);
  el.addEventListener('dragleave', leave);
  el.addEventListener('drop', drop);
  // Paste support: Ctrl/Cmd+V an image (screenshot!) or copied files anywhere
  // on the page — goes to the page's drop zone. Snipping tool → share in 2s.
  const paste = (e: ClipboardEvent) => {
    const items = e.clipboardData?.files;
    if (!items?.length) return;
    const files = Array.from(items);
    e.preventDefault();
    onFiles(files);
    el.classList.remove('dz-over');
  };
  document.addEventListener('paste', paste);
  return () => {
    el.removeEventListener('dragover', over);
    el.removeEventListener('dragleave', leave);
    el.removeEventListener('drop', drop);
    document.removeEventListener('paste', paste);
  };
}

/** SHA-256 of a blob, hex-encoded — lets tools prove "same bytes, minus the metadata". */
export async function sha256Hex(blob: Blob): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer());
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Trigger a browser download of a blob, followed by a debounced post-export local-RAM confirmation strip. */
export function download(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  exportStripState.lastExport = { blob, name };
  schedulePostExportStrip();
}

/* ---------- Post-Export Zero-Interruption Confirmation Strip + Desktop PWA Install Hook ---------- */
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const exportStripState: {
  burstCount: number;
  debounceTimer: number | null;
  hideTimer: number | null;
  deferredPrompt: BeforeInstallPromptEvent | null;
  hookInstalled: boolean;
  lastExport: { blob: Blob; name: string } | null;
} = {
  burstCount: 0,
  debounceTimer: null,
  hideTimer: null,
  deferredPrompt: null,
  hookInstalled: false,
  lastExport: null,
};

function installPwaPromptHook(): void {
  if (exportStripState.hookInstalled || typeof window === 'undefined') return;
  exportStripState.hookInstalled = true;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    exportStripState.deferredPrompt = e as BeforeInstallPromptEvent;
  });
  window.addEventListener('appinstalled', () => {
    exportStripState.deferredPrompt = null;
  });
}

function isStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = navigator as Navigator & { standalone?: boolean };
  return (
    (typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches) ||
    nav.standalone === true
  );
}

function isExportStripMuted(): boolean {
  try {
    if (sessionStorage.getItem('nl_export_strip_acted') === '1') return true;
    const until = Number(localStorage.getItem('nl_export_strip_mute_until') || '0');
    return Number.isFinite(until) && Date.now() < until;
  } catch {
    return false;
  }
}

export function schedulePostExportStrip(): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  if (isExportStripMuted()) return;
  exportStripState.burstCount += 1;
  if (exportStripState.debounceTimer !== null) {
    window.clearTimeout(exportStripState.debounceTimer);
  }
  exportStripState.debounceTimer = window.setTimeout(() => {
    const count = exportStripState.burstCount;
    exportStripState.burstCount = 0;
    exportStripState.debounceTimer = null;
    renderPostExportStrip(count);
  }, 600);
}

function renderPostExportStrip(fileCount: number): void {
  if (typeof document === 'undefined' || isExportStripMuted()) return;
  document.getElementById('nl-export-strip')?.remove();
  if (exportStripState.hideTimer !== null) {
    window.clearTimeout(exportStripState.hideTimer);
    exportStripState.hideTimer = null;
  }

  const standalone = isStandalonePwa();
  const hasPrompt = exportStripState.deferredPrompt !== null;
  const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');
  const shortcut = isMac ? '⌘D' : 'Ctrl+D';
  const countLabel = fileCount > 1 ? `${fileCount} files processed` : 'Processed';

  const bar = document.createElement('div');
  bar.id = 'nl-export-strip';
  bar.className = 'nl-export-strip';
  bar.setAttribute('role', 'status');
  bar.setAttribute('aria-live', 'polite');

  const msg = document.createElement('div');
  msg.className = 'nl-export-msg';
  msg.innerHTML = `<span class="nl-export-check" aria-hidden="true">✓</span><span><strong>${countLabel} 100% in local RAM</strong> — 0 bytes uploaded.</span>`;

  const actions = document.createElement('div');
  actions.className = 'nl-export-actions';

  const dismiss = (persistMute: boolean) => {
    if (exportStripState.hideTimer !== null) {
      window.clearTimeout(exportStripState.hideTimer);
      exportStripState.hideTimer = null;
    }
    bar.classList.remove('show');
    window.setTimeout(() => bar.remove(), 220);
    if (persistMute) {
      try {
        localStorage.setItem('nl_export_strip_mute_until', String(Date.now() + 86_400_000));
      } catch { /* ignore */ }
    }
  };

  const lastExp = exportStripState.lastExport;
  const chainTargets = lastExp
    ? getChainTargetsForFile(lastExp.name, lastExp.blob.type, toolSlugFromPath())
    : [];
  for (const target of chainTargets) {
    const chainBtn = document.createElement('button');
    chainBtn.type = 'button';
    chainBtn.className = 'nl-exp-btn chain';
    chainBtn.textContent = target.label;
    chainBtn.title = 'Transfer output directly in local browser IndexedDB — 0 bytes uploaded';
    chainBtn.addEventListener('click', async () => {
      if (!lastExp) return;
      chainBtn.disabled = true;
      chainBtn.textContent = 'Transferring…';
      const ok = await stashChainFile(lastExp.blob, lastExp.name, toolSlugFromPath());
      if (ok) {
        window.location.href = target.href;
      } else {
        window.location.href = target.href.replace(/([?&])handoff=1&?/, '$1').replace(/[?&]$/, '');
      }
    });
    actions.appendChild(chainBtn);
  }

  if (!standalone && hasPrompt) {
    const installBtn = document.createElement('button');
    installBtn.type = 'button';
    installBtn.className = 'nl-exp-btn primary';
    installBtn.textContent = 'Install Offline App';
    installBtn.addEventListener('click', async () => {
      const p = exportStripState.deferredPrompt;
      if (!p) return;
      try {
        await p.prompt();
        await p.userChoice;
      } catch { /* ignore */ }
      exportStripState.deferredPrompt = null;
      try { sessionStorage.setItem('nl_export_strip_acted', '1'); } catch { /* ignore */ }
      dismiss(false);
    });
    actions.appendChild(installBtn);
  } else if (!standalone) {
    const bmBtn = document.createElement('button');
    bmBtn.type = 'button';
    bmBtn.className = 'nl-exp-btn';
    bmBtn.textContent = `Bookmark (${shortcut})`;
    bmBtn.addEventListener('click', () => {
      bmBtn.textContent = `Press ${shortcut} to save`;
      announce(`Press ${shortcut} to bookmark this local tool for offline access.`);
      try { sessionStorage.setItem('nl_export_strip_acted', '1'); } catch { /* ignore */ }
      window.setTimeout(() => { bmBtn.textContent = `Bookmark (${shortcut})`; }, 3000);
    });
    actions.appendChild(bmBtn);
  }

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'nl-exp-btn';
  copyBtn.textContent = 'Copy Tool Link';
  copyBtn.addEventListener('click', async () => {
    const ok = await copyTextToClipboard(window.location.href.split('#')[0]);
    copyBtn.textContent = ok ? 'Link Copied ✓' : 'Copy Failed';
    if (ok) {
      try { sessionStorage.setItem('nl_export_strip_acted', '1'); } catch { /* ignore */ }
    }
    window.setTimeout(() => { copyBtn.textContent = 'Copy Tool Link'; }, 2400);
  });
  actions.appendChild(copyBtn);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'nl-exp-close';
  closeBtn.setAttribute('aria-label', 'Dismiss confirmation bar for 24 hours');
  closeBtn.textContent = '×';
  closeBtn.addEventListener('click', () => dismiss(true));
  actions.appendChild(closeBtn);

  bar.appendChild(msg);
  bar.appendChild(actions);
  document.body.appendChild(bar);
  requestAnimationFrame(() => bar.classList.add('show'));

  exportStripState.hideTimer = window.setTimeout(() => dismiss(false), standalone ? 6000 : 14_000);
}

/** status line helper: el(id).status('msg') — announces politely for SRs. */
export function status(el: HTMLElement | null, msg: string, kind: 'info' | 'ok' | 'err' | 'warn' = 'info'): void {
  if (!el) return;
  el.textContent = msg;
  el.dataset.kind = kind;
  el.hidden = !msg;
  if (msg) announce(msg);
}

export const $ = (sel: string): HTMLElement => {
  const el = document.querySelector(sel);
  if (!el) throw new Error(`missing element ${sel}`);
  return el as HTMLElement;
};

export function fmtBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

export function fmtDate(d: Date | null): string {
  if (!d || isNaN(d.getTime())) return '—';
  return d.toLocaleString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

/** canvas → blob */
export function canvasBlob(canvas: HTMLCanvasElement, type = 'image/png', quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), type, quality),
  );
}

/** draw an image file to a canvas at (at most) maxW/maxH */
export async function fileToCanvas(file: File | Blob, maxW?: number, maxH?: number): Promise<HTMLCanvasElement> {
  const img = await fileToImage(file);
  return imageToCanvas(img, maxW, maxH);
}

export function fileToImage(file: File | Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('not a decodable image')); };
    img.src = url;
  });
}

export function imageToCanvas(img: HTMLImageElement | ImageBitmap, maxW?: number, maxH?: number): HTMLCanvasElement {
  const w = 'naturalWidth' in img ? img.naturalWidth : img.width;
  const h = 'naturalHeight' in img ? img.naturalHeight : img.height;
  let sw = w, sh = h;
  if (maxW && maxH && (w > maxW || h > maxH)) {
    const r = Math.min(maxW / w, maxH / h);
    sw = Math.max(1, Math.round(w * r));
    sh = Math.max(1, Math.round(h * r));
  }
  const c = document.createElement('canvas');
  c.width = sw; c.height = sh;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img as CanvasImageSource, 0, 0, sw, sh);
  return c;
}

/* ---------- clipboard: copy anything, announce the outcome ----------
 * Downloads are a commitment; copy is a decision the user can undo by
 * overwriting their clipboard. The best-in-class tools (Squoosh, Figma)
 * offer both on every output. These helpers make that a one-liner. */

/** Copy a blob (PNG canvas output, PDF, CSV bytes…) to the clipboard. */
export async function copyBlobToClipboard(blob: Blob): Promise<boolean> {
  try {
    // ClipboardItem accepts a promise so the MIME sniff happens while the
    // permission prompt is still up — snappier on Chrome, works on Safari.
    const item = new ClipboardItem({ [blob.type || 'application/octet-stream']: blob });
    await navigator.clipboard.write([item]);
    return true;
  } catch {
    return false;
  }
}

/** Copy text; falls back to the legacy path when the async API is blocked. */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

/** Wire a copy button: copies, toasts, announces. Returns the handler for
 *  rebinding after re-renders. */
export function bindCopyButton(
  btn: HTMLButtonElement,
  getPayload: () => Promise<Blob | string> | Blob | string,
  label = 'Copied to clipboard',
): void {
  btn.addEventListener('click', async () => {
    try {
      const payload = await getPayload();
      const ok = typeof payload === 'string'
        ? await copyTextToClipboard(payload)
        : await copyBlobToClipboard(payload);
      toast(ok ? label : 'Copy failed — use Download instead');
      if (!ok) announce('Copy failed. The download button still works.');
    } catch {
      toast('Nothing to copy yet');
    }
  });
}

/** minimum viable toast — some flows want a transient confirmation */
export function toast(msg: string): void {
  const t = document.createElement('div');
  t.className = 'nl-toast';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.classList.add('show'));
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 2600);
  announce(msg);
}

/* ---------- 2026 Studio Chrome Enhancer (applies cleanly to all 24 local tool pages) ---------- */
const TOOL_ICON_MAP: Record<string, string> = {
  exif: '<path d="M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6l7-3z"/><circle cx="12" cy="11" r="2.2"/>',
  metadata: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.2-4.2"/><path d="M9 11h4"/>',
  shrink: '<path d="M4 14h6v6M20 10h-6V4M14 10l6-6M10 14l-6 6"/>',
  scan: '<path d="M4 7V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v2M20 17v2a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-2"/><line x1="4" y1="12" x2="20" y2="12"/>',
  sign: '<path d="M3 17c2-4 4-4 5 0s3 2 5-3c1-2.5 2.5-2 3.5 1.5"/><path d="M3 21h18"/>',
  receipts: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  ocr: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h5M8 17h8"/>',
  qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 14h2v6h-6v-2"/>',
  pdfpages: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
  textdiff: '<path d="M6 6h5v12H6zM13 6h5v12h-5z"/><path d="M8 10h1M15 10h1M15 14h1"/>',
  textstats: '<path d="M4 19h16M7 15v-5M12 15V7M17 15v-8"/>',
  audio: '<path d="M4 12v0M8 8v8M12 5v14M16 9v6M20 11v2"/>',
  invoice: '<path d="M6 3h12v18l-2.5-1.5L13 21l-2.5-1.5L8 21l-2-1.5V3z"/><path d="M9 9h6M9 13h4"/>',
  rename: '<path d="M4 7h10M4 12h7M4 17h12"/><path d="M17 10l3 3-3 3"/>',
  printprep: '<path d="M6 9V4h12v5"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v6H7z"/>',
  breachcheck: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.2"/>',
  agents: '<rect x="5" y="6" width="14" height="12" rx="3"/><circle cx="9.5" cy="12" r="1.3"/><circle cx="14.5" cy="12" r="1.3"/><path d="M12 3v3"/>',
  status: '<path d="M3 12h4l2.5-6 4 12 2.5-6H21"/>',
};

function toolSlugFromPath(): string {
  const seg = (location.pathname.split('/').pop() || '').replace(/\.html$/i, '').toLowerCase();
  return seg || 'exif';
}

function makeToolIconSvg(slug: string): string {
  const body = TOOL_ICON_MAP[slug] || '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>';
  return `<svg class="nl-ico-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

function stripLeadingEmoji(raw: string): string {
  return raw.replace(/^[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\u200D\s]+/u, '').trim();
}

function installStudioChrome(): void {
  if (typeof document === 'undefined' || !document.querySelector('header.nl-top')) return;
  mountStudioBar();
  const root = document.documentElement;
  const saved = (() => {
    try {
      const t = localStorage.getItem('nl_tools_theme');
      if (t === 'light' || t === 'dark') return t;
      const st = localStorage.getItem('nl_structure');
      if (st === 'bento') return 'light';
      if (st === 'blueprint') return 'dark';
    } catch { /* ignore */ }
    return 'light';
  })();
  root.setAttribute('data-theme', saved);

  // 1. Clean monochrome brand mark + theme toggle + Studio link in header.nl-top
  const header = document.querySelector('header.nl-top');
  if (header && !header.hasAttribute('data-nl-enhanced')) {
    header.setAttribute('data-nl-enhanced', '1');
    const brand = header.querySelector('.brand');
    if (brand) {
      brand.innerHTML =
        '<span class="nl-brand-badge" aria-hidden="true">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 12 5l7 14"/><circle cx="12" cy="5" r="1.8" fill="currentColor" stroke="none"/></svg>' +
        '</span><span>NavigatorsLab <b>Tools</b></span>';
    }
    const studioLink = document.createElement('a');
    studioLink.className = 'plain nl-studio-link';
    studioLink.href = 'https://navigatorslab.com/';
    studioLink.textContent = '← Studio';
    const themeBtn = document.createElement('button');
    themeBtn.type = 'button';
    themeBtn.className = 'nl-theme-btn';
    const syncLabel = (cur: string) => {
      themeBtn.textContent = cur === 'light' ? 'Dark' : 'Light';
      themeBtn.setAttribute('aria-label', cur === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
    };
    syncLabel(saved);
    themeBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      syncLabel(next);
      try { localStorage.setItem('nl_tools_theme', next); } catch { /* ignore */ }
    });
    header.appendChild(studioLink);
    header.appendChild(themeBtn);
  }

  // 2. Replace raw leading emoji in h1 with crisp monochrome SVG badge
  const slug = toolSlugFromPath();
  const h1 = document.querySelector('main h1');
  if (h1 && !h1.querySelector('.nl-h1-badge')) {
    const cleanText = stripLeadingEmoji(h1.textContent || '');
    if (cleanText) {
      h1.classList.add('nl-h1-enhanced');
      h1.innerHTML = `<span class="nl-h1-badge">${makeToolIconSvg(slug)}</span><span>${cleanText.replace(/</g, '&lt;')}</span>`;
    }
  }

  // 3. Replace raw emoji inside .drop .big with crisp upload SVG
  const dropBig = document.querySelector('.drop .big');
  if (dropBig && !dropBig.querySelector('svg')) {
    dropBig.innerHTML =
      '<svg class="nl-drop-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M12 15V4m0 0-4 4m4-4 4 4"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>';
  }

  // 4. Clean 3-cell Local Sandbox Proof & Quick Navigation Strip above footer (eliminates empty bottom void)
  const main = document.querySelector('main');
  if (main && !document.querySelector('.nl-proof-strip')) {
    const isBreach = slug === 'breachcheck';
    const strip = document.createElement('section');
    strip.className = 'nl-proof-strip';
    strip.setAttribute('aria-label', 'Local Sandbox Guarantees and Quick Navigation');
    strip.innerHTML =
      '<div class="nl-proof-card">' +
        '<span class="nl-proof-kicker">TRUST BOUNDARY</span>' +
        `<strong>${isBreach ? '5-Char SHA-1 k-Anonymity' : '0 Bytes Uploaded'}</strong>` +
        `<p>${isBreach ? 'Only the first 5 SHA-1 hex characters leave your tab; full hash checks run locally.' : 'Enforced by CSP connect-src sandbox. Verify zero outbound file traffic in DevTools.'}</p>` +
      '</div>' +
      '<div class="nl-proof-card">' +
        '<span class="nl-proof-kicker">OFFLINE ENGINE</span>' +
        '<strong>100% Local Browser RAM</strong>' +
        '<p>Runs directly on your CPU via WebCrypto, Canvas &amp; WebAssembly — no accounts, no cookies, no limits.</p>' +
      '</div>' +
      '<div class="nl-proof-card">' +
        '<span class="nl-proof-kicker">NAVIGATORSLAB SUITE</span>' +
        '<strong>Switch Flagship Tools</strong>' +
        '<div class="nl-proof-links">' +
          '<a href="https://navigatorslab.com/#catalog">All Tools</a>' +
          '<a href="https://navigatorslab.com/pdf-studio/">PDF Studio</a>' +
          '<a href="https://navigatorslab.com/reimagine/">Reimagine</a>' +
          '<a href="./agents.html">Agent MCP</a>' +
        '</div>' +
      '</div>';
    main.appendChild(strip);
  }
}

/* Pages import dom.ts unconditionally, so every page gets the base layer:
 * "?" cheat-sheet, Esc, g-then-key navigation, and 2026 Studio Chrome. */
installShortcutDriver();
installStudioChrome();
installPwaPromptHook();
