/*
 * T131 Contract Harness — @bespoke-standalone-v3
 * Zero dependencies, zero parent imports, zero network calls.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Tool = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const SPEC = {
  "id": "T131",
  "slug": "contract-harness",
  "name": "Contract Harness",
  "category": "testing-qa",
  "categoryLabel": "Testing & QA",
  "accent": "#78c6a3",
  "tier": "major",
  "score": 96,
  "problem": "Backend response renames, type changes, and enum removals ship green in isolated service repos and crash consumers in production",
  "solution": "Verifies consumer field/type/enum/status expectations directly against provider contracts locally without a hosted Pact broker",
  "gap": "Hosted contract brokers require SaaS credentials, webhooks, and CI token plumbing across repositories",
  "mode": "compare",
  "modeLabel": "Brokerless Consumer-Provider Contract Verifier",
  "schemaLabel": "Consumer Contract JSON vs Provider Schema JSON",
  "workflow": [
    "Paste or import the Consumer contract expectations JSON on the left.",
    "Paste the Provider endpoint schema/payload contract JSON on the right.",
    "Check every consumer-depended status code, response field type, required request key, and enum variant.",
    "Export the breaking-change contract receipt before deploying."
  ],
  "compareLabels": [
    "Consumer Expectations (JSON)",
    "Provider Live Contract / Schema (JSON)"
  ],
  "presets": [
    {
      "id": "breaking-provider",
      "label": "Breaking Field Rename & Enum Drop (Seeded)",
      "input": {
        "before": "{\n  \"endpoint\": \"POST /v1/payouts\",\n  \"expectedStatus\": 201,\n  \"requestSent\": [\n    \"accountId\",\n    \"amountCents\"\n  ],\n  \"responseRequired\": {\n    \"payoutId\": \"string\",\n    \"amountCents\": \"number\",\n    \"state\": \"enum:queued|settled|failed\"\n  }\n}",
        "after": "{\n  \"endpoint\": \"POST /v1/payouts\",\n  \"status\": 200,\n  \"requestRequired\": [\n    \"accountId\",\n    \"amountCents\",\n    \"idempotencyKey\"\n  ],\n  \"responseFields\": {\n    \"id\": \"string\",\n    \"amountCents\": \"string\",\n    \"state\": \"enum:queued|settled\"\n  }\n}"
      }
    },
    {
      "id": "compatible-provider",
      "label": "Backward-Compatible Evolution (Ready)",
      "input": {
        "before": "{\n  \"endpoint\": \"POST /v1/payouts\",\n  \"expectedStatus\": 201,\n  \"requestSent\": [\n    \"accountId\",\n    \"amountCents\"\n  ],\n  \"responseRequired\": {\n    \"payoutId\": \"string\",\n    \"amountCents\": \"number\",\n    \"state\": \"enum:queued|settled\"\n  }\n}",
        "after": "{\n  \"endpoint\": \"POST /v1/payouts\",\n  \"status\": 201,\n  \"requestRequired\": [\n    \"accountId\",\n    \"amountCents\"\n  ],\n  \"responseFields\": {\n    \"payoutId\": \"string\",\n    \"amountCents\": \"number\",\n    \"state\": \"enum:queued|settled|reversed\",\n    \"traceId\": \"string\"\n  }\n}"
      }
    }
  ],
  "sample": {
    "before": "{\n  \"endpoint\": \"POST /v1/payouts\",\n  \"expectedStatus\": 201,\n  \"requestSent\": [\n    \"accountId\",\n    \"amountCents\"\n  ],\n  \"responseRequired\": {\n    \"payoutId\": \"string\",\n    \"amountCents\": \"number\",\n    \"state\": \"enum:queued|settled|failed\"\n  }\n}",
    "after": "{\n  \"endpoint\": \"POST /v1/payouts\",\n  \"status\": 200,\n  \"requestRequired\": [\n    \"accountId\",\n    \"amountCents\",\n    \"idempotencyKey\"\n  ],\n  \"responseFields\": {\n    \"id\": \"string\",\n    \"amountCents\": \"string\",\n    \"state\": \"enum:queued|settled\"\n  }\n}"
  },
  "case": {
    "id": "CASE-T131",
    "name": "Contract Harness",
    "failure": "Backend response renames, type changes, and enum removals ship green in isolated service repos and crash consumers in production",
    "objective": "Verifies consumer field/type/enum/status expectations directly against provider contracts locally without a hosted Pact broker",
    "gap": "Hosted contract brokers require SaaS credentials, webhooks, and CI token plumbing across repositories",
    "acceptance": [
      "Evidence exists for the stated objective: Verifies consumer field/type/enum/status expectations directly against provider contracts locally without a hosted Pact broker",
      "The open gap has an owner and a closure decision: Hosted contract brokers require SaaS credentials, webhooks, and CI token plumbing across repositories",
      "The exported result is reviewed and signed off by a human owner."
    ]
  },
  "auditMeta": {
    "version": "3.0.0",
    "scoreBreakdown": {
      "problemWedge": 20,
      "domainEngine": 25,
      "actionableOutput": 19,
      "validationSecurity": 17,
      "isolatedE2EProof": 15
    },
    "bespokeFeatures": [
      "Brokerless JSON Contract Diff",
      "Dropped Field & Type Drift Guard",
      "Enum Narrowing Check",
      "Compatibility Matrix"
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

function runEngine(input) {
    if (!input || typeof input !== 'object') fail('Provide Consumer and Provider contracts.');
    if (typeof input.before !== 'string' || typeof input.after !== 'string') fail('Both contracts must be JSON strings.');
    if (!input.before.trim() || !input.after.trim()) fail('Both Consumer and Provider JSON inputs are required.');
    if (input.before.length > MAX_INPUT || input.after.length > MAX_INPUT) fail('Contract input exceeds 200 KB.');

    let cons, prov;
    try { cons = JSON.parse(input.before); } catch (e) { fail('Consumer JSON invalid: ' + e.message); }
    try { prov = JSON.parse(input.after); } catch (e) { fail('Provider JSON invalid: ' + e.message); }
    if (!cons || typeof cons !== 'object' || !prov || typeof prov !== 'object') fail('Contracts must be JSON objects.');

    const findings = [], domainRows = [];
    let breaking = 0;
    const ep = String(cons.endpoint || prov.endpoint || 'API Endpoint');

    if (cons.expectedStatus != null && prov.status != null && Number(cons.expectedStatus) !== Number(prov.status)) {
      breaking++;
      findings.push(finding('high', 'HTTP status code drift on ' + ep, 'Consumer expects HTTP ' + cons.expectedStatus + ' but provider returns HTTP ' + prov.status + '.', 'status-drift'));
      domainRows.push({ check: 'HTTP Status', consumer: String(cons.expectedStatus), provider: String(prov.status), verdict: 'DRIFT (High)' });
    }

    const sent = new Set(Array.isArray(cons.requestSent) ? cons.requestSent : []);
    const reqByProv = Array.isArray(prov.requestRequired) ? prov.requestRequired : [];
    reqByProv.forEach((reqKey) => {
      if (!sent.has(reqKey)) {
        breaking++;
        findings.push(finding('critical', 'New mandatory request field breaks consumer: ' + reqKey, 'Provider requires "' + reqKey + '" in request payload, which consumer does not send.', ep));
        domainRows.push({ check: 'Req.' + reqKey, consumer: '(omitted)', provider: 'required', verdict: 'BREAKING' });
      }
    });

    const respReq = cons.responseRequired && typeof cons.responseRequired === 'object' ? cons.responseRequired : {};
    const provFields = prov.responseFields && typeof prov.responseFields === 'object' ? prov.responseFields : {};
    Object.entries(respReq).forEach(([field, cTypeRaw]) => {
      const cType = String(cTypeRaw), pType = provFields[field] != null ? String(provFields[field]) : null;
      if (pType == null) {
        breaking++;
        findings.push(finding('critical', 'Required consumer response field missing: ' + field, 'Consumer reads `' + field + '` (' + cType + '), but provider omitted or renamed it.', ep));
        domainRows.push({ check: 'Res.' + field, consumer: cType, provider: 'MISSING', verdict: 'BREAKING' });
      } else if (cType.startsWith('enum:') && pType.startsWith('enum:')) {
        const cSet = cType.slice(5).split('|').filter(Boolean);
        const pSet = new Set(pType.slice(5).split('|').filter(Boolean));
        const dropped = cSet.filter(v => !pSet.has(v));
        if (dropped.length) {
          breaking++;
          findings.push(finding('high', 'Enum variant(s) removed on ' + field + ': ' + dropped.join(', '), 'Consumer handles `' + dropped.join(', ') + '` which provider removed.', field));
          domainRows.push({ check: 'Res.' + field, consumer: cType, provider: pType, verdict: 'ENUM NARROWED' });
        } else {
          domainRows.push({ check: 'Res.' + field, consumer: cType, provider: pType, verdict: 'Compatible' });
        }
      } else if (cType !== pType) {
        breaking++;
        findings.push(finding('critical', 'Wire type mutation on ' + field + ': ' + cType + ' -> ' + pType, 'Provider changed `' + field + '` from ' + cType + ' to ' + pType + '.', field));
        domainRows.push({ check: 'Res.' + field, consumer: cType, provider: pType, verdict: 'TYPE BREAK' });
      } else {
        domainRows.push({ check: 'Res.' + field, consumer: cType, provider: pType, verdict: 'Compatible' });
      }
    });

    return finalize(
      'Verified contract for ' + ep + ': ' + breaking + ' breaking/drift issue(s) across ' + domainRows.length + ' assertion(s).',
      [
        { label: 'Endpoint', value: ep },
        { label: 'Checks evaluated', value: String(domainRows.length) },
        { label: 'Breaking diffs', value: String(breaking), tone: breaking ? 'bad' : 'good' },
        { label: 'Additive fields', value: String(Math.max(0, Object.keys(provFields).length - Object.keys(respReq).length)), tone: 'good' }
      ],
      findings,
      {
        domainTitle: 'Consumer vs Provider Contract Compatibility Matrix',
        domainColumns: [{ key: 'check', label: 'Contract Path' }, { key: 'consumer', label: 'Consumer Expects' }, { key: 'provider', label: 'Provider Serves' }, { key: 'verdict', label: 'Verdict' }],
        domainRows
      }
    );
  }

  return { SPEC, run: runEngine, parseExternalFormat: typeof parseExternalFormat === 'function' ? parseExternalFormat : null, version: '3.0.0' };
});
