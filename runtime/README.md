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
- Completes ungated runs directly; required gates must be backed by persisted runner evidence matching the run, task, check ID, and source-state digest.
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
- Gated completion validates persisted evidence fields, but local project files are not tamper-proof against an agent with write access. A stronger guarantee requires host-level isolation of runtime-owned state or a separate privileged runtime boundary. The runner currently relies on its caller to load trusted configuration and obtain approval; it is not a sandbox or security boundary.
- No CLI, approval-record workflow, migrations, manifest rebuild, adapters, or host conformance tests are implemented yet.
- Atomic rename and directory fsync guarantees vary by filesystem and operating system.


## Evidence-bound gate completion

Use `completeWorkflowRunWithEvidence` for any run with required `gate_refs`. Each gate reference is the trusted verification check ID. Supply an `evidenceByGate` map from gate ID to a persisted record ID under `.softrune/verification/`. The runtime checks the record's runner identity, run ID, task ID, check ID, passing status, command digest, check revision, and exact source-state identity. Caller-supplied `{ gate_id, status: 'passed' }` values are rejected by the synchronous completion API.

This is provenance validation, not tamper-proof storage. If the coding agent can modify `.softrune/verification/`, it can forge local JSON. Do not claim strong evidence integrity until the host adapter isolates this directory from agent writes or introduces a separate trusted runtime boundary.
