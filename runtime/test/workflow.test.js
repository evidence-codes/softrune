import test from 'node:test';
import assert from 'node:assert/strict';
import { completeWorkflowRun, createWorkflowRun, transitionRun, transitionStage, validateWorkflow } from '../src/workflow.js';
import { ConflictError, InvalidTransitionError, ValidationError } from '../src/errors.js';

const workflow = {
  schema_version: '0.1', id: 'feature-development', version: '0.1.0', name: 'Feature development',
  applies_to: { project_types: ['web-app'], change_types: ['feature'] },
  stages: [
    { id: 'plan', name: 'Plan', required: true, depends_on: [], steps: [] },
    { id: 'implement', name: 'Implement', required: true, depends_on: ['plan'], steps: [] },
    { id: 'verify', name: 'Verify', required: true, depends_on: ['implement'], gate_refs: ['tests'], steps: [] },
  ],
};
function makeRun() {
  return createWorkflowRun({
    workflow, id: 'run-00000001', sourceState: { kind: 'workspace-digest', digest: 'sha256:abc' },
    complexityTier: 'T1', now: new Date('2026-12-14T09:00:00.000Z'),
  });
}
function advanceToActive() {
  return transitionRun(makeRun(), 'active', { expectedRevision: 0, now: new Date('2026-12-14T09:01:00.000Z') });
}

test('validates workflow shape and rejects missing dependencies', () => {
  assert.equal(validateWorkflow(workflow), workflow);
  const invalid = structuredClone(workflow);
  invalid.stages[1].depends_on = ['missing'];
  assert.throws(() => validateWorkflow(invalid), ValidationError);
});
test('rejects dependency cycles', () => {
  const invalid = structuredClone(workflow);
  invalid.stages[0].depends_on = ['verify'];
  assert.throws(() => validateWorkflow(invalid), /dependency cycle/);
});
test('creates a proposed run with ordered stages and revision zero', () => {
  const run = makeRun();
  assert.equal(run.status, 'proposed');
  assert.deepEqual(run.stages.map(stage => stage.stage_id), ['plan', 'implement', 'verify']);
  assert.equal(run.revision, 0);
});
test('rejects illegal run transitions and stale revisions', () => {
  const run = makeRun();
  assert.throws(() => transitionRun(run, 'completed', { expectedRevision: 0 }), InvalidTransitionError);
  assert.throws(() => transitionRun(run, 'active', { expectedRevision: 1 }), ConflictError);
});
test('requires earlier stages to be resolved before activation', () => {
  const run = advanceToActive();
  assert.throws(() => transitionStage(run, 'implement', 'active', { expectedRunRevision: 1, expectedStageRevision: 0 }), /unresolved dependencies/);
});
test('does not permit stage mutation before the run is active', () => {
  const run = makeRun();
  assert.throws(() => transitionStage(run, 'plan', 'active', {
    expectedRunRevision: 0, expectedStageRevision: 0,
  }), /run must be active/);
});
test('allows independent stages to activate out of declaration order', () => {
  const dag = structuredClone(workflow);
  dag.stages = [
    { id: 'ship', name: 'Ship', required: true, depends_on: ['build'], steps: [] },
    { id: 'docs', name: 'Docs', required: true, depends_on: [], steps: [] },
    { id: 'build', name: 'Build', required: true, depends_on: [], steps: [] },
  ];
  let run = transitionRun(createWorkflowRun({ workflow: dag, id: 'run-dag-0001', sourceState: { kind: 'workspace-digest', digest: 'sha256:dag' }, complexityTier: 'T1' }), 'active', { expectedRevision: 0 });
  run = transitionStage(run, 'docs', 'active', { expectedRunRevision: run.revision, expectedStageRevision: 0 });
  assert.equal(run.stages.find(stage => stage.stage_id === 'docs').status, 'active');
  assert.throws(() => transitionStage(run, 'ship', 'active', { expectedRunRevision: run.revision, expectedStageRevision: 0 }), /unresolved dependencies/);
});
test('skipped stages require a reason and condition reference', () => {
  const run = advanceToActive();
  assert.throws(() => transitionStage(run, 'plan', 'skipped', { expectedRunRevision: 1, expectedStageRevision: 0 }), /requires a reason/);
  const skipped = transitionStage(run, 'plan', 'skipped', {
    expectedRunRevision: 1, expectedStageRevision: 0, reason: 'Existing plan is valid', conditionRef: 'artifact:docs/plan.md',
  });
  assert.equal(skipped.stages[0].status, 'skipped');
});
test('completes a run only after stages and required gates pass', () => {
  let run = advanceToActive();
  for (const id of ['plan', 'implement', 'verify']) {
    const stage = run.stages.find(item => item.stage_id === id);
    run = transitionStage(run, id, 'active', { expectedRunRevision: run.revision, expectedStageRevision: stage.revision });
    const active = run.stages.find(item => item.stage_id === id);
    run = transitionStage(run, id, 'completed', { expectedRunRevision: run.revision, expectedStageRevision: active.revision });
  }
  assert.throws(() => completeWorkflowRun(run, { expectedRevision: run.revision }), /required gates have no result/);
  assert.throws(() => completeWorkflowRun(run, {
    expectedRevision: run.revision, requiredGateResults: [{ gate_id: 'tests', status: 'not_run' }],
  }), /required gates not passed/);
  assert.throws(() => completeWorkflowRun(run, {
    expectedRevision: run.revision, requiredGateResults: [
      { gate_id: 'tests', status: 'passed' }, { gate_id: 'tests', status: 'passed' },
    ],
  }), /Duplicate gate result/);
  const completed = completeWorkflowRun(run, {
    expectedRevision: run.revision, requiredGateResults: [{ gate_id: 'tests', status: 'passed' }],
    now: new Date('2026-12-14T10:00:00.000Z'),
  });
  assert.equal(completed.status, 'completed');
});
test('completed stages are terminal', () => {
  let run = advanceToActive();
  run = transitionStage(run, 'plan', 'active', { expectedRunRevision: run.revision, expectedStageRevision: 0 });
  run = transitionStage(run, 'plan', 'completed', { expectedRunRevision: run.revision, expectedStageRevision: 1 });
  assert.throws(() => transitionStage(run, 'plan', 'active', {
    expectedRunRevision: run.revision, expectedStageRevision: 2,
  }), InvalidTransitionError);
});
