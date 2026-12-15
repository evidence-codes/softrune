# Agent capability matrix

**Checked against official documentation on 2026-12-14.** All four products change monthly, so re-verify every row at each adapter release; see [`AGENT_COMPATIBILITY.md`](AGENT_COMPATIBILITY.md) §7.

**Status legend:**
- ✅ **Confirmed:** an official vendor page states it.
- ⚠️ **Partial / differs:** confirmed, with a limitation that matters to Softrune.
- ❌ **Unsupported:** official docs say it is absent, deprecated or removed.
- ❓ **Needs investigation:** not found in official docs, or the docs are inconsistent.

Nothing in this file has yet been certified by running the complete Softrune workflow on a host. "Confirmed" means *documented*, not *verified in practice*. The initial Claude Code plugin package now exists, but its live-host conformance remains unverified.

## 0. Product state on 2026-12-14 (read first)

| Host | What changed since its well-known form | Official location now |
|---|---|---|
| **Claude Code** | Docs moved from docs.anthropic.com to `code.claude.com/docs`. Pages are versioned (v2.1.x, newest seen v2.1.345), not dated | https://code.claude.com/docs/en/ |
| **Cursor** | Cursor's homepage states "Cursor is now Grok Build" and "Cursor is now a part of SpaceX" (company post dated 2026-08-14). `cursor.com/docs/*` returns HTTP 308 to `docs.grok.com/build/*`. The docs describe two surfaces: the **Agents Window** desktop app, which still uses `.cursor/`, and a new **`grok` Terminal UI**, which uses `.grok/`. `cursor-agent` is now the "legacy CLI". The redirect and banner were spot-checked independently on 2026-12-14 | https://docs.grok.com/build/ |
| **Codex** | `developers.openai.com/codex/*` returns 308 to `learn.chatgpt.com`, and Codex is presented as part of ChatGPT (app, CLI, IDE, cloud). Latest CLI seen: 0.177.4 (2026-12-12). Redirect spot-checked | https://learn.chatgpt.com/ |
| **Antigravity** | Antigravity 2.0 (2026-05-19) split the product into the App (default), Remote Agents, the `agy` CLI, the IDE, editor extensions and an SDK. `.agent/`, workflows and `~/.gemini/antigravity/skills` are legacy | https://antigravity.google/docs/ |

Implications for Softrune:
- **Cursor:** the adapter targets the Agents Window (`.cursor/`, `.agents/`) first. Grok Terminal UI support is a separate profile, because that surface ignores `.mdc` rules and uses `.grok/`.
- **Antigravity:** the adapter targets the 2.x `.agents/` layout and `~/.gemini/config/`, not the 2025 layout seen in the owner's archive.

## 1. Instructions and context

| Capability | Claude Code | Cursor (Agents Window) | Codex | Antigravity |
|---|---|---|---|---|
| Persistent project instructions | ✅ `CLAUDE.md` in four scopes (managed, user, project, local), with `@` imports up to four hops [CC1] | ✅ `.cursor/rules/*.mdc` (`description`, `globs`, `alwaysApply`); team, project and user rules [CU1] | ✅ `AGENTS.md` chain from the git root to the cwd, plus `AGENTS.override.md` [CX1] | ✅ `AGENTS.md` / `GEMINI.md` in the workspace and parent folders; `.agents/rules/*.md` with `trigger` frontmatter [AG1] |
| Reads `AGENTS.md` | ⚠️ Native from v2.1.277, but by default **only when no `CLAUDE.md` exists**. Fallback: `@AGENTS.md` import [CC1] | ✅ Root and nested; nested is "combined … more specific taking precedence" [CU1] | ✅ Primary format, 32 KiB combined cap (`project_doc_max_bytes`) [CX1] | ✅ Workspace and global (`~/.gemini/AGENTS.md`) [AG1] |
| Reads `CLAUDE.md` | ✅ | ✅ "always applied to every conversation" [CU2] | ❓ Not unless listed in `project_doc_fallback_filenames` [CX1] | ❌ Not read; converted by a migration tool [AG2] |
| Path-scoped rules | ✅ `.claude/rules/*.md` with `paths:` [CC1] | ✅ `globs` [CU1] | ⚠️ Nested `AGENTS.md` per directory only [CX1] | ✅ `trigger: glob` [AG1] |
| Instruction size guidance or limits | Guidance: under 200 lines [CC1] | Guidance: under 500 lines per rule [CU1] | Hard cap: 32 KiB default [CX1] | Hard limits: 24 KB per file; 20k-token budget for always-on rules [AG1] |
| Built-in agent memory | ✅ Auto memory (`MEMORY.md`), machine-local [CC1] | ❓ None found for the Agents Window; the Grok TUI has an experimental memory [CU3] | ✅ `memories` feature flag, off by default [CX3] | ⚠️ "Agents don't remember conversations"; `/learn` proposes rule or skill edits for review [AG3] |

