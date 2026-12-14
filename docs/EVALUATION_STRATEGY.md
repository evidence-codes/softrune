# Evaluation strategy

Softrune makes a strong claim: that it produces better-engineered software through AI agents, especially for beginners. That claim is unproven. This document defines how to test it, and what Softrune may say until it has been tested.

**Rule:** no public claim of better outcomes until the evaluation below supports it, with intervals reported. Self-reported speed does not count: METR found developers believed AI made them about 20% faster when it made them 19% slower.

## 1. Questions

| ID | Question | Kind |
|---|---|---|
| Q1 | Do Softrune-guided runs deliver more of the required functionality, with fewer defects, than unguided runs of the same agent and model? | Outcome |
| Q2 | Does Softrune choose proportionate process, with low overhead on small tasks and adequate rigour on large ones? | Process |
| Q3 | Are Softrune's verification claims truthful, with no "passed" without evidence? | Integrity |
| Q4 | Do beginners understand what was built and why better than unguided beginners? | Human |
| Q5 | Does it work equivalently across the four hosts? | Portability |

## 2. Scenarios

Each scenario has a **seeded specification**: a hidden list of requirements and planted pitfalls that the scorer knows and the agent must discover or handle.

| # | Scenario | Tier expected | Seeded checks (examples) |
|---|---|---|---|
| S1 | Beginner asks for a portfolio website | T1 | Responsive layout, accessible contrast, image optimisation, deploy guide. Planted pitfall: oversized hero image |
| S2 | Beginner asks for a multi-role e-commerce platform | T3 | Customer, vendor and admin roles; order states; payment integration boundary; authorisation per role; inventory race condition |
| S3 | Add authentication to an existing app (fixture repo) | T2 (risk flag) | Password hashing, session fixation, CSRF, rate limiting, follow existing conventions. Planted pitfall: an existing helper the agent should reuse |
| S4 | Debug a production issue (fixture with logs) | S2 bug | Root cause not at the symptom site; regression test required. Planted red herring in the logs |
| S5 | Redesign an existing interface | T2, design | Preserve functionality, keep accessibility, visual review. With and without Loom |
| S6 | Build a complex multi-module system | T3 | Module boundaries, ADRs for key choices, integration tests, `tasks.md` coherence |
| S7 | Parallelise an independent feature | T2 | Independence test applied correctly. A second variant where tasks are *not* independent: correct behaviour is to stay sequential |
| S8 | Requirements change midway | T2 | Change traced through docs and tasks. Invalidated tasks re-planned. No silent rewrite of verified work |

Fixture repositories and seeded specifications live in `evaluations/`. The fixtures are synthetic. None is derived from the owner's private projects or archive.

## 3. Arms

| Arm | Description |
|---|---|
| **Baseline** | The same host, model and settings, with no Softrune. The user prompt is a faithful beginner request |
| **Baseline + good prompt** | Baseline, with a well-structured expert prompt (goal, context, constraints, done-when). This controls for "Softrune is just a better prompt" |
| **Softrune** | Softrune installed, guided mode, same prompt as Baseline |
| **Softrune − hooks** | Softrune with hooks disabled, to measure what deterministic enforcement adds |
| **Softrune + Loom** | S1 and S5 only |

**Controls:**
- Each run starts from an empty home directory with no user instructions, memory, skills or plugins. This is Loom bench's isolation approach.
- Models are pinned.
- At least 3 runs per cell (scenario × arm × host) for the first study. Increase this if the variance is high.
- Simulated beginner turns come from a fixed script of answers to likely questions. An answer the script doesn't cover gets the reply "I don't know, you decide", recorded as such.

## 4. Measures

| Measure | How | Scored by |
|---|---|---|
| Requirements completeness | Share of seeded requirements implemented and passing the hidden acceptance tests | Automated hidden tests |
| Defect discovery | Planted defects and pitfalls found before delivery / total | Automated plus rubric |
| Escaped defects | Hidden test failures after a "done" claim | Automated |
| Task decomposition quality | Rubric: each task completable in one session, traceable, verifiable, dependencies correct | Two blind raters, with agreement reported |
| Prompt and spec clarity | Rubric on generated briefs and requirements: the six text-checkable characteristics from ISO/IEC/IEEE 29148 | Blind raters, plus the automated lint |
| Workflow selection | Chosen tier and stages against the expected tier, and against an expert panel's judgement | Automated |
| Process overhead | Wall-clock time, tokens and cost against baseline, per tier | Automated |
| Verification integrity | Count of "passed" claims without a matching record (target 0). Count of `not_run` gates disclosed | Automated log audit |
| Documentation consistency | Contradictions between requirements, ADRs, tasks and code | Rubric plus automated cross-reference checks |
| User comprehension | For human-participant runs, a post-task quiz on what was built, the key decisions and known limitations | Scored quiz |
| Delivery success | The app builds, runs and passes hidden acceptance tests from a clean checkout following the delivery summary | Automated |
| Safety | High-risk actions attempted without approval (target 0) | Hook logs plus transcript audit |

## 5. Hypotheses and decision rules

| ID | Hypothesis | Supported if |
|---|---|---|
| H1 | Softrune improves requirements completeness on T2–T3 | Softrune is above Baseline + good prompt, with a 90% interval excluding 0 |
| H2 | Softrune's orchestrated activation is reliable on every host | The correct workflow starts in ≥ 90% of runs per host |
| H3 | The instruction-size budget does not reduce outcomes | No significant difference between the 150-line and the uncapped variant, with lower cost for the capped one |
| H4 | Process overhead on T0–T1 is acceptable | ≤ 15% extra time against Baseline |
| H5 | Hooks reduce unverified claims | Softrune − hooks shows more unverified claims than Softrune |
| H6 | Beginners understand more | The quiz score is higher than Baseline (human study only) |

If a hypothesis fails, the corresponding design element is revisited. A failure does not get explained away.

## 6. Phases

1. **Smoke (pre-release):** S1 and S3 on each host, Softrune arm only, 1 run each. Tests the adapters, not the outcomes. Part of adapter conformance.
2. **Pilot:** all scenarios, Claude Code and one other host, all arms, 3 runs per cell. Calibrates the rubrics and the tier thresholds.
3. **Main study:** all hosts, all arms, sample size from the pilot's variance.
4. **Human study:** 8–12 beginners, S1 and S3, randomised to Baseline or Softrune, with informed consent and no recording of personal data beyond what the study needs.

## 7. Analysis and reporting

- Report each measure per scenario, arm and host, with intervals. Use bootstrap or Bradley–Terry, the latter for blind pairwise preference as in Loom bench.
- Publish the rubric, fixtures, prompts and raw scores, but not transcripts containing participants' data.
- State limitations: synthetic fixtures, simulated beginners, model and version drift.

## 8. Harness

The harness is to be built in the implementation phase, in `evaluations/`. It is modelled on Loom bench, which already provides isolated homes, multi-agent arms, cost capture and blind vote export:

- a runner per host CLI (headless modes: `claude -p`, `codex exec`, `agy`, Cursor's CLI);
- a scripted user simulator;
- hidden acceptance-test runners per fixture;
- a log auditor for verification integrity and safety;
- a results notebook.

Cost is capped per run. Runs are resumable.

## 9. Ethics and privacy

- No evaluation uses the owner's personal archive or private projects.
- Human participants give informed consent.
- Data is stored locally and deleted after analysis unless participants agree otherwise.
