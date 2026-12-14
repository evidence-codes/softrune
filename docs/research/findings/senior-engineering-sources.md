> **Research note.** Compiled on 2026-12-14 by a research subagent working from public sources only. Facts are marked confirmed, unverified or not found. Pages were often read through a fetch-and-summarise tool, so check exact wording against the source before quoting. Synthesis and decisions are in the documents one level up.

# How senior, staff and principal engineers and high-performing teams work: an evidence-graded source list

Compiled 2026-12-14 for a product that builds engineering practice into AI coding-agent workflows.

**Method.** Every URL below was checked live on 2026-12-14 (HTTP 200, or fetched and read). There are three exceptions. O'Reilly and ISO catalogue pages and debuggingrules.com refuse automated requests. For those, the work's existence and date were confirmed through publisher listings or several independent citations, and this is flagged in the entry. Where a page did not state a date, the date comes from the publisher or from secondary listings, and that is noted.

**Evidence grades used**
- **E** (empirical research): controlled studies, large surveys with statistical modelling, or log analysis at scale.
- **S** (standard): a formal standard or specification from a standards body or a widely adopted spec.
- **C** (industry consensus): a practice codified by a major organisation and widely adopted, though not experimentally validated.
- **P** (practitioner recommendation): an expert's experience-based argument.

**Columns, compressed in each entry:** Practice / Problem / Trade-offs / Agent applicability / Grade.

---

## 0. Cross-cutting: the role, and the evidence base

**Will Larson, *Staff Engineer: Leadership Beyond the Management Track* (self-published, 2021).** https://staffeng.com/book
- *Practice:* Describes four staff archetypes (Tech Lead, Architect, Solver, Right Hand). Core activities are setting technical direction, mentorship and sponsorship, injecting engineering context into organisational decisions, exploration, and "being glue". Also covers writing engineering strategy by synthesising several design docs, and "working on what matters".
- *Problem:* Senior influence without managerial authority.
- *Trade-offs:* Drawn from interviews, mostly with large US tech firms. Archetypes are descriptive, not prescriptive.
- *Agent applicability:* An agent should surface decisions with organisational impact rather than resolve them silently. Strategy is the synthesis of decisions already made, which implies reading existing ADRs and design docs before proposing new direction.
- *Grade:* P (structured interviews).

**Tanya Reilly, *The Staff Engineer's Path* (O'Reilly, 2022).** O'Reilly catalogue; the publisher page blocks automated fetch, so publication was confirmed through publisher listings.
- *Practice:* The three pillars are big-picture thinking, project execution, and levelling up others. Practices include mapping the territory (locator/topographic/treasure maps), writing technical vision and strategy, and driving cross-team projects through ambiguity.
- *Problem:* Senior work that is invisible and unscoped.
- *Trade-offs:* Experience-based, written from large-org infrastructure contexts.
- *Agent applicability:* Gives a template for "map before you move": state current state, constraints, and unknowns before writing code.
- *Grade:* P.

**Tanya Reilly, "Being Glue" (talk and essay, 2019).** https://noidea.dog/glue
- *Practice:* Names the non-coding work that makes teams succeed: reviews, onboarding, unblocking, and noticing gaps.
- *Problem:* Glue work goes unrecognised, which damages careers.
- *Agent applicability:* Glue tasks, such as flagging cross-team dependencies and summarising decisions for others, are a natural fit for agents.
- *Grade:* P.

**Forsgren, Humble, Kim, *Accelerate: The Science of Lean Software and DevOps* (IT Revolution, 2018).** https://itrevolution.com/product/accelerate/
- *Practice:* Identifies 24 capabilities, including trunk-based development, CI, test automation, loosely coupled architecture, and small batches, that predict software delivery performance and organisational performance.
- *Problem:* The belief that speed and stability trade off. The data show high performers achieve both.
- *Trade-offs:* Based on survey data with psychometric constructs and self-reported outcomes. Critics note that the causal claims rest on structural-equation modelling of cross-sectional surveys.
- *Agent applicability:* The strongest empirical basis for designing agent workflows around small changes, fast feedback, and green trunk.
- *Grade:* E (survey-based).

**DORA, "DORA's software delivery metrics" guide.** https://dora.dev/guides/dora-metrics/ (living page)
- *Practice:* Five metrics. Throughput is measured by change lead time, deployment frequency, and failed deployment recovery time. Instability is measured by change fail rate and deployment rework rate.
- *Caveats in the source:* Goodhart's law; measure one service at a time; don't rank teams; metrics are lagging indicators.
- *Agent applicability:* Can be used to evaluate whether agent-produced changes help or hurt. Agent work should be judged on change fail rate and rework, not just on output.
- *Grade:* E/C.

