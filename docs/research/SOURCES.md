# Sources

The index of every external source used in Softrune's research, as of 2026-12-14. Fuller notes on each source (the practice it describes, its trade-offs and how it applies) are in [`findings/`](findings/). How sources are graded is described in [`../RESEARCH_METHODOLOGY.md`](../RESEARCH_METHODOLOGY.md).

**Columns**
- **Grade:** E empirical · S standard · C industry consensus · V vendor documentation · P practitioner · O opinion
- **Checked:** ✓ the page was opened during research · L confirmed through listings or citations only, because the site blocks automated access · 2° a detail came from secondary coverage

The personal archive (Source A) is not listed here. It is private and is described in [`personal-workflow-analysis.md`](personal-workflow-analysis.md).

## 1. Agent platforms (official documentation)

Per-host notes: [`findings/agent-docs-claude-code.md`](findings/agent-docs-claude-code.md), [`findings/agent-docs-cursor.md`](findings/agent-docs-cursor.md), [`findings/agent-docs-codex.md`](findings/agent-docs-codex.md) and [`findings/agent-docs-antigravity.md`](findings/agent-docs-antigravity.md). Each capability's citations are in [`../agent-capability-matrix.md`](../agent-capability-matrix.md).

| Organisation | Source | URL | Date | Grade | Checked |
|---|---|---|---|---|---|
| Anthropic | Claude Code documentation (memory, skills, hooks, subagents, plugins, MCP, permissions, worktrees, headless) | https://code.claude.com/docs/en/ | undated; v2.1.x | V | ✓ |
| Anthropic | Best practices for Claude Code | https://code.claude.com/docs/en/best-practices | undated | V | ✓ |
| Anthropic | Effective context engineering for AI agents | https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents | 2025-09-29 | V | ✓ |
| Anthropic | Building effective agents | https://www.anthropic.com/engineering/building-effective-agents | 2024-12-19 | V | ✓ |
| Anthropic | Writing effective tools for agents | https://www.anthropic.com/engineering/writing-tools-for-agents | 2025-09-11 | V | ✓ |
| Anthropic | Equipping agents for the real world with Agent Skills | https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills | 2025-10-16, updated 2025-12-18 | V | ✓ |
| Anthropic | How we built our multi-agent research system | https://www.anthropic.com/engineering/multi-agent-research-system | 2025-06-13 | V | ✓ |
| Anthropic | Claude Code auto mode | https://www.anthropic.com/engineering/claude-code-auto-mode | 2026-03-25 | V | ✓ |
| Anthropic | Beyond permission prompts (sandboxing) | https://www.anthropic.com/engineering/claude-code-sandboxing | late 2025 | V | ✓ |
| Anthropic | How AI is transforming work at Anthropic | https://www.anthropic.com/research/how-ai-is-transforming-work-at-anthropic | 2025 | V/S | ✓ |
| Agent Skills | Agent Skills open standard | https://agentskills.io | n/a | S (community) | ✓ |
| Cursor / Grok Build | Agents Window documentation (rules, skills, hooks, subagents, worktrees, plugins, MCP, run modes, permissions) | https://docs.grok.com/build/ (redirected from cursor.com/docs) | undated | V | ✓ |
| Cursor | Best practices for coding with agents (Lee Robinson) | https://cursor.com/blog/agent-best-practices | 2026-01-09 | V | ✓ |
| Cursor | Changelog | https://cursor.com/changelog | ongoing | V | ✓ |
| OpenAI | Codex documentation (AGENTS.md, skills, config, hooks, subagents, worktrees, plugins, MCP, exec, SDK) | https://learn.chatgpt.com/ (redirected from developers.openai.com/codex) | undated; CLI 0.177.4 | V | ✓ |
| OpenAI | Codex best practices | https://learn.chatgpt.com/guides/best-practices | undated | V | ✓ |
| OpenAI | Codex changelog | https://learn.chatgpt.com/codex/changelog | ongoing | V | ✓ |
| AAIF / Linux Foundation | AGENTS.md | https://agents.md/ | n/a | S (community) | ✓ |
| OpenAI | Agentic AI Foundation announcement | https://openai.com/index/agentic-ai-foundation/ | 2025-12-09 | V | ✓ |
| Google | Antigravity documentation (rules, skills, workflows migration, subagents, artifacts, MCP, permissions, sandbox, hooks, plugins, learn) | https://antigravity.google/docs/ | undated; App 2.40.0 | V | ✓ |
| Google | Antigravity changelog | https://antigravity.google/docs/changelog/ | ongoing | V | ✓ |
| Google | Build with Google Antigravity (launch post) | https://developers.googleblog.com/build-with-google-antigravity-our-new-agentic-development-platform/ | 2025-11-20 | V | ✓ |
| Google Cloud | Choosing your surface: Antigravity 2.0, CLI, IDE or SDK | https://cloud.google.com/blog/topics/developers-practitioners/choosing-your-surface-antigravity-20-antigravity-cli-antigravity-ide-or-antigravity-sdk | 2026-06-10 | V | ✓ |
| Google | Authoring Google Antigravity Skills (codelab) | https://codelabs.developers.google.com/getting-started-with-antigravity-skills | undated | V | ✓ |
| Google | gemini-cli README | https://github.com/google-gemini/gemini-cli | ongoing | V | ✓ |
| Agent Plugins | Agent Plugins specification | https://agent-plugins.org | n/a | S (community) | 2° (cited by Cursor, Codex and Antigravity docs) |

