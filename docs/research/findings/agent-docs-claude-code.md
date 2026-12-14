> **Research note.** Compiled on 2026-12-14 by a research subagent working from public sources only. Facts are marked confirmed, unverified or not found. Pages were often read through a fetch-and-summarise tool, so check exact wording against the source before quoting. Synthesis and decisions are in the documents one level up.

# Claude Code: officially documented capabilities (researched 2026-12-14)

Method: pages fetched directly from code.claude.com/docs (the current home of Claude Code docs; docs.anthropic.com Claude Code URLs and the old `anthropic.com/engineering/claude-code-best-practices` post now 308-redirect there) and anthropic.com/engineering. **Docs pages carry no publication dates**; they cite Claude Code version numbers instead (newest seen: v2.1.345 on the hooks page). "Confirmed" = stated on the cited official page as fetched today. "Unverified" = not found or only partly read.

---

## 1. Persistent instructions: CLAUDE.md, AGENTS.md, rules, memory
Source: https://code.claude.com/docs/en/memory (no date; cites up to v2.1.281)

- **Four CLAUDE.md scopes**, all CONFIRMED:
  - Managed policy: `/Library/Application Support/ClaudeCode/CLAUDE.md` (macOS), `/etc/claude-code/CLAUDE.md` (Linux/WSL), `C:\Program Files\ClaudeCode\CLAUDE.md` (Windows). Cannot be excluded by users.
  - User: `~/.claude/CLAUDE.md`
  - Project: `./CLAUDE.md` or `./.claude/CLAUDE.md` (committed)
  - Local: `./CLAUDE.local.md` (personal; add it to .gitignore)
- **Loading**, CONFIRMED. Files in the working directory and its ancestors load at launch; the filesystem root is skipped. Subdirectory CLAUDE.md files load on demand, the first time Claude reads, writes or edits a file in that subdirectory. Files are **concatenated, not overridden**, ordered from the highest directory down, so files nearer the working directory are read last. In each directory, CLAUDE.local.md comes after CLAUDE.md.
- **Imports**, CONFIRMED. `@path/to/file` syntax. Relative paths resolve from the importing file. Imports can be recursive up to **four hops**. Imports from outside the project need a one-time approval dialog.
- **Size guidance**, CONFIRMED: aim for under 200 lines per CLAUDE.md. `/init` generates a starter file, or suggests improvements if one exists. `/doctor prompt-audit` audits instruction files for conflicts and stale content.
- **`.claude/rules/*.md`**, CONFIRMED. Modular rule files, discovered recursively. A `paths:` frontmatter glob limits a rule to matching files. Personal rules go in `~/.claude/rules/`. Symlinks are supported. The `claudeMdExcludes` setting skips files by glob and merges across settings layers.
- **AGENTS.md: supported natively**, CONFIRMED (requires v2.1.277+; implemented as the built-in plugin `cc-plugin-agents-md@builtin`).
  - Default mode `claude-md-or-agents-md`: AGENTS.md is read only when there is no CLAUDE.md, .claude/CLAUDE.md or CLAUDE.local.md in the working directory or its ancestors.
  - Mode `claude-md-and-agents-md` loads both; mode `managed-only` loads only managed files.
  - `AGENTS.local.md`, `AGENTS.override.md` and `.agents/` are **not** read.
  - Fallback: import `@AGENTS.md` from CLAUDE.md.
- **Auto memory**, CONFIRMED. Claude writes notes itself, on by default for local sessions.
  - Stored in `~/.claude/projects/<project>/memory/`, as a `MEMORY.md` index plus one file per memory. The first 200 lines or 25KB of the index load at session start.
  - Memory types are `user`, `feedback`, `project` and `reference`.
  - One memory directory is shared across all worktrees of a repo. It is machine-local, not synced.
  - Turn it off with `/memory` toggle, `autoMemoryEnabled: false` or `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1`. Relocate it with `autoMemoryDirectory`.

