/*
 * T146 Webhook & Idempotency Harness — @bespoke-standalone-v3
 * Zero dependencies, zero parent imports, zero network calls.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Tool = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const SPEC = {
  "id": "T146",
  "slug": "webhook-and-idempotency-harness",
  "name": "Webhook & Idempotency Harness",
  "category": "testing-qa",
  "categoryLabel": "Testing & QA",
  "accent": "#78c6a3",
  "tier": "mini",
  "score": 96,
  "problem": "Event handlers double-bill customers on at-least-once retries, accept stale timestamps past 300s, or overwrite newer entity versions with delayed deliveries",
  "solution": "Audits duplicate delivery idempotency locks, signature verification status, 300-second timestamp tolerance windows, and monotonic version ordering",
  "gap": "Local webhook forwarders send single happy-path events without testing duplicate retries, timestamp skew, or out-of-order delivery",
  "mode": "audit",
  "modeLabel": "Webhook Deduplication, Timestamp Window & Ordering Verifier",
  "schemaLabel": "Webhook Delivery & Idempotency Trace Register (JSON)",
  "workflow": [
    "Load webhook delivery traces (eventId, topic, deliveryAttempt, sideEffectExecutions, signatureValid, timestampSkewSec, acceptedHttpStatus, staleVersionApplied).",
    "Block duplicate deliveries that execute more than 1 side effect.",
    "Block unverified deliveries accepted with 2xx status codes.",
    "Flag timestamp skew > 300s accepted by the endpoint and out-of-order events overwriting newer versions."
  ],
  "presets": [
    {
      "id": "retry-skew-faults",
      "label": "Duplicate Retry + Skew + Out-of-Order (Seeded)",
      "input": {
        "maxSkewSec": 300,
        "records": [
          {
            "eventId": "evt_901",
            "topic": "invoice.paid",
            "deliveryAttempt": 3,
            "sideEffectExecutions": 2,
            "signatureValid": true,
            "timestampSkewSec": 18,
            "acceptedHttpStatus": 200,
            "staleVersionApplied": false
          },
          {
            "eventId": "evt_902",
            "topic": "subscription.updated",
            "deliveryAttempt": 1,
            "sideEffectExecutions": 1,
            "signatureValid": true,
            "timestampSkewSec": 940,
            "acceptedHttpStatus": 200,
            "staleVersionApplied": true
          },
          {
            "eventId": "evt_903",
            "topic": "payout.created",
            "deliveryAttempt": 1,
            "sideEffectExecutions": 1,
            "signatureValid": false,
            "timestampSkewSec": 5,
            "acceptedHttpStatus": 202,
            "staleVersionApplied": false
          }
        ]
      }
    },
    {
      "id": "idempotent-clean",
      "label": "Idempotent & Ordered Handler (Ready)",
      "input": {
        "maxSkewSec": 300,
        "records": [
          {
            "eventId": "evt_901",
            "topic": "invoice.paid",
            "deliveryAttempt": 3,
            "sideEffectExecutions": 1,
            "signatureValid": true,
            "timestampSkewSec": 18,
            "acceptedHttpStatus": 200,
            "staleVersionApplied": false
          },
          {
            "eventId": "evt_903",
            "topic": "payout.created",
            "deliveryAttempt": 1,
            "sideEffectExecutions": 0,
            "signatureValid": false,
            "timestampSkewSec": 5,
            "acceptedHttpStatus": 401,
            "staleVersionApplied": false
          }
        ]
      }
    }
  ],
  "sample": {
    "maxSkewSec": 300,
    "records": [
      {
        "eventId": "evt_901",
        "topic": "invoice.paid",
        "deliveryAttempt": 3,
        "sideEffectExecutions": 2,
        "signatureValid": true,
        "timestampSkewSec": 18,
        "acceptedHttpStatus": 200,
        "staleVersionApplied": false
      },
      {
        "eventId": "evt_902",
        "topic": "subscription.updated",
        "deliveryAttempt": 1,
        "sideEffectExecutions": 1,
        "signatureValid": true,
        "timestampSkewSec": 940,
        "acceptedHttpStatus": 200,
        "staleVersionApplied": true
      },
      {
        "eventId": "evt_903",
        "topic": "payout.created",
        "deliveryAttempt": 1,
        "sideEffectExecutions": 1,
        "signatureValid": false,
        "timestampSkewSec": 5,
        "acceptedHttpStatus": 202,
        "staleVersionApplied": false
      }
    ]
  },
  "case": {
    "id": "CASE-T146",
    "name": "Webhook & Idempotency Harness",
    "failure": "Event handlers double-bill customers on at-least-once retries, accept stale timestamps past 300s, or overwrite newer entity versions with delayed deliveries",
    "objective": "Audits duplicate delivery idempotency locks, signature verification status, 300-second timestamp tolerance windows, and monotonic version ordering",
    "gap": "Local webhook forwarders send single happy-path events without testing duplicate retries, timestamp skew, or out-of-order delivery",
    "acceptance": [
      "Evidence exists for the stated objective: Audits duplicate delivery idempotency locks, signature verification status, 300-second timestamp tolerance windows, and monotonic version ordering",
      "The open gap has an owner and a closure decision: Local webhook forwarders send single happy-path events without testing duplicate retries, timestamp skew, or out-of-order delivery",
      "The exported result is reviewed and signed off by a human owner."
    ]
  },
  "auditMeta": {
    "version": "3.0.0",
    "scoreBreakdown": {
      "problemWedge": 20,
      "domainEngine": 24,
      "actionableOutput": 19,
      "validationSecurity": 18,
      "isolatedE2EProof": 15
    },
    "bespokeFeatures": [
      "Duplicate Side-Effect Detector",
      "300s Timestamp Skew Guard",
      "Signature Gate Check",
      "Monotonic Version Ordering Audit"
    ],
    "replacedFrom": "Baseline Manager",
    "discardReason": "Baseline Manager scored 62/100 (<85 gate): lowest concept in Testing & QA; shallow screenshot approval table duplicating T133 Visual Triage."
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
    if (input == null) fail('Provide webhook trace register.');
    let payload = typeof input === 'string' ? (input.trim() ? JSON.parse(input) : fail('Empty JSON.')) : input;
    const records = Array.isArray(payload) ? payload : (payload && payload.records);
    if (!Array.isArray(records) || !records.length) fail('Provide records[].');
    const maxSkew = Number((payload && payload.maxSkewSec) != null ? payload.maxSkewSec : 300);
    if (!Number.isFinite(maxSkew) || maxSkew < 1) fail('maxSkewSec must be >= 1.');
    const findings = [], domainRows = [];
    let dupBugs = 0, sigBugs = 0;
    records.forEach((r, i) => {
      if (!r || typeof r !== 'object' || !String(r.eventId || '').trim()) fail('Record ' + (i + 1) + ' missing eventId.');
      const id = String(r.eventId).trim(), topic = String(r.topic || 'webhook');
      const status = Number(r.acceptedHttpStatus), sideFx = Number(r.sideEffectExecutions), skew = Math.abs(Number(r.timestampSkewSec || 0));
      if (!Number.isFinite(status) || !Number.isFinite(sideFx)) fail('Numeric status and sideEffectExecutions required on ' + id);
      const accepted = status >= 200 && status < 300, tags = [];
      if (sideFx > 1) { dupBugs++; tags.push('DOUBLE FX (' + sideFx + 'x)'); findings.push(finding('critical', 'Non-idempotent duplicate execution on `' + id + '`', 'Attempt ' + r.deliveryAttempt + ' ran ' + sideFx + ' side effects.', id)); }
      if (!r.signatureValid && (accepted || sideFx > 0)) { sigBugs++; tags.push('UNSIGNED 2XX'); findings.push(finding('critical', 'Unverified signature accepted (`HTTP ' + status + '`) on `' + id + '`', 'Reject invalid signatures with HTTP 401.', id)); }
      if (skew > maxSkew && accepted) { sigBugs++; tags.push('STALE SKEW (' + skew + 's)'); findings.push(finding('high', 'Timestamp window exceeded (' + skew + 's > ' + maxSkew + 's) on `' + id + '`', 'Enforce timestamp tolerance check.', id)); }
      if (r.staleVersionApplied) { dupBugs++; tags.push('STALE OVERWRITE'); findings.push(finding('critical', 'Out-of-order event overwrote newer state on `' + id + '`', 'Guard updates with monotonic sequence_version.', id)); }
      domainRows.push({ event: id + ' (' + topic + ')', attempt: '#' + (r.deliveryAttempt || 1) + ' -> ' + sideFx + ' fx', http: 'HTTP ' + status + ' (' + skew + 's)', verdict: tags.join('; ') || 'Idempotent OK' });
    });
    return finalize('Verified ' + records.length + ' webhook trace(s): ' + dupBugs + ' idempotency/ordering fault(s), ' + sigBugs + ' signature/window fault(s).', [
      { label: 'Webhook traces', value: String(records.length) },
      { label: 'Idempotency faults', value: String(dupBugs), tone: dupBugs ? 'bad' : 'good' },
      { label: 'Sig / Window faults', value: String(sigBugs), tone: sigBugs ? 'bad' : 'good' },
      { label: 'Exceptions', value: String(findings.length), tone: findings.length ? 'warn' : 'good' }
    ], findings, {
      domainTitle: 'Webhook Idempotency, Window & Ordering Matrix',
      domainColumns: [{ key: 'event', label: 'Event / Topic' }, { key: 'attempt', label: 'Attempt / Side Effects' }, { key: 'http', label: 'Status & Skew' }, { key: 'verdict', label: 'Safety Verdict' }],
      domainRows
    });
  }

  return { SPEC, run: runEngine, parseExternalFormat: typeof parseExternalFormat === 'function' ? parseExternalFormat : null, version: '3.0.0' };
});
