# Softrune knowledge base

Versioned engineering knowledge that Softrune's skills apply. The format, life cycle and contribution rules are in [`../docs/KNOWLEDGE_ARCHITECTURE.md`](../docs/KNOWLEDGE_ARCHITECTURE.md). Provenance classes and evidence labels are in [`../docs/knowledge-provenance.md`](../docs/knowledge-provenance.md).

- **Version:** see [`VERSION`](VERSION).
- **Changes:** see [`CHANGELOG.md`](CHANGELOG.md).

All entries are `candidate` status. None has been reviewed for acceptance yet.

| Entry | Evidence | Consensus |
|---|---|---|
| [principles/evidence-before-done](principles/evidence-before-done.md) | empirically-supported | agree |
| [principles/proportionate-process](principles/proportionate-process.md) | practitioner-recommendation | mostly-agree |
| [decision-frameworks/complexity-tiers](decision-frameworks/complexity-tiers.md) | experimental | single-source |
| [context-engineering/minimal-instruction-files](context-engineering/minimal-instruction-files.md) | empirically-supported | mostly-agree |
| [context-engineering/instructions-vs-enforcement](context-engineering/instructions-vs-enforcement.md) | officially-documented | agree |
| [requirements/verifiable-requirements](requirements/verifiable-requirements.md) | officially-documented | agree |
| [architecture/adr-at-decision-points](architecture/adr-at-decision-points.md) | industry-consensus | mostly-agree |
| [delivery/small-batches](delivery/small-batches.md) | empirically-supported | agree |
| [delivery/plan-before-code](delivery/plan-before-code.md) | practitioner-recommendation | agree |
| [delivery/parallel-work-independence-test](delivery/parallel-work-independence-test.md) | practitioner-recommendation | contested |
| [delivery/approval-for-consequential-actions](delivery/approval-for-consequential-actions.md) | officially-documented | mostly-agree |
| [debugging/reproduce-observe-hypothesise](debugging/reproduce-observe-hypothesise.md) | industry-consensus | agree |
| [testing/protect-the-oracle](testing/protect-the-oracle.md) | practitioner-recommendation | mostly-agree |
| [testing/independent-review](testing/independent-review.md) | practitioner-recommendation | mostly-agree |
| [security/verify-dependencies-before-install](security/verify-dependencies-before-install.md) | empirically-supported | agree |
| [security/no-secrets-in-prompts-or-artifacts](security/no-secrets-in-prompts-or-artifacts.md) | officially-documented | agree |
| [design/visual-verification-loop](design/visual-verification-loop.md) | empirically-supported | mostly-agree |

## Not yet written

These categories from the product brief have research behind them in [`../docs/research/`](../docs/research/) but no entries yet:
- product discovery
- prompt engineering
- frontend, backend, database and API design
- accessibility
- performance
- deployment
- documentation
- maintenance
- collaboration

Directories are created only when their first entry exists.

Entries never quote private material. The owner's personal practice appears only as generalised pattern references (P1–P18) to [`../docs/research/personal-workflow-analysis.md`](../docs/research/personal-workflow-analysis.md).
