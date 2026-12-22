# Night Shift submission checklist (deadline 2026-12-23 23:59 IST = 2026-12-24 02:29 Beijing)

Official: https://www.wemakedevs.org/hackathons/nightshift — free, anyone
anywhere, solo or team up to 4. Prizes: $1,500 best use of both tools,
$1,000 Tirion, $1,000 Omega. Both tools required to win.

## Done locally
- [x] Omega crew (Scout/Fixer/Verifier) on @future-agi/omega-sdk 1.9.0, tests 3/3
- [x] Tirion CLI 0.6.0.998 installed (~/.local/bin/tirion); no model provider yet
- [x] 6-hour run started 2026-12-22T03:52:27Z (11:52 Beijing), PID in runs/crew.pid,
      40 cycles x 10 min, log runs/night-shift.log, checkpoint runs/state.json
      DO NOT touch/restart before 2026-12-22 17:52 Beijing (6h mark)

## Parent browser steps (in order)
1. Register on WeMakeDevs (Register button, zdbh119@muse.ai) + star
   future-agi/omega on GitHub (HomeView draw).
2. Create public GitHub repo zdbh119/nightshift-tech-debt-crew, push this folder
   (exclude node_modules; include runs/ log after 6h).
3. SonarQube Cloud: sign up with GitHub (free public), import repo, confirm
   quality gate passes on main; copy project link. Set SONAR_PROJECT_KEY for
   later cycles only after the 6h run ends (do not restart the run).
4. Tirion model: `tirion auth login github-copilot` device flow with saved
   GitHub login (Copilot free tier), or a free Groq/Cerebras key, or Ollama.
   Then run Tirion in repo on a queued brief in runs/tirion-queue/, commit fix,
   screen-record it for the demo. This is required: "built with Tirion".
5. Demo video <=3 min: Tirion building/fixing, agents working (log tail),
   pull-the-plug (kill, restart, resumes cycle), morning report.
6. Submit on WeMakeDevs project page: repo, SonarQube link, video, feedback
   form; optional X+LinkedIn posts tagging Sonar/Future AGI/WeMakeDevs.

## Feedback draft (Tirion + Omega)
- Tirion: installer fast and signed; doctor output clear. Blocker: no free
  built-in model, so first run needs Copilot/API key/local model — a small
  bundled trial model would help hackathon starters. `tirion --prompt` as a
  worker command is exactly what agent crews need.
- Omega: npm packages install clean, defineHarness + agent processes work
  keyless, checkpoint/resume story is real. Docs examples import @omega/core
  while npm is @future-agi/omega-core — confusing. defineAgentProcess handle
  uses start(), not run(); a 10-line "crew" example would help.
