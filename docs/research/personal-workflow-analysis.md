# Personal workflow analysis

**Source A of four.** This document reports what one experienced AI-assisted developer (the product owner) actually did across 589 recorded coding-agent sessions, and which of those behaviours are candidates for Softrune. It is research input, not a specification. Every pattern here must be independently validated (see [`senior-engineering-practices.md`](senior-engineering-practices.md) and [`../knowledge-provenance.md`](../knowledge-provenance.md)) before it becomes a Softrune recommendation.

- **Analysed:** 2026-12-14
- **Archive:** a local Agent Archaeology 0.4.0 export (format `agent-archaeology-archive` v1), redaction on, created 2026-12-14
- **Scope of the claim:** every count below comes from a full-corpus scan. Every qualitative judgement comes from a stratified sample of 56 sessions. The full corpus was *not* read by a human or a model end to end.

## 1. Privacy handling

- The archive was processed only on the owner's Mac. No archive content was sent to any external AI service, search provider or indexing service. The web research for the other sources ran separately and used generic queries only.
- Nothing from the archive is committed to this repository except aggregate counts and generalised descriptions. No prompts are quoted, and no client names, people, paths, credentials or attachments appear.
- Session references use public sample codes (`S0`–`S55`). The mapping from code to archive session, the aggregate scan output and the analysis scripts are kept outside the repository, in a private local research folder.
- The archive itself was opened read-only and was not modified. An older archive folder from an earlier exporter version was not opened.
- Redaction in the archive is heuristic. The sample contained at least one plaintext password typed into a prompt, so this analysis assumes the archive contains secrets.

## 2. What the archive contains

| Provider | Sessions indexed | Analysable conversations | Not analysable | Period of use |
|---|---:|---:|---|---|
| Cursor | 325 | 138 | 186 empty drafts, 1 metadata-only | May 2025 – May 2026 |
| Antigravity | 115 | 13 (9 complete, 4 partial) | 100 encrypted (opaque), 2 metadata-only | Jul 2026 – Nov 2026 |
| Claude Code | 149 | 48 top-level sessions | (101 more are subagent transcripts, used for delegation analysis) | Nov 2026 – Dec 2026 |
| **Total** | **589** | **199** | | |

Corpus measured over the 199 conversations:

- 2,754 user prompts: 1,777 in Cursor, 903 in Claude Code and 74 in Antigravity.
  - The Cursor figure includes 228 prompts stored outside Cursor's visible thread. These are probably turns Cursor dropped from view after summarising, which the exporter flags with `in_active_thread: false`.
  - Text the tool itself inserted was excluded: system reminders, slash-command echoes, compaction summaries and interruption markers.
- 46 distinct project folders.
- Prompt length: median 91 characters, 90th percentile 652, 99th percentile about 10,800, longest about 53,700. 89 prompts were over 2,000 characters.

### Important bias warnings

1. **Tool eras, not tool comparison.** The three tools were used one after another, with almost no overlap. Any difference between providers is confounded with time, project mix and the owner's growing experience. This analysis does not rank the tools.
2. **Antigravity is under-represented.** 100 of its 115 sessions are encrypted on disk, so the Antigravity era is seen through only 13 conversations.
3. **Cursor tool counts are inflated.** Most Cursor tool-call records sit outside the visible thread and include duplicates. For example, 8 subagent calls are in visible threads against 355 in all records, and 156 to-do updates against 2,442. Cursor figures are therefore reported as *the number of sessions in which something happened*, never as call totals.
4. **One developer.** Everything here is personal practice from a mainly freelance and agency context: client web and mobile apps, landing pages, deployments to small VPS hosts. It is not evidence about teams.

## 3. Method

1. **Full-corpus quantitative scan.** One pass over every `messages.jsonl` in the 303 sessions that have one. It measured:
   - prompt lengths and structure: headings, lists, pasted briefs;
   - keyword families: planning, specification, testing, verification, security, design, deployment, corrections, continuation;
   - tool-call names;
   - shell commands, by class: test, build, type-check, lint, install, git commit, push, branch and worktree, deploy, screenshot, security-marker greps;
   - writes to project-artifact files: `CLAUDE.md`, `AGENTS.md`, `tasks.md`, `PRD.md`, `DESIGN.md`, `HANDOVER.md` and others;
   - skill and subagent invocations.

   Keyword matches are proxies. A prompt containing "test" is not necessarily a testing request.
