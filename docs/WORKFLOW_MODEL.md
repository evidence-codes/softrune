# Workflow model

How Softrune decides what to do: classification, stage selection, gates, branching, resumption and parallel work. The domain model is in [`ARCHITECTURE.md`](ARCHITECTURE.md) §3. The evidence behind each rule is in [`research/senior-engineering-practices.md`](research/senior-engineering-practices.md).

## 1. The loop at the heart of every workflow

Every workflow, at every tier, is a version of one loop:

```
understand → plan → change (small) → verify with evidence → record → next
```

Tiers decide how much happens at each point: how much understanding, how much written planning and how many gates. They never remove the verification step.

## 2. Classification

At intake, the orchestrator produces a **profile**: project type, change type, tier and risk flags.

### 2.1 Inputs

- The user's request.
- A deterministic pre-scan of the repository, if one exists:
  - size and languages;
  - presence of tests, CI, auth, payments or personal-data code;
  - existing `AGENTS.md`, `CLAUDE.md`, `tasks.md` and ADRs;
  - git status.
- Existing `.softrune/state.json`, if any.

### 2.2 Scoring rubric

Each dimension scores 0–2. The thresholds are proposals, to be calibrated on the evaluation suite.

| Dimension | 0 | 1 | 2 |
|---|---|---|---|
| Scope | One file or setting | One feature or a few components | Multiple modules or a new system |
| Ambiguity | The request fully specifies the outcome | Some decisions are open | The goal is clear but the solution is not |
| Users and roles | No users or one role | 2 roles | 3 or more roles, or multi-tenant |
| Data | None persisted | Non-sensitive data | Personal, financial or health data |
| Integrations | None | 1 external service | 2 or more, or ones with SLAs |
| Lifespan and team | Throwaway | Maintained by one person | Long-lived, or several people or agents |
| Codebase | Greenfield and trivial | Existing, small | Existing, large or unfamiliar |

**Tier from the total score:**

| Tier | Score | Meaning |
|---|---|---|
| **T0 trivial** | 0–2 | Typo, copy change, config value |
| **T1 small** | 3–5 | A page, a component, a small fix |
| **T2 substantial** | 6–9 | A feature, auth, an integration, a refactor |
| **T3 complex** | ≥ 10 | A product, a multi-module system, a regulated domain |

**Risk flags** raise the tier by one, capped at T3. The flags are:
- authentication or authorisation;
- payments;
- personal or health data;
- production infrastructure;
- destructive data migration;
- a security incident.

**Bug fixes** are classified by severity instead of size:

| Severity | Description |
|---|---|
| S1 | Production outage or data loss |
| S2 | User-visible defect |
| S3 | Internal or cosmetic |

S1 bugs use the T2 debugging gates whatever their size.

### 2.3 Showing the result

The profile is shown to the user with the scores. In guided mode it comes with one sentence of explanation. The user can override the tier; the override is recorded with its reason. Softrune never silently downgrades a tier that has a risk flag.

## 3. Stage selection by tier

✅ means required, ◐ conditional (the trigger is in the next column), — skipped (with the reason recorded in state).

| Stage | T0 | T1 | T2 | T3 | Trigger for ◐ | Output |
|---|:-:|:-:|:-:|:-:|---|---|
| 1 Discover | — | ◐ | ✅ | ✅ | T1: when the request leaves the outcome open | `docs/brief.md`, or a README section at T1 |
| 2 Define | — | — | ✅ | ✅ | | `docs/requirements.md` |
| 3 Research | — | ◐ | ◐ | ✅ | An unknown the plan depends on that cannot be resolved locally | `docs/research.md` with sources |
| 4 Architect | — | — | ◐ | ✅ | T2: a decision constraining future work → ADR only | `docs/architecture.md`, `docs/decisions/NNNN-*.md` |
| 5 Design | — | ◐ | ◐ | ◐ | UI or UX work (see [`LOOM_INTEGRATION.md`](LOOM_INTEGRATION.md)) | Loom artifacts, or a design checklist |
| 6 Plan | — | ◐ | ✅ | ✅ | T1: more than 3 steps | `tasks.md` |
| 7 Prepare context | — | ◐ | ✅ | ✅ | T1: when no `AGENTS.md` exists and the project will continue | `AGENTS.md` and shims |
| 8 Implement | ✅ | ✅ | ✅ | ✅ | | Code, plus per-task verification records |
| 9 Verify | ✅ | ✅ | ✅ | ✅ | | `.softrune/verification.jsonl` |
| 10 Review | — | ◐ | ✅ | ✅ | T1: when a risk flag is set, or when diff scope exceeds the plan | Review record |
| 11 Deliver | ◐ | ✅ | ✅ | ✅ | T0: a one-line summary | Delivery summary |

**Change requests on existing projects** skip stages whose artifacts are still valid. Validity means:
- the artifact exists;
- its `updated_at` is after the last requirement change;
- the change does not touch what the artifact covers.

