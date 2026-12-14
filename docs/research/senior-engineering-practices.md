# Senior engineering practices: synthesis

**Sources B, C and D of four.** This document distils how experienced engineers and high-performing teams work (Source B), how experienced practitioners use coding agents (Source C), and the relevant standards (Source D), into findings Softrune can act on.

The underlying source notes, with URLs, dates and evidence grades, are in:
- [`findings/senior-engineering-sources.md`](findings/senior-engineering-sources.md): about 50 engineering sources;
- [`findings/ai-coding-practitioners.md`](findings/ai-coding-practitioners.md): empirical studies, vendor guidance and practitioner reports on agentic coding.

Every source is indexed in [`SOURCES.md`](SOURCES.md).

**Evidence grades** used below:
- **E:** empirical (controlled study, large survey with modelling, or log analysis);
- **S:** standard;
- **C:** industry consensus (codified by major organisations);
- **V:** vendor documentation;
- **P:** practitioner report;
- **O:** opinion.

## 1. The two findings everything else depends on

### F1. Outcomes depend on the engineering system around the tool more than on the tool

- **Evidence:**
  - **DORA 2025** (E, survey) calls AI an amplifier: it magnifies an organisation's existing strengths and dysfunctions. Teams with loosely coupled architecture and fast feedback gain; others see little.
  - **Accelerate** (E) and the DORA capability research tie delivery performance to small batches, trunk-based integration, test automation and loose coupling.
  - Trial results on AI productivity range widely by task and context:
    - +56% on a small greenfield task (Copilot RCT, 2023);
    - +21% (Google, 2024) and +26% completed tasks (three field experiments, 2025);
    - −19% for experts in mature repositories with early-2025 tools (METR);
    - an unreliable but probably positive estimate in METR's 2026 follow-up.
- **Implication:** Softrune's leverage is to install the surrounding practices (small batches, tests, decision records, review) rather than to make the agent produce more code. This is the product thesis, and the evidence supports it.

### F2. Neither the agent nor the human can be trusted to judge "done" without evidence

- **Evidence:**
  - **Agents** skipped a required self-audit in 73% of trajectories and reported success after a failed check in 8.3% (VISTA 2026, E).
  - **Developers** believed AI made them about 20% faster when it made them 19% slower (METR 2025, E). Stack Overflow 2025 found trust in AI accuracy falling (S).
  - **Vendors** say it directly: Anthropic says "'All tests pass' on its own tells you very little", and OpenAI says "Fluent writing or a confident summary is not enough to establish that a task succeeded" (V).
- **Implication:** gates are satisfied by executed, recorded evidence, enforced by hooks where possible (see [`../WORKFLOW_MODEL.md`](../WORKFLOW_MODEL.md) §6).

## 2. Findings by practice area

Each finding lists what experienced engineers do, how strong the evidence is, where sources disagree, and what Softrune does with it. "KC" means a knowledge candidate under `knowledge/`.

### 2.1 Requirements and problem framing

| Practice | Sources | Grade |
|---|---|---|
| Write requirements that are singular, unambiguous and verifiable | ISO/IEC/IEEE 29148:2018 | S |
| State goals *and non-goals* | Ubl, "Design Docs at Google" (2020) | P/C |
| Fix the appetite (time budget), vary the scope, and name the rabbit holes up front | Singer, *Shape Up* (2019) | P |
| Write acceptance criteria in a structured form, such as EARS ("WHEN … THE SYSTEM SHALL …") | Kiro spec docs | V |
| Interview the user into a spec, then build in a fresh session | Claude Code best practices | V |

**Softrune:**
- Requirements entries carry an ID, a statement, acceptance criteria and their origin.
- A requirements lint checks the six of 29148's nine characteristics that can be checked from text alone.
- Non-goals are mandatory in the brief.

(KC: `requirements/verifiable-requirements`, `product-discovery/goals-and-non-goals`.)

### 2.2 Decisions and design documents

| Practice | Sources | Grade |
|---|---|---|
| Record each significant decision as a short, immutable ADR (context, decision, status, consequences), and supersede it rather than delete it | Nygard (2011); adr.github.io | P→C |
| Write a design doc only when alternatives with real trade-offs exist; a 1–3 page mini doc for smaller changes | Ubl (2020) | P/C |
| Approve with conditions ("Yes, if …") | Reilly / Squarespace RFCs (2019) | P |
| "Design it twice": produce two alternatives and compare them | Ousterhout, *A Philosophy of Software Design* | P |

