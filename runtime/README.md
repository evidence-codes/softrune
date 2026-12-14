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
- Persists stage dependencies and allows independent stages to progress without artificial declaration-order constraints.
- Requires results for every gate referenced by a required stage before run completion.
- Runs named verification checks with argv and shell execution disabled, bounded output capture, timeouts, project-root working-directory checks, and first-run approval requirements.
- Produces schema-shaped verification records with command/output digests and persists them without overwriting existing evidence.
- Requires explicit reasons and condition references when skipping a stage.
- Uses expected revisions to reject stale updates.
- Persists task/run JSON records with per-record exclusive lock files, atomic replacement, and an explicit last-known-good backup recovery operation.

## Deliberate limitations

- This is a prototype of the state/transition layer, not the full Softrune runtime.
- The state engine permits independent stages to progress, but it does not yet schedule workers or coordinate parallel task execution.
- A process crash while holding a lock can leave a lock file behind. The store fails safely rather than deleting a lock it cannot prove is stale; manual recovery is currently required. Lock release checks an ownership token, but this is not a distributed lock service.
- The record store validates record identity and revision, not every record type against the published JSON Schemas.
- No CLI, approval-record workflow, migrations, manifest rebuild, adapters, or host conformance tests are implemented yet. The verification runner currently relies on its caller to load trusted configuration and obtain approval; it is not a sandbox or security boundary.
- Atomic rename and directory fsync guarantees vary by filesystem and operating system.
