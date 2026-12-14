import { readFile, realpath } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { InvalidTransitionError, ValidationError } from './errors.js';
import { transitionRun } from './workflow.js';

const SAFE_ID = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;

/**
 * Complete a workflow only when every required gate is backed by a persisted
 * runner record matching this run, task, and exact source-state identity.
 *
 * This validates evidence provenance fields, not filesystem tamper resistance:
 * callers must keep .softrune/verification outside agent-writable access if
 * they need a stronger trust boundary.
 */
export async function completeWorkflowRunWithEvidence({
  run, expectedRevision, taskId, evidenceByGate, stateRoot, now = new Date(),
}) {
  if (!run || typeof run !== 'object' || run.status !== 'active') {
    throw new InvalidTransitionError('Only an active workflow run can be completed');
  }
  if (!Number.isSafeInteger(expectedRevision) || run.revision !== expectedRevision) {
    throw new ValidationError('Workflow run revision is stale or invalid');
  }
  if (typeof taskId !== 'string' || !SAFE_ID.test(taskId)) throw new ValidationError('taskId is invalid');
  if (typeof stateRoot !== 'string' || !stateRoot.trim()) throw new ValidationError('stateRoot must be a non-empty path');
  if (!evidenceByGate || typeof evidenceByGate !== 'object' || Array.isArray(evidenceByGate)) {
    throw new ValidationError('evidenceByGate must map required gate IDs to persisted evidence IDs');
  }

  const unfinished = run.stages.filter(stage => stage.required !== false && !['completed', 'skipped'].includes(stage.status));
  if (unfinished.length) throw new InvalidTransitionError(`Cannot complete run; unfinished required stages: ${unfinished.map(stage => stage.stage_id).join(', ')}`);

  const requiredGateIds = [...new Set(run.stages
    .filter(stage => stage.required !== false)
    .flatMap(stage => stage.gate_refs ?? []))];
  const suppliedGateIds = Object.keys(evidenceByGate);
  const missing = requiredGateIds.filter(id => !Object.hasOwn(evidenceByGate, id));
  const unexpected = suppliedGateIds.filter(id => !requiredGateIds.includes(id));
  if (missing.length) throw new InvalidTransitionError(`Missing persisted evidence for required gates: ${missing.join(', ')}`);
  if (unexpected.length) throw new ValidationError(`Evidence supplied for unknown gates: ${unexpected.join(', ')}`);

  const evidenceIds = Object.values(evidenceByGate);
  if (evidenceIds.some(id => typeof id !== 'string' || !SAFE_ID.test(id))) {
    throw new ValidationError('Every evidence ID must be a safe record ID');
  }
  if (new Set(evidenceIds).size !== evidenceIds.length) throw new ValidationError('A verification record cannot satisfy multiple gates');

  const root = await realpath(resolve(stateRoot));
  const requestedDirectory = resolve(root, 'verification');
  const directory = await realpath(requestedDirectory).catch(error => {
    if (error.code === 'ENOENT') throw new InvalidTransitionError('Verification evidence directory does not exist');
    throw error;
  });
  if (directory !== requestedDirectory) throw new ValidationError('Verification evidence directory must not resolve through a symlink');

  for (const gateId of requiredGateIds) {
    const evidenceId = evidenceByGate[gateId];
    const file = join(directory, `${evidenceId}.json`);
    let record;
    try { record = JSON.parse(await readFile(file, 'utf8')); }
    catch (error) {
      if (error.code === 'ENOENT') throw new InvalidTransitionError(`Verification evidence not found for gate ${gateId}`);
      if (error instanceof SyntaxError) throw new ValidationError(`Verification evidence is invalid JSON: ${evidenceId}`);
      throw error;
    }
    validateEvidence(record, { evidenceId, gateId, run, taskId });
  }

  const updated = structuredClone(run);
  updated.status = 'completed';
  updated.revision += 1;
  updated.updated_at = now.toISOString();
  updated.completed_at = updated.updated_at;
  return updated;
}

function validateEvidence(record, { evidenceId, gateId, run, taskId }) {
  if (!record || typeof record !== 'object' || Array.isArray(record)) {
    throw new ValidationError(`Verification evidence is not an object: ${evidenceId}`);
  }
  if (record.schema_version !== '0.1' || record.id !== evidenceId) {
    throw new ValidationError(`Verification evidence identity/schema mismatch: ${evidenceId}`);
  }
  if (record.runner?.name !== 'softrune' || typeof record.runner.version !== 'string') {
    throw new ValidationError(`Evidence was not produced by a recognized Softrune runner: ${evidenceId}`);
  }
  if (record.run_id !== run.id || record.task_id !== taskId) {
    throw new InvalidTransitionError(`Verification evidence belongs to a different run or task: ${evidenceId}`);
  }
  if (record.check_id !== gateId) {
    throw new InvalidTransitionError(`Verification evidence check does not satisfy gate ${gateId}`);
  }
  if (record.status !== 'passed') {
    throw new InvalidTransitionError(`Required gate ${gateId} did not pass (status: ${record.status})`);
  }
  if (!record.source_state || record.source_state.kind !== run.source_state?.kind
      || record.source_state.digest !== run.source_state?.digest
      || (record.source_state.commit ?? null) !== (run.source_state?.commit ?? null)) {
    throw new InvalidTransitionError(`Verification evidence is stale for gate ${gateId}`);
  }
  if (typeof record.check_revision !== 'string' || !record.check_revision.trim()) {
    throw new ValidationError(`Verification evidence lacks a check revision: ${evidenceId}`);
  }
  if (typeof record.command?.digest !== 'string' || !/^[a-f0-9]{64}$/.test(record.command.digest)) {
    throw new ValidationError(`Verification evidence lacks a valid command digest: ${evidenceId}`);
  }
  if (typeof record.created_at !== 'string' || Number.isNaN(Date.parse(record.created_at))) {
    throw new ValidationError(`Verification evidence has an invalid timestamp: ${evidenceId}`);
  }
}