**DORA, *Accelerate State of DevOps Report 2024*.** https://dora.dev/research/2024/dora-report/ (published October 2024)
- *Findings:* AI adoption improved individual productivity, flow, and job satisfaction, but was associated with lower delivery throughput and stability. The figures widely quoted from this report (a 25% increase in AI adoption associated with roughly a 1.5% drop in throughput and a 7.2% drop in stability) were **not verified** against the report text during this research; treat them as unverified until checked. Internal developer platforms raised productivity but could reduce throughput and stability. The report reaffirms small batch sizes and robust testing.
- *Agent applicability:* Direct evidence that AI-generated volume without batch discipline harms stability. This is a core design constraint for the product.
- *Grade:* E.

**DORA, *State of AI-assisted Software Development 2025*.** https://dora.dev/research/2025/dora-report/ (released September 2025; the page itself is undated)
- *Findings:* "AI's primary role is as an amplifier": it magnifies an organisation's existing strengths and weaknesses. The biggest returns come from improving the underlying system. The report is accompanied by a DORA AI Capabilities Model.
- *Agent applicability:* An agent product inherits the host team's practices. Encoding good practice, rather than just generating code, is the lever.
- *Grade:* E.

**METR, "Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity" (10 July 2025)** https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/ **and "uplift update" (24 Feb 2026)** https://metr.org/blog/2026-02-24-uplift-update/
- *Findings:* In a randomised controlled trial (RCT) with 16 developers and 246 issues on mature repositories, allowing AI made tasks take 19% longer. Developers believed AI had made them about 20% faster.
- *2026 update:* 57 developers and 800+ tasks. Point estimates moved to speedups (returning developers −18%, CI −38% to +9%; new developers −4%). METR calls these estimates unreliable because of selection effects: 30–50% of developers skipped tasks they did not want to do without AI.
- *Agent applicability:* Self-perceived speedup is not evidence. The product should measure outcomes (review time, rework, defects) rather than rely on developer sentiment.
- *Grade:* E, with small samples and strong caveats stated by the authors.

---

## 1. Problem decomposition and requirements

**ISO/IEC/IEEE 29148:2018, *Systems and software engineering — Life cycle processes — Requirements engineering*.** https://www.iso.org/standard/72089.html (ISO blocks automated fetch; edition confirmed via standards resellers and academic citations)
- *Practice:* Defines nine characteristics of an individual requirement (necessary, appropriate, unambiguous, complete, singular, feasible, verifiable, correct, conforming) and separate characteristics for requirement sets. It replaced IEEE 830.
- *Trade-offs:* Paywalled and heavyweight. It was designed for systems engineering, not for agile story-level work.
- *Agent applicability:* "Singular, unambiguous, verifiable" works well as a lint for agent-written task specs and acceptance criteria. Six of the nine characteristics can be checked from the text alone; correct, feasible and necessary need project context.
- *Grade:* S.

**Ryan Singer / Basecamp, *Shape Up* (2019, free online).** https://basecamp.com/shapeup
- *Practice:* Shape work before committing to it: set an appetite (fixed time, variable scope), find rabbit holes, and define no-gos. Teams then "scope hammer" during a six-week cycle.
- *Problem:* Unbounded projects and estimates presented as commitments.
- *Trade-offs:* Built around Basecamp's small-team, product-company context. Less suited to interrupt-driven or regulated work.
- *Agent applicability:* An explicit appetite, explicit no-gos, and early identification of rabbit holes map directly onto agent task framing and scope control.
- *Grade:* P.

**Malte Ubl, "Design Docs at Google" (6 July 2020).** https://www.industrialempathy.com/posts/design-docs-at-google/
- See section 2. It is relevant here for its "Goals and non-goals" practice: a non-goal is something that could reasonably be a goal but is deliberately excluded.
- *Grade:* P/C.

**Ousterhout, *A Philosophy of Software Design*.** See section 3. It is relevant here for "define errors out of existence" and for decomposing by information hiding rather than by temporal order of operations.

---

## 2. Technical decision-making and trade-offs (design docs, RFCs, ADRs)

**Michael Nygard, "Documenting Architecture Decisions" (Cognitect blog, 15 Nov 2011).** https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions
- *Practice:* Record each architecturally significant decision as a short, numbered, immutable text file in the repository. Sections are Title, Context, Decision, Status, and Consequences. A superseded record is marked as such, not deleted.
- *Problem:* New team members cannot tell why things are the way they are, so they either blindly accept or blindly change past decisions.
- *Trade-offs:* People must judge what counts as "significant". ADRs record decisions, not the full design. Records go stale if nobody marks them superseded.
- *Agent applicability:* High. Agents can draft ADRs at decision points, read existing ADRs before proposing changes, and refuse to silently contradict an accepted ADR.
- *Grade:* P, now C. Community templates and tooling are at https://adr.github.io/.

**Malte Ubl, "Design Docs at Google" (6 July 2020).** https://www.industrialempathy.com/posts/design-docs-at-google/
- *Practice:* A doc covers context and scope, goals and non-goals, the design (with a system-context diagram, a sketched API, and storage), alternatives considered, and cross-cutting concerns (security, privacy, observability). The sweet spot is about 10–20 pages for large projects, or a 1–3 page mini doc for smaller changes.
- *When not to write one:* When the solution is not ambiguous, or when the doc would just be an "implementation manual" with no trade-offs.
- *Trade-offs:* The cost of writing and review must be outweighed by the value of consensus and early error detection.
- *Agent applicability:* Gives clear triggers. Generate a design doc only when alternatives with real trade-offs exist; otherwise "write the program".
- *Grade:* P/C (a former Google engineer describing internal norms).