## 4. Stage contracts

Each stage has an entry condition, a skill, an output, and an exit gate.

| Stage | Entry | Skill | Exit gate |
|---|---|---|---|
| Discover | A profile exists | `discover` | The brief has the goal, users, non-goals, constraints, and assumptions marked as assumptions. Guided mode: the user confirmed the brief |
| Define | Brief approved | `requirements` | Every requirement has an ID and testable acceptance criteria. MVP boundary approved |
| Research | Unknowns listed | `research` | Each unknown is resolved with a cited source, or is explicitly carried as a risk |
| Architect | Requirements approved | `architecture` | Every requirement maps to a component. Each significant decision has an ADR. T3: architecture approved by the user |
| Design | UI scope identified | `design-handoff` | Loom returned artifacts, or the reduced checklist was completed, with the path disclosed |
| Plan | Architecture done or skipped | `plan` | Each task has requirement refs, acceptance criteria, a verification method and dependencies. Parallel candidates are marked |
| Prepare context | Plan exists | `context-setup` | `AGENTS.md` within budget. Commands verified by running them once |
| Implement | Task is `ready` | `implement` | Scope stated before editing. Diff within the stated scope, or the deviation explained |
| Verify | Task implemented | `verify` | Required gates pass with records, or are recorded as *not run* with the reason |
| Review | Milestone or T2+ task done | `review` | Findings resolved or accepted by the user. Independence disclosed |
| Deliver | All required gates done | `deliver` | Summary lists features, evidence, limitations, open tasks, and how to run and deploy |

## 5. Branching, change and recovery

- **Requirement change (journey J5).**
  1. The `change-request` skill updates `requirements.md` with the date and origin.
  2. It traces the change through architecture, ADRs and tasks.
  3. It marks affected tasks `invalidated`.
  4. It reports the cost of the change to the user.
  5. It re-enters the earliest affected stage.

  Completed and verified work is not rewritten without approval.
- **A gate fails.** Return to Implement for that task. After two failed fix attempts on the same gate, stop and reset context: the `debug` skill restarts with a reproduction. Tell the user what happened.
- **Blocked.** A missing credential, a missing decision or an unavailable service marks the task `blocked` with what is needed. Softrune continues with independent tasks when the user is not present, and never with tasks that depend on the blocked one.
- **Ask the user** when:
  - the answer changes scope, cost or risk;
  - an assumption would be expensive to reverse;
  - a high-risk action needs approval;
  - two sources of truth conflict (spec against code, ADR against request).

  Otherwise, proceed with stated assumptions. This responds to personal pattern P10, many "continue" prompts.

## 6. Quality gates

| Gate | Kind | T0 | T1 | T2 | T3 | Satisfied by |
|---|---|:-:|:-:|:-:|:-:|---|
| Build or compile | evidence | ✅* | ✅ | ✅ | ✅ | Build command exit 0 |
| Type-check | evidence | ◐ | ✅* | ✅* | ✅* | Exit 0 (*if the project uses types) |
| Lint | evidence | — | ◐ | ✅* | ✅* | Exit 0 (*if configured) |
| Tests for changed behaviour | evidence | — | ◐ | ✅ | ✅ | Test run exit 0, with new or changed tests listed |
| Regression test for a fixed bug | evidence | — | ✅† | ✅† | ✅† | A test that failed before the fix and passes after (†where a test suite exists) |
| Requirements traceability | judgement | — | — | ✅ | ✅ | Every requirement has a task and evidence, or a recorded deferral |
| Scope check (diff against plan) | judgement | — | ✅ | ✅ | ✅ | Review record |
| Security review | judgement | — | ◐ risk | ✅ risk | ✅ | ASVS-based checklist record |
| Dependency check | evidence | — | ✅ new deps | ✅ | ✅ | Existence, maintenance and pinning check per new package |
| Accessibility | evidence and judgement | — | ◐ UI | ✅ UI | ✅ UI | Automated checks plus a list of criteria needing human review |
| Performance | evidence | — | ◐ | ◐ | ✅ | Web Vitals or project budget measured |
| Visual review | evidence and judgement | — | ◐ UI | ✅ UI | ✅ UI | Valid `loom capture` and review, or screenshots at device widths |
| Independent review | judgement | — | — | ✅ | ✅ | Reviewer record, marked independent or not |
| Release readiness | judgement | — | — | ◐ deploy | ✅ | Rollback, migrations, configuration, monitoring checklist |
| Approval | approval | per [`AUTONOMY_AND_SAFETY.md`](AUTONOMY_AND_SAFETY.md) | | | | Approval record |

**Gate integrity rules:**
1. A gate result references a verification record. That record holds the command, exit code, timestamp and a short output summary. The output itself is stored in `.softrune/evidence/` when it is large.
2. "Passed" is never written by the agent without a record. On hosts with hooks, a stop hook refuses to end a task marked `done` while a required gate has no record.
3. A required gate that cannot run (no test suite, no browser) is recorded as `not_run` with the reason, and listed in the delivery summary. It is never silently passed.
4. Changing or deleting tests to make a gate pass is flagged at review.

