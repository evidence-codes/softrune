# Research methodology

How Softrune's research is done, so findings can be checked, repeated and updated. This method applies to the initial research (December 2026) and to all future knowledge contributions.

## 1. Four sources

| Source | What it answers | Method | Output |
|---|---|---|---|
| **A. Personal archive** | What an experienced AI-assisted developer actually does | Local-only quantitative scan plus a stratified qualitative sample (§3) | [`research/personal-workflow-analysis.md`](research/personal-workflow-analysis.md) |
| **B. Senior engineering practice** | How experienced engineers and teams work, independent of AI | Literature and primary-source review (§4) | [`research/findings/senior-engineering-sources.md`](research/findings/senior-engineering-sources.md) |
| **C. AI coding practitioners** | What works with coding agents, and what the evidence says | Empirical studies plus vendor and practitioner reports (§4) | [`research/findings/ai-coding-practitioners.md`](research/findings/ai-coding-practitioners.md) |
| **D. Official documentation and standards** | What each agent can really do; what standards require | Official documentation and standards only (§5) | [`research/findings/agent-docs-*.md`](research/findings/), [`agent-capability-matrix.md`](agent-capability-matrix.md) |

The synthesis is [`research/senior-engineering-practices.md`](research/senior-engineering-practices.md). Traceability is in [`knowledge-provenance.md`](knowledge-provenance.md).

## 2. Rules for every finding

Every finding records:
- its original source (URL or archive reference);
- the practice it describes;
- the context it was intended for;
- its limitations;
- an evidence grade;
- the date it was checked.

Findings keep three things apart:
- **Evidence:** what the source says or measured.
- **Interpretation:** what we think it means for Softrune.
- **Confidence:** how much weight it can bear.

Each source is graded on its own evidence (E, S, C, V, P or O; defined in [`research/SOURCES.md`](research/SOURCES.md)). The knowledge entry built from it then gets an evidence label ([`knowledge-provenance.md`](knowledge-provenance.md) §2).

Popularity, star counts and social-media virality are not evidence.

## 3. Source A: archive analysis protocol

**Privacy constraints:** these are non-negotiable.
- The archive is processed only on the owner's machine.
- No archive content goes to an external AI service, search engine or index. Analysis scripts run locally. Subagents doing web research receive no archive content.
- No private conversations, names, paths, credentials or attachments appear in public files. Public documents report aggregates and generalised patterns only.
- The archive is opened read-only and is never modified.
- Redaction is assumed incomplete.

**Procedure:**

1. **Inventory.** Read the archive's README, manifest and `sessions-index.jsonl`. Count sessions by provider and completeness. Note what cannot be analysed (empty, opaque, metadata-only).
2. **Full-corpus scan.** A local script makes one pass over every `messages.jsonl` and extracts:
   - user prompt length and structure;
   - keyword families;
   - tool-call names;
   - shell command classes;
   - artifact writes;
   - skill and subagent use.

   Text the tool injected itself (system reminders, command echoes, compaction summaries) is excluded.
3. **Bias checks.**
   - Look for confounds of time, project and tool.
   - Look for count inflation: for example, Cursor records outside the visible thread.
   - Report counts as sessions-with-X when call totals are unreliable.
4. **Stratified sample.**
   - Within each provider, sessions are ordered by date and split into three time strata.
   - The largest session in each stratum is always included. The rest are drawn with a fixed seed, with at most three sessions per project.
   - From each session, read the first three prompts, the correction prompts and the last prompt.
   - Inspect assistant turns only for the mechanics of interest (delegation, worktrees).
5. **Artifact census.** A file-existence and line-count pass over the owner's project folders, for instruction and planning files. Contents are not copied.
6. **Pattern classification.** Each candidate pattern is labelled one of:
   - **Deliberate method:** recurs across projects and eras, and was initiated or maintained by the user.
   - **Habit:** recurs, with no sign of intent or benefit.
   - **Corrected behaviour:** the user pushed back on it.
   - **Tool-generated:** produced by the agent or tool, not the user.
   - **One-off.**

   Agent suggestions that the user did not endorse are not attributed to the user.