2. **Stratified qualitative sample (56 sessions).**
   - Quotas: 20 Claude Code, 24 Cursor, 12 Antigravity.
   - Within each provider, sessions were ordered by date and split into three time strata. The largest session in each stratum was always included, the rest were drawn with a fixed seed, and no project contributed more than three sessions.
   - From each session these were read: the first three prompts, prompts that began as corrections, and the last prompt. They were read as truncated text alongside the session title, with headings extracted from long briefs.
   - Assistant turns were inspected only for delegation and worktree mechanics, not read in full.
3. **Artifact census.** A file-existence and line-count pass over the owner's local project folders, to see which instruction and planning files exist outside the transcripts. Contents were not copied.
4. **Classification.** Each candidate pattern was labelled as one of:
   - deliberate method: recurring across projects and eras, and the user initiated it or maintained it;
   - habit: recurring, but with no sign of intent or benefit;
   - corrected behaviour: the user pushed back on it;
   - tool-generated: the agent or tool produced it, not the user.

Not done: no sentiment analysis, no outcome scoring of sessions (the archive has no reliable success signal), and no reading of attachments.

## 4. Findings

Each pattern lists the evidence, its classification, the validation status against the other sources, and a Softrune disposition. *Recommend* means it becomes a knowledge candidate. *Adapt* means a modified version does. *Reject* means it is not adopted.

### P1. Long written mission briefs for substantial work

- **Description:** Large pieces of work start with one long, structured brief. It has headings for vision, scope, constraints, rules, deliverables and acceptance criteria, and often includes a whole product requirements document. Short imperatives then follow.
- **Evidence:**
  - 76 prompts over 2,000 characters (excluding tool boilerplate): 65 in Cursor, 7 in Claude Code, 4 in Antigravity.
  - 53 pasted briefs in 23 Claude Code sessions, up to about 30,000 characters.
  - Recurring brief headings include product vision, current problems, general rules, task roadmap, design direction, acceptance criteria, typography and performance.
  - Sample sessions: S23, S33, S34, S41, S52.
- **Classification:** deliberate method, present in all three eras.
- **Benefits:** front-loads intent and constraints, which reduces clarification rounds and gives the agent a stable reference.
- **Limitations:**
  - Briefs were sometimes re-pasted mid-session to reassert requirements (S34), which suggests the agent lost track of the brief.
  - Briefs also mix requirements, architecture and process rules into one document.
- **Validation:** consistent with requirements-engineering practice (written requirements, acceptance criteria) and with vendor guidance to give agents specific, verifiable goals. Independent sources favour *separating* requirements, design and tasks (spec-driven tools, design docs) over one combined brief.
- **Disposition:** **Adapt.** Softrune's Discover and Define stages should *produce* a brief and a requirements document *with* the user, then keep them as files the agent re-reads. Beginners should not have to write 30,000-character prompts.

### P2. Role-play directives ("You are an elite senior …")

- **Evidence:** 10 prompts in total. 8 are from Cursor in March–April 2026 and 2 from Claude Code in November–December 2026. All are the opening line of a long brief (S25, S33, S41).
- **Classification:** habit, declining over time. Later briefs keep the structure and drop most of the persona.
- **Validation:** vendor guidance on agent prompting stresses context, constraints and verification criteria. Evidence that personas improve coding output is weak.
- **Disposition:** **Reject** as a recommendation. Softrune prompt templates state the objective, context, constraints and the evidence of done, not a persona.

### P3. Plan first, then implement, with explicit approval

- **Evidence:**
  - Cursor plan mode was used in 20 sessions. 28 prompts are Cursor's own "Implement the plan as specified…" boilerplate (tool-generated).
  - In Antigravity, an implementation plan was approved through comments on the plan in 3 sessions.
  - In Claude Code, the agent asked structured clarification questions in 23 sessions. Formal plan mode appears in only 2.
- **Classification:** deliberate method. The *mechanism* is tool-generated; *choosing* it is the user's.
- **Validation:** strong agreement. Explore → plan → implement → verify is the core loop in Anthropic's Claude Code guidance. Plan and artifact review are first-class in Cursor and Antigravity, and spec-driven tools build on the same idea.
- **Disposition:** **Recommend**, scaled to complexity: plans are mandatory from tier T2 upward (see [`../WORKFLOW_MODEL.md`](../WORKFLOW_MODEL.md)).

