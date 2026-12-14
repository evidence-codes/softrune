---
id: architecture/adr-at-decision-points
title: Record significant decisions as short architecture decision records
category: architecture
version: 0.1.0
status: candidate
reviewed_at: 2026-12-14
provenance: [established-principle]
evidence: industry-consensus
consensus: mostly-agree
applies_to:
  tiers: [T2, T3]
  project_types: [any]
sources:
  - id: nygard-2011
    url: https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions
    grade: P/C
  - id: adr-github
    url: https://adr.github.io/
    grade: C
  - id: ubl-design-docs
    url: https://www.industrialempathy.com/posts/design-docs-at-google/
    grade: P/C
replaces: null
replaced_by: null
---

# Record significant decisions as short architecture decision records

## Statement
When a decision constrains future work, write a numbered ADR (context, options considered, decision, status, consequences); supersede rather than delete.

## Why
Without recorded rationale, people and agents either blindly accept or blindly reverse past decisions.

## Procedure
1. Trigger: a choice between real alternatives that is costly to reverse (stack, data store, auth approach, hosting, module boundary).
2. Write `docs/decisions/NNNN-title.md` with options and trade-offs.
3. Before proposing a change, read existing ADRs; never silently contradict an accepted one.
4. On change, write a new ADR that supersedes the old.

## Exceptions
- Unambiguous or easily reversible choices do not need an ADR.

## Trade-offs
- Judging 'significant' is subjective; stale ADRs mislead if not superseded.

## Disagreements
Organisations differ on weight (one-page ADRs vs templated RFCs with approvers). Softrune uses ADRs by default and full design docs only at T3.

## Validation
- Each architecture decision referenced in architecture.md has an ADR.

## Expected outputs
- `docs/decisions/*.md`

## History
- 0.1.0 (2026-12-14): candidate created from the initial Softrune research. Provenance in docs/knowledge-provenance.md.
