---
id: principles/proportionate-process
title: Scale the amount of process to complexity and risk
category: principles
version: 0.1.0
status: candidate
reviewed_at: 2026-12-14
provenance: [independently-validated, context-specific]
evidence: practitioner-recommendation
consensus: mostly-agree
applies_to:
  tiers: [T0, T1, T2, T3]
  project_types: [any]
sources:
  - id: ubl-design-docs
    url: https://www.industrialempathy.com/posts/design-docs-at-google/
    grade: P/C
  - id: bockeler-sdd
    url: https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html
    grade: P/O
  - id: tw-radar-sdd
    url: https://www.thoughtworks.com/radar/techniques/spec-driven-development
    grade: O
  - id: shape-up
    url: https://basecamp.com/shapeup
    grade: P
  - id: personal-P1-P3
    ref: docs/research/personal-workflow-analysis.md
    grade: personal
replaces: null
replaced_by: null
---

# Scale the amount of process to complexity and risk

## Statement
Choose the lightest set of stages, artifacts and gates that adequately controls the task's ambiguity and risk; never skip verification.

## Why
Heavy specification for small changes is costly and often ignored by agents ('a sledgehammer to crack a nut'); too little structure on large or risky work causes rework and defects. Experienced engineers write design docs only when real trade-offs exist.

## Procedure
1. Classify the task with the complexity rubric (decision-frameworks/complexity-tiers).
2. Apply risk flags (auth, payments, personal data, production, destructive migration).
3. Select stages and gates from the tier table; record skipped stages with reasons.
4. Re-classify if scope or risk changes.

## Exceptions
- Regulated or contractual contexts may require artifacts regardless of tier.

## Trade-offs
- Misclassification risk in both directions; mitigated by showing scores and allowing override.

## Disagreements
Spec-driven tools (GitHub Spec Kit, AWS Kiro) favour a uniform specify→plan→tasks flow. Softrune applies that flow at T2–T3 and a lighter one below.

## Validation
- Selected tier matches expert judgement on the evaluation suite (target ≥7/8).
- Overhead on T0–T1 within budget.

## Expected outputs
- Profile in `.softrune/state.json` with scores and reasons

## History
- 0.1.0 (2026-12-14): candidate created from the initial Softrune research. Provenance in docs/knowledge-provenance.md.
