---
id: requirements/verifiable-requirements
title: Write requirements that are singular, unambiguous and verifiable, with non-goals
category: requirements
version: 0.1.0
status: candidate
reviewed_at: 2026-12-14
provenance: [established-principle]
evidence: officially-documented
consensus: agree
applies_to:
  tiers: [T2, T3]
  project_types: [any]
sources:
  - id: iso-29148
    url: https://www.iso.org/standard/72089.html
    grade: S
  - id: kiro-specs
    url: https://kiro.dev/docs/specs/
    grade: V
  - id: ubl-design-docs
    url: https://www.industrialempathy.com/posts/design-docs-at-google/
    grade: P/C
replaces: null
replaced_by: null
---

# Write requirements that are singular, unambiguous and verifiable, with non-goals

## Statement
Each requirement has an ID, one testable statement, acceptance criteria and an origin; the requirements set names its non-goals.

## Why
Ambiguous requirements produce plausible but wrong software; verifiable criteria give the agent a target and a stop condition.

## Procedure
1. Write each requirement as one statement (optionally EARS: WHEN <trigger> THE SYSTEM SHALL <response>).
2. Attach ≥1 acceptance criterion that a test or observation can check.
3. Record origin (user, stakeholder message, research) and date.
4. List non-goals: plausible goals deliberately excluded.
5. Lint against the text-checkable characteristics: singular, unambiguous, complete, verifiable, conforming, appropriate.

## Exceptions
- T0–T1 work uses acceptance criteria in the task only.

## Trade-offs
- Writing time; beginners may need examples.

## Validation
- Every requirement has an ID and acceptance criteria; lint passes.

## Expected outputs
- `docs/requirements.md`

## History
- 0.1.0 (2026-12-14): candidate created from the initial Softrune research. Provenance in docs/knowledge-provenance.md.
