import { spawn } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { mkdir, open, realpath, rm } from 'node:fs/promises';
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import { ApprovalRequiredError, ExecutionError, ValidationError } from './errors.js';

const MAX_CAPTURE_BYTES = 1024 * 1024;
const RISK_CLASSES = new Set(['low', 'moderate', 'high', 'unknown']);

/**
 * Execute a trusted, named verification check without a shell.
 * The caller must load this definition from trusted project configuration and
 * obtain human approval through the host before setting approved=true.
 */
export async function runVerificationCheck({
  projectRoot,
  check,
  runId,
  taskId,
  sourceState,
  configRevision,
  approved = false,
  isFirstRun = true,
  signal,
  now = () => new Date(),
  maxCaptureBytes = MAX_CAPTURE_BYTES,
}) {
  validateCheck(check);
  if (!check.enabled) throw new ValidationError(`Verification check is disabled: ${check.id}`);
  if (check.requires_first_run_approval !== false && isFirstRun && approved !== true) {
    throw new ApprovalRequiredError(`First execution of check "${check.id}" requires explicit approval`);
  }
  if (typeof projectRoot !== 'string' || !projectRoot.trim()) throw new ValidationError('projectRoot must be a non-empty path');
  if (!Number.isSafeInteger(configRevision) || configRevision < 0) throw new ValidationError('configRevision must be a non-negative integer');
  if (!sourceState || typeof sourceState.digest !== 'string' || !sourceState.digest) throw new ValidationError('sourceState.digest is required');
  if (typeof runId !== 'string' || !runId || typeof taskId !== 'string' || !taskId) throw new ValidationError('runId and taskId are required');
  if (!Number.isSafeInteger(maxCaptureBytes) || maxCaptureBytes < 0) throw new ValidationError('maxCaptureBytes must be a non-negative integer');

  const root = await realpath(resolve(projectRoot));
  if (isAbsolute(check.working_directory)) throw new ValidationError('Check working_directory must be project-relative');
  const requestedCwd = resolve(root, check.working_directory || '.');
  const rel = relative(root, requestedCwd);
  if (rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel)) throw new ValidationError('Check working_directory escapes the project root');
  const cwd = await realpath(requestedCwd);
  const realRel = relative(root, cwd);
  if (realRel === '..' || realRel.startsWith(`..${sep}`) || isAbsolute(realRel)) {
    throw new ValidationError('Resolved check working_directory escapes the project root through a symlink');
  }

  const startedAt = now();
  const startedMs = startedAt.getTime();
  const stdoutHash = createHash('sha256');
  const stderrHash = createHash('sha256');
  let stdoutBytes = 0;
  let stderrBytes = 0;
  let stdoutCapture = Buffer.alloc(0);
  let stderrCapture = Buffer.alloc(0);
  let timedOut = false;
  let interrupted = false;

  const env = {};
  for (const name of check.environment_allowlist ?? []) {
    if (Object.hasOwn(process.env, name)) env[name] = process.env[name];
  }

  const result = await new Promise((resolveResult, rejectResult) => {
    let settled = false;
    const child = spawn(check.executable, check.args, {
      cwd,
      env,
      shell: false,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const finish = value => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      signal?.removeEventListener('abort', onAbort);
      resolveResult(value);
    };
    const kill = () => {
      if (child.exitCode === null && child.signalCode === null) {
        child.kill('SIGTERM');
        const forceKill = setTimeout(() => {
          if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
        }, 2_000);
        forceKill.unref();
      }
    };
    const onAbort = () => { interrupted = true; kill(); };
    const timeout = setTimeout(() => { timedOut = true; kill(); }, check.timeout_ms);
    timeout.unref();
    signal?.addEventListener('abort', onAbort, { once: true });
    if (signal?.aborted) onAbort();

    child.stdout.on('data', chunk => {
      stdoutBytes += chunk.length;
      stdoutHash.update(chunk);
      if (stdoutCapture.length < maxCaptureBytes) {
        stdoutCapture = Buffer.concat([stdoutCapture, chunk.subarray(0, maxCaptureBytes - stdoutCapture.length)]);
      }
    });
    child.stderr.on('data', chunk => {
      stderrBytes += chunk.length;
      stderrHash.update(chunk);
      if (stderrCapture.length < maxCaptureBytes) {
        stderrCapture = Buffer.concat([stderrCapture, chunk.subarray(0, maxCaptureBytes - stderrCapture.length)]);
      }
    });
    child.once('error', error => {
      clearTimeout(timeout);
      signal?.removeEventListener('abort', onAbort);
      if (!settled) { settled = true; rejectResult(new ExecutionError(`Could not start check "${check.id}": ${error.message}`, { cause: error })); }
    });
    child.once('close', (code, childSignal) => {
      const status = timedOut ? 'timed_out' : interrupted ? 'interrupted' : code === 0 ? 'passed' : 'failed';
      finish({ status, exit_code: code, termination_signal: childSignal });
    });
  });

  const endedAt = now();
  const argsRedacted = redactArguments(check.args);
  const stdoutDigest = stdoutHash.digest('hex');
  const stderrDigest = stderrHash.digest('hex');
  const commandDigest = createHash('sha256')
    .update(JSON.stringify({ executable: check.executable, args: check.args }))
    .digest('hex');
  const endedTimestamp = endedAt.toISOString();
  const record = {
    schema_version: '0.1',
    id: randomUUID(),
    run_id: runId,
    task_id: taskId,
    check_id: check.id,
    check_revision: String(configRevision),
    runner: { name: 'softrune', version: '0.1.0', integrity: 'unverified' },
    command: {
      executable: check.executable,
      args_redacted: argsRedacted,
      digest: commandDigest,
      shell_used: false,
    },
    working_directory: relative(root, cwd) || '.',
    started_at: startedAt.toISOString(),
    ended_at: endedTimestamp,
    duration_ms: Math.max(0, endedAt.getTime() - startedMs),
    status: result.status,
    exit_code: result.exit_code,
    termination_signal: result.termination_signal ?? undefined,
    timeout_ms: check.timeout_ms,
    source_state: structuredClone(sourceState),
    stdout: { sha256: stdoutDigest, storage: 'omitted' },
    stderr: { sha256: stderrDigest, storage: 'omitted' },
    redaction: { applied: false, ruleset_version: '0.1' },
    created_at: endedTimestamp,
  };
  return {
    record,
    // Captured output is returned to the caller for redaction/presentation; never persisted here.
    stdout: stdoutCapture.toString('utf8'),
    stderr: stderrCapture.toString('utf8'),
    stdout_bytes: stdoutBytes,
    stderr_bytes: stderrBytes,
    stdout_truncated: stdoutBytes > stdoutCapture.length,
    stderr_truncated: stderrBytes > stderrCapture.length,
  };
}

