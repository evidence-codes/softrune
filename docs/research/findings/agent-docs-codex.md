> **Research note.** Compiled on 2026-12-14 by a research subagent working from public sources only. Facts are marked confirmed, unverified or not found. Pages were often read through a fetch-and-summarise tool, so check exact wording against the source before quoting. Synthesis and decisions are in the documents one level up.

# OpenAI Codex: officially documented capabilities (researched 2026-12-14)

## Method and source notes
- All `developers.openai.com/codex/*` URLs tried now return **308 Permanent Redirect** to `learn.chatgpt.com/...` (e.g. `/codex/guides/agents-md` -> `https://learn.chatgpt.com/docs/agent-configuration/agents-md`). I treat learn.chatgpt.com as the official OpenAI doc host because OpenAI's own domain redirects there. Pages are reachable under both `/docs/...` and `/codex/...` paths.
- **No doc page showed a publication or last-updated date.** The dates below come from the changelog, the only dated source.
- The docs now present Codex as part of ChatGPT: the ChatGPT desktop app, Codex CLI, IDE extension, and cloud tasks. Model names in the docs are `gpt-6.2-sol`, `gpt-6.3-astra` and `gpt-6-luna`. The changelog says GPT-6.3 Astra became the CLI default in 0.177.3 (2026-12-11).
- "confirmed" means the statement appears on the cited official page as fetched today. "unverified" means it came from secondary sources or could not be found on an official page. Page text was read through a summarising fetch tool, so verify exact wording before quoting it in a spec.
- Latest CLI version seen: **0.177.4 (2026-12-12)** — https://learn.chatgpt.com/codex/changelog (confirmed).

---

## 1. AGENTS.md

