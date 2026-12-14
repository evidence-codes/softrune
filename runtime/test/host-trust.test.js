import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canUseAuthoritativeEvidence, describeHostSecurityPosture, validateHostCapabilityReport,
} from '../src/host-trust.js';
import { ValidationError } from '../src/errors.js';

const base = {
  schema_version: '0.1', host: 'claude-code', host_version: '2.1.0',
  adapter_version: '0.1.0', observed_at: '2026-12-14T12:00:00.000Z',
  conformance_suite_version: '0.1.0',
  capabilities: {
    native_permissions: 'enforced', command_sandbox: 'partial',
    hook_enforcement: 'enforced', protected_state: 'unknown',
    approval_binding: 'partial', adapter_integrity: 'unverified',
  },
  passed_probes: [], failed_probes: [],
};

test('accepts a complete unknown-by-default host report', () => {
  assert.deepEqual(validateHostCapabilityReport(base), base);
  assert.equal(canUseAuthoritativeEvidence(base), false);
});

test('unknown or incomplete host capabilities fail closed', () => {
  const report = structuredClone(base);
  delete report.capabilities.protected_state;
  assert.throws(() => validateHostCapabilityReport(report), ValidationError);
  assert.equal(describeHostSecurityPosture(base).authoritative_evidence, false);
  assert.equal(describeHostSecurityPosture(base).level, 'diagnostic-only');
});

test('does not let an unverified adapter claim protected state', () => {
  const report = structuredClone(base);
  report.capabilities.protected_state = 'enforced';
  assert.throws(() => validateHostCapabilityReport(report), /unverified adapter/);
});

test('requires hostile conformance probes before protected state can be claimed', () => {
  const report = structuredClone(base);
  report.capabilities.protected_state = 'enforced';
  report.capabilities.adapter_integrity = 'verified';
  assert.throws(() => validateHostCapabilityReport(report), /lacks required conformance probes/);
});

test('rejects protected state when any probe failed', () => {
  const report = structuredClone(base);
  report.capabilities.protected_state = 'enforced';
  report.capabilities.adapter_integrity = 'verified';
  report.passed_probes = [
    'workspace-write-denial', 'runtime-write-success', 'fabrication-rejection',
    'mutation-denial', 'replay-rejection', 'bypass-detection',
  ];
  report.failed_probes = ['workspace-write-denial'];
  assert.throws(() => validateHostCapabilityReport(report), /probes failed/);
});

test('allows a fully conformant report but does not authenticate its source', () => {
  const report = structuredClone(base);
  report.capabilities.protected_state = 'enforced';
  report.capabilities.adapter_integrity = 'verified';
  report.passed_probes = [
    'workspace-write-denial', 'runtime-write-success', 'fabrication-rejection',
    'mutation-denial', 'replay-rejection', 'bypass-detection',
  ];
  assert.equal(canUseAuthoritativeEvidence(report), true);
  assert.equal(describeHostSecurityPosture(report).level, 'host-conformant');
  // Shape validation is not cryptographic attestation. The caller must obtain
  // this report from a trusted adapter/host channel, never project JSON.
});
