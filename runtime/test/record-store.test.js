import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { JsonRecordStore } from '../src/record-store.js';
import { ConflictError, CorruptStateError } from '../src/errors.js';

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'softrune-store-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  return { root, store: new JsonRecordStore(root, { lockTimeoutMs: 2_000, retryIntervalMs: 5 }) };
}
const record = { id: 'task-00000001', revision: 0, status: 'ready', title: 'Add tests' };

test('creates and reads an isolated record', async t => {
  const { store } = await fixture(t);
  await store.create('tasks', record.id, record);
  assert.deepEqual(await store.read('tasks', record.id), record);
});

test('serializes concurrent updates and rejects the stale writer', async t => {
  const { store } = await fixture(t);
  await store.create('tasks', record.id, record);
  const attempts = await Promise.allSettled([
    store.update('tasks', record.id, 0, current => ({ ...current, status: 'in_progress' })),
    store.update('tasks', record.id, 0, current => ({ ...current, status: 'blocked' })),
  ]);
  assert.equal(attempts.filter(result => result.status === 'fulfilled').length, 1);
  assert.equal(attempts.filter(result => result.status === 'rejected' && result.reason instanceof ConflictError).length, 1);
  const persisted = await store.read('tasks', record.id);
  assert.equal(persisted.revision, 1);
  assert.ok(['in_progress', 'blocked'].includes(persisted.status));
});

test('preserves the previous valid revision and explicitly recovers from corruption', async t => {
  const { root, store } = await fixture(t);
  await store.create('tasks', record.id, record);
  await store.update('tasks', record.id, 0, current => ({ ...current, status: 'in_progress' }));
  const primary = join(root, 'tasks', record.id + '.json');
  await writeFile(primary, '{ invalid json', 'utf8');
  await assert.rejects(() => store.read('tasks', record.id), CorruptStateError);
  const restored = await store.recover('tasks', record.id);
  assert.equal(restored.revision, 0);
  assert.equal(restored.status, 'ready');
  assert.deepEqual(await store.read('tasks', record.id), restored);
});

test('rejects path traversal identifiers', async t => {
  const { store } = await fixture(t);
  await assert.rejects(() => store.read('tasks', '../escape'), /path characters/);
});
