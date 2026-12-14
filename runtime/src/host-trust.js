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

/**
 * Validate a host capability report. This validates shape only; it does not
 * authenticate the adapter or prove that the host enforces the reported values.
 */
export function validateHostCapabilityReport(report) {
  if (!report || typeof report !== 'object' || Array.isArray(report)) {
    throw new ValidationError('Host capability report must be an object');
  }
  if (report.schema_version !== '0.1') throw new ValidationError('Unsupported host capability schema_version');
  if (!HOSTS.has(report.host)) throw new ValidationError('Unsupported host identifier');
  if (typeof report.host_version !== 'string' || !report.host_version.trim()) throw new ValidationError('host_version is required');
  if (typeof report.adapter_version !== 'string' || !report.adapter_version.trim()) throw new ValidationError('adapter_version is required');
  if (typeof report.observed_at !== 'string' || Number.isNaN(Date.parse(report.observed_at))) throw new ValidationError('observed_at must be a valid timestamp');
  if (!report.capabilities || typeof report.capabilities !== 'object' || Array.isArray(report.capabilities)) {
    throw new ValidationError('capabilities must be an object');
  }
  for (const capability of REQUIRED) {
    if (!HOST_CAPABILITY_STATES[capability].includes(report.capabilities[capability])) {
      throw new ValidationError(`Invalid or missing capability state: ${capability}`);
    }
  }
  if (typeof report.conformance_suite_version !== 'string' || !report.conformance_suite_version.trim()) {
    throw new ValidationError('conformance_suite_version is required');
  }
  if (!Array.isArray(report.passed_probes) || !Array.isArray(report.failed_probes)) {
    throw new ValidationError('passed_probes and failed_probes must be arrays');
  }
  if (report.capabilities.protected_state === 'enforced') {
    if (report.capabilities.adapter_integrity !== 'verified') {
      throw new ValidationError('protected_state cannot be enforced by an unverified adapter');
    }
    if (report.failed_probes.length > 0) {
      throw new ValidationError('protected_state cannot be enforced when conformance probes failed');
    }
    const requiredProbes = ['workspace-write-denial', 'runtime-write-success', 'fabrication-rejection', 'mutation-denial', 'replay-rejection', 'bypass-detection'];
    const missing = requiredProbes.filter(probe => !report.passed_probes.includes(probe));
    if (missing.length) throw new ValidationError(`protected_state lacks required conformance probes: ${missing.join(', ')}`);
  }
  return structuredClone(report);
}

/** A report never upgrades the local filesystem evidence store into a trust boundary. */
export function canUseAuthoritativeEvidence(report) {
  validateHostCapabilityReport(report);
  return report.capabilities.protected_state === 'enforced'
    && report.capabilities.adapter_integrity === 'verified'
    && report.failed_probes.length === 0;
}

/** Human-readable disclosure for the currently observed host security posture. */
export function describeHostSecurityPosture(report) {
  validateHostCapabilityReport(report);
  const capabilities = report.capabilities;
  if (!canUseAuthoritativeEvidence(report)) {
    return {
      authoritative_evidence: false,
      level: 'diagnostic-only',
      message: 'Softrune can run and record checks, but this host adapter has not demonstrated protected runtime storage. Verification records are diagnostic and cannot be represented as tamper-resistant gate evidence.',
    };
  }
  return {
    authoritative_evidence: true,
    level: 'host-conformant',
    message: 'This host adapter passed the required protected-state conformance probes for the reported host version and mode. This does not protect against compromise of the host, operating system, or trusted adapter.',
  };
}
