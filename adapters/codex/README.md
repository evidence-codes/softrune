# OpenAI Codex adapter

Status: portable skill and project instructions; native hooks are not enabled by default.

Codex discovers the portable Agent Skill at `.agents/skills/softrune/SKILL.md`. The repository's `AGENTS.md` points the agent to it. Codex supports project hooks in trusted projects, but hook definitions must be reviewed and trusted in the host. Softrune does not install or silently trust project hooks.

Recommended posture: `sandbox_mode = "workspace-write"`, approval policy `on-request`; never use full-access bypass as a Softrune requirement.

This adapter does not create protected state or authenticated evidence. See [Codex Hooks](https://learn.chatgpt.com/docs/hooks).