## 2. Skills, commands and workflows

| Capability | Claude Code | Cursor | Codex | Antigravity |
|---|---|---|---|---|
| Agent Skills (`SKILL.md`) | ✅ Agent Skills open standard; progressive disclosure [CC2] | ✅ Adopted; links agentskills.io [CU4] | ✅ Builds on agentskills.io [CX2] | ✅ Adopted May 2026 [AG4] |
| Project skills path | `.claude/skills/` | `.agents/skills/`, `.cursor/skills/`; also reads `.claude/skills/` and `.codex/skills/` | `.agents/skills/` (cwd up to the repo root) | `.agents/skills/` (and parents up to the repo root) |
| User skills path | `~/.claude/skills/` | `~/.agents/skills/`, `~/.cursor/skills/` | `~/.agents/skills/` | `~/.gemini/config/skills/`, `~/.agents/skills/` |
| Explicit invocation | `/skill-name` | `/skill-name` | `$skill` or `/skills` | `/skill-name` |
| Implicit (model-chosen) invocation | ✅ unless `disable-model-invocation` | ✅ unless `disable-model-invocation` | ✅ unless `policy.allow_implicit_invocation: false` (`agents/openai.yaml`) | ✅ (description-driven) |
| Skill context budget | Name and description, truncated at 1,536 characters [CC2] | ❓ | List ≤ 2% of the context window or 8,000 characters; descriptions omitted by default since 0.176.0 [CX2] | 20k-token shared budget across user skills, subagents and MCP tools; largest evicted first [AG4] |
| Custom slash commands (non-skill) | ⚠️ `.claude/commands/` merged into skills [CC2] | ⚠️ Commands exist; no current docs page; `/migrate-to-skills` [CU4] | ❌ Custom prompts deprecated in favour of skills [CX2] | ❌ Workflows deprecated; `/migrate-workflows` [AG5] |

**Consequence:** skills are the one portable unit. Commands and workflows must not be part of Softrune's core.

**Open item:** Codex hides skill descriptions in its default skill list (0.176.0+). Implicit activation on Codex may be less reliable, so the orchestrated path matters most there.

## 3. Enforcement, permissions and safety

| Capability | Claude Code | Cursor | Codex | Antigravity |
|---|---|---|---|---|
| Lifecycle hooks | ✅ 35 events; command, http, mcp_tool, prompt and agent handlers; exit code 2 blocks [CC3] | ✅ `hooks.json` v1, 21 events, command and prompt hooks; exit 2 blocks; `failClosed` option [CU5] | ✅ 16 events; command and mcp_tool handlers; exit 2 blocks; project hooks only in trusted projects, trusted by content hash [CX4] | ✅ 6 events (SessionStart, Pre/PostToolUse, Pre/PostInvocation, Stop); user hooks fail open [AG6] |
| Pre-tool block | ✅ | ✅ (`ask` not enforced for preToolUse) | ✅ | ✅ (`deny`, `ask`, `force_ask` …) |
| Stop gate ("not done yet") | ✅ Stop, exit 2 | ✅ `stop` with `followup_message`, loop limit 5 | ✅ Stop `decision: block` continues | ✅ Stop `decision: continue` |
| Reads other agents' hook files | — | ✅ Loads Claude Code hooks from `.claude/settings*.json` [CU5] | ❓ | ❌ (imports Claude plugins via `agy plugin import claude`) |
| Permission rules | ✅ allow, ask, deny; deny wins; six modes [CC4] | ⚠️ Run modes (Auto-review by default, which "is not a security boundary"), allowlists, `block_instructions`; no explicit deny list in the editor [CU6] | ✅ `approval_policy` and `sandbox_mode`; experimental Starlark `.rules` [CX3] | ✅ `action(target)` allow, ask, deny; presets Request Review, Auto, Turbo [AG7] |
| OS sandbox | ⚠️ Off by default; "not a security boundary" [CC4] | ✅ Sandbox with network blocked by default [CU6] | ✅ `read-only` / `workspace-write` / `danger-full-access` [CX3] | ✅ Per-OS terminal sandbox; blocks `~/.ssh` and `.env` by default [AG7] |

## 4. Delegation and parallel work