## 2. Empirical studies on AI-assisted development

| Author / org | Title | URL | Date | Grade | Checked |
|---|---|---|---|---|---|
| METR | Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity | https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/ | 2025-07-10 | E | ✓ |
| METR | Uplift update | https://metr.org/blog/2026-02-24-uplift-update/ | 2026-02-24 | E | ✓ |
| Peng et al. | The Impact of AI on Developer Productivity: Evidence from GitHub Copilot | https://arxiv.org/abs/2302.06590 | 2023-02 | E | ✓ |
| Cui et al. | The Effects of Generative AI on High-Skilled Work (three field experiments) | https://papers.ssrn.com/abstract=4945566 | 2025 | E | ✓ |
| Paradis et al. (Google) | How much does AI impact development speed? An enterprise-based RCT | https://arxiv.org/abs/2410.12944 | 2024 | E | ✓ |
| DORA (Google) | Accelerate State of DevOps 2024 | https://dora.dev/research/2024/dora-report/ | 2024-10 | E (survey) | ✓ (widely quoted figures not verified) |
| DORA (Google) | State of AI-assisted Software Development 2025 | https://dora.dev/research/2025/dora-report/ | 2025-09 | E (survey) | ✓ |
| GitClear | AI Copilot Code Quality: 2025 Look Back | https://www.gitclear.com/ai_assistant_code_quality_2025_research | 2025 | E (vendor, observational) | ✓ |
| CodeRabbit | State of AI vs Human Code Generation | https://www.coderabbit.ai/blog/state-of-ai-vs-human-code-generation-report | 2025-12-17 | E (vendor, observational) | ✓ |
| Veracode | 2025 GenAI Code Security Report | https://www.veracode.com/reports/2025-genai-code-security-report/ | 2025-07-30 | E (vendor benchmark) | ✓ |
| Stack Overflow | Developer Survey 2025 | https://stackoverflow.co/company/press/archive/stack-overflow-2025-developer-survey/ | 2025 | S (survey) | ✓ |
| Gloaguen et al. (ETH Zurich) | Evaluating AGENTS.md: Are Repository-Level Context Files Helpful for Coding Agents? | https://arxiv.org/abs/2602.11988 | 2026-02 (v3 2026-09) | E | ✓ |
| Lulla et al. | On the Impact of AGENTS.md Files on the Efficiency of AI Coding Agents | https://arxiv.org/abs/2601.20404 | 2026-01 | E | ✓ |
| Cemri et al. (UC Berkeley) | Why Do Multi-Agent LLM Systems Fail? | https://arxiv.org/abs/2503.13657 | 2025 | E | ✓ |
| Spracklen et al. | We Have a Package for You! (package hallucination) | https://arxiv.org/abs/2406.10279 | USENIX Sec 2025 | E | ✓ |
| — | Your AI, My Shell (prompt injection in coding agents) | https://arxiv.org/abs/2509.22040 | 2025-09 | E | ✓ |
| — | VISTA (design-to-code agent benchmark) | https://arxiv.org/abs/2605.26144 | 2026-05 | E | ✓ |
| — | Coding with Eyes (visual feedback for GUI coding) | https://arxiv.org/abs/2604.19750 | 2026-03 | E | ✓ |

## 3. Practitioner reports and assessments of agentic coding

