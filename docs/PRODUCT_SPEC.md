# Product specification

**Status:** draft for review, 2026-12-14. Discovery phase; nothing here is implemented yet.

Softrune is a set of engineering workflows, skills and knowledge that a coding agent runs on the user's behalf. A user describes what they want to build. Softrune decides which parts of an engineering process the job needs, runs them through the agent the user already has, and keeps the results in plain files in the user's repository.

This document says *what* Softrune must do and *for whom*. [`ARCHITECTURE.md`](ARCHITECTURE.md) says how. [`WORKFLOW_MODEL.md`](WORKFLOW_MODEL.md) says which process runs when.

## 1. Problem

A capable coding agent does not, on its own, produce well-engineered software. The gaps fall into four groups:

| Gap | What happens without help | Evidence |
|---|---|---|
| **Intent** | Vague requests produce plausible but wrong software. Requirements live only in chat and are lost between sessions | Personal analysis P1, P5, P16. Requirements-engineering literature |
| **Process** | Agents start coding before understanding the codebase or the problem. Large jobs are not decomposed, and progress is not tracked | P3, P4, P9. Vendor guidance on explore, plan, implement |
| **Verification** | Agents report success without evidence and grade their own work too kindly | P11, P14. Practitioner reports, vendor guidance |
| **Safety** | Destructive or outward-facing actions (deploys, deletions, credentials) happen without informed approval | P12, P17. Agent security research |

Experienced developers close these gaps with personal methods spread across prompts, instruction files and habits. Beginners have no such methods. Softrune packages them.

## 2. Users

| Segment | Priority | They can… | They need Softrune to… |
|---|---|---|---|
| **Beginner** in AI-assisted development | Primary | describe an outcome in plain language | ask the right questions, choose the process, explain decisions, stop them from shipping unverified work |
| **Intermediate** developer | Secondary | build software, prompt an agent | add consistent planning, context management, testing and review without ceremony |
| **Experienced** engineer or team | Tertiary | run their own process | standardise it across people and agents, and extend it with their own knowledge |

**Explicit non-users for v1:** large regulated organisations that need audit-grade compliance tooling, and non-software tasks.

## 3. Product principles

1. **Proportionate process.** The process scales with complexity and risk. A copy change gets no requirements document. A healthcare platform gets requirements, architecture, threat review and staged delivery. Over-process is a defect, the same as under-process.
2. **Evidence over assertion.** Nothing is reported as passing unless a check ran and its result was recorded. "Done" means the acceptance criteria are met *and shown to be met*.
3. **Files are the memory.** State, decisions and tasks live in plain files in the repository, readable by people and by any agent. No hidden server-side state.
4. **Host-native, agent-independent.** One methodology, delivered through each agent's own mechanisms: skills, rules, hooks and subagents. Softrune does not replace the agent and does not pretend a feature exists where it does not.
5. **Communication adapts; standards do not.** Experience modes change explanation and autonomy, never the quality bar.
6. **Traceable knowledge.** Every recommendation has provenance and an evidence label. Personal habits are not presented as universal rules.
7. **Ask before consequential actions.** Irreversible, outward-facing or production-affecting actions need explicit approval. Routine reversible work proceeds without interruption.
8. **Compose, don't duplicate.** Specialised tools (Loom for design) are delegated to, not rebuilt.

## 4. Scope

### 4.1 In scope for the first release (v0.1)

