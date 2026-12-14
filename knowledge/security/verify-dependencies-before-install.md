---
id: security/verify-dependencies-before-install
title: Verify a dependency is real, maintained and pinned before installing it
category: security
version: 0.1.0
status: candidate
reviewed_at: 2026-12-14
provenance: [personal-practice, independently-validated, established-principle]
evidence: empirically-supported
consensus: agree
applies_to:
  tiers: [T1, T2, T3]
  project_types: [any]
sources:
  - id: spracklen-2025
    url: https://arxiv.org/abs/2406.10279
    grade: E
  - id: nist-ssdf
    url: https://csrc.nist.gov/pubs/sp/800/218/final
    grade: S
  - id: owasp-top10-2025
    url: https://top10.owasp.org/2025
    grade: C/S
  - id: personal-P15
    ref: docs/research/personal-workflow-analysis.md
    grade: personal
replaces: null
replaced_by: null
---

# Verify a dependency is real, maintained and pinned before installing it

## Statement
Before adding a package, confirm it exists in the official registry, is actively maintained, is not a look-alike name, and is pinned in the lockfile.

## Why
Models suggest non-existent packages (≥5.2% commercial, 21.7% open-source models), which attackers can register; supply-chain failures are OWASP A03:2025.

## Procedure
1. Query the registry for the exact name; check publisher, age, recent releases.
2. Compare against well-known names for typosquats.
3. Prefer existing project dependencies or the standard library.
4. Install pinned; disable lifecycle scripts where possible.
5. Record the check in the verification log.

## Exceptions
- Internal/private registries follow the organisation's own vetting.

## Trade-offs
- Slight delay; registry metadata can be gamed.

## Validation
- Every new dependency has a check record.

## Expected outputs
- Dependency check records

## History
- 0.1.0 (2026-12-14): candidate created from the initial Softrune research. Provenance in docs/knowledge-provenance.md.
