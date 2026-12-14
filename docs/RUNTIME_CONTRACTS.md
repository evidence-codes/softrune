# Runtime contracts

**Status:** proposed v0.1 contract baseline, 2026-12-14. These are design contracts, not implemented behavior.
**Schema dialect:** JSON Schema Draft 2020-12. See the [official specification](https://json-schema.org/draft/2020-12).

This document defines the first runtime boundary. It deliberately does not choose TypeScript, Go, Rust, SQLite, or a packaging strategy. Those decisions follow a tested prototype and host constraints.

## 1. Contract principles

1. Every persisted record carries `schema_version`, `id`, and creation/update timestamps as appropriate.
2. IDs are opaque stable identifiers. Human-readable slugs are labels, not primary keys.
3. Records are immutable once finalized except through explicit state transitions or schema migrations.
4. Agent-authored state is input, not authority. The runtime validates it before accepting transitions.
5. Verification and approval records are runtime-owned append-only evidence. An agent may request them but may not self-certify them.
6. Timestamps use RFC 3339 UTC. Source-state identity uses a Git commit when available and a deterministic workspace digest otherwise.
7. Unknown schema versions fail closed for state mutation. Read-only inspection may continue with a clear compatibility warning.
8. No schema stores secrets, raw environment values, access tokens, or unredacted command output.

## 2. Initial file layout

```text
.softrune/
  config.json                 # project profile, policies, selected host
  manifest.json               # derived index; safe to rebuild from records
  runs/<run-id>.json          # one workflow-run record per invocation
  tasks/<task-id>.json        # one task record; single writer/owner
  verification-checks.json      # trusted named check definitions\n  verification/<record-id>.json # runner-owned evidence, immutable
  approvals/<approval-id>.json  # scoped approval decision, immutable
  events/<event-id>.json      # append-only transition/event record
  evidence/                   # raw command output, ignored by default
  backups/                    # migration backups, local and ignored
```

The manifest is a cache/index, never the source of truth. Records are written atomically using temp-file + fsync + rename where supported. IDs use UUIDv7 or another sortable collision-resistant identifier; the exact library is an implementation choice.

## 3. Record contracts

| Record | Authority | Mutability |
|---|---|---|
| Project config | User + runtime validation | User-editable; migrations explicit |
| Workflow definition | Softrune release | Versioned, read-only in project run |
| Workflow run | Runtime coordinator | State transitions only |
| Task | Assigned owner; coordinator reconciles | One active writer, versioned updates |
| Verification | Local runner | Immutable |
| Approval | User decision captured by runtime | Immutable |
| Event | Runtime | Append-only |

Schemas are in `schemas/runtime/v0.1/`. They validate structure, not all cross-record invariants. Runtime code must enforce references, transition legality, ownership, freshness, and policy.

## 4. Workflow lifecycle

Run statuses: `proposed → active → completed`, with terminal alternatives `blocked`, `cancelled`, and `failed`.

Stage statuses: `pending`, `active`, `skipped`, `completed`, `blocked`, `failed`.

Allowed stage transitions:
- pending → active or skipped;
- active → completed, blocked, failed, or pending (explicit retry);
- blocked → active or cancelled;
- failed → active (explicit retry) or cancelled;
- completed and skipped are terminal for that run. Reopening requires a new run or an explicit invalidation event.

A stage may be skipped only when its condition evaluates false or the coordinator accepts a still-valid artifact from a prior run. Every skip has a reason and condition/reference. The agent can recommend a transition; the runtime validates it.

A run may complete only when all required stages are completed or validly skipped and every required gate is satisfied. A `not_run` evidence check is not a pass.

## 5. Complexity and risk

Complexity tier (T0–T3) controls process depth. Risk flags are evaluated independently and produce mandatory controls. The effective workflow is the more demanding of the selected complexity workflow and each risk floor. No user mode or tier override can remove a risk control.

The initial risk vocabulary is: `authentication`, `payments`, `personal_data`, `health_data`, `production_infrastructure`, `production_data`, `destructive_migration`, `security_incident`, `external_side_effect`, and `credentials`. Adapters may add host-specific risk observations but may not silently weaken core controls.

## 6. Task ownership and concurrency

- A task has one active owner and one base revision at a time.
- Parallel tasks require explicit write sets and no overlapping write paths.
- A task update includes the expected prior revision. The runtime rejects stale writes.
- Workers do not update the global manifest or another task's record.
- The coordinator alone integrates task outcomes and updates run progress.
- Semantic merge conflicts, changed write sets, or source-base drift pause integration.
- Worktree cleanup is a separate action and must not delete unowned work.

## 7. Verification contract

A check is selected by stable check ID from trusted project configuration validated against [verification-config.schema.json](schemas/runtime/v0.1/verification-config.schema.json), or explicitly approved before first execution. The check is an executable plus an argument vector; shell interpretation is disabled by default. A workflow file or agent response cannot supply an arbitrary shell string and thereby authorize execution. Environment variables are inherited only through an explicit name allowlist; values are never copied into records. Working directories must remain within the project unless a separately approved operation allows otherwise.

The runner captures:
- check ID and configuration revision;
- executable identity and argument vector (redacted);
- working directory;
- start/end time and duration;
- exit code, termination signal, or timeout;
- stdout/stderr digest and local evidence paths;
- runtime and runner version;
- workflow run ID, task ID, and source-state identity;
- status: `passed`, `failed`, `timed_out`, `interrupted`, or `not_run`.

A result is stale when the relevant source-state identity no longer matches the current task state. A runner record is not proof that the check itself is adequate; gate configuration defines required checks and judgement reviews.

The runner must not elevate privileges or bypass host sandbox/approval settings. If the host cannot isolate runner-owned records from agent edits, the adapter must disclose the weaker guarantee and not claim tamper resistance.

## 8. Approval contract

An approval binds to one action, target, normalized parameter digest, risk classification, and expiry. It is not reusable for a different target or materially changed parameters. Decisions are `approved`, `denied`, or `expired`. A policy pre-authorization is a bounded rule evaluated separately; it is not an approval record.

The runtime records the human decision, not a model inference that the user probably consented. High-risk action execution must still be permitted by the host.

## 9. Event contract

Events are append-only facts: run created, stage transition, task claimed/updated/reconciled, verification recorded, approval decided, policy changed, migration applied, or integration detected. Events include actor, timestamp, entity reference, previous revision, and resulting revision where applicable. The event log is for audit/recovery, not a replacement for current records.

## 10. Migration and recovery

- Every persisted schema has an explicit version.
- Migrations are deterministic, ordered, idempotent, and tested against fixtures from every supported prior version.
- Before migration, create a local backup and verify it can be read.
- Write migrated records to a staging area; validate the complete set; atomically switch the manifest/index only after validation.
- On failure, retain the original records and restore the prior manifest.
- Never silently discard unknown fields or downgrade a newer schema.
- Recovery can rebuild the manifest from valid records; conflicting records require user-visible resolution, not a guessed winner.

## 11. CLI contract

The CLI is a local interface used by agent skills, hooks, and humans. Proposed command surface:

| Command | Purpose | Side effects |
|---|---|---|
| `softrune init` | Inspect project and create owned config/state scaffolding | Writes only after showing file plan; no overwrite |
| `softrune status` | Summarize run, tasks, gates, host capabilities | Read-only |
| `softrune workflow validate <file>` | Validate a workflow definition | Read-only |
| `softrune run start --workflow <id>` | Create a run from a validated workflow | Creates run/event |
| `softrune run transition <run-id> ...` | Request a stage transition | Validates and records |
| `softrune task claim/update/reconcile ...` | Manage task ownership and coordinator reconciliation | Revision-checked writes |
| `softrune verify list` | List trusted configured checks | Read-only |
| `softrune verify run <check-id> --task <id>` | Execute a configured check | Executes child process under host permissions; writes evidence |
| `softrune evidence show <record-id>` | Inspect verification evidence | Read-only |
| `softrune approval request ...` | Present scoped approval details | No execution |
| `softrune approval record ...` | Record an explicit human decision | Writes immutable approval/event |
| `softrune migrate --check` | Preview pending migrations | Read-only |
| `softrune migrate apply` | Backup, migrate, validate and switch | Writes with rollback |
| `softrune doctor` | Check state consistency, host integration and permissions | Read-only |

Command names are proposed. Exact flags, output format, and exit codes are implementation decisions. Every command must support machine-readable JSON output and a human-readable default.

### Exit-code convention (proposal)

- `0`: operation succeeded / validation passed;
- `1`: operational failure;
- `2`: invalid input or schema;
- `3`: policy/permission/approval required or denied;
- `4`: stale revision/evidence or conflict;
- `5`: check executed and failed;
- `6`: check timed out or was interrupted;
- `7`: incompatible schema/runtime version.

## 12. Open implementation decisions

These are intentionally not frozen by this contract:
- production runtime language/distribution remain open. The first prototype uses Node.js 22+ ESM with no dependencies and the built-in test runner, matching the repository's existing tooling direction; this is a reversible prototype choice, not a permanent language commitment.
- whether the initial persistence layer is filesystem-only or SQLite-backed;
- exact ID generator;
- process supervision and output redaction implementation;
- host-specific mechanism for protecting runner-owned records;
- check configuration format and trust/approval UX;
- whether event records are JSON files or a journal database.

Resolve these through a small prototype and threat-model review, not preference alone.