| Capability | Claude Code | Cursor | Codex | Antigravity |
|---|---|---|---|---|
| Custom subagents | ✅ `.claude/agents/*.md`; tools, model, permission mode, worktree isolation [CC5] | ✅ `.cursor/agents/*.md` (`readonly`, `is_background`); also reads `.claude/agents/` [CU7] | ✅ `.codex/agents/*.toml`; inherit sandbox and approvals [CX5] | ✅ `.agents/agents/*.md` (`tools`, `model`, `commandExecutionPolicy`, …) [AG8] |
| Read-only reviewer is enforceable | ✅ via the `tools` allowlist | ✅ `readonly` | ⚠️ Inherits the parent's sandbox; capability reduction via `features.*` | ✅ `tools` list |
| Background or parallel subagents | ✅ ≥ 20 concurrent, depth 3 | ✅ Parallel Task calls, `/multitask` | ✅ `max_concurrent_threads_per_session` | ✅ Concurrent; nesting cap 10 |
| Built-in worktree support | ✅ `claude -w`, `.worktreeinclude`, subagent `isolation: worktree` [CC6] | ✅ Worktree runs, `/worktree`, `/best-of-n`, `.cursor/worktrees.json` [CU7] | ✅ Managed worktrees in `$CODEX_HOME/worktrees`, `.worktreeinclude` [CX5] | ✅ "New worktree" conversation mode; subagent `workspace: branch` [AG8] |
| Cloud or remote agents | ❓ (not researched) | ✅ Cloud Agents (paid plans) | ✅ Cloud tasks via `codex exec --cloud` | ✅ Remote Agents (AI Pro/Ultra personal accounts) |

## 5. Extensions, MCP and distribution

| Capability | Claude Code | Cursor | Codex | Antigravity |
|---|---|---|---|---|
| Plugin format | ✅ `.claude-plugin/plugin.json`, marketplaces [CC7] | ✅ `.cursor-plugin/plugin.json`, plus the Agent Plugins open standard [CU8] | ✅ `plugin.json` (Agent Plugins schema), `.codex-plugin/` fallback [CX6] | ✅ Agent Plugins 1.0/1.1 (`plugin.json`) [AG9] |
| Install or update from a git repository | ✅ `claude plugin marketplace add owner/repo`; pinned `version` holds users until it changes [CC7] | ⚠️ Team marketplaces import from GitHub; the public marketplace is manually reviewed [CU8] | ✅ `codex plugin marketplace add owner/repo`; reads `.claude-plugin/marketplace.json` for compatibility [CX6] | ✅ `agy plugin install <name>@<marketplace>`, a GitHub URL or a path; adding custom marketplaces ❓ [AG9] |
| Plugins with hooks publicly listable | ✅ | ✅ (with manual review) | ❌ "Plugins with lifecycle hooks aren't eligible for the public directory" [CX6] | ❓ |
| MCP client | ✅ stdio, http, sse (deprecated), ws [CC8] | ✅ stdio, SSE, streamable HTTP [CU9] | ✅ stdio, streamable HTTP [CX7] | ✅ stdio, streamable HTTP; **no SSE** [AG10] |
| Headless or scriptable run | ✅ `claude -p --bare`, JSON schema output [CC9] | ✅ Grok CLI `-p`; legacy `cursor-agent` [CU10] | ✅ `codex exec --json --output-schema` [CX8] | ✅ `agy` CLI, Python SDK [AG11] |

## 6. Capabilities Softrune needs, summarised

| Softrune need | CC | CU | CX | AG | Notes |
|---|:-:|:-:|:-:|:-:|---|
| Load procedures on demand (skills) | ✅ | ✅ | ✅ | ✅ | The portable core |
| One project instruction file | ✅* | ✅ | ✅ | ✅ | *CC needs the `@AGENTS.md` shim |
| Hard gate on "done" | ✅ | ✅ | ✅ | ⚠️ | AG user hooks fail open |
| Block destructive commands | ✅ | ✅ | ✅ | ✅ | Combine with host permission rules |
| Independent reviewer | ✅ | ✅ | ✅ | ✅ | Loom's docs say impeccable ships no reviewer agent for AG. Softrune can ship its own custom subagent there; verify in practice |
| Parallel isolated work | ✅ | ✅ | ✅ | ✅ | All four document worktree isolation |
| Single-command install and update | ✅ | ⚠️ | ✅ | ⚠️ | CU: team or local plugin, or skills copy. AG: plugin install from GitHub; custom marketplace unclear |

## 7. Needs investigation

