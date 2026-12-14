# Architecture

**Status:** proposed, 2026-12-14. For review before implementation. Decisions marked **D-n** are proposals. Open questions are in §12.

## 1. Overview

Softrune has one agent-independent **core** (knowledge, workflows and skills, written once) and a **build step** that compiles the core into a native package for each coding agent. At run time there is no Softrune server or daemon. The host agent reads Softrune's skills and instructions, and the user's repository holds the project's state.

```
                      ┌──────────────────────── softrune repository ────────────────────────┐
                      │  knowledge/   →  workflows/  →  skills/        (agent-independent)  │
                      │      ▲              │              │                                 │
                      │   provenance        └── reference ─┘                                 │
                      │                                                                       │
                      │  adapters/<agent>/   capability profile + packaging rules             │
                      │  integrations/loom/  contract + detection                             │
                      └──────────────┬────────────────────────────────────────────────────────┘
                                     │  softrune build  (deterministic compile, per agent)
          ┌──────────────────┬───────┴──────────┬──────────────────────┐
          ▼                  ▼                  ▼                      ▼
   Claude Code plugin   Cursor package     Codex package        Antigravity package
   skills, agents,      skills, rules,     skills, AGENTS.md    skills, rules,
   hooks, commands      hooks, agents      fragment, config     workflows
          │                  │                  │                      │
          └──────────────────┴────────┬─────────┴──────────────────────┘
                                      ▼
                         user's repository (runtime state)
              AGENTS.md (+ host shims) · .softrune/state.json · docs/ · tasks.md
```

The five layers in the product brief map to this layout:

| Brief layer | Location | Runtime form |
|---|---|---|
| A. Knowledge base | `knowledge/` | Reference files loaded on demand by skills. They are never always-loaded |
| B. Workflow engine | `workflows/` plus the `softrune-orchestrator` skill | A skill the agent follows, plus a state file it reads and writes |
| C. Skills | `skills/` | Agent Skills (`SKILL.md` folders) in every host |
| D. Agent adapters | `adapters/` | Build rules and capability profiles. Generated packages are release assets |
| E. Integrations | `integrations/` | Detection plus a contract per integration (Loom first) |

## 2. Key decisions

### D-1. Skills are the unit of execution

**Decision:** every procedure (discovery, requirements, architecture, debugging and so on) is an Agent Skill: a folder holding `SKILL.md` with YAML frontmatter (`name`, `description`) and optional reference files.

**Why:**
- The four target hosts read `SKILL.md` folders; see [`agent-capability-matrix.md`](agent-capability-matrix.md) for each host's evidence.
- Only a skill's name and description are loaded until the skill is used, which keeps context small.
- Loom already ships the same skills to all four hosts this way, so the route is proven in practice.

**Rejected alternatives:**
- One large instruction file. It costs context on every turn, and vendors advise against it.
- A custom runtime or MCP server as the primary interface. It adds a process to install and run, and the hosts' native skill loaders already do the job.

### D-2. `AGENTS.md` is the canonical project instruction file

**Decision:** Softrune writes project instructions to `AGENTS.md`. The only shim is for Claude Code: `CLAUDE.md` containing `@AGENTS.md` plus any notes that apply only to Claude.

**Why:**
- Codex, Cursor and Antigravity read `AGENTS.md` natively.
- Claude Code reads `AGENTS.md` natively only when no `CLAUDE.md` exists (its default mode), so the import shim makes both paths work.
- Cursor also always applies `CLAUDE.md`. Because the shim only imports, the content is not duplicated.
- The owner's projects show drift between parallel `CLAUDE.md` and `AGENTS.md` files (personal analysis, P6). One canonical file removes the drift.

**Size budget:** a soft budget of 150 lines, well below every host's hard limit:
- Codex: 32 KiB combined.
- Antigravity: 24 KB per file and a 20k-token rule budget.
- Claude Code: under 200 lines, per its guidance.
- Cursor: rules under 500 lines.

The budget also follows the evidence that repository overviews in context files do not help (ETH Zurich 2026).

**Trade-off:** host-only features, such as Cursor glob-scoped `.mdc` rules or Antigravity `trigger` rules, are used only through adapters, and only when the core needs path-scoped guidance.

### D-3. State lives in the user's repository

**Decision:** project state is a small JSON file, `.softrune/state.json`, plus human-readable artifacts in `docs/` and `tasks.md`. All of it is committed with the project unless the user opts out.

