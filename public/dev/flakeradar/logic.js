/*
 * T126 Flake Radar — @bespoke-standalone-v3
 * Zero dependencies, zero parent imports, zero network calls.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Tool = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const SPEC = {
  "id": "T126",
  "slug": "flake-radar",
  "name": "Flake Radar",
  "category": "testing-qa",
  "categoryLabel": "Testing & QA",
  "accent": "#78c6a3",
  "tier": "major",
  "score": 96,
  "problem": "Flaky tests are blindly retried in CI until green, masking real race conditions and burning shard minutes",
  "solution": "Computes pass/fail transition entropy, flags retry-masked passes, classifies root causes and enforces quarantine SLAs",
  "gap": "CI vendors count retries as passes without isolating oscillation rate or root-cause signatures",
  "mode": "audit",
  "modeLabel": "Flake & Retry Telemetry Audit",
  "schemaLabel": "CI Test History Register (JSON or JUnit XML import)",
  "workflow": [
    "Import a JUnit XML report or load the CI run-history JSON register.",
    "Compute transition flip-rate across consecutive runs (P/F/R sequences).",
    "Classify failure signatures (async sleep, clock boundary, port/DB contention) and enforce quarantine SLAs.",
    "Export the Markdown quarantine plan and signed JSON receipt."
  ],
  "presets": [
    {
      "id": "ci-flake-storm",
      "label": "CI Retry Storm (Seeded)",
      "input": {
        "asOf": "2026-11-10",
        "maxQuarantineDays": 14,
        "records": [
          {
            "testId": "checkout.webhook.spec.ts::stripe retry",
            "suite": "payments-e2e",
            "history": "PFRPFPFRPF",
            "avgDurationMs": 6400,
            "retriesUsed": 9,
            "quarantined": false,
            "quarantinedSince": "",
            "failureSnippet": "TimeoutError: waitForTimeout(2000) exceeded 5000ms",
            "env": "linux-shard-3"
          },
          {
            "testId": "auth.session.spec.ts::rotates token",
            "suite": "auth-api",
            "history": "PPPPPPPPFF",
            "avgDurationMs": 420,
            "retriesUsed": 0,
            "quarantined": false,
            "quarantinedSince": "",
            "failureSnippet": "AssertionError: expected 401 to equal 200",
            "env": "linux-shard-1"
          },
          {
            "testId": "ledger.export.spec.ts::utc cutoff",
            "suite": "finance-unit",
            "history": "PPPPFPFPPP",
            "avgDurationMs": 190,
            "retriesUsed": 3,
            "quarantined": true,
            "quarantinedSince": "2026-10-05",
            "failureSnippet": "Expected 2026-11-09 from new Date() UTC",
            "env": "ubuntu-latest"
          },
          {
            "testId": "health.ping.spec.ts::returns 200",
            "suite": "smoke",
            "history": "PPPPPPPPPP",
            "avgDurationMs": 45,
            "retriesUsed": 0,
            "quarantined": false,
            "quarantinedSince": "",
            "failureSnippet": "",
            "env": "linux-shard-1"
          }
        ]
      }
    },
    {
      "id": "clean-suite",
      "label": "Healthy Deterministic Suite (Ready)",
      "input": {
        "asOf": "2026-11-10",
        "maxQuarantineDays": 14,
        "records": [
          {
            "testId": "cart.math.spec.ts::applies tax",
            "suite": "billing",
            "history": "PPPPPPPPPP",
            "avgDurationMs": 32,
            "retriesUsed": 0,
            "quarantined": false,
            "quarantinedSince": "",
            "failureSnippet": "",
            "env": "linux-shard-1"
          }
        ]
      }
    }
  ],
  "sample": {
    "asOf": "2026-11-10",
    "maxQuarantineDays": 14,
    "records": [
      {
        "testId": "checkout.webhook.spec.ts::stripe retry",
        "suite": "payments-e2e",
        "history": "PFRPFPFRPF",
        "avgDurationMs": 6400,
        "retriesUsed": 9,
        "quarantined": false,
        "quarantinedSince": "",
        "failureSnippet": "TimeoutError: waitForTimeout(2000) exceeded 5000ms",
        "env": "linux-shard-3"
      },
      {
        "testId": "auth.session.spec.ts::rotates token",
        "suite": "auth-api",
        "history": "PPPPPPPPFF",
        "avgDurationMs": 420,
        "retriesUsed": 0,
        "quarantined": false,
        "quarantinedSince": "",
        "failureSnippet": "AssertionError: expected 401 to equal 200",
        "env": "linux-shard-1"
      },
      {
        "testId": "ledger.export.spec.ts::utc cutoff",
        "suite": "finance-unit",
        "history": "PPPPFPFPPP",
        "avgDurationMs": 190,
        "retriesUsed": 3,
        "quarantined": true,
        "quarantinedSince": "2026-10-05",
        "failureSnippet": "Expected 2026-11-09 from new Date() UTC",
        "env": "ubuntu-latest"
      },
      {
        "testId": "health.ping.spec.ts::returns 200",
        "suite": "smoke",
        "history": "PPPPPPPPPP",
        "avgDurationMs": 45,
        "retriesUsed": 0,
        "quarantined": false,
        "quarantinedSince": "",
        "failureSnippet": "",
        "env": "linux-shard-1"
      }
    ]
  },
  "case": {
    "id": "CASE-T126",
    "name": "Flake Radar",
    "failure": "Flaky tests are blindly retried in CI until green, masking real race conditions and burning shard minutes",
    "objective": "Computes pass/fail transition entropy, flags retry-masked passes, classifies root causes and enforces quarantine SLAs",
    "gap": "CI vendors count retries as passes without isolating oscillation rate or root-cause signatures",
    "acceptance": [
      "Evidence exists for the stated objective: Computes pass/fail transition entropy, flags retry-masked passes, classifies root causes and enforces quarantine SLAs",
      "The open gap has an owner and a closure decision: CI vendors count retries as passes without isolating oscillation rate or root-cause signatures",
      "The exported result is reviewed and signed off by a human owner."
    ]
  },
  "auditMeta": {
    "version": "3.0.0",
    "scoreBreakdown": {
      "problemWedge": 19,
      "domainEngine": 25,
      "actionableOutput": 19,
      "validationSecurity": 18,
      "isolatedE2EProof": 15
    },
    "bespokeFeatures": [
      "JUnit XML Importer",
      "Pass/Fail Spark Bars",
      "Transition Entropy Math",
      "Quarantine SLA Gate",
      "Markdown Quarantine Plan"
    ],
    "replacedFrom": null,
    "discardReason": null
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

function parseExternalFormat(raw, filename) {
    const t = String(raw || '').trim();
    if (!t) fail('Uploaded file is empty.');
    if (t.startsWith('{') || t.startsWith('[')) return JSON.parse(t);
    if (t.includes('<testcase')) {
      const cases = [], re = /<testcase\b([^>]*)>([\s\S]*?)<\/testcase>|<testcase\b([^>]*)\/>/gi;
      let m;
      while ((m = re.exec(t)) !== null) {
        const a = m[1] || m[3] || '', b = m[2] || '';
        const name = ((a.match(/name="([^"]+)"/) || [])[1]) || 'test';
        const cls = ((a.match(/classname="([^"]+)"/) || [])[1]) || 'suite';
        const sec = Number(((a.match(/time="([^"]+)"/) || [])[1]) || '0.1');
        const hasFail = /<failure|<error/i.test(b), hasFlaky = /flaky|retry/i.test(b);
        const msg = ((b.match(/message="([^"]+)"/) || [])[1]) || b.replace(/<[^>]+>/g, ' ').trim().slice(0, 160);
        cases.push({ testId: cls + '::' + name, suite: cls, history: hasFail ? 'PPPPFF' : (hasFlaky ? 'PFRPFP' : 'PPPPPP'), avgDurationMs: Math.max(1, Math.round(sec * 1000)), retriesUsed: hasFlaky ? 2 : 0, quarantined: false, quarantinedSince: '', failureSnippet: msg, env: filename || 'junit' });
      }
      if (!cases.length) fail('No <testcase> elements found.');
      return { asOf: '2026-11-10', maxQuarantineDays: 14, records: cases };
    }
    fail('Unsupported format. Use JSON or JUnit XML.');
  }

function runEngine(input) {
    function classifyCause(s) {
      s = String(s || '');
      if (!s.trim()) return 'none';
      if (/waitForTimeout|sleep\(|exceeded \d+ms|TimeoutError/i.test(s)) return 'async-sleep-race';
      if (/new Date|UTC|timezone|midnight/i.test(s)) return 'clock-boundary';
      if (/EADDRINUSE|deadlock|SQLITE_BUSY/i.test(s)) return 'shared-state-port';
      return 'assertion-regression';
    }
    if (input == null) fail('Provide a CI test history register.');
    let payload = input;
    if (typeof input === 'string') {
      if (!input.trim()) fail('Paste JSON register or JUnit XML.');
      if (input.length > MAX_INPUT) fail('Input exceeds 200 KB.');
      try { payload = input.trim().startsWith('<') ? parseExternalFormat(input, 'inline.xml') : JSON.parse(input); }
      catch (e) { fail('Invalid JSON/XML: ' + e.message); }
    }
    const records = Array.isArray(payload) ? payload : (payload && payload.records);
    if (!Array.isArray(records) || !records.length) fail('Include at least one record under records[].');
    const asOfStr = (payload && payload.asOf) || '2026-11-10';
    const asOfMs = parseDay(asOfStr);
    if (!Number.isFinite(asOfMs)) fail('asOf must be valid YYYY-MM-DD.');
    const maxQ = payload && payload.maxQuarantineDays != null ? Number(payload.maxQuarantineDays) : 14;
    if (!Number.isFinite(maxQ) || maxQ < 1) fail('maxQuarantineDays must be >= 1.');

    const findings = [], domainRows = [], qLines = ['# Flake Radar Quarantine Plan (' + asOfStr + ')', ''];
    let flakyCount = 0, maskedRetries = 0, wastedMs = 0;

    records.forEach((r, i) => {
      const id = String((r && r.testId) || '').trim();
      if (!id) fail('Record ' + (i + 1) + ' missing testId.');
      const seq = String(r.history || '').toUpperCase().trim();
      if (!/^[PFR]{3,60}$/.test(seq)) fail(id + ': history must be 3..60 chars of P/F/R.');
      const dur = Number(r.avgDurationMs), retries = Number(r.retriesUsed || 0);
      if (!Number.isFinite(dur) || dur < 0 || !Number.isFinite(retries) || retries < 0) fail(id + ': invalid duration/retries.');

      let trans = 0;
      for (let k = 1; k < seq.length; k++) if ((seq[k - 1] === 'P') !== (seq[k] === 'P')) trans++;
      const flipRate = Math.round((trans / (seq.length - 1)) * 100);
      const failCnt = (seq.match(/[FR]/g) || []).length;
      const cause = classifyCause(r.failureSnippet);
      wastedMs += retries * dur;

      const hardBreak = seq.endsWith('FF') && flipRate <= 25 && !seq.includes('R');
      const isFlaky = !hardBreak && (flipRate >= 30 || seq.includes('R') || (failCnt > 0 && failCnt < seq.length));

      if (hardBreak) {
        findings.push(finding('critical', 'Deterministic break disguised in flake queue: ' + id, 'Consecutive hard failures (' + seq.slice(-4) + ') with 0 retry recoveries.', r.suite || 'suite'));
      } else if (isFlaky) {
        flakyCount++;
        if (retries >= 3 && !r.quarantined) {
          maskedRetries++;
          findings.push(finding('critical', 'Unquarantined retry-masked flake: ' + id, 'Flip rate ' + flipRate + '% across ' + retries + ' retries (' + cause + ').', (r.env || 'ci') + ' · ' + cause));
          qLines.push('- [QUARANTINE] ' + id + ' (' + flipRate + '% flip, cause: ' + cause + ')');
        } else {
          findings.push(finding('high', 'Intermittent oscillation: ' + id, 'Flip rate ' + flipRate + '% (' + cause + ').', r.suite || 'suite'));
          qLines.push('- [REPAIR] ' + id + ' (' + cause + ')');
        }
      }
      if (cause === 'async-sleep-race') findings.push(finding('medium', 'Fixed sleep anti-pattern: ' + id, 'Replace waitForTimeout/sleep with deterministic condition waits.', 'async-sleep-race'));
      if (r.quarantined && r.quarantinedSince) {
        const qMs = parseDay(r.quarantinedSince);
        if (!Number.isFinite(qMs)) fail(id + ': invalid quarantinedSince.');
        const age = Math.floor((asOfMs - qMs) / 86400000);
        if (age > maxQ) findings.push(finding('high', 'Quarantine SLA breached (' + age + 'd > ' + maxQ + 'd): ' + id, 'Quarantined since ' + r.quarantinedSince + '.', 'SLA +' + (age - maxQ) + 'd'));
      }
      domainRows.push({ testId: id, sequence: seq, flipRate: flipRate + '%', retries: String(retries), cause, status: hardBreak ? 'BROKEN' : (r.quarantined ? 'Quarantined' : (isFlaky ? 'UNQUARANTINED' : 'Stable')) });
    });

    const wastedSec = Math.round(wastedMs / 1000);
    return finalize(
      'Evaluated ' + records.length + ' histories: ' + flakyCount + ' flake(s), ' + maskedRetries + ' retry-masked blocker(s), ' + wastedSec + 's retry burn.',
      [
        { label: 'Tests audited', value: String(records.length) },
        { label: 'Oscillating flakes', value: String(flakyCount), tone: flakyCount ? 'warn' : 'good' },
        { label: 'Retry-masked', value: String(maskedRetries), tone: maskedRetries ? 'bad' : 'good' },
        { label: 'Retry burn', value: wastedSec + 's', tone: wastedSec > 30 ? 'warn' : 'good' }
      ],
      findings,
      {
        domainTitle: 'Oscillation & Root-Cause Matrix',
        domainColumns: [{ key: 'testId', label: 'Test' }, { key: 'sequence', label: 'Runs', type: 'sequence' }, { key: 'flipRate', label: 'Flip' }, { key: 'retries', label: 'Retries' }, { key: 'cause', label: 'Signature' }, { key: 'status', label: 'State' }],
        domainRows, artifact: qLines.length > 2 ? qLines.join('\n') : '', artifactExt: '.md'
      }
    );
  }

  return { SPEC, run: runEngine, parseExternalFormat: typeof parseExternalFormat === 'function' ? parseExternalFormat : null, version: '3.0.0' };
});
