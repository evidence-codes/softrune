---
id: security/no-secrets-in-prompts-or-artifacts
title: Keep credentials out of prompts, documents and logs
category: security
version: 0.1.0
status: candidate
reviewed_at: 2026-12-14
provenance: [established-principle]
evidence: officially-documented
consensus: agree
applies_to:
  tiers: [T0, T1, T2, T3]
  project_types: [any]
sources:
  - id: twelve-factor
    url: https://12factor.net/
    grade: C
  - id: codex-noninteractive
    url: https://learn.chatgpt.com/codex/non-interactive-mode
    grade: V
  - id: antigravity-sandbox
    url: https://antigravity.google/docs/sandbox/
    grade: V
  - id: personal-P17
    ref: docs/research/personal-workflow-analysis.md
    grade: personal
replaces: null
replaced_by: null
---

# Keep credentials out of prompts, documents and logs

## Statement
Credentials live in environment variables or secret stores; Softrune never writes them into project artifacts, state, or verification records, and redirects users who paste them.

## Why
Prompts and project files are stored, synced and shared; secrets in them leak. Session archives showed passwords typed into prompts.

## Procedure
1. Use env vars or the platform's secret manager; commit only `.env.example`.
2. When a value looks like a credential in a prompt, do not echo it; suggest moving it.
3. Redact secret-like values in verification records.
4. Git-ignore raw evidence output.

## Exceptions
- None.

## Trade-offs
- Slight setup overhead for beginners.

## Validation
- Secret-pattern scan of artifacts finds nothing.

## Expected outputs
- .env.example; redacted records

## History
- 0.1.0 (2026-12-14): candidate created from the initial Softrune research. Provenance in docs/knowledge-provenance.md.