**Why:**
- It survives sessions, tools, machines and teammates (personal analysis, P5).
- It is reviewable in diffs.
- It needs no service.

**Trade-off:** concurrent edits from parallel worktrees can conflict. Mitigation: per-task records are append-only, and integration rules are in [`WORKFLOW_MODEL.md`](WORKFLOW_MODEL.md) §8.

### D-4. Deterministic enforcement through hooks; instructions are not a safety boundary

**Decision:** gates that must always hold are enforced by lifecycle hooks. Examples:
- A "done" claim needs a verification record.
- A destructive command pattern needs a recorded approval.
- A session start loads the Softrune status.

All four hosts document hooks:

| Host | Events | Config file |
|---|---|---|
| Claude Code | 35 | settings or plugin `hooks/hooks.json` |
| Cursor | 21 | `.cursor/hooks.json` |
| Codex | 16 | `.codex/hooks.json`, trusted by content hash after `/hooks` review |
| Antigravity | 6 | `.agents/hooks.json` |

Event coverage differs, so each adapter maps Softrune's three hook roles onto what its host offers:
- **pre-tool guard:** every host;
- **stop gate:** every host;
- **session-start context:** Claude Code, Cursor (local), Codex and Antigravity. Cursor Cloud Agents do not run it.

**Why:** vendor guidance says instructions are advisory and hooks are enforced. Injection research shows instruction files themselves are attack surface. Agents skip self-audits (VISTA 2026).

**Limits disclosed to users:**
- Hook trust and enablement are under user control. Codex requires review, and every host allows hooks to be disabled.
- User hooks fail open on Antigravity and on Cursor by default.
- Cursor Cloud Agents run only command hooks from the project file.

Softrune therefore treats hooks as a strong guard, not a guarantee. It still asks for approval in the conversation. Hooks do not protect runtime-owned evidence from agent writes. See [HOST_TRUST_BOUNDARY.md](HOST_TRUST_BOUNDARY.md); project-local evidence remains diagnostic until a host adapter proves protected storage.

### D-5. The knowledge base is versioned separately from the runtime

**Decision:** `knowledge/` carries its own semantic version and changelog, and each skill pins the minimum knowledge version it needs. A knowledge-only update must not need a runtime change.

**Why:** the brief requires that knowledge can evolve independently. Review dates and deprecations need their own life cycle.

### D-6. No dependency on the personal archive

**Decision:** the archive informs research only. No runtime path reads it, and no public file contains its content.

### D-7. Loom is an optional delegate behind a contract

**Decision:** design work is delegated to Loom through a documented contract (see [`LOOM_INTEGRATION.md`](LOOM_INTEGRATION.md)). Softrune detects Loom, prepares its inputs, invokes its skill or CLI, and consumes the artifacts it produces. If Loom is absent, Softrune runs a reduced design checklist and says so.

## 3. Core domain model

```
Project ─┬─ Profile (type, tier T0–T3, risk flags, experience mode, host agent, autonomy policy)
         ├─ Artifacts: Brief, Requirements[], Decisions(ADR)[], Architecture, DesignRef, TaskPlan, Instructions
         ├─ WorkflowRun ─┬─ Stage[] (status: pending | active | skipped(reason) | done | blocked)
         │               └─ Step[] → Skill invocation
         ├─ Task[] (id, title, requirement_refs[], acceptance[], depends_on[], owner/worktree, status, verification[])
         ├─ Gate[] (id, kind: evidence | judgement | approval, required_by_tier, result)
         ├─ VerificationRecord[] (check, command, exit_code, started_at, summary, artifact_path)
         ├─ Approval[] (action, risk, requested_at, decision, decided_by, scope)
         └─ ChangeLog[] (requirement or decision changes with origin)

KnowledgeEntry (id, category, statement, procedure, evidence label, sources[], applicability,
                preconditions, exceptions, trade-offs, validation, version, reviewed_at)
Skill (name, description, activation, inputs, outputs, depends_on, procedure, validation, failure handling,
       knowledge_refs[])
Workflow (id, applies_to(tier, type), stages[] → steps[] → skill refs, gates[], branches, approvals)
AdapterProfile (agent, version range, capabilities{confirmed|unsupported|unknown}, packaging rules)
```

