# Knowledge provenance

Every recommendation Softrune makes must be traceable. This document defines:
- the **provenance classes**: where a recommendation comes from;
- the **evidence labels**: how strongly it is supported;
- how agreement and disagreement between sources are recorded;
- the provenance of the first knowledge candidates.

The rules for writing an entry are in [`KNOWLEDGE_ARCHITECTURE.md`](KNOWLEDGE_ARCHITECTURE.md). How sources are found and graded is in [`RESEARCH_METHODOLOGY.md`](RESEARCH_METHODOLOGY.md).

## 1. Provenance classes

An entry may have more than one class. List every class that applies.

| Class | Meaning | Minimum requirement |
|---|---|---|
| `personal-practice` | Observed in the owner's work (personal workflow analysis) | A pattern ID (P1–P18) and its classification. Never enough on its own for a general recommendation |
| `independently-validated` | A personal practice that independent sources also support | At least one non-personal source of grade E, S, C or V that describes the same practice |
| `established-principle` | Codified in standards or long-standing engineering literature | A standard (S), or industry consensus (C) from at least two organisations |
| `official-agent-capability` | Describes what a host agent can do | A link to the vendor's official documentation, with the date checked. Re-checked at every adapter release |
| `practitioner-technique` | Reported by experienced practitioners, without controlled evidence | At least two independent practitioners. One report is `experimental` |
| `experimental` | Promising, but with thin or conflicting evidence | Must say what evidence would promote or retire it |
| `context-specific` | Right in some contexts and wrong in others | Must state the contexts in its applicability and exceptions |

**Rules:**
- A personal practice becomes a Softrune recommendation only if it is independently validated, or if it is labelled `experimental` or `context-specific`.
- Popularity is not evidence. Social-media prompt collections and vendor marketing claims are not sources.

## 2. Evidence labels

Each entry has exactly one primary label: the strongest support it actually has.

| Label | Meaning | Typical sources |
|---|---|---|
| `officially-documented` | The vendor or standards body says so. Used for capabilities and standards | Vendor documentation, W3C, NIST, OWASP, ISO |
| `empirically-supported` | Controlled studies, large surveys with modelling, or log analysis support it | Accelerate/DORA, RCTs, ICSE/USENIX papers |
| `industry-consensus` | Codified and widely adopted by several respected organisations | Google engineering practices, SRE books, ADRs |
| `practitioner-recommendation` | Experienced practitioners recommend it on the basis of their own experience | Practitioner blogs and talks |
| `experimental` | Plausible but unproven, or the evidence conflicts | New techniques, single reports |
| `personal-practice` | Only the owner's archive supports it | Personal workflow analysis |
| `context-specific-preference` | A choice among valid options, made for a stated context | Conventions such as commit style |

**Do not overstate:**
- Vendor data is `officially-documented` for *what the product does*. When a vendor says a technique *works better*, the evidence is at most `practitioner-recommendation`, unless the vendor published a method that others can check.
- Empirical evidence about one setting does not transfer automatically. For example, an RCT on autocomplete-era tools says little about agents. Record the setting in the entry's `applicability`.

## 3. Agreement and disagreement

Each entry has a `consensus` field:

| Value | Meaning |
|---|---|
| `agree` | Every source consulted points the same way |
| `mostly-agree` | Minority dissent exists; summarise it in `disagreements` |
| `contested` | Credible sources disagree; `disagreements` must give each position, its context and its evidence |
| `single-source` | Only one source; usually `experimental` |

When sources disagree, the entry does not pick a winner silently. It states the default Softrune applies, the reason, and the conditions under which the other position applies. For examples, see [`research/senior-engineering-practices.md`](research/senior-engineering-practices.md) §4.

**Superseding knowledge:**
- An `accepted` entry is never silently replaced.
- A new finding that contradicts it opens a review. The outcome is recorded in the entry's `history`: kept, amended, or deprecated with a pointer to its replacement.

## 4. Provenance of the initial knowledge candidates

All entries are `status: candidate` until reviewed.