**Tanya Reilly, "The Power of 'Yes, if': Iterating on our RFC Process" (Squarespace Engineering, 11 Sept 2019).** https://engineering.squarespace.com/blog/2019/the-power-of-yes-if
- *Practice:* An opinionated RFC template with named approvers, alternatives and prior art, dependencies, and operational work. Reviewers respond "Yes, if…" (stating approval conditions) rather than vetoing. Twice weekly, an architecture review gives 50 minutes to discussion and 10 minutes to a decision, aiming for rough consensus.
- *Agent applicability:* "Yes, if" is a useful output format for agent reviewers, because each condition is something the author can act on.
- *Grade:* P.

**Gergely Orosz, "Scaling Engineering Teams via RFCs: Writing Things Down" (3 Oct 2018, updated 21 Sept 2022).** https://blog.pragmaticengineer.com/scaling-engineering-teams-via-writing-things-down-rfcs/
- *Practice:* At Uber, a short planning document is written before building, approved by a few relevant people, and broadcast to engineering. Templates cover approvers, architecture, testing and rollout, security, support, and, for mobile, accessibility.
- *Limitations noted by the author:* More noise. Disagreements can lengthen projects. New problems appear at a few thousand engineers. No outcome data.
- *Grade:* P.

**Disagreement: how heavy should design docs be?** Ubl explicitly rejects docs for unambiguous problems and favours prototyping where iteration is cheap. Squarespace and Uber use templates that push toward documenting all significant changes. Larson treats docs as raw material for strategy. Nygard's ADRs are intentionally tiny (one or two pages).

*Synthesis for agents:* Scale the artefact to ambiguity and blast radius:
- an ADR for any decision that constrains future work;
- a mini doc when alternatives exist;
- a full design doc or RFC for cross-team or irreversible changes.

---

## 3. System design and architecture evolution

**John Ousterhout, *A Philosophy of Software Design* (Yaknyam Press, 1st ed. 2018; 2nd ed. 2021).** https://web.stanford.edu/~ouster/cgi-bin/book.php
- *Practice:* Complexity is the core problem; its symptoms are change amplification, cognitive load, and unknown unknowns. Prefer deep modules (a simple interface over substantial functionality). Use information hiding. Make each layer a different abstraction. Use "design it twice". Write comments that describe what is not obvious from the code. Prefer strategic over tactical programming.
- *Trade-offs:* Ousterhout's preference for longer methods and comments-first conflicts with Robert Martin's "Clean Code" short-function style; the two have debated this publicly. Evidence comes from teaching (Stanford CS190), not controlled studies.
- *Agent applicability:* High. Agents tend toward tactical programming and shallow wrappers. "Design it twice" (generate two alternatives and compare) is cheap for agents.
- *Grade:* P.