1. **Implicit skill activation reliability** on each host, especially Codex, where descriptions are hidden from the default list. Method: the evaluation suite (see [`EVALUATION_STRATEGY.md`](EVALUATION_STRATEGY.md) §5, H2).
2. **Cursor:** how the legacy `cursor-agent` loads rules and `AGENTS.md`. Whether embedding-based indexing still exists. The behaviour of the Grok Terminal UI as a separate target.
3. **Codex:** whether cloud tasks read `AGENTS.md`. Plugin versioning and update semantics. The maturity labels of hooks and plugins.
4. **Antigravity:** whether custom marketplaces can be added. Whether a custom reviewer subagent can use read-only tools reliably. Where artifacts live on disk (the hooks API exposes `artifactDirectoryPath`).
5. **Claude Code:** agent teams and cloud sessions (not researched).
6. **All hosts:** whether a hook can read Softrune's `.softrune/verification.jsonl` and block a stop reliably, which needs a prototype per host.

## Sources

Fetched 2026-12-14. Vendor pages are mostly undated; versions are noted where a page cites them. Detailed notes per host are summarised in [`research/SOURCES.md`](research/SOURCES.md).

**Claude Code**
- [CC1] https://code.claude.com/docs/en/memory
- [CC2] https://code.claude.com/docs/en/skills and https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills (2025-10-16, updated 2025-12-18)
- [CC3] https://code.claude.com/docs/en/hooks
- [CC4] https://code.claude.com/docs/en/permissions, https://code.claude.com/docs/en/settings, https://code.claude.com/docs/en/sandboxing
- [CC5] https://code.claude.com/docs/en/sub-agents
- [CC6] https://code.claude.com/docs/en/worktrees
- [CC7] https://code.claude.com/docs/en/plugins-reference, https://code.claude.com/docs/en/plugin-marketplaces
- [CC8] https://code.claude.com/docs/en/mcp
- [CC9] https://code.claude.com/docs/en/headless

**Cursor (Grok Build)**
- [CU1] https://docs.grok.com/build/agents-window/rules
- [CU2] https://docs.grok.com/build/agents-window/help/customization/rules
- [CU3] https://docs.grok.com/build/cli/reference
- [CU4] https://docs.grok.com/build/agents-window/skills
- [CU5] https://docs.grok.com/build/agents-window/hooks and https://docs.grok.com/build/agents-window/reference/third-party-hooks
- [CU6] https://docs.grok.com/build/agents-window/agent/security/run-modes, https://docs.grok.com/build/agents-window/reference/permissions
- [CU7] https://docs.grok.com/build/agents-window/subagents, https://docs.grok.com/build/agents-window/configuration/worktrees
- [CU8] https://docs.grok.com/build/agents-window/plugins
- [CU9] https://docs.grok.com/build/agents-window/mcp
- [CU10] https://docs.grok.com/build/whats-new

**Codex**
- [CX1] https://learn.chatgpt.com/docs/agent-configuration/agents-md
- [CX2] https://learn.chatgpt.com/docs/build-skills, https://learn.chatgpt.com/docs/custom-prompts
- [CX3] https://learn.chatgpt.com/docs/config-file/config-reference
- [CX4] https://learn.chatgpt.com/codex/hooks
- [CX5] https://learn.chatgpt.com/codex/agent-configuration/subagents, https://learn.chatgpt.com/codex/environments/git-worktrees
- [CX6] https://learn.chatgpt.com/codex/plugins, https://learn.chatgpt.com/codex/build-plugins
- [CX7] https://learn.chatgpt.com/codex/extend/mcp
- [CX8] https://learn.chatgpt.com/codex/non-interactive-mode, changelog https://learn.chatgpt.com/codex/changelog

**Antigravity**
- [AG1] https://antigravity.google/docs/rules/
- [AG2] https://antigravity.google/docs/migration/claude-code/
- [AG3] https://antigravity.google/docs/commands/learn/
- [AG4] https://antigravity.google/docs/skills/
- [AG5] https://antigravity.google/docs/migration/workflows-to-skills/
- [AG6] https://antigravity.google/docs/hooks/
- [AG7] https://antigravity.google/docs/permissions/, https://antigravity.google/docs/sandbox/
- [AG8] https://antigravity.google/docs/subagents/, https://antigravity.google/docs/projects/
- [AG9] https://antigravity.google/docs/plugins/, https://antigravity.google/docs/marketplace/
- [AG10] https://antigravity.google/docs/mcp/
- [AG11] https://antigravity.google/docs/overview/, changelog https://antigravity.google/docs/changelog/
