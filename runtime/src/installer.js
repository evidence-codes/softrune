import { copyFile, lstat, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ValidationError } from './errors.js';

const REPO_ROOT = resolve(fileURLToPath(new URL('../../', import.meta.url)));
const SKILL_SOURCE = resolve(REPO_ROOT, '.agents/skills/softrune/SKILL.md');
const MARKER = '<!-- softrune:begin -->';
const BLOCK = MARKER + '\nUse Softrune engineering workflow in .agents/skills/softrune/SKILL.md for non-trivial implementation, bug fixes, reviews and releases. Scale process to complexity and risk; inspect before editing; verify with real commands; inspect the final diff; report only checks actually performed.\n\nHost hooks and project-local state are supplementary workflow aids, not security boundaries. Never claim authoritative verification evidence or protected-state enforcement based on local files.\n<!-- softrune:end -->';

async function regularOrMissing(path) {
  try {
    const stat = await lstat(path);
    if (stat.isSymbolicLink() || !stat.isFile()) throw new ValidationError('Refusing to replace non-regular file: ' + path);
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') return false;
    throw error;
  }
}

async function mergeHooks(target, source, cursor) {
  const exists = await regularOrMissing(target);
  const incoming = JSON.parse(await readFile(source, 'utf8'));
  if (!exists) {
    await mkdir(dirname(target), { recursive: true });
    await copyFile(source, target);
    return 'created';
  }
  const current = JSON.parse(await readFile(target, 'utf8'));
  if (!current || typeof current !== 'object' || Array.isArray(current)) throw new ValidationError('Existing hook config must be an object');
  if (cursor) {
    if (current.version !== undefined && current.version !== 1) throw new ValidationError('Unsupported Cursor hooks.json version');
    current.version = 1;
    current.hooks ??= {};
    for (const [event, entries] of Object.entries(incoming.hooks || {})) {
      current.hooks[event] ??= [];
      for (const entry of entries) {
        if (!current.hooks[event].some(item => item.command === entry.command && item.matcher === entry.matcher)) current.hooks[event].push(entry);
      }
    }
  } else {
    for (const [group, config] of Object.entries(incoming)) {
      current[group] ??= {};
      for (const [event, entries] of Object.entries(config)) {
        if (!Array.isArray(entries)) continue;
        current[group][event] ??= [];
        for (const entry of entries) {
          if (!current[group][event].some(item => JSON.stringify(item) === JSON.stringify(entry))) current[group][event].push(entry);
        }
      }
    }
  }
  await writeFile(target, JSON.stringify(current, null, 2) + '\n', { mode: 0o600 });
  return 'merged';
}

export async function installProject({ projectRoot = process.cwd(), agent = 'claude-code', installHooks = false } = {}) {
  const supported = ['claude-code', 'cursor', 'codex', 'antigravity'];
  if (!supported.includes(agent)) throw new ValidationError('Unsupported agent: ' + agent);
  const root = resolve(projectRoot);
  const skillTarget = resolve(root, '.agents/skills/softrune/SKILL.md');
  await mkdir(dirname(skillTarget), { recursive: true });
  if (await regularOrMissing(skillTarget)) throw new ValidationError('Softrune skill already exists; refusing to overwrite: ' + skillTarget);
  await copyFile(SKILL_SOURCE, skillTarget);

  const agentsPath = resolve(root, 'AGENTS.md');
  let instructions = '# Project instructions\n';
  if (await regularOrMissing(agentsPath)) instructions = await readFile(agentsPath, 'utf8');
  if (!instructions.includes(MARKER)) {
    instructions = instructions.trimEnd() + '\n\n' + BLOCK + '\n';
    await writeFile(agentsPath, instructions, { mode: 0o600 });
  }

  let hooks = 'not installed';
  if (installHooks && (agent === 'cursor' || agent === 'antigravity')) {
    if (agent === 'cursor') {
      hooks = await mergeHooks(resolve(root, '.cursor/hooks.json'), resolve(REPO_ROOT, 'adapters/cursor/hooks.json'), true);
      const target = resolve(root, '.cursor/hooks/softrune-guard.mjs');
      await mkdir(dirname(target), { recursive: true });
      if (await regularOrMissing(target)) throw new ValidationError('Refusing to overwrite existing hook: ' + target);
      await copyFile(resolve(REPO_ROOT, '.cursor/hooks/softrune-guard.mjs'), target);
    } else {
      hooks = await mergeHooks(resolve(root, '.agents/hooks.json'), resolve(REPO_ROOT, '.agents/hooks.json'), false);
      const target = resolve(root, '.agents/hooks/softrune-guard.mjs');
      await mkdir(dirname(target), { recursive: true });
      if (await regularOrMissing(target)) throw new ValidationError('Refusing to overwrite existing hook: ' + target);
      await copyFile(resolve(REPO_ROOT, '.agents/hooks/softrune-guard.mjs'), target);
    }
  }
  return { agent, skill: skillTarget, instructions: agentsPath, hooks, security: 'diagnostic-only' };
}
