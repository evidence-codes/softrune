import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { completeWorkflowRunWithEvidence } from '../src/evidence-gates.js';
import { InvalidTransitionError, ValidationError } from '../src/errors.js';

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'softrune-gates-'));
  const directory = join(root, 'verification');
  await mkdir(directory);
  t.after(() => rm(root, { recursive: true, force: true }));
  const run = {
    schema_version: '0.1', id: 'run-00000001', status: 'active', revision: 4,
    source_state: { kind: 'workspace-digest', digest: 'sha256:current' },
    stages: [{ stage_id: 'verify', status: 'completed', required: true, gate_refs: ['unit-tests'] }],
  };
  const record = {
    schema_version: '0.1', id: 'evidence-0001', run_id: run.id, task_id: 'task-00000001',
    check_id: 'unit-tests', check_revision: '3',
    runner: { name: 'softrune', version: '0.1.0', integrity: 'unverified' },
    command: { executable: 'node', args_redacted: [], digest: 'a'.repeat(64), shell_used: false },
    status: 'passed', source_state: structuredClone(run.source_state),
    created_at: '2026-12-14T12:00:00.000Z',
  };
  await writeFile(join(directory, 'evidence-0001.json'), JSON.stringify(record));
  return { root, run, record };
}
const complete = (f, overrides = {}) => completeWorkflowRunWithEvidence({
  run: f.run, expectedRevision: 4, taskId: 'task-00000001',
  evidenceByGate: { 'unit-tests': 'evidence-0001' }, stateRoot: f.root,
  ...overrides,
});

test('completes only with persisted evidence matching run, task, gate and source state', async t => {
  const f = await fixture(t);
  const result = await complete(f);
  assert.equal(result.status, 'completed');
  assert.equal(result.revision, 5);
});

test('rejects a caller-supplied pass status instead of an evidence ID', async t => {
  const f = await fixture(t);
  await assert.rejects(() => complete(f, { evidenceByGate: { 'unit-tests': { status: 'passed' } } }), ValidationError);
});

test('rejects missing and unknown gate evidence', async t => {
  const f = await fixture(t);
  await assert.rejects(() => complete(f, { evidenceByGate: {} }), /Missing persisted evidence/);
  await assert.rejects(() => complete(f, { evidenceByGate: { other: 'evidence-0001' } }), ValidationError);
});

test('rejects fabricated or missing evidence files', async t => {
  const f = await fixture(t);
  await assert.rejects(() => complete(f, { evidenceByGate: { 'unit-tests': 'fabricated-0001' } }), InvalidTransitionError);
});

test('rejects evidence from another run or task', async t => {
  const f = await fixture(t);
  f.record.run_id = 'run-other-0001';
  await writeFile(join(f.root, 'verification', 'evidence-0001.json'), JSON.stringify(f.record));
  await assert.rejects(() => complete(f), InvalidTransitionError);
});

test('rejects stale source-state evidence', async t => {
  const f = await fixture(t);
  f.record.source_state.digest = 'sha256:old';
  await writeFile(join(f.root, 'verification', 'evidence-0001.json'), JSON.stringify(f.record));
  await assert.rejects(() => complete(f), /stale/);
});

test('rejects non-passing evidence and duplicate evidence reuse', async t => {
  const f = await fixture(t);
  f.record.status = 'failed';
  await writeFile(join(f.root, 'verification', 'evidence-0001.json'), JSON.stringify(f.record));
  await assert.rejects(() => complete(f), /did not pass/);
  f.run.stages.push({ stage_id: 'verify-again', status: 'completed', required: true, gate_refs: ['unit-tests'] });
  await assert.rejects(() => complete(f, { evidenceByGate: { 'unit-tests': 'evidence-0001', 'other-gate': 'evidence-0001' } }), ValidationError);
});

test('rejects stale run revisions', async t => {
  const f = await fixture(t);
  await assert.rejects(() => complete(f, { expectedRevision: 3 }), ValidationError);
});
