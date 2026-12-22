import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { defineHarness } from "@future-agi/omega-sdk";
import { fetchQualityGate, fetchSonarIssues, pickSafe, scanLocal } from "./scout.mjs";
import { handToTirion } from "./fixer.mjs";
import { appendLog, loadState, saveState, stamp } from "./state.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const RUNS = process.env.RUNS_DIR ?? join(ROOT, "runs");
const STATE_FILE = join(RUNS, "state.json");
const CYCLE_MS = Number(process.env.CYCLE_MS ?? 600000);
const MAX_CYCLES = Number(process.env.MAX_CYCLES ?? 0);
const TARGET = process.env.TARGET_DIR ?? join(ROOT, "sample");
const SONAR_KEY = process.env.SONAR_PROJECT_KEY ?? "";
const SONAR_TOKEN = process.env.SONAR_TOKEN ?? "";

function log(agent, message) {
  const line = `[${stamp()}] [${agent}] ${message}`;
  appendLog(RUNS, line);
  console.log(line);
}

const sleep = (ms, signal) => new Promise((resolve) => {
  const timer = setTimeout(resolve, ms);
  signal?.addEventListener("abort", () => { clearTimeout(timer); resolve(); }, { once: true });
});

async function scoutCycle(state) {
  let issues = scanLocal(TARGET);
  let gate = "not-connected";
  if (SONAR_KEY) {
    try {
      issues = [...await fetchSonarIssues(SONAR_KEY, SONAR_TOKEN), ...issues];
      gate = await fetchQualityGate(SONAR_KEY, SONAR_TOKEN);
    } catch (error) {
      log("scout", `SonarQube fetch failed: ${error.message}; local scan only`);
    }
  }
  log("scout", `cycle ${state.cycle}: ${issues.length} open issues, quality gate=${gate}`);
  return { issues, gate };
}

function fixerCycle(state, issues) {
  const [next] = pickSafe(issues, state.done);
  if (!next) {
    log("fixer", "no new safe issue this cycle; queue unchanged");
    return null;
  }
  const result = handToTirion(next, {
    queueDir: join(RUNS, "tirion-queue"),
    tirionBin: process.env.TIRION_BIN ?? "tirion",
    enabled: process.env.TIRION_ENABLED === "1"
  });
  state.done[next.key] = { at: stamp(), status: result.status };
  state.queued.push({ key: next.key, rule: next.rule, status: result.status, at: stamp() });
  log("fixer", `handed ${next.key} to Tirion path: ${result.status}`);
  return next;
}

function verifierCycle() {
  const run = spawnSync(process.execPath, ["--test", "test/crew.test.mjs"], { cwd: ROOT, encoding: "utf8", timeout: 120000 });
  const status = run.status === 0 ? "passed" : "failed";
  log("verifier", `test suite ${status} (exit ${run.status})`);
  return status;
}

function morningReport(state) {
  const hours = ((Date.now() - Date.parse(state.startedAt)) / 3600000).toFixed(2);
  const lines = [
    "# Morning report — Tech Debt Night Crew",
    "",
    `Shift started: ${state.startedAt}`,
    `Elapsed: ${hours} hours across ${state.cycle} cycles`,
    `Issues handed to the Tirion path: ${state.queued.length}`,
    "",
    ...state.queued.map((q) => `- ${q.at} ${q.rule} ${q.key} -> ${q.status}`),
    "",
    "Honest notes: queued-for-tirion means the fix brief is written and waiting for a",
    "configured Tirion model provider; nothing was merged while you slept."
  ];
  mkdirSync(RUNS, { recursive: true });
  writeFileSync(join(RUNS, "MORNING-REPORT.md"), `${lines.join("\n")}\n`);
}

export async function runCrew() {
  const state = loadState(STATE_FILE);
  const resumed = state.cycle > 0;
  log("crew", resumed
    ? `resumed from checkpoint at cycle ${state.cycle}; finished work is not repeated`
    : "night shift started");
  const harness = await defineHarness({
    name: "tech-debt-night-crew", rootDir: join(RUNS, ".omega"), sandbox: "local"
  }).start();
  try {
    while (!MAX_CYCLES || state.cycle < MAX_CYCLES) {
      state.cycle += 1;
      const scout = harness.defineAgentProcess({
        name: "scout", duty: "Read SonarQube and local tech-debt signals",
        main: async () => scoutCycle(state)
      });
      const { value } = await scout.start();
      const fixer = harness.defineAgentProcess({
        name: "fixer", duty: "Hand the safest issue to Tirion",
        main: async () => fixerCycle(state, value.issues)
      });
      await fixer.start();
      const verifier = harness.defineAgentProcess({
        name: "verifier", duty: "Run tests and guard the quality gate",
        main: async () => verifierCycle()
      });
      const check = await verifier.start();
      state.history.push({ cycle: state.cycle, at: stamp(), gate: value.gate, tests: check.value });
      saveState(STATE_FILE, state);
      morningReport(state);
      log("crew", `cycle ${state.cycle} checkpoint saved`);
      if (MAX_CYCLES && state.cycle >= MAX_CYCLES) break;
      await sleep(CYCLE_MS);
    }
  } finally {
    await harness.stop();
  }
  log("crew", "night shift ended; morning report written to runs/MORNING-REPORT.md");
  return state;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await runCrew();
}
