---
id: delivery/plan-before-code
title: Explore and plan before changing code, scaled to the task
category: delivery
version: 0.1.0
status: candidate
reviewed_at: 2026-12-14
provenance: [personal-practice, independently-validated]
evidence: practitioner-recommendation
consensus: agree
applies_to:
  tiers: [T1, T2, T3]
  project_types: [any]
sources:
  - id: claude-code-best-practices
    url: https://code.claude.com/docs/en/best-practices
    grade: V
  - id: cursor-agent-best-practices
    url: https://cursor.com/blog/agent-best-practices
    grade: V
  - id: codex-best-practices
    url: https://learn.chatgpt.com/guides/best-practices
    grade: V
  - id: osmani-2026
    url: https://addyosmani.com/blog/ai-coding-workflow/
    grade: P
  - id: reed-2025
    url: https://harper.blog/2025/02/16/my-llm-codegen-workflow-atm/
    grade: P
  - id: personal-P3
    ref: docs/research/personal-workflow-analysis.md
    grade: personal
replaces: null
replaced_by: null
---

# Explore and plan before changing code, scaled to the task

## Statement
Before editing, the agent explores relevant code read-only, states the scope and plan, and (T2+) gets the plan approved.

## Why
All four host vendors and independent practitioners converge on explore → plan → implement → verify; agents that code first ignore conventions and exceed scope (personal pattern P9).

## Procedure
1. Explore read-only (subagent if available): conventions, similar code, tests.
2. State scope: files to change and files not to touch.
3. Write the plan (tasks.md entry or host plan mode).
4. T2+: ask for approval; T1: proceed unless the user objects.
5. If implementation diverges, revert and re-plan rather than patching.

## Exceptions
- T0 changes: state scope in one line and proceed.

## Trade-offs
- Upfront time; plans can be wrong and must be revised.

## Validation
- Scope statement present before first edit; diff within scope at review.

## Expected outputs
- Plan in tasks.md or host plan artifact

## History
- 0.1.0 (2026-12-14): candidate created from the initial Softrune research. Provenance in docs/knowledge-provenance.md.
