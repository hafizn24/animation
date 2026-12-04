"""Episode 11 audio check (and duration refresher).

The composition never guesses a clip length: it reads `measuredDurations` from
episodes/episode-11/audio-script.json, derived from the actual MP3s with ffmpeg.
Every dialogue Sequence is ceil(duration * 30) + 6 frames (0.2s tail).

Usage:
    python scripts/check_episode11.py            # verify (non-destructive)
    python scripts/check_episode11.py --refresh  # re-measure + rewrite JSON
"""

import argparse
import json
import math
import re
import subprocess
import sys
from pathlib import Path

import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[2]
PROJECT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "episodes" / "episode-11" / "audio-script.json"
TTS = PROJECT / "public" / "audio" / "tts"
BEDS = PROJECT / "public" / "audio"
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
FPS = 30
TAIL_BUFFER_FRAMES = 6


def duration(path):
    probe = subprocess.run([FFMPEG, "-i", str(path), "-f", "null", "-"], capture_output=True, text=True)
    match = re.search(r"Duration: (\d+):(\d+):(\d+\.\d+)", probe.stderr)
    if not match:
        raise SystemExit(f"Cannot read duration: {path}")
    hours, minutes, seconds = match.groups()
    return int(hours) * 3600 + int(minutes) * 60 + float(seconds)


def refresh(script):
    script["measuredDurations"] = {
        line["id"]: round(duration(TTS / f"{line['id']}.mp3"), 3)
        for line in script["lines"]
    }
    for line in script["lines"]:
        line["audioFrames"] = math.ceil(script["measuredDurations"][line["id"]] * FPS)
    script.pop("mouthEnvelopes", None)
    note = (
        " Re-measured by check_episode11.py: e11_03/e11_04 use the 'eym' TTS "
        "spelling (subtitles still read 'aim'); every clip has a 0.22s synthesis "
        "tail and playback adds 6 more frames."
    )
    if note.strip() not in script["notes"]:
        script["notes"] += note


def tail_silence(path):
    """Seconds of real silence at the end of a clip (tail-consonant guard)."""
    result = subprocess.run(
        [FFMPEG, "-hide_banner", "-i", str(path), "-af",
         "silencedetect=noise=-45dB:d=0.05", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    starts = [float(m.group(1)) for m in re.finditer(r"silence_start: ([\d.]+)", result.stderr)]
    ends = [float(m.group(1)) for m in re.finditer(r"silence_end: ([\d.]+)", result.stderr)]
    if not starts:
        return 0.0
    return max(0.0, duration(path) - starts[-1])


def verify(script):
    errors = []
    lines = script["lines"]
    durations = script.get("measuredDurations", {})
    ids = [line["id"] for line in lines]
    if ids != [f"e11_{i:02d}" for i in range(1, 17)]:
        errors.append("line ids are not e11_01..e11_16 in order")
    for line in lines:
        clip = TTS / f"{line['id']}.mp3"
        if not clip.exists():
            errors.append(f"missing clip {clip.name}")
            continue
        if line["id"] not in durations:
            errors.append(f"missing measuredDuration for {line['id']}")
            continue
        expected = math.ceil(durations[line["id"]] * FPS)
        if line["audioFrames"] != expected:
            errors.append(f"{line['id']}: audioFrames {line['audioFrames']} != measured {expected}")
        window = line["toFrame"] - line["fromFrame"]
        if window + TAIL_BUFFER_FRAMES < expected:
            errors.append(f"{line['id']}: window + {TAIL_BUFFER_FRAMES}f tail clips a {expected}f audio file")
    for i, line in enumerate(lines[1:], start=1):
        gap = line["fromFrame"] - lines[i - 1]["toFrame"]
        if gap > 24:  # 0.8s max silent gap (PRODUCTION_RULES.md §6)
            errors.append(f"silent gap {gap}f before {line['id']} exceeds 0.8s")
    if script.get("totalFrames") != script["beats"]["end"]:
        errors.append("totalFrames != beats.end")
    # Cold-open contract: 90-105 frames, contiguous beats, composition total.
    cold = script.get("coldOpen", {})
    frames = cold.get("frames", 0)
    if not 90 <= frames <= 105:
        errors.append(f"cold open {frames}f outside the 90-105f window")
    beats = cold.get("beats", [])
    if beats and (beats[0]["fromFrame"] != 0 or beats[-1]["toFrame"] != frames):
        errors.append("cold-open beats do not cover frames 0..frames")
    for previous, following in zip(beats, beats[1:]):
        if previous["toFrame"] != following["fromFrame"]:
            errors.append(f"cold-open beat gap between {previous['id']} and {following['id']}")
    if script.get("compositionFrames") != script["totalFrames"] + frames:
        errors.append("compositionFrames != totalFrames + coldOpenFrames")
    # The three reported clipped consonants must keep a real synthesis tail.
    for line_id in ("e11_08", "e11_12", "e11_13"):
        tail = tail_silence(TTS / f"{line_id}.mp3")
        if tail < 0.1:
            errors.append(f"{line_id}: only {tail:.3f}s tail silence (need >= 0.1s)")
    for sound in script.get("sfxCues", []):
        path = BEDS / "sfx" / f"{sound['file']}.wav"
        if not path.exists():
            errors.append(f"missing SFX bed {path.name}")
    for bed in script.get("audioBeds", {}).values():
        path = BEDS / bed["directory"] / bed["file"]
        if not path.exists():
            errors.append(f"missing audio bed {path}")
    return errors


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--refresh", action="store_true", help="re-measure MP3s and rewrite audio-script.json")
    args = parser.parse_args()
    script = json.loads(SCRIPT.read_text(encoding="utf-8"))
    if args.refresh:
        refresh(script)
        text = json.dumps(script, ensure_ascii=False, indent=2)
        text = re.sub(
            r"\[\s*(?:-?\d+(?:\.\d+)?\s*,?\s*)+\]",
            lambda match: "[" + ", ".join(re.findall(r"-?\d+(?:\.\d+)?", match.group(0))) + "]",
            text,
        )
        SCRIPT.write_text(text + "\n", encoding="utf-8")
        print(f"Re-measured {len(script['lines'])} clips into {SCRIPT.relative_to(ROOT)}")
    errors = verify(script)
    if errors:
        print("Episode 11 check FAILED:")
        for error in errors:
            print(f"  - {error}")
        return 1
    print(f"Episode 11 check OK: {len(script['lines'])} clips, tail buffer {TAIL_BUFFER_FRAMES}f")
    return 0


if __name__ == "__main__":
    sys.exit(main())
