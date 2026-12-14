import { ConflictError, InvalidTransitionError, ValidationError } from './errors.js';

const RUN_TRANSITIONS = Object.freeze({
  proposed: new Set(['active', 'cancelled']),
  active: new Set(['completed', 'blocked', 'cancelled', 'failed']),
  blocked: new Set(['active', 'cancelled']),
  failed: new Set(['active', 'cancelled']),
  completed: new Set(),
  cancelled: new Set(),
});
const STAGE_TRANSITIONS = Object.freeze({
  pending: new Set(['active', 'skipped']),
  active: new Set(['completed', 'blocked', 'failed', 'pending']),
  blocked: new Set(['active', 'cancelled']),
  failed: new Set(['active', 'cancelled']),
  completed: new Set(),
  skipped: new Set(),
  cancelled: new Set(),
});
const TIER_VALUES = new Set(['T0', 'T1', 'T2', 'T3']);
const RISK_FLAGS = new Set([
  'authentication', 'payments', 'personal_data', 'health_data',
  'production_infrastructure', 'production_data', 'destructive_migration',
  'security_incident', 'external_side_effect', 'credentials',
]);

function assertNonEmptyString(value, label) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new ValidationError(`${label} must be a non-empty string`);
  }
}
function assertUnique(values, label) {
  if (new Set(values).size !== values.length) throw new ValidationError(`${label} must not contain duplicates`);
}
function assertTimestamp(value, label) {
  if (typeof value !== 'string' || !value.endsWith('Z') || Number.isNaN(Date.parse(value))) {
    throw new ValidationError(`${label} must be a valid RFC 3339 UTC timestamp`);
  }
}

/** Validate workflow structure, references, and dependency acyclicity. */
export function validateWorkflow(workflow) {
  if (!workflow || typeof workflow !== 'object' || Array.isArray(workflow)) throw new ValidationError('Workflow must be an object');
  if (workflow.schema_version !== '0.1') throw new ValidationError('Unsupported workflow schema_version');
  assertNonEmptyString(workflow.id, 'workflow.id');
  assertNonEmptyString(workflow.version, 'workflow.version');
  assertNonEmptyString(workflow.name, 'workflow.name');
  if (!/^[0-9]+[.][0-9]+[.][0-9]+$/.test(workflow.version)) throw new ValidationError('workflow.version must be semantic versioning (major.minor.patch)');
  if (!workflow.applies_to || !Array.isArray(workflow.applies_to.project_types) || !Array.isArray(workflow.applies_to.change_types)) {
    throw new ValidationError('workflow.applies_to must define project_types and change_types arrays');
  }
  if (!Array.isArray(workflow.stages) || workflow.stages.length === 0) throw new ValidationError('workflow.stages must be a non-empty array');
  const byId = new Map();
  for (const stage of workflow.stages) {
    assertNonEmptyString(stage.id, 'stage.id');
    assertNonEmptyString(stage.name, `stage ${stage.id}.name`);
    if (byId.has(stage.id)) throw new ValidationError(`Duplicate stage id: ${stage.id}`);
    if (typeof stage.required !== 'boolean') throw new ValidationError(`stage ${stage.id}.required must be boolean`);
    if (!Array.isArray(stage.depends_on) || !Array.isArray(stage.steps)) throw new ValidationError(`stage ${stage.id} must define depends_on and steps arrays`);
    if (stage.gate_refs !== undefined && !Array.isArray(stage.gate_refs)) throw new ValidationError(`stage ${stage.id}.gate_refs must be an array`);
    assertUnique(stage.depends_on, `stage ${stage.id}.depends_on`);
    assertUnique(stage.gate_refs ?? [], `stage ${stage.id}.gate_refs`);
    for (const step of stage.steps) {
      assertNonEmptyString(step.id, `stage ${stage.id} step.id`);
      assertNonEmptyString(step.description, `stage ${stage.id} step.description`);
      if (!['skill', 'runtime', 'user_input', 'integration'].includes(step.kind)) {
        throw new ValidationError(`stage ${stage.id} has unsupported step kind: ${step.kind}`);
      }
    }
    byId.set(stage.id, stage);
  }
  for (const stage of workflow.stages) {
    for (const dependency of stage.depends_on) {
      if (!byId.has(dependency)) throw new ValidationError(`stage ${stage.id} depends on unknown stage ${dependency}`);
      if (dependency === stage.id) throw new ValidationError(`stage ${stage.id} cannot depend on itself`);
    }
  }
  const visiting = new Set(), visited = new Set();
  function visit(id) {
    if (visiting.has(id)) throw new ValidationError(`Workflow contains a dependency cycle at stage ${id}`);
    if (visited.has(id)) return;
    visiting.add(id);
    for (const dependency of byId.get(id).depends_on) visit(dependency);
    visiting.delete(id);
    visited.add(id);
  }
  for (const id of byId.keys()) visit(id);
  return workflow;
}

