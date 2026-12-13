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
  const mastheadSkewText = document.getElementById('masthead-skew-text');

  let lastResult = null;
  let lastInput = null;
  let activeSeverity = 'all';
  let activePresetId = (spec.presets && spec.presets[0] && spec.presets[0].id) || null;
  let selectedEventId = null;

  function el(tag, cls, txt) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (txt != null) node.textContent = txt;
    return node;
  }

  function clearNode(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function appendFormattedTitle(container, text) {
    const raw = String(text == null ? '' : text);
    const parts = raw.split(/(`[^`]+`)/g);
    parts.forEach((part) => {
      if (part.length >= 2 && part.startsWith('`') && part.endsWith('`')) {
        container.appendChild(el('code', '', part.slice(1, -1)));
      } else if (part) {
        container.appendChild(document.createTextNode(part));
      }
    });
  }

  function setStatus(msg, tone) {
    status.textContent = msg;
    status.dataset.tone = tone || 'neutral';
  }

  function updateMastheadSkew(maxSkewSec) {
    if (!mastheadSkewText) return;
    const valid = Number.isFinite(maxSkewSec) && maxSkewSec >= 1 ? Math.round(maxSkewSec) : 300;
    mastheadSkewText.textContent = valid + 's TOLERANCE GATE';
  }

  function parseTraceContext(input) {
    try {
      const payload = typeof input === 'string' ? JSON.parse(input) : input;
      const records = Array.isArray(payload)
        ? payload
        : (payload && Array.isArray(payload.records) ? payload.records : []);
      const maxSkew = Number(payload && payload.maxSkewSec != null ? payload.maxSkewSec : 300);
      return {
        records,
        maxSkewSec: Number.isFinite(maxSkew) && maxSkew >= 1 ? maxSkew : 300
      };
    } catch (_err) {
      return { records: [], maxSkewSec: 300 };
    }
  }

  function updateFieldCounter(rawValue) {
    const meta = fields.querySelector('[data-role="trace-meta"]');
    if (!meta) return;
    const ctx = parseTraceContext(rawValue);
    if (ctx.records.length) {
      meta.textContent = ctx.records.length + ' trace(s) · ' + ctx.maxSkewSec + 's gate';
      updateMastheadSkew(ctx.maxSkewSec);
    } else if (String(rawValue || '').trim()) {
      meta.textContent = 'Custom JSON draft';
    } else {
      meta.textContent = 'Empty register';
    }
  }

  function syncPresetButtons() {
    presetBar.querySelectorAll('[data-preset]').forEach((btn) => {
      const id = btn.getAttribute('data-preset');
      btn.classList.toggle('active', Boolean(activePresetId && id === activePresetId));
    });
  }

  function handleImportedFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const raw = String(reader.result || '');
      try {
        const parsed = Tool.parseExternalFormat ? Tool.parseExternalFormat(raw, file.name) : raw;
        activePresetId = null;
        syncPresetButtons();
        applyInputData(parsed);
        setStatus('Imported local trace file: ' + file.name, 'good');
        execute();
      } catch (err) {
        setStatus('Import error: ' + err.message, 'bad');
      }
    };
    reader.readAsText(file);
  }

  function renderPresets() {
    clearNode(presetBar);
    presetBar.appendChild(el('span', 'toolbar-label', 'Clearinghouse Scenarios'));

    (spec.presets || []).forEach((preset, idx) => {
      const presetId = preset.id || String(idx);
      const btn = el('button', 'chip-btn', preset.label);
      btn.type = 'button';
      btn.setAttribute('data-preset', presetId);
      btn.addEventListener('click', () => {
        activePresetId = presetId;
        selectedEventId = null;
        syncPresetButtons();
        applyInputData(preset.input);
        setStatus('Loaded scenario: ' + preset.label, 'neutral');
        execute();
      });
      presetBar.appendChild(btn);
    });

    const dropLabel = el('label', 'file-drop');
    dropLabel.appendChild(el('span', '', 'Import local JSON'));
    const fileIn = document.createElement('input');
    fileIn.type = 'file';
    fileIn.accept = '.json,.txt,application/json';
    fileIn.addEventListener('change', (ev) => {
      const f = ev.target.files && ev.target.files[0];
      handleImportedFile(f);
      fileIn.value = '';
    });
    dropLabel.addEventListener('dragover', (ev) => {
      ev.preventDefault();
      dropLabel.classList.add('drag-over');
    });
    dropLabel.addEventListener('dragleave', () => {
      dropLabel.classList.remove('drag-over');
    });
    dropLabel.addEventListener('drop', (ev) => {
      ev.preventDefault();
      dropLabel.classList.remove('drag-over');
      const f = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
      handleImportedFile(f);
    });
    dropLabel.appendChild(fileIn);
    presetBar.appendChild(dropLabel);

    syncPresetButtons();
  }

  function applyInputData(data) {
    clearNode(fields);
    const wrap = el('div', 'field field-wide');
    const head = el('div', 'field-head');
    const lbl = el('label', 'field-label', spec.schemaLabel);
    lbl.htmlFor = 'field-input';
    const meta = el('span', 'field-meta', '');
    meta.setAttribute('data-role', 'trace-meta');
    head.append(lbl, meta);

    const area = document.createElement('textarea');
    area.id = 'field-input';
    area.dataset.key = 'input';
    area.rows = 15;
    area.spellcheck = false;
    area.value = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
    area.addEventListener('input', () => {
      activePresetId = null;
      syncPresetButtons();
      updateFieldCounter(area.value);
    });

    wrap.append(head, area);
    fields.appendChild(wrap);
    updateFieldCounter(area.value);
  }

  function collectInput() {
    const area = fields.querySelector('[data-key="input"]');
    return area ? area.value : '';
  }

  function downloadBlob(filename, content, mime) {
    const blob = new Blob([content], { type: mime || 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function evaluateRecord(rec, maxSkewSec) {
    const eventId = String(rec.eventId || '').trim();
    const topic = String(rec.topic || 'webhook');
    const attempts = Math.max(1, Math.round(Number(rec.deliveryAttempt || 1)));
    const sideFx = Number(rec.sideEffectExecutions || 0);
    const statusCode = Number(rec.acceptedHttpStatus || 0);
    const skewSec = Math.abs(Number(rec.timestampSkewSec || 0));
    const sigValid = Boolean(rec.signatureValid);
    const staleOverwrite = Boolean(rec.staleVersionApplied);
    const accepted = statusCode >= 200 && statusCode < 300;

    const doubleFx = sideFx > 1;
    const unsignedAccepted = !sigValid && (accepted || sideFx > 0);
    const skewBreach = skewSec > maxSkewSec && accepted;
    const skewOverRejected = skewSec > maxSkewSec && !accepted;

    let tone = 'clean';
    if (doubleFx || unsignedAccepted || staleOverwrite) tone = 'critical';
    else if (skewBreach) tone = 'high';

    const faultTags = [];
    if (doubleFx) faultTags.push('DOUBLE FX (' + sideFx + 'x)');
    if (unsignedAccepted) faultTags.push('UNSIGNED 2XX');
    if (skewBreach) faultTags.push('STALE SKEW (' + skewSec + 's)');
    if (staleOverwrite) faultTags.push('STALE OVERWRITE');

    let verdictLabel = 'CLEARED · IDEMPOTENT';
    if (faultTags.length) {
      verdictLabel = faultTags.join(' · ');
    } else if (!sigValid && !accepted && sideFx === 0) {
      verdictLabel = 'BLOCKED · 401 REJECTED';
    }

    return {
      eventId,
      topic,
      attempts,
      sideFx,
      statusCode,
      skewSec,
      sigValid,
      staleOverwrite,
      accepted,
      doubleFx,
      unsignedAccepted,
      skewBreach,
      skewOverRejected,
      tone,
      verdictLabel
    };
  }

  function computeGaugePercent(skewSec, maxSkewSec, maxScaleSec) {
    if (skewSec <= 0) return 1.5;
    if (skewSec <= maxSkewSec) {
      return Math.max(2.5, (skewSec / maxSkewSec) * 50);
    }
    const overflowRange = Math.max(maxSkewSec, maxScaleSec - maxSkewSec);
    const ratio = Math.min(1, (skewSec - maxSkewSec) / overflowRange);
    return 50 + Math.max(4, ratio * 50);
  }

  function buildAttemptChain(info) {
    const chain = el('div', 'attempt-chain');
    const maxVisibleNodes = 6;
    const nodeIndices = [];

    if (info.attempts <= maxVisibleNodes) {
      for (let n = 1; n <= info.attempts; n += 1) nodeIndices.push(n);
    } else {
      nodeIndices.push(1, 2, 3, -1, info.attempts);
    }

    nodeIndices.forEach((step, idx) => {
      if (idx > 0) {
        chain.appendChild(el('span', 'attempt-arrow', '→'));
      }
      if (step === -1) {
        chain.appendChild(el('span', 'attempt-node node-dedup', '…'));
        return;
      }

      let nodeClass = 'attempt-node';
      if (info.sideFx === 0) {
        nodeClass += ' node-blocked';
      } else if (info.doubleFx) {
        nodeClass += step <= info.sideFx ? ' node-double' : ' node-dedup';
      } else if (step === 1) {
        nodeClass += ' node-exec';
      } else {
        nodeClass += ' node-dedup';
      }

      const node = el('span', nodeClass, '#' + step);
      node.title = 'Delivery attempt #' + step;
      chain.appendChild(node);
    });

    return chain;
  }

  function renderSwimlaneCard(rec, index, maxSkewSec, maxScaleSec, findingsByEvent) {
    const info = evaluateRecord(rec, maxSkewSec);
    const eventFindings = findingsByEvent.get(info.eventId) || [];
    const isSelected = selectedEventId === info.eventId;

    const card = el(
      'article',
      'swimlane-card lane-' + info.tone + (isSelected ? ' is-selected' : '')
    );
    card.setAttribute('data-event-id', info.eventId);
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.setAttribute(
      'aria-pressed',
      isSelected ? 'true' : 'false'
    );

    const toggleSelect = () => {
      selectedEventId = selectedEventId === info.eventId ? null : info.eventId;
      renderResult(lastResult, lastInput);
    };
    card.addEventListener('click', toggleSelect);
    card.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        toggleSelect();
      }
    });

    // Header Row
    const top = el('div', 'swimlane-top');
    const ident = el('div', 'swimlane-identity');
    ident.appendChild(el('span', 'lane-seq', String(index + 1).padStart(2, '0')));
    ident.appendChild(el('span', 'lane-event-id', info.eventId));
    ident.appendChild(el('span', 'lane-topic', info.topic));

    let httpClass = 'http-pill';
    if (info.unsignedAccepted || info.doubleFx || info.staleOverwrite) httpClass += ' http-danger';
    else if (info.skewBreach) httpClass += ' http-warn';
    else httpClass += ' http-ok';
    ident.appendChild(el('span', httpClass, 'HTTP ' + info.statusCode));

    const seal = el('span', 'lane-verdict-seal seal-' + info.tone, info.verdictLabel);
    top.append(ident, seal);
    card.appendChild(top);

    // Middle Row: Attempt/FX Strip + 300s Clock-Skew Tolerance Gauge
    const mid = el('div', 'lane-metrics-grid');

    // Left Box: Attempt & Side-Effect Multiplier Strip
    const attemptBox = el('div', 'attempt-strip');
    const attemptHead = el('div', 'strip-head');
    attemptHead.appendChild(el('span', 'strip-label', 'Delivery Attempts & FX Lock'));

    let fxCls = 'fx-badge ';
    let fxLabel = '';
    if (info.doubleFx) {
      fxCls += 'fx-double';
      fxLabel = info.sideFx + '× DOUBLE FX';
    } else if (info.sideFx === 0) {
      fxCls += 'fx-zero';
      fxLabel = '0× NO SIDE FX';
    } else if (info.unsignedAccepted || info.staleOverwrite) {
      fxCls += 'fx-unguarded';
      fxLabel = info.sideFx + '× UNGUARDED FX';
    } else {
      fxCls += 'fx-lock';
      fxLabel = '1× IDEMPOTENT LOCK';
    }
    attemptHead.appendChild(el('span', fxCls, fxLabel));

    attemptBox.appendChild(attemptHead);
    attemptBox.appendChild(buildAttemptChain(info));

    let attemptDesc = info.attempts + ' attempt(s) → ' + info.sideFx + ' side effect(s)';
    if (info.doubleFx) {
      attemptDesc += ' · idempotency key breached';
    } else if (info.attempts > 1 && info.sideFx === 1) {
      attemptDesc += ' · ' + (info.attempts - 1) + ' retry deduplicated';
    } else if (info.sideFx === 0) {
      attemptDesc += ' · blocked prior to commit';
    }
    attemptBox.appendChild(el('p', 'attempt-caption', attemptDesc));

    // Right Box: 300s Clock-Skew Tolerance Gauge
    const skewBox = el('div', 'skew-gauge-box');
    const skewHead = el('div', 'strip-head');
    skewHead.appendChild(el('span', 'strip-label', maxSkewSec + 's Clock-Skew Tolerance'));

    let skewCls = 'skew-readout ';
    let skewSummary = '';
    let fillCls = 'skew-fill ';
    if (info.skewBreach) {
      skewCls += 'skew-breach';
      fillCls += 'fill-breach';
      skewSummary = info.skewSec + 's / ' + maxSkewSec + 's (+' + (info.skewSec - maxSkewSec) + 's BREACH)';
    } else if (info.skewOverRejected) {
      skewCls += 'skew-blocked';
      fillCls += 'fill-blocked';
      skewSummary = info.skewSec + 's / ' + maxSkewSec + 's (REJECTED)';
    } else {
      skewCls += 'skew-safe';
      fillCls += 'fill-safe';
      skewSummary = info.skewSec + 's / ' + maxSkewSec + 's (WITHIN GATE)';
    }
    skewHead.appendChild(el('span', skewCls, skewSummary));

    const trackWrap = el('div', 'skew-track-wrap');
    const track = el('div', 'skew-track');
    track.setAttribute('role', 'meter');
    track.setAttribute('aria-label', 'Clock skew ' + info.skewSec + ' seconds against ' + maxSkewSec + ' second tolerance gate');
    track.setAttribute('aria-valuemin', '0');
    track.setAttribute('aria-valuemax', String(Math.round(maxScaleSec)));
    track.setAttribute('aria-valuenow', String(info.skewSec));

    const fill = el('div', fillCls);
    fill.style.width = computeGaugePercent(info.skewSec, maxSkewSec, maxScaleSec).toFixed(1) + '%';

    const marker = el('div', 'skew-threshold-line');
    marker.title = maxSkewSec + 's tolerance threshold';

    track.append(fill, marker);

    const scale = el('div', 'skew-scale');
    scale.append(
      el('span', '', '0s'),
      el('span', 'skew-scale-gate', maxSkewSec + 's GATE'),
      el('span', 'skew-scale-breach', Math.round(maxScaleSec) + 's REPLAY')
    );

    trackWrap.append(track, scale);
    skewBox.append(skewHead, trackWrap);

    mid.append(attemptBox, skewBox);
    card.appendChild(mid);

    // Bottom Row: Signature & Monotonic Version Pills + Event Filter Hint
    const guardsRow = el('div', 'lane-guards-row');
    const pills = el('div', 'guard-pills');

    if (info.sigValid) {
      pills.appendChild(el('span', 'guard-pill pill-pass', '✓ HMAC VALID'));
    } else if (info.unsignedAccepted) {
      pills.appendChild(el('span', 'guard-pill pill-fail', '✕ SIG INVALID'));
    } else {
      pills.appendChild(el('span', 'guard-pill pill-guard-block', '✓ SIG INVALID · 401 GATE'));
    }

    if (info.staleOverwrite) {
      pills.appendChild(el('span', 'guard-pill pill-fail', '✕ STALE OVERWRITE'));
    } else {
      pills.appendChild(el('span', 'guard-pill pill-pass', '✓ VERSION GUARD OK'));
    }

    const hintText = isSelected
      ? 'FILTERING ' + info.eventId + ' (CLICK TO RESET)'
      : eventFindings.length
        ? eventFindings.length + ' FINDING(S) · CLICK TO ISOLATE'
        : '0 FAULTS · CLICK TO INSPECT';

    guardsRow.append(pills, el('span', 'lane-filter-hint', hintText));
    card.appendChild(guardsRow);

    return card;
  }

  function renderVerdictChips(verdictStr) {
    const group = el('span', 'verdict-chip-group');
    const tokens = String(verdictStr || 'Idempotent OK').split(';').map((s) => s.trim()).filter(Boolean);
    tokens.forEach((tok) => {
      let cls = 'table-verdict-chip ';
      if (tok === 'Idempotent OK') cls += 'chip-good';
      else if (tok.startsWith('STALE SKEW')) cls += 'chip-warn';
      else cls += 'chip-bad';
      group.appendChild(el('span', cls, tok));
    });
    return group;
  }

  function renderDomainPanel(result, input) {
    const panel = el('section', 'domain-panel');
    panel.setAttribute('data-domain-panel', spec.id);

    const ctx = parseTraceContext(input);
    const records = ctx.records;
    const maxSkewSec = ctx.maxSkewSec;
    updateMastheadSkew(maxSkewSec);

    const maxRecordSkew = records.reduce((acc, rec) => {
      const s = Math.abs(Number(rec && rec.timestampSkewSec || 0));
      return s > acc ? s : acc;
    }, 0);
    const maxScaleSec = Math.max(maxSkewSec * 2, Math.ceil((maxRecordSkew * 1.12) / 50) * 50);

    const findingsByEvent = new Map();
    (result.findings || []).forEach((item) => {
      const key = item.meta || '';
      if (!findingsByEvent.has(key)) findingsByEvent.set(key, []);
      findingsByEvent.get(key).push(item);
    });

    const head = el('div', 'domain-panel-head');
    head.appendChild(el('h3', '', result.domainTitle || 'Webhook Delivery Swimlanes & Ledger Register'));
    head.appendChild(
      el(
        'span',
        'domain-subline',
        records.length + ' SWIMLANE(S) · ' + maxSkewSec + 's REPLAY WINDOW'
      )
    );
    panel.appendChild(head);

    if (records.length) {
      const stack = el('div', 'swimlane-stack');
      records.forEach((rec, idx) => {
        stack.appendChild(renderSwimlaneCard(rec, idx, maxSkewSec, maxScaleSec, findingsByEvent));
      });
      panel.appendChild(stack);
    }

    const cols = result.domainColumns || [];
    const rows = result.domainRows || [];
    if (cols.length && rows.length) {
      const tblSec = el('div', 'ledger-table-section');
      const tblHead = el('div', 'ledger-table-head');
      tblHead.append(
        el('h4', '', 'Clearinghouse Ledger Summary Register'),
        el('span', '', 'Tabular settlement record · click row to isolate event')
      );
      tblSec.appendChild(tblHead);

      const tblWrap = el('div', 'ledger-table-wrap');
      const tbl = el('table', 'domain-table');
      const thead = document.createElement('thead');
      const hr = document.createElement('tr');
      cols.forEach((c) => hr.appendChild(el('th', '', c.label)));
      thead.appendChild(hr);
      tbl.appendChild(thead);

      const tbody = document.createElement('tbody');
      rows.forEach((r, idx) => {
        const tr = document.createElement('tr');
        const rowEventId = records[idx] && records[idx].eventId ? String(records[idx].eventId).trim() : null;
        if (rowEventId && selectedEventId === rowEventId) tr.classList.add('is-selected');
        if (rowEventId) {
          tr.addEventListener('click', () => {
            selectedEventId = selectedEventId === rowEventId ? null : rowEventId;
            renderResult(lastResult, lastInput);
          });
        }
        cols.forEach((c) => {
          const td = document.createElement('td');
          const val = r[c.key];
          if (c.key === 'verdict') {
            td.appendChild(renderVerdictChips(val));
          } else {
            td.textContent = val == null ? '—' : String(val);
          }
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
      tbl.appendChild(tbody);
      tblWrap.appendChild(tbl);
      tblSec.appendChild(tblWrap);
      panel.appendChild(tblSec);
    } else if (!records.length) {
      panel.appendChild(el('p', '', 'All domain invariants verified cleanly.'));
    }

    return panel;
  }

  function renderResult(result, input) {
    lastResult = result;
    lastInput = input;
    clearNode(output);

    const gate = (result.case && result.case.gate) || 'Review';
    const gateKey = gate === 'Blocked' ? 'blocked' : gate === 'Ready' ? 'ready' : 'review';
    const stampLabel = gate === 'Blocked'
      ? 'SETTLEMENT BLOCKED'
      : gate === 'Ready'
        ? 'CLEARINGHOUSE READY'
        : gate.toUpperCase();

    // Header
    const head = el('div', 'result-head');
    const left = el('div', 'result-head-left');
    const verdictRow = el('div', 'verdict-row');
    verdictRow.append(
      el('span', 'verdict-stamp gate-' + gateKey, stampLabel),
      el('span', 'case-tag', result.case.id + ' · ' + spec.id)
    );
    left.append(verdictRow, el('h2', '', 'Clearinghouse Settlement & Replay Audit'));
    head.appendChild(left);

    const btnWrap = el('div', 'result-actions');
    const jsonBtn = el('button', 'btn', 'Export JSON ↓');
    jsonBtn.type = 'button';
    jsonBtn.setAttribute('data-export-json', '1');
    jsonBtn.addEventListener('click', () => {
      downloadBlob(
        spec.id.toLowerCase() + '-receipt.json',
        JSON.stringify(
          {
            format: '500-standalone-v3-receipt',
            generatedAt: new Date().toISOString(),
            app: { id: spec.id, name: spec.name, mode: spec.mode, auditedScore: spec.score },
            input: lastInput,
            result: lastResult
          },
          null,
          2
        ),
        'application/json'
      );
      setStatus('Exported signed local JSON settlement receipt.', 'good');
    });
    btnWrap.appendChild(jsonBtn);

    if (result.artifact) {
      const artBtn = el('button', 'btn', 'Download Artifact ↓');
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

    // Metrics Ribbon
    const mGrid = el('div', 'metrics');
    (result.metrics || []).forEach((m) => {
      const card = el('div', 'metric' + (m.tone ? ' metric-tone-' + m.tone : ''));
      card.append(
        el('span', 'metric-label', m.label),
        el('strong', 'metric-value ' + (m.tone || ''), String(m.value))
      );
      mGrid.appendChild(card);
    });
    output.appendChild(mGrid);

    // Bespoke Domain Panel (Swimlanes + Ledger Summary Table)
    output.appendChild(renderDomainPanel(result, input));

    // Findings Filter Bar
    const allFindings = result.findings || [];
    const scopedFindings = selectedEventId
      ? allFindings.filter((f) => f.meta === selectedEventId)
      : allFindings;

    const toolbar = el('div', 'findings-toolbar');
    const filterBar = el('div', 'sev-filter-bar');
    ['all', 'critical', 'high', 'medium', 'low'].forEach((sev) => {
      const cnt = sev === 'all'
        ? scopedFindings.length
        : scopedFindings.filter((f) => f.severity === sev).length;
      const b = el(
        'button',
        'chip-btn' + (activeSeverity === sev ? ' active' : ''),
        sev.toUpperCase() + ' (' + cnt + ')'
      );
      b.type = 'button';
      b.addEventListener('click', () => {
        activeSeverity = sev;
        renderResult(lastResult, lastInput);
      });
      filterBar.appendChild(b);
    });
    toolbar.appendChild(filterBar);

    if (selectedEventId) {
      const badge = el('span', 'event-filter-badge');
      badge.appendChild(el('span', '', 'EVENT: ' + selectedEventId));
      const resetBtn = el('button', 'event-filter-clear', '✕');
      resetBtn.type = 'button';
      resetBtn.title = 'Clear event filter';
      resetBtn.setAttribute('aria-label', 'Clear event filter');
      resetBtn.addEventListener('click', () => {
        selectedEventId = null;
        renderResult(lastResult, lastInput);
      });
      badge.appendChild(resetBtn);
      toolbar.appendChild(badge);
    }

    output.appendChild(toolbar);

    // Findings List
    const wrap = el('div', 'findings');
    const filtered = activeSeverity === 'all'
      ? scopedFindings
      : scopedFindings.filter((f) => f.severity === activeSeverity);

    if (!filtered.length) {
      const empty = el('div', 'finding-empty');
      empty.append(
        el('strong', '', 'Zero ledger exceptions in this view.'),
        el(
          'p',
          '',
          selectedEventId
            ? 'No findings recorded for ' + selectedEventId + ' under the active severity filter.'
            : 'All evaluated idempotency locks, signature gates, clock-skew bounds, and version checks cleared.'
        )
      );
      wrap.appendChild(empty);
    } else {
      filtered.forEach((item) => {
        const card = el('article', 'finding finding-' + item.severity);
        const fh = el('div', 'finding-head');
        fh.appendChild(el('span', 'severity severity-' + item.severity, item.severity));
        const h3 = el('h3', '', '');
        appendFormattedTitle(h3, item.title);
        fh.appendChild(h3);
        card.append(fh, el('p', '', item.detail));
        if (item.meta) card.appendChild(el('small', '', 'EVENT · ' + item.meta));
        wrap.appendChild(card);
      });
    }
    output.appendChild(wrap);

    if (result.artifact) {
      const artSec = el('section', 'artifact');
      artSec.append(el('p', 'eyebrow', 'Generated Artifact'), el('pre', '', result.artifact));
      output.appendChild(artSec);
    }

    setStatus(
      allFindings.length + ' exception(s) · Case gate: ' + result.case.gate,
      result.case.gate === 'Ready' ? 'good' : 'neutral'
    );
  }

  function renderEmptyStage(heading, message) {
    clearNode(output);
    const box = el('div', 'empty-result');
    box.append(
      el('span', 'empty-mark', '◈'),
      el('h2', '', heading),
      el('p', '', message)
    );
    output.appendChild(box);
  }

  function execute() {
    try {
      const input = collectInput();
      const result = Tool.run(input);
      activeSeverity = 'all';
      selectedEventId = null;
      renderResult(result, input);
    } catch (err) {
      clearNode(output);
      const box = el('div', 'error-box');
      box.append(
        el('strong', '', 'Clearinghouse Input Validation Blocked'),
        el('p', '', (err && err.message) || 'Invalid webhook trace register JSON.')
      );
      output.appendChild(box);
      setStatus('Validation error: ' + ((err && err.message) || 'check input'), 'bad');
    }
  }

  sampleBtn.addEventListener('click', () => {
    activePresetId = (spec.presets && spec.presets[0] && spec.presets[0].id) || null;
    selectedEventId = null;
    syncPresetButtons();
    applyInputData(spec.sample);
    execute();
    setStatus('Seeded clearinghouse trace restored and verified.', 'neutral');
  });

  clearBtn.addEventListener('click', () => {
    activePresetId = null;
    selectedEventId = null;
    syncPresetButtons();
    fields.querySelectorAll('[data-key]').forEach((ctrl) => {
      if (ctrl.type === 'checkbox') ctrl.checked = false;
      else ctrl.value = '';
    });
    updateFieldCounter('');
    renderEmptyStage('Register Cleared', 'Paste a webhook delivery trace JSON payload or choose a clearinghouse scenario.');
    setStatus('Cleared trace register input.', 'neutral');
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
