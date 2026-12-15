#!/usr/bin/env node
import { installProject } from '../src/installer.js';

function usage() {
  process.stdout.write('Softrune local project installer\n\nUsage:\n  softrune init --agent <claude-code|cursor|codex|antigravity> [--hooks]\n\n--hooks installs supplementary Cursor or Antigravity hooks. It does not create a security boundary.\n');
}

const [command, ...args] = process.argv.slice(2);
if (!command || command === '--help' || command === '-h') {
  usage();
  process.exit(0);
}
if (command !== 'init') {
  process.stderr.write('Unknown command: ' + command + '\n');
  usage();
  process.exit(2);
}
let agent = 'claude-code';
let installHooks = false;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--agent') agent = args[++i];
  else if (args[i] === '--hooks') installHooks = true;
  else {
    process.stderr.write('Unknown option: ' + args[i] + '\n');
    process.exit(2);
  }
}
try {
  const result = await installProject({ projectRoot: process.cwd(), agent, installHooks });
  process.stdout.write(JSON.stringify(result, null, 2) + '\n');
} catch (error) {
  process.stderr.write('Softrune install failed: ' + error.message + '\n');
  process.exit(1);
}
