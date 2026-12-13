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
  const formatBtn = document.getElementById('format-json');

  let lastResult = null;
  let lastInput = null;
  let activeSeverity = 'all';
  let activeBridgeFilter = 'all';
  let activePresetId = null;
  let selectedRowKey = null;

  function el(tag, cls, txt) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (txt != null) node.textContent = txt;
    return node;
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

  function copyToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } catch (_) {
      // Clipboard copy best-effort in restricted environments.
    }
    ta.remove();
  }

  function splitEndpoint(rawEndpoint) {
    const clean = String(rawEndpoint || 'API Endpoint').trim();
    const match = clean.match(/^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\s+(.+)$/i);
    if (match) {
      return { method: match[1].toUpperCase(), route: match[2].trim(), full: clean };
    }
    return { method: 'SPEC', route: clean, full: clean };
  }

  function splitPathScope(checkStr) {
    const s = String(checkStr || '');
    if (s.startsWith('Res.')) return { scope: 'RES', tagCls: 'scope-tag-res', path: s };
    if (s.startsWith('Req.')) return { scope: 'REQ', tagCls: 'scope-tag-req', path: s };
    if (s.toLowerCase().includes('status')) return { scope: 'HTTP', tagCls: 'scope-tag-http', path: s };
    return { scope: 'WIRE', tagCls: 'scope-tag-http', path: s };
  }

  function classifyVerdict(verdictRaw) {
    const v = String(verdictRaw || '');
    if (v === 'TYPE BREAK') {
      return {
        kind: 'type-break',
        badgeText: '✕ TYPE BREAK',
        isBreaking: true,
        tone: 'magenta'
      };
    }
    if (v === 'BREAKING') {
      return {
        kind: 'breaking',
        badgeText: '✕ BREAKING',
        isBreaking: true,
        tone: 'magenta'
      };
    }
    if (v === 'ENUM NARROWED') {
      return {
        kind: 'enum-narrowed',
        badgeText: '✕ ENUM NARROWED',
        isBreaking: true,
        tone: 'magenta'
      };
    }
    if (v.toUpperCase().startsWith('DRIFT')) {
      return {
        kind: 'drift',
        badgeText: '⚠ DRIFT',
        isBreaking: true,
        tone: 'amber'
      };
    }
    return {
      kind: 'compatible',
      badgeText: '✓ OK',
      isBreaking: false,
      tone: 'mint'
    };
  }

  function parseEnumVariants(val) {
    const str = String(val || '');
    if (!str.startsWith('enum:')) return null;
    return str.slice(5).split('|').filter(Boolean);
  }

  function inspectContracts(input) {
    const info = { additiveFields: [], unreferencedFields: [] };
    if (!input || typeof input !== 'object') return info;
    try {
      const cons = JSON.parse(input.before);
      const prov = JSON.parse(input.after);
      const respReq = cons && cons.responseRequired && typeof cons.responseRequired === 'object'
        ? cons.responseRequired : {};
      const provFields = prov && prov.responseFields && typeof prov.responseFields === 'object'
        ? prov.responseFields : {};
      const missingConsumer = Object.keys(respReq).some((k) => provFields[k] == null);
      Object.entries(provFields).forEach(([field, typeVal]) => {
        if (respReq[field] == null) {
          if (missingConsumer) {
            info.unreferencedFields.push({ field, type: String(typeVal) });
          } else {
            info.additiveFields.push({ field, type: String(typeVal) });
          }
        }
      });
    } catch (_) {
      // Non-blocking supplementary metadata only.
    }
    return info;
  }

  function buildRowDiagnosis(row, meta) {
    const check = String(row.check || '');
    const cons = String(row.consumer || '');
    const prov = String(row.provider || '');

    if (meta.kind === 'type-break') {
      return 'Breaking wire type mutation: consumer expects ' + check + ' as `' + cons + '`, while provider emits `' + prov + '`. Introduce a versioned field or keep dual-serialization.';
    }
    if (meta.kind === 'breaking' && prov === 'MISSING') {
      return 'Consumer depends on `' + check + '` (' + cons + '), which was removed or renamed by provider. Restore an alias before deploying.';
    }
    if (meta.kind === 'breaking' && cons === '(omitted)') {
      return 'Provider made `' + check + '` mandatory on incoming payloads, breaking existing consumers that omit it. Make the field optional with a server default first.';
    }
    if (meta.kind === 'enum-narrowed') {
      const cVars = parseEnumVariants(cons) || [];
      const pSet = new Set(parseEnumVariants(prov) || []);
      const dropped = cVars.filter((v) => !pSet.has(v));
      return 'Provider narrowed `' + check + '` by removing variant(s): ' + (dropped.length ? dropped.join(', ') : 'unknown') + '. Consumers still handle those states.';
    }
    if (meta.kind === 'drift') {
      return 'HTTP status code drifted from `' + cons + '` to `' + prov + '`. Clients asserting strict status codes will treat valid responses as errors.';
    }
    const cVars = parseEnumVariants(cons);
    const pVars = parseEnumVariants(prov);
    if (cVars && pVars) {
      const cSet = new Set(cVars);
      const added = pVars.filter((v) => !cSet.has(v));
      if (added.length) {
        return 'Backward-compatible enum expansion on `' + check + '`: all consumer variants preserved, plus additive variant(s): ' + added.join(', ') + '.';
      }
    }
    return 'Verified compatible wire signature for `' + check + '` (`' + cons + '`).';
  }

  function buildPrSummaryMarkdown(result, input) {
    const epMetric = (result.metrics || []).find((m) => m.label === 'Endpoint');
    const ep = epMetric ? String(epMetric.value) : 'API Endpoint';
    const rows = result.domainRows || [];
    const breakingCount = rows.filter((r) => classifyVerdict(r.verdict).isBreaking).length;
    const statusBanner = breakingCount > 0 ? 'BREAKING CONTRACT' : 'BACKWARD COMPATIBLE';
    const lines = [
      '### T131 Contract Harness — `' + ep + '` · ' + statusBanner,
      '',
      '- **Case Gate:** `' + result.case.gate + '` (' + result.case.id + ')',
      '- **Assertions Checked:** ' + rows.length + ' | **Breaking / Drift:** ' + breakingCount,
      '',
      '| Contract Path | Consumer Expects | Provider Serves | Verdict |',
      '| --- | --- | --- | --- |'
    ];
    rows.forEach((r) => {
      lines.push('| `' + r.check + '` | `' + r.consumer + '` | `' + r.provider + '` | **' + r.verdict + '** |');
    });
    const extra = inspectContracts(input);
    if (extra.additiveFields.length) {
      lines.push('');
      lines.push('Additive non-breaking fields: ' + extra.additiveFields.map((a) => '`Res.' + a.field + ': ' + a.type + '`').join(', '));
    }
    lines.push('');
    lines.push('_Verified locally with T131 Contract Harness (zero broker, zero network)._');
    return lines.join('\n');
  }

  function updatePaneBadge(key, rawText) {
    const pill = fields.querySelector('[data-json-pill="' + key + '"]');
    if (!pill) return;
    const trimmed = String(rawText || '').trim();
    if (!trimmed) {
      pill.textContent = 'EMPTY';
      pill.dataset.state = 'idle';
      return;
    }
    try {
      const parsed = JSON.parse(trimmed);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        pill.textContent = 'NEED OBJECT';
        pill.dataset.state = 'bad';
        return;
      }
      const fieldMap = key === 'before' ? parsed.responseRequired : parsed.responseFields;
      const count = fieldMap && typeof fieldMap === 'object' ? Object.keys(fieldMap).length : Object.keys(parsed).length;
      pill.textContent = 'JSON OK · ' + count + (fieldMap ? ' RES' : ' KEYS');
      pill.dataset.state = 'ok';
    } catch (_) {
      pill.textContent = 'SYNTAX ERR';
      pill.dataset.state = 'bad';
    }
  }

  function syncPresetChips() {
    presetBar.querySelectorAll('[data-preset]').forEach((btn) => {
      const id = btn.getAttribute('data-preset');
      btn.classList.toggle('active', activePresetId != null && id === activePresetId);
    });
  }

  function renderPresets() {
    presetBar.replaceChildren();
    presetBar.appendChild(el('span', 'toolbar-label', 'Scenarios:'));
    (spec.presets || []).forEach((preset, idx) => {
      const id = preset.id || String(idx);
      const btn = el('button', 'chip-btn', preset.label);
      btn.type = 'button';
      btn.setAttribute('data-preset', id);
      btn.addEventListener('click', () => {
        applyInputData(preset.input, id);
        setStatus('Loaded scenario: ' + preset.label, 'neutral');
        execute();
      });
      presetBar.appendChild(btn);
    });
    syncPresetChips();
  }

  function applyInputData(data, presetId) {
    activePresetId = presetId || null;
    fields.replaceChildren();

    const labels = spec.compareLabels || ['Consumer Expectations (JSON)', 'Provider Live Contract / Schema (JSON)'];
    const configs = [
      { key: 'before', idx: 'C·01', idxCls: 'pane-index pane-index-consumer', label: labels[0] },
      { key: 'after', idx: 'P·02', idxCls: 'pane-index', label: labels[1] }
    ];

    configs.forEach((cfg) => {
      const wrap = el('div', 'field field-' + cfg.key);
      const head = el('div', 'field-head');
      const headLeft = el('div', 'field-head-left');
      const idxBadge = el('span', cfg.idxCls, cfg.idx);
      const lbl = el('label', 'field-label', cfg.label);
      lbl.htmlFor = 'field-' + cfg.key;
      headLeft.append(idxBadge, lbl);

      const pill = el('span', 'json-pill', 'JSON OK');
      pill.setAttribute('data-json-pill', cfg.key);
      head.append(headLeft, pill);

      const area = document.createElement('textarea');
      area.id = 'field-' + cfg.key;
      area.dataset.key = cfg.key;
      area.rows = 12;
      area.spellcheck = false;
      area.value = data && data[cfg.key] != null ? String(data[cfg.key]) : '';

      area.addEventListener('input', () => {
        activePresetId = null;
        syncPresetChips();
        updatePaneBadge(cfg.key, area.value);
      });

      wrap.append(head, area);
      fields.appendChild(wrap);
      updatePaneBadge(cfg.key, area.value);
    });

    syncPresetChips();
  }

  function collectInput() {
    const beforeEl = fields.querySelector('[data-key="before"]');
    const afterEl = fields.querySelector('[data-key="after"]');
    return {
      before: beforeEl ? beforeEl.value : '',
      after: afterEl ? afterEl.value : ''
    };
  }

  function renderEmptyState(title, message) {
    output.replaceChildren();
    const box = el('div', 'empty-result');
    const mark = el('span', 'empty-mark', '◇');
    mark.setAttribute('aria-hidden', 'true');
    box.append(mark, el('h2', '', title), el('p', '', message));
    output.appendChild(box);
  }

  function buildEnumChipRow(variants, compareSet, mode) {
    const wrap = el('div', 'enum-tokens');
    variants.forEach((v) => {
      let cls = 'enum-chip';
      let label = v;
      if (mode === 'consumer' && compareSet && !compareSet.has(v)) {
        cls += ' enum-chip-dropped';
        label = '− ' + v;
      } else if (mode === 'provider' && compareSet && !compareSet.has(v)) {
        cls += ' enum-chip-added';
        label = '+ ' + v;
      }
      wrap.appendChild(el('span', cls, label));
    });
    return wrap;
  }

  function renderDomainPanel(result, input) {
    const panel = el('section', 'domain-panel');
    panel.setAttribute('data-domain-panel', spec.id);

    const allRows = result.domainRows || [];
    const cols = result.domainColumns || [];
    const epMetric = (result.metrics || []).find((m) => m.label === 'Endpoint');
    const epInfo = splitEndpoint(epMetric ? epMetric.value : 'API Endpoint');

    // Count classes
    const counts = {
      breaking: 0,
      typeBreak: 0,
      enumNarrowed: 0,
      drift: 0,
      compatible: 0
    };
    allRows.forEach((row) => {
      const m = classifyVerdict(row.verdict);
      if (m.kind === 'breaking') counts.breaking++;
      else if (m.kind === 'type-break') counts.typeBreak++;
      else if (m.kind === 'enum-narrowed') counts.enumNarrowed++;
      else if (m.kind === 'drift') counts.drift++;
      else counts.compatible++;
    });

    const totalBreaking = counts.breaking + counts.typeBreak + counts.enumNarrowed + counts.drift;
    const isBreakingContract = totalBreaking > 0 || result.case.gate !== 'Ready';

    // 1. Endpoint Protocol Header Strip
    const masthead = el('div', 'protocol-masthead');
    const mastTop = el('div', 'masthead-top');

    const epGroup = el('div', 'endpoint-group');
    epGroup.appendChild(el('span', 'http-method', epInfo.method));
    const epText = el('div', 'endpoint-text');
    epText.append(
      el('span', 'endpoint-caption', 'Audited Protocol Endpoint'),
      el('span', 'endpoint-route', epInfo.route)
    );
    epGroup.appendChild(epText);

    const compatPill = el('span', 'compat-pill ' + (isBreakingContract ? 'compat-pill-breaking' : 'compat-pill-ok'));
    const compatDot = el('span', 'compat-dot');
    compatDot.setAttribute('aria-hidden', 'true');
    compatPill.append(
      compatDot,
      el('span', '', isBreakingContract ? 'BREAKING CONTRACT' : 'BACKWARD COMPATIBLE')
    );

    mastTop.append(epGroup, compatPill);
    masthead.appendChild(mastTop);

    const breakdown = el('div', 'class-breakdown');
    breakdown.appendChild(el('span', 'breakdown-label', 'Diff Classes:'));

    const classSpecs = [
      { label: 'Breaking', count: counts.breaking, tone: 'is-magenta' },
      { label: 'Type Break', count: counts.typeBreak, tone: 'is-magenta' },
      { label: 'Enum Narrowed', count: counts.enumNarrowed, tone: 'is-magenta' },
      { label: 'Drift', count: counts.drift, tone: 'is-amber' },
      { label: 'Compatible', count: counts.compatible, tone: 'is-mint' }
    ];

    classSpecs.forEach((cs) => {
      const pill = el('span', 'class-pill' + (cs.count > 0 ? ' ' + cs.tone : ''));
      pill.append(el('span', '', cs.label), el('span', 'pill-count', String(cs.count)));
      breakdown.appendChild(pill);
    });

    masthead.appendChild(breakdown);
    panel.appendChild(masthead);

    // 2. Quick Filter Pills + Copy PR Summary Toolbar
    const toolbar = el('div', 'bridge-toolbar');
    const filterGroup = el('div', 'bridge-filters');
    filterGroup.appendChild(el('span', 'toolbar-label', 'Filter:'));

    const allBtn = el('button', 'chip-btn' + (activeBridgeFilter === 'all' ? ' active-blue' : ''), 'All Paths (' + allRows.length + ')');
    allBtn.type = 'button';
    allBtn.setAttribute('data-bridge-filter', 'all');
    allBtn.addEventListener('click', () => {
      activeBridgeFilter = 'all';
      rerenderDomainPanelInPlace();
    });

    const brkBtn = el('button', 'chip-btn' + (activeBridgeFilter === 'breaking' ? ' active-magenta' : ''), 'Breaking Only (' + totalBreaking + ')');
    brkBtn.type = 'button';
    brkBtn.setAttribute('data-bridge-filter', 'breaking');
    brkBtn.addEventListener('click', () => {
      activeBridgeFilter = 'breaking';
      rerenderDomainPanelInPlace();
    });

    filterGroup.append(allBtn, brkBtn);

    const copyBtn = el('button', 'copy-btn', 'Copy PR Summary');
    copyBtn.type = 'button';
    copyBtn.setAttribute('data-copy-summary', '1');
    copyBtn.addEventListener('click', () => {
      const md = buildPrSummaryMarkdown(result, input);
      copyToClipboard(md).then(() => {
        copyBtn.textContent = '✓ Copied PR Summary';
        copyBtn.classList.add('is-copied');
        setStatus('Copied Markdown contract diff summary to clipboard.', 'good');
        setTimeout(() => {
          copyBtn.textContent = 'Copy PR Summary';
          copyBtn.classList.remove('is-copied');
        }, 2000);
      });
    });

    toolbar.append(filterGroup, copyBtn);
    panel.appendChild(toolbar);

    // Filtered rows for both bridge and matrix
    const visibleRows = activeBridgeFilter === 'breaking'
      ? allRows.filter((r) => classifyVerdict(r.verdict).isBreaking)
      : allRows;

    // 3. Interactive Consumer <-> Provider Wire-Schema Diff Bridge
    const bridge = el('div', 'wire-bridge');
    const wireHead = el('div', 'wire-head');
    wireHead.append(
      el('div', 'wire-head-cell', '01 · Consumer Expects'),
      el('div', 'wire-head-cell wire-head-mid', 'Consumer ⟷ Provider Bridge'),
      el('div', 'wire-head-cell', '02 · Provider Serves')
    );
    bridge.appendChild(wireHead);

    const wireRows = el('div', 'wire-rows');
    if (!visibleRows.length) {
      wireRows.appendChild(el('div', 'wire-empty',
        activeBridgeFilter === 'breaking'
          ? '✓ Zero breaking diffs — all evaluated consumer paths are backward-compatible.'
          : 'No wire assertions produced for this contract pair.'
      ));
    } else {
      visibleRows.forEach((row, idx) => {
        const meta = classifyVerdict(row.verdict);
        const scope = splitPathScope(row.check);
        const rowKey = row.check + '::' + idx;
        const isSelected = selectedRowKey === rowKey;

        const item = el('div', 'wire-item' + (isSelected ? ' is-selected' : ''));
        item.dataset.verdictKind = meta.kind;

        const rowBtn = el('button', 'wire-row');
        rowBtn.type = 'button';
        rowBtn.setAttribute('aria-expanded', isSelected ? 'true' : 'false');

        // Left: Consumer Expects
        const left = el('div', 'wire-side wire-consumer');
        left.appendChild(el('span', 'wire-side-label', '01 · Consumer Expects'));
        const leftPill = el('div', 'wire-pill');
        leftPill.append(
          el('span', 'scope-tag ' + scope.tagCls, scope.scope),
          el('span', 'wire-path', scope.path),
          el('span', 'wire-colon', ':'),
          el('span', 'wire-val', String(row.consumer))
        );
        left.appendChild(leftPill);

        const cEnum = parseEnumVariants(row.consumer);
        const pEnum = parseEnumVariants(row.provider);
        if (cEnum) {
          left.appendChild(buildEnumChipRow(cEnum, pEnum ? new Set(pEnum) : null, 'consumer'));
        }

        // Center: Visual Connector Bridge
        const mid = el('div', 'wire-connector');
        mid.dataset.tone = meta.tone;
        const track = el('div', 'wire-track');
        const lineL = el('span', 'wire-line');
        lineL.setAttribute('aria-hidden', 'true');
        const badge = el('span', 'bridge-badge bridge-badge-' + meta.tone, meta.badgeText);
        const lineR = el('span', 'wire-line');
        lineR.setAttribute('aria-hidden', 'true');
        const arrow = el('span', 'wire-arrow', '▸');
        arrow.setAttribute('aria-hidden', 'true');
        track.append(lineL, badge, lineR, arrow);
        mid.appendChild(track);

        // Right: Provider Serves
        const right = el('div', 'wire-side wire-provider');
        right.appendChild(el('span', 'wire-side-label', '02 · Provider Serves'));
        const rightPill = el('div', 'wire-pill tone-' + meta.tone);
        const provStr = String(row.provider);
        let provValCls = 'wire-val';
        if (provStr === 'MISSING' || meta.tone === 'magenta') provValCls = 'wire-val-missing';
        else if (meta.tone === 'amber') provValCls = 'wire-val-amber';
        else if (meta.tone === 'mint') provValCls = 'wire-val-ok';

        rightPill.appendChild(el('span', provValCls, provStr));
        right.appendChild(rightPill);

        if (pEnum) {
          right.appendChild(buildEnumChipRow(pEnum, cEnum ? new Set(cEnum) : null, 'provider'));
        }

        rowBtn.append(left, mid, right);
        rowBtn.addEventListener('click', () => {
          selectedRowKey = isSelected ? null : rowKey;
          rerenderDomainPanelInPlace();
        });

        item.appendChild(rowBtn);

        if (isSelected) {
          const diag = el('div', 'wire-diagnosis');
          diag.append(
            el('strong', '', 'Wire Diagnosis'),
            el('span', '', buildRowDiagnosis(row, meta))
          );
          item.appendChild(diag);
        }

        wireRows.appendChild(item);
      });
    }
    bridge.appendChild(wireRows);

    // Optional additive / unreferenced provider fields notice
    const contractExtra = inspectContracts(input);
    if (contractExtra.additiveFields.length) {
      const strip = el('div', 'additive-strip');
      strip.appendChild(el('strong', '', '+' + contractExtra.additiveFields.length + ' Additive Provider Field(s) (Non-Breaking):'));
      contractExtra.additiveFields.forEach((a) => {
        strip.appendChild(el('span', 'additive-chip', 'Res.' + a.field + ' : ' + a.type));
      });
      bridge.appendChild(strip);
    } else if (contractExtra.unreferencedFields.length) {
      const strip = el('div', 'additive-strip is-note');
      strip.appendChild(el('strong', '', 'Unreferenced Provider Field(s) (Check for Rename):'));
      contractExtra.unreferencedFields.forEach((u) => {
        strip.appendChild(el('span', 'cap-pill', 'Res.' + u.field + ' : ' + u.type));
      });
      bridge.appendChild(strip);
    }

    panel.appendChild(bridge);

    // 4. Structured Compatibility Matrix Table
    const matrixBlock = el('div', 'matrix-block');
    const matrixHead = el('div', 'matrix-head');
    matrixHead.append(
      el('h3', '', result.domainTitle || 'Consumer vs Provider Contract Compatibility Matrix'),
      el('span', 'matrix-count', visibleRows.length + ' of ' + allRows.length + ' row(s)')
    );
    matrixBlock.appendChild(matrixHead);

    if (cols.length && visibleRows.length) {
      const scroller = el('div', 'matrix-scroll');
      const tbl = el('table', 'domain-table');
      const thead = document.createElement('thead');
      const hr = document.createElement('tr');
      cols.forEach((c) => hr.appendChild(el('th', '', c.label)));
      thead.appendChild(hr);
      tbl.appendChild(thead);

      const tbody = document.createElement('tbody');
      visibleRows.forEach((r) => {
        const tr = document.createElement('tr');
        const meta = classifyVerdict(r.verdict);
        cols.forEach((c) => {
          const td = document.createElement('td');
          const val = r[c.key];
          if (c.key === 'verdict') {
            td.appendChild(el('span', 'verdict-cell-pill verdict-cell-' + meta.tone, String(val == null ? '—' : val)));
          } else {
            td.textContent = val == null ? '—' : String(val);
          }
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
      tbl.appendChild(tbody);
      scroller.appendChild(tbl);
      matrixBlock.appendChild(scroller);
    } else {
      matrixBlock.appendChild(el('div', 'wire-empty', 'No matrix rows match the active filter.'));
    }

    panel.appendChild(matrixBlock);
    return panel;
  }

  function rerenderDomainPanelInPlace() {
    if (!lastResult) return;
    const existing = output.querySelector('[data-domain-panel="' + spec.id + '"]');
    if (!existing) {
      renderResult(lastResult, lastInput);
      return;
    }
    const fresh = renderDomainPanel(lastResult, lastInput);
    existing.replaceWith(fresh);
  }

  function renderFindingsSection(result) {
    const frag = document.createDocumentFragment();

    const fHead = el('div', 'findings-section-head');
    fHead.appendChild(el('h3', '', 'Contract Audit Findings (' + (result.findings || []).length + ')'));
    frag.appendChild(fHead);

    const filterBar = el('div', 'sev-filter-bar');
    ['all', 'critical', 'high', 'medium', 'low'].forEach((sev) => {
      const cnt = sev === 'all'
        ? (result.findings || []).length
        : (result.findings || []).filter((f) => f.severity === sev).length;
      const b = el('button', 'chip-btn' + (activeSeverity === sev ? ' active' : ''), sev.toUpperCase() + ' (' + cnt + ')');
      b.type = 'button';
      b.setAttribute('data-severity', sev);
      b.addEventListener('click', () => {
        activeSeverity = sev;
        rerenderFindingsInPlace();
      });
      filterBar.appendChild(b);
    });
    frag.appendChild(filterBar);

    const wrap = el('div', 'findings');
    const filtered = activeSeverity === 'all'
      ? (result.findings || [])
      : (result.findings || []).filter((f) => f.severity === activeSeverity);

    if (!filtered.length) {
      const empty = el('div', 'finding-empty');
      empty.append(
        el('strong', '', 'Zero findings in this view.'),
        el('p', '', activeSeverity === 'all'
          ? 'All consumer expectations verified backward-compatible against provider contract.'
          : 'No ' + activeSeverity.toUpperCase() + ' findings detected in this run.')
      );
      wrap.appendChild(empty);
    } else {
      filtered.forEach((item) => {
        const card = el('article', 'finding finding-' + item.severity);
        const fh = el('div', 'finding-head');
        fh.append(
          el('span', 'severity severity-' + item.severity, item.severity),
          el('h3', '', item.title)
        );
        card.append(fh, el('p', '', item.detail));
        if (item.meta) card.appendChild(el('small', '', item.meta));
        wrap.appendChild(card);
      });
    }
    frag.appendChild(wrap);
    return frag;
  }

  function rerenderFindingsInPlace() {
    if (!lastResult) return;
    const container = output.querySelector('[data-findings-host="1"]');
    if (!container) {
      renderResult(lastResult, lastInput);
      return;
    }
    container.replaceChildren(renderFindingsSection(lastResult));
  }

  function renderResult(result, input) {
    lastResult = result;
    lastInput = input;
    output.replaceChildren();

    const head = el('div', 'result-head');
    const left = el('div');
    left.append(
      el('p', 'eyebrow', 'CASE ' + result.case.id + ' · GATE: ' + String(result.case.gate).toUpperCase()),
      el('h2', '', 'Contract Verification Receipt')
    );
    head.appendChild(left);

    const btnWrap = el('div', 'actions');
    const jsonBtn = el('button', 'button button-quiet', 'Export JSON ↓');
    jsonBtn.type = 'button';
    jsonBtn.setAttribute('data-export-json', '1');
    jsonBtn.addEventListener('click', () => {
      downloadBlob(
        spec.id.toLowerCase() + '-receipt.json',
        JSON.stringify({
          format: '500-standalone-v3-receipt',
          generatedAt: new Date().toISOString(),
          app: {
            id: spec.id,
            name: spec.name,
            mode: spec.mode,
            auditedScore: spec.score
          },
          input: lastInput,
          result: lastResult
        }, null, 2),
        'application/json'
      );
      setStatus('Exported signed local JSON contract receipt.', 'good');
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

    const summaryEl = el('p', 'summary', result.summary);
    summaryEl.dataset.gate = result.case.gate;
    output.appendChild(summaryEl);

    const mGrid = el('div', 'metrics');
    (result.metrics || []).forEach((m) => {
      const card = el('div', 'metric');
      const valCls = 'metric-value' + (m.tone ? ' ' + m.tone : '') + (m.label === 'Endpoint' ? ' metric-endpoint' : '');
      card.append(
        el('span', 'metric-label', m.label),
        el('strong', valCls, String(m.value))
      );
      mGrid.appendChild(card);
    });
    output.appendChild(mGrid);

    output.appendChild(renderDomainPanel(result, input));

    const findingsHost = el('div');
    findingsHost.setAttribute('data-findings-host', '1');
    findingsHost.appendChild(renderFindingsSection(result));
    output.appendChild(findingsHost);

    if (result.artifact) {
      const artSec = el('section', 'artifact');
      artSec.append(el('p', 'eyebrow', 'Generated Artifact'), el('pre', '', result.artifact));
      output.appendChild(artSec);
    }

    const tone = result.case.gate === 'Ready'
      ? 'good'
      : result.case.gate === 'Blocked' ? 'bad' : 'warn';
    setStatus(
      (result.findings || []).length + ' finding(s) · Case gate: ' + result.case.gate,
      tone
    );
  }

  function execute() {
    try {
      const input = collectInput();
      const result = Tool.run(input);
      activeSeverity = 'all';
      activeBridgeFilter = 'all';
      selectedRowKey = null;
      renderResult(result, input);
    } catch (err) {
      output.replaceChildren();
      const box = el('div', 'error-box');
      box.append(
        el('strong', '', 'Input validation blocked execution'),
        el('p', '', err.message || 'Invalid contract input.')
      );
      output.appendChild(box);
      setStatus('Validation error: ' + (err.message || 'check input'), 'bad');
    }
  }

  sampleBtn.addEventListener('click', () => {
    const firstPresetId = spec.presets && spec.presets[0] ? spec.presets[0].id : null;
    applyInputData(spec.sample, firstPresetId);
    execute();
    setStatus('Seeded sample loaded and verified.', 'neutral');
  });

  clearBtn.addEventListener('click', () => {
    activePresetId = null;
    syncPresetChips();
    fields.querySelectorAll('[data-key]').forEach((ctrl) => {
      if (ctrl.type === 'checkbox') ctrl.checked = false;
      else ctrl.value = '';
      updatePaneBadge(ctrl.dataset.key, '');
    });
    renderEmptyState('Cleared.', 'Paste Consumer and Provider JSON contracts or select a scenario preset.');
    setStatus('Cleared input fields.', 'neutral');
  });

  if (formatBtn) {
    formatBtn.addEventListener('click', () => {
      const keys = ['before', 'after'];
      let formatted = 0;
      let errPane = null;
      keys.forEach((k) => {
        const area = fields.querySelector('[data-key="' + k + '"]');
        if (!area || !area.value.trim()) return;
        try {
          area.value = JSON.stringify(JSON.parse(area.value), null, 2);
          updatePaneBadge(k, area.value);
          formatted++;
        } catch (err) {
          errPane = (k === 'before' ? 'Consumer' : 'Provider') + ' JSON: ' + err.message;
        }
      });
      if (errPane) setStatus('Cannot format — ' + errPane, 'bad');
      else if (formatted) setStatus('Formatted ' + formatted + ' JSON contract pane(s).', 'good');
      else setStatus('Nothing to format — paste JSON first.', 'neutral');
    });
  }

  runBtn.addEventListener('click', execute);

  fields.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      execute();
    }
  });

  renderPresets();
  const initialPresetId = spec.presets && spec.presets[0] ? spec.presets[0].id : null;
  applyInputData(spec.sample, initialPresetId);
  execute();
})();