| Entry | Classes | Evidence label | Consensus | Personal | Independent support |
|---|---|---|---|---|---|
| `principles/evidence-before-done` | personal-practice, independently-validated, established-principle | empirically-supported | agree | P11 | VISTA 2026; METR 2025 (perception gap); Anthropic and OpenAI guidance; Agans rule 9 |
| `principles/proportionate-process` | independently-validated, context-specific | practitioner-recommendation | mostly-agree | P1, P3 | Ubl (when not to write a design doc); Böckeler and Thoughtworks Radar on spec-driven development; Shape Up. Dissent: Spec Kit and Kiro favour uniform structure |
| `decision-frameworks/complexity-tiers` | context-specific, experimental | experimental | single-source | — | Softrune's own rubric, informed by the sources behind `principles/proportionate-process`. Thresholds uncalibrated until the evaluation pilot |
| `context-engineering/minimal-instruction-files` | independently-validated, official-agent-capability | empirically-supported | mostly-agree | P6 (adapted: shape kept, size rejected) | Gloaguen 2026; Lulla 2026 (efficiency); Claude Code, Codex and Cursor docs; Anthropic context engineering |
| `context-engineering/instructions-vs-enforcement` | official-agent-capability, independently-validated | officially-documented | agree | P15 | Claude Code best practices; hooks docs for all four hosts; "Your AI, My Shell" 2025 |
| `requirements/verifiable-requirements` | established-principle | officially-documented (standard) | agree | P1 (rare acceptance criteria noted in §5 of the analysis) | ISO/IEC/IEEE 29148; Kiro EARS; Ubl non-goals |
| `architecture/adr-at-decision-points` | established-principle | industry-consensus | mostly-agree | — (not observed: 1 project) | Nygard 2011; adr.github.io; Ubl. Dissent concerns weight, not principle |
| `delivery/small-batches` | established-principle, independently-validated | empirically-supported | agree | P4 | Accelerate; DORA small batches; Google Small CLs; Beck *Tidy First?* |
| `delivery/plan-before-code` | personal-practice, independently-validated | practitioner-recommendation | agree | P3 | Claude Code, Codex and Cursor guidance; Osmani, Reed, Hashimoto, Willison |
| `delivery/parallel-work-independence-test` | personal-practice, independently-validated, context-specific | practitioner-recommendation | contested | P13 | Anthropic multi-agent (15x tokens, poor fit for most coding); Cognition; MAST 2025; Willison (review bottleneck); DORA trunk-based development. Dissent: Yegge (many agents) |
| `debugging/reproduce-observe-hypothesise` | established-principle, independently-validated | industry-consensus | agree | P8 (adapted) | Agans; Google SRE troubleshooting; Claude Code "two corrections then reset" |
| `testing/protect-the-oracle` | practitioner-technique | practitioner-recommendation | single-source → mostly-agree | — | Beck 2025; Cursor TDD guidance (do not change tests); Huntley (placeholder code). Promote with evaluation evidence |
| `testing/independent-review` | personal-practice, independently-validated | practitioner-recommendation | mostly-agree | P14 | Claude Code best practices (fresh reviewer, skip style); Bacchelli & Bird (what review yields); Google review guide |
| `security/verify-dependencies-before-install` | personal-practice, independently-validated, established-principle | empirically-supported | agree | P15 | Spracklen et al. 2025; NIST SSDF PS; OWASP Top 10 A03:2025 |
| `security/no-secrets-in-prompts-or-artifacts` | established-principle | officially-documented | agree | P17 (rejected habit) | Twelve-Factor config; Codex docs (`auth.json` is a password); Antigravity sandbox defaults |
| `design/visual-verification-loop` | personal-practice, independently-validated | empirically-supported | mostly-agree | P7, P14 | VISTA 2026 (44.5% never opened the screenshots); Coding with Eyes 2026; Loom's capture rationale |
| `delivery/approval-for-consequential-actions` | established-principle, official-agent-capability, context-specific | officially-documented | mostly-agree | P12 (context-specific; not universal) | All four hosts' permission models; Anthropic auto mode (17% miss rate on overeager actions); Meta Rule of Two. Dissent: Ronacher and Huntley run with permissions off |

## 5. What is deliberately *not* a recommendation

| Observed or popular practice | Why it is excluded | Status |
|---|---|---|
| Persona openers ("You are an elite senior engineer …") | Personal habit (P2) that declined over time. No independent evidence it helps. Vendor guidance focuses on objectives, context and checks | Rejected |
| Very long always-loaded instruction files | Contradicted by vendor guidance and the 2026 context-file studies | Rejected (shape kept) |
| Immediate production deploys without asking | Context-specific personal practice (P12). Unsafe as a default for beginners | Allowed only by explicit project policy |
| Secrets typed into prompts | Risky habit (P17) | Actively guarded against |
| Uniform heavy specification for every task | Costs outweigh benefits on small work | Replaced by tiered specification |
| "Use subagents for a better answer" | Listed as outdated advice in Claude Code's docs. Delegation alone does not improve answers | Replaced by "use subagents for isolation, parallelism and independent review" |
