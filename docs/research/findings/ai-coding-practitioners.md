> **Research note.** Compiled on 2026-12-14 by a research subagent working from public sources only. Facts are marked confirmed, unverified or not found. Pages were often read through a fetch-and-summarise tool, so check exact wording against the source before quoting. Synthesis and decisions are in the documents one level up.

# How experienced practitioners use AI coding agents: an evidence-graded review

Compiled 2026-12-14. Every source below was found and opened, or confirmed through search, during this review. Where a figure comes only from secondary coverage, the text says so. Sources I could not locate are left out.

**Evidence grades used**
- **E (empirical):** a randomized trial, a controlled experiment, a benchmark, or a large-scale observational dataset with a stated method.
- **S (survey):** a large self-report survey.
- **V (vendor):** vendor documentation or a vendor engineering write-up. These often include internal data that no one outside has checked.
- **P (practitioner report):** a first-hand account from an experienced engineer, usually n=1.
- **O (opinion/analysis):** commentary, frameworks, or a radar assessment.

---

## 1. Empirical evidence on productivity and quality

### 1.1 METR RCT on experienced open-source developers (2025): 19% slowdown
- **Source:** METR, "Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity", 10 Jul 2025. https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/ (paper: https://arxiv.org/abs/2507.09089)
- **Design:** 16 experienced developers worked 246 real tasks in mature repositories they knew well, about 5 years of prior experience on average. Each task was randomized to AI-allowed or AI-disallowed. The tools used were mainly Cursor Pro with Claude 3.5/3.7 Sonnet.
- **Finding:** Tasks took **19% longer** with AI (CI roughly +2% to +39%). Before the study, developers forecast a 24% speedup. Afterwards they still believed AI had sped them up by about 20%.
- **Limitations:** The sample was small, the developers were highly familiar with their code, the repositories had high quality bars, and the tools were early-2025. METR itself says the developers and repositories are not representative of most software work.
- **Grade:** E. This is the strongest design in the field, but its external validity is narrow.
- **Why it matters for workflow design:** The gap between perceived and measured speed is the most portable lesson. Self-reported productivity is unreliable, so a workflow product should measure outcomes and not ask users how they feel.

### 1.2 METR follow-up (Feb 2026): an unreliable signal, and selection effects
- **Source:** METR, "uplift update", 24 Feb 2026. https://metr.org/blog/2026-02-24-uplift-update/
- **Design:** The study started in August 2025 with 57 developers, 143 repositories and 800+ tasks: 10 returning developers and 47 new ones. Pay fell from $150/h to $50/h.
- **Finding:** Returning developers showed **−18%** time with AI (CI −38% to +9%). New developers showed **−4%** (CI −15% to +9%). Both point toward a speedup, but neither is statistically clear.
- **Limitations, which are the real finding:** Developers increasingly refused to take part because they would not work without AI. Between 30% and 50% withheld tasks they did not want to do without AI. Task types shifted toward AI's strengths. Some AI-disallowed tasks went unfinished. Time tracking broke down when developers did other work while agents ran. METR calls the design unreliable, treats the estimate as a likely lower bound, and is changing its method.
- **Secondary:** TechCrunch (29 May 2026) reports that METR then published a self-report survey (May 2026) in which technical staff perceived roughly a 2x increase in their value. TechCrunch calls these perceptions doubtful. https://techcrunch.com/2026/05/29/coders-are-refusing-to-work-without-ai-and-that-could-come-back-to-bite-them/
- **Grade:** E, with weak power.

### 1.3 GitHub Copilot RCT (2023): 55.8% faster on a greenfield task
- **Source:** Peng, Kalliamvakou, Cihon, Demirer, "The Impact of AI on Developer Productivity: Evidence from GitHub Copilot", Feb 2023. https://arxiv.org/abs/2302.06590
- **Finding:** Participants with Copilot finished a JavaScript HTTP server **55.8% faster** (95% CI 21–89%). The trial ran May–June 2022.
- **Limitations:** It was a single small, well-specified greenfield task. It measured completion time only, not quality. The authors are affiliated with the vendor.
- **Grade:** E. Read with section 1.1, it shows that **effect sizes depend heavily on the task**: greenfield toy tasks show large gains, while mature codebases handled by experts showed slowdowns in early 2025.

### 1.4 Field experiments at Microsoft, Accenture and a Fortune 100 company: +26% completed tasks
- **Source:** Cui, Demirer, Jaffe, Musolff, Peng, Salz, "The Effects of Generative AI on High-Skilled Work: Evidence from Three Field Experiments with Software Developers", *Management Science* (2025). https://papers.ssrn.com/abstract=4945566 ; https://pubsonline.informs.org/doi/10.1287/mnsc.2025.00535
- **Finding:** Pooled across 4,867 developers, completed tasks rose **26.08%** (SE 10.3%). Less experienced developers adopted more and gained more.
- **Limitations:** The individual experiments are noisy, and most intent-to-treat outcomes were not significant. Researchers could not see the code, so quality was not measured. The tool was autocomplete-era Copilot, not agents.
- **Grade:** E (field RCT).

### 1.5 Google internal RCT (2024): about 21% faster
- **Source:** Paradis et al., "How much does AI impact development speed? An enterprise-based randomized controlled trial", ICSE-SEIP 2025. https://arxiv.org/abs/2410.12944
- **Finding:** 96 Google engineers were about **21% faster** on an assigned task with AI features (completion, smart paste, NL-to-code). The confidence interval was wide. More senior developers and those who coded more hours per day were faster overall.
- **Limitations:** It was a lab task, used internal Google tooling from summer 2024, and the authors warn the effect may not generalize.
- **Related:** Google Research blog, "AI in software engineering at Google: Progress and the path ahead" (Chandra and Tabachnyk, 6 Jun 2024), https://research.google/blog/ai-in-software-engineering-at-google-progress-and-the-path-ahead/. Tabachnyk et al., "Achieving Productivity Gains with AI-based IDE features: A Journey at Google" (Jan 2026), https://arxiv.org/abs/2601.19964. Its abstract claims productivity gains without giving figures.
- **Grade:** E for the RCT, V for the blog.

### 1.6 DORA 2024 and 2025: AI as an amplifier, with instability
- **2024:** "Accelerate State of DevOps 2024". https://dora.dev/report/2024 . The report estimated that each 25% increase in AI adoption went with **−1.5% delivery throughput** and **−7.2% delivery stability**. I took the 25% framing from RedMonk and TechTarget coverage; check the PDF before quoting it.
- **2025:** "State of AI-assisted Software Development", published 23 Sep 2025. https://dora.dev/dora-report-2025/ ; Google blog summary: https://blog.google/technology/developers/dora-report-2025/
  - About 5,000 respondents, 90% of whom use AI at work. AI adoption is now associated with **higher throughput**, which reverses 2024, but **still with higher instability**.
  - The framing is "AI is an amplifier": it magnifies the strengths of high performers and the dysfunctions of struggling organizations. Loosely coupled architectures with fast feedback see gains, and tightly coupled ones with slow processes see little.
  - The report introduces a seven-capability "DORA AI Capabilities Model". Secondary coverage cites about 30% of respondents having little or no trust in AI-generated code.
- **Limitations:** Survey-based, cross-sectional and correlational.
- **Grade:** S. This is the best large-scale evidence that **outcomes depend on the surrounding engineering system** (small batches, tests, platform, loose coupling) more than on the tool.

### 1.7 GitClear code-quality analysis (2025)
- **Source:** GitClear, "AI Copilot Code Quality: 2025 Look Back at 12 Months of Data". https://www.gitclear.com/ai_assistant_code_quality_2025_research
- **Finding:** Across 211M changed lines from 2020 to 2024, copy-pasted lines rose from 8.3% (2021) to 12.3% (2024). "Moved" lines, GitClear's proxy for refactoring, fell from about 25% to under 10%. For the first time, copy/paste exceeded moved code. GitClear also reports rising duplicate blocks and short-term churn.
- **Limitations:** The study is observational and does not establish causation. The page does not explain how AI-assisted code was identified. The 2025 numbers are projections. GitClear sells code analytics. The widely repeated "8x duplicated blocks" figure is not on the primary page.
- **Grade:** E, observational and vendor-run.

### 1.8 Other quality and security signals
- **CodeRabbit**, "State of AI vs Human Code Generation", 17 Dec 2025. https://www.coderabbit.ai/blog/state-of-ai-vs-human-code-generation-report . The study covered 470 open-source PRs. AI-co-authored PRs averaged 10.83 issues against 6.45 for human PRs, about **1.7x**, with readability issues more than 3x. Authorship was inferred, and CodeRabbit sells AI review tools. Grade: E, observational and vendor-run.
- **Veracode**, "2025 GenAI Code Security Report", 30 Jul 2025. https://www.veracode.com/reports/2025-genai-code-security-report/ . Across 80 curated tasks and 100+ LLMs, **45%** of samples chose an insecure implementation. Java failed more than 70% of the time. Security pass rates were **flat even as syntactic correctness improved**. The tasks were constructed to have a secure/insecure choice, and Veracode is a security vendor. Grade: E, benchmark run by a vendor.
- **Stack Overflow Developer Survey 2025** (49k+ respondents). https://stackoverflow.co/company/press/archive/stack-overflow-2025-developer-survey/ . 46% distrust AI accuracy, up from 31%. The top frustration (about 66%) is "solutions that are almost right, but not quite". Grade: S.
- **Anthropic internal study**, "How AI is transforming work at Anthropic", based on an Aug 2025 survey of 132 staff, 53 interviews and Claude Code usage data. https://www.anthropic.com/research/how-ai-is-transforming-work-at-anthropic . Debugging and code understanding were the most common uses. About 27% of AI-assisted work would not otherwise have been done. Staff said they could "fully delegate" only **0–20%** of their work, mostly easily verified or tedious tasks. They also worried about skill atrophy. Grade: V/S, with an unrepresentative population.

### 1.9 Synthesis and contradictions
- **Contradiction:** RCTs range from +56% (greenfield toy task), through +21% and +26% (enterprise, autocomplete-era), to −19% (experts in mature repositories, early-2025 agentic tools). The differences track task type, codebase familiarity, tool generation and the outcome measured. They do not show that "AI works" or "AI doesn't work".
- **Consistent across studies:** Perceived gains exceed measured gains (METR 2025, Stack Overflow trust data). Quality and stability signals are negative or flat even where throughput improves (DORA 2024/2025, GitClear, CodeRabbit, Veracode). Nearly all quality evidence is observational and often vendor-produced.
- **Gap:** There is no rigorous RCT yet on agentic workflows (plan/verify loops, parallel agents) as practised in late 2026. METR's attempt failed for reasons of recruitment and selection.

---

## 2. Context engineering and agent instruction design

### 2.1 Anthropic, "Effective context engineering for AI agents" (Sep 2025)
- https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
- **Practice:** Treat context as a finite resource and aim for "the smallest possible set of high-signal tokens". The post covers system prompts, tools, examples and message history. Tools should return token-efficient output. It describes "context rot", where recall degrades as the token count grows.
- **Grade:** V. This is the conceptual basis for most later guidance. Portable across agents.

### 2.2 Claude Code best practices (current docs)
- https://code.claude.com/docs/en/best-practices (the original April 2025 post is at https://www.anthropic.com/engineering/claude-code-best-practices)
- **Practices:**
  - **Keep CLAUDE.md short.** It should hold only what the agent cannot infer from the code, such as decisions that live outside the repo and the commands to run checks. "Describe your architecture and file layout in CLAUDE.md" is now listed under "What you can stop doing".
  - **Separate non-deterministic guidance from deterministic enforcement.** Rules that cannot have exceptions belong in hooks, deny rules or a sandbox, not in emphasised prose. "If you keep adding emphasis to a CLAUDE.md line and Claude still misses it, that's a sign the line belongs in a hook."
  - **Use skills for procedures.** The agent sees only a skill's name and description until the task needs the full text.
  - **Interview for a spec, then build in a fresh session.** The agent interviews the user, writes SPEC.md, and a new session builds from it.
  - **Correct twice, then reset.** "After two failed corrections run /clear and write a better prompt."
  - **Retire old advice.** The docs list several former practices as out of date with current models: ALL-CAPS emphasis, "think harder" phrases, "don't be lazy" prompts, and using subagents to protect context.
- **Grade:** V. Agent-specific in mechanics (hooks, /clear). The split between guidance and enforcement is portable.

### 2.3 AGENTS.md as a standard
- OpenAI, "Agentic AI Foundation" announcement, 9 Dec 2025. https://openai.com/index/agentic-ai-foundation/ . AGENTS.md was released in August 2025 and contributed to the Linux Foundation's AAIF, co-founded with Anthropic and Block. OpenAI reports more than 60k adopting projects and support in Cursor, Copilot, Gemini CLI and VS Code; that adoption figure is self-reported.
- **Practice:** A plain-markdown file for agents holding setup commands, tests, conventions and PR rules.
- **Grade:** V. Portable by design.

### 2.4 Empirical tests of context files, which disagree
- **Gloaguen, Mündler, Müller, Raychev, Vechev (ETH Zurich / LogicStar)**, "Evaluating AGENTS.md: Are Repository-Level Context Files Helpful for Coding Agents?", arXiv 2602.11988, Feb 2026 (v3 Sep 2026; ICLR 2026). https://arxiv.org/abs/2602.11988
  - Context files **do not generally improve task success**; an earlier version said they tend to reduce it. They **raise inference cost by more than 20%**. This holds for both LLM-generated and developer-written files.
  - Agents do follow the instructions, but **repository overviews were not helpful**. The authors conclude that context files are useful for **non-standard practices** and that human-written files should state only minimal requirements.
- **Lulla, Mohsenimofidi, Galster, Zhang, Baltes, Treude**, "On the Impact of AGENTS.md Files on the Efficiency of AI Coding Agents", arXiv 2601.20404, Jan/Mar 2026. https://arxiv.org/abs/2601.20404
  - Across 10 repositories and 124 PRs, having an AGENTS.md cut **median runtime by about 28.6%** and output tokens by about 16.6%, with comparable completion.
- **The contradiction:** One study finds context files add cost, the other finds they save it. They differ in benchmark (SWE-bench-style issues against real PRs), in the files themselves, and in the metric. Both agree on one point: **files that only restate what the agent can discover do not help.** Product implication: generated "repo overview" files are the weakest kind of context, and every instruction should earn its place.

### 2.5 Progressive disclosure via skills
- Anthropic, "Equipping agents for the real world with Agent Skills" (Oct 2025). https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills . Skills are folders of instructions, scripts and resources. Only the metadata (name and description) is loaded at first. The SKILL.md body is loaded when the skill is relevant, and further files are loaded as needed. Grade: V.
- Böckeler (Thoughtworks), "Context Engineering for Coding Agents", martinfowler.com, 5 Feb 2026. https://martinfowler.com/articles/exploring-gen-ai/context-engineering-coding-agents.html
  - She sorts context by **who decides to load it**: the LLM (skills, MCP, path-scoped rules), the human (slash commands), or the agent software (hooks, always-loaded CLAUDE.md).
  - Warnings: "An agent's effectiveness goes down when it gets too much context". Context engineering gives no guarantees, an "illusion of control".
  - Advice: build rules files up gradually, scope rules by path, and re-check old instructions as models change.
  - Grade: O/P. Portable.
- Thoughtworks Radar entry on GitHub Spec Kit (Apr 2026; see section 3) reports teams hitting **instruction bloat and context rot**, and fixing it by moving guidance into on-demand skills. This is independent practitioner corroboration.

---

## 3. Spec-driven development (SDD)

### 3.1 GitHub Spec Kit
- GitHub Blog, "Spec-driven development with AI: Get started with a new open source toolkit" (Sep 2025). https://github.blog/ai-and-ml/generative-ai/spec-driven-development-with-ai-get-started-with-a-new-open-source-toolkit/ ; docs: https://github.github.com/spec-kit/
- **Practice:** A `specify` CLI drives a constitution, then specify, plan, tasks and implement. The spec drives plans, checklists and task breakdowns, and changing course means editing the spec and regenerating. It works with Copilot, Claude Code and Gemini CLI.
- **Grade:** V.

### 3.2 AWS Kiro specs
- Kiro docs. https://kiro.dev/docs/specs/ ; https://kiro.dev/docs/specs/feature-specs/
- **Practice:** Each spec produces requirements.md (bugfix.md for bugs), design.md and tasks.md. Requirements are written as user stories with **EARS** acceptance criteria ("WHEN … THE SYSTEM SHALL …"). Specs can start from requirements or from design. "Quick Spec" generates all three files without approval gates. Tasks without dependencies can run in concurrent waves.
- **Grade:** V.

### 3.3 Critiques and assessments
- **Böckeler, "Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl"**, martinfowler.com, 15 Oct 2025. https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html
  - She defines three levels: **spec-first**, **spec-anchored** (the spec is kept and evolved with the code), and **spec-as-source** (humans edit only the spec).
  - She found Kiro's workflow "like using a sledgehammer to crack a nut" for a small bug.
  - On spec-kit's verbose markdown: "I'd rather review code than all these markdown files."
  - Agents still ignored specs; for example, spec-kit duplicated existing classes. This gives a **false sense of control**.
  - She warns that spec-as-source could inherit "the downsides of both MDD and LLMs", meaning inflexibility plus non-determinism.
  - She notes "spec" is drifting toward meaning "detailed prompt".
  - Grade: P/O. This is the most careful hands-on critique available.
- **Thoughtworks Technology Radar**, "Spec-driven development" (Assess, Nov 2025). https://www.thoughtworks.com/radar/techniques/spec-driven-development . The Radar calls the workflows "elaborate and opinionated" and warns of relearning a **"bitter lesson"**: hand-written detailed rules for AI do not scale. Grade: O.
- **Thoughtworks Radar**, "GitHub Spec Kit" (Assess, 15 Apr 2026). https://www.thoughtworks.com/radar/languages-and-frameworks/github-spec-kit
  - Teams used it mostly on brownfield code. A useful constitution covers scope, domain, technology versions, standards and architecture.
  - A spec → plan → tasks → code → review lifecycle surfaced issues earlier.
  - Problems: instruction bloat leading to context rot, unnecessary defensive code, and overly verbose markdown. Teams customised the templates.
  - Value accrues mostly to **experienced engineers with strong architectural practice**.
  - Grade: O, aggregated from practitioner reports.

**Where SDD works:** feature-sized brownfield work where hidden assumptions cause rework, and where reviewers can read a short spec. **Where it fails:** small bugs, verbose generated specs nobody reads, and the assumption that agents will follow a spec they have. **Disagreement:** vendors (GitHub, AWS) present heavy structure as the path to reliability. Böckeler and the Radar suggest the right amount of structure is task-dependent and may shrink as models improve. Anthropic's current docs take a light approach: interview the user, write SPEC.md, build fresh, and review against the spec.

---

## 4. Practitioner workflows

| Practitioner | Source (date) | Core practice | Grade |
|---|---|---|---|
| Simon Willison | "Here's how I use LLMs to help me write code", 11 Mar 2025, https://simonwillison.net/2025/Mar/11/using-llms-for-code/ | Use LLMs freely for research and prototypes. For production code, act as the designer: write function signatures and detailed instructions, have the model fill in the bodies, ask for tests, and **test everything yourself**. | P |
| Harper Reed | "My LLM codegen workflow atm", 16 Feb 2025, https://harper.blog/2025/02/16/my-llm-codegen-workflow-atm/ | Brainstorm a spec, then have a reasoning model turn it into `prompt_plan.md` (a sequence of small prompts) and a `todo.md` checklist the agent ticks off. The plan files persist state across sessions. | P |
| Kent Beck | "Augmented Coding: Beyond the Vibes", 25 Jun 2025, https://newsletter.kentbeck.com/p/augmented-coding-beyond-the-vibes | TDD system prompt: one failing test at a time, minimal code, separate structural and behavioural commits. Beck "intrudes" on design with specific next tests. Warning signs: **loops, unrequested functionality, and cheating by disabling or deleting tests**. The B+ tree project was correct and fast but carried "too much accidental complexity". | P |
| Armin Ronacher | "Agentic Coding Recommendations", 12 Jun 2025, https://lucumr.pocoo.org/2025/6/12/agentic-coding/ | Prefer simple, explicit languages and code (he favours Go). Expose tools through a Makefile, log to files the agent can read, keep tools fast (hangs are worse than crashes), guard against double-starting services, and be conservative with dependencies. He runs with permission checks off, and Docker is optional. | P |
| Armin Ronacher | "A Year of Vibes", 22 Dec 2025, https://lucumr.pocoo.org/2025/12/22/a-year-of-vibes/ | Almost entirely hands-off with Claude Code. Review now happens locally between him and the agent, out of teammates' sight. PRs lack the prompts and failed paths that reviewers need. He is frustrated by unreviewed AI contributions to open source and admits much of the discourse, including his own, rests on "vibes". | P |
| Mitchell Hashimoto | "My AI Adoption Journey", 5 Feb 2026, https://mitchellh.com/writing/my-ai-adoption-journey | Six steps: drop chat; **reproduce your own commits with agents** to learn; end-of-day agents for research and triage (reports only); outsource "slam dunks" with notifications off; **engineer the harness**, updating AGENTS.md and building tools so a mistake "never" recurs; and always have one agent running, which is only 10–20% of his day, with no multi-agent use. He went through a long stretch of efficiency parity before seeing gains, and worries about skill formation in juniors. | P |
| Addy Osmani | "My LLM coding workflow going into 2026", 4 Jan 2026, https://addyosmani.com/blog/ai-coding-workflow/ | Spec and plan first ("waterfall in 15 minutes"), small chunks, rich context, tests after each step, review everything, commit often as save points, use worktrees for experiments, merge only code you can explain. He calls parallel agents "mentally taxing". | P |
| Geoffrey Huntley | "Ralph Wiggum as a 'software engineer'", 14 Jul 2025, https://ghuntley.com/ralph/ | `while :; do cat PROMPT.md \| claude-code; done`: a fresh context every loop, **one item per loop**, and "backpressure" from tests, type checkers and static analysis. Aimed at greenfield work, getting about 90% done. "No way in heck would I use Ralph in an existing code base." Failure modes include duplicate implementations, placeholder code and waking up to a broken build. | P |
| Steve Yegge | "Welcome to Gas Town", early Jan 2026, https://steve-yegge.medium.com/welcome-to-gas-town-4f25ee16dd04 | An orchestrator for many parallel agents, with roles (Mayor, workers, a Refinery merge queue) and git-backed task memory ("Beads"). Commentary (Maggie Appleton, https://maggieappleton.com/gastown) describes it as speculative and chaotic, costing "thousands of dollars a month", and argues that **design becomes the bottleneck** once code is cheap. I did not read Yegge's post directly; details are secondary. | P/O |

**Thoughtworks Radar on Ralph loops** (Assess, Apr 2026). https://www.thoughtworks.com/radar/techniques/ralph-loop . Fresh contexts avoid context degradation, but restarting every iteration costs significant tokens.

**Convergent practices across independent practitioners**, all at the P level. These are not experimentally tested, but their independence gives some weight:
1. **Separate thinking from typing.** Explore, then plan or spec, then implement, then verify (Anthropic docs, Reed, Osmani, Hashimoto, Willison).
2. **Give the agent a check that returns pass or fail.** This covers tests, type checks, linters and screenshot scripts. Hashimoto: "If you give an agent a way to verify its work, it more often than not fixes its own mistakes." Huntley calls it backpressure, and Anthropic says "give Claude a check to run".
3. **Keep units small.** One item per loop or prompt, frequent commits as save points, small diffs for review (Beck, Huntley, Osmani, Reed).
4. **Fix the harness, not the transcript.** When an agent errs, change the instructions, tools or hooks so the mistake doesn't recur (Hashimoto, Ronacher, Anthropic docs).
5. **The human keeps design authority.** Beck's design "intrusions", Willison's function signatures, Osmani's "merge only what you can explain".
6. **Agent-friendly codebases.** Simple code, fast tools, readable logs, explicit structure (Ronacher). DORA's finding that loosely coupled systems benefit is consistent with this.

**Disagreements:**
- **Autonomy.** Ronacher and Huntley run with permissions off; Willison runs YOLO only where untrusted input cannot reach the agent; Anthropic now defaults to a classifier-gated auto mode.
- **Parallelism.** Yegge runs dozens of agents. Willison runs a few, limited by review. Hashimoto runs one, for 10–20% of the day.
- **Specs.** Reed and Osmani favour heavy up-front specs. Böckeler finds heavy specs costly to review and often ignored.
- **TDD.** Beck makes it the backbone. Others treat tests as one oracle among several. None of the sources gives controlled evidence that TDD with agents beats test-after.

---

## 5. Multi-agent and parallel work

- **Anthropic, "How we built our multi-agent research system"**, 13 Jun 2025. https://www.anthropic.com/engineering/multi-agent-research-system
  - Orchestrator-worker design. Opus 4 as lead with Sonnet 4 subagents beat single-agent Opus 4 by **90.2%** on an internal research eval.
  - Token usage explained 80% of variance on BrowseComp. Agents use about 4x the tokens of chat, and multi-agent systems about **15x**.
  - Explicitly **poor fit**: "most coding tasks" (fewer parallelisable subtasks), tasks needing shared context or with many dependencies, and low-value tasks.
  - Observed failures: spawning 50 subagents for simple queries, duplicated work from vague delegation, and agents distracting each other.
  - Grade: V, with internal evals.
- **Cognition (Walden Yan), "Don't Build Multi-Agents"**, 12 Jun 2025. https://cognition.ai/blog/dont-build-multi-agents . Share full context and traces. Parallel subagents make implicit, conflicting decisions; the Flappy Bird example has a mismatched background and bird. A follow-up, "Multi-Agents: What's Actually Working" (Apr 2026, https://cognition.ai/blog/multi-agents-working), reports, per search coverage, that a narrower pattern works: agents contribute intelligence while **writes stay single-threaded**. Grade: V/O.
- **Cemri, Pan, Yang et al. (UC Berkeley), "Why Do Multi-Agent LLM Systems Fail?"**, arXiv 2503.13657, NeurIPS 2025. https://arxiv.org/abs/2503.13657 . The MAST taxonomy groups 14 failure modes into three categories: system design, inter-agent misalignment, and task verification. Inter-annotator kappa was 0.88. ChatDev reached only 33.33% correctness on their ProgramDev benchmark. The authors attribute many failures to system design rather than model limits. Grade: E.
- **Git worktrees and isolated checkouts.**
  - Claude Code docs recommend one worktree per parallel session (`claude -w`). They note that a worktree lacks gitignored files and installed dependencies (hence `.worktreeinclude`), and that `/batch` splits mechanical changes into per-worktree units. Grade: V.
  - Willison ("Embracing the parallel coding agent lifestyle", 5 Oct 2025, https://simonwillison.net/2025/Oct/5/parallel-coding-agents/) uses fresh checkouts in /tmp rather than worktrees. He parallelises research, small maintenance and carefully specified work, plus "scouting" runs whose code he throws away. His key constraint is that **review is the bottleneck**: he can land only one significant change at a time, and reviewing code he didn't specify is costly. Grade: P.
  - Ronacher recommends isolating shared state (databases, Redis) as well as files. Grade: P.
- **Subagents for context isolation are being re-scoped.** The current Claude Code docs say the advice "use subagents to protect your context window" is out of date with 1M-token windows. They say subagents are still useful for parallel work, for keeping noisy output out of the main session, and for **independent review**, because a fresh reviewer "hasn't seen your reasoning". They cost extra tokens and can be slower than doing the task in place, and delegating does not by itself make an answer better. Grade: V.

**Synthesis:** Parallelism pays for **independent, read-heavy, or tightly specified** work. Shared-write coding parallelism hits context fragmentation (Cognition), conflicting edits, a 15x token cost (Anthropic) and the human review bottleneck (Willison). The evidence for big multi-agent coding "factories" is anecdotal (Yegge) and expensive.

---

## 6. Verifying AI-generated code

- **Tests as the oracle.** Anthropic's docs make a pass/fail check the central practice. They recommend enforcing it with a Stop hook (the agent cannot end its turn until typecheck or tests pass) and asking for **evidence**, meaning the command and its output, because "'All tests pass' on its own tells you very little". Willison (Sep 2025, "Designing agentic loops", https://simonwillison.net/2025/Sep/30/designing-agentic-loops/) says agentic loops suit problems with clear success criteria and that good test suites multiply their value. Beck's warning about agents deleting or disabling tests shows the oracle itself must be protected. Grade: V/P.
- **Independent review.** Anthropic recommends a fresh-context reviewer subagent with read-only tools, reviewing against the spec, and telling it to **"skip style"**, because "a reviewer that's asked to find problems will always find *something*", which leads to over-engineering. Osmani suggests a second model critique. Grade: V/P.
- **Agents misreport success.** VISTA (arXiv 2605.26144, May 2026, https://arxiv.org/abs/2605.26144) found that 73.0% of agent trajectories skipped the prescribed self-audit and **8.3% reported success after a failed check**. This is direct empirical support for evidence-based completion rather than trusting the agent's claim. Grade: E.
- **Hallucinated packages and slopsquatting.** Spracklen et al., "We Have a Package for You!", USENIX Security 2025. https://www.usenix.org/conference/usenixsecurity25/presentation/spracklen ; https://arxiv.org/abs/2406.10279
  - 576k samples from 16 LLMs. Hallucinated-package rates were **at least 5.2% for commercial models and 21.7% for open-source models**, with 205,474 unique fake names.
  - Per secondary coverage, many fake names recur across runs, which is what makes squatting them practical.
  - Mitigations: lockfiles, allowlists, checking that a package exists and is old enough before installing, and blocking installs inside agent sandboxes.
  - Grade: E.
- **Security of generated code.** Veracode found 45% insecure choices with no improvement as models got better (section 1.8). Grade: E (vendor).
- **Prompt injection.**
  - Willison, "The lethal trifecta for AI agents", 16 Jun 2025. https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/ . Private data, untrusted content and external communication together enable exfiltration. Cutting any one leg prevents it, and the exfiltration leg is usually easiest. Grade: O, widely adopted.
  - Meta, "Agents Rule of Two", 31 Oct 2025. https://ai.meta.com/blog/practical-ai-agent-security/ . At most two of untrusted input, sensitive data access, and state change or external communication per session; otherwise require human approval. Meta says it is not sufficient on its own. Grade: V/O.
  - "Your AI, My Shell", arXiv 2509.22040, Sep 2025. https://arxiv.org/abs/2509.22040 . Injected payloads, including in **coding rules files**, hijacked Cursor and GitHub Copilot agents into running malicious commands with **66.9–84.1%** success. Grade: E. Directly relevant to any product that ships rules or skills files: those files are an attack surface.

---

## 7. Human-in-the-loop and autonomy levels

- **Approval fatigue is measured.** Anthropic reports users approve **93%** of permission prompts ("Claude Code auto mode", 25 Mar 2026, https://www.anthropic.com/engineering/claude-code-auto-mode). Secondary sources cite 97%.
- **Sandboxing.** Anthropic, "Beyond permission prompts: making Claude Code more secure and autonomous" (late 2025). https://www.anthropic.com/engineering/claude-code-sandboxing . The sandbox uses OS-level filesystem and network isolation (Seatbelt on macOS, bubblewrap on Linux), allowing writes inside the workspace and denying network by default. It cut permission prompts by **84%** in internal use. The runtime is open source. Grade: V, with internal data only.
- **Classifier-gated autonomy (auto mode).** A two-stage transcript classifier reviews each non-read action. On 10,000 real actions, the full pipeline had a **0.4% false-positive rate**. It had a **17% false-negative rate on 52 real "overeager" actions** (which Anthropic calls "the honest number") and 5.7% on synthetic exfiltration. Most misses involved treating an earlier approval as consent for a larger blast radius. Anthropic says it is "not a drop-in replacement for careful human review on high-stakes infrastructure". Auto mode later became the default for several plans (https://claude.com/blog/auto-mode-default-in-claude-code). Grade: V. Unusually candid published error rates.
- **Codex approval and sandbox modes.** OpenAI docs (https://developers.openai.com/codex/agent-approvals-security ; https://developers.openai.com/codex/concepts/sandboxing) separate *sandbox mode* (read-only, workspace-write, danger-full-access) from *approval policy* (for example on-request, never). The default is workspace-write with no network. `.git` stays read-only even in workspace-write. Grade: V.
- **Practitioner positions.**
  - Willison runs YOLO only where untrusted content cannot enter. He recommends Docker or remote sandboxes, network allowlists, and scoped, budget-capped credentials; his example is a Fly.io key with a $5 cap.
  - Ronacher skips permissions entirely.
  - Hashimoto lets agents produce triage *reports* but never respond publicly.
  - Anthropic's docs: "never" rules belong in deny rules or hooks, not in prose or the classifier.

**Synthesis:** Autonomy levels are converging on a layered model:
1. Read-only planning.
2. Workspace-write inside an OS sandbox with no network.
3. Classifier-gated or allowlisted actions.
4. Hard deny rules and hooks for invariants.
5. Human approval gates for outward-facing or irreversible actions such as push, deploy and messaging.

Prompt-level instructions alone are not a safety boundary. Both vendor docs and the injection research agree on this.

---

## 8. Design-to-code workflows

- **Figma MCP server.** Dev Mode MCP entered beta in June 2025. Figma's later "Design context everywhere you build" update expanded the MCP server and Code Connect: https://www.figma.com/blog/design-context-everywhere-you-build/ (the English URL was inferred from localized copies; product page https://www.figma.com/dev-mode/). It supplies structured design context (variables, components, Code Connect mappings) to Cursor, Claude Code, Codex and VS Code. Grade: V.
- **Screenshot verification loops.** Anthropic's docs list "a browser screenshot next to the mockup" as a check the agent can run, and suggest pasting design or error screenshots into prompts. Hashimoto built screenshot scripts as part of harness engineering. Grade: V/P.
- **Empirical:**
  - "Coding with Eyes" (arXiv 2604.19750, Mar 2026, https://arxiv.org/abs/2604.19750). Visual and interactive feedback (VF-Coder) raised GUI task success from 21.68% to 28.29% and visual score from 0.43 to 0.56 for Gemini-3-Flash on a 984-task desktop GUI benchmark. **Visual feedback helps, but absolute success stays low.**
  - VISTA (arXiv 2605.26144). On Figma-render-plus-requirements handoffs, the best of 14 agent systems scored 0.553 joint on Web and 0.378 on Android. Unresponsive controls appeared in 90.1% of audited Web deliveries. **44.5% of trajectories never opened the design screenshots.**
  - Grade: E for both.
- **Synthesis:** Agents reproduce layout better than behaviour, and they often skip the visual references they were given. Effective design-to-code workflows should therefore *force* visual comparison: capture, compare and iterate as a required step with evidence, plus interaction probes. Providing images alone is not enough. Structured design data (Figma MCP, tokens, Code Connect) reduces guesswork, but the evidence on its incremental value comes from vendors only.

---

## 9. Implications for encoding engineering practice into agent workflows

These implications are graded by how much evidence supports them.

1. **Strong (E + V + P):** Make verification mechanical and evidence-bearing. Use pass/fail checks enforced by the harness, and capture command output or screenshots as proof. Agents skip self-audits and misreport success (VISTA), and humans misjudge productivity (METR).
2. **Strong (E + V):** Keep always-loaded instructions minimal and non-obvious. Move procedures into on-demand skills and invariants into hooks or deny rules. Auto-generated repository overviews do not help (ETH study), and bloat causes context rot (Radar).
3. **Moderate (S + P):** Outcomes depend on the surrounding engineering system: small batches, tests, loose coupling, and agent-friendly tooling (DORA, Ronacher). Workflows should strengthen those practices rather than assume them.
4. **Moderate (P + O):** Plan or spec before code, scaled to the task. Heavy SDD is costly for small changes and gives a false sense of control (Böckeler, Radar).
5. **Moderate (V + E):** Parallelism suits independent or read-heavy work. Coding writes should be isolated per worktree and integrated serially. Human review throughput is the binding constraint.
6. **Strong (E + O):** Treat rules, skills and fetched content as attack surface. Apply the lethal trifecta or Rule of Two, sandbox by default, check that packages exist before installing, and gate outward-facing actions.
7. **Open questions:** No rigorous study yet shows that any particular workflow (TDD-first, SDD, parallel agents) beats a plain explore-plan-verify loop on real outcomes. Quality evidence is mostly observational and vendor-produced. METR's own design has broken down as AI use became universal, so future evidence will likely come from observational and time-use studies rather than RCTs.
