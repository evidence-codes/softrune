# Claude Code adapter

Status: **initial integration; not security-certified**.

## Install from the GitHub marketplace

In Claude Code:

```text
/plugin marketplace add evidence-codes/softrune
/plugin install softrune@evidence-codes
```

Restart or reload the session if Claude Code does not list the `/softrune:softrune` skill.

## Included

- Agent Skill: `/softrune:softrune`
- Session-start context and resume hint.
- Bash pre-tool guard that asks Claude Code to review high-impact or unclassified commands.
- Read-only `softrune-reviewer` subagent.

## Recommended host posture

Use Claude Code's normal permission prompts and a restricted sandbox appropriate to the repository. Do not use bypass-permissions mode. Review the installed plugin source and hook configuration before enabling it.

## Security boundary

This adapter does **not** create protected runtime storage, an isolated privileged service, or authenticated approval tokens. Its hooks are supplementary controls. A user or agent with sufficient access can edit project files, disable hooks, or operate outside them. Local verification records remain diagnostic and cannot satisfy authoritative evidence gates.

The adapter does not claim protected-state enforcement. No Claude Code host-version conformance run has yet been performed against a live installation.

## Local validation

From the repository root:

```sh
node --test adapters/claude-code/test/*.test.mjs
```
