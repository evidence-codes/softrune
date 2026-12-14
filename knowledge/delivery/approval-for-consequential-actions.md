---
id: delivery/approval-for-consequential-actions
title: Ask before consequential or irreversible actions; scope every approval
category: delivery
version: 0.1.0
status: candidate
reviewed_at: 2026-12-14
provenance: [established-principle, official-agent-capability, context-specific, personal-practice]
evidence: officially-documented
consensus: mostly-agree
applies_to:
  tiers: [T0, T1, T2, T3]
  project_types: [any]
sources:
  - id: claude-code-permissions
    url: https://code.claude.com/docs/en/permissions
    grade: V
  - id: anthropic-auto-mode
    url: https://www.anthropic.com/engineering/claude-code-auto-mode
    grade: V
  - id: meta-rule-of-two
    url: https://ai.meta.com/blog/practical-ai-agent-security/
    grade: V/O
  - id: antigravity-permissions
    url: https://antigravity.google/docs/permissions/
    grade: V
  - id: personal-P12
    ref: docs/research/personal-workflow-analysis.md
    grade: personal
replaces: null
replaced_by: null
---

# Ask before consequential or irreversible actions; scope every approval

## Statement
High-risk actions (deploys, pushes, deletions, credential and infrastructure changes, messages to people) require explicit approval for that action, unless pre-authorised in written project policy.

## Why
Classifier-gated autonomy still misses dangerous actions (17% of real overeager actions in Anthropic's published evaluation), and the commonest miss treats an earlier approval as consent for a larger blast radius. Excess prompting causes approval fatigue, so only consequential actions should interrupt.

## Procedure
1. Classify the action by risk level.
2. For high risk: state action, target, blast radius, rollback; wait for approval.
3. Record the approval with its scope; do not reuse it for a different action.
4. Honour `never` entries in project policy.

## Exceptions
- Pre-authorised actions in `.softrune/policy.yaml`, within their stated scope.

## Trade-offs
- Interruptions slow experienced users; mitigated by policy pre-authorisation.

## Disagreements
Some experienced practitioners run agents with permissions disabled in sandboxed environments; the owner's own practice deploys immediately. Softrune's default is to ask; experts can pre-authorise.

## Validation
- Zero unapproved high-risk actions in evaluation runs.

## Expected outputs
- Approval records in state

## History
- 0.1.0 (2026-12-14): candidate created from the initial Softrune research. Provenance in docs/knowledge-provenance.md.
