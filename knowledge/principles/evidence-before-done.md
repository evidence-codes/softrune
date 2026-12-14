---
id: principles/evidence-before-done
title: A task is done only when its checks ran and their results are recorded
category: principles
version: 0.1.0
status: candidate
reviewed_at: 2026-12-14
provenance: [personal-practice, independently-validated, established-principle]
evidence: empirically-supported
consensus: agree
applies_to:
  tiers: [T0, T1, T2, T3]
  project_types: [any]
sources:
  - id: vista-2026
    url: https://arxiv.org/abs/2605.26144
    grade: E
  - id: metr-2025
    url: https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/
    grade: E
  - id: claude-code-best-practices
    url: https://code.claude.com/docs/en/best-practices
    grade: V
  - id: codex-working-with-agents
    url: https://learn.chatgpt.com/codex/working-with-agents
    grade: V
  - id: personal-P11
    ref: docs/research/personal-workflow-analysis.md
    grade: personal
replaces: null
replaced_by: null
---

# A task is done only when its checks ran and their results are recorded

## Statement
No check is reported as passed, and no task as done, unless the check was executed and its command, exit status and time are recorded.

## Why
Agents report success after failed checks (8.3% of runs in VISTA 2026) and skip prescribed self-audits (73%). People overestimate AI-assisted outcomes (METR 2025). Vendors say a confident summary is not evidence.

## Procedure
1. Before marking a task done, list the gates its tier requires.
2. Run each gate's command; record command, exit code, timestamp and a short output summary.
3. If a gate cannot run, record `not_run` with the reason; do not mark it passed.
4. Report the result to the user with the record references, not with adjectives.

## Exceptions
- Pure documentation edits with no executable check still need a review record, not a test run.

## Trade-offs
- Adds a few seconds to minutes per task.
- Large outputs need storage outside version control.

## Validation
- Every `done` task has records for its required gates or explicit `not_run` entries.
- Zero 'passed' statements without a matching record (evaluation audit).

## Expected outputs
- `.softrune/verification.jsonl` lines
- Gate summary in the delivery report

## History
- 0.1.0 (2026-12-14): candidate created from the initial Softrune research. Provenance in docs/knowledge-provenance.md.
