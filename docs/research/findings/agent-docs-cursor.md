> **Research note.** Compiled on 2026-12-14 by a research subagent working from public sources only. Facts are marked confirmed, unverified or not found. Pages were often read through a fetch-and-summarise tool, so check exact wording against the source before quoting. Synthesis and decisions are in the documents one level up.

# Cursor agent: officially documented capabilities (researched 2026-12-14)

Method: every fact below comes from official pages fetched on 2026-12-14. Docs pages were pulled as raw markdown (`<url>.md`); local copies were kept during research and are not committed. Most docs pages show no publish date. Where a page does show one, it is given. "confirmed" means the official page says it. "unverified" or "NOT FOUND" means no official page I read says it.

## 0. Product name and docs location (read this first)

- **Cursor is now called "Grok Build".** The cursor.com homepage banner reads "Cursor is now Grok Build." It links to https://grok.com/news/cursor-is-now-grok-build. The changelog banner reads "Cursor is now Grok Build →". Source: https://cursor.com/ and https://cursor.com/changelog. confirmed.
- The homepage also lists a "Company" post dated **Aug 14, 2026**, "Cursor is now a part of SpaceX" (`/blog/joining-spacex`). I did not read that post. confirmed (the headline only).
- **Docs moved.** `https://cursor.com/docs/*` returns 308 to `https://docs.grok.com/build/*`. Example: `/docs/context/rules` goes to `/build/agents-window/rules`. `docs.cursor.com` returns 308 to `cursor.com/docs`. The index at https://docs.grok.com/llms.txt is titled "SpaceXSI Docs" and calls itself "Official SpaceXSI (xAI) developer documentation". confirmed (HTTP headers checked 2026-12-14).
- The docs cover **two surfaces**:
  - **Agents Window**: the desktop editor/app, which descends from Cursor. Config lives in `.cursor/`.
  - **Terminal UI**: the `grok` CLI, configured in `.grok/` and `config.toml`.
  - The old Cursor CLI `cursor-agent` is now called "the legacy CLI".
  - The docs state that the two surfaces differ in places, and that the differences are "real per-surface differences, not documentation drift".
- The docs still use the `.cursor/` file names, `@cursor` on GitHub, `cursor.com/marketplace` and `cursor.com/agents`.

## 1. Rules

Source: https://docs.grok.com/build/agents-window/rules (all items confirmed unless marked)

- **Four rule kinds:** Project Rules (`.cursor/rules`), User Rules, Team Rules (Team and Enterprise plans), and AGENTS.md.
- **How rules load:** "When applied, rule contents are included at the start of the model context."
- **Project rule file format:**
  - Project rules must be `.mdc` files in `.cursor/rules`.
  - "A plain `.md` file in `.cursor/rules` is ignored by the rules system because it has no frontmatter."
  - Subfolders are allowed, for example `.cursor/rules/frontend/components.mdc`.
- **Frontmatter fields:** `description`, `globs`, `alwaysApply`. The four UI types map onto them like this:

  | UI type | Frontmatter | Behavior |
  |---|---|---|
  | Always Apply | `alwaysApply: true` | Included every time; `globs` and `description` are ignored |
  | Apply to Specific Files | `alwaysApply: false` + `globs` | Auto-attached "when a matching file is in context" |
  | Apply Intelligently | `alwaysApply: false` + `description`, no `globs` | "Agent reads the description and pulls the rule in when relevant" |
  | Apply Manually | `alwaysApply: false`, no `description`, no `globs` | Only when @-mentioned (`@my-rule`) |

- **Globs** are comma-separated, for example `docs/**/*.md, docs/**/*.mdx`.
- **File references inside a rule:** a reference such as `@template.ts` is **not inlined**. The agent reads the file with its tools when it needs it. This is the same in the editor, the TUI and Cloud Agents.
- **Creating rules:** with `/create-rule` in chat, or from Customize → Rules → New.
- **Guidance in the docs:**
  - Keep rules "under 500 lines".
  - Split large rules up and reference files instead of copying them.
  - Don't copy style guides; use a linter instead.
  - "Start simple. Add rules only when you notice Agent making the same mistake repeatedly."
  - "Rules do not impact Tab or other AI features."
- **Team rules:**
  - Created in the dashboard (grok.com/dashboard/rules).
  - Free-form text, with optional glob scoping.
  - Each rule can be "Enabled immediately" or saved as a draft.
  - When "Enforce this rule" is on, users cannot disable the rule.
  - Precedence: **Team → Project → User**. All applicable rules are merged, and earlier sources win when guidance conflicts.