### P4. Living task file with phases, dates and evidence

- **Evidence:**
  - `tasks.md` exists in 25 project folders.
  - In the largest one, phases are marked done with dates, items are checked off (247 done, 18 open), and each phase records *how* it was verified: which commands passed and how many packages type-checked.
  - It also opens with a "Start here (read before building …)" section.
  - Cursor to-do lists appear in 31 sessions.
- **Classification:** deliberate method.
- **Validation:** agrees with incremental delivery and small-batch research, and with vendor guidance to keep progress notes outside the context window for long tasks.
- **Disposition:** **Recommend** as the default task artifact for tier T2 and above. Each task carries acceptance criteria and a verification record.

### P5. Resumable sessions and handover notes

- **Evidence:**
  - 20 prompts ask where work stopped or what is next (S2, S7, S12).
  - `HANDOVER.md` exists in 6 projects.
  - Work is continued across accounts and tools.
- **Classification:** deliberate method that answers a real pain: context lost between sessions.
- **Validation:** agrees with context-engineering guidance on structured notes and compaction, and with handover practice in engineering teams.
- **Disposition:** **Recommend.** Softrune keeps a machine-readable state file and a short human-readable status. Every session starts by reading them (see [`../ARCHITECTURE.md`](../ARCHITECTURE.md) §5).

### P6. Persistent project instructions as "working notes"

- **Evidence:**
  - `CLAUDE.md` exists in 19 projects and `AGENTS.md` in 24. In 1 project they are identical; in 12 they differ.
  - The well-developed files share a shape: current state, layout, how to run it, conventions, gotchas already hit, testing.
  - Sizes range from 1 line to 752 lines; four files exceed 200 lines.
- **Classification:** deliberate method for the content. The size is incidental.
- **Validation:**
  - The section shape agrees with official guidance: commands, conventions and gotchas.
  - The very long files contradict vendor advice to keep always-loaded instructions short and push detail into on-demand skills or references.
  - Maintaining two diverging files is a known drift risk.
- **Disposition:** **Adapt.** Keep the section shape, with a size budget for the always-loaded file. Use one canonical `AGENTS.md`, with `CLAUDE.md` importing it, and move procedures into skills.

### P7. Screenshot-driven UI feedback

- **Evidence:**
  - 173 prompts carry screenshots, mostly with short corrective instructions (S1, S2, S20, S31).
  - The Claude Code era adds agent-driven browser checks: browser-automation tools in 16 of 48 sessions, and prompts asking to test across laptop, tablet and phone widths.
- **Classification:** deliberate method.
- **Validation:** agrees with visual-review practice and with Loom's premise that agents need real screenshots, captured at true device widths, to judge their own work.
- **Disposition:** **Recommend**, delegated to Loom where it is available (see [`../LOOM_INTEGRATION.md`](../LOOM_INTEGRATION.md)).

### P8. Paste the failure, say "fix"

- **Evidence:** 167 prompts point at a range of terminal output and say little more than "fix" (S25, S35, S39). Pasted stack traces and logs are common.
- **Classification:** habit. It works for shallow errors.
- **Benefits:** fast.
- **Limitations:** no hypothesis, no reproduction, no regression test. Several sessions loop on "still the same" (S21).
- **Validation:** debugging literature recommends reproducing first, changing one thing at a time and confirming the fix, and adding a regression test where feasible.
- **Disposition:** **Adapt.** Softrune's debugging skill accepts the pasted failure but runs a reproduce → hypothesise → fix → prove loop, scaled to severity.

### P9. Corrections reveal what agents get wrong

- **Evidence:** 42 prompts begin as corrections and 12 ask for a revert. Recurring causes in the sample:
  - The agent ignored an established theme or design system and invented a new one (S21).
  - It changed something outside the requested scope (S28, S31).
  - It misread a negative instruction (S31).
  - It deferred a step the user expected done now (S10).
