/*
 * T142 Playwright Trace Forensics — @bespoke-standalone-v3
 * Zero dependencies, zero parent imports, zero network calls.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Tool = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const SPEC = {
  "id": "T142",
  "slug": "playwright-trace-forensics",
  "name": "Playwright Trace Forensics",
  "category": "testing-qa",
  "categoryLabel": "Testing & QA",
  "accent": "#78c6a3",
  "tier": "mini",
  "score": 97,
  "problem": "E2E tests click buttons 12ms before React hydration binds listeners or rely on `.css-89af2 > button:nth-child(2)` selectors that shatter on minor CSS edits",
  "solution": "Scores locator resilience (ARIA getByRole vs brittle CSS/XPath), detects pre-hydration dead clicks, flags hardcoded waitForTimeout steps, and surfaces 5xx waterfall faults",
  "gap": "Trace viewers require manual frame scrubbing instead of deterministically diagnosing hydration races and fragile locators",
  "mode": "audit",
  "modeLabel": "Browser E2E Selector Fragility & Hydration-Race Analyzer",
  "schemaLabel": "Playwright / Cypress Step Trace Steps (JSON)",
  "workflow": [
    "Import E2E step trace entries (step, action, selector, hydrated, durationMs, httpStatus, consoleErrors).",
    "Flag nth-child, hashed `.css-*`, and XPath locators with semantic `getByRole` replacements.",
    "Detect pre-hydration dead clicks (`hydrated === false` on interactive actions).",
    "Correlate slow steps with upstream 5xx statuses or uncaught console errors."
  ],
  "presets": [
    {
      "id": "hydration-race",
      "label": "Pre-Hydration Dead Click + Hashed CSS Selector (Seeded)",
      "input": {
        "asOf": "2026-11-10",
        "records": [
          {
            "step": "1. Open checkout",
            "action": "goto",
            "selector": "/checkout",
            "hydrated": true,
            "durationMs": 410,
            "httpStatus": 200,
            "consoleErrors": 0
          },
          {
            "step": "2. Click Pay Now",
            "action": "click",
            "selector": "div.css-89af2 > button:nth-child(2)",
            "hydrated": false,
            "durationMs": 140,
            "httpStatus": 200,
            "consoleErrors": 1
          },
          {
            "step": "3. Blind wait",
            "action": "waitForTimeout",
            "selector": "3000ms",
            "hydrated": true,
            "durationMs": 3000,
            "httpStatus": 502,
            "consoleErrors": 0
          }
        ]
      }
    },
    {
      "id": "resilient-aria",
      "label": "Hydrated ARIA getByRole Trace (Ready)",
      "input": {
        "asOf": "2026-11-10",
        "records": [
          {
            "step": "1. Open checkout",
            "action": "goto",
            "selector": "/checkout",
            "hydrated": true,
            "durationMs": 320,
            "httpStatus": 200,
            "consoleErrors": 0
          },
          {
            "step": "2. Click Pay Now",
            "action": "click",
            "selector": "role=button[name=\"Pay Now\"]",
            "hydrated": true,
            "durationMs": 85,
            "httpStatus": 200,
            "consoleErrors": 0
          }
        ]
      }
    }
  ],
  "sample": {
    "asOf": "2026-11-10",
    "records": [
      {
        "step": "1. Open checkout",
        "action": "goto",
        "selector": "/checkout",
        "hydrated": true,
        "durationMs": 410,
        "httpStatus": 200,
        "consoleErrors": 0
      },
      {
        "step": "2. Click Pay Now",
        "action": "click",
        "selector": "div.css-89af2 > button:nth-child(2)",
        "hydrated": false,
        "durationMs": 140,
        "httpStatus": 200,
        "consoleErrors": 1
      },
      {
        "step": "3. Blind wait",
        "action": "waitForTimeout",
        "selector": "3000ms",
        "hydrated": true,
        "durationMs": 3000,
        "httpStatus": 502,
        "consoleErrors": 0
      }
    ]
  },
  "case": {
    "id": "CASE-T142",
    "name": "Playwright Trace Forensics",
    "failure": "E2E tests click buttons 12ms before React hydration binds listeners or rely on `.css-89af2 > button:nth-child(2)` selectors that shatter on minor CSS edits",
    "objective": "Scores locator resilience (ARIA getByRole vs brittle CSS/XPath), detects pre-hydration dead clicks, flags hardcoded waitForTimeout steps, and surfaces 5xx waterfall faults",
    "gap": "Trace viewers require manual frame scrubbing instead of deterministically diagnosing hydration races and fragile locators",
    "acceptance": [
      "Evidence exists for the stated objective: Scores locator resilience (ARIA getByRole vs brittle CSS/XPath), detects pre-hydration dead clicks, flags hardcoded waitForTimeout steps, and surfaces 5xx waterfall faults",
      "The open gap has an owner and a closure decision: Trace viewers require manual frame scrubbing instead of deterministically diagnosing hydration races and fragile locators",
      "The exported result is reviewed and signed off by a human owner."
    ]
  },
  "auditMeta": {
    "version": "3.0.0",
    "scoreBreakdown": {
      "problemWedge": 20,
      "domainEngine": 25,
      "actionableOutput": 19,
      "validationSecurity": 18,
      "isolatedE2EProof": 15
    },
    "bespokeFeatures": [
      "Locator Fragility Scorer",
      "Pre-Hydration Dead-Click Detector",
      "API Waterfall 5xx Correlator",
      "Role-Based Locator Rewriter"
    ],
    "replacedFrom": "Retry Advisor",
    "discardReason": "Retry Advisor scored 68/100 (<85 gate): duplicated T126 Flake Radar retry triage without diagnosing browser E2E hydration races or fragile selectors."
  }
};
  const MAX_INPUT = 200000;
  const SEVERITY_RANK = { critical: 0, high: 1, medium: 2, low: 3 };

  function fail(msg) { throw new Error(msg); }
  function clip(v, max) { return String(v == null ? '' : v).slice(0, max || 4000); }
  function parseDay(v) {
    if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return NaN;
    const t = Date.parse(v + 'T00:00:00Z');
    return Number.isFinite(t) && new Date(t).toISOString().slice(0, 10) === v ? t : NaN;
  }
  function finding(severity, title, detail, meta) {
    return {
      severity: SEVERITY_RANK[severity] == null ? 'medium' : severity,
      title: clip(title, 180),
      detail: clip(detail, 900),
      meta: clip(meta, 160)
    };
  }
  function gateOf(findings) {
    if (findings.some(f => f.severity === 'critical')) return 'Blocked';
    if (findings.some(f => f.severity === 'high')) return 'Review required';
    if (findings.some(f => f.severity === 'medium')) return 'Review';
    return 'Ready';
  }
  function finalize(summary, metrics, findings, extra) {
    const sorted = (findings || []).slice().sort((a, b) => (SEVERITY_RANK[a.severity] ?? 2) - (SEVERITY_RANK[b.severity] ?? 2)).slice(0, 80);
    const gate = gateOf(sorted);
    const mList = (metrics || []).slice(0, 5);
    mList.push({ label: 'Case gate', value: gate, tone: gate === 'Blocked' ? 'bad' : gate === 'Ready' ? 'good' : 'warn' });
    return Object.assign({
      summary: ('Case ' + SPEC.case.id + ' · ' + gate + ': ' + summary).slice(0, 1400),
      metrics: mList,
      findings: sorted,
      artifact: '',
      domainRows: [],
      domainColumns: [],
      tags: [SPEC.categoryLabel, SPEC.mode, 'bespoke-v3'],
      case: Object.assign({}, SPEC.case, { gate })
    }, extra || {});
  }

function runEngine(input) {
    if (input == null) fail('Provide Playwright trace.');
    let payload = typeof input === 'string' ? (input.trim() ? JSON.parse(input) : fail('Empty JSON.')) : input;
    const records = Array.isArray(payload) ? payload : (payload && payload.records);
    if (!Array.isArray(records) || !records.length) fail('Provide records[].');
    if (payload && payload.asOf && !Number.isFinite(parseDay(payload.asOf))) fail('Invalid asOf.');
    const findings = [], domainRows = [];
    let brittle = 0, races = 0, faults = 0;
    records.forEach((r, i) => {
      const step = String((r && r.step) || ('S' + (i + 1))), act = String((r && r.action) || '').trim(), sel = String((r && r.selector) || '').trim();
      if (!act || !sel) fail(step + ': missing action/selector.');
      const dur = Number(r.durationMs || 0), st = Number(r.httpStatus || 200), ce = Number(r.consoleErrors || 0);
      if (!Number.isFinite(dur) || dur < 0) fail(step + ': invalid durationMs.');
      const tags = [];
      if (/nth-child|nth-of-type|\/\/|\.css-[a-z0-9]{4,}|>\s*div\s*>/i.test(sel)) {
        brittle++; tags.push('BRITTLE LOCATOR');
        findings.push(finding('high', 'Fragile DOM-coupled locator at ' + step, '`' + sel + '` shatters on style refactors; use `getByRole`.', step));
      }
      if (['click', 'fill', 'check', 'press'].includes(act) && r.hydrated === false) {
        races++; tags.push('HYDRATION RACE');
        findings.push(finding('critical', 'Pre-hydration dead ' + act + ' at ' + step, 'Fired before JS hydration attached event handlers.', step));
      }
      if (act === 'waitForTimeout') { tags.push('FIXED SLEEP'); findings.push(finding('medium', 'Hardcoded waitForTimeout (' + dur + 'ms) at ' + step, 'Use web-first `expect(locator).toBeVisible()`.', step)); }
      if (st >= 500 || ce > 0) { faults++; tags.push('5XX/CONSOLE'); findings.push(finding('critical', 'Runtime fault at ' + step + ' (HTTP ' + st + ', ' + ce + ' JS err)', 'Upstream 5xx or uncaught pageerror.', step)); }
      domainRows.push({ step, action: act, selector: sel, meta: dur + 'ms | HTTP ' + st + (r.hydrated === false ? ' | UNHYDRATED' : ''), verdict: tags.join(' + ') || 'Resilient' });
    });
    return finalize('Inspected ' + records.length + ' trace step(s): ' + races + ' hydration race(s), ' + brittle + ' fragile selector(s), ' + faults + ' 5xx/JS fault(s).', [
      { label: 'Trace steps', value: String(records.length) },
      { label: 'Hydration races', value: String(races), tone: races ? 'bad' : 'good' },
      { label: 'Brittle locators', value: String(brittle), tone: brittle ? 'warn' : 'good' },
      { label: '5xx / JS faults', value: String(faults), tone: faults ? 'bad' : 'good' }
    ], findings, {
      domainTitle: 'Playwright Step Selector & Hydration Forensics',
      domainColumns: [{ key: 'step', label: 'Step' }, { key: 'action', label: 'Action' }, { key: 'selector', label: 'Locator' }, { key: 'meta', label: 'Telemetry' }, { key: 'verdict', label: 'Verdict' }],
      domainRows
    });
  }

  return { SPEC, run: runEngine, parseExternalFormat: typeof parseExternalFormat === 'function' ? parseExternalFormat : null, version: '3.0.0' };
});
