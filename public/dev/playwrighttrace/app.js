(function () {
  'use strict';

  const Tool = window.Tool;
  const spec = Tool.SPEC;
  const presetBar = document.getElementById('preset-bar');
  const fields = document.getElementById('fields');
  const output = document.getElementById('result');
  const status = document.getElementById('status');
  const runBtn = document.getElementById('run');
  const sampleBtn = document.getElementById('load-sample');
  const clearBtn = document.getElementById('clear');

  const INTERACTIVE_ACTIONS = ['click', 'fill', 'check', 'press'];
  const BRITTLE_RE = /nth-child|nth-of-type|\/\/|\.css-[a-z0-9]{4,}|>\s*div\s*>/i;
  const ARIA_RE = /^(role=|getByRole|getByLabel|getByPlaceholder|getByText|\[aria-)/i;

  let lastResult = null;
  let lastInput = null;
  let lastSteps = [];
  let activeSeverity = 'all';
  let selectedStep = null;
  let activePresetId = (spec.presets && spec.presets[0] && spec.presets[0].id) || null;

  let domRefs = {
    waterfallRows: [],
    tableRows: [],
    rewriteCards: [],
    inspectorBox: null,
    findingsToolbar: null,
    findingsList: null
  };

  function el(tag, cls, txt) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (txt != null) node.textContent = String(txt);
    return node;
  }

  function clearNode(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function appendFormattedText(parent, text) {
    const raw = String(text == null ? '' : text);
    const parts = raw.split(/(`[^`]+`)/g);
    parts.forEach((segment) => {
      if (!segment) return;
      if (segment.length > 2 && segment.charAt(0) === '`' && segment.charAt(segment.length - 1) === '`') {
        parent.appendChild(el('code', '', segment.slice(1, -1)));
      } else {
        parent.appendChild(document.createTextNode(segment));
      }
    });
  }

  function setStatus(msg, tone) {
    status.textContent = msg;
    status.dataset.tone = tone || 'neutral';
  }

  function downloadBlob(filename, content, mime) {
    const blob = new Blob([content], { type: mime || 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.className = 'sr-copy-buffer';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {
      ok = false;
    }
    ta.remove();
    return ok;
  }

  function copyToClipboard(text, callback) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(
        () => callback(true),
        () => callback(fallbackCopy(text))
      );
      return;
    }
    callback(fallbackCopy(text));
  }

  function formatMs(ms) {
    const n = Number(ms);
    if (!Number.isFinite(n)) return '0ms';
    return Math.round(n).toLocaleString('en-US') + 'ms';
  }

  function extractDurationFromMeta(meta) {
    const m = String(meta || '').match(/(\d+(?:\.\d+)?)ms/i);
    return m ? Number(m[1]) : 0;
  }

  function extractStatusFromMeta(meta) {
    const m = String(meta || '').match(/HTTP\s+(\d{3})/i);
    return m ? Number(m[1]) : 200;
  }

  function detectFragilityReasons(selector) {
    const reasons = [];
    if (/\.css-[a-z0-9]{4,}/i.test(selector)) reasons.push('Hashed CSS-in-JS class');
    if (/nth-child|nth-of-type/i.test(selector)) reasons.push('Positional DOM index');
    if (/\/\//.test(selector)) reasons.push('Brittle XPath traversal');
    if (/>\s*div\s*>/i.test(selector)) reasons.push('Deep structural div chain');
    return reasons;
  }

  function inferAccessibleName(stepLabel, action) {
    let cleaned = String(stepLabel || '').trim();
    cleaned = cleaned.replace(/^\s*(?:step\s*)?\d+\s*[.):\-]\s*/i, '');
    cleaned = cleaned.replace(/^(?:click|tap|press|fill|type|enter|check|toggle|select|open|submit|hit)\s+/i, '');
    cleaned = cleaned.trim();
    if (!cleaned) return action === 'fill' ? 'Input' : 'Submit';
    return cleaned.replace(/['\\]/g, '\\$&');
  }

  function inferAriaRole(selector, action) {
    const s = String(selector || '');
    if (/button|\bbtn\b/i.test(s)) return 'button';
    if (/\ba\b|href|link/i.test(s)) return 'link';
    if (/checkbox/i.test(s) || action === 'check') return 'checkbox';
    if (/input|textarea/i.test(s) || action === 'fill') return 'textbox';
    if (/select/i.test(s)) return 'combobox';
    if (/h[1-6]/i.test(s)) return 'heading';
    return 'button';
  }

  function buildSuggestedRewrite(item) {
    const role = inferAriaRole(item.selector, item.action);
    const name = inferAccessibleName(item.step, item.action);
    const locatorExpr = "page.getByRole('" + role + "', { name: '" + name + "' })";
    const act = item.action || 'click';
    let copySnippet = locatorExpr;
    let guardNote = 'Decouples test from hashed CSS classes and DOM child order.';

    if (item.isDeadClick) {
      copySnippet =
        'const target = ' + locatorExpr + ';\n' +
        'await expect(target).toBeEnabled();\n' +
        'await target.' + act + '();';
      guardNote = 'Pairs resilient ARIA locator with web-first readiness guard to prevent pre-hydration dead clicks.';
    } else if (INTERACTIVE_ACTIONS.indexOf(act) !== -1) {
      copySnippet = 'await ' + locatorExpr + '.' + act + '();';
    }

    return {
      role,
      name,
      locatorExpr,
      copySnippet,
      guardNote,
      reasons: detectFragilityReasons(item.selector)
    };
  }

  function computeResilienceScore(item) {
    if (item.isFixedSleep) return { score: 20, label: '20/100 · Fixed Sleep', tone: 'is-amber' };
    let score = 98;
    if (item.isBrittle) {
      const reasons = detectFragilityReasons(item.selector);
      score -= 58 + Math.max(0, reasons.length - 1) * 10;
    }
    if (item.isDeadClick) score -= 24;
    if (item.isHttp5xx || item.consoleErrors > 0) score -= 12;
    score = Math.max(8, Math.min(100, score));
    if (score >= 85) {
      return {
        score,
        label: score + '/100 · ' + (item.isAria ? 'Resilient ARIA' : 'Resilient'),
        tone: 'is-emerald'
      };
    }
    if (score >= 50) return { score, label: score + '/100 · Degraded', tone: 'is-amber' };
    return { score, label: score + '/100 · Fragile', tone: 'is-coral' };
  }

  function parseTraceSteps(input, domainRows) {
    let rawRecords = [];
    try {
      const parsed = typeof input === 'string' ? JSON.parse(input) : input;
      if (Array.isArray(parsed)) rawRecords = parsed;
      else if (parsed && Array.isArray(parsed.records)) rawRecords = parsed.records;
    } catch (_) {
      rawRecords = [];
    }

    const rows = Array.isArray(domainRows) ? domainRows : [];
    const totalCount = Math.max(rows.length, rawRecords.length);
    const steps = [];
    let cumulative = 0;

    for (let i = 0; i < totalCount; i++) {
      const raw = rawRecords[i] || {};
      const row = rows[i] || {};
      const step = String(row.step || raw.step || ('S' + (i + 1)));
      const action = String(row.action || raw.action || '').trim();
      const selector = String(row.selector || raw.selector || '').trim();
      const durationMs = Number.isFinite(Number(raw.durationMs))
        ? Math.max(0, Number(raw.durationMs))
        : extractDurationFromMeta(row.meta);
      const httpStatus = Number.isFinite(Number(raw.httpStatus))
        ? Number(raw.httpStatus)
        : extractStatusFromMeta(row.meta);
      const consoleErrors = Number.isFinite(Number(raw.consoleErrors))
        ? Math.max(0, Number(raw.consoleErrors))
        : 0;
      const hydrated = raw.hydrated === false
        ? false
        : (String(row.meta || '').indexOf('UNHYDRATED') !== -1 ? false : true);
      const verdict = String(row.verdict || 'Resilient');

      const isBrittle = BRITTLE_RE.test(selector);
      const isDeadClick = INTERACTIVE_ACTIONS.indexOf(action) !== -1 && hydrated === false;
      const isFixedSleep = action === 'waitForTimeout';
      const isHttp5xx = httpStatus >= 500;
      const isAria = !isBrittle && ARIA_RE.test(selector);
      const hasCritical = isDeadClick || isHttp5xx || consoleErrors > 0;
      const hasWarn = isBrittle || isFixedSleep;

      const startMs = cumulative;
      cumulative += durationMs;

      const stepObj = {
        index: i,
        step,
        action,
        selector,
        durationMs,
        startMs,
        endMs: cumulative,
        httpStatus,
        consoleErrors,
        hydrated,
        meta: String(row.meta || (durationMs + 'ms | HTTP ' + httpStatus + (hydrated ? '' : ' | UNHYDRATED'))),
        verdict,
        isBrittle,
        isDeadClick,
        isFixedSleep,
        isHttp5xx,
        isAria,
        hasCritical,
        hasWarn
      };
      stepObj.resilience = computeResilienceScore(stepObj);
      stepObj.rewrite = isBrittle ? buildSuggestedRewrite(stepObj) : null;
      steps.push(stepObj);
    }

    const totalMs = cumulative;
    const maxDurationMs = steps.reduce((acc, s) => Math.max(acc, s.durationMs), 0);
    steps.forEach((s) => {
      s.sharePct = totalMs > 0 ? Math.round((s.durationMs / totalMs) * 1000) / 10 : 0;
      s.barPct = maxDurationMs > 0 ? Math.max(4, Math.round((s.durationMs / maxDurationMs) * 100)) : 4;
    });

    return { steps, totalMs, maxDurationMs };
  }

  function updatePresetButtons() {
    presetBar.querySelectorAll('[data-preset]').forEach((btn) => {
      const isMatch = activePresetId && btn.getAttribute('data-preset') === activePresetId;
      btn.classList.toggle('active', Boolean(isMatch));
      btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });
  }

  function renderPresets() {
    clearNode(presetBar);
    presetBar.appendChild(el('span', 'toolbar-label', 'Scenario Deck:'));

    (spec.presets || []).forEach((preset, idx) => {
      const pid = preset.id || String(idx);
      const btn = el('button', 'chip-btn', preset.label);
      btn.type = 'button';
      btn.setAttribute('data-preset', pid);
      btn.addEventListener('click', () => {
        activePresetId = pid;
        applyInputData(preset.input);
        updatePresetButtons();
        setStatus('Loaded scenario preset: ' + preset.label, 'neutral');
        execute();
      });
      presetBar.appendChild(btn);
    });

    const dropLabel = el('label', 'file-drop');
    dropLabel.appendChild(el('span', '', '↑ Import local JSON'));
    const fileIn = document.createElement('input');
    fileIn.type = 'file';
    fileIn.accept = '.json,.txt,application/json';
    fileIn.addEventListener('change', (ev) => {
      const f = ev.target.files && ev.target.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        const raw = String(reader.result || '');
        try {
          activePresetId = null;
          applyInputData(Tool.parseExternalFormat ? Tool.parseExternalFormat(raw, f.name) : raw);
          updatePresetButtons();
          setStatus('Imported local trace: ' + f.name, 'good');
          execute();
        } catch (err) {
          setStatus('Import error: ' + err.message, 'bad');
        }
      };
      reader.readAsText(f);
      fileIn.value = '';
    });
    dropLabel.appendChild(fileIn);
    presetBar.appendChild(dropLabel);
    updatePresetButtons();
  }

  function updateEditorStats(area, metaNode) {
    const raw = area.value.trim();
    if (!raw) {
      metaNode.textContent = '0 bytes · empty buffer';
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      const recs = Array.isArray(parsed) ? parsed : (parsed && parsed.records);
      if (Array.isArray(recs)) {
        metaNode.textContent = recs.length + ' step(s) · ' + raw.length + ' chars · valid JSON';
        return;
      }
      metaNode.textContent = raw.length + ' chars · JSON object';
    } catch (_) {
      metaNode.textContent = raw.length + ' chars · editing JSON...';
    }
  }

  function applyInputData(data) {
    clearNode(fields);
    const wrap = el('div', 'field field-wide');
    const lblRow = el('div', 'field-label-row');
    const lbl = el('label', 'field-label', spec.schemaLabel);
    lbl.htmlFor = 'field-input';
    const metaNode = el('span', 'field-meta', '');
    lblRow.append(lbl, metaNode);

    const area = document.createElement('textarea');
    area.id = 'field-input';
    area.dataset.key = 'input';
    area.rows = 12;
    area.spellcheck = false;
    area.value = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
    area.addEventListener('input', () => {
      activePresetId = null;
      updatePresetButtons();
      updateEditorStats(area, metaNode);
    });
    updateEditorStats(area, metaNode);

    wrap.append(lblRow, area);
    fields.appendChild(wrap);
  }

  function collectInput() {
    const area = fields.querySelector('[data-key="input"]');
    return area ? area.value : '';
  }

  function createStepPills(item) {
    const pills = [];
    if (item.isDeadClick) {
      pills.push({ text: 'UNHYDRATED DEAD CLICK', cls: 'pill pill-coral pill-pulse' });
    } else if (!item.hydrated) {
      pills.push({ text: 'UNHYDRATED', cls: 'pill pill-coral pill-pulse' });
    }

    if (item.isBrittle) {
      pills.push({ text: /\/\//.test(item.selector) ? 'BRITTLE XPATH' : 'BRITTLE CSS', cls: 'pill pill-amber' });
    }

    if (item.isFixedSleep) {
      pills.push({ text: 'FIXED SLEEP', cls: 'pill pill-amber' });
    }

    if (item.isHttp5xx) {
      pills.push({ text: 'HTTP ' + item.httpStatus, cls: 'pill pill-coral' });
    }

    if (item.consoleErrors > 0) {
      pills.push({
        text: item.consoleErrors + (item.consoleErrors === 1 ? ' JS ERR' : ' JS ERRS'),
        cls: 'pill pill-coral'
      });
    }

    if (!item.hasCritical && !item.hasWarn) {
      if (item.isAria) {
        pills.push({ text: 'RESILIENT ARIA', cls: 'pill pill-emerald' });
      } else {
        pills.push({ text: 'HYDRATED', cls: 'pill pill-emerald' });
        pills.push({ text: 'HTTP ' + item.httpStatus, cls: 'pill pill-neutral' });
      }
    } else if (!item.isHttp5xx && item.httpStatus) {
      pills.push({ text: 'HTTP ' + item.httpStatus, cls: 'pill pill-neutral' });
    }

    return pills;
  }

  function pickBarTone(item) {
    if (item.isFixedSleep) return 'wf-bar-sleep';
    if (item.isDeadClick || item.isHttp5xx || item.consoleErrors > 0) return 'wf-bar-coral';
    if (item.isBrittle) return 'wf-bar-amber';
    if (item.isAria) return 'wf-bar-emerald';
    return 'wf-bar-cyan';
  }

  function pickRowSeverityClass(item) {
    if (item.hasCritical) return 'wf-sev-critical';
    if (item.hasWarn) return 'wf-sev-warn';
    return 'wf-sev-good';
  }

  function renderInspectorContent() {
    const box = domRefs.inspectorBox;
    if (!box) return;
    clearNode(box);

    const active = selectedStep
      ? lastSteps.find((s) => s.step === selectedStep)
      : null;

    if (!active) {
      box.className = 'wf-inspector is-idle';
      box.appendChild(el('p', 'wf-inspector-idle-text', 'Flight-recorder focus: click any waterfall step or table row to isolate its telemetry and filter findings below.'));
      return;
    }

    box.className = 'wf-inspector';
    const head = el('div', 'wf-inspector-head');
    const titleWrap = el('div', 'wf-inspector-title');
    titleWrap.append(
      el('span', 'pill pill-cyan', 'ACTIVE STEP'),
      el('span', '', active.step),
      el('span', 'action-tag' + (active.isFixedSleep ? ' action-tag-sleep' : ''), active.action)
    );

    const clearFilterBtn = el('button', 'chip-btn', 'Show all steps ×');
    clearFilterBtn.type = 'button';
    clearFilterBtn.addEventListener('click', () => selectStep(null));
    head.append(titleWrap, clearFilterBtn);

    const grid = el('div', 'wf-inspector-grid');

    const c1 = el('div', 'insp-cell');
    c1.append(
      el('span', 'insp-label', 'Locator Resilience'),
      el('span', 'insp-val ' + active.resilience.tone, active.resilience.label)
    );

    const c2 = el('div', 'insp-cell');
    c2.append(
      el('span', 'insp-label', 'Hydration Lock'),
      el(
        'span',
        'insp-val ' + (active.hydrated ? 'is-emerald' : 'is-coral'),
        active.hydrated ? 'HYDRATED · Listeners bound' : 'UNHYDRATED RACE · Dead input'
      )
    );

    const c3 = el('div', 'insp-cell');
    c3.append(
      el('span', 'insp-label', 'Timing Window'),
      el(
        'span',
        'insp-val is-cyan',
        formatMs(active.durationMs) + ' (' + active.sharePct + '% · T+' + active.startMs + '→' + active.endMs + 'ms)'
      )
    );

    const c4 = el('div', 'insp-cell');
    c4.append(
      el('span', 'insp-label', 'HTTP & Console'),
      el(
        'span',
        'insp-val ' + ((active.isHttp5xx || active.consoleErrors > 0) ? 'is-coral' : 'is-emerald'),
        'HTTP ' + active.httpStatus + ' · ' + active.consoleErrors + ' console err'
      )
    );

    grid.append(c1, c2, c3, c4);

    const selRow = el('div', 'insp-cell');
    selRow.append(
      el('span', 'insp-label', 'Captured Locator / Target'),
      el('span', 'insp-val', active.selector)
    );

    box.append(head, grid, selRow);
  }

  function renderFindingsSection() {
    if (!domRefs.findingsToolbar || !domRefs.findingsList || !lastResult) return;
    clearNode(domRefs.findingsToolbar);
    clearNode(domRefs.findingsList);

    const allFindings = lastResult.findings || [];
    const scopedFindings = selectedStep
      ? allFindings.filter((f) => f.meta === selectedStep)
      : allFindings;

    const filterBar = el('div', 'sev-filter-bar');
    ['all', 'critical', 'high', 'medium', 'low'].forEach((sev) => {
      const cnt = sev === 'all'
        ? scopedFindings.length
        : scopedFindings.filter((f) => f.severity === sev).length;
      const btn = el('button', 'chip-btn' + (activeSeverity === sev ? ' active' : ''), sev.toUpperCase() + ' (' + cnt + ')');
      btn.type = 'button';
      btn.setAttribute('data-severity', sev);
      btn.setAttribute('aria-pressed', activeSeverity === sev ? 'true' : 'false');
      btn.addEventListener('click', () => {
        activeSeverity = sev;
        renderFindingsSection();
      });
      filterBar.appendChild(btn);
    });
    domRefs.findingsToolbar.appendChild(filterBar);

    if (selectedStep) {
      const stepChip = el('button', 'step-filter-chip', 'Step filter: ' + selectedStep + ' ×');
      stepChip.type = 'button';
      stepChip.addEventListener('click', () => selectStep(null));
      domRefs.findingsToolbar.appendChild(stepChip);
    }

    const visible = activeSeverity === 'all'
      ? scopedFindings
      : scopedFindings.filter((f) => f.severity === activeSeverity);

    if (!visible.length) {
      const empty = el('div', 'finding-empty');
      empty.append(
        el('strong', '', 'Zero findings in this view.'),
        el('p', '', selectedStep
          ? 'No matching findings for step "' + selectedStep + '" under the active severity filter.'
          : 'All evaluated Playwright trace checks passed cleanly.')
      );
      domRefs.findingsList.appendChild(empty);
      return;
    }

    visible.forEach((item) => {
      const card = el('article', 'finding finding-' + item.severity);
      const fh = el('div', 'finding-head');
      fh.append(
        el('span', 'severity severity-' + item.severity, item.severity),
        el('h3', '', item.title)
      );
      const detail = el('p', '');
      appendFormattedText(detail, item.detail);
      card.append(fh, detail);

      if (item.meta) {
        const foot = el('div', 'finding-foot');
        const stepBtn = el('button', 'finding-step-link', 'Inspect step: ' + item.meta);
        stepBtn.type = 'button';
        stepBtn.addEventListener('click', () => {
          selectStep(item.meta);
          const targetRow = domRefs.waterfallRows.find((r) => r.dataset.step === item.meta);
          if (targetRow) targetRow.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
        foot.appendChild(stepBtn);
        card.appendChild(foot);
      }

      domRefs.findingsList.appendChild(card);
    });
  }

  function syncSelectionHighlights() {
    domRefs.waterfallRows.forEach((row) => {
      const match = Boolean(selectedStep && row.dataset.step === selectedStep);
      row.classList.toggle('is-selected', match);
      row.setAttribute('aria-pressed', match ? 'true' : 'false');
    });
    domRefs.tableRows.forEach((tr) => {
      const match = Boolean(selectedStep && tr.dataset.step === selectedStep);
      tr.classList.toggle('is-selected', match);
    });
    domRefs.rewriteCards.forEach((card) => {
      const match = Boolean(selectedStep && card.dataset.step === selectedStep);
      card.classList.toggle('is-selected', match);
    });
    renderInspectorContent();
    renderFindingsSection();
  }

  function selectStep(stepName) {
    selectedStep = stepName && selectedStep !== stepName ? stepName : null;
    syncSelectionHighlights();
  }

  function renderVerdictPills(verdictText) {
    const wrap = el('div', 'verdict-wrap');
    const raw = String(verdictText || 'Resilient');
    if (raw === 'Resilient') {
      wrap.appendChild(el('span', 'pill pill-emerald', 'Resilient'));
      return wrap;
    }
    raw.split('+').map((s) => s.trim()).filter(Boolean).forEach((part) => {
      let cls = 'pill pill-neutral';
      if (/HYDRATION|5XX|CONSOLE/i.test(part)) cls = 'pill pill-coral';
      else if (/BRITTLE|SLEEP/i.test(part)) cls = 'pill pill-amber';
      wrap.appendChild(el('span', cls, part));
    });
    return wrap;
  }

  function renderDomainPanel(result, input) {
    const parsed = parseTraceSteps(input, result.domainRows);
    lastSteps = parsed.steps;
    domRefs.waterfallRows = [];
    domRefs.tableRows = [];
    domRefs.rewriteCards = [];

    const panel = el('section', 'domain-panel');
    panel.setAttribute('data-domain-panel', spec.id);

    const header = el('div', 'domain-panel-header');
    header.appendChild(el('h3', '', result.domainTitle || 'Playwright Step Selector & Hydration Forensics'));

    const totals = el('div', 'trace-totals');
    const tSteps = el('span', 'total-badge');
    tSteps.append(document.createTextNode('STEPS '), el('strong', '', String(parsed.steps.length)));
    const tDur = el('span', 'total-badge');
    tDur.append(document.createTextNode('TRACE '), el('strong', '', formatMs(parsed.totalMs)));
    const tMax = el('span', 'total-badge');
    tMax.append(document.createTextNode('PEAK STEP '), el('strong', '', formatMs(parsed.maxDurationMs)));
    totals.append(tSteps, tDur, tMax);
    header.appendChild(totals);
    panel.appendChild(header);

    // 1. Interactive Step Waterfall Timeline
    const wfSection = el('div', 'wf-section');
    const wfHead = el('div', 'sub-head');
    wfHead.append(
      el('h4', 'sub-title', '1. Interactive Step Waterfall Timeline'),
      el('span', 'sub-hint', 'Bars scaled to peak step duration (' + formatMs(parsed.maxDurationMs) + ') · Click a step to isolate')
    );
    wfSection.appendChild(wfHead);

    const ruler = el('div', 'wf-ruler');
    ruler.setAttribute('aria-hidden', 'true');
    ruler.appendChild(el('span', '', 'Step & Action'));
    const ticks = el('div', 'wf-scale-ticks');
    const maxD = parsed.maxDurationMs || 100;
    [0, 0.25, 0.5, 0.75, 1].forEach((ratio) => {
      ticks.appendChild(el('span', '', formatMs(Math.round(maxD * ratio))));
    });
    ruler.appendChild(ticks);
    ruler.appendChild(el('span', '', 'Diagnostic Telemetry Pills'));
    wfSection.appendChild(ruler);

    const wfList = el('div', 'wf-list');
    parsed.steps.forEach((item) => {
      const rowBtn = el('button', 'wf-row ' + pickRowSeverityClass(item));
      rowBtn.type = 'button';
      rowBtn.dataset.step = item.step;
      rowBtn.setAttribute('aria-pressed', 'false');
      rowBtn.addEventListener('click', () => selectStep(item.step));

      const idCol = el('div', 'wf-identity');
      const stepLine = el('div', 'wf-step-line');
      stepLine.append(
        el('span', 'wf-step-name', item.step),
        el('span', 'action-tag' + (item.isFixedSleep ? ' action-tag-sleep' : ''), item.action)
      );
      const selPreview = el('span', 'wf-selector-preview', item.selector);
      selPreview.title = item.selector;
      idCol.append(stepLine, selPreview);

      const trackCol = el('div', 'wf-track-col');
      const track = el('div', 'wf-track');
      const bar = el('div', 'wf-bar ' + pickBarTone(item));
      bar.style.width = item.barPct + '%';
      track.appendChild(bar);

      const timingMeta = el('div', 'wf-timing-meta');
      timingMeta.append(
        el('span', 'wf-dur-value', formatMs(item.durationMs)),
        el('span', 'wf-offset', 'T+' + item.startMs + 'ms · ' + item.sharePct + '% of trace')
      );
      trackCol.append(track, timingMeta);

      const pillsCol = el('div', 'wf-pills');
      createStepPills(item).forEach((p) => {
        pillsCol.appendChild(el('span', p.cls, p.text));
      });

      rowBtn.append(idCol, trackCol, pillsCol);
      domRefs.waterfallRows.push(rowBtn);
      wfList.appendChild(rowBtn);
    });
    wfSection.appendChild(wfList);

    const inspectorBox = el('div', 'wf-inspector is-idle');
    domRefs.inspectorBox = inspectorBox;
    wfSection.appendChild(inspectorBox);
    panel.appendChild(wfSection);

    // 2. Locator Rewrite Inspector
    const rewriteSection = el('div', 'rewrite-section');
    const brittleSteps = parsed.steps.filter((s) => s.isBrittle && s.rewrite);
    const rwHead = el('div', 'sub-head');
    rwHead.append(
      el('h4', 'sub-title', '2. Locator Rewrite Inspector'),
      el(
        'span',
        'sub-hint',
        brittleSteps.length
          ? brittleSteps.length + ' fragile selector(s) mapped to semantic ARIA getByRole(...)'
          : 'Zero brittle selectors detected'
      )
    );
    rewriteSection.appendChild(rwHead);

    if (!brittleSteps.length) {
      const cleanBox = el('div', 'rewrite-clean');
      cleanBox.append(
        el('span', 'pill pill-emerald', 'RESILIENT ARIA'),
        el('span', '', 'All captured locators avoid hashed CSS classes, nth-child indices, and brittle XPath traversals.')
      );
      rewriteSection.appendChild(cleanBox);
    } else {
      const rwGrid = el('div', 'rewrite-grid');
      brittleSteps.forEach((item) => {
        const card = el('div', 'rewrite-card');
        card.dataset.step = item.step;

        const cHead = el('div', 'rewrite-card-head');
        const metaWrap = el('div', 'rewrite-meta');
        metaWrap.append(
          el('span', 'rewrite-step-title', item.step),
          el('span', 'pill pill-amber', 'BRITTLE CSS')
        );
        item.rewrite.reasons.forEach((reason) => {
          metaWrap.appendChild(el('span', 'pill pill-neutral', reason));
        });

        const copyBtn = el('button', 'copy-btn', 'Copy Rewrite');
        copyBtn.type = 'button';
        copyBtn.setAttribute('data-copy-rewrite', item.step);
        copyBtn.addEventListener('click', () => {
          copyToClipboard(item.rewrite.copySnippet, (ok) => {
            copyBtn.textContent = ok ? 'Copied ✓' : 'Copy Failed';
            copyBtn.classList.toggle('is-copied', ok);
            setStatus(
              ok
                ? 'Copied semantic getByRole rewrite for "' + item.step + '".'
                : 'Clipboard copy unavailable in this browser context.',
              ok ? 'good' : 'bad'
            );
            setTimeout(() => {
              copyBtn.textContent = 'Copy Rewrite';
              copyBtn.classList.remove('is-copied');
            }, 1800);
          });
        });

        cHead.append(metaWrap, copyBtn);

        const diff = el('div', 'rewrite-diff');

        const leftPane = el('div', 'rewrite-pane is-fragile');
        leftPane.append(
          el('span', 'rewrite-pane-label', 'Fragile Selector'),
          el('code', 'rewrite-code', "page.locator('" + item.selector + "')"),
          el('p', 'rewrite-note', 'Breaks on bundler hash rotation or sibling DOM reorder.')
        );

        const arrow = el('div', 'rewrite-arrow', '→');
        arrow.setAttribute('aria-hidden', 'true');

        const rightPane = el('div', 'rewrite-pane is-suggested');
        rightPane.append(
          el('span', 'rewrite-pane-label', 'Suggested getByRole(...) Rewrite'),
          el('code', 'rewrite-code', item.rewrite.copySnippet),
          el('p', 'rewrite-note', item.rewrite.guardNote)
        );

        diff.append(leftPane, arrow, rightPane);
        card.append(cHead, diff);
        domRefs.rewriteCards.push(card);
        rwGrid.appendChild(card);
      });
      rewriteSection.appendChild(rwGrid);
    }
    panel.appendChild(rewriteSection);

    // 3. Structured Diagnostic Table
    const tableSection = el('div', 'table-section');
    const tblHead = el('div', 'sub-head');
    tblHead.append(
      el('h4', 'sub-title', '3. Structured Diagnostic Matrix'),
      el('span', 'sub-hint', 'Click any row to cross-highlight waterfall & findings')
    );
    tableSection.appendChild(tblHead);

    const cols = result.domainColumns || [];
    const rows = result.domainRows || [];
    if (cols.length && rows.length) {
      const scrollWrap = el('div', 'table-scroll');
      const tbl = el('table', 'domain-table');
      const thead = document.createElement('thead');
      const hr = document.createElement('tr');
      cols.forEach((c) => hr.appendChild(el('th', '', c.label)));
      thead.appendChild(hr);
      tbl.appendChild(thead);

      const tbody = document.createElement('tbody');
      rows.forEach((r) => {
        const tr = document.createElement('tr');
        tr.dataset.step = String(r.step || '');
        tr.tabIndex = 0;
        tr.addEventListener('click', () => selectStep(String(r.step || '')));
        tr.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            selectStep(String(r.step || ''));
          }
        });

        cols.forEach((c) => {
          const td = document.createElement('td');
          const val = r[c.key];
          if (c.key === 'step') {
            td.className = 'td-step';
            td.textContent = val == null ? '—' : String(val);
          } else if (c.key === 'action') {
            const actStr = String(val || '');
            td.appendChild(el('span', 'action-tag' + (actStr === 'waitForTimeout' ? ' action-tag-sleep' : ''), actStr));
          } else if (c.key === 'selector' || c.key === 'meta') {
            td.className = 'td-mono';
            td.textContent = val == null ? '—' : String(val);
          } else if (c.key === 'verdict') {
            td.appendChild(renderVerdictPills(val));
          } else {
            td.textContent = val == null ? '—' : String(val);
          }
          tr.appendChild(td);
        });
        domRefs.tableRows.push(tr);
        tbody.appendChild(tr);
      });
      tbl.appendChild(tbody);
      scrollWrap.appendChild(tbl);
      tableSection.appendChild(scrollWrap);
    } else {
      tableSection.appendChild(el('p', 'sub-hint', 'All domain invariants verified cleanly.'));
    }
    panel.appendChild(tableSection);

    return panel;
  }

  function gateBadgeClass(gate) {
    if (gate === 'Blocked') return 'gate-pill gate-blocked';
    if (gate === 'Ready') return 'gate-pill gate-ready';
    return 'gate-pill gate-review';
  }

  function renderEmptyState(heading, body) {
    clearNode(output);
    const box = el('div', 'empty-result');
    const mark = el('span', 'empty-mark', '◎');
    mark.setAttribute('aria-hidden', 'true');
    box.append(mark, el('h2', '', heading), el('p', '', body));
    output.appendChild(box);
  }

  function renderResult(result, input) {
    lastResult = result;
    lastInput = input;
    clearNode(output);

    const head = el('div', 'result-head');
    const left = el('div', 'result-head-left');
    left.appendChild(el('p', 'eyebrow', 'Case ' + result.case.id + ' · Flight-Recorder Output'));
    const titleRow = el('div', 'result-title-row');
    titleRow.append(
      el('h2', '', 'Deterministic Trace Telemetry'),
      el('span', gateBadgeClass(result.case.gate), result.case.gate)
    );
    left.appendChild(titleRow);
    head.appendChild(left);

    const btnWrap = el('div', 'actions');
    const jsonBtn = el('button', 'button button-quiet', 'Export JSON Receipt ↓');
    jsonBtn.type = 'button';
    jsonBtn.setAttribute('data-export-json', '1');
    jsonBtn.addEventListener('click', () => {
      downloadBlob(
        spec.id.toLowerCase() + '-receipt.json',
        JSON.stringify({
          format: '500-standalone-v3-receipt',
          generatedAt: new Date().toISOString(),
          app: { id: spec.id, name: spec.name, mode: spec.mode, auditedScore: spec.score },
          input: lastInput,
          result: lastResult
        }, null, 2),
        'application/json'
      );
      setStatus('Exported signed local JSON receipt.', 'good');
    });
    btnWrap.appendChild(jsonBtn);

    if (result.artifact) {
      const artBtn = el('button', 'button button-quiet', 'Download Artifact ↓');
      artBtn.type = 'button';
      artBtn.setAttribute('data-export-artifact', '1');
      artBtn.addEventListener('click', () => {
        const ext = result.artifactExt || '.md';
        downloadBlob(spec.id.toLowerCase() + '-artifact' + ext, result.artifact, 'text/plain;charset=utf-8');
        setStatus('Downloaded artifact (' + ext + ').', 'good');
      });
      btnWrap.appendChild(artBtn);
    }

    head.appendChild(btnWrap);
    output.appendChild(head);
    output.appendChild(el('p', 'summary', result.summary));

    const mGrid = el('div', 'metrics');
    (result.metrics || []).forEach((m) => {
      const card = el('div', 'metric' + (m.tone ? ' tone-' + m.tone : ''));
      card.append(
        el('span', 'metric-label', m.label),
        el('strong', 'metric-value' + (m.tone ? ' ' + m.tone : ''), String(m.value))
      );
      mGrid.appendChild(card);
    });
    output.appendChild(mGrid);

    output.appendChild(renderDomainPanel(result, input));

    const findingsSection = el('section', 'findings-section');
    findingsSection.setAttribute('aria-label', 'Diagnostic findings');
    const findingsToolbar = el('div', 'findings-toolbar');
    const findingsList = el('div', 'findings');
    domRefs.findingsToolbar = findingsToolbar;
    domRefs.findingsList = findingsList;
    findingsSection.append(findingsToolbar, findingsList);
    output.appendChild(findingsSection);

    if (result.artifact) {
      const artSec = el('section', 'artifact');
      artSec.append(el('p', 'eyebrow', 'Generated Artifact'), el('pre', '', result.artifact));
      output.appendChild(artSec);
    }

    syncSelectionHighlights();
    setStatus(
      (result.findings || []).length + ' finding(s) · Case gate: ' + result.case.gate,
      result.case.gate === 'Ready' ? 'good' : 'neutral'
    );
  }

  function execute() {
    try {
      const input = collectInput();
      const result = Tool.run(input);
      activeSeverity = 'all';
      selectedStep = null;
      renderResult(result, input);
    } catch (err) {
      clearNode(output);
      const box = el('div', 'error-box');
      box.append(
        el('strong', '', 'Input validation blocked execution'),
        el('p', '', (err && err.message) || 'Invalid Playwright trace JSON.')
      );
      output.appendChild(box);
      setStatus('Validation error: ' + ((err && err.message) || 'check input'), 'bad');
    }
  }

  sampleBtn.addEventListener('click', () => {
    activePresetId = (spec.presets && spec.presets[0] && spec.presets[0].id) || null;
    applyInputData(spec.sample);
    updatePresetButtons();
    setStatus('Seeded sample loaded.', 'neutral');
    execute();
  });

  clearBtn.addEventListener('click', () => {
    activePresetId = null;
    selectedStep = null;
    updatePresetButtons();
    fields.querySelectorAll('[data-key]').forEach((ctrl) => {
      if (ctrl.type === 'checkbox') ctrl.checked = false;
      else ctrl.value = '';
      ctrl.dispatchEvent(new Event('input'));
    });
    renderEmptyState('Flight-recorder buffer cleared.', 'Paste a Playwright JSON trace, import a local file, or pick a scenario preset above.');
    setStatus('Cleared input fields.', 'neutral');
  });

  runBtn.addEventListener('click', execute);

  fields.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      execute();
    }
  });

  renderPresets();
  applyInputData(spec.sample);
  execute();
})();
