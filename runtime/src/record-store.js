import { mkdir, open, readFile, rename, rm } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { ConflictError, CorruptStateError, ValidationError } from './errors.js';

const SAFE_ID = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
const SAFE_KIND = /^(runs|tasks)$/;

/** Local JSON records with per-record locking, optimistic revisions and recovery backups. */
export class JsonRecordStore {
  #root;
  #lockTimeoutMs;
  #retryIntervalMs;

  constructor(rootDirectory, { lockTimeoutMs = 5_000, retryIntervalMs = 20 } = {}) {
    if (typeof rootDirectory !== 'string' || rootDirectory.trim() === '') throw new ValidationError('rootDirectory must be a non-empty path');
    if (!Number.isSafeInteger(lockTimeoutMs) || lockTimeoutMs < 0) throw new ValidationError('lockTimeoutMs must be a non-negative integer');
    if (!Number.isSafeInteger(retryIntervalMs) || retryIntervalMs < 1) throw new ValidationError('retryIntervalMs must be a positive integer');
    this.#root = resolve(rootDirectory);
    this.#lockTimeoutMs = lockTimeoutMs;
    this.#retryIntervalMs = retryIntervalMs;
  }

  async create(kind, id, record) {
    const file = this.#recordPath(kind, id);
    await mkdir(dirname(file), { recursive: true });
    const lock = await this.#acquireLock(file);
    try {
      try {
        await readFile(file, 'utf8');
        throw new ConflictError(`Record already exists: ${kind}/${id}`);
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
      }
      this.#assertIdentity(record, id);
      await this.#atomicWrite(file, record);
      return structuredClone(record);
    } finally {
      await lock.release();
    }
  }

  async read(kind, id) {
    const file = this.#recordPath(kind, id);
    let raw;
    try { raw = await readFile(file, 'utf8'); }
    catch (error) { if (error.code === 'ENOENT') return null; throw error; }
    return this.#parseRecord(raw, file);
  }

  async update(kind, id, expectedRevision, mutate) {
    if (!Number.isSafeInteger(expectedRevision) || expectedRevision < 0) throw new ValidationError('expectedRevision must be a non-negative integer');
    if (typeof mutate !== 'function') throw new ValidationError('mutate must be a function');
    const file = this.#recordPath(kind, id);
    await mkdir(dirname(file), { recursive: true });
    const lock = await this.#acquireLock(file);
    try {
      const current = await this.read(kind, id);
      if (!current) throw new ValidationError(`Record not found: ${kind}/${id}`);
      if (current.revision !== expectedRevision) throw new ConflictError(`Stale revision for ${kind}/${id}: expected ${expectedRevision}, found ${current.revision}`);
      const next = mutate(structuredClone(current));
      if (!next || typeof next !== 'object' || Array.isArray(next)) throw new ValidationError('Record mutator must return an object');
      this.#assertIdentity(next, id);
      if (next.revision !== current.revision) throw new ValidationError('Mutator must not change the record revision');
      const committed = { ...next, revision: current.revision + 1 };
      await this.#writeBackup(kind, id, current);
      await this.#atomicWrite(file, committed);
      return structuredClone(committed);
    } finally {
      await lock.release();
    }
  }

  /** Explicitly restore the last known-good backup; this may lose one revision. */
  async recover(kind, id) {
    const file = this.#recordPath(kind, id);
    const backup = this.#backupPath(kind, id);
    const lock = await this.#acquireLock(file);
    try {
      const raw = await readFile(backup, 'utf8').catch(error => {
        if (error.code === 'ENOENT') throw new ValidationError(`No backup exists for ${kind}/${id}`);
        throw error;
      });
      const restored = this.#parseRecord(raw, backup);
      this.#assertIdentity(restored, id);
      await this.#atomicWrite(file, restored);
      return structuredClone(restored);
    } finally {
      await lock.release();
    }
  }

  #recordPath(kind, id) {
    if (!SAFE_KIND.test(kind)) throw new ValidationError('Record kind must be runs or tasks');
    if (typeof id !== 'string' || !SAFE_ID.test(id) || id === '.' || id === '..') throw new ValidationError('Record id contains unsupported path characters');
    return join(this.#root, kind, `${id}.json`);
  }
  #backupPath(kind, id) { return join(this.#root, 'backups', kind, `${id}.json`); }
  #assertIdentity(record, id) {
    if (!record || typeof record !== 'object' || Array.isArray(record) || record.id !== id) throw new ValidationError('Record id must match the requested id');
    if (!Number.isSafeInteger(record.revision) || record.revision < 0) throw new ValidationError('Record revision must be a non-negative integer');
  }
  #parseRecord(raw, source) {
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || !Number.isSafeInteger(parsed.revision) || parsed.revision < 0) throw new Error('Record must be an object with a non-negative integer revision');
      return parsed;
    } catch (cause) { throw new CorruptStateError(`Invalid JSON record at ${source}`, { cause }); }
  }
  async #writeBackup(kind, id, record) {
    const backup = this.#backupPath(kind, id);
    await mkdir(dirname(backup), { recursive: true });
    await this.#atomicWrite(backup, record);
  }
  async #atomicWrite(destination, value) {
    const temporary = `${destination}.${process.pid}.${randomUUID()}.tmp`;
    let handle;
    try {
      handle = await open(temporary, 'wx', 0o600);
      await handle.writeFile(JSON.stringify(value, null, 2) + String.fromCharCode(10), 'utf8');
      await handle.sync();
      await handle.close();
      handle = undefined;
      await rename(temporary, destination);
      try {
        const directory = await open(dirname(destination), 'r');
        await directory.sync();
        await directory.close();
      } catch (error) {
        if (!['EINVAL', 'ENOTSUP', 'EISDIR', 'EPERM'].includes(error.code)) throw error;
      }
    } catch (error) {
      if (handle) await handle.close().catch(() => {});
      await rm(temporary, { force: true }).catch(() => {});
      throw error;
    }
  }
  async #acquireLock(recordPath) {
    const lockPath = `${recordPath}.lock`;
    const deadline = Date.now() + this.#lockTimeoutMs;
    while (true) {
      let handle;
      let ownsLock = false;
      const token = randomUUID();
      try {
        handle = await open(lockPath, 'wx', 0o600);
        ownsLock = true;
        await handle.writeFile(JSON.stringify({
          token,
          pid: process.pid,
          acquired_at: new Date().toISOString(),
        }));
        await handle.sync();
        return {
          release: async () => {
            await handle.close();
            // Never unlink a lock whose ownership token no longer matches.
            let current;
            try { current = JSON.parse(await readFile(lockPath, 'utf8')); }
            catch (error) {
              if (error.code === 'ENOENT') return;
              throw error;
            }
            if (current.token === token) await rm(lockPath, { force: true });
          },
        };
      } catch (error) {
        if (handle) await handle.close().catch(() => {});
        if (ownsLock) await rm(lockPath, { force: true }).catch(() => {});
        if (error.code !== 'EEXIST') throw error;
        if (Date.now() >= deadline) throw new ConflictError(`Timed out waiting for record lock: ${recordPath}`);
        await new Promise(resolvePromise => setTimeout(resolvePromise, this.#retryIntervalMs));
      }
    }
  }
}
