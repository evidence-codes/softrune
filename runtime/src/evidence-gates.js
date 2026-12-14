import { InvalidTransitionError } from './errors.js';

/**
 * Authoritative completion is deliberately disabled until a host adapter
 * supplies a protected evidence-store capability through a trusted bridge.
 *
 * The current JSON evidence directory is agent-writable in ordinary project
 * setups. Matching IDs and digests do not authenticate who wrote a record.
 * This function remains as a stable API seam and fails closed.
 */
export async function completeWorkflowRunWithEvidence() {
  throw new InvalidTransitionError(
    'Authoritative evidence completion is unavailable: no host adapter has established protected runtime storage. Local JSON evidence is diagnostic only.',
  );
}
