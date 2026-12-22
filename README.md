# Tech Debt Night Crew — Night Shift hackathon

A small crew of Omega agents that takes the boring overnight chore: watching
tech debt. **Scout** reads SonarQube Cloud issues (and a local debt scan),
**Fixer** hands the safest issue to Tirion (Sonar's coding agent) as a fix
brief — or invokes `tirion --prompt` when a model provider is configured —
and **Verifier** runs the test suite and records the quality-gate status.
Every cycle checkpoints to `runs/state.json`, so killing the process mid-job
and restarting resumes from the last saved step without redoing finished
work (the pull-the-plug test). Each shift ends with `runs/MORNING-REPORT.md`.

Built for the WeMakeDevs **Night Shift** hackathon (Dec 17–23, 2026):
build with Tirion, run on Omega (`@future-agi/omega-sdk` `defineHarness` +
agent processes), SonarQube Cloud quality gate on `main`, 6.30-hour wall-clock run log in `runs/night-shift.log`
(21 cycles; two host restarts interrupted it and the crew resumed from
checkpoint each time — gaps are disclosed in the log and morning report,
plus a deliberate pull-the-plug kill/restart test).

## Run

```sh
npm install
npm test
npm run demo   # 3 fast cycles
npm start      # real shift: one cycle every 10 minutes
```

## Configure

Copy `.env.example` to `.env` (or export the variables):

- `SONAR_PROJECT_KEY` / `SONAR_TOKEN` — SonarQube Cloud project to watch.
- `TIRION_ENABLED=1` — let Fixer call `tirion --prompt` directly. Without it,
  fix briefs queue in `runs/tirion-queue/` for a configured Tirion session.
- `CYCLE_MS`, `MAX_CYCLES`, `TARGET_DIR`, `RUNS_DIR` — shift pacing/target.

## Honest tooling note

The initial scaffold was drafted with another AI assistant (Muse) because no
model provider was configured for Tirion on the build machine at kickoff.
Tirion was then connected via GitHub Copilot Free and really fixed a queued
brief: it removed the `console.log` debt in `sample/legacy.mjs`
(session sess_38f2afbac3043eed, gpt-4.1; full transcript in
`runs/tirion-fix.log`, including a gpt-4o stream hang and a gpt-4o-mini
no-op patch before the successful fix). SonarQube Cloud project:
https://sonarcloud.io/project/overview?id=zdbh119_nightshift-tech-debt-crew
Nothing is auto-merged: Verifier only reports, humans merge.
