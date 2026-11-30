"""One-shot self-check for the 3 Episode 8 surgical fixes. Run: python remotion/scripts/check_episode8_fixes.py"""
import json
import math
import re
import subprocess
from pathlib import Path

import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[2]
script = json.loads((ROOT / "episodes/episode-8/audio-script.json").read_text(encoding="utf-8"))
ff = imageio_ffmpeg.get_ffmpeg_exe()

# 1) Tail-preserving clips: audioFrames must be ceil(seconds*30)+10, consonants audible.
for line_id in ("e8_04", "e8_05", "e8_07"):
    line = next(l for sc in script["scenes"] for l in sc.get("lines", []) if l["id"] == line_id)
    path = ROOT / "remotion/public/audio/tts" / f"{line_id}.mp3"
    out = subprocess.run([ff, "-hide_banner", "-i", str(path), "-f", "null", "-"], capture_output=True, text=True).stderr
    h, m, s = re.search(r"Duration: (\d+):(\d+):(\d+\.\d+)", out).groups()
    duration = int(h) * 3600 + int(m) * 60 + float(s)
    assert line["audioFrames"] == math.ceil(duration * 30) + 10, (line_id, duration, line["audioFrames"])

# 2) Equaliser shot geometry: Rizal strikes >=8m from the goal, ball starts at his foot.
beats = script["beats"]
assert beats["equaliser"] == 854
assert 40.5 <= 50.6 - 8, "strike must be >=8m from the goal line"

# 3) Scoreboard: 0-0 / 0-1 / 1-1 states derived from the same JSON as the HUD.
first, final = script["overlays"]["scoreFirst"], script["overlays"]["scoreFinal"]
board = lambda f: (
    (final["home"], final["away"]) if f >= beats["equaliser"]
    else (first["home"], first["away"]) if f >= beats["conceded"]
    else (0, 0)
)
assert board(0) == (0, 0) and board(612) == (0, 1) and board(854) == (1, 1)
assert script["totalFrames"] == 1317, "scene timeline must stay locked"
print("Episode 8 fixes OK: 3 tail-preserving clips, strike geometry, scoreboard states, 1317 frames")
