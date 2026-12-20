import assert from "node:assert/strict";
import { cpSync, mkdtempSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { extractLinks, scanTarget } from "../src/scan.mjs";
import { applyFixes } from "../src/fix.mjs";
import { runCycle } from "../src/crew.mjs";

function freshTarget() {
  mkdirSync(new URL("../.test-tmp", import.meta.url).pathname, { recursive: true });
  const dir = mkdtempSync(join(new URL("../.test-tmp", import.meta.url).pathname, "nightcrew-"));
  cpSync(new URL("../sample", import.meta.url).pathname, dir, { recursive: true });
  return dir;
}

test("link extraction stays linear on malformed markdown", () => {
  const malformed = `${"[".repeat(10000)}not a link`;
  assert.deepEqual(extractLinks(malformed), []);
  assert.deepEqual(
    extractLinks("[one](docs/one.md) [bad](has space) [two](https://example.com)"),
    ["docs/one.md", "https://example.com"],
  );
});

test("scout finds drift in the sample", () => {
  const scan = scanTarget(freshTarget());
  assert.equal(scan.brokenLinks.length, 1);
  assert.equal(scan.brokenLinks[0].fixableTo, "docs/usage.md");
  assert.equal(scan.todos.length, 2);
  assert.deepEqual(scan.undocumentedScripts, ["start", "test"]);
});

test("fixer repairs drift and is idempotent", () => {
  const dir = freshTarget();
  const applied = applyFixes(dir, scanTarget(dir));
  assert.ok(applied.length >= 3);
  const after = scanTarget(dir);
  assert.equal(after.brokenLinks.length, 0);
  assert.equal(after.undocumentedScripts.length, 0);
  assert.deepEqual(applyFixes(dir, scanTarget(dir)), []);
});

test("omega workflow runs end to end without a paid key", async () => {
  const dir = freshTarget();
  const runs = join(dir, "runs-out");
  const result = await runCycle({ target: dir, runsDir: runs, env: {} });
  assert.equal(result.status, "succeeded");
  assert.ok(existsSync(join(runs, "checkpoint.json")));
  assert.ok(existsSync(join(runs, "MORNING-REPORT.md")));
  const log = readFileSync(join(runs, "nightcrew.jsonl"), "utf8");
  assert.match(log, /scout\.done/);
  assert.match(log, /verifier\.done/);
  assert.equal(scanTarget(dir).brokenLinks.length, 0);
});