/** Create a schema-v0.1 workflow-run record from a validated definition. */
export function createWorkflowRun({ workflow, id, sourceState, complexityTier, riskFlags = [], now = new Date() }) {
  validateWorkflow(workflow);
  assertNonEmptyString(id, 'run.id');
  if (!sourceState || !['git-commit', 'workspace-digest'].includes(sourceState.kind)) throw new ValidationError('sourceState.kind must be git-commit or workspace-digest');
  assertNonEmptyString(sourceState.digest, 'sourceState.digest');
  if (sourceState.kind === 'git-commit') assertNonEmptyString(sourceState.commit, 'sourceState.commit');
  if (!TIER_VALUES.has(complexityTier)) throw new ValidationError('complexityTier must be T0, T1, T2, or T3');
  if (!Array.isArray(riskFlags) || riskFlags.some(flag => !RISK_FLAGS.has(flag))) throw new ValidationError('riskFlags contains an unsupported risk flag');
  assertUnique(riskFlags, 'riskFlags');
  const timestamp = now.toISOString();
  return {
    schema_version: '0.1', id, workflow_id: workflow.id, workflow_version: workflow.version,
    status: 'proposed', created_at: timestamp, updated_at: timestamp,
    source_state: structuredClone(sourceState), complexity_tier: complexityTier,
    risk_flags: [...riskFlags],
    stages: workflow.stages.map(stage => ({ stage_id: stage.id, status: 'pending', required: stage.required, depends_on: [...stage.depends_on], gate_refs: [...(stage.gate_refs ?? [])], revision: 0 })),
    revision: 0,
  };
}

/** Apply a legal run-level transition without mutating the supplied record. */
export function transitionRun(run, nextStatus, { expectedRevision, now = new Date(), reason } = {}) {
  assertRunRecord(run);
  assertExpectedRevision(run.revision, expectedRevision);
  if (!RUN_TRANSITIONS[run.status]?.has(nextStatus)) throw new InvalidTransitionError(`Cannot transition workflow run from ${run.status} to ${nextStatus}`);
  const updated = structuredClone(run);
  updated.status = nextStatus;
  updated.revision += 1;
  updated.updated_at = now.toISOString();
  if (nextStatus === 'active' && !updated.started_at) updated.started_at = updated.updated_at;
  if (nextStatus === 'completed') updated.completed_at = updated.updated_at;
  if (['blocked', 'failed', 'cancelled'].includes(nextStatus) && reason) updated.terminal_reason = reason;
  return updated;
}

/** Apply a legal stage transition; skipped stages require an auditable reason. */
export function transitionStage(run, stageId, nextStatus, { expectedRunRevision, expectedStageRevision, now = new Date(), reason, conditionRef } = {}) {
  assertRunRecord(run);
  assertExpectedRevision(run.revision, expectedRunRevision);
  if (run.status !== 'active') throw new InvalidTransitionError(`Cannot change stages while workflow run is ${run.status}; run must be active`);
  const index = run.stages.findIndex(stage => stage.stage_id === stageId);
  if (index < 0) throw new ValidationError(`Unknown stage: ${stageId}`);
  const current = run.stages[index];
  assertExpectedRevision(current.revision, expectedStageRevision, 'stage revision');
  if (!STAGE_TRANSITIONS[current.status]?.has(nextStatus)) throw new InvalidTransitionError(`Cannot transition stage ${stageId} from ${current.status} to ${nextStatus}`);
  if (nextStatus === 'active' || nextStatus === 'skipped') {
    const byId = new Map(run.stages.map(stage => [stage.stage_id, stage]));
    const unresolved = (current.depends_on ?? []).filter(dependency => {
      const prerequisite = byId.get(dependency);
      return !prerequisite || !['completed', 'skipped'].includes(prerequisite.status);
    });
    if (unresolved.length) throw new InvalidTransitionError(`Stage ${stageId} has unresolved dependencies: ${unresolved.join(', ')}`);
  }
  if (nextStatus === 'skipped') {
    assertNonEmptyString(reason, 'A skipped stage requires a reason');
    assertNonEmptyString(conditionRef, 'A skipped stage requires conditionRef');
  }
  const updated = structuredClone(run);
  const target = updated.stages[index];
  target.status = nextStatus;
  target.revision += 1;
  if (nextStatus === 'skipped') { target.reason = reason; target.condition_ref = conditionRef; }
  if (nextStatus === 'active' && !target.started_at) target.started_at = now.toISOString();
  if (nextStatus === 'completed') target.completed_at = now.toISOString();
  updated.revision += 1;
  updated.updated_at = now.toISOString();
  return updated;
}