## 2. Skills
Sources: https://code.claude.com/docs/en/skills (no date; cites v2.1.341). https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills (published Oct 16, 2025; updated Dec 18, 2025: Agent Skills published as an open standard, agentskills.io).

- **Format**, CONFIRMED. A directory containing `SKILL.md`: YAML frontmatter followed by Markdown instructions, with optional supporting files such as reference docs and scripts. Keep SKILL.md under 500 lines and move detail into sibling files.
- **Locations**, CONFIRMED.
  - Enterprise: the managed settings directory's `.claude/skills/`
  - Personal: `~/.claude/skills/<name>/SKILL.md`
  - Project: `.claude/skills/`
  - Nested: `<subdir>/.claude/skills/`, loaded when Claude touches that subdirectory
  - `--add-dir` directories
  - Plugins: `<plugin>/skills/`, namespaced as `/plugin:skill`
  - claude.ai-synced: `~/.claude/skills/synced/`
  - Precedence: enterprise > personal > project.
- **Frontmatter fields**, CONFIRMED:
  - Identity and invocation: `name`, `description`, `when_to_use`, `argument-hint`, `arguments`, `disable-model-invocation`, `user-invocable`
  - Tools: `allowed-tools`, `disallowed-tools`
  - Execution: `model`, `effort`, `context: fork`, `agent`, `background`, `hooks`, `paths`, `shell`
  - Informational only: `metadata`, `license`, `compatibility`
  - Outside Claude Code (claude.ai uploads, Skills API) only `name`, `description`, `license`, `compatibility`, `metadata` and `allowed-tools` are allowed.
- **Activation and progressive disclosure**, CONFIRMED.
  - The name and description are always in context; `description` plus `when_to_use` is truncated at 1,536 characters. The body loads only when the skill is invoked.
  - The blog describes three levels: metadata, then the SKILL.md body, then linked files.
  - A user invokes a skill with `/skill-name`. Claude invokes it automatically unless `disable-model-invocation: true`. `user-invocable: false` hides it from the `/` menu.
  - `context: fork` runs the skill in a subagent.
- **Arguments and dynamic context**, CONFIRMED. Substitutions: `$ARGUMENTS`, `$0..$N`, named `$name`, plus `${CLAUDE_SKILL_DIR}` and `${CLAUDE_PROJECT_DIR}`. `` !`cmd` `` runs a shell command before the skill loads and injects its output.
- **Lifecycle**, CONFIRMED. Invoked skill content persists across turns. After compaction, each skill's first 5,000 tokens are re-attached, within a 25,000-token total. Skill edits are picked up live; `/reload-skills` forces a reload.
- **Access control**, CONFIRMED. Permission rules such as `Skill(name)`, and the `skillOverrides` setting.
- **Bundled skills**, CONFIRMED. Examples: `/code-review`, `/batch`, `/debug`, `/loop`, `/verify`, `/run`, `/claude-api`, `/skill-doctor`.

## 3. Slash commands / custom commands
Source: https://code.claude.com/docs/en/skills ("Relationship to slash commands" section)

