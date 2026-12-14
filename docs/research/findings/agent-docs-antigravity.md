> **Research note.** Compiled on 2026-12-14 by a research subagent working from public sources only. Facts are marked confirmed, unverified or not found. Pages were often read through a fetch-and-summarise tool, so check exact wording against the source before quoting. Synthesis and decisions are in the documents one level up.

# Google Antigravity: documented capabilities (research as of 2026-12-14)

## Method and caveats

- Sources: antigravity.google/docs (the official docs site), the official changelog, the Google Developers Blog launch post, the Google Cloud blog, a Google Codelab, and the google-gemini/gemini-cli README. Third-party sources were used only for items the official docs do not cover, and are labelled as such.
- Pages were read with an automated fetch-and-summarise tool, so the wording below is close paraphrase or short quotation, not a verbatim copy. Check exact strings against the page before quoting them in a spec.
- Most docs pages **show no publication or last-updated date**. Dates in this file come from the changelog (`https://antigravity.google/docs/changelog/`) unless a page dates itself.
- **The product changed a lot after launch.** Antigravity launched on Nov 20, 2025 as a VS Code-style "agent-first IDE" with an Editor view and an Agent Manager. Antigravity 2.0 shipped on May 19, 2026 (App changelog 2.0.1) and turned it into several surfaces sharing one agent harness: a desktop App (the default surface), Web (Remote Agents), the `agy` CLI, the Antigravity IDE, IDE extensions for other editors, and a Python SDK. Many 2025-era conventions (`.agent/`, workflows, `~/.gemini/antigravity/...`) are now **legacy or deprecated**. A product design document should target the current `.agents/` and `~/.gemini/config/` layout.
- Labels used: **OFFICIAL** = stated in Google-owned docs or blogs. **THIRD-PARTY** = press, community or forum only. **NOT FOUND** = no official statement located.

Main URLs (cited by the short name in brackets):
- [overview] https://antigravity.google/docs/overview/
- [changelog] https://antigravity.google/docs/changelog/ (App v2.0.1 May 19, 2026 to v2.40.0 Dec 11, 2026; CLI v1.1.6 Jul 24, 2026 to v1.5.30 Dec 12, 2026)
- [launch] https://developers.googleblog.com/build-with-google-antigravity-our-new-agentic-development-platform/ (dated NOV. 20, 2025)
- [gcloud] https://cloud.google.com/blog/topics/developers-practitioners/choosing-your-surface-antigravity-20-antigravity-cli-antigravity-ide-or-antigravity-sdk (June 10, 2026)

---

## 1. Rules, AGENTS.md, GEMINI.md

Source: https://antigravity.google/docs/rules/ (undated). **OFFICIAL** unless noted.

- **Workspace rules.** Antigravity checks the workspace folder and each parent folder up to the repository root for:
  - `<dir>/AGENTS.md` or `<dir>/GEMINI.md`
  - `<dir>/.agents/AGENTS.md` or `<dir>/.agents/GEMINI.md`
  - `<dir>/.agents/rules/*.md`, plus the **legacy** `<dir>/.agent/rules/*.md`
  - Rules are **not** loaded from subfolders below the workspace folder.
- **Global rules.**
  - Always on, no frontmatter needed: `~/.gemini/AGENTS.md`, `~/.gemini/GEMINI.md`, `~/.gemini/config/AGENTS.md`, `~/.gemini/config/GEMINI.md`.
  - Frontmatter required: `~/.gemini/config/rules/*.md`.
- **Manifests.** `.agents/rules.json` (one project), `~/.gemini/config/rules.json` (all projects), and `personal_customization_dir` in a repo's `.gemini/config.json`.
- **Activation.** The `trigger` frontmatter key takes one of four values:
  - `always_on`
  - `model_decision`: only the path and `description` are injected; `description` is required.
  - `glob`: set with `globs` or `glob`, comma-separated, for example `"*.ts, *.tsx"`.
  - `manual`: loads only when you @-mention the rule. The CLI does not support rule mentions.
  - Invalid or missing frontmatter makes the rule be **silently discarded**. camelCase values such as `alwaysOn` are not recognised.
