---
id: context-engineering/minimal-instruction-files
title: Keep always-loaded instructions short and limited to what the agent cannot discover
category: context-engineering
version: 0.1.0
status: candidate
reviewed_at: 2026-12-14
provenance: [independently-validated, official-agent-capability, personal-practice]
evidence: empirically-supported
consensus: mostly-agree
applies_to:
  tiers: [T1, T2, T3]
  project_types: [any]
sources:
  - id: gloaguen-2026
    url: https://arxiv.org/abs/2602.11988
    grade: E
  - id: lulla-2026
    url: https://arxiv.org/abs/2601.20404
    grade: E
  - id: claude-code-memory
    url: https://code.claude.com/docs/en/memory
    grade: V
  - id: codex-best-practices
    url: https://learn.chatgpt.com/guides/best-practices
    grade: V
  - id: anthropic-context-engineering
    url: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
    grade: V
  - id: personal-P6
    ref: docs/research/personal-workflow-analysis.md
    grade: personal
replaces: null
replaced_by: null
---

# Keep always-loaded instructions short and limited to what the agent cannot discover

## Statement
`AGENTS.md` holds commands, non-obvious conventions, decisions not visible in the code and repeated-mistake rules, within a soft budget of 150 lines; procedures live in skills.

## Why
Context is a finite attention budget. Repository overviews in context files did not help agents and raised cost (Gloaguen 2026); vendors advise short files (Claude Code: under 200 lines; Codex: 'a short, accurate AGENTS.md is more useful than a long file').

## Procedure
1. Start from the section shape: current state, how to run/test/lint/build, conventions, gotchas, testing.
2. For each line ask: could the agent find this by reading the code, and would it look? If yes, delete it.
3. Verify every command by running it once.
4. Move multi-step procedures to skills; move invariants to hooks.
5. Add a rule only after the agent repeats a mistake.

## Exceptions
- Monorepos may use nested AGENTS.md per package.

## Trade-offs
- Too short a file can omit a crucial non-obvious fact; review after mistakes.

## Disagreements
Lulla et al. (2026) found AGENTS.md files reduced runtime ~29%; Gloaguen et al. found no success gain and >20% higher cost. Both agree that restating discoverable information does not help.

## Validation
- Line count within budget.
- Every listed command exits 0 when run.

## Expected outputs
- `AGENTS.md`
- `CLAUDE.md` import shim

## History
- 0.1.0 (2026-12-14): candidate created from the initial Softrune research. Provenance in docs/knowledge-provenance.md.