Source: https://learn.chatgpt.com/docs/agent-configuration/agents-md (no date)
- **Global scope (confirmed):** Codex reads from `CODEX_HOME`, which defaults to `~/.codex`. It uses `AGENTS.override.md` if present, otherwise `AGENTS.md`. Only the first non-empty file at this level is used.
- **Project scope (confirmed):** Codex walks from the project root (usually the Git root) down to the cwd. If there is no project root, it checks only the cwd. In each directory it looks for `AGENTS.override.md`, then `AGENTS.md`, then the names in `project_doc_fallback_filenames`, and takes **at most one file per directory**.
- **Merge (confirmed):** Files are concatenated from the root down, joined by blank lines. Files nearer the cwd appear later, so their guidance takes precedence. Nested `AGENTS.override.md` files replace broader rules.
- **Size limit (confirmed):** `project_doc_max_bytes` defaults to **32 KiB**. Empty files are skipped, and Codex stops adding files once the combined size reaches the limit. The documented example raises it to `65536`.
- **Fallback names (confirmed):** `project_doc_fallback_filenames`, e.g. `["TEAM_GUIDE.md", ".agents.md"]`. Names not on the list are ignored.
- **Build timing (confirmed):** The instruction chain is built once per run, or once per TUI session.
- **Review rules (confirmed):** Code-review rules go in a `## Code Review Rules` section of the AGENTS.md nearest the code they govern.
- **Inspection (confirmed):** Use `codex status`, `codex --cd <subdir>` and the `session-*.jsonl` logs to see what loaded. `/init` scaffolds an AGENTS.md (https://learn.chatgpt.com/codex/reference/slash-commands).
- **Worktrees (confirmed):** An ignored `AGENTS.override.md` is copied into new managed worktrees automatically (https://learn.chatgpt.com/codex/environments/git-worktrees).
- **Not found:** an official statement that cloud tasks read AGENTS.md. The cloud-environments page doesn't mention it, though it does say repo skills are available in cloud tasks.

**Open standard (agents.md)** — https://agents.md/ (no date; figures given "at time of writing")
- It describes itself as an open Markdown format, a "README for agents", with no required fields (confirmed).
- **Stewardship (confirmed):** the Agentic AI Foundation under the Linux Foundation. The copyright line reads "AGENTS.md a Series of LF Projects, LLC". It emerged from work by OpenAI Codex, Amp, Google Jules, Cursor and Factory.
- **Precedence (confirmed):** The closest AGENTS.md to the edited file wins, and explicit user chat prompts override everything. Nested files are recommended for monorepos. The site says the main OpenAI repo had 88 AGENTS.md files.
- **Adoption (confirmed as a site claim):** "60k+" open-source projects. Listed tools include Codex, Jules, Factory, Aider, goose, opencode, Zed, Warp, VS Code, Devin, UiPath, Junie, Amp, Cursor, RooCode, Gemini CLI, Kilo Code, Phoenix, Semgrep, GitHub Copilot coding agent, Ona, Windsurf and Augment Code.
- **Migration (confirmed):** Rename the file and symlink the old name: `mv AGENT.md AGENTS.md && ln -s AGENTS.md AGENT.md`.

## 2. Skills, custom prompts, slash commands

**Skills** — https://learn.chatgpt.com/docs/build-skills (no date)
- **Format (confirmed):** A skill is a directory with a required `SKILL.md` whose frontmatter has `name` and `description`. Optional parts are `scripts/`, `references/`, `assets/` and `agents/openai.yaml`. Skills build on the open agent skills standard (agentskills.io). Loading uses progressive disclosure: the model sees the skill list, then reads the full SKILL.md once it selects one.
- **Codex locations (confirmed):**
  - REPO: `$CWD/.agents/skills`, `$CWD/../.agents/skills`, `$REPO_ROOT/.agents/skills` (scanned from the cwd up to the repo root)
  - USER: `$HOME/.agents/skills`
  - ADMIN: `/etc/codex/skills`
  - SYSTEM: bundled, including `skill-creator` and `skill-installer`
  - Symlinked skill folders are supported. Skills with the same name are not merged, so both can appear.
  - Note: one secondary search summary claimed repo skills live in `.codex/skills/`. The current official page says `.agents/skills`, so treat the `.codex/skills` claim as outdated or unverified.
- **Invocation (confirmed):** In the CLI or IDE, run `/skills` or type `$` for explicit use; in ChatGPT, type `@`. Implicit invocation is on by default. Set `policy.allow_implicit_invocation: false` in `agents/openai.yaml` to turn it off; explicit `$skill` still works. Enabled skills appear in the slash list (https://learn.chatgpt.com/codex/reference/slash-commands).
- **`agents/openai.yaml` (confirmed):**
  - `interface`: `display_name`, `short_description`, `icon_small`, `icon_large`, `brand_color`, `default_prompt`
  - `policy.allow_implicit_invocation`
  - `dependencies.tools`: MCP server dependencies with `type`, `value`, `transport` and `url`
  - `features.skill_mcp_dependency_install` is on by default (config reference)
- **Context budget (confirmed):** The skill list may use up to 2% of the context window, or 8,000 characters if the window size is unknown. `skills.max_context_tokens` caps at 10000. When the list is too long, descriptions are shortened first, then skills are dropped with a warning.
- **Descriptions in the list (confirmed on the skills page, not found in the changelog):** In CLI 0.176.0 and later, the default list shows only names and locations. `[features] omit_skill_descriptions = false` restores descriptions.
- **Enable or disable (confirmed):**
  - `[[skills.config]]` entries take `path` or `name` (exactly one selector) plus `enabled = false`. When several entries match, the last one wins.
  - `[skills.bundled] enabled = false` in a trusted project config disables the bundled skills.
  - `skills.include_instructions` defaults to true (https://learn.chatgpt.com/docs/config-file/config-reference).
- **Install (confirmed):** `$skill-installer linear`, or install from other repos. Codex detects changes automatically; restart if a change doesn't appear.
- **Cloud (confirmed):** Repo skills are available in cloud tasks; personal local skills are not synced (https://learn.chatgpt.com/codex/environments/cloud-environments).
- **Changelog (confirmed):** 0.175.0 (2026-12-09) added "account skills" to the skill list (https://learn.chatgpt.com/codex/changelog).

**Custom prompts** — https://learn.chatgpt.com/docs/custom-prompts.md
- **Status (confirmed):** **DEPRECATED.** The page says: "Custom prompts are deprecated. Use skills for reusable instructions that Codex can invoke explicitly or implicitly."
- **Format (confirmed):**
  - Top-level `.md` files in `~/.codex/prompts`, invoked as `/prompts:<name>`
  - Positional arguments `$1`–`$9` and `$ARGUMENTS`; named arguments like `$FILE` passed as `KEY=value`; `$$` for a literal `$`
  - Frontmatter fields `description` and `argument-hint`
  - Local only, not shared through the repo
- **Removal version (unverified):** Third-party posts claim removal in 0.117.0 or 0.118.0 (e.g. https://codex.danielvaughan.com/2026/04/10/migrating-custom-prompts-to-skills/). The official page gives no removal version, and the slash-commands page still says "Custom prompts appear as `/prompts:<name>` commands."

**Built-in slash commands** — https://learn.chatgpt.com/codex/reference/slash-commands (confirmed; this page is the desktop-app-oriented list)
- `/approve /archive /chat /cloud /cloud-environment /compact /fast /feedback /fork /goal /ide-context /init /local /mcp /memories /model /new /persistent /pet /pin /plan /project /reasoning /rename /review /side /status /usage /worktree`
- CLI-specific commands mentioned elsewhere (confirmed): `/skills`, `/hooks`, `/subagents`, `/plugins`, `/permissions`, `/theme`, `/resume`, `/mention`.
- **Not found:** a mechanism for user-defined slash commands other than skills and the deprecated custom prompts.

## 3. config.toml

Sources: https://learn.chatgpt.com/docs/config-file/config-reference and https://learn.chatgpt.com/docs/config-file/config-advanced (no dates)
- **Location (confirmed):** `~/.codex/config.toml`, or `$CODEX_HOME`.
- **Project config (confirmed):** Every `.codex/config.toml` from the project root to the cwd is loaded, **only if the project is trusted**, and the closest file wins.
  - Project files ignore `openai_base_url`, `chatgpt_base_url`, `model_provider`, `model_providers`, `notify`, `profile`, `profiles`, `otel` and others, with a startup warning.
  - Trust is set with `projects.<path>.trust_level = "trusted" | "untrusted"`.
- **Layering (confirmed):** user → profile → project → CLI. `/etc/codex` is not named on the config-advanced page as a config location, though `/etc/codex/skills` and `/etc/codex/hooks.json` are documented, and admin policy lives in `requirements.toml`.
- **Model keys (confirmed):**
  - `model`, e.g. `gpt-6.2-sol`
  - `model_provider` (default `openai`) and `model_providers`
  - `model_reasoning_effort`, with levels `ultra`, `max`, `xhigh`, `high`, `medium` and `low` (https://learn.chatgpt.com/codex/agent-configuration/subagents)
- **approval_policy (confirmed):**
  - Values are `on-request`, `never`, or `{ granular = {...} }`. `untrusted` is unsupported and `on-failure` is deprecated.
  - CLI: `-a/--ask-for-approval on-request|never`.
  - `--approve-for-me`/`--not-so-yolo` uses automatic approval review with `on-request` and `workspace-write` (https://learn.chatgpt.com/codex/developer-commands).
- **sandbox_mode (confirmed):** `read-only`, `workspace-write` or `danger-full-access`. CLI: `-s/--sandbox`. `--dangerously-bypass-approvals-and-sandbox`/`--yolo` is documented as "Only use inside an externally hardened environment."
  - `permissions.<name>.*` sets up named permission profiles.
  - `shell_environment_policy.*` covers `inherit all|core|none`, `filters`, `set` and `ignore_default_excludes`.
- **Profiles (confirmed, changed recently):**
  - Separate files at `$CODEX_HOME/<name>.config.toml`, selected with `--profile <name>`, using top-level keys.
  - Since **0.134.0**, `[profiles.<name>]` tables in config.toml and the top-level `profile = "..."` selector are no longer supported.
- **`-c/--config` (confirmed):** Deprecated in **0.175.0 (2026-12-09)** and "restricted to legacy configuration keys" (changelog). The config-advanced page still describes `-c` overrides, so the docs are inconsistent.
- **Other keys (confirmed):**
  - `history.persistence = save-all|none` and `history.max_bytes`
  - `otel.*`
  - `tui.notifications`, `tui.notification_condition` and `tui.notification_method` (`auto|osc9|bel`)
  - `tui.theme`, with custom `.tmTheme` files in `$CODEX_HOME/themes`
  - `compact_prompt`
  - `features.*`, e.g. `multi_agent`, `memories` (off by default), `shell_tool`, `unified_exec`, `network_proxy` (experimental) and `hooks`
  - `codex features list|enable|disable` writes feature flags to config.toml.
- **MCP server keys:** see section 7.
- **Rules / execpolicy (confirmed, EXPERIMENTAL)** — https://learn.chatgpt.com/codex/agent-configuration/rules
  - Starlark `.rules` files using `prefix_rule(pattern, decision=allow|prompt|forbidden, justification, match, not_match)`, in `rules/` under each config layer, e.g. `~/.codex/rules/default.rules`
  - Project rules load only when trusted. The most restrictive matching rule wins.
  - Test with `codex execpolicy check --pretty --rules <file> -- <cmd>`.

## 4. Hooks and notify

**Hooks** — https://learn.chatgpt.com/codex/hooks (no date; confirmed). This is a full lifecycle-hook system modelled closely on Claude Code's.
- **Locations:**
  - `/etc/codex/hooks.json` (system)
  - `$CODEX_HOME/hooks.json` (user)
  - `.codex/hooks.json` (project, trusted only)
  - inline `[hooks]` in config.toml
  - plugin `hooks/hooks.json` or a `hooks` entry in the plugin manifest
  - managed `[hooks]` in `requirements.toml`
- **Events:**
  - turn: `PreToolUse`, `PermissionRequest`, `PostToolUse`, `PreCompact`, `PostCompact`, `UserPromptSubmit`, `SubagentStop`, `Stop`
  - model request: `PreModelRequest`, `PostModelRequest`
  - other: `Interrupt`, `SessionStart`, `SubagentStart`, `SessionEnd`
- **Handlers:** `command` (JSON on stdin) and `mcp_tool` (`server`, `tool`, `input`). `prompt` and `agent` handlers are parsed but skipped.
- **I/O:**
  - Input fields: `session_id`, `transcript_path`, `cwd`, `hook_event_name`, `model`, plus event-specific fields.
  - Output: `continue`, `stopReason`, `systemMessage`, and `hookSpecificOutput` with `permissionDecision`, `updatedInput`, `additionalContext` or `decision`.
  - Exit code 2 plus stderr blocks `PreToolUse` and `UserPromptSubmit`.
  - On `Stop`, `decision: "block"` makes Codex continue, using the reason as the next prompt.
- **Matcher:** A regex. Aliases: `apply_patch` also matches `Edit`/`Write`, and `spawn_agent` also matches `Agent`. `SessionStart` sources are `startup|resume|clear|compact|fork`.
- **Timing:** `timeout` defaults to 600s (1s for `SessionEnd`/`Interrupt`, max 3s). `async: true` runs a hook in the background, max 8 per session. `additionalContextLimit` defaults to 2500 tokens.
- **Enablement:** On by default. Disable with `[features] hooks = false`; `codex_hooks` is a deprecated alias.
- **Trust:**
  - Non-managed hooks must be reviewed with `/hooks` and are trusted by content hash; changed hooks are skipped until re-trusted.
  - `--dangerously-bypass-hook-trust` skips the trust check for one run.
  - A plugin update that changes a hook script requires re-review.
  - Admins can set `allow_managed_hooks_only = true` in `requirements.toml` (https://github.com/openai/codex/blob/main/docs/config.md).
- **Limits:** Plugin hooks are not supported in cloud tasks (https://learn.chatgpt.com/codex/plugins). The hooks page does not state a maturity level.

**notify (legacy-style external notifier)** — https://learn.chatgpt.com/docs/config-file/config-advanced (confirmed)
- `notify = ["python3", "/path/to/notify.py"]` runs the program with one JSON argument. The only event is `agent-turn-complete`.
- Payload fields: `type`, `thread-id`, `turn-id`, `cwd`, `input-messages`, `last-assistant-message`.
- User config only; project files cannot set it.

## 5. Subagents, parallel work, cloud, worktrees

**Subagents** — https://learn.chatgpt.com/codex/agent-configuration/subagents (confirmed)
- **Availability:** On by default (`features.multi_agent`, `agents.enabled = true`). Shown in the CLI (`/subagents`), the IDE (above the composer) and the desktop app.
- **Triggering:** Codex delegates when asked, or when AGENTS.md or skill instructions say to. Proactive delegation happens only at the "Ultra" intelligence level.
- **Built-in agents:** `default`, `worker` and `explorer`. A custom agent with the same name overrides the built-in.
- **Custom agents:**
  - One TOML file per agent in `~/.codex/agents/` or `.codex/agents/`.
  - Required fields: `name`, `description`, `developer_instructions`.
  - Optional: `model`, `model_reasoning_effort`, `model_reasoning_summary`, `model_verbosity`, and capability reductions via `features.*` and `skills.*`.
- **What a custom agent cannot change:** `sandbox_mode`, `approval_policy`, `model_provider` and `mcp_servers`. Subagents inherit the parent's sandbox and approvals.
- **Limits and defaults:**
  - `agents.max_concurrent_threads_per_session` (legacy alias `max_threads`)
  - `agents.default_subagent_model` and `agents.default_subagent_reasoning_effort`
  - `agents.<name>.description` and `agents.<name>.config_file`
  - The page does not document a nesting-depth limit.
- **Non-interactive runs:** An action that needs new approval fails, and the error goes back to the parent.
- **Changelog:** 0.174.0 added an opt-in for async messages to subagents; 0.175.0 added the host subagent roster to the context; 0.177.0 enforces session ownership in V1 multi-agent tools.

**Worktrees** — https://learn.chatgpt.com/codex/environments/git-worktrees (confirmed, desktop-app focused)
- Managed worktrees live in `$CODEX_HOME/worktrees` and start in detached HEAD. Uncommitted changes on the source branch are applied.
- Handoff moves work between Local and Worktree. `.worktreeinclude` (gitignore syntax) copies ignored files such as `.env`.
- The 15 most recent worktrees are kept, and a snapshot is saved before deletion.
- Scheduled tasks run on background worktrees.
- `/worktree` and `/fork` work with worktrees. `codex resume` doesn't accept `--worktree`. The page does not document a separate CLI worktree workflow.

**Cloud** — https://learn.chatgpt.com/codex/environments/cloud-environments (confirmed)
- **VM per task:**
  - Plus/Edu Plus: 2 vCPU, 8 GiB RAM, 8 GiB disk
  - Pro/Business/Enterprise/Edu/Edu Pro: 4 vCPU, 16 GiB RAM, 32 GiB disk
  - State is recoverable for 7 days.
- **Environments:** Reusable environments with an "Install script" and "Start skill" that Codex can write, and a publish step.
- **Internet:** All public access, or a package-manager preset plus an allowed-domain list.
- **Secrets:** Network secrets are placeholders that a proxy substitutes on HTTPS. Plain environment variables are passed through directly.
- **Legacy experience:** The legacy Cloud experience (Code Review, Linear and GitHub integrations) "is planned for deprecation."
- **CLI:** **`codex cloud` and `codex apply` were removed in CLI 0.175.0 (2026-12-09).** The changelog says to "Use `codex exec --cloud`" instead.
- **Delegation:** Plan locally, then send long work to a cloud chat "can run in parallel" (https://learn.chatgpt.com/codex/prompting). The slash commands `/cloud` and `/cloud-environment` exist.
- **Not found:** best-of-N or multiple-attempt docs, and an @codex PR-comment flow on the cloud page. The best-practices page does mention automatic PR reviews or reviews triggered by @Codex through the GitHub integration.

## 6. Plugins: extension, distribution, updates

Sources: https://developers.openai.com/plugins/build/plugins (fetched directly, no redirect), https://learn.chatgpt.com/codex/plugins and https://learn.chatgpt.com/codex/build-plugins (all confirmed, no dates)
- **What a plugin bundles:** skills, MCP servers (optionally with custom UI), apps or connectors, browser extensions, and hooks. One plugin format is shared by ChatGPT and Codex.
- **Manifest:**
  - Portable form: root `plugin.json` with `$schema` set to the "Agent Plugins schema". Fields: `name` (kebab-case, also the namespace), `version`, `description`, `author`, `homepage`, `repository`, `license`, `keywords`.
  - Compatibility fallback: `.codex-plugin/plugin.json`, used only when root `extensions.com.openai` is absent. The two are not merged.
  - Under `extensions.com.openai`: `interface` (displayName, brandColor, logo, …), `apps` (`.app.json`), `hooks` (default `hooks/hooks.json`), `onboardingSkill` and `auth.type`.
- **Layout:**
  - Portable: `skills/`, root `mcp.json` (`mcpServers`, each with a `type`), `hooks/hooks.json`, `assets/`.
  - Compatibility: `.mcp.json`, `.app.json`, `scripts/`.
  - Paths must start with `./` and stay inside the plugin root.
- **Marketplaces:**
  - Files: `$REPO_ROOT/.agents/plugins/marketplace.json`, `~/.agents/plugins/marketplace.json`, or the legacy-compatible **`$REPO_ROOT/.claude-plugin/marketplace.json`**.
  - Top-level fields: `name` and `interface.displayName`.
  - `plugins[]` entries have `name`, `category` and `source`. `source` is `local` (with `path`), `url`, `git-subdir` (with `url`, `path`, and `ref` or `sha`), or `npm` (with `package`, `version` and `registry`).
  - `policy.installation` is `AVAILABLE`, `INSTALLED_BY_DEFAULT` or `NOT_AVAILABLE`; `policy.authentication` is also available.
- **CLI:**
  - `codex plugin marketplace add <owner/repo | git URL | local root> [--ref] [--sparse]`
  - `codex plugin marketplace list|upgrade [name]|remove`
  - `/plugins` in the TUI browses and installs plugins. Start a new session after installing.
- **Config:**
  - `marketplaces.<name>.source_type = git|local`, plus `source`, `ref` and `sparse_paths`
  - `plugins._default.enabled` and `plugins."name@marketplace".enabled`
  - `plugins.<p>.mcp_servers.<s>.*`
- **Versioning and cache:**
  - Installed plugins are cached at `~/.codex/plugins/cache/$MARKETPLACE/$PLUGIN/$VERSION/`, with `local` as the version for local plugins.
  - Updates come through `marketplace upgrade`.
  - Since 0.174.0 (2026-12-04), remote installs and updates verify the digest and signature of signed archives.
  - Since 0.175.0, plugins can declare hooks in `plugin.json`, using the hook approval flow.
  - Editing a ChatGPT workspace plugin makes the change live immediately for everyone with access.
- **Distribution:**
  - Repo or personal marketplaces.
  - Admin GitHub marketplace import and sync.
  - Workspace publishing, which can be disabled with `features.plugin_sharing = false` in `requirements.toml`.
  - A public submission portal feeds a "universal directory" shared by ChatGPT and Codex. **Plugins with lifecycle hooks aren't eligible for the public directory**, and public MCP submissions must declare `auth.type` as `none`, `oauth` or `mixed`.
- **Scaffolding:** `$plugin-creator`.
- **Maturity:** The app-server `plugin/*` RPC methods are "under development" (https://learn.chatgpt.com/codex/app-server). The plugin docs give no overall maturity label.
- **Not found:** a semver requirement or a documented auto-update cadence.

## 7. MCP

https://learn.chatgpt.com/codex/extend/mcp (confirmed)
- **Client transports:** STDIO and Streamable HTTP. Auth: bearer token, OAuth (CIMD or DCR), or ChatGPT session auth for first-party servers. Codex reads the server's `instructions`.
- **CLI:**
  - `codex mcp add <name> [--env K=V] -- <cmd>`, `codex mcp list`, `codex mcp login <name> [--no-browser]`
  - OAuth flags: `--oauth-client-id`, `--oauth-client-secret`, `--oauth-client-registration cimd|dcr`, `--scopes`
  - `/mcp` in the TUI shows status.
- **Config:** `[mcp_servers.<name>]` in user config, or in project config if the project is trusted.
  - STDIO keys: `command`, `args`, `env`, `env_vars`, `cwd`
  - HTTP keys: `url`, `auth`, `bearer_token_env_var`, `http_headers`, `env_http_headers`, `http_headers_helper`
  - Shared keys: `enabled`, `required`, `startup_timeout_sec` (10), `tool_timeout_sec` (60), `startup_readiness` (`connection|catalog`), `enabled_tools`, `disabled_tools`, `default_tools_approval_mode` (`auto|prompt|writes|approve`), `tools.<t>.approval_mode`, `tools.<t>.output_token_limit`, `scopes`, `environment_id`, `supports_parallel_tool_calls`
  - Top-level keys: `mcp_optional_startup_grace_ms`, `mcp_oauth_callback_port`, `mcp_oauth_callback_url`, `features.mcp_lazy_stdio_startup`
- **Codex as an MCP server: REMOVED (confirmed).** "The `codex mcp-server` command and `codex-mcp-server` binary have been removed. Existing integrations should use the app server" (https://learn.chatgpt.com/codex/codex-sdk).
- **App Server** (https://learn.chatgpt.com/codex/app-server, confirmed):
  - Protocol: JSON-RPC 2.0 without the `jsonrpc` field. Transports: stdio (default), `unix://`, and WebSocket (experimental and unsupported).
  - Primitives are Thread, Turn and Item. Methods: `thread/start|resume|fork|archive`, `turn/start|steer|interrupt`, `model/list`, `command/exec`, `fs/*`, `mcpServer/*`.
  - Schema generation: `codex app-server generate-ts` and `codex app-server generate-json-schema`.
  - It powers the VS Code extension. The CLI overview lists `codex app-server` as "experimental".

## 8. Non-interactive mode and SDK

**`codex exec`** — https://learn.chatgpt.com/codex/non-interactive-mode (confirmed)
- **I/O:** The alias is `codex e`. Progress goes to stderr and the final message to stdout. Piped stdin becomes extra context; `codex exec -` reads the whole prompt from stdin.
- **Flags:**
  - `--json` (JSONL events: `thread.started`, `turn.started|completed|failed`, `item.*`, `error`)
  - `-o/--output-last-message`, `--output-schema <file>`, `--ephemeral`
  - `--sandbox`, `--skip-git-repo-check`
  - `--trust`, `--ignore-user-config`, `--ignore-rules`
  - `--cloud` (per the changelog)
- **Defaults:** The default sandbox is **read-only**. `--full-auto` is no longer supported; use `--sandbox workspace-write` or `--approve-for-me`. A required MCP server that fails to start makes `exec` exit with an error.
- **Resume:** `codex exec resume --last` or `codex exec resume <ID>`.
- **Auth:** `CODEX_API_KEY` set inline for a run. Don't use job-level keys in workflows that run repository code. `~/.codex/auth.json` should be treated like a password.
- **CI:** The GitHub Action `openai/codex-action` is recommended.
- **Other commands (confirmed, https://learn.chatgpt.com/codex/developer-commands):**
  - `codex review --base|--commit|--uncommitted`
  - `codex resume`, `codex fork`, `codex queue`, `codex archive`, `codex delete`
  - `codex doctor`, `codex update`, `codex sandbox`, `codex agents`, `codex remote-control` (experimental)

**SDK** — https://learn.chatgpt.com/codex/codex-sdk (confirmed)
- **TypeScript:** `@openai/codex-sdk` (Node 18+). API: `Codex`, `startThread()`, `thread.run()`, `resumeThread()`. Options: `model`, `modelReasoningEffort`, `sandboxMode`, `config`, `configOverrides`.
- **Python:** `openai-codex` (Python 3.10+, stable). It bundles a pinned CLI and drives the app server over JSON-RPC. API: `Codex`/`AsyncCodex`, `thread_start`, `thread_resume`, `thread_fork`, `run`, `turn`, `read`.
- **When to use which:** The SDK is recommended for automation and CI; the App Server is for custom rich clients.

## 9. OpenAI best practices

**Best practices** — https://learn.chatgpt.com/guides/best-practices.md (redirected from developers.openai.com/codex/learn/best-practices.md; confirmed, no date)
- **Prompts:** Include goal, context, constraints and "done when". Plan first with `/plan` or Shift+Tab, or have Codex interview you. Use `PLANS.md` or an execution-plan template for long work.
- **AGENTS.md:**
  - It is "an open-format README for agents". Include repo layout, build/test/lint commands, conventions, PR expectations, do-not rules, and how to verify "done".
  - Scaffold it with `/init`, then edit it to match the team's real workflow.
  - Quote: "A short, accurate AGENTS.md is more useful than a long file full of vague rules". Move planning, review and architecture material into separate files linked from it, e.g. reference a `code_review.md`.
  - Add rules only after repeated mistakes. When Codex repeats one, ask it for a retrospective and update the file.
- **Config:** Personal settings go in `~/.codex/config.toml`, repo settings in `.codex/config.toml`, and one-offs in CLI flags. Start with the default permissions.
- **Verification:** Have Codex write or update tests, run them along with lint and type checks, and review the diff. `/review` and GitHub @Codex reviews are available.
- **MCP:** Start with one or two tools that remove a manual loop you repeat often.
- **Skills:** Keep each skill to one job. "if you keep reusing the same prompt or correcting the same workflow, it should probably become a skill." Personal skills go in `$HOME/.agents/skills`, shared ones in the repo's `.agents/skills`.
- **Automations:** Scheduled tasks in the desktop app — "skills define the method and scheduled tasks define the schedule". Only schedule workflows that already work reliably by hand.
- **Sessions:** "Keep one chat per coherent unit of work". Send bounded work such as exploration, tests and triage to subagents.
- **Common mistakes listed:**
  - durable rules kept in prompts instead of AGENTS.md or skills
  - no build or test instructions
  - skipping planning
  - granting broad permissions too early
  - parallel tasks running on the same files without worktrees
  - scheduling tasks before they work by hand
  - watching Codex step by step instead of working in parallel
  - one chat for a whole project

**Prompting** — https://learn.chatgpt.com/codex/prompting (confirmed)
- Name the behaviour you want, point to the code or reproduction steps, keep the constraints, and say how to verify.
- In the CLI, mention file paths with `@` or `/mention`.
- Have Codex re-run the reproduction after a fix, and run lint plus "the smallest relevant test suite".
- Commit or stash before delegating to the cloud.

**Working with agents** — https://learn.chatgpt.com/codex/working-with-agents (confirmed, generic)
- Start small, with a brief covering task, context, actions and output.
- "Fluent writing or a confident summary is not enough to establish that a task succeeded".
- Instructions state intent; permissions control access.

**Feature maturity** — https://learn.chatgpt.com/codex/feature-maturity
- Defines the levels Under development, Experimental, Beta, Stable and Deprecated, but assigns **no label** to hooks, subagents, skills, plugins, the SDK or the cloud (confirmed: not found).
- Explicit labels found elsewhere:
  - Rules: experimental
  - App-server WebSocket: experimental
  - `codex app-server`: experimental
  - App-server `plugin/*` methods: under development
  - Custom prompts: deprecated
  - Python SDK: stable

## Summary: confirmed vs not found
- **Confirmed:**
  - AGENTS.md discovery with the override/fallback chain and a 32 KiB limit
  - Skills (`.agents/skills`, `$`/`/skills`, `openai.yaml`)
  - Custom prompts (deprecated)
  - Profiles as separate files
  - approval_policy, sandbox_mode and MCP config
  - Hooks (16 events, trust by hash) and `notify`
  - Subagents (custom TOML agents) and managed worktrees
  - Cloud environments
  - Plugins (plugin.json, marketplaces, cache path, signed archives, `.claude-plugin/marketplace.json` compatibility)
  - MCP client and the removal of the MCP server mode
  - `codex exec`, the TS and Python SDKs, the App Server
  - The best-practices guide
- **Not found or unclear:**
  - Page dates
  - Maturity labels for most features
  - The version in which custom prompts were removed
  - A subagent depth limit
  - Best-of-N in cloud
  - Cloud AGENTS.md behaviour
  - Plugin semver or auto-update rules
  - `/etc/codex/config.toml` as a system config path