- **Limits.**
  - 24,000 bytes per file, measured after includes are expanded. Larger files are truncated.
  - Global and `always_on` rules share a 20,000-token budget. When it is exceeded, the largest files are demoted to pointers (`- <path>: <description>`).
- **Includes.**
  - `@[label](path)` inlines the target file. Relative paths resolve from the rule file; `~/` is expanded.
  - `@filename` does not inline; it rewrites to a canonical workspace path.
  - Changelog: App 2.11.0 (Aug 26, 2026) added "@path references in rule files". CLI 1.2.7 (Sep 19, 2026) gave rules a dedicated token budget. CLI 1.1.15 (Aug 19, 2026) added plugin rules via rules.json. [changelog]
- **AGENTS.md** is natively supported at workspace and global level. **OFFICIAL**
- **CLAUDE.md is not read natively.**
  - The Claude Code migration guide converts `~/.claude/CLAUDE.md` into `rules/claude.md` with `trigger: always_on`, stripping lines that only apply to Claude Code. https://antigravity.google/docs/migration/claude-code/ **OFFICIAL**
  - No doc says CLAUDE.md is auto-discovered, and https://antigravity.google/docs/customization-discovery/ does not list `.claude/`. **NOT FOUND**
- **The 2025-era layout** (`~/.gemini/GEMINI.md` global, `.agent/rules` workspace) is still honoured. `.agent/`, `_agents/` and `_agent/` are recognised as legacy folder names, and the docs say to use `.agents/` for new projects. https://antigravity.google/docs/customization-discovery/ **OFFICIAL**
- **A 12,000-character rule cap** appears in third-party guides. The current official limit is 24 KB per file, so the 12k figure is likely 2025-era. **THIRD-PARTY / superseded**

## 2. Workflows (saved prompts, slash commands)

- **Workflows are deprecated.** **OFFICIAL**
  - The docs say: "Workflows are deprecated, and a new workflows system is on the way." Existing workflows "keep working for now". https://antigravity.google/docs/migration/workflows-to-skills/ and https://antigravity.google/docs/ide/workflows/
