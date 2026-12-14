---
id: testing/independent-review
title: Review with a fresh, independent reviewer focused on requirements and risk
category: testing
version: 0.1.0
status: candidate
reviewed_at: 2026-12-14
provenance: [personal-practice, independently-validated]
evidence: practitioner-recommendation
consensus: mostly-agree
applies_to:
  tiers: [T2, T3]
  project_types: [any]
sources:
  - id: claude-code-best-practices
    url: https://code.claude.com/docs/en/best-practices
    grade: V
  - id: bacchelli-bird-2013
    url: https://2013.icse-conferences.org/content/expectations-outcomes-and-challenges-modern-code-review.html
    grade: E
  - id: google-code-review
    url: https://google.github.io/eng-practices/review/
    grade: C
  - id: personal-P14
    ref: docs/research/personal-workflow-analysis.md
    grade: personal
replaces: null
replaced_by: null
---

# Review with a fresh, independent reviewer focused on requirements and risk

## Statement
Review is done by a reviewer that has not seen the implementation reasoning, against requirements, scope and risk checklists, with style excluded unless asked.

## Why
Builders grade their own work too kindly; a fresh reviewer catches what the author misses. Review's main yield is understanding, so it should focus where risk is. Reviewers told to find problems always find something, so scope them.

## Procedure
1. Give the reviewer: requirements, plan, diff, verification records — not the conversation.
2. Use read-only tools.
3. Ask for findings with severity and 'Yes, if' conditions.
4. Approve when the change improves code health, not when perfect.
5. Disclose if the review could not be independent.

## Exceptions
- T0–T1 without risk flags: self-review against scope is enough.

## Trade-offs
- Extra tokens and time.

## Validation
- Review record exists with independence flag.

## Expected outputs
- Review record

## History
- 0.1.0 (2026-12-14): candidate created from the initial Softrune research. Provenance in docs/knowledge-provenance.md.
