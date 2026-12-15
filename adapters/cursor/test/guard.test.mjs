import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
test("Cursor hook manifest targets the Agents Window v1 schema", async () => {
  const manifest = JSON.parse(await readFile(new URL("../../../adapters/cursor/hooks.json", import.meta.url), "utf8"));
  assert.equal(manifest.version, 1);
  assert.ok(manifest.hooks.beforeShellExecution.length);
  assert.match(manifest.hooks.beforeShellExecution[0].command, /softrune-guard/);
});
test("Cursor adapter documents fail-open limitation", async () => {
  const readme = await readFile(new URL("../README.md", import.meta.url), "utf8");
  assert.match(readme, /fail-open/i);
  assert.match(readme, /not a security boundary/i);
});
