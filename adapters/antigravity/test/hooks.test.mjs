import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
test("Antigravity workspace hook uses a named hook group and PreToolUse", async () => {
  const manifest = JSON.parse(await readFile(new URL("../../../.agents/hooks.json", import.meta.url), "utf8"));
  assert.ok(manifest["softrune-command-review"].PreToolUse.length);
  assert.equal(manifest["softrune-command-review"].PreToolUse[0].matcher, "run_command");
});
test("Antigravity adapter discloses fail-open hook execution", async () => {
  const readme = await readFile(new URL("../README.md", import.meta.url), "utf8");
  assert.match(readme, /fail-open/i);
});
