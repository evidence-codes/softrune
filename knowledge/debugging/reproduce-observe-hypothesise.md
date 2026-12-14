---
id: debugging/reproduce-observe-hypothesise
title: Debug by reproducing, observing and testing one hypothesis at a time
category: debugging
version: 0.1.0
status: candidate
reviewed_at: 2026-12-14
provenance: [established-principle, independently-validated]
evidence: industry-consensus
consensus: agree
applies_to:
  tiers: [T0, T1, T2, T3]
  project_types: [any]
sources:
  - id: agans-2002
    url: https://debuggingrules.com/
    grade: P
  - id: sre-troubleshooting
    url: https://sre.google/sre-book/effective-troubleshooting/
    grade: C
  - id: claude-code-best-practices
    url: https://code.claude.com/docs/en/best-practices
    grade: V
  - id: personal-P8
    ref: docs/research/personal-workflow-analysis.md
    grade: personal
replaces: null
replaced_by: null
---

# Debug by reproducing, observing and testing one hypothesis at a time

## Statement
A bug is fixed only after it has been reproduced, its cause identified by observation, the fix verified against the reproduction, and (where a test suite exists) a regression test added.

## Why
Guess-driven fixes ('paste error, say fix') often fail and loop; reproduction gives a falsifiable target and a stop condition.

## Procedure
1. Capture the evidence (error, logs, steps).
2. Reproduce reliably; if impossible, gather more observations before changing code.
3. Observe before theorising; narrow down by divide-and-conquer.
4. Change one thing at a time; record each hypothesis and result.
5. Verify the reproduction now passes; add a regression test.
6. After two failed attempts, reset context and restart from the reproduction.

## Exceptions
- Trivial typos with obvious cause may skip formal reproduction but still need verification.

## Trade-offs
- Slower for shallow errors.

## Validation
- Fixed bugs have a reproduction record and a passing check that failed before.

## Expected outputs
- Debug log in the task record; regression test

## History
- 0.1.0 (2026-12-14): candidate created from the initial Softrune research. Provenance in docs/knowledge-provenance.md.
