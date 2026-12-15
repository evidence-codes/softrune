import { hookDecision, readInput } from "./guard.mjs";

try {
  const input = await readInput();
  const decision = hookDecision(input);
  if (Object.keys(decision).length) process.stdout.write(JSON.stringify(decision));
} catch {
  // Fail closed for malformed hook input: request host review rather than guessing.
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "ask",
      permissionDecisionReason: "Softrune could not inspect this command. Review it in Claude Code before proceeding."
    }
  }));
}
