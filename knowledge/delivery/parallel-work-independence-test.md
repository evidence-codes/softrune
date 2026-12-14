---
id: delivery/parallel-work-independence-test
title: Parallelise only work that passes the independence test
category: delivery
version: 0.1.0
status: candidate
reviewed_at: 2026-12-14
provenance: [personal-practice, independently-validated, context-specific]
evidence: practitioner-recommendation
consensus: contested
applies_to:
  tiers: [T2, T3]
  project_types: [any]
sources:
  - id: anthropic-multi-agent
    url: https://www.anthropic.com/engineering/multi-agent-research-system
    grade: V
  - id: cognition-2025
    url: https://cognition.ai/blog/dont-build-multi-agents
    grade: V/O
  - id: mast-2025
    url: https://arxiv.org/abs/2503.13657
    grade: E
  - id: willison-parallel
    url: https://simonwillison.net/2025/Oct/5/parallel-coding-agents/
    grade: P
  - id: dora-tbd
    url: https://dora.dev/capabilities/trunk-based-development/
    grade: E
  - id: personal-P13
    ref: docs/research/personal-workflow-analysis.md
    grade: personal
replaces: null
replaced_by: null
---

# Parallelise only work that passes the independence test

## Statement
Run implementation tasks in parallel worktrees only if write sets are disjoint, shared interfaces are fixed, there is no ordering dependency, each is independently verifiable and review capacity exists.

## Why
Parallel agents cost many more tokens, make conflicting implicit decisions and are bottlenecked by review; they pay off for independent or read-heavy work.

## Procedure
1. Check the five conditions against tasks.md.
2. If all pass: one worktree and branch per task, owner recorded.
3. Integrate serially: rebase, run fast gates, merge; aim for branches living under a day.
4. Clean up worktrees and branches after merge.
5. Read-only exploration and research may always run in parallel.

## Exceptions
- Small tasks; tasks touching the same core files; poorly understood projects.

## Trade-offs
- Coordination overhead, token cost, merge conflicts.

## Disagreements
Some practitioners run many agents in parallel (Yegge); others run few (Willison) or one (Hashimoto). Softrune defaults to a single writer.

## Validation
- Scenario S7: correct decision in both independent and dependent variants.

## Expected outputs
- Worktree/owner fields in tasks.md and state

## History
- 0.1.0 (2026-12-14): candidate created from the initial Softrune research. Provenance in docs/knowledge-provenance.md.