| Author | Title | URL | Date | Grade | Checked |
|---|---|---|---|---|---|
| Simon Willison | Here's how I use LLMs to help me write code | https://simonwillison.net/2025/Mar/11/using-llms-for-code/ | 2025-03-11 | P | ✓ |
| Simon Willison | The lethal trifecta for AI agents | https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/ | 2025-06-16 | O | ✓ |
| Simon Willison | Designing agentic loops | https://simonwillison.net/2025/Sep/30/designing-agentic-loops/ | 2025-09-30 | P | ✓ |
| Simon Willison | Embracing the parallel coding agent lifestyle | https://simonwillison.net/2025/Oct/5/parallel-coding-agents/ | 2025-10-05 | P | ✓ |
| Harper Reed | My LLM codegen workflow atm | https://harper.blog/2025/02/16/my-llm-codegen-workflow-atm/ | 2025-02-16 | P | ✓ |
| Kent Beck | Augmented Coding: Beyond the Vibes | https://newsletter.kentbeck.com/p/augmented-coding-beyond-the-vibes | 2025-06-25 | P | ✓ |
| Armin Ronacher | Agentic Coding Recommendations | https://lucumr.pocoo.org/2025/6/12/agentic-coding/ | 2025-06-12 | P | ✓ |
| Armin Ronacher | A Year of Vibes | https://lucumr.pocoo.org/2025/12/22/a-year-of-vibes/ | 2025-12-22 | P | ✓ |
| Mitchell Hashimoto | My AI Adoption Journey | https://mitchellh.com/writing/my-ai-adoption-journey | 2026-02-05 | P | ✓ |
| Addy Osmani | My LLM coding workflow going into 2026 | https://addyosmani.com/blog/ai-coding-workflow/ | 2026-01-04 | P | ✓ |
| Geoffrey Huntley | Ralph Wiggum as a "software engineer" | https://ghuntley.com/ralph/ | 2025-07-14 | P | ✓ |
| Steve Yegge | Welcome to Gas Town | https://steve-yegge.medium.com/welcome-to-gas-town-4f25ee16dd04 | 2026-01 | P | 2° |
| Maggie Appleton | Gas Town commentary | https://maggieappleton.com/gastown | 2026 | O | ✓ |
| Cognition (Walden Yan) | Don't Build Multi-Agents | https://cognition.ai/blog/dont-build-multi-agents | 2025-06-12 | V/O | ✓ |
| Cognition | Multi-Agents: What's Actually Working | https://cognition.ai/blog/multi-agents-working | 2026-04 | V/O | 2° |
| Birgitta Böckeler | Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl | https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html | 2025-10-15 | P/O | ✓ |
| Birgitta Böckeler | Context Engineering for Coding Agents | https://martinfowler.com/articles/exploring-gen-ai/context-engineering-coding-agents.html | 2026-02-05 | P/O | ✓ |
| Thoughtworks | Technology Radar: Spec-driven development | https://www.thoughtworks.com/radar/techniques/spec-driven-development | 2025-11 | O | ✓ |
| Thoughtworks | Technology Radar: GitHub Spec Kit | https://www.thoughtworks.com/radar/languages-and-frameworks/github-spec-kit | 2026-04-15 | O | ✓ |
| Thoughtworks | Technology Radar: Ralph loop | https://www.thoughtworks.com/radar/techniques/ralph-loop | 2026-04 | O | ✓ |
| GitHub | Spec-driven development with AI (Spec Kit) | https://github.blog/ai-and-ml/generative-ai/spec-driven-development-with-ai-get-started-with-a-new-open-source-toolkit/ | 2025-09 | V | ✓ |
| AWS | Kiro specs | https://kiro.dev/docs/specs/ | undated | V | ✓ |
| Meta | Agents Rule of Two | https://ai.meta.com/blog/practical-ai-agent-security/ | 2025-10-31 | V/O | ✓ |
| Figma | Design context everywhere you build (MCP server) | https://www.figma.com/blog/design-context-everywhere-you-build/ | 2025 | V | 2° (English URL inferred) |

## 4. Senior engineering practice

