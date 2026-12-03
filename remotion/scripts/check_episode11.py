"""Episode 11 audio/consistency check (and metadata refresher).

The composition never guesses a clip length: it reads `measuredDurations` and
`mouthEnvelopes` from episodes/episode-11/audio-script.json, which this script
derives from the actual MP3s with ffmpeg. The envelopes drive the mouth/viseme
driver straight from the dialogue waveform instead of a hand-made pulse.

Usage:
    python scripts/check_episode11.py            # verify (non-destructive)
    python scripts/check_episode11.py --refresh  # re-measure + rewrite JSON
"""

import argparse
import json
import math
import re
import struct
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
TAIL_BUFFER_FRAMES = 6  # 0.2s — inside the mandatory 4-8 frame window


def duration_and_envelope(path):
    """Return (seconds, RMS-per-frame list) decoded from the real clip."""
    probe = subprocess.run([FFMPEG, "-i", str(path), "-f", "null", "-"], capture_output=True, text=True)
    match = re.search(r"Duration: (\d+):(\d+):(\d+\.\d+)", probe.stderr)
    if not match:
        raise SystemExit(f"Cannot read duration: {path}")
    hours, minutes, seconds = match.groups()
    length = int(hours) * 3600 + int(minutes) * 60 + float(seconds)

    raw = subprocess.run(
        [FFMPEG, "-loglevel", "error", "-i", str(path), "-ac", "1", "-ar", "22050", "-f", "f32le", "-"],
        capture_output=True, check=True,
    ).stdout
    samples = struct.unpack(f"<{len(raw) // 4}f", raw[: len(raw) // 4 * 4])
    per_frame = len(samples) / max(1, math.ceil(length * FPS))
    envelope = []
    for i in range(math.ceil(length * FPS)):
        chunk = samples[int(i * per_frame): int((i + 1) * per_frame)]
        if not chunk:
            envelope.append(0.0)
            continue
        rms = math.sqrt(sum(s * s for s in chunk) / len(chunk))
        envelope.append(round(rms, 5))
    peak = max(envelope) or 1.0
    envelope = [round(min(1.0, value / peak), 2) for value in envelope]
    return length, envelope


def refresh(script):
    durations, envelopes = {}, {}
    for line in script["lines"]:
        seconds, envelope = duration_and_envelope(TTS / f"{line['id']}.mp3")
        durations[line["id"]] = round(seconds, 3)
        envelopes[line["id"]] = envelope
        line["audioFrames"] = math.ceil(seconds * FPS)
    script["measuredDurations"] = durations
    script["mouthEnvelopes"] = envelopes
    note = (
        " Re-measured by check_episode11.py: e11_03/e11_04 regenerated with the "
        "'eym' TTS spelling (subtitles still read 'aim'); every clip has a 0.22s "
        "synthesis tail, playback adds 6 more frames (0.2s). mouthEnvelopes hold "
        "per-frame RMS for the viseme driver."
    )
    if note.strip() not in script["notes"]:
        script["notes"] += note


def verify(script):
    errors = []
    lines = script["lines"]
    durations = script.get("measuredDurations", {})
    envelopes = script.get("mouthEnvelopes", {})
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
        seconds = durations[line["id"]]
        expected = math.ceil(seconds * FPS)
        if line["audioFrames"] != expected:
            errors.append(f"{line['id']}: audioFrames {line['audioFrames']} != measured {expected}")
        if len(envelopes.get(line["id"], [])) < expected:
            errors.append(f"{line['id']}: mouth envelope shorter than the clip")
        window = line["toFrame"] - line["fromFrame"]
        if window + TAIL_BUFFER_FRAMES < expected:
            errors.append(f"{line['id']}: window + {TAIL_BUFFER_FRAMES}f tail clips a {expected}f audio file")
    for i, line in enumerate(lines[1:], start=1):
        gap = line["fromFrame"] - lines[i - 1]["toFrame"]
        if gap > 24:  # 0.8s max silent gap (PRODUCTION_RULES.md §6)
            errors.append(f"silent gap {gap}f before {line['id']} exceeds 0.8s")
    if script.get("totalFrames") != script["beats"]["end"]:
        errors.append("totalFrames != beats.end")
    for sound in script.get("sfxCues", []):
        path = BEDS / "sfx" / f"{sound['file']}.wav"
        if not path.exists():
            errors.append(f"missing SFX bed {path.name}")
        if not (0 <= sound["frame"] < script["beats"]["end"]):
            errors.append(f"SFX cue out of range: {sound}")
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
        # Keep envelope arrays on one line; one-number-per-line made the source
        # of truth unreadable in diffs.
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
    print(f"Episode 11 check OK: {len(script['lines'])} clips, "
          f"{len(script.get('sfxCues', []))} SFX cues, tail buffer {TAIL_BUFFER_FRAMES}f")
    return 0


if __name__ == "__main__":
    sys.exit(main())
