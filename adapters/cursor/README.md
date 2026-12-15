# Cursor / Agents Window adapter

Status: initial project-level integration, not security-certified. This targets the Agents Window, not the separate Grok Terminal UI.

Copy the portable skill from `.agents/skills/softrune` into your repository and merge the hook entries from `hooks.json` into `.cursor/hooks.json`. Do not overwrite existing hook configuration. Project hook scripts run from the repository root.

The pre-shell hook asks the host to review high-impact and unclassified commands. Cursor hook execution failures are fail-open by default; this is supplementary workflow guidance, not a security boundary. Cloud Agents do not run every local lifecycle hook, so do not infer full parity.

See the [official Agents Window hooks documentation](https://docs.grok.com/build/agents-window/hooks).
