(function () {
  'use strict';

  const Tool = window.Tool;
  const spec = Tool.SPEC;
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const presetBar = document.getElementById('preset-bar');
  const fields = document.getElementById('fields');
  const output = document.getElementById('result');
  const statusEl = document.getElementById('status');
  const runBtn = document.getElementById('run');
  const sampleBtn = document.getElementById('load-sample');
  const clearBtn = document.getElementById('clear');

  let lastResult = null;
  let lastInput = null;
  let activeSeverity = 'all';
  let activePresetId = (spec.presets && spec.presets[0] && spec.presets[0].id) || null;
  let selectedTestId = null;
  let heatmapFilter = 'all';

  const TILE_META = {
    P: { label: 'Pass', desc: 'Clean first-attempt pass', color: '#a3e635' },
    F: { label: 'Hard failure', desc: 'Test failed without retry recovery', color: '#fb7185' },
    R: { label: 'Retry-masked pass', desc: 'Failed initially, then passed on CI retry', color: '#facc15' }
  };

  function el(tag, cls, txt) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }

  function svgEl(tag, attrs, txt) {
    const n = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => {
        if (attrs[k] != null) n.setAttribute(k, String(attrs[k]));
      });
    }
    if (txt != null) n.textContent = txt;
    return n;
  }

  function setStatus(msg, tone) {
    statusEl.textContent = msg;
    statusEl.dataset.tone = tone || 'neutral';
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

  function copyTextToClipboard(text, btn, idleLabel) {
    const markCopied = () => {
      const original = idleLabel || btn.textContent;
      btn.textContent = 'Copied ✓';
      btn.classList.add('button-copied');
      setStatus('Copied Markdown quarantine plan to clipboard.', 'good');
      setTimeout(() => {
        btn.textContent = original;
        btn.classList.remove('button-copied');
      }, 2200);
    };

    const fallbackCopy = () => {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        ta.style.pointerEvents = 'none';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        ta.remove();
        if (ok) markCopied();
        else setStatus('Clipboard access unavailable — use Download Artifact.', 'bad');
      } catch (_err) {
        setStatus('Clipboard access unavailable — use Download Artifact.', 'bad');
      }
    };

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(markCopied, fallbackCopy);
    } else {
      fallbackCopy();
    }
  }

  function parseDayUtc(str) {
    if (typeof str !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return NaN;
    return Date.parse(str + 'T00:00:00Z');
  }

  function parseContextFromInput(rawInput) {
    const byId = Object.create(null);
    let asOf = '';
    let maxQuarantineDays = 14;
    if (rawInput == null) return { byId, asOf, maxQuarantineDays };
    try {
      let payload = rawInput;
      if (typeof rawInput === 'string') {
        const trimmed = rawInput.trim();
        if (!trimmed) return { byId, asOf, maxQuarantineDays };
        payload = trimmed.startsWith('<') && typeof Tool.parseExternalFormat === 'function'
          ? Tool.parseExternalFormat(trimmed, 'inline.xml')
          : JSON.parse(trimmed);
      }
      if (payload && typeof payload === 'object') {
        if (payload.asOf) asOf = String(payload.asOf);
        if (payload.maxQuarantineDays != null && Number.isFinite(Number(payload.maxQuarantineDays))) {
          maxQuarantineDays = Number(payload.maxQuarantineDays);
        }
        const recs = Array.isArray(payload) ? payload : payload.records;
        if (Array.isArray(recs)) {
          recs.forEach((r) => {
            if (r && r.testId) byId[String(r.testId).trim()] = r;
          });
        }
      }
    } catch (_err) {
      return { byId, asOf, maxQuarantineDays };
    }
    return { byId, asOf, maxQuarantineDays };
  }

  function countTransitions(seq) {
    let trans = 0;
    for (let k = 1; k < seq.length; k++) {
      if ((seq[k - 1] === 'P') !== (seq[k] === 'P')) trans++;
    }
    return trans;
  }

  function enrichRows(result, rawInput) {
    const ctx = parseContextFromInput(rawInput);
    const asOfMs = parseDayUtc(ctx.asOf);
    const rows = result.domainRows || [];

    return rows.map((row, idx) => {
      const rec = ctx.byId[row.testId] || null;
      const flipNum = parseInt(String(row.flipRate || '0'), 10) || 0;
      const retriesNum = Number(row.retries || 0) || 0;
      const avgDurationMs = rec && Number.isFinite(Number(rec.avgDurationMs)) ? Number(rec.avgDurationMs) : 0;
      const burnSec = (retriesNum * avgDurationMs) / 1000;
      const seq = String(row.sequence || '');
      const transitions = countTransitions(seq);
      const maxTrans = Math.max(1, seq.length - 1);

      let slaAgeDays = null;
      let slaBreachDays = 0;
      if (rec && rec.quarantined && rec.quarantinedSince && Number.isFinite(asOfMs)) {
        const qMs = parseDayUtc(rec.quarantinedSince);
        if (Number.isFinite(qMs)) {
          slaAgeDays = Math.floor((asOfMs - qMs) / 86400000);
          slaBreachDays = Math.max(0, slaAgeDays - ctx.maxQuarantineDays);
        }
      }

      const status = String(row.status || 'Stable');
      const color = status === 'BROKEN'
        ? '#fb7185'
        : status === 'UNQUARANTINED'
          ? '#fb7185'
          : status === 'Quarantined'
            ? '#facc15'
            : flipNum >= 50
              ? '#fb7185'
              : flipNum >= 30
                ? '#facc15'
                : '#a3e635';

      const tone = status === 'BROKEN' || status === 'UNQUARANTINED' || flipNum >= 50
        ? 'bad'
        : status === 'Quarantined' || flipNum >= 30
          ? 'warn'
          : 'good';

      return {
        index: idx,
        testId: row.testId,
        sequence: seq,
        flipRate: row.flipRate,
        flipNum,
        retries: retriesNum,
        cause: String(row.cause || 'none'),
        status,
        color,
        tone,
        transitions,
        maxTrans,
        avgDurationMs,
        burnSec,
        suite: rec && rec.suite ? String(rec.suite) : '',
        env: rec && rec.env ? String(rec.env) : '',
        failureSnippet: rec && rec.failureSnippet ? String(rec.failureSnippet) : '',
        quarantinedSince: rec && rec.quarantinedSince ? String(rec.quarantinedSince) : '',
        slaAgeDays,
        slaMaxDays: ctx.maxQuarantineDays,
        slaBreachDays
      };
    });
  }

  function shortSpecLabel(testId, maxLen) {
    const limit = maxLen || 24;
    const parts = String(testId || '').split('::');
    const base = parts[0].replace(/\.spec\.ts$|\.test\.ts$|\.spec\.js$|\.test\.js$/i, '');
    const combined = parts.length > 1 ? base + ' · ' + parts[1] : base;
    return combined.length > limit ? combined.slice(0, limit - 1) + '…' : combined;
  }

  function formatSec(sec) {
    if (!Number.isFinite(sec) || sec <= 0) return '0s';
    if (sec >= 10) return Math.round(sec) + 's';
    return sec.toFixed(1) + 's';
  }

  function updatePresetChipStates() {
    presetBar.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-preset') === activePresetId);
    });
  }

  function importFileObject(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const raw = String(reader.result || '');
      try {
        const parsed = typeof Tool.parseExternalFormat === 'function'
          ? Tool.parseExternalFormat(raw, file.name)
          : raw;
        activePresetId = null;
        updatePresetChipStates();
        applyInputData(parsed);
        setStatus('Imported local file: ' + file.name, 'good');
        execute();
      } catch (err) {
        setStatus('Import error: ' + err.message, 'bad');
      }
    };
    reader.readAsText(file);
  }

  function renderPresets() {
    presetBar.replaceChildren();
    presetBar.appendChild(el('span', 'toolbar-label', 'Scenarios:'));
    (spec.presets || []).forEach((p, idx) => {
      const id = p.id || String(idx);
      const b = el('button', 'chip-btn' + (activePresetId === id ? ' active' : ''), p.label);
      b.type = 'button';
      b.setAttribute('data-preset', id);
      b.addEventListener('click', () => {
        activePresetId = id;
        updatePresetChipStates();
        applyInputData(p.input);
        setStatus('Loaded preset: ' + p.label, 'neutral');
        execute();
      });
      presetBar.appendChild(b);
    });

    if (typeof Tool.parseExternalFormat === 'function' || spec.mode === 'audit' || spec.mode === 'text') {
      const dropLabel = el('label', 'file-drop');
      dropLabel.appendChild(el('span', '', 'Import JSON / JUnit XML ↑'));
      const fileIn = document.createElement('input');
      fileIn.type = 'file';
      fileIn.accept = '.json,.xml,.junit,.txt,application/json,text/xml,application/xml';
      fileIn.addEventListener('change', (ev) => {
        const f = ev.target.files && ev.target.files[0];
        if (f) importFileObject(f);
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
        if (f) importFileObject(f);
      });
      dropLabel.appendChild(fileIn);
      presetBar.appendChild(dropLabel);
    }
  }

  function updateFieldMeta(area, metaEl) {
    if (!area || !metaEl) return;
    const text = area.value || '';
    const trimmed = text.trim();
    const fmt = !trimmed ? 'Empty' : (trimmed.startsWith('<') ? 'JUnit XML' : 'JSON Register');
    const lines = text ? text.split(/\r?\n/).length : 0;
    metaEl.textContent = fmt + ' · ' + lines + ' lines · ' + text.length + ' chars';
  }

  function applyInputData(data) {
    fields.replaceChildren();
    const wrap = el('div', 'field field-wide');
    const headRow = el('div', 'field-head-row');
    const lbl = el('label', 'field-label', spec.schemaLabel);
    lbl.htmlFor = 'field-input';
    const meta = el('span', 'field-meta', '');
    headRow.append(lbl, meta);

    const area = document.createElement('textarea');
    area.id = 'field-input';
    area.dataset.key = 'input';
    area.rows = 12;
    area.spellcheck = false;
    area.placeholder = 'Paste CI JSON test history register or JUnit XML (<testsuite><testcase .../></testsuite>)…';
    area.value = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
    area.addEventListener('input', () => {
      activePresetId = null;
      updatePresetChipStates();
      updateFieldMeta(area, meta);
    });
    updateFieldMeta(area, meta);

    wrap.append(headRow, area);
    fields.appendChild(wrap);
  }

  function collectInput() {
    const area = fields.querySelector('[data-key="input"]');
    return area ? area.value : '';
  }

  function renderEmptyResult(title, detail) {
    output.replaceChildren();
    const empty = el('div', 'empty-result');
    empty.append(
      el('span', 'empty-mark', '◎'),
      el('h2', '', title),
      el('p', '', detail)
    );
    output.appendChild(empty);
  }

  /* ── SVG 1: Polar Stability & Entropy Radar ───────────── */
  function buildPolarRadarSvg(enriched, onFocusRow, onSelectRow) {
    const cx = 160;
    const cy = 150;
    const maxR = 104;
    const svg = svgEl('svg', {
      class: 'polar-svg',
      viewBox: '0 0 320 300',
      role: 'img',
      'aria-label': 'Polar flake oscillation entropy radar plotting each audited test spec'
    });

    const defs = svgEl('defs');
    const bgGrad = svgEl('radialGradient', { id: 'polarDiscGrad', cx: '50%', cy: '50%', r: '50%' });
    bgGrad.append(
      svgEl('stop', { offset: '0%', 'stop-color': '#131c3d', 'stop-opacity': '0.96' }),
      svgEl('stop', { offset: '68%', 'stop-color': '#090f24', 'stop-opacity': '0.98' }),
      svgEl('stop', { offset: '100%', 'stop-color': '#060919', 'stop-opacity': '1' })
    );

    const sweepGrad = svgEl('linearGradient', { id: 'polarSweepGrad', x1: '0%', y1: '0%', x2: '100%', y2: '100%' });
    sweepGrad.append(
      svgEl('stop', { offset: '0%', 'stop-color': '#38bdf8', 'stop-opacity': '0.26' }),
      svgEl('stop', { offset: '60%', 'stop-color': '#a3e635', 'stop-opacity': '0.09' }),
      svgEl('stop', { offset: '100%', 'stop-color': '#38bdf8', 'stop-opacity': '0' })
    );
    defs.append(bgGrad, sweepGrad);
    svg.appendChild(defs);

    // Outer orbital disc
    svg.appendChild(svgEl('circle', {
      cx, cy, r: maxR + 6,
      fill: 'url(#polarDiscGrad)',
      stroke: 'rgba(56, 189, 248, 0.3)',
      'stroke-width': '1.2'
    }));

    // Concentric entropy rings
    [
      { pct: 100, dash: null, stroke: 'rgba(251, 113, 133, 0.25)' },
      { pct: 75, dash: '3 4', stroke: 'rgba(148, 163, 200, 0.16)' },
      { pct: 50, dash: '3 4', stroke: 'rgba(250, 204, 21, 0.22)' },
      { pct: 25, dash: '2 4', stroke: 'rgba(163, 230, 53, 0.28)' }
    ].forEach((ring) => {
      const r = (ring.pct / 100) * maxR;
      svg.appendChild(svgEl('circle', {
        cx, cy, r: r.toFixed(1),
        fill: 'none',
        stroke: ring.stroke,
        'stroke-width': '1',
        'stroke-dasharray': ring.dash
      }));
    });

    // Crosshairs
    svg.appendChild(svgEl('line', { x1: cx, y1: cy - maxR - 6, x2: cx, y2: cy + maxR + 6, stroke: 'rgba(148, 163, 200, 0.14)', 'stroke-width': '1' }));
    svg.appendChild(svgEl('line', { x1: cx - maxR - 6, y1: cy, x2: cx + maxR + 6, y2: cy, stroke: 'rgba(148, 163, 200, 0.14)', 'stroke-width': '1' }));

    // Rotating sweep wedge
    const sweepG = svgEl('g', { class: 'radar-sweep-arm' });
    sweepG.style.transformOrigin = cx + 'px ' + cy + 'px';
    const sweepEndX = cx + Math.sin(Math.PI / 3) * maxR;
    const sweepEndY = cy - Math.cos(Math.PI / 3) * maxR;
    sweepG.append(
      svgEl('path', {
        d: 'M ' + cx + ' ' + cy + ' L ' + cx + ' ' + (cy - maxR) + ' A ' + maxR + ' ' + maxR + ' 0 0 1 ' + sweepEndX.toFixed(1) + ' ' + sweepEndY.toFixed(1) + ' Z',
        fill: 'url(#polarSweepGrad)'
      }),
      svgEl('line', {
        x1: cx, y1: cy, x2: cx, y2: cy - maxR,
        stroke: '#38bdf8', 'stroke-width': '1.2', 'stroke-opacity': '0.7'
      })
    );
    svg.appendChild(sweepG);

    // Scale labels
    svg.appendChild(svgEl('text', {
      x: cx + 4, y: cy - maxR + 10, fill: '#64749c',
      'font-family': 'Consolas, monospace', 'font-size': '8.5'
    }, '100%'));
    svg.appendChild(svgEl('text', {
      x: cx + 4, y: cy - maxR * 0.5 + 10, fill: '#64749c',
      'font-family': 'Consolas, monospace', 'font-size': '8.5'
    }, '50%'));
    svg.appendChild(svgEl('text', {
      x: cx, y: cy + maxR + 22, 'text-anchor': 'middle', fill: '#64749c',
      'font-family': 'Consolas, monospace', 'font-size': '8.5', 'letter-spacing': '0.08em'
    }, 'CORE 0% STABLE  ·  RIM 100% OSCILLATION'));

    // Stable center pin
    svg.appendChild(svgEl('circle', { cx, cy, r: '3', fill: '#a3e635', opacity: '0.8' }));

    // Plot each test contact
    const n = Math.max(enriched.length, 1);
    enriched.forEach((row, idx) => {
      const deg = -50 + idx * (360 / n);
      const rad = (deg * Math.PI) / 180;
      const dist = row.status === 'Stable'
        ? 14 + (idx % 3) * 5
        : row.status === 'BROKEN'
          ? Math.max(42, row.flipNum) / 100 * maxR
          : (Math.max(22, Math.min(100, row.flipNum)) / 100) * maxR;

      const x = cx + Math.cos(rad) * dist;
      const y = cy + Math.sin(rad) * dist;

      const g = svgEl('g', {
        class: 'radar-blip-group' + (selectedTestId === row.testId ? ' is-active' : ''),
        tabindex: '0',
        role: 'button',
        'data-test-id': row.testId,
        'aria-label': row.testId + ', ' + row.flipRate + ' flip rate, ' + row.status
      });

      g.appendChild(svgEl('title', null, row.testId + ' — ' + row.flipRate + ' flip · ' + row.retries + ' retries · ' + row.cause + ' (' + row.status + ')'));

      // Radial tether
      g.appendChild(svgEl('line', {
        x1: cx, y1: cy, x2: x.toFixed(1), y2: y.toFixed(1),
        stroke: row.color, 'stroke-width': '1', 'stroke-opacity': '0.28', 'stroke-dasharray': '2 3'
      }));

      // Outer halo
      g.appendChild(svgEl('circle', {
        class: 'blip-halo',
        cx: x.toFixed(1), cy: y.toFixed(1),
        r: row.status === 'UNQUARANTINED' || row.status === 'BROKEN' ? '12' : '9',
        fill: row.color, 'fill-opacity': '0.14',
        stroke: row.color, 'stroke-width': '1.2', 'stroke-opacity': '0.55'
      }));

      if (row.status === 'BROKEN') {
        const s = 6.5;
        const pts = [
          x.toFixed(1) + ',' + (y - s).toFixed(1),
          (x + s).toFixed(1) + ',' + y.toFixed(1),
          x.toFixed(1) + ',' + (y + s).toFixed(1),
          (x - s).toFixed(1) + ',' + y.toFixed(1)
        ].join(' ');
        g.appendChild(svgEl('polygon', { points: pts, fill: '#fb7185', stroke: '#060919', 'stroke-width': '1.2' }));
      } else {
        g.appendChild(svgEl('circle', {
          cx: x.toFixed(1), cy: y.toFixed(1), r: '5',
          fill: row.color, stroke: '#060919', 'stroke-width': '1.4'
        }));
      }

      // Label placement clamped cleanly inside viewBox (suppress low-priority labels if >10 specs)
      const showLabel = n <= 10 || row.status !== 'Stable' || selectedTestId === row.testId;
      if (showLabel) {
        const onRight = Math.cos(rad) >= -0.05;
        const rawLx = onRight ? x + 13 : x - 13;
        const lx = Math.max(12, Math.min(308, rawLx));
        const ly = Math.max(20, Math.min(276, y + (Math.sin(rad) > 0.45 ? 16 : -9)));
        const tagTxt = row.status === 'BROKEN'
          ? row.flipRate + ' BRK'
          : row.flipRate + (row.status === 'Stable' ? ' OK' : '');

        g.appendChild(svgEl('text', {
          x: lx.toFixed(1),
          y: ly.toFixed(1),
          'text-anchor': onRight ? 'start' : 'end',
          fill: row.color,
          'font-family': 'Consolas, monospace',
          'font-size': '10',
          'font-weight': '700'
        }, tagTxt));
      }

      g.addEventListener('mouseenter', () => onFocusRow(row));
      g.addEventListener('focus', () => onFocusRow(row));
      g.addEventListener('click', () => onSelectRow(row));
      g.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          onSelectRow(row);
        }
      });

      svg.appendChild(g);
    });

    return svg;
  }

  /* ── SVG 2: Oscillation Entropy Spark Bars ────────────── */
  function buildEntropySparkSvg(enriched, onFocusRow, onSelectRow) {
    const rowH = 40;
    const topPad = 24;
    const bottomPad = 10;
    const totalH = topPad + Math.max(enriched.length, 1) * rowH + bottomPad;
    const trackX = 186;
    const trackW = 258;
    const svg = svgEl('svg', {
      class: 'spark-svg',
      viewBox: '0 0 540 ' + totalH,
      role: 'img',
      'aria-label': 'Horizontal oscillation entropy spark bars per test specification'
    });

    // Grid ticks & 30% flake threshold
    [0, 30, 50, 75, 100].forEach((pct) => {
      const gx = trackX + (pct / 100) * trackW;
      const isThresh = pct === 30;
      svg.appendChild(svgEl('line', {
        x1: gx.toFixed(1), y1: topPad - 6, x2: gx.toFixed(1), y2: totalH - bottomPad,
        stroke: isThresh ? 'rgba(250, 204, 21, 0.5)' : 'rgba(148, 163, 200, 0.14)',
        'stroke-width': isThresh ? '1.2' : '1',
        'stroke-dasharray': isThresh ? '3 3' : null
      }));
      svg.appendChild(svgEl('text', {
        x: gx.toFixed(1), y: 12,
        'text-anchor': 'middle',
        fill: isThresh ? '#facc15' : '#64749c',
        'font-family': 'Consolas, monospace',
        'font-size': '9',
        'font-weight': isThresh ? '700' : '400'
      }, isThresh ? '30% FLK' : pct + '%'));
    });

    enriched.forEach((row, idx) => {
      const y0 = topPad + idx * rowH;
      const barY = y0 + 13;
      const barH = 12;
      const fillW = row.flipNum === 0 ? 8 : Math.max(10, (Math.min(100, row.flipNum) / 100) * trackW);

      const g = svgEl('g', {
        class: 'spark-row-group' + (selectedTestId === row.testId ? ' is-active' : ''),
        tabindex: '0',
        role: 'button',
        'data-test-id': row.testId,
        'aria-label': row.testId + ' flip rate ' + row.flipRate + ', ' + row.status
      });
      g.appendChild(svgEl('title', null, row.testId + ' · Flip: ' + row.flipRate + ' · Retries: ' + row.retries + ' · Cause: ' + row.cause));

      g.appendChild(svgEl('rect', {
        class: 'spark-row-bg',
        x: 2, y: y0 + 2, width: 536, height: rowH - 4, rx: 6
      }));

      // Spec short name
      g.appendChild(svgEl('text', {
        x: 10, y: y0 + 23,
        fill: '#eef2ff',
        'font-family': 'Consolas, monospace',
        'font-size': '10.5',
        'font-weight': '600'
      }, shortSpecLabel(row.testId, 24)));

      // Bar track
      g.appendChild(svgEl('rect', {
        x: trackX, y: barY, width: trackW, height: barH, rx: 6,
        fill: '#070b1d', stroke: 'rgba(148, 163, 200, 0.16)', 'stroke-width': '1'
      }));

      // Bar fill
      g.appendChild(svgEl('rect', {
        x: trackX, y: barY, width: fillW.toFixed(1), height: barH, rx: 6,
        fill: row.color, 'fill-opacity': row.status === 'Stable' ? '0.92' : '0.86'
      }));

      // Crisp tip cap on oscillating bars
      if (row.flipNum > 0) {
        g.appendChild(svgEl('circle', {
          cx: (trackX + fillW).toFixed(1),
          cy: (barY + barH / 2).toFixed(1),
          r: '4',
          fill: '#eef2ff',
          stroke: row.color,
          'stroke-width': '2'
        }));
      }

      // Status & numeric readout on right
      const stateTag = row.status === 'BROKEN'
        ? 'BREAK'
        : row.status === 'UNQUARANTINED'
          ? 'FLK!'
          : row.status === 'Quarantined'
            ? 'QRN'
            : 'STABLE';

      g.appendChild(svgEl('text', {
        x: 530, y: y0 + 23,
        'text-anchor': 'end',
        fill: row.color,
        'font-family': 'Consolas, monospace',
        'font-size': '10.5',
        'font-weight': '700'
      }, row.flipRate + ' · ' + stateTag));

      g.addEventListener('mouseenter', () => onFocusRow(row));
      g.addEventListener('focus', () => onFocusRow(row));
      g.addEventListener('click', () => onSelectRow(row));
      g.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          onSelectRow(row);
        }
      });

      svg.appendChild(g);
    });

    return svg;
  }

  /* ── SVG 3: CI Retry Compute Burn Meter ───────────────── */
  function buildRetryBurnSection(enriched, result) {
    const wrap = el('div', 'burn-block');
    const totalRetries = enriched.reduce((sum, r) => sum + r.retries, 0);
    const computedBurnSec = enriched.reduce((sum, r) => sum + r.burnSec, 0);
    const metricBurn = (result.metrics || []).find((m) => /retry burn/i.test(m.label));
    const displayBurn = metricBurn ? String(metricBurn.value) : formatSec(computedBurnSec);

    const head = el('div', 'card-kicker-row');
    head.append(
      el('span', 'card-kicker', 'CI Retry Compute Burn'),
      el('span', 'card-badge', displayBurn + ' wasted · ' + totalRetries + ' retries')
    );
    wrap.appendChild(head);

    const svgWrap = el('div', 'burn-svg-wrap');
    const svg = svgEl('svg', {
      class: 'burn-svg',
      viewBox: '0 0 540 34',
      role: 'img',
      'aria-label': 'Total CI retry compute burn meter: ' + displayBurn + ' across ' + totalRetries + ' retries'
    });

    svg.appendChild(svgEl('rect', {
      x: 0, y: 8, width: 540, height: 18, rx: 9,
      fill: '#070b1d', stroke: 'rgba(148, 163, 200, 0.2)', 'stroke-width': '1'
    }));

    const burners = enriched
      .map((r) => ({ row: r, weight: computedBurnSec > 0 ? r.burnSec : r.retries }))
      .filter((b) => b.weight > 0)
      .sort((a, b) => b.weight - a.weight);

    const totalWeight = burners.reduce((s, b) => s + b.weight, 0);
    if (!burners.length || totalWeight <= 0) {
      svg.appendChild(svgEl('rect', {
        x: 2, y: 10, width: 536, height: 14, rx: 7,
        fill: '#a3e635', 'fill-opacity': '0.24'
      }));
      svg.appendChild(svgEl('text', {
        x: 270, y: 21, 'text-anchor': 'middle', fill: '#a3e635',
        'font-family': 'Consolas, monospace', 'font-size': '10', 'font-weight': '700'
      }, '0s CI RETRY WASTE · ZERO SHARD BURN'));
    } else {
      let curX = 2;
      const usableW = 536;
      const segPalette = ['#fb7185', '#facc15', '#38bdf8', '#c084fc'];
      burners.forEach((b, idx) => {
        const share = b.weight / totalWeight;
        const w = Math.max(idx === burners.length - 1 ? usableW - (curX - 2) : Math.round(share * usableW), 10);
        const segW = Math.min(w, usableW - (curX - 2));
        if (segW <= 0) return;
        const fill = b.row.status === 'UNQUARANTINED' ? '#fb7185' : (b.row.status === 'Quarantined' ? '#facc15' : segPalette[idx % segPalette.length]);
        const seg = svgEl('rect', {
          x: curX, y: 10, width: Math.max(4, segW - (burners.length > 1 ? 2 : 0)), height: 14, rx: 6,
          fill
        });
        seg.appendChild(svgEl('title', null, b.row.testId + ': ' + formatSec(b.row.burnSec) + ' (' + Math.round(share * 100) + '%)'));
        svg.appendChild(seg);
        curX += segW;
      });
    }

    svgWrap.appendChild(svg);
    wrap.appendChild(svgWrap);

    const legend = el('div', 'burn-legend');
    if (!burners.length) {
      legend.appendChild(el('span', 'burn-legend-item', 'All audited specs passed without retry loops.'));
    } else {
      burners.forEach((b, idx) => {
        const sharePct = Math.round((b.weight / totalWeight) * 100);
        const swatchColor = b.row.status === 'UNQUARANTINED' ? '#fb7185' : (b.row.status === 'Quarantined' ? '#facc15' : (idx % 2 === 0 ? '#38bdf8' : '#c084fc'));
        const item = el('span', 'burn-legend-item');
        const sw = el('span', 'legend-swatch');
        sw.style.backgroundColor = swatchColor;
        const labelTxt = shortSpecLabel(b.row.testId, 24) + ' · ' + b.row.retries + ' retries' + (b.row.burnSec > 0 ? ' · ' + formatSec(b.row.burnSec) : '') + ' (' + sharePct + '%)';
        item.append(sw, document.createTextNode(labelTxt));
        legend.appendChild(item);
      });
    }
    wrap.appendChild(legend);
    return wrap;
  }

  /* ── Domain Panel: Radar + Spark Bars + P/F/R Heatmap ─── */
  function renderDomainPanel(result, rawInput) {
    const panel = el('section', 'domain-panel');
    panel.setAttribute('data-domain-panel', spec.id);

    const enriched = enrichRows(result, rawInput);
    const head = el('div', 'domain-panel-head');
    const headLeft = el('div');
    headLeft.append(
      el('h3', '', result.domainTitle || 'Oscillation & Root-Cause Matrix'),
      el('p', 'domain-sub', 'Click any radar contact, entropy bar, or run-sequence row to cross-highlight related findings.')
    );
    head.appendChild(headLeft);

    if (selectedTestId) {
      const clearSelBtn = el('button', 'chip-btn active', 'Focus: ' + shortSpecLabel(selectedTestId, 20) + ' ×');
      clearSelBtn.type = 'button';
      clearSelBtn.addEventListener('click', () => {
        selectedTestId = null;
        renderResult(lastResult, lastInput);
      });
      head.appendChild(clearSelBtn);
    }
    panel.appendChild(head);

    if (!enriched.length) {
      panel.appendChild(el('p', 'domain-sub', 'All domain invariants verified cleanly.'));
      return panel;
    }

    // Readout target updated on hover/focus without re-rendering DOM
    const targetReadout = el('div', 'radar-target-readout');
    const targetName = el('strong', '', '');
    const targetDetail = el('span', '', '');
    targetReadout.append(targetName, targetDetail);

    function setTargetReadout(row) {
      if (!row) return;
      targetName.textContent = row.testId;
      const parts = [
        'Flip ' + row.flipRate + ' (' + row.transitions + '/' + row.maxTrans + ')',
        row.retries + ' retries',
        row.burnSec > 0 ? formatSec(row.burnSec) + ' burn' : '0s burn',
        'Cause: ' + row.cause,
        row.status
      ];
      targetDetail.textContent = parts.join(' · ');
    }

    const defaultFocusRow = enriched.find((r) => r.testId === selectedTestId) ||
      enriched.find((r) => r.status === 'UNQUARANTINED' || r.status === 'BROKEN') ||
      enriched[0];
    setTargetReadout(defaultFocusRow);

    function handleSelectRow(row) {
      selectedTestId = selectedTestId === row.testId ? null : row.testId;
      renderResult(lastResult, lastInput);
    }

    // 1. SVG Flake Entropy & Retry Burn Radar Panel
    const radarGrid = el('div', 'radar-grid');

    const polarCard = el('div', 'radar-card');
    const polarHead = el('div', 'card-kicker-row');
    polarHead.append(
      el('span', 'card-kicker', 'Polar Entropy Radar'),
      el('span', 'card-badge', enriched.length + ' spec' + (enriched.length === 1 ? '' : 's') + ' tracked')
    );
    const polarWrap = el('div', 'polar-svg-wrap');
    polarWrap.appendChild(buildPolarRadarSvg(enriched, setTargetReadout, handleSelectRow));
    polarCard.append(polarHead, polarWrap, targetReadout);

    const telemetryCard = el('div', 'telemetry-card');
    const sparkHead = el('div', 'card-kicker-row');
    const avgFlip = Math.round(enriched.reduce((s, r) => s + r.flipNum, 0) / enriched.length);
    sparkHead.append(
      el('span', 'card-kicker', 'Oscillation Entropy Spark Bars'),
      el('span', 'card-badge', 'Mean flip ' + avgFlip + '%')
    );
    const sparkWrap = el('div', 'spark-svg-wrap');
    sparkWrap.appendChild(buildEntropySparkSvg(enriched, setTargetReadout, handleSelectRow));
    telemetryCard.append(
      sparkHead,
      sparkWrap,
      el('div', 'burn-divider'),
      buildRetryBurnSection(enriched, result)
    );

    radarGrid.append(polarCard, telemetryCard);
    panel.appendChild(radarGrid);

    // 2. Interactive Run-Sequence Oscillation Heatmap (P / F / R Tile Strips)
    const heatSec = el('div', 'heatmap-section');
    const heatToolbar = el('div', 'heatmap-toolbar');

    const legend = el('div', 'seq-legend');
    legend.appendChild(el('span', 'card-kicker', 'Run-Sequence Heatmap'));
    ['P', 'F', 'R'].forEach((code) => {
      const pill = el('span', 'legend-pill');
      pill.append(
        el('span', 'legend-tile tile-' + code, code),
        document.createTextNode(TILE_META[code].label)
      );
      legend.appendChild(pill);
    });
    heatToolbar.appendChild(legend);

    if (enriched.length > 1) {
      const actionCount = enriched.filter((r) => r.status !== 'Stable').length;
      const stableCount = enriched.length - actionCount;
      const filterGroup = el('div', 'actions');
      [
        { id: 'all', label: 'All (' + enriched.length + ')' },
        { id: 'unstable', label: 'Alerts (' + actionCount + ')' },
        { id: 'stable', label: 'Stable (' + stableCount + ')' }
      ].forEach((opt) => {
        const btn = el('button', 'chip-btn' + (heatmapFilter === opt.id ? ' active' : ''), opt.label);
        btn.type = 'button';
        btn.addEventListener('click', () => {
          heatmapFilter = opt.id;
          renderResult(lastResult, lastInput);
        });
        filterGroup.appendChild(btn);
      });
      heatToolbar.appendChild(filterGroup);
    }

    const tileInspector = el('div', 'tile-inspector', 'Hover or focus any P / F / R run tile to inspect exact run transitions & retry masking.');
    heatSec.append(heatToolbar, tileInspector);

    const visibleRows = enriched.filter((r) => {
      if (heatmapFilter === 'unstable') return r.status !== 'Stable';
      if (heatmapFilter === 'stable') return r.status === 'Stable';
      return true;
    });

    const list = el('div', 'heatmap-list');
    visibleRows.forEach((row) => {
      const statusSlug = row.status.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const rowEl = el('div', 'heatmap-row state-' + statusSlug + (selectedTestId === row.testId ? ' is-active' : ''));
      rowEl.setAttribute('data-spec-row', row.testId);

      // Column 1: Spec identity
      const specCell = el('div', 'spec-cell');
      const parts = row.testId.split('::');
      specCell.appendChild(el('span', 'spec-file', parts[0]));
      if (parts.length > 1) {
        specCell.appendChild(el('span', 'spec-case', ':: ' + parts.slice(1).join('::')));
      }
      const metaBits = [];
      if (row.suite) metaBits.push(row.suite);
      if (row.env) metaBits.push(row.env);
      metaBits.push(row.transitions + '/' + row.maxTrans + ' flips');
      specCell.appendChild(el('div', 'spec-meta', metaBits.join(' · ')));

      // Column 2: P / F / R Tile Strip
      const seqCell = el('div', 'seq-cell');
      const strip = el('div', 'seq-strip');
      strip.setAttribute('role', 'group');
      strip.setAttribute('aria-label', 'Run sequence ' + row.sequence + ' for ' + row.testId);

      for (let i = 0; i < row.sequence.length; i++) {
        const ch = row.sequence[i];
        const info = TILE_META[ch] || { label: ch, desc: 'Run state ' + ch };
        const prev = i > 0 ? row.sequence[i - 1] : null;
        const isTransition = prev != null && ((prev === 'P') !== (ch === 'P'));

        if (isTransition) {
          const pip = el('span', 'flip-pip');
          pip.title = 'Pass/Fail transition between Run #' + i + ' and Run #' + (i + 1);
          strip.appendChild(pip);
        }

        const tooltipText = 'Run #' + (i + 1) + ': ' + info.label;
        const tile = el('button', 'run-tile tile-' + ch, ch);
        tile.type = 'button';
        tile.title = tooltipText;
        tile.setAttribute('aria-label', row.testId + ' ' + tooltipText);

        const inspectTile = () => {
          const transNote = isTransition ? ' · Pass/Fail transition' : '';
          tileInspector.textContent = row.testId + ' → Run #' + (i + 1) + '/' + row.sequence.length + ': ' + info.label + ' (' + ch + ')' + transNote + (row.failureSnippet && ch !== 'P' ? ' · ' + row.failureSnippet : '');
          setTargetReadout(row);
        };
        tile.addEventListener('mouseenter', inspectTile);
        tile.addEventListener('focus', inspectTile);
        tile.addEventListener('click', (ev) => {
          ev.stopPropagation();
          inspectTile();
        });
        strip.appendChild(tile);
      }

      const failRuns = (row.sequence.match(/F/g) || []).length;
      const retryRuns = (row.sequence.match(/R/g) || []).length;
      const passRuns = (row.sequence.match(/P/g) || []).length;
      seqCell.append(
        strip,
        el('span', 'seq-caption', row.sequence.length + ' runs: ' + passRuns + 'P · ' + failRuns + 'F · ' + retryRuns + 'R')
      );

      // Column 3: Flip rate bar & retries
      const flipCell = el('div', 'flip-cell');
      const flipTop = el('div', 'flip-top');
      flipTop.append(
        el('span', 'flip-pct tone-' + row.tone, row.flipRate),
        el('span', 'retry-count', row.retries + ' retr' + (row.retries === 1 ? 'y' : 'ies'))
      );
      const track = el('div', 'flip-track');
      const fill = el('div', 'flip-fill tone-' + row.tone);
      fill.style.width = (row.flipNum === 0 ? 4 : Math.max(8, Math.min(100, row.flipNum))) + '%';
      track.appendChild(fill);
      const burnLabel = row.burnSec > 0
        ? formatSec(row.burnSec) + ' CI burn'
        : (row.avgDurationMs > 0 ? row.avgDurationMs + 'ms avg · 0s burn' : '0s CI burn');
      flipCell.append(flipTop, track, el('span', 'burn-sub', burnLabel));

      // Column 4: Root-cause signature chip + Quarantine SLA state pill
      const badgesCell = el('div', 'badges-cell');
      const causeSlug = row.cause.toLowerCase().replace(/[^a-z0-9-]+/g, '-');
      const sigChip = el('span', 'sig-chip sig-' + causeSlug, row.cause === 'none' ? 'no-fault-signature' : row.cause);
      if (row.failureSnippet) sigChip.title = row.failureSnippet;

      const statePill = el('span', 'state-pill state-pill-' + statusSlug, row.status);
      badgesCell.append(sigChip, statePill);

      if (row.slaAgeDays != null) {
        const slaTxt = row.slaBreachDays > 0
          ? 'SLA ' + row.slaAgeDays + 'd/' + row.slaMaxDays + 'd (+' + row.slaBreachDays + 'd)'
          : 'SLA ' + row.slaAgeDays + 'd/' + row.slaMaxDays + 'd OK';
        badgesCell.appendChild(el('span', 'sla-pill ' + (row.slaBreachDays > 0 ? 'sla-breach' : 'sla-ok'), slaTxt));
      }

      rowEl.append(specCell, seqCell, flipCell, badgesCell);
      rowEl.addEventListener('mouseenter', () => setTargetReadout(row));
      rowEl.addEventListener('click', () => handleSelectRow(row));
      list.appendChild(rowEl);
    });

    if (!visibleRows.length) {
      list.appendChild(el('p', 'domain-sub', 'No specs match this heatmap filter.'));
    }

    heatSec.appendChild(list);
    panel.appendChild(heatSec);
    return panel;
  }

  /* ── Full Result Renderer ─────────────────────────────── */
  function renderResult(result, input) {
    lastResult = result;
    lastInput = input;
    output.replaceChildren();

    // Header + Gate Beacon + Export / Copy Controls
    const head = el('div', 'result-head');
    const left = el('div', 'result-head-copy');
    const gate = String((result.case && result.case.gate) || 'Ready');
    const gateCls = gate === 'Blocked' ? 'gate-blocked' : (gate === 'Ready' ? 'gate-ready' : 'gate-warn');

    left.appendChild(el('p', 'eyebrow', 'Case ' + result.case.id + ' · Telemetry Verdict'));
    const titleRow = el('div', 'result-title-row');
    titleRow.append(
      el('h2', '', 'Mission-Control Telemetry & Oscillation Stage'),
      el('span', 'gate-pill ' + gateCls, 'Gate: ' + gate)
    );
    left.appendChild(titleRow);
    head.appendChild(left);

    const btnWrap = el('div', 'actions');
    if (result.artifact) {
      const copyBtn = el('button', 'button button-accent', 'Copy Quarantine Plan');
      copyBtn.type = 'button';
      copyBtn.setAttribute('data-copy-artifact', '1');
      copyBtn.addEventListener('click', () => {
        copyTextToClipboard(result.artifact, copyBtn, 'Copy Quarantine Plan');
      });
      btnWrap.appendChild(copyBtn);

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

    const jsonBtn = el('button', 'button button-quiet', 'Export JSON ↓');
    jsonBtn.type = 'button';
    jsonBtn.setAttribute('data-export-json', '1');
    jsonBtn.addEventListener('click', () => {
      downloadBlob(spec.id.toLowerCase() + '-receipt.json', JSON.stringify({
        format: '500-standalone-v3-receipt',
        generatedAt: new Date().toISOString(),
        app: { id: spec.id, name: spec.name, mode: spec.mode, auditedScore: spec.score },
        input: lastInput,
        result: lastResult
      }, null, 2), 'application/json');
      setStatus('Exported signed local JSON receipt.', 'good');
    });
    btnWrap.appendChild(jsonBtn);
    head.appendChild(btnWrap);
    output.appendChild(head);

    // Summary strip
    output.appendChild(el('p', 'summary', result.summary));

    // Metrics Strip (4–6 cards from result.metrics)
    const mGrid = el('div', 'metrics');
    (result.metrics || []).forEach((m) => {
      const toneCls = m.tone ? ' tone-' + m.tone : '';
      const c = el('div', 'metric' + toneCls);
      c.append(
        el('span', 'metric-label', m.label),
        el('strong', 'metric-value' + (m.tone ? ' ' + m.tone : ''), String(m.value))
      );
      mGrid.appendChild(c);
    });
    output.appendChild(mGrid);

    // Bespoke T126 Domain Panel (SVG Radar + Spark Bars + Burn Meter + P/F/R Heatmap)
    output.appendChild(renderDomainPanel(result, input));

    // Findings + Severity Filter Bar
    const findingsSec = el('section', 'findings-section');
    const findingsHead = el('div', 'findings-head');
    findingsHead.appendChild(el('h3', '', 'Diagnostic Findings & Quarantine Gates'));

    const filterBar = el('div', 'sev-filter-bar');
    const allFindings = result.findings || [];
    ['all', 'critical', 'high', 'medium', 'low'].forEach((sev) => {
      const cnt = sev === 'all' ? allFindings.length : allFindings.filter((f) => f.severity === sev).length;
      const b = el('button', 'chip-btn sev-' + sev + (activeSeverity === sev ? ' active' : ''), sev.toUpperCase() + ' (' + cnt + ')');
      b.type = 'button';
      b.addEventListener('click', () => {
        activeSeverity = sev;
        renderResult(lastResult, lastInput);
      });
      filterBar.appendChild(b);
    });
    findingsHead.appendChild(filterBar);
    findingsSec.appendChild(findingsHead);

    const wrap = el('div', 'findings');
    const filtered = activeSeverity === 'all'
      ? allFindings
      : allFindings.filter((f) => f.severity === activeSeverity);

    if (!filtered.length) {
      const empty = el('div', 'finding-empty');
      empty.append(
        el('strong', '', 'Zero findings in this severity filter.'),
        el('p', '', allFindings.length ? 'Switch severity chips above to inspect other findings.' : 'All evaluated test histories passed flake entropy and SLA checks.')
      );
      wrap.appendChild(empty);
    } else {
      filtered.forEach((item) => {
        const isRelated = Boolean(selectedTestId && item.title && item.title.includes(selectedTestId));
        const card = el('article', 'finding finding-' + item.severity + (isRelated ? ' is-related' : ''));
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
    findingsSec.appendChild(wrap);
    output.appendChild(findingsSec);

    // Markdown Quarantine Plan Artifact Panel
    if (result.artifact) {
      const artSec = el('section', 'artifact');
      const artHead = el('div', 'artifact-head');
      const artTitle = el('div', 'artifact-title-wrap');
      const qCount = (result.artifact.match(/\[QUARANTINE\]/g) || []).length;
      const rCount = (result.artifact.match(/\[REPAIR\]/g) || []).length;
      artTitle.append(
        el('p', 'eyebrow', 'Markdown Quarantine Plan'),
        el('span', 'artifact-pill', qCount + ' QUARANTINE · ' + rCount + ' REPAIR')
      );

      const inlineCopyBtn = el('button', 'button button-accent', 'Copy Quarantine Plan');
      inlineCopyBtn.type = 'button';
      inlineCopyBtn.addEventListener('click', () => {
        copyTextToClipboard(result.artifact, inlineCopyBtn, 'Copy Quarantine Plan');
      });

      artHead.append(artTitle, inlineCopyBtn);
      artSec.append(artHead, el('pre', '', result.artifact));
      output.appendChild(artSec);
    }

    setStatus(
      allFindings.length + ' finding(s) · ' + (result.domainRows || []).length + ' spec(s) plotted · Case gate: ' + gate,
      gate === 'Ready' ? 'good' : (gate === 'Blocked' ? 'bad' : 'neutral')
    );
  }

  function execute() {
    try {
      const input = collectInput();
      const result = Tool.run(input);
      activeSeverity = 'all';
      selectedTestId = null;
      heatmapFilter = 'all';
      renderResult(result, input);
    } catch (err) {
      lastResult = null;
      output.replaceChildren();
      const box = el('div', 'error-box');
      box.append(
        el('strong', '', 'Input validation blocked execution'),
        el('p', '', (err && err.message) || 'Invalid input.')
      );
      output.appendChild(box);
      setStatus('Validation error: ' + ((err && err.message) || 'check input'), 'bad');
    }
  }

  sampleBtn.addEventListener('click', () => {
    activePresetId = (spec.presets && spec.presets[0] && spec.presets[0].id) || null;
    updatePresetChipStates();
    applyInputData(spec.sample);
    setStatus('Seeded CI retry storm sample restored.', 'neutral');
    execute();
  });

  clearBtn.addEventListener('click', () => {
    activePresetId = null;
    selectedTestId = null;
    heatmapFilter = 'all';
    lastResult = null;
    updatePresetChipStates();
    fields.querySelectorAll('[data-key]').forEach((c) => {
      if (c.type === 'checkbox') c.checked = false;
      else c.value = '';
    });
    const area = fields.querySelector('[data-key="input"]');
    const meta = fields.querySelector('.field-meta');
    updateFieldMeta(area, meta);
    renderEmptyResult('Input Cleared', 'Paste a JSON CI register, drop a JUnit XML report, or choose a scenario preset.');
    setStatus('Cleared input fields.', 'neutral');
  });

  runBtn.addEventListener('click', execute);

  fields.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      execute();
    }
  });

  // Boot: render presets, load seeded sample, and auto-run telemetry radar immediately
  renderPresets();
  applyInputData(spec.sample);
  execute();
})();
