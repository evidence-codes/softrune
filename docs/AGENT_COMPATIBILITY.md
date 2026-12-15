# Agent compatibility

How Softrune's agent-independent core is packaged for Claude Code, Cursor, OpenAI Codex and Google Antigravity, and what changes on each host. The evidence for every capability is in [`agent-capability-matrix.md`](agent-capability-matrix.md). This document is about *design*, not proof.

**Status:** initial Claude Code plugin implementation added on 2026-12-15; live-host conformance is not yet verified. Cursor, Codex and Antigravity remain design targets. The capability mappings below are documentation-derived, not certification.

## 1. Principles

1. **The core never branches on the host.** Skills, workflows and knowledge are written once. Adapters translate them.
2. **Use open formats first.** All four hosts support Agent Skills (`SKILL.md`) and `AGENTS.md`, and three of them support the Agent Plugins specification. Host-specific formats are used only where open formats fall short.
3. **Detect capabilities, then degrade with disclosure.** If a capability is missing or disabled (hooks turned off, no subagents), the adapter switches to the documented fallback *and tells the user* what is weaker as a result.
4. **Pin and re-verify.** Each adapter declares the host versions it was verified against. A host update re-opens verification.

## 2. What is shared

| Artifact | Format | Location in the user's project | Read by |
|---|---|---|---|
| Project instructions | `AGENTS.md` (plain Markdown) | Repository root | All four natively; Claude Code through the `CLAUDE.md` import shim |
| Skills | Agent Skills folders | `.agents/skills/softrune-*` (project install) or each host's user skills folder | All four |
| Project state | JSON and Markdown | `.softrune/`, `docs/`, `tasks.md` | All, through the skills |
| Hook scripts | Node or POSIX shell scripts that read JSON on stdin | `.softrune/hooks/` | Wired up by each host's hook config |

Skill names are prefixed `softrune-` so they don't collide with other skills, such as Loom's `loom-*` or the host's built-ins.

## 3. Host adapters

### 3.1 Claude Code

**Implementation status:** initial plugin package exists in the repository. It includes a namespaced Agent Skill, SessionStart context, Bash PreToolUse review hook and read-only reviewer. These features are not a protected runtime boundary; no live Claude Code conformance report has been produced.

| Concern | Mapping |
|---|---|
| Distribution | Plugin `softrune`, from marketplace `evidence-codes/softrune` (`.claude-plugin/marketplace.json`). The plugin `version` is pinned, so users update when it changes |
| Skills | Plugin `skills/` (namespaced `/softrune:<skill>`) |
| Instructions | `CLAUDE.md` containing `@AGENTS.md` and nothing else, unless Claude-only notes are needed |
| Hooks | Plugin `hooks/hooks.json`: `SessionStart` (resume summary), `PreToolUse` on Bash (high-risk command guard), `Stop` (verification gate) |
| Subagents | Plugin `agents/softrune-reviewer.md` with a read-only `tools` allowlist (Read, Grep, Glob). Explore uses the built-in agent |
| Worktrees | `claude -w`, or subagent `isolation: worktree`, plus `.worktreeinclude` |
| Approvals | The host's permission modes and ask rules. Softrune's guard hook asks for confirmation on high-risk patterns |
| Known limits | AGENTS.md is read natively only without `CLAUDE.md`, hence the shim. The Bash sandbox is off by default and is "not a security boundary" |

### 3.2 Cursor (Agents Window; product now branded Grok Build)

| Concern | Mapping |
|---|---|
| Distribution | Preferred: Agent Plugins format (`plugin.json` with skills). For hooks and agents, the `.cursor-plugin/plugin.json` format. Fallback: `softrune install --agents cursor` copies skills into `~/.cursor/skills` or the project's `.agents/skills` |
| Skills | `.agents/skills/` (read natively) |
| Instructions | `AGENTS.md`. If `CLAUDE.md` exists, Cursor also always applies it. The shim only imports, so the content is not duplicated; verify this in practice |
| Hooks | `.cursor/hooks.json` v1: `sessionStart`, `beforeShellExecution` (guard), `stop` (verification gate, using `followup_message`; loop limit 5). Cursor also loads Claude Code hooks from `.claude/settings*.json`, so the adapter must avoid registering a hook twice when both packages are installed |
| Subagents | `.cursor/agents/softrune-reviewer.md` with `readonly: true` |
| Worktrees | Native worktree runs and `/worktree`, plus `.cursor/worktrees.json` setup commands |
| Approvals | Run modes: Auto-review, Allowlist, Run Everything. Softrune recommends Allowlist or Auto-review, and adds a project `permissions.json` allowlist for its own read-only commands |
| Known limits | The Grok Terminal UI ignores `.mdc` rules and uses `.grok/` paths, so it needs a separate profile. Cloud Agents never ask for approval and run only project command hooks. Rule-file injection is a documented attack class, so the adapter installs no always-apply rules |

### 3.3 OpenAI Codex

| Concern | Mapping |
|---|---|
| Distribution | Plugin with root `plugin.json` (Agent Plugins schema). Marketplace through `codex plugin marketplace add evidence-codes/softrune`; Codex also reads `.claude-plugin/marketplace.json`. **Plugins that carry hooks can't be listed in the public directory**, so the hooks ship as an opt-in project install |
| Skills | `.agents/skills/` (project) or `~/.agents/skills/` (user). Explicit `$softrune-…` |
| Instructions | `AGENTS.md` (32 KiB combined cap). Softrune's content stays far below it |
| Hooks | `.codex/hooks.json` (trusted projects only; the user must review them in `/hooks`): `SessionStart`, `PreToolUse`, `Stop` (`decision: block` continues) |
| Subagents | `.codex/agents/softrune-reviewer.toml`. It inherits the parent's sandbox, so read-only must come from the parent sandbox or from the instructions, and the review is disclosed accordingly |
| Worktrees | Codex-managed worktrees (`$CODEX_HOME/worktrees`), `.worktreeinclude` |
| Approvals | `approval_policy` (`on-request` recommended) plus `sandbox_mode` (`workspace-write`). Softrune never recommends `danger-full-access` |
| Known limits | Skill descriptions are omitted from the default skill list (0.176.0+), so implicit activation may be weaker; the orchestrated path is primary. Proactive subagent delegation happens only at the highest intelligence level, so the orchestrator invokes the reviewer explicitly |