- **Classification:** corrected behaviour on the agent's side.
- **Validation:** matches published failure modes: scope creep, ignoring conventions, over-eager edits.
- **Disposition:** **Recommend** these Softrune guards:
  - conventions are discovered before UI or code is written;
  - the change scope is stated before editing;
  - diffs are checked against the stated scope at review.

### P10. Very short continuation prompts

- **Evidence:** 164 prompts are "continue", "yes", "proceed", "go ahead" or similar, across 67 sessions. The median prompt is 91 characters.
- **Classification:** habit, and a signal: the agent stopped to ask when it could have continued, or the user is approving a plan.
- **Validation:** autonomy guidance distinguishes reversible steps, which need no stop, from consequential ones, which do.
- **Disposition:** **Adapt.** Softrune's risk model (see [`../AUTONOMY_AND_SAFETY.md`](../AUTONOMY_AND_SAFETY.md)) should cut needless stops on low-risk steps and keep them for consequential actions.

### P11. Verification by running the toolchain

- **Evidence:** shell commands across the corpus include:
  - type-checking about 3,500 times and builds about 4,450 (both inflated for Cursor);
  - linting about 2,000 times;
  - test runners about 1,100 times;
  - browser automation and screenshot commands.

  Test runners appear in 28 of 48 Claude Code sessions, 17 of 138 Cursor sessions and 3 of 13 Antigravity sessions. Type-check or build appears in 33, 51 and 7 respectively.
- **Classification:** deliberate in the later era. Test execution became much more common over time; the cause cannot be separated from tool defaults (see bias warning 1).
- **Validation:** strong agreement. Vendor documentation and practitioners treat tests, type-checks and builds as the agent's oracle.
- **Disposition:** **Recommend.** Softrune's quality gates require *executed* evidence (see [`../WORKFLOW_MODEL.md`](../WORKFLOW_MODEL.md) §6).

### P12. Commit, push and deploy directly from the session

- **Evidence:**
  - Commits in 34 of 48 Claude Code sessions.
  - 79 prompts combine commit and/or deploy ("commit and deploy", "yes deploy it").
  - The user rebuked an agent for *waiting* to deploy (S10).
  - Production deploys and server changes run from sessions (S11, S19, S22).
- **Classification:** deliberate personal practice in a solo-maintainer context.
- **Validation:**
  - Continuous delivery research favours small, frequent releases.
  - Release-engineering practice, and every agent vendor's safety guidance, treat production deploys and credential changes as actions that need explicit, informed approval and a rollback path.
- **Disposition:** **Context-specific.**
  - Softrune supports fast delivery, but deploys are high-risk actions that need approval (see [`../AUTONOMY_AND_SAFETY.md`](../AUTONOMY_AND_SAFETY.md)).
  - A project may pre-authorise them in writing.
  - The default for beginners is to ask.

### P13. Delegation to subagents, and to parallel worktrees for large builds

- **Evidence:**
  - Claude Code subagents were launched in 17 of 48 sessions, with 101 subagent transcripts. Types: general-purpose 49 and Explore 15, plus web-fetch, design finish-reviewer and documenter.
  - Many ran in the background, named by wave or by task ("Wave 1: marketing site", "Task 8.1 …").
  - `git worktree add` ran 18 times and `remove` 9 times.
  - Worktree sessions resumed a build "according to the PRD" and fanned out dashboards "in parallel" (S7).
  - Cursor used read-only explore subagents to audit code before planning.
- **Classification:** deliberate method, and recent (Claude Code era).
- **Validation:**
  - Vendors document subagents for context isolation and worktrees for parallel sessions.
  - Practitioners report gains for independent work and coordination costs for coupled work.
  - The brief's own worktree criteria match this.
- **Disposition:** **Recommend, conditionally.** Use read-only explore subagents freely. Use parallel worktrees only when [`../WORKFLOW_MODEL.md`](../WORKFLOW_MODEL.md) §8's independence test passes.

### P14. Independent review of design work, through Loom

- **Evidence:**
  - Loom skills invoked in 14 sessions: workflow and capture 7 each, learn 1.
  - The design finish-reviewer subagent ran 6 times and the documenter 4.
  - `DESIGN.md` in 7 projects and `PRODUCT.md` in 8.
- **Classification:** deliberate method, built into the owner's own tooling.
- **Validation:** agrees with code-review practice, where an author should not be the only reviewer, and with reported self-evaluation bias in models.
- **Disposition:** **Recommend.** Independent review is a gate for design work and for high-risk code. In agents without subagents, the review is a separate pass and is disclosed as such.

