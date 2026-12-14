---
id: design/visual-verification-loop
title: Verify UI changes against the design with valid captures at real device widths
category: design
version: 0.1.0
status: candidate
reviewed_at: 2026-12-14
provenance: [personal-practice, independently-validated]
evidence: empirically-supported
consensus: mostly-agree
applies_to:
  tiers: [T1, T2, T3]
  project_types: [any]
sources:
  - id: vista-2026
    url: https://arxiv.org/abs/2605.26144
    grade: E
  - id: coding-with-eyes-2026
    url: https://arxiv.org/abs/2604.19750
    grade: E
  - id: loom
    url: https://github.com/evidence-codes/loom
    grade: tool
  - id: personal-P7-P14
    ref: docs/research/personal-workflow-analysis.md
    grade: personal
replaces: null
replaced_by: null
---

# Verify UI changes against the design with valid captures at real device widths

## Statement
Every UI task ends with captures at desktop and phone widths that pass validity checks, compared against the design contract, with the comparison recorded.

## Why
Visual feedback improves agent UI work, but agents often never open the provided design references (44.5% in VISTA 2026); invalid screenshots give false confidence.

## Procedure
1. Capture with Loom (`loom capture`/`loom preview --capture`) or the host browser at 1440 and 390 widths.
2. Reject invalid captures (Loom exit code 2) — recapture, never review them.
3. Compare against DESIGN.md/direction contract; list differences.
4. Fix and recapture; record the final comparison.

## Exceptions
- Non-visual backend changes.

## Trade-offs
- Requires a runnable app and a browser.

## Validation
- Visual review gate record per UI task.

## Expected outputs
- Capture manifest and comparison note

## History
- 0.1.0 (2026-12-14): candidate created from the initial Softrune research. Provenance in docs/knowledge-provenance.md.