- **Importing rules:** rules can't be imported alone. They must ship inside a plugin with `.cursor-plugin/marketplace.json`.
- **AGENTS.md:**
  - Plain markdown with no metadata. "Supports AGENTS.md in the project root and subdirectories."
  - **Nested AGENTS.md** applies "when working with files in that directory or its children". It is "combined with parent directories, with more specific instructions taking precedence".
- **User rules:**
  - Set in Customize → Rules and stored on the account. They sync across devices and are "used by Agent (Chat)".
  - Separately, "User rule files in `~/.cursor/rules` … stay on the machine and do not sync". Source: https://docs.grok.com/build/agents-window/help/customization/rules.
- **Legacy `.cursorrules`:** "legacy and will be deprecated." The migration steps are: create a rule, paste the content, set it to Always Apply, delete `.cursorrules`. Source: https://docs.grok.com/build/agents-window/help/customization/rules.
- **CLAUDE.md:** read "the same way it reads AGENTS.md". CLAUDE.md files are "always applied to every conversation, regardless of any alwaysApply frontmatter". Same source as above.
- **Terminal UI handles rules differently.** Sources: https://docs.grok.com/build/features/project-rules and the rules page above.
  - It reads `AGENTS.md`, `Agents.md`, `AGENT.md`, `CLAUDE.md`, `Claude.md` and `CLAUDE.local.md` in every directory from the repo root down to the working directory, plus `~/.grok/`.
  - It reads `*.md` in `.grok/rules/`, and plain `*.md` in `.cursor/rules/` and `.claude/rules/`.
  - It does **not read `.mdc` at all**. Frontmatter is stripped. Every loaded rule loads in every session, in full, with "no size cap".
  - `grok inspect` lists the rule files it found, with token counts. `--rules "<text>"` appends text to the system prompt.

## 2. Custom commands and Skills

**Commands**
- "Commands: Reusable prompts you invoke with `/` in Agent chat. Commands are markdown files that define a focused workflow or action." Source: https://docs.grok.com/build/agents-window/customize-cursor. confirmed.
- `~/.cursor/commands/` is read by the editor, the legacy CLI and self-hosted workers. Hosted Cloud Agents do not read it. Same source. confirmed.
- Project-level `.cursor/commands/` (markdown, invoked with `/`, committed to git) appears in the blog post "Best practices for coding with agents" (Lee Robinson, **Jan 9, 2026**). Its examples are `/pr`, `/fix-issue [number]`, `/review` and `/update-deps`. Source: https://cursor.com/blog/agent-best-practices. confirmed by blog; current docs have no dedicated commands page (NOT FOUND).
- In plugins, `commands/` accepts `.md`, `.mdc`, `.markdown` and `.txt` files, optionally with YAML frontmatter. Source: https://docs.grok.com/build/agents-window/reference/plugins. confirmed.
- **Direction of travel:** the built-in `/migrate-to-skills` (added in version 2.4) converts slash commands into skills with `disable-model-invocation: true`. It also converts "Apply Intelligently" rules into skills. Source: https://docs.grok.com/build/agents-window/skills. confirmed. Commands look like they are being folded into skills. That is my inference.

**Agent Skills (SKILL.md), adopted.** Source: https://docs.grok.com/build/agents-window/skills. Everything below is confirmed.
- The page describes Agent Skills as "an open standard" and links to agentskills.io.
- **Where skills are discovered:**
  - Project: `.agents/skills/` and `.cursor/skills/`.
  - User: `~/.agents/skills/` and `~/.cursor/skills/`.
  - For compatibility it also reads `.claude/skills/`, `.codex/skills/`, `~/.claude/skills/` and `~/.codex/skills/`.
- **Nesting:**
  - Category folders inside a skills directory are scanned recursively.
  - A `.cursor/skills/` folder nested anywhere in the repo is also picked up. Its skills are scoped to files under that directory.
- **SKILL.md frontmatter:**
  - Required: `name` (lowercase, hyphens, must match the folder name) and `description`.
  - Optional: `paths` (globs; legacy `globs` still accepted), `disable-model-invocation`, `icon`, `color`, `metadata`.
