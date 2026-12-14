# Security policy

Softrune will ship skills and hooks that coding agents execute. Research shows that agent instruction files can be used for prompt-injection attacks, so Softrune treats its own content as attack surface (see [docs/AUTONOMY_AND_SAFETY.md](docs/AUTONOMY_AND_SAFETY.md) §4).

## Reporting a vulnerability

Please report suspected vulnerabilities privately, through GitHub's "Report a vulnerability" (Security Advisories) on this repository. Do not open a public issue. Include:
- the affected file, skill or hook;
- what an attacker could achieve;
- steps to reproduce.

We aim to acknowledge reports within 5 working days.

## Scope

- Skills, hooks, templates and adapter packaging in this repository, once they exist.
- Instructions that could cause an agent to take high-risk actions without approval, leak secrets, or run untrusted code.

## Current status

No executable code has been released yet. This repository contains documentation and knowledge entries only.