- **Legacy paths** (https://antigravity.google/docs/migration/workflows-to-skills/):
  - Workspace: `.agents/workflows/<name>.md`
  - Global: `~/.gemini/config/global_workflows/<name>.md`
  - The migrator also scans `~/.gemini/config/workflows/`.
  - The 2025 `.agent/workflows` folder falls under the legacy `.agent/` folder name (customization-discovery). **OFFICIAL**
- **IDE workflow format** (https://antigravity.google/docs/ide/workflows/). **OFFICIAL**
  - Markdown with a title, a description and steps; at most 12,000 characters per file.
  - Invoked as `/workflow-name`.
  - A workflow can call other workflows, for example `/workflow-1` calling `/workflow-2` and `/workflow-3`. No nesting limit is stated.
  - The agent can generate a workflow from the conversation history.
  - Workflows are created in the Customizations panel with "+ Global" or "+ Workspace".
- **Migration.**
  - `/migrate-workflows` (App 2.12.0+ only) converts each workflow to `SKILL.md` and renames the original to `.bak`.
  - If a skill and a workflow share a name, the skill wins. **OFFICIAL**
- **Replacement: "Dynamic Workflows".** **OFFICIAL**
  - The agent writes and runs a Python script that coordinates several agents (`/run-workflow`).
  - Changelog: App 2.32.0 (Nov 13, 2026); CLI 1.5.9 (Nov 14, 2026) added the `run_workflow` tool. https://antigravity.google/docs/dynamic-workflows/ (linked, not read in full)
- **Slash commands now come from skills.** Every skill is invocable as `/<skill-name>` unless `disable-slash-command: true` is set (see section 3). **OFFICIAL**

## 3. Skills (Agent Skills / SKILL.md)

Source: https://antigravity.google/docs/skills/ (undated). **OFFICIAL**

- **Standard.** Antigravity "adopted the open Agent Skills standard" in **May 2026** (workflows-to-skills page).
- **Format.**
  - Each skill is a folder with a required `SKILL.md`: YAML frontmatter, then Markdown.
  - Optional subfolders: `references/`, `scripts/`, `examples/`, `resources/`.
- **Frontmatter.**
  - `name` (optional; defaults to the folder name; lowercase-hyphen)
  - `description` (required)
  - `disable-slash-command` (default `false`)
  - Recommended bounds: name up to 64 characters, description up to 1,024 characters, body under 500 lines.
- **Locations.**

  | Path | Scope | Surfaces |
  |---|---|---|
  | `<workspace-root>/.agents/skills/<skill>/` | workspace | App, CLI, IDE; also each parent folder up to the repo root |
  | `~/.gemini/config/skills/<skill>/` | global; takes precedence over `~/.agents/skills/` | App, CLI, IDE |
  | `~/.agents/skills/<skill>/` | global, the "cross-tool Agent Skills location" | App, CLI |
  | `~/.gemini/config/plugins/<plugin>/skills/` | plugin | CLI |
  | `~/.gemini/antigravity-cli/skills/` and `~/.gemini/skills/` | CLI only; the App does not read these | CLI |
  | `~/.gemini/antigravity/skills/` | **legacy** global path, still supported | IDE |

  - `.agent/skills` is still supported for backward compatibility.
- **Discovery.**
  - One level deep under `skills/`.
  - Versioned layouts `<pkg>/<semver>/SKILL.md` are supported; a `stable` channel is preferred, otherwise the highest SemVer.
  - Extra directories can be registered in `.agents/skills.json` or `~/.gemini/config/skills.json`.
  - CLI: `/skills reload` (CLI 1.2.4, Sep 16, 2026).
- **Budgets.**
  - At most 800 lines or 45 KiB per file read.
  - Preloaded body at most 24,000 bytes; longer bodies are truncated from the bottom.
  - A 20,000-token aggregate budget is shared by user skills, custom subagents, workflows and MCP tools. The largest items are evicted first and keep only their names. Built-in skills do not count.
  - Rules have a separate 20,000-token budget.
- **Remote Agents.** Skills committed under `.agents/skills` in attached GitHub repos, and personal skills uploaded under Customizations > Skills, load in Remote Agents. Skills installed only locally do not.
- **Built-in skill.** The "Antigravity Guide" skill (App 2.2.1, Jun 25, 2026). [changelog]
- **Precedence for same-named skills or agents** (https://antigravity.google/docs/customization-discovery/), highest first:
  1. In-repo personal dir
  2. Workspace `.agents/`
  3. `~/.gemini/config/`
  4. `~/.agents/skills/`
  5. Built-ins
  - In the CLI, `~/.gemini/antigravity-cli/skills/` and `~/.gemini/skills/` outrank all of these.
  - Plugin skills are namespaced `<plugin>:<skill>`. **OFFICIAL**
- **The Codelab** "Authoring Google Antigravity Skills" (undated) gives `~/.gemini/config/skills/` and `<project-root>/.agents/skills/`. It also says `npx skills` installs to `~/.agents/skills`, which the App reads and the CLI does not. https://codelabs.developers.google.com/getting-started-with-antigravity-skills **OFFICIAL (Google Codelab)**
- **`.claude/skills` is not auto-read.** Claude skills are copied by migration (claude-code migration page). Third-party claims that Claude Code skills "just work" refer to format compatibility, not directory discovery. **NOT FOUND (official) / THIRD-PARTY claim**

## 4. Agent Manager, parallel agents, workspaces, worktrees

- **Launch (Nov 20, 2025).** "Editor View" plus a "Manager Surface", "a dedicated interface where you can spawn, orchestrate, and observe multiple agents" across multiple workspaces. [launch] **OFFICIAL**
- **Now.** The docs say the product "Evolved from the Agent Manager into a standalone desktop command center (Antigravity App)." [overview] **OFFICIAL**
  - The IDE agent page still mentions deleting conversations "in the Agent Manager". https://antigravity.google/docs/agent/
  - In the CLI, `/agents` "open[s] the Agent Manager" for subagents. https://antigravity.google/docs/subagents/
- **Projects** (https://antigravity.google/docs/projects/). **OFFICIAL**
  - A project is "a configuration of folders defining the environment and the scope of your agent". It can span several repos, such as frontend plus backend.
  - Each project has its own agent settings and inherits global permissions; new projects start with the "Inherit Global" preset.
- **Worktrees.** **OFFICIAL**
  - Starting a conversation offers **Local mode** (works in the active checkout) or **New worktree mode** ("Creates a new Git worktree for the conversation"), which avoids conflicts with parallel subagents.
  - In a mixed project, worktrees are created only for Git checkouts; non-Git folders are used as-is.
  - The Knowledge Work layout (v2.30.0+) has no worktree selector.
  - The overview's comparison table lists "Workspace & Git worktree isolation".
- **Parallelism.** **OFFICIAL**
  - App sidebar: "start parallel threads".
  - A parent agent "can invoke multiple subagents concurrently".
  - `invoke_subagent` takes a workspace option: `inherit`, `branch` (creates an isolated Git worktree) or `share`. Nesting is capped at 10 levels. https://antigravity.google/docs/subagents/
  - Commands `/swarm` (App 2.31.0, Nov 9, 2026) and `/teamwork` exist. https://antigravity.google/docs/swarm/ and /docs/teamwork/ (listed, not read)
- **Custom subagents** (https://antigravity.google/docs/subagents/). **OFFICIAL**
  - Locations: `.agents/agents/<name>.md` or `<name>/agent.md`; `~/.gemini/config/agents/...`; `plugins/<p>/agents/`.
  - Frontmatter: `name`, `description`, `tools`, `model` (`inherit`/`flash`/`pro`), `commandExecutionPolicy` (`off`/`auto`/`eager`/`sandbox`, default `sandbox`), `mcpServers`, `skills`, `plugins`, `rules`, `agents`, `hooks`, `mainAgent`, `subagent`, `excludeDefaultComponents`.
  - Subagents do not inherit the parent's conversation history. Transcripts are kept as JSONL.
- **Remote Agents.** These run in a Google-managed cloud with attached GitHub repos or Drive files, and are available only on AI Pro/Ultra personal accounts. Default remote preset: "Always proceed (Turbo)". https://antigravity.google/docs/remote-agents/ **OFFICIAL**
- **Other features in the docs index, not read:** Remote Control, SSH (App 2.33.0), Automations, and `/fork` conversations (App 2.39.0). **OFFICIAL**

## 5. Artifacts and review

- **Launch.** Artifacts were described as "task lists, implementation plans, screenshots, and browser recordings", plus walkthroughs. Feedback on an Artifact works "similar to commenting on a doc" and is incorporated without stopping execution. [launch] **OFFICIAL (2025)**
- **Current artifact types.** Implementation plans, code diffs, architecture diagrams, images, browser recordings, PDF/audio/video, and interactive HTML widgets (`/generative_ui`). https://antigravity.google/docs/artifacts/ **OFFICIAL**
  - A "task list" artifact is **not** described in current docs.
  - The IDE organises work into "task groups" in planning mode (overview, subtasks, edited-files pills, pending-approval section). https://antigravity.google/docs/tools/ **OFFICIAL**
  - `task.md` file naming is **NOT FOUND** officially.
- **Implementation plan.** The agent requests review "before making the changes". You highlight passages to comment; comments attach as a chip (for example "2 Comments"). You then click **Proceed** or send feedback, and the agent revises or implements. Plan review is requested regardless of artifact review policy. https://antigravity.google/docs/implementation-plan/ **OFFICIAL**
- **Walkthrough.** `walkthrough.md` is written after a task is verified: summary, changes, testing and validation. It is updated in place on follow-ups. Images and recordings are copied into "the conversation's artifact directory". https://antigravity.google/docs/walkthrough/ **OFFICIAL**
- **Screenshots.** A screenshot becomes an artifact only when saved. You comment by drag-selecting a region, then "Add Comment". Comments are pending until the next message or until **Review** is clicked. https://antigravity.google/docs/screenshots/ **OFFICIAL**
- **Browser recordings.**
  - IDE (v2.6.0+): `recording.webm` in the browser subagent's artifacts; recording "isn't guaranteed". https://antigravity.google/docs/ide/browser-recordings/
  - CLI 1.5.9+ and the App with Chrome: MP4. https://antigravity.google/docs/browser/
  - Commenting on recordings is **NOT FOUND**. **OFFICIAL**
- **Artifact review policy.** "Request review" (shown as "Always Ask") or "Always proceed". The `/plan` command always stops for approval. Plan Review Policy was added in App 2.17.0 (Sep 22, 2026). https://antigravity.google/docs/artifact-review/ **OFFICIAL**
- **Review surfaces.**
  - App: side panel, Export as PDF, Comment / Add to Chat on HTML.
  - CLI: `/artifacts` keyboard review panel.
  - https://antigravity.google/docs/artifacts/ **OFFICIAL**
- **On-disk location.** A general path such as `~/.gemini/antigravity/brain/<id>/` is **NOT FOUND** in official docs; it appears only in third-party posts. **THIRD-PARTY**
  - Hooks do receive `artifactDirectoryPath` and `transcriptPath` (hooks page). **OFFICIAL**

## 6. MCP

Source: https://antigravity.google/docs/mcp/. **OFFICIAL**

- **Config files.**
  - Global: `~/.gemini/config/mcp_config.json`
  - Workspace: `<workspace>/.agents/mcp_config.json`
  - Plugin: `<plugin-root>/mcp_config.json`
  - OAuth tokens: `~/.gemini/antigravity/mcp_oauth_tokens.json`
  - Schema cache: `~/.gemini/antigravity/mcp/<server>/` (App/IDE), `~/.gemini/antigravity-cli/mcp/<server>/` (CLI)
- **Format.**
  - A root `mcpServers` map.
  - Transport: `command` (stdio) or `serverUrl` (`url` also accepted) for Streamable HTTP.
  - **Legacy HTTP+SSE, `httpUrl` and `sseUrl` are not supported.**
  - Optional fields: `args`, `env`, `cwd`, `headers`, `authProviderType` (`google_credentials`), `oauth`, `disabled`, `enabledTools`, `disabledTools`, `tools` (`eager`, `background`), `timeoutSeconds`.
  - Default timeouts: 180 s per call, 300 s to connect.
- **OAuth.** OAuth 2.0 + PKCE. Client credentials resolve as manual clientId, then CIMD, then Dynamic Client Registration.
- **MCP Store.**
  - IDE: built-in "MCP Store" under the "…" menu in the agent side panel.
  - App: Customizations > Installed > MCP Servers.
  - CLI: `/mcp` and `agy mcp add|remove|list|enable|disable` (CLI 1.1.16, Aug 20, 2026).
  - Enterprise MCP Store allowlists arrived in App 2.39.0 (Dec 8, 2026). [changelog]
- **MCP Apps** (interactive UI from MCP servers): App 2.34.0 (Nov 20, 2026). https://antigravity.google/docs/mcp-apps/ (not read) **OFFICIAL**

## 7. Permissions, autonomy, sandbox

- **App presets** (https://antigravity.google/docs/permissions/). **OFFICIAL**
  - **Request Review** (default): sandbox on when available. Commands run in the sandbox and ask outside it; with no sandbox, every command needs approval. Files: workspace and temp. MCP and web actions ask.
  - **Auto**: sandbox on, and commands outside it are checked automatically. Files: workspace, temp and safe version-controlled repos. Available on macOS/Linux from v2.23.0 and Windows from v2.26.0. **Not available for business or enterprise accounts.**
  - **Turbo**: sandbox off, everything allowed.
  - Set under Settings > General > Global Permissions, per project under Settings > Projects, or per conversation from the message-box picker.
  - The new permissions system arrived in App 2.14.0 (Sep 15, 2026), with presets consolidated in 2.39.0.
- **Rules.**
  - Precedence: Deny > Ask > Allow. User rules sit on top of the preset.
  - Syntax: `action(target)`, with actions `read_file`, `write_file`, `read_url`, `execute_url`, `download_url`, `command`, `mcp`. `*` is a wildcard and `regex:` patterns work for commands.
  - CLI: `~/.gemini/antigravity-cli/settings.json` → `permissions.allow`, `permissions.deny`, `permissions.ask`, for example `"command(regex:npm run (build|lint|test))"`.
- **Terminal policy.**
  - Older or enterprise App setting "Terminal Command Auto Execution": `Require Review` / `Proceed in Sandbox` / `Always Proceed`.
  - CLI `toolPermission`: `request-review` (default) / `proceed-in-sandbox` / `strict` / `always-proceed` (`--dangerously-skip-permissions`).
  - CLI `agentMode`: `default` / `auto` / `accept-edits` / `plan`. https://antigravity.google/docs/agent-settings/ **OFFICIAL**
  - The 2025 names "Off / Auto / Turbo" for terminal execution and allow/deny command lists appear in third-party guides. **THIRD-PARTY / superseded**
- **Browser URL allowlist** (https://antigravity.google/docs/ide/allowlist-denylist/). **OFFICIAL**
  - Applies to the browser subagent only, through two lists: Execute URLs (`execute_url`) and Download files (`download_url`).
  - Set under App: Settings > Browser > Browser Subagent > Browser Actuation Rules. IDE: Antigravity: Open Settings > Browser.
  - A rule covers its domain and subdomains, not paths. Deny beats Allow even under Turbo. Loopback addresses match per port. Sensitive Google subdomains need explicit rules.
  - An unknown site prompts "Allow executing actions on this URL?"
  - Org-enforced lists are read-only.
- **Terminal sandbox** (https://antigravity.google/docs/sandbox/). **OFFICIAL**
  - Linux: namespaces. macOS: `sandbox-exec` Seatbelt. Windows: AppContainer, requires Win 11 24H2 with the Aug 2026 update or later (App 2.15.1).
  - Blocks `~/.ssh`, `.env` and `~/.git-credentials` by default.
  - No network by default; `read_url`-allowed domains are added to its outbound allowlist.
  - CLI `enableTerminalSandbox` (default false) or `--sandbox`.
  - Enterprise: "Enable Sandbox Mode (Preview)".
- **"Secure mode".** No current docs page by that name was found. The closest equivalents are the Request Review preset and the sandbox. 2025-era third-party material describes a "Secure Mode" toggle. **NOT FOUND (current official)**
- **Hooks** can return `permissionOverrides`, and org-required PreToolUse hooks fail closed (section 9). **OFFICIAL**
- CLI 1.5.7 (Nov 12, 2026) enforces admin permission policies. [changelog] **OFFICIAL**

## 8. Browser subagent

Source: https://antigravity.google/docs/browser/. **OFFICIAL**

- **When it runs.** The main agent starts a `browser` subagent automatically for rendering, clicks, responsive checks, screenshots, and console or network inspection. It can also be invoked with `/browser`. It has its own context window.
- **Built-in browser** (App v2.30.0+, personal accounts only).
  - Isolated persistent cookie profile per Antigravity account.
  - Structured actions only, with "no arbitrary in-page JavaScript evaluation".
  - Not available for enterprise accounts or SSH workspaces.
  - Introduced in App 2.28.0 (Oct 27, 2026).
- **Chrome-based** (CLI, enterprise App, IDE local).
  - Drives local Chrome v144+ through **Chrome DevTools MCP** launched with `npx`, so Node.js is required.
  - Requires remote debugging enabled at `chrome://inspect/#remote-debugging` and uses the running Chrome profile.
  - The "Browser Javascript Execution Policy" governs `evaluate_script`: Request Review (default) / Always Proceed / Disabled.
- **Model.** Runs on "a Gemini Flash model by default".
- **Chrome extension.** The 2025-era requirement for an Antigravity Chrome extension is **not mentioned** in current docs. A "Chrome profile" page exists (https://antigravity.google/docs/ide/separate-chrome-profile/, not read). **THIRD-PARTY (2025 extension claim)**

## 9. Hooks, plugins, extensions

- **Lifecycle hooks** (https://antigravity.google/docs/hooks/). **OFFICIAL**
  - Config: `.agents/hooks.json`, `~/.gemini/config/hooks.json`, or a plugin's `hooks.json`. Hooks in the CLI's `settings.json` are not loaded.
  - Events: `SessionStart`, `PreToolUse`, `PostToolUse`, `PreInvocation`, `PostInvocation`, `Stop`. Matchers apply only to Pre/PostToolUse.
  - I/O: JSON on stdin and stdout, camelCase fields: `conversationId`, `workspacePaths`, `transcriptPath`, `artifactDirectoryPath`, `modelName`, `lastUserInput`, `toolCall{id,name,args}`, and others.
  - PreToolUse `decision`: `allow`, `auto_approve`, `deny`, `ask`, `force_ask` or `deny_unless_prior_grant`; `overwrite` edits the tool arguments.
  - PostToolUse `overwriteResult` (CLI 1.5.21, Dec 1, 2026).
  - Stop `decision: "continue"`.
  - Default timeout 30 s. User hooks fail open; org-required PreToolUse hooks fail closed.
- **Plugins** (https://antigravity.google/docs/plugins/). **OFFICIAL**
  - A plugin bundles skills, MCP servers, agents/subagents, rules and hooks.
  - Manifest: `plugin.json` or `.antigravity-plugin/plugin.json`.
  - Install: `.agents/plugins/` (workspace) or `~/.gemini/config/plugins/` (global).
  - Follows the "Agent Plugins 1.0.0 and 1.1.0 specification (agent-plugins.org)"; 1.1.0 adds portable `hooks.json` including `UserPromptSubmit` (App 2.39.0).
  - Import: `agy plugin import gemini` (from `~/.gemini/extensions/`) and `agy plugin import claude` (from `~/.claude/plugins/`).
- **Marketplace** (https://antigravity.google/docs/marketplace/). **OFFICIAL**
  - Curated Google and partner plugins; the partner marketplace is `antigravity-plugins-partners` (Datadog, Figma, Linear, Notion, Stripe, Vercel, and others).
  - `agy plugin install <name>@<marketplace>`, a GitHub URL, or a local path.
  - Added in App 2.18.1 (Sep 28, 2026). Adding custom marketplaces is **NOT FOUND**.
- **Other.** "UI Extensions" (App 2.22.0) and "Sidecars" (https://antigravity.google/docs/sidecars/) are listed but were not read. **OFFICIAL (existence only)**
- **VS Code fork / Open VSX.**
  - No official page located states that the Antigravity IDE is a VS Code fork or uses Open VSX. **NOT FOUND (official)**
  - Widely reported as a VS Code fork that uses the Open VSX registry by default, with Open VSX 429 rate-limit complaints after 2.0 (forum discuss.ai.google.dev, opensourceforu.com, hashnode). **THIRD-PARTY**
  - Separately, Google ships official **extensions for other editors**: VS Code (Marketplace), Visual Studio, Eclipse, JetBrains, Android Studio, Zed, Xcode, and ACP (`agy acp`, CLI 1.5.0, Nov 4, 2026). https://antigravity.google/docs/ide/extensions/ **OFFICIAL**

## 10. Knowledge base and memory

- **Launch (2025).** "Learning" was a core feature: agents save "useful context and code snippets to a knowledge base to improve future tasks." [launch] **OFFICIAL (2025)**
- **Agent overview.** Lists "knowledge" as a core component. https://antigravity.google/docs/agent/ **OFFICIAL**
  - No knowledge-items page exists: `/docs/knowledge/` returns **404**. **NOT FOUND**
- **Current mechanism: `/learn`.** **OFFICIAL**
  - The docs state "Agents don't remember conversations."
  - `/learn` reviews the session and proposes a `learning_proposal.md` artifact; "the agent never edits configuration files immediately".
  - It saves to rules or skills (`AGENTS.md`/`GEMINI.md`, `.agents/rules/`, `~/.gemini/config/rules/`, `.agents/skills/`, `~/.gemini/config/skills/`). "There's no separate memory store." https://antigravity.google/docs/commands/learn/
- **Changelog items** (Documents section, App 2.13.0, Sep 9, 2026; "Knowledge Work interface", App 2.30.0, Nov 9, 2026; unlimited history, App 2.35.0) concern the UI and history, not agent memory. [changelog] **OFFICIAL**
- **`~/.gemini/antigravity/knowledge` or brain directories** are **THIRD-PARTY / unverified**.

## 11. Models

- **Launch (Nov 2025).** Gemini 3 Pro, "full support for Anthropic's Claude Sonnet 4.5 and OpenAI's GPT-OSS". Runs on macOS, Windows and Linux. Public preview, free for individuals. [launch] **OFFICIAL (historical)**
- **Current** (https://antigravity.google/docs/models/, undated). **OFFICIAL**

  | Model | Availability |
  |---|---|
  | Gemini 4 Neon | Default for new conversations; Pro†, Ultra, Enterprise |
  | Gemini 4 Carbon | Pro†, Ultra, Enterprise |
  | Gemini 4 Hydrogen | All tiers; default for Free, AI Plus and Pro trials |
  | Orchestrator | Planner/executor pair; Pro†, Ultra, Enterprise‡ |
  | Gemini 4 Argon | Enterprise only |
  | Gemini 3.8 / 3.7 / 3.6 Flash | Enterprise only |
  | Gemini 3.1 Pro | Enterprise only |
  | Claude Sonnet 5.5 (thinking) | Pro (non-trial), Ultra, Enterprise |
  | Claude Opus 5.5 (thinking) | Pro (non-trial), Ultra, Enterprise |

  - † Paid Google AI Pro plans, or on trial with eligible premium devices.
  - ‡ Gemini Enterprise runs only Gemini 4 Carbon (High) as planner with Gemini 4 Hydrogen (High) as executor.
  - Orchestrator planner: Neon (default), Carbon or Opus 5.5. Executor: Hydrogen (default), Neon or Sonnet 5.5.
  - The page refers generically to third-party "Claude and OpenAI models", but **no OpenAI model is listed by name** in the current table.
  - Nano Banana 2 is used for image generation.
  - The browser subagent runs on Gemini Flash by default.
- **Changelog and other surfaces.**
  - Personal Gemini API keys and mid-turn model switching: App 2.39.0 and 2.35.2. [changelog]
  - The SDK has a "Local models" page. https://antigravity.google/docs/sdk/local-models/ (not read) **OFFICIAL (existence)**

## 12. Relation to Gemini CLI conventions

- **Shared home directory.** Antigravity uses `~/.gemini/` as its configuration root: `~/.gemini/GEMINI.md`, `~/.gemini/config/...`, `~/.gemini/antigravity/...`, `~/.gemini/antigravity-cli/...`. **OFFICIAL** (rules, skills, MCP pages)
- **Gemini CLI migration** (https://antigravity.google/docs/cli/gcli-migration/, undated). **OFFICIAL**
  - The docs say: "Antigravity CLI preserves backward compatibility with the core developer-experience constructs popularized by Gemini CLI."
  - Workspace and global `GEMINI.md` are still read, and `AGENTS.md` is also read.
  - MCP moves from `~/.gemini/settings.json` to `mcp_config.json`. Remote servers must use `serverUrl`, not `url`/`httpUrl`.
  - Extensions are imported as plugins (`agy plugin import gemini`), and their commands are converted to skills.
  - Workspace skills move from `.gemini/skills/` to `.agents/skills/`; global `~/.gemini/skills/` is still read by the CLI.
- **Gemini CLI status.** The gemini-cli README says "Free individual access and Google AI Pro / Ultra (Google One) moved to Antigravity CLI on June 18, 2026". The `gemini` CLI is now "maintained for enterprise Gemini Code Assist workflows on Google Cloud". https://github.com/google-gemini/gemini-cli **OFFICIAL**
  - Press calls it "retired". **THIRD-PARTY wording**
- **Antigravity CLI.** Binary `agy`, "Built in Go" [gcloud]. **OFFICIAL**
  - Settings in `~/.gemini/antigravity-cli/settings.json`.
  - The CLI repo is reported at github.com/google-antigravity/antigravity-cli, seen via an issues link in search. **unverified**

---

## Design implications (interpretation, not a source)

- To target Antigravity today, read and write the `.agents/` tree:
  - `rules/`, `skills/`, `agents/`, `plugins/`
  - `hooks.json`, `mcp_config.json`
  - the `*.json` manifests
- Also read and write `AGENTS.md`/`GEMINI.md` and `~/.gemini/config/`.
- Treat `.agent/`, `.agent/workflows`, `global_workflows` and `~/.gemini/antigravity/skills` as legacy inputs to read.
- Rules, skills and plugins line up closely with the Agent Skills, AGENTS.md and Agent Plugins open formats.
- CLAUDE.md and `.claude/` are converted on migration, not discovered.
