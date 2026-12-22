#!/usr/bin/env python3
"""Build <=3min demo video from real run artifacts (slides + ffmpeg)."""
import subprocess, pathlib
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "demo"; OUT.mkdir(exist_ok=True)
W, H = 1280, 720
BG, FG, ACC, DIM = (13,17,23), (230,237,243), (63,185,80), (139,148,158)
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FR = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FM = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"

def slide(name, title, lines, mono=False, title_size=44, body=27):
    img = Image.new("RGB", (W,H), BG); d = ImageDraw.Draw(img)
    d.rectangle([0,0,W,10], fill=ACC)
    d.text((60,45), title, font=ImageFont.truetype(FB,title_size), fill=FG)
    y = 140
    f = ImageFont.truetype(FM if mono else FR, body)
    for ln in lines:
        color = ACC if ln.startswith("+") else (255,123,114) if ln.startswith("-") else DIM if ln.startswith("#") else FG
        d.text((60,y), ln[:92], font=f, fill=color); y += int(body*1.45)
    p = OUT/f"{name}.png"; img.save(p); return p

log = (ROOT/"runs/night-shift.log").read_text().splitlines()
tirion = (ROOT/"runs/tirion-fix.log").read_text().splitlines()

slides = [
 ("01-title", 14, slide("01","Tech Debt Night Crew",[
   "Night Shift hackathon — WeMakeDevs","",
   "Omega agents watch tech debt overnight.",
   "Tirion fixes the safest issue. Humans merge.","",
   "github.com/zdbh119/nightshift-tech-debt-crew"])),
 ("02-crew", 20, slide("02","The crew (Omega)",[
   "Scout    reads SonarQube Cloud + local debt scan",
   "Fixer    hands safest issue to Tirion as a brief",
   "         (or runs tirion --prompt when configured)",
   "Verifier runs tests, records quality-gate status","",
   "@future-agi/omega-sdk defineHarness + agent processes",
   "Every cycle checkpoints to runs/state.json"])),
 ("03-tirion", 38, slide("03","Tirion really fixes a queued brief",[
   "# brief: local:console sample/legacy.mjs:5",
   "$ tirion --build-base-model gpt-4.1 --prompt 'delete the",
   "  console.log greeting line, run npm test'",
   "tool: read_slice, sample/legacy.mjs",
   "tool: apply_patch, sample/legacy.mjs","",
   "-  console.log(`greeting ${name}`);","",
   "session sess_38f2afbac3043eed - $0.00 (Copilot Free)",
   "# honest log: gpt-4o hung, gpt-4o-mini no-op, then fixed"], mono=True, body=25)),
 ("04-run", 38, slide("04","6.30-hour night run, 21 cycles",[
   log[0], log[1], log[4], "...",
   "[2026-12-22T05:12:31Z] cycle 9 checkpoint saved",
   "# host restarted - gap disclosed in log",
   "[2026-12-22T07:48:03Z] resumed from checkpoint cycle 9",
   "... cycle 19, host restarted again, resumed ...",
   "[2026-12-22T10:10:30Z] cycle 21 checkpoint saved",
   "Elapsed 6.30h wall-clock, tests passed every cycle"], mono=True, body=24)),
 ("05-plug", 32, slide("05","Pull-the-plug test",[
   "$ kill -9 <crew pid>   # after cycle 20",
   "[crew] PULL-THE-PLUG TEST: killed pid, restarting",
   "[crew] resumed from checkpoint at cycle 20;",
   "       finished work is not repeated",
   "[scout] cycle 21: 3 open issues",
   "[verifier] test suite passed (exit 0)",
   "[crew] cycle 21 checkpoint saved","",
   "Checkpoint/resume is real, not a slide claim."], mono=True, body=25)),
 ("06-sonar", 24, slide("06","SonarQube Cloud quality gate: PASSING",[
   "sonarcloud.io/project/overview?",
   "  id=zdbh119_nightshift-tech-debt-crew","",
   "Quality Gate: OK (all conditions OK)",
   "Security A - Reliability A - Maintainability A",
   "0 bugs - 0 vulnerabilities - 0 hotspots - 0 smells","",
   "Morning report: 3 briefs queued, 1 fixed by Tirion"])),
 ("07-close", 14, slide("07","Feedback + links",[
   "Tirion: --prompt as worker command is exactly right;",
   "a bundled trial model would help starters.",
   "Omega: keyless harness works; docs import names",
   "(@omega/core vs @future-agi/omega-core) confuse.","",
   "Repo + full logs: github.com/zdbh119/",
   "nightshift-tech-debt-crew"])),
]
total = sum(s[1] for s in slides); assert total <= 180, total
concat = OUT/"concat.txt"
with open(concat,"w") as f:
    for name,dur,p in slides:
        f.write(f"file '{p}'\nduration {dur}\n")
    f.write(f"file '{slides[-1][2]}'\n")
subprocess.run(["ffmpeg","-y","-f","concat","-safe","0","-i",str(concat),
  "-vf","fps=30,format=yuv420p","-c:v","libx264","-preset","medium",
  str(ROOT/"demo.mp4")], check=True, capture_output=True)
print("demo.mp4 seconds:", total)