- **Optional folders:** `scripts/`, `references/`, `assets/`. Resources load progressively.
- **Invocation:**
  - The agent picks a skill automatically based on its description.
  - Typing `/skill-name` attaches it to one message.
  - Option/Alt+Enter turns a skill into a "Custom Mode" that stays in context for the whole session.
- **Built-in skills:** `/automate`, `/autopilot`, `/canvas`, `/create-hook`, `/create-rule`, `/create-skill`, `/create-subagent`, `/cursor-blame`, `/loop`, `/migrate-to-skills`, `/review`, `/review-bugbot`, `/review-security`, `/sdk`, `/shell`, `/split-to-prs`, `/update-cursor-settings`.
- **Cloud sync:** "Sync Skills for Cloud Agents" uploads only `~/.cursor/skills/`. Team admins can switch sync off for everyone.
- **Terminal UI SKILL.md** also accepts `when-to-use`, `allowed-tools` (which "does not grant or restrict tools"), `argument-hint` and `user-invocable`. Source: https://docs.grok.com/build/features/skills-plugins-marketplaces. confirmed.

## 3. Hooks

Source: https://docs.grok.com/build/agents-window/hooks. Everything below is confirmed.

**Files and precedence**
- Config file is `hooks.json` with `"version": 1`. It can live in four places:
  - Project: `.cursor/hooks.json`. Runs from the project root, in trusted workspaces.
  - User: `~/.cursor/hooks.json`.
  - Enterprise (MDM): `/Library/Application Support/Cursor/hooks.json`, `/etc/cursor/hooks.json`, `C:\ProgramData\Cursor\hooks.json`.
  - Team: cloud-distributed from the dashboard (Enterprise only); syncs every 30 minutes.
- Plugin hooks come after all of these and run command hooks only.
- Priority order: Enterprise → Team → Project → User.
- All matching hooks run. When responses conflict, "any `deny` wins over `ask`, and `ask` wins over `allow`".

**Hook events**
- Agent hooks: `sessionStart`, `sessionEnd`, `preToolUse`, `postToolUse`, `postToolUseFailure`, `subagentStart`, `subagentStop`, `beforeShellExecution`, `afterShellExecution`, `beforeMCPExecution`, `afterMCPExecution`, `beforeReadFile`, `afterFileEdit`, `beforeSubmitPrompt`, `preCompact`, `stop`, `afterAgentResponse`, `afterAgentThought`.
- Tab hooks: `beforeTabFileRead`, `afterTabFileEdit`.
- App hook: `workspaceOpen`. It can return extra plugin paths to load.

**Hook types**
- Command hooks: JSON on stdin and stdout.
  - Exit `0` means use the JSON output.
  - Exit `2` means block.
  - Any other exit code fails open.
- Prompt hooks (`"type":"prompt"`): an LLM evaluates the hook and returns `{ok, reason}`.

**Per-hook options**
- `command`, `type`, `timeout`, `matcher` (a regex; can match tool types such as `Shell|Read|Write|Grep|Delete|Task|MCP:<tool>`), `loop_limit` (default 5 for stop and subagentStop hooks) and `failClosed`.
- Permission hooks block when they return invalid JSON.

**Outputs**
- `preToolUse` can return `permission` allow/deny and `updated_input`. "`ask` is accepted by the schema but not enforced for `preToolUse` today".
- `sessionStart` can return `env` and `additional_context`. It is fire-and-forget.
- Common inputs include `conversation_id`, `generation_id`, `model`, `cursor_version`, `workspace_roots`, `user_email` and `transcript_path`.

**Cloud Agents**
- They run command hooks only, from the project's `.cursor/hooks.json` plus team and enterprise hooks.
- They do not run user hooks.
- `sessionStart`, `sessionEnd`, the MCP hooks, the Tab hooks and `workspaceOpen` are not available there.

**Claude Code compatibility**
- It loads hooks from `.claude/settings.local.json`, `.claude/settings.json` and `~/.claude/settings.json`, mapping the event names.
- This needs "Include Third-Party Plugins, Skills, and Other Configs", which is on by default.
- Source: https://docs.grok.com/build/agents-window/reference/third-party-hooks. confirmed.

**Terminal UI**
- It uses different files: many `*.json` under `.grok/hooks/`.
- Event names are PascalCase.
- Project hooks need `/hooks-trust`.
- The default timeout is 5 s.
- Source: hooks page comparison table. confirmed.

## 4. Subagents, background/cloud agents, parallel agents, worktrees