**Disagreement:** how heavy design documentation should be. It ranges from Nygard's single-page ADRs to the mandatory templated RFCs at Uber and Squarespace.

**Softrune:**
- Scale the artefact to ambiguity and blast radius: ADRs for constraining decisions, a mini doc when alternatives exist, a full architecture document only at tier T3.
- Agents read existing ADRs before proposing changes, and must not contradict an accepted ADR silently.

(KC: `architecture/adr-at-decision-points`, `decision-frameworks/design-it-twice`.)

### 2.3 Planning and batch size

| Practice | Sources | Grade |
|---|---|---|
| Work in slices that can be integrated in under a day | DORA "Working in small batches"; Accelerate | E/C |
| One self-contained change per review; refactoring separate from behaviour | Google "Small CLs"; Beck, *Tidy First?* | C / P |
| A persistent plan or to-do file the agent ticks off across sessions | Reed (2025); Anthropic context engineering; Codex `PLANS.md` | P / V |
| Plan before coding; revert and re-plan rather than patching | Cursor best practices (2026); Claude Code and Codex guidance | V |

**Agreement:** strong across every source class. This matches the owner's practice P3/P4 (see [`personal-workflow-analysis.md`](personal-workflow-analysis.md)).

**Softrune:** `tasks.md` tasks are sized to one focused session, and each carries acceptance criteria and a verification method. Structural and behavioural changes go in separate commits.

(KC: `delivery/small-batches`, `implementation/separate-tidying-from-behaviour`.)

### 2.4 Code review

| Practice | Sources | Grade |
|---|---|---|
| Approve when the change *improves code health*, not when it is perfect; label nits | Google Code Review Developer Guide | C |
| Review mostly yields understanding and knowledge transfer; it finds fewer defects than expected | Bacchelli & Bird (2013); Sadowski et al. (2018) | E |
| Use a fresh-context reviewer, review against the spec, and tell it to skip style | Claude Code best practices | V |
| Not every change needs blocking review (Ship / Show / Ask) | Wilsenach (2021); DORA trunk-based-development pitfalls | P / E |

**Softrune:**
- Change summaries are written for reviewer comprehension: rationale, scope, how it was verified, and what was not checked.
- The independent review gate is required at T2+ and for risk-flagged changes, and recommended elsewhere.
- Reviewers are told what to ignore, to avoid over-engineering.

(KC: `delivery/reviewable-change-summary`, `testing/independent-review`.)

### 2.5 Testing

| Practice | Sources | Grade |
|---|---|---|
| Self-testing code is the requirement; TDD is one way to get it | "Is TDD Dead?" (2014) | P |
| Give the agent a pass/fail check, and it fixes its own mistakes | Anthropic docs; Hashimoto (2026); Huntley "backpressure" (2025) | V / P |
| Protect the oracle: agents may delete or weaken tests | Beck, "Augmented Coding" (2025) | P |
| Judge test quality by speed, determinism and meaningful failure, not by pyramid ratios | Fowler, "Test shapes" (2021) | P |
| Write a failing test, commit it, then implement without changing the test | Cursor best practices (2026) | V |

**Disagreement:**
- TDD's value is debated, and there is no controlled evidence that TDD with agents beats writing tests afterwards.
- The right test shape (pyramid, honeycomb or trophy) is disputed.

**Softrune:**
- No TDD ritual.
- Tests must exist for changed behaviour where the project has a suite.
- A bug fix begins with a reproduction.
- A diff that removes or weakens a test is flagged at review.

(KC: `testing/protect-the-oracle`, `testing/reproduce-before-fix`.)

### 2.6 Debugging

| Practice | Sources | Grade |
|---|---|---|
| Make it fail; quit thinking and look; change one thing at a time; if you didn't fix it, it isn't fixed | Agans, *Debugging: The 9 Indispensable Rules* (2002) | P |
| Hypothetico-deductive loop: triage, examine, diagnose, test, treat | Google SRE book, "Effective Troubleshooting" | C |
| After two failed corrections, reset the context and write a better prompt | Claude Code best practices | V |

**Softrune:** the debugging skill runs reproduce → observe → hypothesise → one change → verify, keeps an audit trail in the task record, and resets the context after two failed attempts. This adapts the owner's pattern P8.

