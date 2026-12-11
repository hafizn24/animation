"""Lock an episode timeline to the measured TTS MP3 durations.

Usage: python scripts/retime.py ../episodes/episode-13
Reads audio-script.json + remotion/public/audio/tts/<id>.mp3, lays lines out
sequentially (tail 10f; gap 4f within a scene, 14f between scenes — always
<=0.8s of air between clip end and next line), and writes audio-script.js
(the measured timeline timings.js imports). Scene/HUD/goal specs pass through.
"""

import json
import re
import subprocess
import sys
from pathlib import Path

import imageio_ffmpeg

SCRIPT_DIR = Path(__file__).resolve().parent
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
FPS = 30
TAIL = 10
GAP_WITHIN = 4
GAP_BETWEEN_SCENES = 10
SCENE_PAD = GAP_BETWEEN_SCENES  # scene tail must reach the next scene's first line
ENDCARD_FRAMES = 72


def duration_of(path):
    result = subprocess.run([FFMPEG, "-hide_banner", "-i", str(path)],
                            capture_output=True, text=True)
    m = re.search(r"Duration: (\d+):(\d+):([\d.]+)", result.stderr)
    if not m:
        raise SystemExit(f"cannot measure {path}:\n{result.stderr[-500:]}")
    h, mnt, sec = int(m.group(1)), int(m.group(2)), float(m.group(3))
    return h * 3600 + mnt * 60 + sec


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    ep_dir = Path(args[0]).resolve() if args else SCRIPT_DIR.parents[1] / "episodes/episode-13"
    script = json.loads((ep_dir / "audio-script.json").read_text(encoding="utf-8"))
    tts_dir = SCRIPT_DIR.parent / "public/audio/tts"

    lines = []
    frame = 0
    prev_scene = None
    for line in script["lines"]:
        mp3 = tts_dir / f"{line['id']}.mp3"
        if not mp3.exists():
            raise SystemExit(f"missing {mp3} — run generate_tts.py first")
        dur = duration_of(mp3)
        audio_frames = max(1, round(dur * FPS))
        if prev_scene is not None:
            frame += GAP_BETWEEN_SCENES if line["scene"] != prev_scene else GAP_WITHIN
            frame += TAIL
        entry = {**line, "fromFrame": frame, "audioFrames": audio_frames,
                 "toFrame": frame + audio_frames, "measuredDuration": round(dur, 3)}
        lines.append(entry)
        frame = entry["toFrame"]
        prev_scene = line["scene"]

    scenes = []
    for spec in script["scenes"]:
        scene_lines = [l for l in lines if l["scene"] == spec["n"]]
        scenes.append({**spec,
                       "fromFrame": scene_lines[0]["fromFrame"],
                       "toFrame": scene_lines[-1]["toFrame"] + TAIL + SCENE_PAD})

    end_card = scenes[-1]["toFrame"] + 8
    total = end_card + ENDCARD_FRAMES
    locked = {**script, "status": "locked-measured", "lines": lines, "scenes": scenes,
              "endCardFrame": end_card, "totalFrames": total}

    out = ep_dir / "audio-script.js"
    out.write_text("export default " + json.dumps(locked, indent=2, ensure_ascii=False) + ";\n",
                   encoding="utf-8")
    print(f"locked {out.name}: {len(lines)} lines, total {total}f ({total / FPS:.1f}s), endcard @{end_card}")


if __name__ == "__main__":
    main()