### 3.4 Google Antigravity (2.x)

| Concern | Mapping |
|---|---|
| Distribution | Agent Plugins (`plugin.json`), installed with `agy plugin install` from GitHub or a local path, into `.agents/plugins/` or `~/.gemini/config/plugins/`. Whether custom marketplaces can be added is unconfirmed |
| Skills | `.agents/skills/` (project) or `~/.gemini/config/skills/` (user). Every skill is also a `/skill-name` command |
| Instructions | `AGENTS.md` (workspace and parents). The 20k-token rule budget and the 24 KB per-file limit both apply. Softrune adds no `.agents/rules` files by default |
| Hooks | `.agents/hooks.json`: `SessionStart`, `PreToolUse` (`deny`, `ask`, `force_ask`), `Stop` (`decision: continue`). User hooks **fail open**, so the gate is weaker; this is disclosed |
| Subagents | `.agents/agents/softrune-reviewer.md` with a restricted `tools` list and `commandExecutionPolicy: sandbox`. Loom notes that impeccable ships no reviewer for Antigravity; Softrune's own reviewer must be verified in practice |
| Worktrees | Conversation "New worktree" mode, or `invoke_subagent` with `workspace: branch` |
| Approvals | Presets Request Review (recommended), Auto and Turbo, plus `action(target)` rules. Softrune recommends Request Review for beginners |
| Artifacts | Antigravity's implementation-plan and walkthrough artifacts parallel Softrune's plan and delivery summary. The adapter tells the agent to treat Softrune's files as the source of truth and Antigravity's artifacts as views of them, so the two don't drift |
| Known limits | Workflows are deprecated, so Softrune ships none. `.agent/` and `~/.gemini/antigravity/skills` are legacy and not targeted. The skill budget is shared with subagents and MCP tools (20k tokens, largest evicted first), so Softrune's skill descriptions must stay short |

## 4. Capability detection

Hook heartbeats and adapter manifests are capability observations, not proof of protected evidence storage. Each adapter must report the independent security capabilities defined in [HOST_TRUST_BOUNDARY.md](HOST_TRUST_BOUNDARY.md). Until protected state is demonstrated by hostile conformance probes and an authenticated host bridge, evidence remains diagnostic only.

On first run in a project, the orchestrator records a host profile in `.softrune/state.json`:

| Capability | How it is detected |
|---|---|
| Host and version | The adapter's build marker plus host-provided environment or settings. Ask the user if this is ambiguous |
| Hooks active | The session-start hook writes a heartbeat to `.softrune/runtime/hook-heartbeat`. If the heartbeat is missing, hooks are assumed inactive |
| Subagents available | Adapter profile, confirmed by a successful reviewer launch |
| Loom available | `loom doctor` exit status, or `command -v loom` (see [`LOOM_INTEGRATION.md`](LOOM_INTEGRATION.md)) |
| Browser or screenshots | Loom present, or a host browser tool |

**Reporting.** Each degraded capability is written in plain language to the delivery summary and, in guided mode, mentioned when it first matters. Example: "Hooks are off in this project, so Softrune can't automatically stop a task being marked done without test evidence. I'll check manually."

## 5. Unsupported-capability fallbacks

| Missing capability | Fallback | Disclosure |
|---|---|---|
| Hooks disabled or untrusted | The orchestrator skill checks verification records before any "done" | "Verification gate enforced by instructions only" |
| No subagents | The review runs as a separate pass after re-reading the diff and requirements from files, not from memory | "Review was not independent" |
| No worktrees | Tasks run sequentially | None needed |
| No browser or Loom | Manual visual checklist and instructions for the user to check | "Visual review not performed by the agent" |
| Implicit skill activation unreliable | The user invokes `softrune` explicitly. `AGENTS.md` carries one line pointing to it | None |

## 6. Adapter conformance checklist

Before an adapter release, each host must pass:

1. Skills install and are listed by the host. Explicit invocation works.
2. `AGENTS.md` is loaded. On Claude Code, the shim is honoured.
3. A session-start resume summary appears, or the fallback is disclosed.
4. The stop gate blocks a `done` that has no verification record, or the fallback is disclosed.
5. The high-risk command guard asks for confirmation for each pattern in [`AUTONOMY_AND_SAFETY.md`](AUTONOMY_AND_SAFETY.md) §3.
6. The reviewer subagent runs with read-only tools, or the fallback is disclosed.
7. Worktree task isolation and cleanup work.
8. Uninstall removes only Softrune-owned files.
9. The evaluation smoke scenarios S1 and S3 complete (see [`EVALUATION_STRATEGY.md`](EVALUATION_STRATEGY.md)).

## 7. Version compatibility and maintenance

- Each adapter declares `verified_hosts`, for example `claude-code >=2.1.277` (for native `AGENTS.md` handling) and `codex-cli >=0.177`.
- An unverified host version still runs, with a one-time notice to the user.
- **Re-verification triggers:**
  - a host release note that mentions skills, hooks, rules, plugins or permissions;
  - a 308 redirect or a moved documentation page. Two of four hosts moved their docs in 2026.
- The capability matrix is updated in the same pull request as any adapter change.
