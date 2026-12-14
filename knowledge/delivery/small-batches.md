---
id: delivery/small-batches
title: Work in small, independently integrable batches
category: delivery
version: 0.1.0
status: candidate
reviewed_at: 2026-12-14
provenance: [established-principle, independently-validated, personal-practice]
evidence: empirically-supported
consensus: agree
applies_to:
  tiers: [T1, T2, T3]
  project_types: [any]
sources:
  - id: dora-small-batches
    url: https://dora.dev/capabilities/working-in-small-batches/
    grade: E/C
  - id: accelerate
    url: https://itrevolution.com/product/accelerate/
    grade: E
  - id: google-small-cls
    url: https://google.github.io/eng-practices/review/developer/small-cls.html
    grade: C
  - id: personal-P4
    ref: docs/research/personal-workflow-analysis.md
    grade: personal
replaces: null
replaced_by: null
---

# Work in small, independently integrable batches

## Statement
Each task produces a self-contained change that can be verified and integrated within about a day, with structural changes separate from behaviour changes.

## Why
Small batches predict delivery performance and stability; small changes are reviewed faster and more thoroughly and are easier to roll back.

## Procedure
1. Split tasks until each fits one focused session and has its own acceptance check.
2. Keep refactoring/tidying in separate commits from behaviour changes.
3. Commit after each verified task as a save point.

## Exceptions
- Mechanical large-scale changes may be sharded rather than shrunk.

## Trade-offs
- More tasks to track; integration overhead.

## Validation
- Median diff size per task; tasks verified independently.

## Expected outputs
- `tasks.md` entries; commits per task

## History
- 0.1.0 (2026-12-14): candidate created from the initial Softrune research. Provenance in docs/knowledge-provenance.md.
