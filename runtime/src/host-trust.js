import { ValidationError } from './errors.js';

export const HOST_CAPABILITY_STATES = Object.freeze({
  native_permissions: ['enforced', 'partial', 'unavailable', 'unknown'],
  command_sandbox: ['enforced', 'partial', 'unavailable', 'unknown'],
  hook_enforcement: ['enforced', 'fail_open', 'disabled', 'unavailable', 'unknown'],
  protected_state: ['enforced', 'unavailable', 'unknown'],
  approval_binding: ['enforced', 'partial', 'unavailable', 'unknown'],
  adapter_integrity: ['verified', 'unverified', 'unknown'],
});

const HOSTS = new Set(['claude-code', 'cursor', 'codex', 'antigravity']);
const REQUIRED = Object.keys(HOST_CAPABILITY_STATES);

/** Shape validation only. Reports are observations, never cryptographic attestations. */
export function validateHostCapabilityReport(report) {
  if (!report || typeof report !== 'object' || Array.isArray(report)) throw new ValidationError('Host capability report must be an object');
  if (report.schema_version !== '0.1') throw new ValidationError('Unsupported host capability schema_version');
  if (!HOSTS.has(report.host)) throw new ValidationError('Unsupported host identifier');
  for (const [field, label] of [['host_version', 'host_version'], ['adapter_version', 'adapter_version'], ['conformance_suite_version', 'conformance_suite_version']]) {
    if (typeof report[field] !== 'string' || !report[field].trim()) throw new ValidationError(`${label} is required`);
  }
  if (typeof report.observed_at !== 'string' || Number.isNaN(Date.parse(report.observed_at))) throw new ValidationError('observed_at must be a valid timestamp');
  if (!report.capabilities || typeof report.capabilities !== 'object' || Array.isArray(report.capabilities)) throw new ValidationError('capabilities must be an object');
  for (const capability of REQUIRED) {
    if (!HOST_CAPABILITY_STATES[capability].includes(report.capabilities[capability])) throw new ValidationError(`Invalid or missing capability state: ${capability}`);
  }
  if (!Array.isArray(report.passed_probes) || !Array.isArray(report.failed_probes)) throw new ValidationError('passed_probes and failed_probes must be arrays');
  if (report.capabilities.protected_state === 'enforced') {
    if (report.capabilities.adapter_integrity !== 'verified') throw new ValidationError('protected_state cannot be reported by an unverified adapter');
    if (report.failed_probes.length > 0) throw new ValidationError('protected_state cannot be reported when conformance probes failed');
    const requiredProbes = ['workspace-write-denial', 'runtime-write-success', 'fabrication-rejection', 'mutation-denial', 'replay-rejection', 'bypass-detection'];
    const missing = requiredProbes.filter(probe => !report.passed_probes.includes(probe));
    if (missing.length) throw new ValidationError(`protected_state lacks required conformance probes: ${missing.join(', ')}`);
  }
  return structuredClone(report);
}

/**
 * The core cannot authenticate a report supplied as ordinary data. This stays
 * false until a future host bridge provides an unforgeable, live capability.
 */
export function canUseAuthoritativeEvidence() {
  return false;
}

/** Disclose the reported posture without treating it as authenticated proof. */
export function describeHostSecurityPosture(report) {
  validateHostCapabilityReport(report);
  return {
    authoritative_evidence: false,
    level: 'diagnostic-only',
    reported_protected_state: report.capabilities.protected_state,
    message: 'This is a descriptive capability report, not an authenticated host attestation. No current adapter bridge grants authoritative evidence access; verification records remain diagnostic.',
  };
}
