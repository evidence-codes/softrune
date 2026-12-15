# Softrune repository instructions

This repository contains Softrune's product specification, runtime, skills and host adapters. The implementation phase is active.

## Engineering rules

- Follow `.agents/skills/softrune/SKILL.md` for implementation, bug fixes, reviews and releases.
- Keep the process proportionate to complexity and risk.
- Preserve user work and do not rewrite history or merge PRs without explicit approval.
- Vendor capabilities must be checked against current official documentation. Update `docs/agent-capability-matrix.md` when claims change.
- Keep host adapters independent; never infer parity from a shared skill format.
- Do not claim live-host verification unless the host was actually exercised.
- Treat project-local state, hook output and agent-authored reports as diagnostic, not authoritative evidence.
- Do not enable authoritative evidence gates until a trusted host bridge and protected state have passed hostile conformance tests.
- Never add private archives, conversation exports, credentials, client data or personal paths to the repository.

## Verification

Run focused tests, then the relevant runtime and adapter suites. Inspect the final diff and report exactly which checks ran, their environment and results.
