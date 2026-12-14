import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runVerificationCheck, persistVerificationRecord } from '../src/verification-runner.js';
import { ApprovalRequiredError, ValidationError } from '../src/errors.js';

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'softrune-runner-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  return root;
}
function check(overrides = {}) {
  return {
    id: 'unit-tests',
    description: 'Run a small Node assertion',
    executable: process.execPath,
    args: ['-e', 'process.stdout.write("ok"); process.stderr.write("warn");'],
    working_directory: '.',
    timeout_ms: 5_000,
    enabled: true,
    environment_allowlist: [],
    requires_first_run_approval: true,
    risk_class: 'low',
    ...overrides,
  };
}
const context = {
  runId: 'run-00000001',
  taskId: 'task-00000001',
  sourceState: { kind: 'workspace-digest', digest: 'sha256:abc' },
  configRevision: 1,
};

test('requires explicit first-run approval before spawning a process', async t => {
  const root = await fixture(t);
  await assert.rejects(
    () => runVerificationCheck({ projectRoot: root, check: check(), ...context }),
    ApprovalRequiredError,
  );
});

test('runs argv without a shell and returns schema-shaped evidence with output digests', async t => {
  const root = await fixture(t);
  const result = await runVerificationCheck({
    projectRoot: root, check: check(), approved: true, ...context,
  });
  assert.equal(result.record.status, 'passed');
  assert.equal(result.record.command.shell_used, false);
  assert.equal(result.record.runner.name, 'softrune');
  assert.equal(result.stdout, 'ok');
  assert.equal(result.stderr, 'warn');
  assert.equal(result.record.stdout.storage, 'omitted');
  assert.match(result.record.stdout.sha256, /^[a-f0-9]{64}$/);
});

test('does not permit a working directory outside the project', async t => {
  const root = await fixture(t);
  await assert.rejects(
    () => runVerificationCheck({
      projectRoot: root, check: check({ working_directory: '../' }), approved: true, ...context,
    }),
    /escapes the project root/,
  );
});

test('rejects a symlinked working directory that escapes the project', async t => {
  const root = await fixture(t);
  const outside = await fixture(t);
  await symlink(outside, join(root, 'outside'));
  await assert.rejects(
    () => runVerificationCheck({
      projectRoot: root, check: check({ working_directory: 'outside' }), approved: true, ...context,
    }),
    /through a symlink/,
  );
});

test('classifies non-zero exits and timeouts', async t => {
  const root = await fixture(t);
  const failed = await runVerificationCheck({
    projectRoot: root,
    check: check({ args: ['-e', 'process.exit(7)'] }),
    approved: true,
    ...context,
  });
  assert.equal(failed.record.status, 'failed');
  assert.equal(failed.record.exit_code, 7);

  const timedOut = await runVerificationCheck({
    projectRoot: root,
    check: check({ args: ['-e', 'setInterval(() => {}, 1000)'], timeout_ms: 1_000 }),
    approved: true,
    ...context,
  });
  assert.equal(timedOut.record.status, 'timed_out');
});

test('redacts obvious secret arguments in persisted command metadata', async t => {
  const root = await fixture(t);
  const result = await runVerificationCheck({
    projectRoot: root,
    check: check({ args: ['-e', 'process.exit(0)', '--token', 'super-secret-value'] }),
    approved: true,
    ...context,
  });
  assert.ok(!JSON.stringify(result.record.command).includes('super-secret-value'));
  assert.ok(JSON.stringify(result.record.command).includes('[REDACTED]'));
});

test('persists evidence once and rejects overwriting an existing record', async t => {
  const root = await fixture(t);
  const result = await runVerificationCheck({
    projectRoot: root, check: check(), approved: true, ...context,
  });
  const stateRoot = join(root, '.softrune');
  const path = await persistVerificationRecord(stateRoot, result.record);
  const saved = JSON.parse(await readFile(path, 'utf8'));
  assert.equal(saved.id, result.record.id);
  await assert.rejects(() => persistVerificationRecord(stateRoot, result.record), /already exists/);
  assert.equal(JSON.parse(await readFile(path, 'utf8')).id, result.record.id);
});

test('rejects invalid check definitions', async t => {
  const root = await fixture(t);
  await assert.rejects(
    () => runVerificationCheck({
      projectRoot: root, check: check({ args: ['bad', 1] }), approved: true, ...context,
    }),
    ValidationError,
  );
});
