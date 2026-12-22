import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { isAbsolute, join } from "node:path";
import { homedir } from "node:os";

export function fixBrief(issue) {
  return [
    `Fix this SonarQube issue with the smallest safe change, then run the tests.`,
    `Rule: ${issue.rule} (${issue.severity})`,
    `Location: ${issue.component}${issue.line ? `:${issue.line}` : ""}`,
    `Message: ${issue.message}`,
    `Do not change behaviour. Keep the SonarQube quality gate green.`
  ].join("\n");
}

export function handToTirion(issue, { queueDir, tirionBin = join(homedir(), ".local", "bin", "tirion"), enabled = false }) {
  const brief = fixBrief(issue);
  if (!enabled) {
    mkdirSync(queueDir, { recursive: true });
    const file = join(queueDir, `${issue.key.replaceAll(/[^a-zA-Z0-9]+/g, "-")}.md`);
    writeFileSync(file, `${brief}\n`);
    return { status: "queued-for-tirion", file };
  }
  if (!isAbsolute(tirionBin)) throw new Error("tirionBin must be an absolute path (no PATH lookup)");
  const run = spawnSync(tirionBin, ["--prompt", brief], { encoding: "utf8", timeout: 600000 });
  return {
    status: run.status === 0 ? "tirion-completed" : "tirion-failed",
    exitCode: run.status,
    tail: `${run.stdout ?? ""}${run.stderr ?? ""}`.slice(-500)
  };
}