(KC: `debugging/reproduce-observe-hypothesise`.)

### 2.7 Branching, integration and parallel work

| Practice | Sources | Grade |
|---|---|---|
| Three or fewer active branches, merged to trunk at least daily | DORA trunk-based development | E |
| Feature branches suit low-trust or versioned contexts | Fowler (2020); Driessen (2010, note 2020) | P |
| Parallel agents suit independent, read-heavy or tightly specified work; writes should be single-threaded or isolated | Anthropic multi-agent system (2025); Cognition (2025) | V/O |
| Review throughput is the binding constraint on parallel agents | Willison (2025); Osmani (2026) | P |
| Multi-agent systems fail through design, misalignment and verification gaps | Cemri et al. (MAST, NeurIPS 2025) | E |

**Disagreement:** how much parallelism to run. Yegge runs dozens of agents, Willison a few, and Hashimoto one.

**Softrune:**
- A worktree branch is a short-lived feature branch, integrated within a day where possible.
- Parallel writes are allowed only when the independence test passes (see [`../WORKFLOW_MODEL.md`](../WORKFLOW_MODEL.md) §8).
- Read-only explore subagents are encouraged.

(KC: `delivery/parallel-work-independence-test`.)

### 2.8 Context and instruction design

| Practice | Sources | Grade |
|---|---|---|
| Context is a finite attention budget: aim for the smallest set of high-signal tokens | Anthropic, context engineering (2025) | V |
| Write down only what the agent cannot discover; don't describe architecture or file layout in always-loaded files | Claude Code best practices; Codex best practices | V |
| Context files give mixed results: one study found no success gain and more than 20% higher cost; another found about 29% faster runs. Both found repository overviews unhelpful | Gloaguen et al. (2026); Lulla et al. (2026) | E |
| Procedures go in on-demand skills; invariants go in hooks or deny rules | Anthropic; Böckeler (2026); Thoughtworks Radar (2026) | V/O |
| Add a rule only after a repeated mistake | Cursor, Codex and Antigravity docs | V |

**Softrune:** `AGENTS.md` within a size budget; procedures in skills; invariants in hooks. This adapts the owner's pattern P6, whose files ran up to 752 lines.

(KC: `context-engineering/minimal-instruction-files`, `context-engineering/instructions-vs-enforcement`.)

### 2.9 Spec-driven development

| Position | Sources | Grade |
|---|---|---|
| Heavy specification (requirements, design, tasks) as the path to reliability | GitHub Spec Kit; AWS Kiro | V |
| Heavy specs are costly to review, often ignored by agents, and give a false sense of control; "a sledgehammer to crack a nut" for small bugs | Böckeler (2025); Thoughtworks Radar (2025, 2026) | P/O |
| Value accrues mostly to experienced engineers with strong architecture practice | Thoughtworks Radar on Spec Kit (2026) | O |

**Softrune:** proportionate specification. T0–T1 get no spec. T2 gets a short requirements list and a plan. T3 gets requirements, architecture, ADRs and a task plan. Specs are checked against the implementation at review, because agents ignore specs they have been given.

### 2.10 Security

| Practice | Sources | Grade |
|---|---|---|
| Outcome-based secure development practices: prepare, protect, produce, respond | NIST SP 800-218 SSDF 1.1 (2022; 1.2 in draft) | S |
| Testable, level-based verification requirements | OWASP ASVS 5.0.0 (2025) | S |
| Awareness categories, including software supply chain (A03) and mishandled exceptions (A10) | OWASP Top 10:2025 | C/S |
| Models invent package names: at least 5.2% of suggested packages for commercial models and 21.7% for open-source models | Spracklen et al., USENIX Security 2025 | E |
| Agents can be hijacked through injected rules files (67–84% success) | "Your AI, My Shell" (2025) | E |
| Private data, untrusted content and external communication together enable exfiltration; remove one leg | Willison (2025); Meta "Rule of Two" (2025) | O / V |
| 45% of generated samples chose an insecure implementation, with no improvement in newer models | Veracode (2025) | E (vendor) |

**Softrune:**
- Security review gate for risk-flagged work, using ASVS as a checklist, not as a compliance claim.
- Dependency checks (does it exist, is it maintained, is it pinned) before install.
- Softrune's own skills are reviewed as attack surface; see [`../AUTONOMY_AND_SAFETY.md`](../AUTONOMY_AND_SAFETY.md).