**Martin Kleppmann (and Chris Riccomini for the 2nd ed.), *Designing Data-Intensive Applications* (O'Reilly, 1st ed. 2017; 2nd ed. 2026).** https://dataintensive.net/
- *Practice:* A rigorous treatment of reliability, scalability, and maintainability, covering replication, partitioning, transactions and isolation levels, consistency models, batch and stream processing, and schema evolution. The 2nd edition was announced in March 2026; retailers list late February to March 2026.
- *Agent applicability:* A reference vocabulary for trade-offs. Agents should name the consistency and isolation assumptions behind any data-layer change.
- *Grade:* P, synthesising research literature.

**Simon Brown, *The C4 model for visualising software architecture*.** https://c4model.com/
- *Practice:* Four hierarchical diagram levels (System Context, Containers, Components, Code) with notation-independent abstractions. Supports diagrams-as-code.
- *Trade-offs:* Deliberately lightweight. It does not cover deployment or dynamic views in depth, though supplementary diagrams exist.
- *Agent applicability:* A good target format for agent-generated architecture overviews. Context and Container diagrams are usually enough.
- *Grade:* C.

**Adam Wiggins, *The Twelve-Factor App* (2011; page last updated 2017).** https://12factor.net/
- *Practice:* Twelve factors: codebase, dependencies, config in the environment, backing services, build/release/run, stateless processes, port binding, concurrency, disposability, dev/prod parity, logs as event streams, and admin processes.
- *Trade-offs:* Rooted in Heroku-era platform-as-a-service. Some factors, such as config in environment variables, are debated in the Kubernetes and secrets-manager era.
- *Agent applicability:* A checklist for agent-scaffolded services.
- *Grade:* C.

**Google, *Software Engineering at Google* (Winters, Manshreck, Wright; O'Reilly, 2020; free online).** https://abseil.io/resources/swe-book
- *Practice:* "Software engineering is programming integrated over time." It covers Hyrum's Law, the "beyoncé rule" (if you liked it you should have put a test on it), the monorepo and one-version rule, large-scale changes, and deprecation.
- *Trade-offs:* Google-scale assumptions such as a monorepo, massive CI, and a central tooling team.
- *Agent applicability:* Directly relevant to agents making large-scale or mechanical changes: Google's large-scale change (LSC) practice splits a change into many independently reviewable shards.
- *Grade:* C (one organisation's codified practice).

---

## 4. Technical debt

**Ward Cunningham, "The WyCash Portfolio Management System" (OOPSLA '92 experience report, 1992).** https://c2.com/doc/oopsla92.html
- *Practice:* The origin of the debt metaphor: "Shipping first time code is like going into debt. A little debt speeds development so long as it is paid back promptly with a rewrite." The cost is the "interest" paid on not-quite-right code.
- *Trade-offs:* The metaphor is often stretched to mean "any bad code". Cunningham meant code written with today's best understanding and refactored as understanding improves.
- *Grade:* P (the originating source).

**Martin Fowler, "Technical Debt Quadrant" (bliki, 14 Oct 2009).** https://martinfowler.com/bliki/TechnicalDebtQuadrant.html **and "Technical Debt" (bliki, 2019).** https://martinfowler.com/bliki/TechnicalDebt.html
- *Practice:* Debt is classified as reckless or prudent, and deliberate or inadvertent. "Prudent-inadvertent" debt ("now we know how we should have done it") is inevitable.
- *Agent applicability:* An agent that takes a shortcut should label it as prudent-deliberate debt, with a recorded TODO or issue and the reason, rather than producing reckless-inadvertent debt.
- *Grade:* P.

**Martin Fowler, "Is High Quality Software Worth the Cost?" (2019).** https://martinfowler.com/articles/is-quality-worth-cost.html
- *Practice:* Internal quality reduces the cost of future features. The cross-over point is weeks, not months.
- *Trade-offs:* The argument cites DORA data but the cross-over claim itself is anecdotal.
- *Grade:* P.

**Kent Beck, *Tidy First? A Personal Exercise in Empirical Software Design* (O'Reilly, October 2023).** O'Reilly catalogue (publisher page blocks automated fetch; release month confirmed via O'Reilly's listing, with retailers giving Oct–Nov 2023).
- *Practice:* Small "tidyings" (guard clauses, dead-code removal, extracting helpers, reordering) are kept in separate commits or PRs from behaviour changes. Decide whether to tidy first, after, later, or never using coupling, cohesion, and the economics of optionality (time value of money).
- *Trade-offs:* Personal and explicitly exploratory. It provides no team-level data.
- *Agent applicability:* High. Agents should separate structural changes from behavioural ones in different commits or PRs, which also makes review easier.
- *Grade:* P.

---

## 5. Planning and incremental delivery

**DORA, "Capabilities: Working in small batches".** https://dora.dev/capabilities/working-in-small-batches/
- *Practice:* Decompose features into slices that can be completed and integrated in under a day, and deliver independently valuable increments.
- *Evidence:* Batch size is among the capabilities in DORA's predictive model.
- *Agent applicability:* Agents should cap diff size and split work into independently mergeable steps.
- *Grade:* E/C.

**Google Engineering Practices, "Small CLs".** https://google.github.io/eng-practices/review/developer/small-cls.html
- *Practice:* One self-contained change per CL. Separate refactorings from feature changes. Keep tests in the same CL as the code they test.
- *Rationale:* Small changes are reviewed faster and more thoroughly, are less likely to introduce bugs, waste less work if rejected, and are easier to roll back.
- *Grade:* C.

**Feature toggles** (section 11) and **Shape Up** (section 1) also apply here.

---

## 6. Code review

**Google Engineering Practices, *Code Review Developer Guide*.** https://google.github.io/eng-practices/review/ (living document)
- *Practice:*
  - "Reviewers should favor approving a CL once it is in a state where it definitely improves the overall code health of the system being worked on, even if the CL isn't perfect."
  - Response time: "One business day is the maximum time it should take to respond to a code review request" ([speed](https://google.github.io/eng-practices/review/reviewer/speed.html)).
  - What to look for: design, functionality, complexity, tests, naming, comments, style, and docs.
  - Disagreements are escalated rather than left to stall.
- *Agent applicability:* Gives an agent reviewer a clear approval bar ("improves code health", not "perfect"). Prefix non-blocking comments with "Nit:".
- *Grade:* C.

**Sadowski, Söderberg, Church, Sipko, Bacchelli, "Modern Code Review: A Case Study at Google" (ICSE-SEIP 2018).** https://research.google/pubs/modern-code-review-a-case-study-at-google/
- *Method:* 12 interviews, a survey of 44 respondents, and log analysis of 9 million reviewed changes.
- *Findings:* Covers the motivations behind Google's review process (education, maintaining norms, gatekeeping, and accident prevention, as well as defect finding), its practices, and developer satisfaction. The paper reports that Google's reviews are characteristically small and quick. Detailed figures are in the full paper.
- *Grade:* E.

**Bacchelli and Bird, "Expectations, Outcomes, and Challenges of Modern Code Review" (ICSE 2013, pp. 712–721, DOI 10.1109/ICSE.2013.6606617).** https://2013.icse-conferences.org/content/expectations-outcomes-and-challenges-modern-code-review.html
- *Findings:* Microsoft developers cite finding defects as the main motivation, but reviews yield fewer defects than expected and deliver knowledge transfer, team awareness, and alternative solutions instead. The key difficulty is understanding the change.
- *Agent applicability:* Agent-authored PRs must be designed for reviewer comprehension (rationale, scope, and how it was tested), not just correctness. Agent reviewers should not be sold as primarily defect finders.
- *Grade:* E.

**Rouan Wilsenach, "Ship / Show / Ask" (martinfowler.com, 2021).** https://martinfowler.com/articles/ship-show-ask.html
- *Practice:* Each change is classified as Ship (merge without review), Show (merge, then notify for review), or Ask (pre-merge review).
- *Disagreement:* This challenges universal blocking pre-merge review. DORA's trunk-based guidance also lists heavyweight and asynchronous review as a pitfall.
- *Grade:* P.

---

## 7. Testing

**Kent Beck, *Test-Driven Development: By Example* (Addison-Wesley, 2002).** Book; a locator and summary is Fowler's bliki entry https://martinfowler.com/bliki/TestDrivenDevelopment.html
- *Practice:* Red, green, refactor. Take tiny steps and keep a test list.
- *Agent applicability:* The "failing test first" pattern gives an agent a falsifiable target and a stop condition. It is especially valuable for bug fixes, where a reproduction test should come before the fix.
- *Grade:* P. Empirical studies of TDD give mixed results on quality and productivity, which is why it remains debated.

**Fowler, Beck, Heinemeier Hansson, "Is TDD Dead?" (five recorded conversations, 9 May – 4 June 2014).** https://martinfowler.com/articles/is-tdd-dead/ **and DHH, "TDD is dead. Long live testing." (2014).** https://dhh.dk/2014/tdd-is-dead-long-live-testing.html
- *Disagreement:*
  - DHH argues TDD causes "test-induced design damage", meaning over-mocked, over-indirected designs.
  - Beck attributes such damage to design choices, not to TDD.
  - Fowler argues that heavy mocking was never essential to TDD.
- *Agreement:* Self-testing code is essential, and TDD fits some contexts better than others. In Fowler's words, "you don't have enough tests… if you can't confidently change the code."
- *Agent applicability:* Mandate self-testing code, not TDD ritual. Watch for agents producing mock-heavy tests that verify their own implementation.
- *Grade:* P (structured debate).

**Martin Fowler, "Test Pyramid" (bliki, 1 May 2012)** https://martinfowler.com/bliki/TestPyramid.html **and Ham Vocke, "The Practical Test Pyramid" (2018)** https://martinfowler.com/articles/practical-test-pyramid.html
- *Practice:* Many fast unit tests, fewer service or integration tests, and very few end-to-end UI tests. Vocke adds contract tests, and the advice to push a test down the pyramid whenever possible.
- *Grade:* P/C.

**Disagreement on test shape.**
- Spotify's "testing honeycomb" (André Schaffer, Jan 2018) favours integration tests for microservices: https://engineering.atspotify.com/2018/01/testing-of-microservices
- Kent C. Dodds' "Testing Trophy" emphasises integration tests and static analysis for front-end code: https://kentcdodds.com/blog/the-testing-trophy-and-testing-classifications
- Fowler, "On the Diverse And Fantastical Shapes of Testing" (2 June 2021), https://martinfowler.com/articles/2021-test-shapes.html, argues the debate is largely semantic. "Unit" and "integration" mean different things to different people (solitary versus sociable tests). What matters is tests that are fast, reliable, and fail only for useful reasons.
- *Agent applicability:* Define test-quality criteria (speed, determinism, failure meaningfulness) rather than mandated ratios.

**Google SRE book, "Testing for Reliability"** https://sre.google/sre-book/testing-reliability/ (2016) covers production-oriented testing: canaries, configuration tests, and stress tests.
- *Grade:* C.

---

## 8. Debugging

**David J. Agans, *Debugging: The 9 Indispensable Rules for Finding Even the Most Elusive Software and Hardware Problems* (AMACOM, 2002).** https://debuggingrules.com/ (blocks automated fetch; rules confirmed via several university course materials, e.g. https://courses.cs.washington.edu/courses/cse466/15au/pdfs/lectures/DebuggingRules.pdf)
- *Practice:* The nine rules:
  1. Understand the system.
  2. Make it fail.
  3. Quit thinking and look.
  4. Divide and conquer.
  5. Change one thing at a time.
  6. Keep an audit trail.
  7. Check the plug.
  8. Get a fresh view.
  9. If you didn't fix it, it ain't fixed.
- *Problem:* Guess-driven debugging and fixes that don't hold.
- *Trade-offs:* Heuristic aphorisms drawn from war stories, mostly from hardware and embedded work.
- *Agent applicability:* Very high. The rules map onto an agent debugging loop: reproduce before fixing; gather observations (logs, traces) rather than theorise; bisect; make one change per experiment; log hypotheses and results; verify that the fix removes the reproduction. "Quit thinking and look" directly counters LLMs' tendency to pattern-match a plausible cause.
- *Grade:* P (widely taught).

**Brendan Gregg, "The USE Method" (2012)** https://www.brendangregg.com/usemethod.html **and "Performance Analysis Methodology".** https://www.brendangregg.com/methodology.html
- See section 14. Gregg also catalogues anti-methods such as the "streetlight" and "random change" anti-methods, which are useful negative examples for debugging agents.

**Google SRE book, "Effective Troubleshooting" chapter** (2016) https://sre.google/sre-book/effective-troubleshooting/ describes the hypothetico-deductive loop: triage, examine, diagnose, test, treat. *Grade:* C.

---

## 9. Release and operational readiness

**Google SRE book, "Release Engineering" (Dinah McNutt; 2016).** https://sre.google/sre-book/release-engineering/
- *Practice:* Self-service releases, high velocity, hermetic and reproducible builds, enforcement of policies and procedures, and configuration managed as code.
- *Grade:* C.

**Google SRE Workbook, "Canarying Releases" (2018).** https://sre.google/workbook/canarying-releases/
- *Practice:* Expose a change to a small slice of traffic, compare canary metrics against a control, and promote or roll back.
- *Agent applicability:* Agents preparing releases should specify the rollout plan and rollback trigger.
- *Grade:* C.

**Google SRE book, "Postmortem Culture: Learning from Failure" (Lunney, Lueder; 2016).** https://sre.google/sre-book/postmortem-culture/ **with the workbook companion.** https://sre.google/workbook/postmortem-culture/
- *Practice:* Triggers are defined in advance: user-visible downtime beyond a threshold, any data loss, on-call intervention, long resolution time, or monitoring failure. Postmortems are blameless, focusing on contributing causes "without indicting any individual or team". Drafts are reviewed and shared widely.
- *Agent applicability:* Agents can draft blameless timelines and action items from incident data.
- *Grade:* C.

**Google SRE Workbook, "Implementing SLOs".** https://sre.google/workbook/implementing-slos/ **and SRE book, "Embracing Risk"** (error budgets).
- *Practice:* Error budgets decide when to slow releases.
- *Grade:* C.

**Twelve-Factor App** (section 3) also applies here: dev/prod parity and disposability.

**DORA capabilities: Continuous Integration.** https://dora.dev/capabilities/continuous-integration/ *Grade:* E/C.

---

## 10. Documentation and communication

**Daniele Procida, *Diátaxis*.** https://diataxis.fr/
- *Practice:* Four documentation types, each with distinct user needs: tutorials (learning), how-to guides (goals), reference (information), and explanation (understanding). Don't mix them.
- *Trade-offs:* A framework for structure, not quality. Some content straddles types.
- *Agent applicability:* Classify any doc an agent writes into exactly one type. This prevents tutorial or reference sprawl in READMEs.
- *Grade:* C (adopted by Canonical, Django, and others).

**Conventional Commits 1.0.0.** https://www.conventionalcommits.org/en/v1.0.0/
- *Practice:* Structured commit messages in the form `type(scope)!: description`, plus a body and footers. A `BREAKING CHANGE` footer maps to a SemVer major bump.
- *Trade-offs:* Reduces free-form context, and teams sometimes game the types. It suits libraries more than applications.
- *Agent applicability:* High. It is machine-checkable and drives changelogs.
- *Grade:* S (community spec).

**Nygard ADRs, design docs, and RFCs** (section 2) are the main decision-communication artefacts. **Reilly, "Being Glue"** (section 0) covers the communication work around them.

---

## 11. Parallel development and branching

**Paul Hammant et al., *Trunk Based Development*.** https://trunkbaseddevelopment.com/
- *Practice:* Everyone commits to a single trunk, either directly or through short-lived feature branches lasting no more than a day or two. Release from trunk or from short-lived release branches. Hide incomplete work with feature flags or branch by abstraction.
- *Grade:* C/P.

**DORA, "Capabilities: Trunk-based development".** https://dora.dev/capabilities/trunk-based-development/
- *Evidence:* DORA 2016–2017 data associate high performance with three or fewer active branches, merging to trunk at least daily, and no code freezes or integration phases.
- *Pitfalls listed:* Heavyweight or asynchronous code review; not running automated tests before commit.
- *Grade:* E.

**Martin Fowler, "Patterns for Managing Source Code Branches" (28 May 2020).** https://martinfowler.com/articles/branching-patterns.html **and "Continuous Integration" (revised 2024).** https://martinfowler.com/articles/continuousIntegration.html
- *Position:* Fowler prefers CI (mainline integration) for commercial teams. Feature branching "makes a whole lot of sense" for open source, where a small group of trusted maintainers reviews work from many unknown contributors. Pull-request workflows suit low-trust settings.
- *Grade:* P.

**Vincent Driessen, "A successful Git branching model" (5 Jan 2010; reflection note added 5 Mar 2020).** https://nvie.com/posts/a-successful-git-branching-model/
- *Practice:* git-flow (develop, feature, release, and hotfix branches).
- *Author's 2020 note:* For teams doing continuous delivery, "I would suggest to adopt a much simpler workflow" such as GitHub flow. git-flow still suits explicitly versioned software, or software with several versions supported in the field.
- *Grade:* P.

**Pete Hodgson, "Feature Toggles (aka Feature Flags)" (martinfowler.com; first published Jan–Feb 2016, updated 9 Oct 2017).** https://martinfowler.com/articles/feature-toggles.html
- *Practice:* Four toggle categories: release, experiment, ops, and permissioning. Toggles decouple deploy from release.
- *Costs:* Toggles are inventory with a carrying cost. They create combinatorial test states and proliferate through the code. Mitigations are expiry dates, "time bombs", and a limit on the number of live flags. Knight Capital is cited as a warning.
- *Grade:* P/C.

**Disagreement: trunk-based development versus feature branches.**
- DORA's evidence and Fowler favour trunk-based development and CI.
- Driessen's git-flow, and open-source PR workflows, favour isolation.
- Even Driessen now recommends simpler flows for continuous delivery.
- The resolution in the sources is contextual: trust level, release model (continuous versus versioned), and contributor population.

*Agent-specific note:* Parallel agents working on separate branches or worktrees are, in effect, feature branches. The trunk-based evidence argues for:
- keeping agent branches short-lived (hours);
- rebasing and integrating at least daily;
- hiding incomplete work behind flags rather than in long-lived branches;
- running the full fast test suite before merge.

The asynchronous-review pitfall that DORA lists becomes acute when agents produce PRs faster than humans can review them.

---

## 12. Security

**NIST SP 800-218, *Secure Software Development Framework (SSDF) Version 1.1* (Final, 3 Feb 2022).** https://csrc.nist.gov/pubs/sp/800/218/final
- *Practice:* Four practice groups:
  - Prepare the Organization (PO);
  - Protect the Software (PS);
  - Produce Well-Secured Software (PW), which includes threat modelling, reviewing and analysing code, and testing executable code;
  - Respond to Vulnerabilities (RV).
- *Status note:* SSDF v1.2 (SP 800-218r1) was released as an initial public draft on 17 Dec 2025 in response to EO 14306. Comments closed on 30 Jan 2026. No final version 1.2 was found as of this compilation.
- *Trade-offs:* Outcome-based, not prescriptive. It maps to other frameworks rather than specifying tools.
- *Agent applicability:* Gives agent security checks a provenance taxonomy (PW.7 code review and analysis; PS.1 protecting code integrity). Supply-chain integrity (PS) is directly relevant to agents that install dependencies.
- *Grade:* S.

**OWASP, *Application Security Verification Standard (ASVS) 5.0.0* (30 May 2025).** https://asvs.owasp.org/
- *Practice:* Verifiable security requirements organised by chapter, with three assurance levels.
- *Agent applicability:* Requirement-level and testable, so it suits agent checklists better than the Top 10 does.
- *Grade:* S (community standard).

**OWASP, *Top 10:2025*.** https://top10.owasp.org/2025
- *Categories:*
  - A01 Broken Access Control
  - A02 Security Misconfiguration
  - A03 Software Supply Chain Failures
  - A04 Cryptographic Failures
  - A05 Injection
  - A06 Insecure Design
  - A07 Authentication Failures
  - A08 Software or Data Integrity Failures
  - A09 Security Logging and Alerting Failures
  - A10 Mishandling of Exceptional Conditions
- *Trade-offs:* An awareness document. OWASP itself says to use ASVS for verification.
- *Agent applicability:* The new A03 (supply chain) and A10 (exception handling) apply directly to agent-written code and agent-installed dependencies.
- *Grade:* C/S.

---

## 13. Accessibility

**W3C, *Web Content Accessibility Guidelines (WCAG) 2.2* (W3C Recommendation; first published 5 Oct 2023; current version dated 12 Dec 2024).** https://www.w3.org/TR/WCAG22/ **and "What's New in WCAG 2.2".** https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/
- *Practice:* Four principles (perceivable, operable, understandable, robust) with testable success criteria at levels A, AA, and AAA. Version 2.2 adds focus not obscured, dragging movements, target size (minimum), consistent help, redundant entry, and accessible authentication, and removes 4.1.1 Parsing.
- *Trade-offs:* Many criteria need human judgement. Automated tools catch only a subset of issues. A major restructuring (WCAG 3) is in progress as a multi-year effort.
- *Agent applicability:* An agent can enforce automatable criteria (contrast, labels, target size, focus) and should flag the criteria that need human review, rather than claiming conformance.
- *Grade:* S.

**W3C WAI, *ARIA Authoring Practices Guide*.** https://www.w3.org/WAI/ARIA/apg/
- *Practice:* Keyboard and ARIA patterns for widgets. The guide's own first rule is to prefer native HTML over ARIA.
- *Grade:* C.

---

## 14. Performance

**Brendan Gregg, "The USE Method" (2012).** https://www.brendangregg.com/usemethod.html
- *Practice:* For every resource, check utilisation, saturation, and errors. This is a systematic checklist that avoids streetlight debugging.
- *Grade:* P/C (widely adopted in systems performance work).

**Google, "Web Vitals".** https://web.dev/articles/vitals
- *Practice:* Core Web Vitals are LCP (loading), INP (interactivity; it replaced FID in 2024), and CLS (visual stability). Each has a "good" threshold, assessed at the 75th percentile of field data.
- *Trade-offs:* Web-only and Google-defined, though they affect search ranking.
- *Agent applicability:* Gives concrete regression gates for front-end changes.
- *Grade:* C.

**ISO/IEC 25010:2023, *Product quality model* (edition 2, 15 Nov 2023).** https://www.iso.org/standard/78176.html (ISO blocks automated fetch; edition and date confirmed via ISO search snippets and the IEC webstore)
- *Practice:* Nine product-quality characteristics: functional suitability, performance efficiency, compatibility, interaction capability, reliability, security, maintainability, flexibility, and safety. The 2023 edition adds safety and renames usability and portability. Characteristic names follow commonly cited summaries of the 2023 edition and should be checked against the standard text.
- *Agent applicability:* A complete checklist of non-functional dimensions for agent design reviews.
- *Grade:* S.

**DDIA** (section 3) covers latency percentiles and tail latency, and describes measuring percentiles rather than averages.

---

## 15. Interface contracts and versioning (supporting standards)

**OpenAPI Initiative, *OpenAPI Specification* (latest v3.2.1, dated 10 Sept 2026 on the spec page).** https://spec.openapis.org/oas/latest.html
- *Practice:* A machine-readable HTTP API contract that enables contract-first design, generated clients and docs, and contract tests.
- *Agent applicability:* An agent changing an API should update the spec and check for breaking changes.
- *Grade:* S.

**Tom Preston-Werner, *Semantic Versioning 2.0.0*.** https://semver.org/
- *Practice:* MAJOR.MINOR.PATCH, where a major bump marks an incompatible API change. It requires a declared public API.
- *Trade-offs:* "Compatible" is a judgement call. Hyrum's Law (SWE at Google) notes that all observable behaviour gets depended on.
- *Grade:* S.

---

## Points of disagreement (summary)

1. **Trunk-based development versus feature branches.** DORA (empirical), Fowler, and trunkbaseddevelopment.com favour short-lived branches or trunk with daily integration. git-flow and open-source PR models favour isolation, and Driessen himself (2020) limits git-flow to versioned or multi-version software. Fowler endorses feature branches for open-source and low-trust contexts.
2. **Pre-merge review as a universal gate.** Google's guide and most companies require it. Ship/Show/Ask and DORA's TBD pitfalls warn that blocking or asynchronous review slows integration. Empirically (Bacchelli and Bird), review's main yield is understanding and knowledge transfer rather than defects.
3. **TDD.** Beck and Fowler see test-first as valuable but context-dependent. DHH argues it can damage design through over-mocking. They agree that self-testing code is the requirement.
4. **Test shape.** Pyramid versus honeycomb versus trophy. Fowler (2021) argues the debate is mostly definitional.
5. **Design-doc weight.** The range runs from Nygard's one-page ADRs, through Ubl's "don't write one if it's unambiguous" and 10–20 page sweet spot, to Squarespace and Uber's mandatory templated RFCs with approvers.
6. **Function size and comments.** Ousterhout favours deep modules and comments that capture design intent, in contrast to the short-function, self-documenting-code school.
7. **AI productivity.** DORA 2024 found AI adoption associated with lower delivery throughput and stability. DORA 2025 calls AI an amplifier. METR 2025 found a 19% slowdown for experts, and METR 2026 found likely speedups but unreliable measurement. All of these sources warn against using self-reported gains.

## Implications for an agent-workflow product (derived from the sources above)

- **Batch size is the master variable** (Accelerate, DORA, Google small CLs, TBD). Enforce small, single-purpose diffs; separate tidying from behaviour changes (Beck); and integrate daily.
- **Decisions need durable records** (Nygard, Ubl). Read ADRs first, draft new ones at decision points, and scale the document to ambiguity.
- **Reproduce before fixing** (Agans rules 2, 3 and 9; TDD). A failing test is both the agent's target and its stop condition.
- **Optimise PRs for reviewer comprehension** (Bacchelli and Bird; Google's guide). Include rationale, scope, alternatives, and how the change was verified.
- **Use standards as checklists, not claims** (ASVS, SSDF, WCAG 2.2, ISO 25010). Automate what is checkable and flag what needs human judgement.
- **Measure outcomes, not sentiment** (DORA metrics including rework rate; METR's perception gap).