| Capability | Description | Acceptance criteria |
|---|---|---|
| **Intake and classification** | Turn a plain-language request into a goal statement, classify project type and complexity tier (T0–T3), and pick a workflow | For the 8 evaluation scenarios, the selected workflow matches the expected tier in at least 7. The user can override the tier |
| **Discovery** | Structured questioning that produces a project brief | Questions are batched (at most 5 per round in guided mode), each with a reason and a default. The brief records assumptions separately from confirmed facts |
| **Requirements** | Functional and non-functional requirements, user journeys, acceptance criteria and MVP boundary | Every requirement has an ID and at least one testable acceptance criterion. Out-of-scope items are listed |
| **Research** | Targeted technical research when the plan depends on facts the agent cannot verify locally | Every finding cites a source and is marked as fact or assumption. Research is skipped, with the reason recorded, when not needed |
| **Architecture** | Components, data model, interfaces, auth, deployment, and decision records for significant choices | Each significant decision has an ADR with the options considered. The architecture references the requirement IDs it satisfies |
| **Task planning** | `tasks.md` with milestones, dependencies, acceptance criteria and parallelisation notes | Each task is completable in one focused session, traces to requirements, and states how it will be verified |
| **Context setup** | Generate or update `AGENTS.md` (plus the host-specific shims) within a size budget | Always-loaded instructions stay under the budget (see [`KNOWLEDGE_ARCHITECTURE.md`](KNOWLEDGE_ARCHITECTURE.md) §7). Procedures live in skills, not in the instruction file |
| **Implementation loop** | Task-by-task implementation with the scope stated before editing | Each task ends with its verification record. Task status in `tasks.md` matches reality |
| **Verification gates** | Run the project's tests, type-checks, lint and build, plus security, accessibility and performance checks where they apply | Gate results come from executed commands with exit codes recorded. Unavailable checks are reported as *not run*, never as passed |
| **Review** | A structured review against requirements, scope, security, accessibility and maintainability, independent where the host supports subagents | The review lists findings with severity. A non-independent review is labelled as such |
| **Delivery summary** | Completion report: what was built, the evidence, known limitations, open tasks, how to run and deploy | No claim of production readiness without the evidence the readiness checklist names |
| **Debugging** | Reproduce → hypothesise → fix → prove, scaled to severity | A fixed bug has a reproduction, a stated root cause and a check that now passes. A regression test is added where the project has a test suite |
| **Design hand-off** | Detect design work. If Loom is installed, prepare its inputs and delegate; otherwise run a reduced design checklist | The user is told which path ran. Loom's artifacts feed implementation tasks |
| **Experience modes** | Guided, balanced and expert | The same scenario in each mode produces the same artifacts and gates. Only explanation volume and question count differ |
| **Adapters** | Packages for Claude Code, Cursor, Codex and Antigravity | Each adapter passes its conformance checklist ([`AGENT_COMPATIBILITY.md`](AGENT_COMPATIBILITY.md) §6). Unsupported capabilities are reported to the user |

### 4.2 Later

- Issue-tracker and GitHub integration: issues from tasks, PR descriptions from verification records.
- CI integration, so gates run in CI and not only locally.
- A team knowledge layer: organisation-specific entries that override or extend the base knowledge.
- Evaluation dashboards built from the evaluation harness.

### 4.3 Out of scope

- A new coding agent, IDE or model wrapper.
- A hosted service that stores user code or conversations.
- Automatic deploys to production without approval.
- Rebuilding design tooling that Loom provides.
- Any runtime dependency on the owner's personal archive.

## 5. Key user journeys

### J1. Beginner, new product ("appointment booking for hospitals")

1. **Classification.** The user states the goal. Softrune classifies it as **T3**: multi-role, sensitive health data, integrations, long lifespan. In guided mode it explains what will happen and roughly how long each stage takes.
2. **Discovery.** Two or three rounds of questions: users and roles, booking rules, which hospital systems exist, data protection, devices. The output is `docs/brief.md`.
3. **Requirements.** `docs/requirements.md`, with IDs, acceptance criteria and an MVP line. The user approves the MVP line.
4. **Research,** only where needed: for example, health-data obligations in the user's jurisdiction and calendar integration options. Findings carry their sources and are marked as facts or assumptions.
5. **Architecture.** `docs/architecture.md` plus ADRs (stack, auth, hosting). A threat review covers patient data. The user approves the architecture before any code.
6. **Design.** If Loom is present, Softrune hands off: product facts go to Loom's discovery, and Loom's direction and `DESIGN.md` come back. If not, a reduced design checklist runs.
7. **Context.** `AGENTS.md`, plus the host shim.
8. **Plan.** `tasks.md`: milestones, dependencies, and the tasks that can run in parallel.
9. **Implementation.** Task by task. Each task ends with its verification record.
10. **Review and delivery.** Review against requirements and the security checklist, then the delivery summary with its limitations. A production deploy needs explicit approval.