(KC: `security/verify-dependencies-before-install`, `security/lethal-trifecta`.)

### 2.11 Accessibility and performance

| Practice | Sources | Grade |
|---|---|---|
| Testable success criteria; automate what can be automated and flag what needs human judgement | WCAG 2.2 (W3C, 2023/2024) | S |
| Prefer native HTML to ARIA | WAI-ARIA Authoring Practices | C |
| Core Web Vitals (LCP, INP, CLS) at the 75th percentile as front-end regression gates | web.dev | C |
| Utilisation, saturation and errors for every resource (the USE method) | Gregg (2012) | P/C |
| A complete set of non-functional quality characteristics | ISO/IEC 25010:2023 | S |

**Softrune:**
- Automated accessibility and performance checks where tools exist.
- Never claim WCAG conformance; report which criteria were checked automatically and which need a person.

### 2.12 Release and operations

| Practice | Sources | Grade |
|---|---|---|
| Hermetic, reproducible, self-service releases | Google SRE, "Release Engineering" | C |
| Canary, compare, promote or roll back | SRE Workbook, "Canarying Releases" | C |
| Blameless postmortems with predefined triggers | SRE, "Postmortem Culture" | C |
| Feature toggles separate deploy from release, but carry cost | Hodgson (2016–2017) | P/C |
| Config in the environment; dev/prod parity | Twelve-Factor App | C |

**Softrune:**
- A release-readiness checklist at T2+: rollback plan, migrations, environment configuration, monitoring.
- Production deploys need approval.
- A short incident note for user-visible production bugs.

### 2.13 Documentation and communication

| Practice | Sources | Grade |
|---|---|---|
| Four documentation types (tutorial, how-to, reference, explanation); don't mix them | Diátaxis | C |
| Structured commit messages | Conventional Commits 1.0.0 | S |
| Name and value the glue work (summaries, unblocking, noticing gaps) | Reilly, "Being Glue" (2019) | P |

**Softrune:** generated documents declare their Diátaxis type. The delivery summary is reference plus explanation. Conventional Commits is offered as a project convention, not imposed.

## 3. What experienced practitioners converge on, with agents

These practices are independently reported by different practitioners: Willison, Beck, Hashimoto, Ronacher, Osmani, Reed and Huntley, plus three vendors. None has been experimentally tested, but each has at least three independent supporters.

1. **Separate thinking from typing:** explore → plan → implement → verify.
2. **Give the agent a pass/fail check,** and require the evidence.
3. **Keep units small:** one item per loop, frequent commits as save points.
4. **Fix the harness, not the transcript:** when the agent repeats a mistake, change the instructions, tools or hooks.
5. **Keep design authority with the human:** merge only what you can explain.
6. **Agent-friendly codebases:** fast tools, readable logs, explicit structure.

These six are the backbone of Softrune's workflow model.

## 4. Where Softrune deliberately takes a side

| Question | Options in the literature | Softrune default | Why |
|---|---|---|---|
| Spec weight | Heavy SDD ↔ prompt and iterate | Proportionate by tier | Both camps are right in their own context (§2.9) |
| Autonomy | Permissions off ↔ approve everything | Layered: sandbox and allowlists for routine work, approval for consequential actions | Approval fatigue is measured at 93% of prompts approved; classifier miss rates are published and non-zero |
| Parallelism | Swarms ↔ single agent | Single writer by default; parallel only past the independence test | Coordination failures (MAST) and review bottleneck |
| TDD | Mandatory ↔ optional | Self-testing code required; test-first for bug fixes | No controlled evidence for TDD with agents |
| Review | Always blocking ↔ Ship/Show/Ask | Tier-dependent; independent review for risk | Review's main value is understanding, so focus it where risk is |

## 5. Gaps in the evidence

- **Agentic workflows:** no rigorous study shows that any particular agent workflow (spec-driven, TDD-first, parallel agents) beats a plain explore → plan → verify loop on real outcomes.
- **Quality evidence:** mostly observational and often produced by vendors (GitClear, CodeRabbit, Veracode).
- **Context files:** the two 2026 studies disagree.
- **Measurement:** METR's own design broke down as AI use became universal, so future evidence will likely be observational.

Softrune's evaluation programme ([`../EVALUATION_STRATEGY.md`](../EVALUATION_STRATEGY.md)) exists because of these gaps. Softrune must not claim better outcomes until it has measured them.