## 7. Resumption

At the start of any session in a project that has `.softrune/`:

1. Read `state.json`, the active milestone in `tasks.md`, and the last 10 verification records.
2. Check reality against the state:
   - `git status`;
   - whether files named by in-progress tasks exist;
   - quick gates (build or type-check) if a task is marked done since the last session.
3. Tell the user, in at most five lines:
   - the current stage;
   - the last completed task and its evidence;
   - the next task;
   - blocked items;
   - any drift found between state and reality.
4. Continue, or wait, according to the mode and policy.

Where the host supports a session-start hook, step 1 is automatic. This addresses personal pattern P5 ("where did we stop?").

## 8. Parallel work

### 8.1 Independence test

All five conditions must hold before tasks run in parallel worktrees:

1. **Disjoint write sets.** The tasks' expected file sets do not overlap, apart from append-only files such as changelogs.
2. **Stable interfaces.** Any shared interface between them (an API contract, schema or type) is already defined and committed.
3. **No ordering dependency** between them in `tasks.md`.
4. **Independently verifiable.** Each task has its own acceptance checks.
5. **Review capacity.** The user, or a reviewer agent, can review the resulting changes promptly. Review throughput is the binding constraint.

If any condition fails, run the tasks sequentially. Read-only work (exploration, research, audits) can always run in parallel subagents.

### 8.2 Mechanics

- **Branch names:** `softrune/<task-id>-<slug>`.
- **One worktree per task.** Created with the host's native mechanism (see the capability matrix), or `git worktree add`. Environment files are copied through `.worktreeinclude` where the host supports it.
- **Ownership:** each worktree owns its task's write set. The state file records `owner` (the agent or session) and `worktree` for the task.
- **Integration:** serial, one branch at a time, onto the integration branch:
  1. rebase;
  2. run the full fast gate set;
  3. merge.

  Aim for branches that live less than a day, following DORA's trunk-based evidence.
- **Conflicts:** the integrating agent resolves mechanical conflicts. Semantic conflicts (both sides changed behaviour) stop for review.
- **Cleanup:** remove the worktree and delete the branch after merge, and record it in state.

## 9. Workflow definitions

The initial workflows are listed below. Each will be defined in `workflows/<id>/workflow.md` during implementation.

| Workflow | For | Stages |
|---|---|---|
| `project-discovery` | New products, T2–T3 | 1–7 |
| `feature-development` | Features on existing projects | 1 (light), 2–4 conditional, 6–11 |
| `quick-change` | T0–T1 changes | 8, 9, 11 |
| `debugging` | Bugs by severity | Reproduce, diagnose, fix, verify, deliver, plus an incident note for S1–S2 |
| `design-to-implementation` | UI work | 5 (Loom or checklist), 6, 8–11 |
| `code-review` | Reviewing existing changes | 10 |
| `release` | Preparing a release | Release readiness, approval, deploy guide |
| `change-request` | Mid-build requirement changes | §5 |


---

## 10. Runtime semantics amendments (2026-12-14)

[ARCHITECTURE_REVIEW.md](ARCHITECTURE_REVIEW.md) is normative where it conflicts with earlier proposals.

### 10.1 Complexity and risk are independent

The score and tier in §2 select workflow depth only. Risk flags establish mandatory safeguard floors, not merely a one-tier increase. A small production database change can remain low complexity while requiring production approval, rollback/mitigation planning, and post-change verification. Tier overrides may increase process but never remove risk controls.

Represent at least complexity tier, risk flags, derived required controls, and any user override with its reason.

### 10.2 Declarative workflow and transitions

Definitions declare schema version, applicability, stages, dependencies, conditions, required inputs/outputs, gates, and failure/recovery paths. The agent reasons and proposes transitions; the local runtime validates the definition and legal transitions. Until that runtime exists, workflow execution remains agent-directed and must be described honestly.

A skipped stage requires a recorded reason. Re-entry after changes must consider the latest relevant requirement/change record, not timestamps alone.

### 10.3 Runner-owned evidence

A passing evidence gate requires a runtime-generated record tied to the task, workflow run, check definition, and source state. Agent-authored records do not satisfy evidence gates. Stale, interrupted, missing, timed-out, or non-zero results do not pass. Judgement and approval gates remain separate.

### 10.4 Parallel work and reconciliation

Each parallel task has a stable ID, one owner, explicit write set, base revision, and separate task record. Workers do not concurrently mutate shared global state. A coordinator reconciles task records and rejects stale/conflicting updates. Semantic conflicts pause for review.

### 10.5 Interaction and artifact budget

Ask only questions that can change scope, architecture, risk, cost, irreversible work, or acceptance. Make reversible assumptions explicit and proceed. Artifact generation must be proportional to complexity, risk, lifespan, and team size.
