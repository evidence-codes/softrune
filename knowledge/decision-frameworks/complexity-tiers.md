---
id: decision-frameworks/complexity-tiers
title: Classify work into tiers T0–T3 with a scored rubric
category: decision-frameworks
version: 0.1.0
status: candidate
reviewed_at: 2026-12-14
provenance: [context-specific, experimental]
evidence: experimental
consensus: single-source
applies_to:
  tiers: [T0, T1, T2, T3]
  project_types: [any]
sources:
  - id: softrune-workflow-model
    ref: docs/WORKFLOW_MODEL.md
    grade: internal
replaces: null
replaced_by: null
---

# Classify work into tiers T0–T3 with a scored rubric

## Statement
Score scope, ambiguity, roles, data sensitivity, integrations, lifespan/team and codebase 0–2 each; map the total to T0–T3; raise one tier per risk flag.

## Why
Workflow selection needs a transparent, overridable basis. The rubric is Softrune's own construction informed by the sources behind principles/proportionate-process; its thresholds are uncalibrated.

## Procedure
1. Run the repository pre-scan if a repository exists.
2. Score each dimension with a one-line justification.
3. Sum and map: 0–2 T0, 3–5 T1, 6–9 T2, ≥10 T3.
4. Apply risk flags.
5. Show the profile to the user; record overrides.

## Exceptions
- Bug fixes use severity (S1–S3) instead of size.

## Trade-offs
- Thresholds are guesses until calibrated by the evaluation pilot.

## Validation
- Inter-rater agreement between agent and expert panel on scenario suite.

## Expected outputs
- Profile block in state

## History
- 0.1.0 (2026-12-14): candidate created from the initial Softrune research. Provenance in docs/knowledge-provenance.md.