/** Complete a run only after every stage is resolved and every supplied required gate passed. */
export function completeWorkflowRun(run, { expectedRevision, requiredGateResults = [], now = new Date() } = {}) {
  assertRunRecord(run);
  assertExpectedRevision(run.revision, expectedRevision);
  if (run.status !== 'active') throw new InvalidTransitionError('Only an active workflow run can be completed');
  const unfinished = run.stages.filter(stage => stage.required !== false && stage.status !== 'completed' && stage.status !== 'skipped');
  if (unfinished.length) throw new InvalidTransitionError(`Cannot complete run; unfinished required stages: ${unfinished.map(stage => stage.stage_id).join(', ')}`);
  if (!Array.isArray(requiredGateResults)) throw new ValidationError('requiredGateResults must be an array');
  const requiredGateIds = [...new Set(run.stages.filter(stage => stage.required !== false).flatMap(stage => stage.gate_refs ?? []))];
  const resultsById = new Map();
  for (const gate of requiredGateResults) {
    assertNonEmptyString(gate?.gate_id, 'gate result gate_id');
    if (resultsById.has(gate.gate_id)) throw new ValidationError(`Duplicate gate result: ${gate.gate_id}`);
    resultsById.set(gate.gate_id, gate);
  }
  const missing = requiredGateIds.filter(id => !resultsById.has(id));
  if (missing.length) throw new InvalidTransitionError(`Cannot complete run; required gates have no result: ${missing.join(', ')}`);
  const unsatisfied = requiredGateIds.filter(id => resultsById.get(id).status !== 'passed');
  if (unsatisfied.length) throw new InvalidTransitionError(`Cannot complete run; required gates not passed: ${unsatisfied.join(', ')}`);
  return transitionRun(run, 'completed', { expectedRevision, now });
}

function assertRunRecord(run) {
  if (!run || typeof run !== 'object' || Array.isArray(run)) throw new ValidationError('Run must be an object');
  if (run.schema_version !== '0.1') throw new ValidationError('Unsupported run schema_version');
  assertNonEmptyString(run.id, 'run.id');
  if (!RUN_TRANSITIONS[run.status]) throw new ValidationError(`Unknown run status: ${run.status}`);
  if (!Number.isSafeInteger(run.revision) || run.revision < 0) throw new ValidationError('run.revision must be a non-negative safe integer');
  if (!Array.isArray(run.stages)) throw new ValidationError('run.stages must be an array');
  const byId = new Map();
  for (const stage of run.stages) {
    if (!stage || typeof stage !== 'object' || Array.isArray(stage)) throw new ValidationError('Every run stage must be an object');
    assertNonEmptyString(stage.stage_id, 'run stage.stage_id');
    if (byId.has(stage.stage_id)) throw new ValidationError(`Duplicate run stage id: ${stage.stage_id}`);
    if (!STAGE_TRANSITIONS[stage.status]) throw new ValidationError(`Unknown stage status: ${stage.status}`);
    if (!Number.isSafeInteger(stage.revision) || stage.revision < 0) throw new ValidationError(`Stage ${stage.stage_id} revision must be a non-negative safe integer`);
    if (typeof stage.required !== 'boolean') throw new ValidationError(`Stage ${stage.stage_id} required must be boolean`);
    if (!Array.isArray(stage.depends_on) || !Array.isArray(stage.gate_refs ?? [])) throw new ValidationError(`Stage ${stage.stage_id} dependencies and gate_refs must be arrays`);
    assertUnique(stage.depends_on, `Stage ${stage.stage_id} dependencies`);
    assertUnique(stage.gate_refs ?? [], `Stage ${stage.stage_id} gate_refs`);
    byId.set(stage.stage_id, stage);
  }
  for (const stage of run.stages) {
    for (const dependency of stage.depends_on) {
      if (!byId.has(dependency) || dependency === stage.stage_id) throw new ValidationError(`Stage ${stage.stage_id} has an invalid dependency: ${dependency}`);
    }
  }
  const visiting = new Set();
  const visited = new Set();
  function visitStage(id) {
    if (visiting.has(id)) throw new ValidationError(`Persisted run contains a dependency cycle at stage ${id}`);
    if (visited.has(id)) return;
    visiting.add(id);
    for (const dependency of byId.get(id).depends_on) visitStage(dependency);
    visiting.delete(id);
    visited.add(id);
  }
  for (const id of byId.keys()) visitStage(id);
  assertTimestamp(run.created_at, 'run.created_at');
  assertTimestamp(run.updated_at, 'run.updated_at');
}
function assertExpectedRevision(actual, expected, label = 'run revision') {
  if (!Number.isSafeInteger(expected) || expected < 0) throw new ValidationError(`expected ${label} must be a non-negative integer`);
  if (actual !== expected) throw new ConflictError(`Stale ${label}: expected ${expected}, found ${actual}`);
}