| Author / org | Title | URL | Date | Grade | Checked |
|---|---|---|---|---|---|
| Will Larson | Staff Engineer | https://staffeng.com/book | 2021 | P | ✓ |
| Tanya Reilly | The Staff Engineer's Path | O'Reilly catalogue | 2022 | P | L |
| Tanya Reilly | Being Glue | https://noidea.dog/glue | 2019 | P | ✓ |
| Tanya Reilly | The Power of "Yes, if" (Squarespace RFCs) | https://engineering.squarespace.com/blog/2019/the-power-of-yes-if | 2019-09-11 | P | ✓ |
| Forsgren, Humble, Kim | Accelerate | https://itrevolution.com/product/accelerate/ | 2018 | E | ✓ |
| DORA | Software delivery metrics guide | https://dora.dev/guides/dora-metrics/ | living | E/C | ✓ |
| DORA | Capabilities: Working in small batches | https://dora.dev/capabilities/working-in-small-batches/ | living | E/C | ✓ |
| DORA | Capabilities: Trunk-based development | https://dora.dev/capabilities/trunk-based-development/ | living | E | ✓ |
| DORA | Capabilities: Continuous integration | https://dora.dev/capabilities/continuous-integration/ | living | E/C | ✓ |
| Winters, Manshreck, Wright (Google) | Software Engineering at Google | https://abseil.io/resources/swe-book | 2020 | C | ✓ |
| Google | Engineering Practices: Code Review Developer Guide | https://google.github.io/eng-practices/review/ | living | C | ✓ |
| Google | Engineering Practices: Small CLs | https://google.github.io/eng-practices/review/developer/small-cls.html | living | C | ✓ |
| Sadowski et al. | Modern Code Review: A Case Study at Google | https://research.google/pubs/modern-code-review-a-case-study-at-google/ | 2018 | E | ✓ |
| Bacchelli & Bird | Expectations, Outcomes, and Challenges of Modern Code Review | https://2013.icse-conferences.org/content/expectations-outcomes-and-challenges-modern-code-review.html | 2013 | E | ✓ |
| Rouan Wilsenach | Ship / Show / Ask | https://martinfowler.com/articles/ship-show-ask.html | 2021 | P | ✓ |
| Michael Nygard | Documenting Architecture Decisions | https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions | 2011-11-15 | P→C | ✓ |
| ADR community | Architectural Decision Records | https://adr.github.io/ | living | C | ✓ |
| Malte Ubl | Design Docs at Google | https://www.industrialempathy.com/posts/design-docs-at-google/ | 2020-07-06 | P/C | ✓ |
| Gergely Orosz | Scaling Engineering Teams via RFCs | https://blog.pragmaticengineer.com/scaling-engineering-teams-via-writing-things-down-rfcs/ | 2018, updated 2022 | P | ✓ |
| Ryan Singer (Basecamp) | Shape Up | https://basecamp.com/shapeup | 2019 | P | ✓ |
| John Ousterhout | A Philosophy of Software Design | https://web.stanford.edu/~ouster/cgi-bin/book.php | 2018 / 2021 | P | ✓ |
| Kleppmann, Riccomini | Designing Data-Intensive Applications (2nd ed.) | https://dataintensive.net/ | 2017 / 2026 | P | ✓ |
| Simon Brown | The C4 model | https://c4model.com/ | living | C | ✓ |
| Adam Wiggins | The Twelve-Factor App | https://12factor.net/ | 2011 / 2017 | C | ✓ |
| Ward Cunningham | The WyCash Portfolio Management System (technical debt) | https://c2.com/doc/oopsla92.html | 1992 | P | ✓ |
| Martin Fowler | Technical Debt Quadrant | https://martinfowler.com/bliki/TechnicalDebtQuadrant.html | 2009 | P | ✓ |
| Martin Fowler | Is High Quality Software Worth the Cost? | https://martinfowler.com/articles/is-quality-worth-cost.html | 2019 | P | ✓ |
| Kent Beck | Tidy First? | O'Reilly catalogue | 2023-10 | P | L |
| Kent Beck | Test-Driven Development: By Example | https://martinfowler.com/bliki/TestDrivenDevelopment.html (locator) | 2002 | P | L |
| Fowler, Beck, Heinemeier Hansson | Is TDD Dead? | https://martinfowler.com/articles/is-tdd-dead/ | 2014 | P | ✓ |
| Martin Fowler | Test Pyramid | https://martinfowler.com/bliki/TestPyramid.html | 2012 | P/C | ✓ |
| Ham Vocke | The Practical Test Pyramid | https://martinfowler.com/articles/practical-test-pyramid.html | 2018 | P/C | ✓ |
| Martin Fowler | On the Diverse and Fantastical Shapes of Testing | https://martinfowler.com/articles/2021-test-shapes.html | 2021-06-02 | P | ✓ |
| Spotify (André Schaffer) | Testing of Microservices (honeycomb) | https://engineering.atspotify.com/2018/01/testing-of-microservices | 2018-01 | P | ✓ |
| Kent C. Dodds | The Testing Trophy | https://kentcdodds.com/blog/the-testing-trophy-and-testing-classifications | 2021 | P | ✓ |
| David J. Agans | Debugging: The 9 Indispensable Rules | https://debuggingrules.com/ | 2002 | P | L |
| Google SRE | Effective Troubleshooting | https://sre.google/sre-book/effective-troubleshooting/ | 2016 | C | ✓ |
| Google SRE | Testing for Reliability | https://sre.google/sre-book/testing-reliability/ | 2016 | C | ✓ |
| Google SRE | Release Engineering | https://sre.google/sre-book/release-engineering/ | 2016 | C | ✓ |
| Google SRE | Canarying Releases | https://sre.google/workbook/canarying-releases/ | 2018 | C | ✓ |
| Google SRE | Postmortem Culture | https://sre.google/sre-book/postmortem-culture/ | 2016 | C | ✓ |
| Google SRE | Implementing SLOs | https://sre.google/workbook/implementing-slos/ | 2018 | C | ✓ |
| Brendan Gregg | The USE Method | https://www.brendangregg.com/usemethod.html | 2012 | P/C | ✓ |
| Paul Hammant et al. | Trunk Based Development | https://trunkbaseddevelopment.com/ | living | C/P | ✓ |
| Martin Fowler | Patterns for Managing Source Code Branches | https://martinfowler.com/articles/branching-patterns.html | 2020-05-28 | P | ✓ |
| Martin Fowler | Continuous Integration | https://martinfowler.com/articles/continuousIntegration.html | revised 2024 | P | ✓ |
| Vincent Driessen | A successful Git branching model | https://nvie.com/posts/a-successful-git-branching-model/ | 2010, note 2020 | P | ✓ |
| Pete Hodgson | Feature Toggles | https://martinfowler.com/articles/feature-toggles.html | 2016–2017 | P/C | ✓ |
| Daniele Procida | Diátaxis | https://diataxis.fr/ | living | C | ✓ |

