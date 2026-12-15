# Google Antigravity adapter

Status: portable skill and initial workspace hook package; not security-certified.

Antigravity 2.x discovers the portable Agent Skill at `.agents/skills/softrune/SKILL.md`. The `.agents/hooks.json` sample registers a PreToolUse guard for command execution. Review the hooks before enabling them.

Important limitation: user/workspace hook execution failures are fail-open. A failed hook cannot be treated as an enforced gate. Keep host Request Review controls enabled for consequential actions.

See [Antigravity Hooks](https://antigravity.google/docs/hooks/).
