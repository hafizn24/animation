"""Episode 12 audio check (and duration refresher).

Composition lengths come from `measuredDurations` in
episodes/episode-12/audio-script.json, derived from the real MP3s with ffmpeg.
Every dialogue Sequence = ceil(duration * 30) + 10 frames (333ms post-speech
tail, on top of the generator's 0.30s synthesis tail). Long inter-line gaps
are only legal when covered by scored action SFX (Episode 12's on-pitch
threat / interception / outlet-pass sequence).

Usage:
    python scripts/check_episode12.py            # verify (non-destructive)
    python scripts/check_episode12.py --refresh  # re-measure + rewrite JSON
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
SCRIPT = ROOT / "episodes" / "episode-12" / "audio-script.json"
JS_SCRIPT = ROOT / "episodes" / "episode-12" / "audio-script.js"
TTS = PROJECT / "public" / "audio" / "tts"
BEDS = PROJECT / "public" / "audio"
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
FPS = 30
TAIL_BUFFER_FRAMES = 10
EXPECTED_IDS = [f"e12_{i:02d}" for i in range(1, 7)]
COLD_OPEN_FRAMES = 75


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
        line["toFrame"] = line["fromFrame"] + line["audioFrames"] + TAIL_BUFFER_FRAMES
    script["compositionFrames"] = script["totalFrames"] + script["coldOpenFrames"]
    SCRIPT.write_text(json.dumps(script, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    # Keep the ESM mirror in sync — the Remotion composition imports the JS file.
    JS_SCRIPT.write_text(
        "// Node.js ESM export — generated from audio-script.json (source of truth). Do not edit by hand.\n"
        "const script = " + json.dumps(script, ensure_ascii=False, indent=2) + ";\n\nexport default script;\n",
        encoding="utf-8",
    )


def tail_silence(path):
    """Seconds of real silence at the end of a clip (tail-consonant guard)."""
    result = subprocess.run(
        [FFMPEG, "-hide_banner", "-i", str(path), "-af",
         "silencedetect=noise=-45dB:d=0.05", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    starts = [float(m.group(1)) for m in re.finditer(r"silence_start: ([\d.]+)", result.stderr)]
    if not starts:
        return 0.0
    return max(0.0, duration(path) - starts[-1])


def verify(script):
    errors = []
    lines = script["lines"]
    durations = script.get("measuredDurations", {})
    if [line["id"] for line in lines] != EXPECTED_IDS:
        errors.append(f"line ids are not {EXPECTED_IDS}; got {[line['id'] for line in lines]}")
    if script.get("coldOpenFrames") != 0:
        errors.append("Episode 12 must use one continuous timeline (coldOpenFrames = 0)")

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
        if window != expected + TAIL_BUFFER_FRAMES:
            errors.append(
                f"{line['id']}: window {window}f != {expected}f audio + {TAIL_BUFFER_FRAMES}f tail"
            )
        tail = tail_silence(clip)
        if tail < 0.1:
            errors.append(f"{line['id']}: only {tail:.3f}s tail silence (need >= 0.1s)")

    # No dead air: gaps > 0.8s must hold scored action SFX.
    cues = script.get("sfxCues", [])
    for previous, following in zip(lines, lines[1:]):
        gap = following["fromFrame"] - previous["toFrame"]
        if gap <= 24:
            continue
        scored = sum(1 for cue in cues if previous["toFrame"] < cue["frame"] < following["fromFrame"])
        if scored < 2:
            errors.append(f"unscored gap {gap}f before {following['id']} (need SFX coverage)")

    if script.get("totalFrames") != script["beats"]["end"]:
        errors.append(f"totalFrames {script.get('totalFrames')} != beats.end {script['beats']['end']}")
    if script.get("compositionFrames") != script["totalFrames"] + script["coldOpenFrames"]:
        errors.append("compositionFrames mismatch")

    cold = script.get("coldOpen", {})
    if cold.get("frames") != COLD_OPEN_FRAMES:
        errors.append(f"cold open {cold.get('frames')}f, expected {COLD_OPEN_FRAMES}f")
    if not any(b.get("fromFrame") == 0 and b.get("toFrame") == COLD_OPEN_FRAMES for b in cold.get("beats", [])):
        errors.append("cold-open beats must cover frames 0..75")

    playback = script.get("playback", {})
    if playback.get("tailBufferFrames") != TAIL_BUFFER_FRAMES:
        errors.append("playback.tailBufferFrames mismatch")
    if playback.get("endFadeFrames") != 30:
        errors.append("playback.endFadeFrames must be 30 (1.0s)")

    for sound in cues:
        if not (BEDS / "sfx" / f"{sound['file']}.wav").exists():
            errors.append(f"missing SFX bed {sound['file']}.wav")
    for bed in script.get("audioBeds", {}).values():
        if not (BEDS / bed["directory"] / bed["file"]).exists():
            errors.append(f"missing audio bed {bed['file']}")

    # Whole-word linguistic checks (avoid false hits like "ia" inside "Siapa").
    formal = [r"\bia\b", r"\bbeliau\b", r"\bapakah\b", r"\bwalaubagaimanapun\b",
              r"\bmengambil\b", r"\bmenuju\b", r"\bsesungguhnya\b", r"\bpemain kapten\b"]
    indonesian = [r"\bbisa\b", r"\bnggak\b", r"\benggak\b", r"\bbanget\b", r"\bgimana\b",
                  r"\bkalian\b", r"\bteman-teman\b", r"\bay0\b", r"\bayu\b", r"\bpelatih\b",
                  r"\bkiper\b", r"\bgawang\b", r"\barban\b"]
    for line in lines:
        text = line["text"].lower()
        for pattern in formal + indonesian:
            if re.search(pattern, text):
                errors.append(f"{line['id']}: contains indicator '{pattern}'")
    return errors


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--refresh", action="store_true", help="re-measure MP3s and rewrite both audio script files")
    args = parser.parse_args()
    script = json.loads(SCRIPT.read_text(encoding="utf-8"))
    if args.refresh:
        refresh(script)
        print(f"Re-measured {len(script['lines'])} clips into {SCRIPT.relative_to(ROOT)}")
    errors = verify(script)
    if errors:
        print("Episode 12 check FAILED:")
        for error in errors:
            print(f"  - {error}")
        return 1
    print(f"Episode 12 check OK: {len(script['lines'])} clips, tail buffer {TAIL_BUFFER_FRAMES}f")
    print(f"Status: {script['status']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
