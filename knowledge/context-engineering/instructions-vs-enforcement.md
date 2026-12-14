---
id: context-engineering/instructions-vs-enforcement
title: Put must-always rules in hooks or permission rules, not only in prose
category: context-engineering
version: 0.1.0
status: candidate
reviewed_at: 2026-12-14
provenance: [official-agent-capability, independently-validated, personal-practice]
evidence: officially-documented
consensus: agree
applies_to:
  tiers: [T1, T2, T3]
  project_types: [any]
sources:
  - id: claude-code-best-practices
    url: https://code.claude.com/docs/en/best-practices
    grade: V
  - id: cursor-hooks
    url: https://docs.grok.com/build/agents-window/hooks
    grade: V
  - id: codex-hooks
    url: https://learn.chatgpt.com/codex/hooks
    grade: V
  - id: antigravity-hooks
    url: https://antigravity.google/docs/hooks/
    grade: V
  - id: your-ai-my-shell
    url: https://arxiv.org/abs/2509.22040
    grade: E
  - id: personal-P15
    ref: docs/research/personal-workflow-analysis.md
    grade: personal
replaces: null
replaced_by: null
---

# Put must-always rules in hooks or permission rules, not only in prose

## Statement
Rules that must never be broken are enforced by deterministic mechanisms (hooks, deny rules, sandbox); instruction text explains them but is not relied on.

## Why
Instructions are interpreted by the model and can be ignored or overridden by injected content; hooks and permission rules are executed by the harness.

## Procedure
1. Identify invariants (no 'done' without evidence; no unapproved high-risk command).
2. Implement each as a host hook or permission rule via the adapter.
3. Keep a one-line explanation in the instructions.
4. Detect when hooks are inactive and disclose the weaker guarantee.

## Exceptions
- Hosts or projects where hooks are disabled or untrusted fall back to instruction-level checks with disclosure.

## Trade-offs
- Hooks need maintenance per host and can fail open.

## Validation
- Adapter conformance: hook blocks a seeded violation.

## Expected outputs
- Hook configuration per host

## History
- 0.1.0 (2026-12-14): candidate created from the initial Softrune research. Provenance in docs/knowledge-provenance.md.
