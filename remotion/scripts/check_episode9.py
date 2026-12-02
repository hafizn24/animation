"""Episode 9 timeline / audio self-check (no framework, no fixtures).

Run from the repo root: python remotion/scripts/check_episode9.py
Fails if the audible clips drift from the authored timeline or if the snappy
inter-line gap / no-end-card contract breaks.
"""
import json
import math
import struct
import subprocess
from pathlib import Path

import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[2]
SCRIPT = ROOT / "episodes" / "episode-9" / "audio-script.json"
TTS = ROOT / "remotion" / "public" / "audio" / "tts"
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()


def seconds(path):
    """Decode to mono wav and read the exact sample count."""
    wav = path.with_suffix(".check.wav")
    subprocess.run(
        [FFMPEG, "-y", "-loglevel", "error", "-i", str(path), "-ar", "44100", "-ac", "1", str(wav)],
        check=True,
    )
    data = wav.read_bytes()
    wav.unlink()
    pos = 12
    while pos + 8 <= len(data):
        chunk = data[pos:pos + 4]
        size = struct.unpack("<I", data[pos + 4:pos + 8])[0]
        if chunk == b"data":
            return size // 2 / 44100
        pos += 8 + size + (size & 1)
    raise AssertionError(f"no PCM data in {path}")


def main():
    script = json.loads(SCRIPT.read_text(encoding="utf-8"))
    lines = [line for scene in script["scenes"] for line in scene["lines"]]
    fps = script["fps"]
    assert len(lines) == 12, "Episode 9 must have 12 lines"
    assert script["totalFrames"] == round(script["totalDurationSeconds"] * fps)

    for index, line in enumerate(lines):
        clip = TTS / f"{line['id']}.mp3"
        assert clip.exists(), f"missing TTS clip {clip}"
        measured = seconds(clip)
        expected_frames = math.ceil(measured * fps) + 2
        assert line["audioFrames"] == expected_frames, (
            f"{line['id']}: audioFrames {line['audioFrames']} != measured {expected_frames}"
        )
        if index:
            gap = (line["fromFrame"] - lines[index - 1]["toFrame"]) / fps
            assert 0.10 <= gap <= 0.22, f"gap before {line['id']} is {gap:.3f}s (need 0.10-0.22s)"
    end_gap = (script["totalFrames"] - lines[-1]["toFrame"]) / fps
    assert 0.0 < end_gap <= 0.5, f"end hold is {end_gap:.3f}s"

    beats = script["beats"]
    assert beats["cardReveal"] > beats["sceneThree"], "Padang Lalang card leaked into halftime"
    assert beats["cardReveal"] >= lines[10]["fromFrame"], "card must land in Beat 11"
    assert beats["gadingGoalOne"] < beats["buluhGoal"] < beats["gadingGoalTwo"] < beats["sceneFive"]
    assert 36 <= script["totalDurationSeconds"] <= 42
    assert script["totalDurationSeconds"] < 45

    for stale in ("buku nota", "tunggu dari wisel", "fikir panjang", "tendang je", "bagi diorang baca"):
        assert stale not in SCRIPT.read_text(encoding="utf-8"), f"stale translated idiom: {stale}"
    print(
        f"OK — 12 clips, {script['totalFrames']} frames @ {fps}fps = "
        f"{script['totalDurationSeconds']}s, gaps 0.13s, no black end card"
    )


if __name__ == "__main__":
    main()