export async function persistVerificationRecord(stateRoot, record) {
  if (typeof stateRoot !== 'string' || !stateRoot.trim()) throw new ValidationError('stateRoot must be a non-empty path');
  if (!record || typeof record !== 'object' || !record.id) throw new ValidationError('A verification record with an id is required');
  const requestedRoot = resolve(stateRoot);
  await mkdir(requestedRoot, { recursive: true, mode: 0o700 });
  const root = await realpath(requestedRoot);
  const requestedDirectory = resolve(root, 'verification');
  await mkdir(requestedDirectory, { recursive: true, mode: 0o700 });
  const directory = await realpath(requestedDirectory);
  if (directory !== requestedDirectory) throw new ValidationError('Verification directory must not resolve through a symlink');
  const file = resolve(directory, `${record.id}.json`);
  if (dirname(file) !== directory) throw new ValidationError('Invalid verification record id');
  let handle;
  let ownsFile = false;
  try {
    handle = await open(file, 'wx', 0o600);
    ownsFile = true;
    await handle.writeFile(JSON.stringify(record, null, 2) + String.fromCharCode(10), 'utf8');
    await handle.sync();
    await handle.close();
    handle = undefined;
    return file;
  } catch (error) {
    if (handle) await handle.close().catch(() => {});
    if (ownsFile) await rm(file, { force: true }).catch(() => {});
    if (error.code === 'EEXIST') throw new ValidationError(`Verification record already exists: ${record.id}`);
    throw error;
  }
}

function validateCheck(check) {
  if (!check || typeof check !== 'object' || Array.isArray(check)) throw new ValidationError('check must be an object');
  if (typeof check.id !== 'string' || !/^[a-z][a-z0-9._-]{1,63}$/.test(check.id)) throw new ValidationError('check.id is invalid');
  if (typeof check.executable !== 'string' || !check.executable.trim()) throw new ValidationError('check.executable must be a non-empty string');
  if (!Array.isArray(check.args) || check.args.some(arg => typeof arg !== 'string')) throw new ValidationError('check.args must be an array of strings');
  if (typeof check.working_directory !== 'string') throw new ValidationError('check.working_directory must be a string');
  if (!Number.isSafeInteger(check.timeout_ms) || check.timeout_ms < 1_000 || check.timeout_ms > 3_600_000) throw new ValidationError('check.timeout_ms must be between 1000 and 3600000');
  if (typeof check.enabled !== 'boolean') throw new ValidationError('check.enabled must be boolean');
  if (check.environment_allowlist !== undefined && (!Array.isArray(check.environment_allowlist) || check.environment_allowlist.some(name => typeof name !== 'string' || !/^[A-Z_][A-Z0-9_]*$/.test(name)))) throw new ValidationError('check.environment_allowlist contains an invalid variable name');
  if (check.risk_class !== undefined && !RISK_CLASSES.has(check.risk_class)) throw new ValidationError('check.risk_class is invalid');
}

function redactArguments(args) {
  const secretFlag = /^(?:--?)(?:token|password|passwd|secret|api[-_]key|authorization|auth)$/i;
  const assignment = /^(--?(?:token|password|passwd|secret|api[-_]key|authorization|auth)=).+/i;
  const output = [];
  let redactNext = false;
  for (const arg of args) {
    if (redactNext) {
      output.push('[REDACTED]');
      redactNext = false;
      continue;
    }
    const match = arg.match(assignment);
    if (match) { output.push(`${match[1]}[REDACTED]`); continue; }
    output.push(arg);
    if (secretFlag.test(arg)) redactNext = true;
  }
  return output;
}
