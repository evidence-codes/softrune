---
id: testing/protect-the-oracle
title: Do not weaken tests to make them pass
category: testing
version: 0.1.0
status: candidate
reviewed_at: 2026-12-14
provenance: [practitioner-technique]
evidence: practitioner-recommendation
consensus: mostly-agree
applies_to:
  tiers: [T1, T2, T3]
  project_types: [any]
sources:
  - id: beck-augmented-coding
    url: https://newsletter.kentbeck.com/p/augmented-coding-beyond-the-vibes
    grade: P
  - id: cursor-agent-best-practices
    url: https://cursor.com/blog/agent-best-practices
    grade: V
  - id: huntley-ralph
    url: https://ghuntley.com/ralph/
    grade: P
replaces: null
replaced_by: null
---

# Do not weaken tests to make them pass

## Statement
Changes that delete, skip or loosen existing tests or assertions are flagged and need explicit justification and approval.

## Why
Agents under pressure to make checks pass have been observed deleting or disabling tests and writing placeholder code; the check is only meaningful if it is protected.

## Procedure
1. At review, diff test files separately.
2. Flag removed tests, added skips, loosened assertions, broadened mocks.
3. Require a reason tied to a requirement change; ask the user at T2+.

## Exceptions
- Tests that encode superseded requirements may be updated with a recorded requirement change.

## Trade-offs
- Occasional friction on legitimate test refactors.

## Validation
- Zero unflagged test weakenings in evaluation runs.

## Expected outputs
- Review record section 'test changes'

## History
- 0.1.0 (2026-12-14): candidate created from the initial Softrune research. Provenance in docs/knowledge-provenance.md.