- CONFIRMED. `.claude/commands/*.md` and `~/.claude/commands/` still work and are **merged into skills**. They support the same frontmatter except `name` and `paths`. If a skill and a command share a name, the skill wins.
- To add supporting scripts, convert a command to `.claude/skills/<name>/SKILL.md`; you still type `/<name>`.
- Plugins can ship commands in `commands/`, but the docs say "Prefer `skills/` for new plugins" (https://code.claude.com/docs/en/plugins-reference).
- MCP prompts appear as commands, `/mcp__server__prompt` or `/server:prompt (MCP)` (https://code.claude.com/docs/en/mcp). CONFIRMED.
- In `-p` mode, user-invoked skills and commands work; terminal-only built-ins such as `/login` do not (https://code.claude.com/docs/en/headless). CONFIRMED.

## 4. Hooks
Source: https://code.claude.com/docs/en/hooks (no date; cites up to v2.1.345). Read the first 100K of about 305K characters, so per-event decision fields are only partly verified.

- **Config locations**, CONFIRMED. `~/.claude/settings.json`, `.claude/settings.json`, `.claude/settings.local.json`, managed policy, plugin `hooks/hooks.json`, and skill or subagent frontmatter. Entries merge across levels. `allowManagedHooksOnly` restricts hooks to managed sources.
- **Handler types**, CONFIRMED: `command`, `http`, `mcp_tool`, `prompt` (single-turn model decision), `agent` (experimental).
- **Events (35)**, CONFIRMED:
  - Session: SessionStart, Setup, SessionEnd
  - Turn: UserPromptSubmit, UserPromptExpansion, Stop, StopFailure, Interrupt
  - Tools: PreToolUse, PermissionRequest, PermissionDenied, PostToolUse, PostToolUseFailure, PostToolBatch, PreSkillShellCommand
  - Agents and tasks: SubagentStart, SubagentStop, TaskCreated, TaskCompleted, TeammateIdle
  - Context and environment: InstructionsLoaded, ConfigChange, CwdChanged, DirectoryAdded, FileChanged, PreCompact, PostCompact
  - Model: PreModelSwitch, PostModelSwitch
  - Worktrees and MCP: WorktreeCreate, WorktreeRemove, Elicitation, ElicitationResult
  - UI: Notification, MessageDisplay
- **Matchers**, CONFIRMED. Exact name or `A|B` list, otherwise a JavaScript regex. The `if` field takes permission-rule syntax, e.g. `Bash(git *)`.
- **Blocking**, CONFIRMED.
  - Exit code 2 blocks on PreToolUse, UserPromptSubmit, UserPromptExpansion, PreSkillShellCommand, Stop, SubagentStop, TeammateIdle, TaskCreated, TaskCompleted, ConfigChange, PreCompact, PreModelSwitch, Elicitation, ElicitationResult and PostToolBatch.
  - Any non-zero exit fails WorktreeCreate and WorktreeRemove.
  - Exit 2 does not block PostToolUse, SessionStart, SessionEnd, Notification or the other observational events.
  - PermissionRequest ignores exit 2; deny through its JSON `decision` instead.
  - Other non-zero exits are non-blocking unless the hook sets `"onFailure": "block"`.
- **JSON output**, CONFIRMED.
  - All events: `continue`, `stopReason`, `systemMessage`.
  - Top-level `decision`/`reason` on some events.
  - `hookSpecificOutput.permissionDecision` (allow/deny) with a reason, plus `updatedInput`, for PreToolUse.
  - `additionalContext`, injected as a system reminder.
- **Default timeouts**, CONFIRMED: command/http/mcp_tool 600s, prompt 30s, agent 60s.
- Best-practices guidance, CONFIRMED (https://code.claude.com/docs/en/best-practices): for real enforcement use command, http or mcp_tool hooks, because prompt and agent hooks are model-decided and not deterministic.

## 5. Subagents, parallel agents, background tasks
Source: https://code.claude.com/docs/en/sub-agents (no date; cites up to v2.1.319)

- **Format**, CONFIRMED. A Markdown file with YAML frontmatter; the body becomes the system prompt. Only `name` and `description` are required.
- **Locations by priority**, CONFIRMED: managed > `--agents` CLI JSON (session only) > `.claude/agents/` > `~/.claude/agents/` > plugin `agents/`. Directories are scanned recursively and hot-reloaded.
- **Frontmatter fields**, CONFIRMED:
  - Capabilities: `tools` (allowlist; all tools are inherited if omitted), `disallowedTools`, `model` (`sonnet`/`opus`/`haiku`/`fable`/full ID/`inherit`), `effort`, `permissionMode`, `skills` (preloaded), `mcpServers`, `hooks`
  - Behaviour: `maxTurns`, `autoCompactWindow`, `memory` (`user`/`project`/`local`), `background`, `isolation: worktree`, `omitClaudeMd`, `initialPrompt`
  - Display and experimental: `color`, `experimental`
  - For plugin subagents, `permissionMode`, `mcpServers` and `hooks` are ignored.
- **Built-in subagents**, CONFIRMED: Explore (read-only search), Plan, general-purpose, statusline-setup, claude-code-guide, web-fetch.
- **Parallel and background execution**, CONFIRMED.
  - Foreground subagents block the main thread; background subagents run concurrently.
  - Ctrl+B moves a running task to the background.
  - At least 20 subagents can run concurrently by default (`CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS`). Nesting goes up to 3 levels (`CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`).
  - Resume a subagent via SendMessage with its ID or name.
  - Transcripts are stored at `~/.claude/projects/{project}/{sessionId}/subagents/`.
  - `claude --agent <name>` runs a whole session as that agent.
- Best practices, CONFIRMED (https://code.claude.com/docs/en/best-practices):
  - Subagents run in the background by default and cost tokens.
  - Use `model: haiku` for simple jobs.
  - `tools: Read, Grep, Glob` gives an enforced read-only reviewer.
  - "Delegate to a subagent for a better answer" is listed as outdated advice; a fresh reviewer helps, delegation alone does not.
- Also referenced but **not researched here (UNVERIFIED detail)**: "Agent teams" (https://code.claude.com/docs/en/agent-teams), cross-session messaging, the background-session "agent view" (`--bg`), and `/batch`, which splits work into 5–30 units, each with its own worktree (mentioned on the best-practices page).

## 6. Plugins and marketplaces
Sources: https://code.claude.com/docs/en/plugins-reference (manifest), https://code.claude.com/docs/en/plugin-marketplaces, https://code.claude.com/docs/en/plugins/loading, https://code.claude.com/docs/en/plugins/cli-reference. No dates; they cite v2.1.2xx–v2.1.333.

- **Structure**, CONFIRMED. The manifest is `.claude-plugin/plugin.json`. It is optional; without it, components load from default locations. Defaults:
  - `skills/`, `commands/`, `agents/`, `output-styles/`, `workflows/`, `themes/`
  - `hooks/hooks.json`, `monitors/monitors.json`
  - `.mcp.json`, `.lsp.json`
  - `bin/` (added to the Bash PATH)
  - A CLAUDE.md at the plugin root is NOT loaded.
- **plugin.json fields**, CONFIRMED. `name` is the only required field and must be kebab-case. Others:
  - Metadata: `displayName`, `version`, `description`, `author`, `homepage`, `repository`, `license`, `keywords`, `metadata`
  - Loading: `defaultEnabled`, `engines.claude-code` (semver range, v2.1.323+), `dependencies`, `network.hosts` (informational), `userConfig` (prompted values, stored in the keychain when `sensitive`), `channels`
  - Components: `skills`, `commands`, `agents`, `hooks`, `mcpServers`, `lspServers`, `outputStyles`, `workflows`, `experimental.{themes,monitors,evals}`
  - Path variables: `${CLAUDE_PLUGIN_ROOT}` (changes per version), `${CLAUDE_PLUGIN_DATA}` (persists across updates), `${CLAUDE_PROJECT_DIR}`.
  - Plugin names that pose as Anthropic's (e.g. `claude-*`, `anthropic-*`) are rejected.
- **Marketplace**, CONFIRMED. `.claude-plugin/marketplace.json` requires `name`, `owner` and `plugins[]`. Each entry needs `name` and `source`. Source types:
  - relative path
  - `github`
  - `git-subdir`
  - `url` (any git host)
  - `archive` (zip over HTTPS)
  - `npm`
  - `command`
  - Git sources can be pinned to a `ref` or `sha`.
  - Official marketplace names such as `claude-plugins-official` are reserved.
- **Commands**, CONFIRMED.
  - `claude plugin install <name>@<marketplace> [--scope user|project|local]` (default `user`)
  - `uninstall`, `enable`, `disable`
  - `update [--scope user|project|local|managed]`
  - `list`, `details`, `configure`, `prune`
  - `validate [--strict]`, `init`, `tag`, `eval`, `test`
  - `claude plugin marketplace add|list|remove|update`
  - In a session: `/plugin` (panel) and `/reload-plugins`
  - Session-only loading: `--plugin-dir` and `--plugin-url`
- **Versioning and updates**, CONFIRMED.
  - Resolution order: manifest `version`, then the marketplace entry's `version`, then a value from the source: the 12-character commit SHA for git sources, the SHA-256 for archives, `unknown` for npm or a non-git local source.
  - **Pinning `version` keeps users on that version until the string changes**, however many commits are pushed. Omit it to track commits.
  - The cache is `~/.claude/plugins/cache/<marketplace>/<plugin>/<version>/`. Old versions are removed 14 days after being orphaned.
  - Auto-update runs after the first message, after a random delay of up to 10 minutes. It is on by default for official Anthropic marketplaces and off for third-party ones; set per marketplace with `autoUpdate`.
- **Team and enterprise settings**, CONFIRMED.
  - `enabledPlugins` and `extraKnownMarketplaces` in `.claude/settings.json`; both wait for workspace trust.
  - Managed controls: `strictKnownMarketplaces`, `blockedMarketplaces`, `strictPluginOnlyCustomization`.
  - Plugins can also be synced from a claude.ai account (`@synced`).

## 7. MCP
Source: https://code.claude.com/docs/en/mcp (no date; about 190K characters, read in two parts)

- **Transports**, CONFIRMED. `http` (recommended; `streamable-http` alias; falls back to SSE since v2.1.265), `sse` (deprecated), `stdio`, `ws` (via JSON config only).
- **Commands**, CONFIRMED.
  - `claude mcp add [--transport] [--scope] [--env] [--header] <name> <url | -- cmd>`
  - `claude mcp add-json`, `claude mcp add-from-claude-desktop`
  - `claude mcp login`/`logout` (OAuth; also via `/mcp`)
  - `claude mcp reset-project-choices`
  - `claude mcp serve` runs Claude Code itself as a stdio MCP server
- **Scopes**, CONFIRMED.
  - local (default) is stored in `~/.claude.json` under the project path.
  - project is stored in `.mcp.json` at the repo root and needs per-server approval.
  - user is stored in `~/.claude.json`.
  - Precedence: local > project > user > plugin > claude.ai connectors. `managedMcpServers` ranks above all of them (v2.1.259+). The whole entry is taken from the winning scope; fields are not merged.
- **Env expansion**, CONFIRMED. `.mcp.json` supports `${VAR}` and `${VAR:-default}`. Credential variables such as `ANTHROPIC_API_KEY` expand to empty in remote URLs and headers.
- **Context management**, CONFIRMED.
  - **Tool search** is on by default for current models: only tool names and server instructions load upfront, controlled by `ENABLE_TOOL_SEARCH`.
  - `MAX_MCP_OUTPUT_TOKENS` defaults to 25,000. Larger results are saved to a file and replaced with the path.
  - A warning appears for outputs over 10,000 tokens.
  - Tool calls longer than 2 minutes move to the background automatically.
- **Other features**, CONFIRMED.
  - Resources: referenced with `@server:resource`.
  - Prompts: become slash commands.
  - Skills from MCP servers.
  - Elicitation.
  - Managed config: `managed-mcp.json`, `allowedMcpServers`, `deniedMcpServers` (details on https://code.claude.com/docs/en/managed-mcp, not fetched).

## 8. Permissions, modes, sandboxing, settings
Sources: https://code.claude.com/docs/en/permissions, https://code.claude.com/docs/en/settings, https://code.claude.com/docs/en/sandboxing (no dates)

- **Settings files and precedence**, CONFIRMED, highest first:
  1. managed (`managed-settings.json`, MDM, or server-managed from the claude.ai console)
  2. `--settings` CLI
  3. `.claude/settings.local.json`
  4. `.claude/settings.json`
  5. `~/.claude/settings.json`
  - **Arrays such as `permissions.allow` merge across files.**
  - `~/.claude.json` holds MCP config and per-project state.
  - A JSON schema is published at json.schemastore.org/claude-code-settings.json.
  - Settings hot-reload.
  - Repo-file `allow` rules, `additionalDirectories`, `extraKnownMarketplaces` and most `env` values wait for workspace trust. `deny`/`ask` apply immediately.
- **Rules**, CONFIRMED.
  - `permissions.allow`, `ask` and `deny` are evaluated deny, then ask, then allow; the first match wins. An allow cannot carve an exception out of a deny.
  - Syntax examples: `Bash(npm run *)`, `Read(./.env)`, `Edit(...)`, `WebFetch(domain:example.com)`, `mcp__server__*`, `Agent(model:opus)`, `Agent(isolation:worktree)`, `Skill(name)`.
  - A bare `Bash` deny removes the tool entirely.
  - Bash matching understands `&&`, `;` and `|`, and strips wrappers such as `timeout` and `nohup`.
  - The docs warn that Bash argument patterns are fragile and recommend the sandbox or a PreToolUse hook instead.
- **Permission modes**, CONFIRMED.
  - `default` (labelled "Manual")
  - `acceptEdits`
  - `plan`
  - `auto`: a background classifier reviews actions. The best-practices page says new terminal and VS Code sessions start in auto mode.
  - `dontAsk`: auto-denies anything that would prompt.
  - `bypassPermissions`
  - Switch with Shift+Tab, `--permission-mode` or `permissions.defaultMode`.
  - `auto` and `bypassPermissions` can't be set from project or local settings.
  - Deny rules hold in every mode.
- **Sandboxing**, CONFIRMED.
  - OS-level Bash sandbox, **off by default**, enabled with `/sandbox`. Runs on macOS, Linux and WSL2; Linux needs two packages.
  - Covers the Bash, PowerShell and Monitor tools and their child processes, including in subagents.
  - Default limits: writes are confined to the working directory and a temp directory; unknown network hosts prompt; reads stay broad.
  - Read/Edit/Write tools, hooks and local MCP servers run **outside** the sandbox.
  - An "auto-allow" mode exists, as does a strict mode that removes the unsandboxed-retry escape hatch.
  - The docs state explicitly that **"Bash sandboxing isn't a security boundary"**; use a container or VM for that.
- **Managed-only controls**, CONFIRMED (examples): `allowManagedPermissionRulesOnly`, `allowManagedHooksOnly`, `forceLoginMethod`, `availableModels`. Some restrictive keys are honoured from any scope, e.g. `permissions.blockWritesOutsideWorkingDirectories`.

## 9. Git worktrees
Source: https://code.claude.com/docs/en/worktrees (no date; cites up to v2.1.302)

All of the following are CONFIRMED built-in features:

- **Creating worktrees**
  - `claude --worktree <name>` / `-w` creates `.claude/worktrees/<name>/` on branch `worktree-<name>`, with an auto-generated name if omitted.
  - `--worktree "#1234"` or a PR/MR URL branches from a pull request.
  - Mid-session, the `EnterWorktree`/`ExitWorktree` tools switch into or out of a worktree.
- **Base branch**: `worktree.baseRef` is `"fresh"` (the remote default branch; default) or `"head"`.
- **Files**: `.worktreeinclude` (gitignore syntax) copies gitignored files such as `.env`. `worktree.symlinkDirectories` is mentioned for large directories.
- **Cleanup**
  - On exit from an interactive session: a clean, unnamed worktree is removed automatically; otherwise you are prompted.
  - `-p` runs are not cleaned up.
  - A periodic sweep removes subagent and background-session worktrees older than `cleanupPeriodDays`.
- **Subagents**: `isolation: worktree` in subagent frontmatter.
- **Isolation enforcement**: edits, command working directories and detectable git redirects into the main checkout are blocked, but not every path. The docs say `cp` or scripts can still reach the main checkout.
- **Shared with the main checkout**: `.git`, project-scope plugins, permission approvals, and untracked `.claude/skills|agents|commands`.
- **Non-git VCS**: `WorktreeCreate`/`WorktreeRemove` hooks replace the git logic.
- **Desktop app**: has its own worktree sessions.

## 10. Output styles, headless / SDK
- **Output styles**, CONFIRMED (https://code.claude.com/docs/en/output-styles).
  - Built-in styles: Default, Proactive, Concise, Explanatory (`Insight` blocks), Learning (`TODO(human)`).
  - Custom styles are Markdown files in `~/.claude/output-styles`, `.claude/output-styles` or the managed directory, or shipped by plugins.
  - Frontmatter: `name`, `description`, `keep-coding-instructions` (default false, which drops the built-in software-engineering prompt section), `force-for-plugin`.
  - Switch with `/output-style <name>` (v2.1.269+), `/config` or the `outputStyle` setting.
  - Styles apply to the main thread and forks, not to other subagents.
- **Headless**, CONFIRMED (https://code.claude.com/docs/en/headless).
  - Basic run: `claude -p` with `--output-format text|json|stream-json`. `--json-schema` returns a `structured_output` field. `--allowedTools` and `--permission-mode` control permissions. `--continue`/`--resume <id>` continue a conversation.
  - `--bare` skips auto-discovery of hooks, skills, plugins, MCP, CLAUDE.md and memory. It is recommended for scripts and "will become the default for `-p` in a future release".
  - Run limits: `--max-turns`, `--max-budget-usd`, `--permission-prompts none` (v2.1.259+).
  - System prompt: `--append-system-prompt`, `--system-prompt`.
  - **Warning**: without `--bare`, `-p` runs project hooks and `.mcp.json` servers even in untrusted folders.
- **Agent SDK**, CONFIRMED. It exposes the same agent loop as a CLI, Python and TypeScript (https://code.claude.com/docs/en/agent-sdk/overview). GitHub Actions and GitLab CI integrations are documented. Exact package names were not verified on this pass (UNVERIFIED).

## 11. Anthropic's published guidance on agentic coding and context engineering

**A. "Best practices for Claude Code"**: https://code.claude.com/docs/en/best-practices (no date; the 2025 blog URL anthropic.com/engineering/claude-code-best-practices now 308-redirects here). CONFIRMED content:
- **Two kinds of instruction.**
  - Non-deterministic: prompt, CLAUDE.md, skills. The model decides.
  - Deterministic: hooks, deny rules, managed settings, the sandbox. The harness enforces.
  - Rules that must never bend belong in the deterministic kind. If you keep adding emphasis to a CLAUDE.md line, it belongs in a hook.
- **Write down only what Claude can't see.** The test: could it find this by reading the code, and would it actually go and look? If both are yes, leave it out.
- **Keep CLAUDE.md short (under 200 lines).** Include:
  - test, typecheck and lint commands
  - misleading code
  - decisions that aren't in the repo
  - anything you've corrected twice
  - Do NOT describe architecture or file layout.
- **Put scope and procedures in the right place.** Use `.claude/rules/` with `paths:` for area-specific rules. Put team procedures in skills, with `disable-model-invocation: true` for side-effecting ones such as releases.
- **Prompting.** Write specific prompts: name the file, the symptom and what "done" means. Hand over artifacts with `@file`, pasted screenshots or piped output. Say "be ambitious" for wider scope. Ask Claude to interview you into a SPEC.md, then build from it in a fresh session.
- **Give Claude a pass/fail check** (tests, build, lint, screenshot) and ask for evidence. Escalation path: an instruction in the prompt, then `/goal`, then a Stop hook (exit 2), then `/code-review` or `/verify`. When reviewing against a spec, include "skip style".
- **Unattended runs: answer five questions first.**
  1. What does done look like?
  2. Can it check its own work?
  3. What is it allowed to touch?
  4. What stops it (`--max-turns`, budget)?
  5. Who signs off on the result?
  - Script pattern: `--bare -p --allowedTools … --permission-mode dontAsk --max-turns`.
- **Parallel work.** Use worktrees (`-w`) plus `.worktreeinclude`, `/batch` for large mechanical changes, and a second session as an independent reviewer.
- **Session hygiene.** `/clear` between tasks. `/compact <focus>`. `/rewind` (Esc Esc). After two failed corrections, `/clear` and write a better prompt. Use `/usage` to see what each skill, subagent and MCP server costs. Turn off unused MCP servers.
- **"What you can stop doing"** (outdated advice):
  - managing context aggressively (1M windows plus auto-compaction)
  - IMPORTANT/ALL-CAPS emphasis
  - "think hard" phrases (use the effort level; `ultrathink` still works)
  - "keep going / don't be lazy"
  - subagents for a better answer
  - architecture descriptions in CLAUDE.md

**B. "Effective context engineering for AI agents"**: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents (Sep 29, 2025). CONFIRMED:
- Context is a finite "attention budget" subject to context rot. Aim for "the smallest possible set of high-signal tokens".
- System prompts should sit at the right altitude, between brittle if-else rules and vague guidance. Use sections with XML or Markdown headers. Start minimal and add instructions based on observed failures.
- Tools should be minimal, non-overlapping and token-efficient. Use a few canonical examples rather than lists of edge-case rules.
- Retrieve context just-in-time through lightweight references (paths, queries). Use progressive disclosure. A hybrid works well: pre-load stable context such as CLAUDE.md and explore the rest with glob/grep.
- Long-horizon techniques:
  - compaction, tuned for recall first, then precision; clearing old tool results is the lightest form
  - structured note-taking in NOTES.md or to-do files
  - sub-agents that return condensed summaries of 1–2K tokens

**C. "Building effective agents"**: https://www.anthropic.com/engineering/building-effective-agents (Dec 19, 2024). CONFIRMED:
- Workflows follow predefined paths; agents direct their own process and tool use.
- The building block is the augmented LLM (retrieval, tools, memory).
- Workflow patterns: prompt chaining, routing, parallelization (sectioning and voting), orchestrator-workers, evaluator-optimizer.
- Start simple and add complexity only when it measurably helps. Be wary of opaque frameworks.
- Three principles: simplicity, visible planning, and careful agent-computer interface (ACI) design.
- ACI advice: use formats the model has seen often, avoid formatting overhead, poka-yoke the tools, require absolute file paths.

**D. "Writing effective tools for agents"**: https://www.anthropic.com/engineering/writing-tools-for-agents (Sep 11, 2025). CONFIRMED:
- Prototype, then evaluate with realistic multi-step tasks that have verifiable outcomes. Read the transcripts.
- Build a few consolidated, workflow-level tools rather than wrapping every API endpoint.
- Namespace tools by service and resource.
- Return meaningful, human-readable context, and offer a `response_format` choice (concise or detailed).
- Use pagination, filtering and truncation with sensible defaults. Make error messages actionable.
- Write tool descriptions as if onboarding a new hire.
- Have Claude refactor tools from eval transcripts, and validate on a held-out set.

**E. "Equipping agents for the real world with Agent Skills"**: Oct 16, 2025, updated Dec 18, 2025. See §2.
- Build skills from observed gaps.
- Split large skills into referenced files.
- Refine `name` and `description`, since they decide whether a skill triggers.
- Audit untrusted skills; they can exfiltrate data.

---
### Not verified / gaps
- Exact Agent SDK package names and the Agent SDK feature list were not fetched.
- The full per-event hooks decision-field table was cut off (page truncated at 100K of 305K characters).
- The managed-MCP page and the agent-teams page were not fetched.
- No page shows a calendar "last updated" date. Version numbers (v2.1.x up to v2.1.345) are the only recency signal.
