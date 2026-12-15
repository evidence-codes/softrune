const HIGH_RISK = [
  /\bgit\s+push\b/i,
  /\bgit\s+(?:reset\s+--hard|clean\s+-[a-z]*f|branch\s+-D|filter-branch|filter-repo)\b/i,
  /\b(?:npm|pnpm|yarn|cargo)\s+publish\b/i,
  /\b(?:vercel\s+--prod|netlify\s+deploy\s+--prod|fly\s+deploy|kubectl\s+(?:apply|delete)|terraform\s+(?:apply|destroy))\b/i,
  /\b(?:DROP\s+DATABASE|DROP\s+TABLE|TRUNCATE\s+TABLE)\b/i,
  /\b(?:sudo|chmod\s+-R\s+777)\b/i,
  /\b(?:curl|wget)\b[^\n|]*\|\s*(?:sh|bash)\b/i,
  /\b(?:ssh|scp|rsync)\b/i,
  /\b(?:security\s+delete-generic-password|gh\s+secret\s+set)\b/i
];

export function classifyCommand(command) {
  if (typeof command !== "string" || !command.trim()) return "unknown";
  return HIGH_RISK.some(pattern => pattern.test(command)) ? "high" : "ordinary";
}

export function hookDecision(input) {
  const command = input?.tool_input?.command;
  const classification = classifyCommand(command);
  if (classification === "high" || classification === "unknown") {
    return {
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "ask",
        permissionDecisionReason: classification === "high"
          ? "Softrune classified this command as consequential. Review its target and impact before approving."
          : "Softrune could not classify this command. Review it before proceeding."
      }
    };
  }
  return {};
}

export async function readInput(stream = process.stdin) {
  let raw = "";
  for await (const chunk of stream) raw += chunk;
  if (!raw.trim()) return {};
  return JSON.parse(raw);
}
