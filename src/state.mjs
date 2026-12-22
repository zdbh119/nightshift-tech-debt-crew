import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

export function loadState(file) {
  if (!existsSync(file)) {
    return { startedAt: new Date().toISOString(), cycle: 0, done: {}, queued: [], history: [] };
  }
  return JSON.parse(readFileSync(file, "utf8"));
}

export function saveState(file, state) {
  mkdirSync(dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(state, null, 2)}\n`);
  renameSync(tmp, file);
}

export function appendLog(runsDir, line) {
  mkdirSync(runsDir, { recursive: true });
  const file = join(runsDir, "night-shift.log");
  writeFileSync(file, `${line}\n`, { flag: "a" });
  return file;
}

export function stamp(date = new Date()) {
  return date.toISOString();
}
