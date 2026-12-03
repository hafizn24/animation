"""Episode 10 timeline / audio / canon self-check (no framework, no fixtures).

Run from the repo root: python remotion/scripts/check_episode10.py
Fails if a clip drifts from the authored timeline, a voice collides, a score HUD
leaks across scenes, a CTA sneaks in, or the locked canon changes.
"""
import json
import math
import struct
import subprocess
from pathlib import Path

import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[2]
SCRIPT = ROOT / "episodes" / "episode-10" / "audio-script.json"
MARKDOWN = ROOT / "episodes" / "episode-10" / "script.md"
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


def trailing_silence(path, threshold=200, block=2205):
    """Seconds of quiet at the very end of a clip (50ms blocks, 44100Hz mono)."""
    pcm = path.with_suffix(".tail.raw")
    subprocess.run(
        [FFMPEG, "-y", "-loglevel", "error", "-i", str(path), "-f", "s16le",
         "-acodec", "pcm_s16le", "-ar", "44100", "-ac", "1", str(pcm)],
        check=True,
    )
    data = pcm.read_bytes()
    pcm.unlink()
    samples = len(data) // 2
    last_loud = 0
    for offset in range(0, samples, block):
        chunk = data[offset * 2:(offset + block) * 2]
        if max(abs(v) for v in struct.unpack(f"<{len(chunk) // 2}h", chunk)) > threshold:
            last_loud = offset + block
    return (samples - last_loud) / 44100


def main():
    raw = SCRIPT.read_text(encoding="utf-8")
    script = json.loads(raw)
    lines = [line for scene in script["scenes"] for line in scene["lines"]]
    fps = script["fps"]
    beats = script["beats"]
    overlays = script["overlays"]

    assert script["status"] == "locked", "audio script must be locked"
    assert "INCOMPLETE DRAFT" not in raw, "draft warning still present"
    assert len(lines) == 14, "Episode 10 must have 14 lines"
    assert [line["id"] for line in lines] == [f"e10_{i:02d}" for i in range(1, 15)]
    assert script["totalFrames"] == round(script["totalDurationSeconds"] * fps)
    assert 35 <= script["totalDurationSeconds"] <= 45

    for index, line in enumerate(lines):
        clip = TTS / f"{line['id']}.mp3"
        assert clip.exists(), f"missing TTS clip {clip}"
        measured = seconds(clip)
        expected_frames = math.ceil(measured * fps)
        assert line["audioFrames"] == expected_frames, (
            f"{line['id']}: audioFrames {line['audioFrames']} != measured {expected_frames}"
        )
        if index:
            gap = (line["fromFrame"] - lines[index - 1]["toFrame"]) / fps
            assert 0.10 <= gap <= 0.22, f"gap before {line['id']} is {gap:.3f}s"

    # Coach's two hardest landings must keep their real vocal decay. Only
    # leading silence was trimmed at synthesis; a reverse/tail silenceremove
    # would shave "-gu" and "-a" and fail this guard.
    for line_id in ("e10_11", "e10_14"):
        line = next(line for line in lines if line["id"] == line_id)
        assert line.get("tailBufferFrames", 0) >= 8, f"{line_id} lost its sequence tail buffer"
        tail = trailing_silence(TTS / f"{line_id}.mp3")
        assert tail >= 0.25, f"{line_id} final vowel trimmed: only {tail:.3f}s of decay"
        assert line["fromFrame"] + 4 + line["audioFrames"] + line["tailBufferFrames"] > line["toFrame"], (
            f"{line_id} audio sequence ends before its subtitle"
        )

    # Canonical distinct voices: the draft's narrator/azam voice_5 collision is gone.
    voices = {name: info["voice"] for name, info in script["cast"].items()}
    assert len(set(voices.values())) == len(voices), f"voice collision: {voices}"
    assert voices["azam"] == "voice_5", "Azam keeps his canonical voice"
    assert voices["coach"] == "voice_2" and voices["rizal"] == "voice_3"
    assert voices["padangPlayer"] == "voice_4"
    assert script["cast"]["narrator"]["generatorKey"] == "narrator10"

    # Canon / continuity.
    assert "RM326,500" in raw and "RM326,500" in MARKDOWN.read_text(encoding="utf-8")
    assert "PEMAIN PADANG" in raw
    assert script["cast"]["padangPlayer"]["label"] == "PEMAIN PADANG"
    assert script["cast"]["azam"]["number"] == 7 and script["cast"]["rizal"]["number"] == 10
    for banned in ("like", "comment", "subscribe", "komen", "follow ", "share this"):
        assert banned not in raw.lower(), f"CTA leaked: {banned}"

    # Scene headings line up with script.md's line-to-scene table.
    for scene in script["scenes"]:
        assert f"`{scene['id']}`" in MARKDOWN.read_text(encoding="utf-8"), scene["id"]

    # Hook / cut / pacing standards.
    assert beats["firstContact"] == 0
    assert 45 <= beats["firstCut"] < 60, "first cut must land in frames 45-59"
    assert overlays["hook"]["fromFrame"] == 0 and overlays["hook"]["toFrame"] == 45
    assert overlays["hook"]["title"] == "DIORANG TAK GENTAR"

    # Four score flips, in sequence, each inside its spoken beat.
    goal_beats = [beats["padangGoalOne"], beats["buluhEqualiser"], beats["padangGoalTwo"], beats["buluhEqualiserLate"]]
    assert goal_beats == sorted(goal_beats)
    assert lines[6]["fromFrame"] <= goal_beats[0] < goal_beats[1] < lines[7]["fromFrame"], "0-1/1-1 must be inside e10_07"
    assert lines[9]["fromFrame"] <= goal_beats[2] < beats["azamInterception"] < lines[10]["fromFrame"], "block must be inside e10_10"
    assert lines[11]["fromFrame"] <= goal_beats[3] <= lines[11]["toFrame"], "2-2 must land on e10_12"
    assert [overlays[name]["home"] for name in ("scoreFirst", "scoreEqual", "scorePadangLead", "scoreFinal")] == [0, 1, 1, 2]
    assert [overlays[name]["away"] for name in ("scoreFirst", "scoreEqual", "scorePadangLead", "scoreFinal")] == [1, 1, 2, 2]

    # Full-time resolves on the PITCH, before the locker-room line and HUD-free end card.
    assert lines[12]["fromFrame"] <= beats["fullTime"] <= lines[12]["toFrame"], "whistle must be on e10_13"
    assert overlays["fullTime"]["toFrame"] < beats["sceneFive"], "FULL TIME HUD leaked into the locker room"
    assert lines[13]["fromFrame"] == beats["sceneFive"], "e10_14 must enter LockerRoomApp"
    assert script["scenes"][4]["environment"] == "LockerRoomApp"
    assert script["scenes"][4]["lines"][0]["id"] == "e10_14"

    end = overlays["endCard"]
    assert 60 <= end["toFrame"] - end["fromFrame"] <= 65, "end card must hold 60-65 frames"
    assert end["fromFrame"] > lines[-1]["toFrame"], "end card must follow e10_14's tail"
    assert end["toFrame"] == script["totalFrames"]
    assert "EPISOD 10" in raw and "BULUH FC 2" in raw and "2 PADANG LALANG FC" in raw

    print(
        f"OK — 14 clips, {script['totalFrames']} frames @ {fps}fps = "
        f"{script['totalDurationSeconds']}s, 4 distinct voices, 4 HUD flips, no CTA"
    )


if __name__ == "__main__":
    main()
