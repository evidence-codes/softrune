import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
test("Codex adapter explicitly requires trusted-project hook review", async () => {
  const readme = await readFile(new URL("../README.md", import.meta.url), "utf8");
  assert.match(readme, /reviewed and trusted/i);
  assert.match(readme, /does not create protected state/i);
});
