# Softrune runtime prototype

This is the first executable runtime slice. It is a local Node.js library, not yet a complete CLI or production release.

## Requirements

- Node.js 22 or newer
- No runtime or development dependencies

## Development

From this directory:

```sh
npm test
```

## Current capabilities

- Validates workflow structure, stage references, and dependency cycles.
- Creates v0.1 workflow-run records.
- Enforces run and stage transition rules without mutating caller-owned objects.
- Requires explicit reasons and condition references when skipping a stage.
- Uses expected revisions to reject stale updates.
- Persists task/run JSON records with per-record exclusive lock files, atomic replacement, and an explicit last-known-good backup recovery operation.

## Deliberate limitations

- This is a prototype of the state/transition layer, not the full Softrune runtime.
- Stage execution is sequential in v0.1 even though workflow definitions can express dependencies. Parallel DAG scheduling needs dependency data in persisted run records and is not claimed here.
- A process crash while holding a lock can leave a lock file behind. The store fails safely rather than deleting a lock it cannot prove is stale; manual recovery is currently required.
- The record store validates record identity and revision, not every record type against the published JSON Schemas.
- No CLI, verification command runner, approvals, migrations, manifest rebuild, adapters, or host conformance tests are implemented yet.
- Atomic rename and directory fsync guarantees vary by filesystem and operating system.