**Subagents.** Source: https://docs.grok.com/build/agents-window/subagents. Everything below is confirmed.
- Each subagent has its own context window. It runs in the foreground (blocking) or the background.
- Built-in subagents: **Explore** (faster model, parallel searches) and **Browser**. The Terminal UI has a different set: `general-purpose`, `explore`, `plan`.
- **Custom subagent locations:**
  - Project: `.cursor/agents/`. Works in the editor, the legacy CLI and Cloud Agents.
  - User: `~/.cursor/agents/`. Works in the editor only.
  - Compatibility folders: `.claude/agents/`, `~/.claude/agents/`, `.grok/agents/`.
  - When names collide, `.cursor/` wins.
- **Frontmatter:** `name`, `description`, `model` (`inherit` or a model ID), `readonly`, `is_background`.
- **How subagents get called:**
  - The agent delegates automatically based on the description. "use proactively" in the description encourages this.
  - You can call one explicitly with `/name`.
  - Several Task calls in one message run in parallel.
  - A subagent can be resumed by its agent ID.
- **Isolated project copies:** if you ask for isolation, each subagent gets its own git worktree and branch, or its own cloud VM. "Changes stay on each subagent's branch until the parent agent merges the results."
- **Cloud subagents:**
  - `/in-cloud` hands the next task to a cloud VM and branch.
  - `/autopilot` takes over a PR.
- **Docs guidance:**
  - Write focused subagents and invest in their descriptions.
  - Start with 2–3 subagents.
  - Don't create "50+ subagents with vague instructions".
  - Use a skill instead for single-purpose tasks.

**Parallel agents.** Source: https://docs.grok.com/build/agents-window/help/ai-features/multi-agent. confirmed.
- `/multitask` runs async subagents in parallel.
- "Build in Parallel" runs independent plan steps at the same time.
- The **Agents Window** manages many agents across repos and environments.

**Worktrees.** Source: https://docs.grok.com/build/agents-window/configuration/worktrees. confirmed.
- UI-native worktrees exist only in the Agents Window. The run menu offers "This Mac / New worktree / Cloud".
- In the IDE, the commands are `/worktree`, `/best-of-n` (the same task on several models, one worktree each) and `/apply-worktree`.
- Setup runs from `.cursor/worktrees.json`, using keys `setup-worktree`, `setup-worktree-unix` and `setup-worktree-windows` (an array of commands or a script path). `$ROOT_WORKTREE_PATH` is available.
- The docs advise against symlinking dependencies into worktrees.
- Worktrees are disabled for multi-root workspaces. Source: https://docs.grok.com/build/agents-window/agent/tools/search.
- Terminal UI: `grok -w/--worktree`, `grok worktree list|show|rm|gc`. Source: https://docs.grok.com/build/cli/reference. confirmed.

**Cloud Agents** (formerly "background agents"). Sources: https://docs.grok.com/build/agents-window/cloud-agent and https://docs.grok.com/build/agents-window/help/ai-features/background-agents. confirmed.
- Each runs on an isolated VM and works on its own branch, then opens a PR.
- They can be started from the desktop app ("Cloud"), the web (cursor.com/agents), iOS, Slack/Linear (`@Build`), GitHub (`@cursor`), Bitbucket (`@build`) and the API.
- Multi-repo environments are supported.
- The environment can come from agent-led setup, a snapshot, or a Dockerfile via `.cursor/environment.json`.
- They read user, team and repo rules (`.cursor/rules/*.mdc`). Source: https://docs.grok.com/build/agents-window/cloud-agent/best-practices.
- They don't use Run Modes and never ask for approval. Source: run-modes page.
- Plan requirement: "Premium and higher, Teams, Enterprise, or a legacy paid plan. Free and Plus don't include them."
- Changelog entries:
  - Dec 7, 2026: multiplayer steering via `@Build`/`@cursor`.
  - Oct 16, 2026: cloud agent canvases; environments up to 300 repos.
  - Source: https://cursor.com/changelog. confirmed.

## 5. MCP

Source: https://docs.grok.com/build/agents-window/mcp. Everything below is confirmed.
- **Config files:**
  - Project: `.cursor/mcp.json`.
  - Global: `~/.cursor/mcp.json`. This is read by the editor and the TUI, **not** by hosted Cloud Agents, which use servers configured on the web.