The relationships that matter:
- **Requirement → Task → VerificationRecord.** Each requirement traces to the work that implements it and the evidence that proves it.
- **KnowledgeEntry → Skill.** Skills cite the knowledge they apply, so a superseded entry flags the skills to re-review.
- **Gate → VerificationRecord / Approval.** A gate is satisfied only by a record, never by the agent's own statement.

## 4. Knowledge representation

The full specification is [`KNOWLEDGE_ARCHITECTURE.md`](KNOWLEDGE_ARCHITECTURE.md). In short:

- One Markdown file per entry, with YAML frontmatter for the required fields. Validated by a schema in CI once the tooling exists.
- Evidence labels and provenance classes are defined in [`knowledge-provenance.md`](knowledge-provenance.md).
- At run time, skills load entries only when needed: a skill names its `knowledge_refs`, and the build step copies or links those entries into the skill's reference files.

## 5. Project state

`.softrune/state.json` holds this structure (illustrative):

```json
{
  "softrune": "0.1.0",
  "knowledge": "0.1.0",
  "profile": { "type": "web-app", "tier": "T2", "risk": ["auth", "personal-data"], "mode": "guided", "host": "claude-code" },
  "workflow": { "id": "feature-development", "stage": "implement", "stages": { "discover": "done", "define": "done", "research": "skipped: no unknowns", "architect": "done", "design": "delegated: loom", "plan": "done", "context": "done", "implement": "active" } },
  "artifacts": { "brief": "docs/brief.md", "requirements": "docs/requirements.md", "decisions": "docs/decisions/", "tasks": "tasks.md", "design": "DESIGN.md" },
  "approvals": [ { "action": "deploy:production", "decision": "denied", "at": "…" } ],
  "policy": { "preauthorised": ["git:commit"], "never": ["git:push --force"] }
}
```

Rules:
- **Human-readable first.** Anything a person needs to understand is in Markdown. `state.json` only indexes it and records machine facts.
- **Append-only verification.** Verification records go to `.softrune/verification.jsonl`. A gate result references a record line.
- **Resume protocol.** Every session's first Softrune action reads `state.json` and the active section of `tasks.md`, then states the current stage, the next task and any blocked items. The orchestrator skill's description tells the host to load it when a project has `.softrune/`.
- **Recovery.** If the state and the files disagree (for example, a task is marked done but its tests fail), the files and fresh checks win. The state is corrected and the discrepancy is reported.

## 6. Workflow composition and skill activation

The full model is in [`WORKFLOW_MODEL.md`](WORKFLOW_MODEL.md).

- **Workflows** are YAML or Markdown definitions: stages, each made of steps that invoke skills, with entry conditions, gates and branches. Workflows are selected by the classifier, never by keyword alone.
- **Activation paths:**
  1. Implicit. The host loads a skill when the request matches the skill's description. All four hosts do this, with varying reliability.
  2. Explicit. The user or the orchestrator invokes a skill by name: a slash command, `$skill` or a mention.
  3. Orchestrated. The `softrune` orchestrator skill reads the state and invokes the next skill.

  Orchestrated activation is the primary path. Implicit activation is a convenience and is never relied on for gates.
- **Complexity tiers:** T0 trivial, T1 small, T2 substantial, T3 complex or high-risk. Each tier selects stages and gates; the table is in [`WORKFLOW_MODEL.md`](WORKFLOW_MODEL.md) §3. Risk flags (auth, payments, personal data, production infrastructure, data migration) raise the tier by one, capped at T3.

## 7. Agent adapters

Full detail is in [`AGENT_COMPATIBILITY.md`](AGENT_COMPATIBILITY.md).

Each adapter is **build-time only**. It defines:
1. **Capability profile:** each capability is confirmed, unsupported or unknown, with its source.
2. **Packaging rules:** where skills, rules, hooks and agents go, and what frontmatter each host needs.
3. **Degradation rules:** what replaces a missing capability, such as an in-thread review instead of a subagent review, or instructions instead of hooks.
4. **Install and update path.**

The core never branches on the host. Adapters translate.