7. **Disposition.** Each pattern is marked recommend, adapt, reject or context-specific, after cross-checking against Sources B–D.
8. **Reproducibility.**
   - The scripts, the sample key (public codes S0–S55 → session IDs) and the aggregate output are kept in a private local folder outside the repository.
   - Anyone with the archive can re-run them.
   - Public documents cite sample codes, never session IDs.

**Limits to disclose:** no outcome measure exists in the archive; recurrence is not success. Keyword proxies over-count. Coverage is limited to the tools and machine exported.

## 4. Sources B and C: literature and practitioner review

1. **Search plan:** the questions come from the product brief's research areas, and each question is searched with generic terms only.
2. **Priority order:**
   1. primary research and standards;
   2. official engineering blogs and books;
   3. first-hand practitioner write-ups with concrete detail;
   4. secondary coverage, used only to locate primaries.
3. **Verification:** every cited URL is opened. When a site blocks automated access, the work's existence and date are confirmed through at least one independent listing, and this is flagged. Figures known only from secondary coverage are marked as such, or left out.
4. **Extraction:** for each source, record author or organisation, URL, date, the practice, the problem it addresses, its trade-offs and limitations, its applicability to Softrune, and its evidence grade.
5. **Disagreement search:** for each major practice, deliberately look for credible dissent. TDD, specification weight, parallelism, review gating and autonomy all have it.
6. **Synthesis:** combine findings by practice area. Record agreement and disagreement. State Softrune's default and why.

## 5. Source D: official documentation

- **Only vendor-owned domains count as official.** A redirect from the vendor's domain is treated as official: for example, `cursor.com/docs` → `docs.grok.com`, and `developers.openai.com/codex` → `learn.chatgpt.com`. Surprising redirects are spot-checked independently with an HTTP request.
- **Each capability is recorded as:**
  - **confirmed:** an official page states it;
  - **partial:** confirmed with a limitation;
  - **unsupported:** documented as absent, deprecated or removed;
  - **needs investigation:** not found, or inconsistent.
- **Dates:** vendor pages are mostly undated, so record the date checked, plus any version numbers the page cites. Changelogs provide dates where available.
- **Third-party claims** (blogs, forums) can raise a question but never confirm a capability.
- **Documented is not working.** Documentation says what should happen. Adapter conformance testing ([`AGENT_COMPATIBILITY.md`](AGENT_COMPATIBILITY.md) §6) checks that it does.

## 6. Tooling and delegation

The initial research used parallel research subagents for Sources B–D, each with a narrow brief. Each reported to a file with its sources. Their outputs were then checked by the lead researcher:
- surprising claims were spot-checked independently (for example, the Cursor rebrand, the documentation redirects and agentskills.io);
- figures a subagent recalled but could not verify were marked unverified (for example, the commonly quoted DORA 2024 effect sizes).

Subagent notes are committed under [`research/findings/`](research/findings/) with a header saying how they were produced.

## 7. Maintenance

| Trigger | Action |
|---|---|
| A host release touching skills, hooks, rules, plugins or permissions | Re-check that host's rows in the capability matrix |
| A new major study or standard version (e.g. SSDF 1.2 final, WCAG 3) | Review the affected knowledge entries |
| An entry's `reviewed_at` older than its cadence | Re-check its sources ([`KNOWLEDGE_ARCHITECTURE.md`](KNOWLEDGE_ARCHITECTURE.md) §7) |
| An evaluation result contradicting an entry | Open a review. Evaluation evidence outranks practitioner opinion |

## 8. Known limitations of the December 2026 research

- **Source A:** only a sample was read qualitatively (56 of 199 conversational sessions, user prompts only). Antigravity is under-represented (13 readable sessions).
- **Sources B and C:** reviewed by agents with a fetch-and-summarise tool, so quotations must be re-checked before they appear in public material.
- **Source D:** reflects documentation on one day. Two of the four hosts reorganised their documentation in 2026.
- **No source was evaluated by running Softrune itself.** Softrune does not exist yet.