### P15. Security pre-checks before running code

- **Evidence:** about 53 shell commands grep for known malware markers, after a supply-chain incident on the owner's machine. Global agent instructions require scanning configs before running third-party projects.
- **Classification:** deliberate method, triggered by an incident.
- **Validation:** agrees with NIST SSDF (protect the software and the build environment) and with published research on malicious packages and package names hallucinated by models.
- **Disposition:** **Recommend** a generalised form: inspect before executing unfamiliar code, pin dependencies, and ask before installing.

### P16. Context injected by pasting conversations and documents

- **Evidence:** 14 prompts paste chat transcripts from clients or colleagues as requirements (S18, S52). Bug sheets, store-review rejections and app-store field limits are pasted verbatim (S46, S54).
- **Classification:** habit. Effective, but the requirement never gets written down anywhere durable.
- **Disposition:** **Adapt.** Softrune's discovery skill should turn pasted stakeholder messages into requirement entries with their origin noted, and keep the raw text out of the repository.

### P17. Secrets typed into prompts

- **Evidence:** at least one sampled session sets server passwords in a prompt. The archive's redaction changed 23,405 values in total.
- **Classification:** risky habit.
- **Validation:** contradicts secure-development guidance.
- **Disposition:** **Reject**, and guard against it. Softrune steers credentials to environment variables or secret stores, never writes them to project artifacts, and warns when a prompt appears to contain one.

### P18. Research before deciding

- **Evidence:** web fetch and search tools in the Claude Code era: 217 fetches and 46 searches. Cursor web search appears in many sessions.
  - Typical uses: "probe" and "check" requests that compare host prices, verify app-store rules or read platform documentation (S3).
- **Classification:** deliberate method.
- **Validation:** agrees with prefer-primary-sources guidance.
- **Disposition:** **Recommend.** This is the Research stage, triggered by unknowns rather than run by default.

## 5. Practices that were *not* observed (or barely)

These are important for honesty. Softrune should not claim it is codifying the owner's habit for any of them.

- **Architecture decision records:** `DECISIONS.md` exists in 1 project. No ADR series was found.
- **Explicit acceptance criteria in prompts:** 5 prompts. Acceptance criteria live in some long briefs but are rare in day-to-day prompts.
- **Accessibility requests:** 6 prompts mention accessibility, WCAG or ARIA.
- **Cursor project rules (`.cursor/rules`):** none found in project folders.
- **Formal code review of non-design changes:** rare. Review happened mostly for design work, through Loom.
- **Test-first development:** no evidence that tests were written before implementation.
- **Planning-document writes from the agent:** writes to `tasks.md`, `PRD.md` and `ARCHITECTURE.md` within sessions are rare (single digits). Most such files appear to have been created in sessions this archive does not cover, by other means, or by Antigravity's plan and walkthrough artifacts (`implementation_plan.md` 9, `walkthrough.md` 10).

Softrune should add these practices because independent sources support them, not because the owner did them. They are labelled accordingly in [`../knowledge-provenance.md`](../knowledge-provenance.md).

## 6. How the practice evolved

Read across the three eras, with the caveats in §2:

1. **Cursor (2025–early 2026):** conversational, screenshot- and error-driven iteration. Role-play directives and very long briefs, then plan mode.
2. **Antigravity (mid-2026):** plan artifacts approved before execution. PRDs pasted in full. Store-submission and deployment work.
3. **Claude Code (late 2026):** heavier delegation (background subagents, worktrees, waves of tasks), agent-run browser verification, skills (Loom, deployment, design), explicit security pre-checks and resumable task files.

The direction is towards more structure *outside* the prompt: in files, skills, subagents and checks. Softrune's architecture follows the same direction.

## 7. Limits of this analysis

- **Outcomes:** no session was scored for whether the software was good. Recurrence is not success.
- **Assistant turns:** read only for delegation mechanics, not in full.
- **Antigravity:** only 13 conversations were readable.
- **Keywords:** keyword families over-count. For example, "fix" matches far more than debugging requests.
- **Archive coverage:** the archive covers three tools on one machine. Work done in other tools, or on other machines, is invisible.