| Core concept | Claude Code | Cursor | Codex | Antigravity |
|---|---|---|---|---|
| Skill (`SKILL.md`, Agent Skills standard) | Plugin `skills/`, or `.claude/skills/` | `.agents/skills/` (also reads `.cursor/` and `.claude/skills/`) | `.agents/skills/` | `.agents/skills/` |
| Project instructions | `CLAUDE.md` → `@AGENTS.md` | `AGENTS.md` (nested supported) | `AGENTS.md` chain | `AGENTS.md` (workspace and parents) |
| Deterministic gate | Hooks (35 events) | `hooks.json` (21 events) | `hooks.json` (16 events, trust review) | `hooks.json` (6 events) |
| Independent review | Subagent (`.claude/agents/`) | Subagent (`.cursor/agents/`) | Custom agent (`.codex/agents/*.toml`) | Custom subagent (`.agents/agents/`) |
| Parallel work | `claude -w` worktrees, background subagents | Worktrees, `/multitask`, cloud agents | Managed worktrees, subagents, cloud tasks | Worktree mode, subagents with `branch` workspace |
| Packaging | Plugin and marketplace | Plugin (`.cursor-plugin/` or Agent Plugins) | Plugin (`plugin.json`, Agent Plugins) | Plugin (Agent Plugins 1.x) |

These cells are a summary. [`agent-capability-matrix.md`](agent-capability-matrix.md) is authoritative and records the evidence for each.

## 8. Quality gates

| Kind | Satisfied by | Example |
|---|---|---|
| **Evidence** | A verification record from an executed command with exit code 0, or with an explicitly accepted non-zero result | Tests, type-check, build, lint, `loom capture` validity |
| **Judgement** | A review record from a reviewer, independent if the host allows, with findings resolved or accepted | Security review, requirements review |
| **Approval** | An approval record from the user | Production deploy, data deletion, dependency on a new paid service |

A gate is **required**, **recommended** or **off** for each tier. A required gate that cannot run is recorded as *not run, with the reason*. It blocks the "done" claim but not continued work, and the delivery summary must list it.

## 9. Approvals and autonomy

Full detail is in [`AUTONOMY_AND_SAFETY.md`](AUTONOMY_AND_SAFETY.md).

- Actions are classified as low, moderate or high risk.
- Softrune uses the host's permission system first. Where hooks exist, it adds a pre-tool hook that asks for confirmation on high-risk command patterns.
- Approvals are recorded in state with their scope. "Yes, deploy" approves one deploy, not every future deploy, unless the user sets a standing policy.

## 10. Knowledge evolution

1. **Candidate.** A new entry enters as a `candidate` with its sources. Entries derived from personal practice, practitioner reports or experiments must say so.
2. **Review.** A maintainer checks the sources and the evidence label, and records a decision. Disagreements between sources are written into the entry.
3. **Promotion.** `candidate` → `accepted`. Entries can be `deprecated` with a replacement pointer; they are never silently deleted.
4. **Review cadence.** Every entry has `reviewed_at`. Entries that depend on agent capabilities are reviewed at each adapter release. Others are reviewed at least yearly.
5. **Feedback.** User and project lessons can be captured locally, along the lines of Loom's provisional and standing house rules. They become base-knowledge candidates only through the same review. Local lessons are never uploaded automatically.

## 11. Installation and update

Proposed; to be validated in the implementation phase.

| Host | Install | Update |
|---|---|---|
| Claude Code | `claude plugin marketplace add evidence-codes/softrune` then `claude plugin install softrune@softrune` | Plugin version bump. `claude plugin update` |
| Cursor, Codex, Antigravity | Preferred: the host's plugin mechanism. All three document a plugin format, and Codex and Antigravity follow the Agent Plugins specification. Fallback: `softrune install --agents …` copies skills into `~/.agents/skills` or the project's `.agents/skills`, the way Loom does | Plugin upgrade (`codex plugin marketplace upgrade`, `agy plugin install`), or re-run install. Only Softrune-owned folders, marked with an ownership file, are replaced |
| Project | `softrune init`, or the orchestrator on first use, writes `AGENTS.md` shims and `.softrune/` | The orchestrator migrates `state.json` by schema version |

Releases follow semantic versioning: the runtime package and the knowledge base each carry their own version.

## 12. Architecture review checklist and open decisions

### 12.1 Review against the brief's questions