### J2. Beginner, portfolio website

Classified **T1**. Discovery is 1 round of questions, and the brief is a short section of the README. Design goes to Loom if present. A few tasks follow, then build, visual check, accessibility and performance basics, and a deploy guide. There are no ADRs, no architecture document and no requirements document. Softrune says why it is skipping them.

### J3. Intermediate, add authentication to an existing app

Classified **T2** because security-sensitive work on existing code raises the tier. The journey:

1. A read-only exploration of the codebase, delegated to a subagent where available.
2. The existing conventions are recorded.
3. One ADR for the auth approach.
4. Tasks with security acceptance criteria: session handling, password storage, rate limiting, CSRF.
5. Tests.
6. A security review gate.

### J4. Production bug

Classified by *severity*, not size:

1. Capture the evidence.
2. Reproduce the bug.
3. Form a hypothesis and test it.
4. Fix it.
5. Add a regression test.
6. Verify.
7. Write a short incident note if the impact was user-visible.

Rollback or hotfix deploys need approval.

### J5. Requirements change mid-build

1. Softrune updates `requirements.md`, marking the change with its date and origin.
2. It traces impact through the ADRs and `tasks.md`.
3. It marks affected tasks as invalidated, re-plans them, and tells the user what the change costs.

Completed work is never silently rewritten.

## 6. Experience modes

| Aspect | Guided | Balanced | Expert |
|---|---|---|---|
| Explanation | Defines terms. Says why each step exists and what comes next | Explains significant decisions | Surfaces assumptions, risks and decisions only |
| Questions | Batched, with defaults and reasons | Only blocking questions | Only blocking questions. Prefers stated assumptions |
| Approvals | All moderate and high-risk actions | High-risk actions, plus moderate ones the project marks | High-risk actions only, or as pre-authorised in project policy |
| Artifacts and gates | Same | Same | Same |
| Default for | First-time users | Users who opt in | Users who opt in |

Mode is stored in project state and can be changed at any time. Softrune may *suggest* a mode change; it never changes mode silently.

## 7. Success measures

Evaluated with the method in [`EVALUATION_STRATEGY.md`](EVALUATION_STRATEGY.md). Targets are hypotheses until measured.

| Measure | Target for v0.1 |
|---|---|
| Correct workflow tier on the scenario suite | ≥ 7 of 8 |
| Requirements coverage: share of seeded requirements captured | ≥ 90%, against the baseline |
| Unverified "done" claims | 0 |
| Process overhead on T0 and T1 tasks | ≤ 15% more wall-clock time than the baseline |
| Defects found before delivery, compared with the baseline | Higher, with a confidence interval reported |
| Beginner comprehension: a post-task quiz on what was built and why | Better than the baseline |

## 8. Constraints

- **No hosted dependency.** Works offline except for research steps and the user's agent's own model access.
- **Plain text.** All artifacts are plain text (Markdown, YAML, JSON) under version control.
- **Optional integrations.** Every integration is optional and degrades with disclosure.
- **Licence:** MIT, matching Loom. Third-party content is quoted only within fair use, with attribution.
- **Name.** "Softrune" is a working name. Trademark and domain clearance is outstanding.

## 9. Open product questions

Tracked in [`ARCHITECTURE.md`](ARCHITECTURE.md) §12. The ones with product impact:

1. Should guided mode be the default for everyone until the user changes it, or should Softrune infer experience from the first exchange?
2. How much of the knowledge base should be visible to users, for example as a browsable site, against being used only by agents?
3. Should the delivery summary be published (for example as a shareable page) or stay local only?
