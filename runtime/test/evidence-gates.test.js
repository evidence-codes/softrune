import test from 'node:test';
import assert from 'node:assert/strict';
import { completeWorkflowRunWithEvidence } from '../src/evidence-gates.js';

test('fails closed because project-local JSON evidence is not protected', async () => {
  await assert.rejects(
    () => completeWorkflowRunWithEvidence({
      run: { id: 'run-1', status: 'active' },
      evidenceByGate: { tests: 'evidence-1' },
      stateRoot: '/tmp/project/.softrune',
    }),
    /no host adapter has established protected runtime storage/,
  );
});