| Question | Answered in | Status |
|---|---|---|
| Core domain model | §3 | Proposed |
| Knowledge representation | §4, [`KNOWLEDGE_ARCHITECTURE.md`](KNOWLEDGE_ARCHITECTURE.md) | Proposed |
| How knowledge sources are evaluated | [`knowledge-provenance.md`](knowledge-provenance.md), [`RESEARCH_METHODOLOGY.md`](RESEARCH_METHODOLOGY.md) | Proposed |
| Workflow composition | §6, [`WORKFLOW_MODEL.md`](WORKFLOW_MODEL.md) | Proposed |
| Skill activation | §6 | Proposed. Host reliability of implicit activation is unmeasured |
| Complexity → workflow selection | [`WORKFLOW_MODEL.md`](WORKFLOW_MODEL.md) §2–3 | Proposed. Classifier accuracy is unmeasured |
| Project state | §5 | Proposed |
| Adapters → core | §7, [`AGENT_COMPATIBILITY.md`](AGENT_COMPATIBILITY.md) | Proposed. Antigravity gaps are open |
| Loom integration | [`LOOM_INTEGRATION.md`](LOOM_INTEGRATION.md) | Proposed contract. Needs Loom-side agreement |
| Quality gates | §8, [`WORKFLOW_MODEL.md`](WORKFLOW_MODEL.md) §6 | Proposed |
| Approvals | §9, [`AUTONOMY_AND_SAFETY.md`](AUTONOMY_AND_SAFETY.md) | Proposed |
| Knowledge evolution | §10 | Proposed |
| Install and update | §11 | Proposed. Not validated on any host |
| Evaluation | [`EVALUATION_STRATEGY.md`](EVALUATION_STRATEGY.md) | Proposed |

### 12.2 Unresolved decisions

1. **Orchestrator form.** A single orchestrator skill (simple, but host-dependent reliability) or a small CLI (`softrune next`) that computes the next step from the state, which every host can call. The proposal is to start with the skill only and add the CLI if the evaluation shows the skill drifts.
2. **Build tooling language.** The first runtime prototype uses Node ≥ 22 ESM with zero dependencies and Node's built-in test runner, consistent with Loom and Agent Archaeology. This is a prototype decision only; the production language/distribution choice remains open pending runtime and adapter evaluation.
3. **Classifier.** Rubric-only, applied by the agent with explicit scoring, or rubric plus a deterministic pre-scan of the repository (size, stack, presence of auth or payments code). The proposal is rubric plus pre-scan, and the scores are shown to the user.
4. **Where artifacts live.** `docs/` for requirements and architecture can collide with existing project docs. Options are `docs/` with collision detection, or a `docs/softrune/` subfolder. Unresolved.
5. **Committing `.softrune/`.** The default is to commit. Teams may object to agent state in history. Needs user research.
6. **Hook coverage.** All four hosts document hooks, but their events and failure semantics differ. The adapters must be tested on each host before D-4 is relied on; Antigravity, with 6 events and user hooks that fail open, is the weakest.
7. **Size budget for `AGENTS.md`.** The 150-line soft budget is a proposal. The two 2026 studies of context files disagree on their benefit, so the budget needs its own evaluation.
8. **Telemetry.** There is none, and none is planned. Evaluation uses opt-in local logs only. Revisit only with explicit consent design.
9. **Naming.** "Softrune" needs trademark and domain clearance before any public package is published.


---

## Architecture review amendments (2026-12-14)

[ARCHITECTURE_REVIEW.md](ARCHITECTURE_REVIEW.md) is normative where it conflicts with earlier proposals here.

The five-layer brief is implemented through six cooperating parts: knowledge, declarative workflow definitions, agent execution, local runtime, agent adapters, and integrations. The local runtime is a small deterministic CLI/library, not a hosted service or daemon. It validates schemas/transitions, owns verification execution and records, manages scoped approvals, and handles migrations and artifact ownership.

Normative corrections:
1. Workflow definitions and an orchestrator skill guide agent execution; they are not deterministic enforcement until a runtime validates transitions.
2. Complexity controls workflow depth. Risk independently establishes mandatory safeguard floors that cannot be downgraded by small scope, tier override, or Expert mode.
3. Evidence gates require runtime-generated records tied to actual command execution, task/run identity, check definition, and source state. Agent-authored records do not pass.
4. Concurrent work uses partitioned per-run and per-task records, not one shared mutable state file. A coordinator reconciles results.
5. Shared skills do not imply host parity. Adapter support requires host/version-specific conformance tests.
6. Host permissions remain primary; hooks/runtime checks are defense-in-depth and failure modes must be disclosed.
7. Loom owns visual design craft and review; Softrune owns requirements, implementation planning, functional verification, and delivery. The proposed handoff JSON is not a dependency until Loom accepts it.