- **Transports:** `stdio`, SSE and Streamable HTTP.
- **Supported protocol features:** Tools, Prompts, Resources, Roots, Elicitation and the **MCP Apps** extension.
- **Config options:**
  - Interpolation in `command`, `args`, `env`, `url` and `headers`. Variables: `${env:NAME}`, `${userHome}`, `${workspaceFolder}`, `${workspaceFolderBasename}`.
  - `envFile` works for stdio servers only.
  - OAuth can use static client credentials (`CLIENT_ID`, `CLIENT_SECRET`, `scopes`).
  - There is also an Extension API for registering servers programmatically.
- **Approvals:**
  - MCP tools need approval by default and follow Run Modes.
  - The allowlist format in `permissions.json` is `server:tool`, with wildcards.
- **Enterprise controls:**
  - MCP allowlist with command patterns, URL patterns and per-tool allowlists.
  - Per-server network mode for local servers: Allow all / Allowlist / Deny all / No sandbox.
  - Team MCP distribution.
- **Tool-count limit: NOT FOUND.** The current docs give no maximum number of tools. Treat any "40-tool limit" claim as unverified.
- **Terminal UI:** uses `[mcp_servers]` in `config.toml` and `grok mcp add`. It also loads `~/.claude.json`, `.cursor/mcp.json` and `.mcp.json`. Source: https://docs.grok.com/build/features/mcp-servers. confirmed.

## 6. Plugins, marketplace, extensions

**Agent plugins.** Source: https://docs.grok.com/build/agents-window/plugins. confirmed.
- Plugins bundle rules, skills, agents, commands, MCP servers and hooks.
- **Two plugin formats:**
  - "Grok Build Plugins": manifest at `.cursor-plugin/plugin.json`, where only `name` is required. Can contain rules (`.mdc`), agents, commands, hooks and variables.
  - The **Agent Plugins** open standard (agent-plugins.org): root `plugin.json` with a `$schema`, containing skills and MCP only. `${PLUGIN_ROOT}` is not expanded; use `${CURSOR_PLUGIN_ROOT}`.
