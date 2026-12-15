import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { installProject } from '../src/installer.js';

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'softrune-install-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  return root;
}

test('installs the portable skill and appends bounded AGENTS instructions', async t => {
  const root = await fixture(t);
  await writeFile(join(root, 'AGENTS.md'), '# Existing project rules\nKeep the current conventions.\n');
  const result = await installProject({ projectRoot: root, agent: 'codex' });
  assert.equal(result.agent, 'codex');
  assert.equal(result.security, 'diagnostic-only');
  const skill = await readFile(join(root, '.agents/skills/softrune/SKILL.md'), 'utf8');
  assert.match(skill, /Operating contract/);
  const instructions = await readFile(join(root, 'AGENTS.md'), 'utf8');
  assert.match(instructions, /Existing project rules/);
  assert.match(instructions, /softrune:begin/);
});

test('refuses to overwrite an existing skill', async t => {
  const root = await fixture(t);
  const target = join(root, '.agents/skills/softrune');
  await mkdir(target, { recursive: true });
  await writeFile(join(target, 'SKILL.md'), 'user-owned skill');
  await assert.rejects(() => installProject({ projectRoot: root, agent: 'claude-code' }), /refusing to overwrite/i);
  assert.equal(await readFile(join(target, 'SKILL.md'), 'utf8'), 'user-owned skill');
});

test('merges Cursor hooks without replacing existing hooks', async t => {
  const root = await fixture(t);
  const hooks = join(root, '.cursor');
  await mkdir(hooks, { recursive: true });
  await writeFile(join(hooks, 'hooks.json'), JSON.stringify({ version: 1, hooks: { afterFileEdit: [{ command: 'node format.mjs' }] } }));
  const result = await installProject({ projectRoot: root, agent: 'cursor', installHooks: true });
  assert.equal(result.hooks, 'merged');
  const config = JSON.parse(await readFile(join(hooks, 'hooks.json'), 'utf8'));
  assert.equal(config.hooks.afterFileEdit[0].command, 'node format.mjs');
  assert.ok(config.hooks.beforeShellExecution.some(item => item.command.includes('softrune-guard')));
  assert.match(await readFile(join(hooks, 'hooks/softrune-guard.mjs'), 'utf8'), /patterns/);
});

test('rejects unsupported agents', async t => {
  const root = await fixture(t);
  await assert.rejects(() => installProject({ projectRoot: root, agent: 'unknown' }), /Unsupported agent/);
});

test('merges Antigravity hook groups without replacing existing groups', async t => {
  const root = await fixture(t);
  const directory = join(root, '.agents');
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, 'hooks.json'), JSON.stringify({ 'team-policy': { enabled: true, SessionStart: [{ type: 'command', command: 'node team.mjs' }] } }));
  const result = await installProject({ projectRoot: root, agent: 'antigravity', installHooks: true });
  assert.equal(result.hooks, 'merged');
  const config = JSON.parse(await readFile(join(directory, 'hooks.json'), 'utf8'));
  assert.ok(config['team-policy'].SessionStart);
  assert.ok(config['softrune-command-review'].PreToolUse);
  assert.match(await readFile(join(directory, 'hooks/softrune-guard.mjs'), 'utf8'), /decision/);
});
