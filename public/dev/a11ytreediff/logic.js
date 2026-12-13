/*
 * T134 A11y Tree Diff — @bespoke-standalone-v3
 * Zero dependencies, zero parent imports, zero network calls.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Tool = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const SPEC = {
  "id": "T134",
  "slug": "a11y-tree-diff",
  "name": "A11y Tree Diff",
  "category": "testing-qa",
  "categoryLabel": "Testing & QA",
  "accent": "#78c6a3",
  "tier": "major",
  "score": 97,
  "problem": "Icon-only refactors and div-button rewrites look identical in pixel screenshots while completely blinding screen readers and keyboard users",
  "solution": "Diffs WAI-ARIA control trees between builds to catch stripped accessible names, button->generic role demotions, lost aria-expanded states, and tabIndex=-1 keyboard lockouts",
  "gap": "Pixel visual-regression tools cannot see ARIA roles, accessible names, or tab stops",
  "mode": "compare",
  "modeLabel": "WAI-ARIA Semantic Accessibility Tree Differ",
  "schemaLabel": "Baseline ARIA Tree vs Candidate ARIA Tree (id|role|name|states|tabIndex)",
  "workflow": [
    "Export or paste Baseline and Candidate accessibility nodes (nodeId|role|name|states|tabIndex).",
    "Match interactive controls across builds by stable nodeId.",
    "Block stripped accessible names, semantic role demotions (button -> generic), and keyboard tabIndex removals.",
    "Export the WCAG 4.1.2 / 2.1.1 semantic diff receipt."
  ],
  "compareLabels": [
    "Baseline Accessibility Tree (id|role|name|states|tabIndex)",
    "Candidate Accessibility Tree (id|role|name|states|tabIndex)"
  ],
  "presets": [
    {
      "id": "icon-refactor-break",
      "label": "Icon Refactor Strips Label & TabStop (Seeded)",
      "input": {
        "before": "pay-cta|button|Complete $49 Payment|enabled|0\nfaq-toggle|button|Billing FAQ|expanded=false|0\nclose-modal|button|Close dialog|enabled|0",
        "after": "pay-cta|generic||enabled|-1\nfaq-toggle|button|Billing FAQ||0\nclose-modal|button||enabled|0"
      }
    },
    {
      "id": "preserved-a11y",
      "label": "Preserved Semantic Tree (Ready)",
      "input": {
        "before": "pay-cta|button|Complete $49 Payment|enabled|0\nfaq-toggle|button|Billing FAQ|expanded=false|0",
        "after": "pay-cta|button|Complete $49 Payment|enabled|0\nfaq-toggle|button|Billing FAQ|expanded=true|0"
      }
    }
  ],
  "sample": {
    "before": "pay-cta|button|Complete $49 Payment|enabled|0\nfaq-toggle|button|Billing FAQ|expanded=false|0\nclose-modal|button|Close dialog|enabled|0",
    "after": "pay-cta|generic||enabled|-1\nfaq-toggle|button|Billing FAQ||0\nclose-modal|button||enabled|0"
  },
  "case": {
    "id": "CASE-T134",
    "name": "A11y Tree Diff",
    "failure": "Icon-only refactors and div-button rewrites look identical in pixel screenshots while completely blinding screen readers and keyboard users",
    "objective": "Diffs WAI-ARIA control trees between builds to catch stripped accessible names, button->generic role demotions, lost aria-expanded states, and tabIndex=-1 keyboard lockouts",
    "gap": "Pixel visual-regression tools cannot see ARIA roles, accessible names, or tab stops",
    "acceptance": [
      "Evidence exists for the stated objective: Diffs WAI-ARIA control trees between builds to catch stripped accessible names, button->generic role demotions, lost aria-expanded states, and tabIndex=-1 keyboard lockouts",
      "The open gap has an owner and a closure decision: Pixel visual-regression tools cannot see ARIA roles, accessible names, or tab stops",
      "The exported result is reviewed and signed off by a human owner."
    ]
  },
  "auditMeta": {
    "version": "3.0.0",
    "scoreBreakdown": {
      "problemWedge": 20,
      "domainEngine": 25,
      "actionableOutput": 20,
      "validationSecurity": 17,
      "isolatedE2EProof": 15
    },
    "bespokeFeatures": [
      "Interactive Name-Loss Blocker",
      "Role Demotion Detector",
      "TabIndex Keyboard Lockout Guard",
      "ARIA State Regression Table"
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
    function parseTree(raw, label) {
      if (typeof raw !== 'string' || !raw.trim()) fail(label + ' tree is required.');
      if (raw.length > MAX_INPUT) fail(label + ' exceeds 200 KB.');
      const map = new Map();
      raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean).forEach((line, idx) => {
        const parts = line.split('|').map(p => p.trim());
        if (parts.length < 2) fail(label + ' line ' + (idx + 1) + ' must be id|role|name|states|tabIndex.');
        map.set(parts[0], { id: parts[0], role: (parts[1] || 'generic').toLowerCase(), name: parts[2] || '', states: parts[3] || '', tab: Number(parts[4] == null || parts[4] === '' ? 0 : parts[4]) });
      });
      return map;
    }
    if (!input || typeof input !== 'object') fail('Provide before and after accessibility trees.');
    const base = parseTree(input.before, 'Baseline'), cand = parseTree(input.after, 'Candidate');
    const interactiveRoles = new Set(['button', 'link', 'textbox', 'checkbox', 'combobox', 'menuitem', 'switch', 'tab']);
    const findings = [], domainRows = [];
    let nameDrops = 0, focusDrops = 0, roleBreaks = 0;

    base.forEach((b, id) => {
      const c = cand.get(id);
      if (!c) {
        if (interactiveRoles.has(b.role)) {
          roleBreaks++;
          findings.push(finding('high', 'Interactive control removed from A11y tree: ' + id, 'Control `' + id + '` (' + b.role + ' "' + b.name + '") disappeared or gained aria-hidden=true.', id));
        }
        domainRows.push({ id, before: b.role + ' "' + b.name + '"', after: 'REMOVED', impact: 'Control Missing' });
        return;
      }
      const impacts = [];
      if (interactiveRoles.has(b.role) && !interactiveRoles.has(c.role)) {
        roleBreaks++; impacts.push('Role Demoted -> ' + c.role);
        findings.push(finding('critical', 'Semantic role demoted (' + b.role + ' -> ' + c.role + ') on ' + id, 'Replacing native <' + b.role + '> with non-semantic `' + c.role + '` breaks assistive tech activation (WCAG 4.1.2).', id));
      }
      if (b.name && !c.name) {
        nameDrops++; impacts.push('Accessible Name Stripped');
        findings.push(finding('critical', 'Accessible name stripped on ' + id, 'Previously announced as "' + b.name + '", now unnamed (icon-only control without aria-label).', id));
      }
      if (b.tab >= 0 && c.tab < 0) {
        focusDrops++; impacts.push('Keyboard Focus Removed');
        findings.push(finding('high', 'Keyboard focusability lost (tabIndex ' + b.tab + ' -> ' + c.tab + ') on ' + id, 'Keyboard-only users can no longer reach `' + id + '` (WCAG 2.1.1).', id));
      }
      if (/expanded=/.test(b.states) && !/expanded=/.test(c.states)) {
        impacts.push('Dropped aria-expanded');
        findings.push(finding('medium', 'Disclosure state attribute (aria-expanded) dropped on ' + id, 'Screen readers can no longer announce open/collapsed state.', id));
      }
      domainRows.push({
        id,
        before: b.role + ' "' + b.name + '" [tab=' + b.tab + ']',
        after: c.role + ' "' + c.name + '" [tab=' + c.tab + ']',
        impact: impacts.length ? impacts.join(' + ') : 'Preserved'
      });
    });

    return finalize(
      'Diffed ' + base.size + ' A11y control node(s): ' + nameDrops + ' stripped label(s), ' + roleBreaks + ' role demotion(s), ' + focusDrops + ' keyboard lockout(s).',
      [
        { label: 'Controls diffed', value: String(base.size) },
        { label: 'Stripped labels', value: String(nameDrops), tone: nameDrops ? 'bad' : 'good' },
        { label: 'Role demotions', value: String(roleBreaks), tone: roleBreaks ? 'bad' : 'good' },
        { label: 'Focus lockouts', value: String(focusDrops), tone: focusDrops ? 'warn' : 'good' }
      ],
      findings,
      {
        domainTitle: 'WAI-ARIA Node-by-Node Semantic Diff',
        domainColumns: [{ key: 'id', label: 'Control ID' }, { key: 'before', label: 'Baseline Node' }, { key: 'after', label: 'Candidate Node' }, { key: 'impact', label: 'WCAG Impact' }],
        domainRows
      }
    );
  }

  return { SPEC, run: runEngine, parseExternalFormat: typeof parseExternalFormat === 'function' ? parseExternalFormat : null, version: '3.0.0' };
});