- **Marketplace:** cursor.com/marketplace. "Every plugin is manually reviewed before it's listed."
- **Team marketplaces:**
  - Imported from GitHub, GitLab, Bitbucket or Azure DevOps. The GitLab, Bitbucket and Azure DevOps import is from changelog 3.9, June 22, 2026 (https://cursor.com/changelog/customize).
  - Each plugin can be set to Required or Available.
  - Members can publish skills to the team.
- **Local testing:** put the plugin in `~/.cursor/plugins/local`.
- **Template repo:** github.com/cursor/plugin-template.
- **Customize page** (changelog 3.9, **June 22, 2026**): one page for plugins, skills, MCPs, subagents, rules, commands and hooks, by user, team or workspace scope. It also has a marketplace leaderboard and plugin "canvases". Sources: https://cursor.com/changelog/customize and https://docs.grok.com/build/agents-window/customize-cursor. confirmed.
- Community directory: cursor.directory, which is "community-run". confirmed.

**VS Code extensions.** Source: https://docs.grok.com/build/agents-window/help/customization/extensions. confirmed. These are separate from agent plugins.
- Extensions come from **Open VSX** through a proxy at `marketplace.cursorapi.com`, which runs malware and supply-chain analysis.
- Admin controls: install cooldown, signature verification, allowlists.
- Some Microsoft-only extensions are missing; first-party "Anysphere" replacements exist for some of them.
- An Extension API exists: https://docs.grok.com/build/agents-window/extension-api. I confirmed it exists but did not read it.

## 7. Permissions, auto-run, sandbox

**Run Modes.** Source: https://docs.grok.com/build/agents-window/agent/security/run-modes. confirmed. Set in Settings → Agents → Approvals & Execution.
- **Auto-review** (recommended default since 3.6, May 29, 2026):
  - Allowlisted calls run immediately.
  - Other shell commands run in the sandbox when possible.
  - Everything else goes to an LLM classifier on the backend. That classifier is "Gemini 3.5 Flash Lite" with Haiku as fallback.
  - The docs say: "Auto-review is not a security boundary."
- **Allowlist:** only allowlisted calls run without approval; sandboxing is optional.
- **Run Everything:** every call runs, with zero prompts. This is the old "YOLO" equivalent. The editor docs don't use the word "YOLO". The Terminal UI has `--always-approve` (alias `--yolo`).
- **Mode history:**
  - "Ask Every Time" was deprecated in 3.5 (May 22, 2026).
  - "Run in Sandbox" was folded into Allowlist.
  - 3.23 (Oct 1, 2026) added Workspace read access, which asks before reading outside the workspace.
- **Other protections:** Browser Protection, File-Deletion Protection, External-File Protection.
- **Cloud Agents** do not use Run Modes.

**`permissions.json`.** Source: https://docs.grok.com/build/agents-window/reference/permissions. confirmed.
- Locations: `~/.cursor/permissions.json` and `<workspace>/.cursor/permissions.json`. Arrays from the two are concatenated. JSONC is allowed, and changes hot-reload.
- Fields:
  - `terminalAllowlist`
  - `mcpAllowlist` (`server:tool`)
  - `autoRun.allow_instructions` and `autoRun.block_instructions`, which are plain-English guidance for the classifier
- Precedence: team admin > permissions.json > IDE settings.
- **Explicit deny list for the editor: NOT FOUND.** Blocking is done through `block_instructions`, hooks (`permission: "deny"`) and admin controls.
- The Terminal UI does have `allow`/`deny` rules in `config.toml`, and "`deny` always wins". Source: https://docs.grok.com/build/features/permissions. confirmed.

**Sandbox**
- Configured in `~/.cursor/sandbox.json` and `<project>/.cursor/sandbox.json`. Project settings win, and team policies layer on top.
- By default, network is blocked. Protected paths include `.git/config`, `.git/hooks`, `.vscode` and `.cursorignore`.
- The legacy `cursor-agent` always reads `~/.cursor/sandbox.json`.
- Sources: the run-modes page and https://docs.grok.com/build/agents-window/reference/sandbox. confirmed.
- Terminal UI profiles are `off` (the default), `workspace`, `devbox`, `read-only` and `strict`, using Landlock on Linux and Seatbelt on macOS. Source: https://docs.grok.com/build/features/sandbox. confirmed.

## 8. Context: @-mentions, indexing, memories, plan mode

- **@-mentions:** files and folders, `@Terminals`, `@Chats`, `@Commit (Diff of Working State)`, `@Branch (Diff with Main)`, `@Browser`. You can also @-mention rules. Sources: https://docs.grok.com/build/agents-window/help/customization/context and https://docs.grok.com/build/agents-window/agent/prompting. confirmed.
- **Context ring:** shows token use split into System prompt / Tools / Rules / Skills / MCP / Subagents / Summarized conversation / Conversation. Older turns are auto-summarized. Source: the prompting page. confirmed.
- **Codebase search and indexing:**
  - Current docs describe "Instant Grep", whose local index "does not upload file paths or code to build a search index, and it does not store embeddings of your codebase for search". Search also uses the Explore subagent. Source: https://docs.grok.com/build/agents-window/agent/tools/search. confirmed.
  - **Semantic/embedding codebase indexing: unclear.** The Jan 2026 blog still says the agent uses "grep and semantic search". The current search page says no embeddings are stored. `.cursorindexingignore` still exists, along with a "Settings > Indexing" section. Source: https://docs.grok.com/build/agents-window/reference/ignore-file.
- **`.cursorignore`:** blocks Agent, Tab and @-mention access. The docs warn that the terminal and MCP tools "cannot block access" to those files. Source: the ignore-file page. confirmed.
- **Memories (Agents Window): NOT FOUND.** No memories feature appears in the current Agents Window docs index.
  - The Terminal UI has `/remember`, `/memory`, `--experimental-memory` and `grok memory clear`. Sources: https://docs.grok.com/build/cli/reference and https://docs.grok.com/build/modes-and-commands. confirmed.
  - The Agent SDK has a "Memory" journal. It appears in the index only.
- **Plan Mode:**
  - Entered with Shift+Tab; it may also be suggested automatically.
  - The agent asks clarifying questions, researches, and writes an editable markdown plan, then you click to build.
  - Plans are saved in the home directory by default. "Save to workspace" saves into the repo; the Jan 2026 blog says this is `.cursor/plans/`.
  - Terminal UI: `/plan` and `/view-plan`, plus an approval screen that auto modes don't skip.
  - Source: https://docs.grok.com/build/agents-window/agent/plan-mode. confirmed.
- **Other modes:** Ask mode, Debug mode and Design mode have their own pages, which I did not read. Source: the llms.txt index. confirmed (that the pages exist).

## 9. CLI

- **The legacy `cursor-agent`** (the "legacy `agent` CLI") is being merged into the **new unified `grok` CLI**:
  - `cursor-agent update --channel grok` switches to the new CLI.
  - `cursor-agent update --channel cursor` reverts.
  - Source: https://docs.grok.com/build/whats-new. confirmed.
- **What the legacy `cursor-agent` reads:**
  - `~/.cursor/skills/`, `~/.agents/skills/`, `~/.cursor/commands/`, `~/.cursor/mcp.json`, `~/.cursor/hooks.json`, local plugins, project `.cursor/agents/` and `~/.cursor/sandbox.json`.
  - It does **not** read `~/.cursor/agents/`.
  - It has `cli-config.json` with `permissions.allow` and `sandbox.readBoundary`.
  - Sources: https://docs.grok.com/build/agents-window/customize-cursor and the run-modes page. confirmed.
  - **How the legacy CLI reads `.cursor/rules` and AGENTS.md: NOT FOUND.** No current page states it.
- **The new `grok` CLI:**
  - Reads AGENTS.md, CLAUDE.md, `.grok/rules/*.md` and plain `.md` in `.cursor/rules` / `.claude/rules`, but no `.mdc` (details in section 1).
  - Flags: `-p` headless, `--rules`, `--system-prompt-override`, `--allow`/`--deny`, `--sandbox`, `--tools`/`--disallowed-tools`, `--max-turns`, `-w`.
  - Accepts Claude Code flag aliases: `--allowedTools`, `--append-system-prompt`, `--dangerously-skip-permissions`.
  - `grok import` imports sessions from Claude Code. `grok agent stdio` runs it as an ACP agent.
  - Source: https://docs.grok.com/build/cli/reference. confirmed.
- **Workflows:** JS modules in `.grok/workflows/<name>.js` run many subagents. "Agent messaging" lets subagents message each other. Source: the what's-new page. confirmed.

## 10. Official best-practice guidance

**"Best practices for coding with agents"** (cursor.com blog, Lee Robinson, **Jan 9, 2026**). Source: https://cursor.com/blog/agent-best-practices. confirmed.
- Planning:
  - "The most impactful change you can make is planning before coding."
  - Revert and re-plan rather than patching with follow-ups.
- Context:
  - Don't over-tag files.
  - Start new chats when switching tasks.
  - Use `@Chats` and `@Branch`.
- Rules: add them after repeated mistakes, reference files, keep them minimal, commit them.
- Commands: `.cursor/commands/`.
- Skills: at the time of the post, they needed the Nightly channel. Current docs show them in GA.
- Hooks: a `stop` hook returning `followup_message` for long-running loops, capped at 5.
- TDD: write tests, confirm they fail, commit them, then implement without changing the tests.
- Parallel work: worktrees per agent, and the same prompt across several models.
- Other: cloud agents for side tasks, "Read diffs carefully", Debug Mode.

**Docs guidance**
- Rules best practices (section 1).
- Subagent best practices and anti-patterns (section 4).
- Cloud Agent best practices:
  - Set up the environment first.
  - Use skills + AGENTS.md.
  - "Think of the agent as a smart, but low-context human developer."
  - "Mold the tools to the agent", for example a small CLI to start services.
  - Source: https://docs.grok.com/build/agents-window/cloud-agent/best-practices. confirmed.
- "Working with agents" course:
  - The harness is instructions + tools + model.
  - Use constrained prompts that reference existing patterns.
  - Start fresh when the agent goes in circles.
  - Source: https://docs.grok.com/build/agents-window/learn/working-with-agents. confirmed.

**Further official posts:** linked from the docs, but I did not read them.
- https://cursor.com/blog/agent-autonomy-auto-review
- https://cursor.com/blog/agent-sandboxing
- https://cursor.com/blog/self-driving-codebases

## Summary of gaps (NOT FOUND or unclear)

- An MCP tool-count limit.
- A memories feature in the editor/Agents Window.
- A deny list in the editor's `permissions.json`.
- A dedicated docs page for `.cursor/commands`.
- How the legacy `cursor-agent` loads `.cursor/rules` and AGENTS.md.
- Whether semantic (embedding) indexing still exists; current docs say only that Instant Grep stores no embeddings.
- The full text of the rename announcement (grok.com/news/cursor-is-now-grok-build) and the SpaceX post. I did not fetch either.
