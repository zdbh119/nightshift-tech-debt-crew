# WeMakeDevs Night Shift submission packet (ready to submit)

Deadline: 2026-12-23 23:59 IST = 2026-12-24 02:29 Beijing.
Blocked only on: WeMakeDevs signup age attestation
("I'm 18 or older, or I have a parent or guardian's consent") — user to confirm,
then Sign up with GitHub (zdbh119), register for Night Shift, submit below.

- Project: Tech Debt Night Crew
- GitHub repo (public, source + full logs, not just zip):
  https://github.com/zdbh119/nightshift-tech-debt-crew
- SonarQube Cloud (quality gate OK/passing on main, Security/Reliability/
  Maintainability A, 0 bugs/vulns/hotspots/smells):
  https://sonarcloud.io/project/overview?id=zdbh119_nightshift-tech-debt-crew
- Run log >=6h: runs/night-shift.log — 6.30h wall-clock, 21 cycles,
  two host-restart gaps disclosed in log + runs/MORNING-REPORT.md,
  checkpoint resume each time; pull-the-plug test runs/pull-the-plug-test.log
- Demo video 164s (<=3min): Tirion fixing, agents at work, pull-the-plug:
  https://github.com/zdbh119/nightshift-tech-debt-crew/releases/download/demo-v1/demo.mp4
- Tirion fix evidence: runs/tirion-fix.log (Copilot Free, gpt-4.1,
  session sess_38f2afbac3043eed removed console.log debt; gpt-4o hang and
  gpt-4o-mini no-op also logged honestly)
- Omega: @future-agi/omega-sdk defineHarness + agent processes (src/crew.mjs);
  future-agi/omega starred.

## Feedback form draft
- Tirion: installer fast; doctor clear; `tirion --prompt` as a worker command
  is exactly what agent crews need. Blockers: no free built-in model (needed
  Copilot Free signup), provider profile had to be hand-created in TOML before
  `auth login` worked, gpt-4o stream hung 10min with no tool calls and
  gpt-4o-mini reported a patch that was a no-op; gpt-4.1 then fixed it.
  A small bundled trial model + profile auto-create would help hackathon starters.
- Omega: npm packages install clean, defineHarness + agent processes work
  keyless, checkpoint/resume story is real (survived two host restarts +
  deliberate kill). Docs examples import @omega/core while npm is
  @future-agi/omega-core — confusing. defineAgentProcess handle uses start(),
  not run(); a 10-line "crew" example would help.
