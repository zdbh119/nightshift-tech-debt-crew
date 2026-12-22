import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { pickSafe, scanLocal } from "../src/scout.mjs";
import { fixBrief, handToTirion } from "../src/fixer.mjs";
import { loadState, saveState } from "../src/state.mjs";

test("scout finds sample debt and pickSafe skips done work", () => {
  const issues = scanLocal(new URL("../sample", import.meta.url).pathname);
  assert.ok(issues.length >= 2); // console.log debt fixed by Tirion, 2 TODO/FIXME remain
  const safe = pickSafe(issues, { [issues[0].key]: { status: "queued-for-tirion" } });
  assert.ok(!safe.some((i) => i.key === issues[0].key));
});

test("fixer queues a Tirion brief without a model provider", () => {
  const dir = mkdtempSync(join(tmpdir(), "nightshift-"));
  const issue = { key: "k1", rule: "javascript:S1135", severity: "MINOR", component: "a.js", line: 3, message: "TODO" };
  assert.match(fixBrief(issue), /quality gate/);
  const result = handToTirion(issue, { queueDir: dir });
  assert.equal(result.status, "queued-for-tirion");
});

test("state checkpoint round-trips for pull-the-plug resume", () => {
  const dir = mkdtempSync(join(tmpdir(), "nightshift-"));
  const file = join(dir, "state.json");
  const state = loadState(file);
  state.cycle = 7;
  state.done.x = { status: "queued-for-tirion" };
  saveState(file, state);
  assert.equal(loadState(file).cycle, 7);
});