## 5. Standards and specifications

| Body | Standard | URL | Version / date | Grade | Checked |
|---|---|---|---|---|---|
| NIST | SP 800-218 Secure Software Development Framework | https://csrc.nist.gov/pubs/sp/800/218/final | 1.1 (2022-02-03); 1.2 draft 2025-12-17 | S | ✓ |
| OWASP | Application Security Verification Standard | https://asvs.owasp.org/ | 5.0.0 (2025-05-30) | S | ✓ |
| OWASP | Top 10:2025 | https://top10.owasp.org/2025 | 2025 | C/S | ✓ |
| W3C | Web Content Accessibility Guidelines 2.2 | https://www.w3.org/TR/WCAG22/ | 2023-10-05; current 2024-12-12 | S | ✓ |
| W3C WAI | ARIA Authoring Practices Guide | https://www.w3.org/WAI/ARIA/apg/ | living | C | ✓ |
| Google | Web Vitals | https://web.dev/articles/vitals | living | C | ✓ |
| ISO/IEC | 25010:2023 Product quality model | https://www.iso.org/standard/78176.html | 2023-11-15 | S | L |
| ISO/IEC/IEEE | 29148:2018 Requirements engineering | https://www.iso.org/standard/72089.html | 2018 | S | L |
| OpenAPI Initiative | OpenAPI Specification | https://spec.openapis.org/oas/latest.html | 3.2.1 (2026-09-10) | S | ✓ |
| — | Semantic Versioning 2.0.0 | https://semver.org/ | 2.0.0 | S | ✓ |
| — | Conventional Commits 1.0.0 | https://www.conventionalcommits.org/en/v1.0.0/ | 1.0.0 | S | ✓ |

## 6. Related tools

| Owner | Tool | URL | Version inspected | Use |
|---|---|---|---|---|
| Evidence Codes | Loom (design workflow) | https://github.com/evidence-codes/loom | 0.5.1, plus unreleased commits up to `64f095d` | Integration target; see [`../LOOM_INTEGRATION.md`](../LOOM_INTEGRATION.md) |
| Paul Bakaus | impeccable (design directions, craft, review), which Loom builds on | https://github.com/pbakaus/impeccable | as pinned by Loom | Not used directly; reached through Loom |
| Evidence Codes | Agent Archaeology (session export) | https://github.com/evidence-codes/agent-archaeology | 0.4.0 | Produced the private archive analysed for Source A |
