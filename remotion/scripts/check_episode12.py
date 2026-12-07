"""Episode 12 (extended full match) audio + story check.

Composition lengths come from `measuredDurations` in
episodes/episode-12/audio-script.json, derived from the real MP3s with ffmpeg.
Every dialogue Sequence = ceil(duration * 30) + 10 frames (333ms post-speech
tail, on top of the generator's 0.30s synthesis tail). Long inter-line gaps
are only legal when they sit inside an action window (scored match action).

Also validates the opening Matchday 1-4 ledger, the `P: 4` Division 5 table
math, the full-time `P: 5` Buluh row, and the 125-155s runtime override.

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
MD_SCRIPT = ROOT / "episodes" / "episode-12" / "script.md"
SCENES = PROJECT / "src" / "Episode12" / "scenes"
TIMINGS = PROJECT / "src" / "Episode12" / "timings.js"
TTS = PROJECT / "public" / "audio" / "tts"
BEDS = PROJECT / "public" / "audio"
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
FPS = 30
TAIL_BUFFER_FRAMES = 10
COLD_OPEN_FRAMES = 72
MIN_FRAMES = 3750  # 125s authorized floor
MAX_FRAMES = 4650  # 155s authorized ceiling
HARD_MAX_FRAMES = 5400  # 180s hard cap
NARRATOR_LINES_MIN = 4
EXPECTED_IDS = [f"e12_{i:02d}" for i in range(1, 17)]
V3_LINES = {
    "e12_01": "Karim dah takde. Siapa berani jadi kapten malam ni?",
    "e12_02": "Bagi Azam lah, Coach. Match lepas dia paling hidup kat belakang!",
    "e12_03": "Eh, tak payah lah weh. Aku jaga kanan je, bukan jenis bagi arahan.",
    "e12_04": "Okay, lilitan ni tinggal sini dulu. Aku tengok siapa paling vokal atas padang!",
    "e12_05": "Rizal, jaga tengah! Tepi ni aku punya!",
    "e12_06": "Kan aku dah cakap, Coach... kanan ni selamat punya!",
}
EXPECTED_BEATS = {
    "coldHook", "firstCut", "lockerRoom", "smashCut", "pitch", "kickoff",
    "rimbaThreat", "firstGoal", "command", "tackle", "outlet", "halfTime",
    "secondHalf", "press", "winner", "finalStand", "fullTime", "postMatch",
    "conclusion", "closing", "endCard", "end",
}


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
        audio = math.ceil(script["measuredDurations"][line["id"]] * FPS)
        line["audioFrames"] = audio
        line["toFrame"] = line["fromFrame"] + audio + TAIL_BUFFER_FRAMES
    # Scene boundaries and the end card are fixed beats; only the clip windows
    # shift by at most a frame when a clip is re-measured.
    script["totalDurationSeconds"] = round(script["totalFrames"] / FPS, 2)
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


def check_standings(script):
    """P = 4 for every club, PTS = 3W + D, GD = GF - GA, sorted."""
    errors = []
    recap = script.get("seasonRecap", {})
    results = recap.get("results", [])
    if [row.get("md") for row in results] != [1, 2, 3, 4]:
        errors.append("seasonRecap must list Matchdays 1-4 in order")
    expected_results = [
        (1, "D", "BULUH FC 1–1 HARIMAU LEMBAH FC"),
        (2, "L", "BULUH FC 1–2 MENARA GADING FC"),
        (3, "D", "BULUH FC 2–2 PADANG LALANG FC"),
        (4, "W", "BULUH FC 1–0 SUNGAI BUNYI FC"),
    ]
    for expected, row in zip(expected_results, results):
        if (row.get("md"), row.get("code"), row.get("fixture")) != expected:
            errors.append(f"Matchday ledger row {expected[0]} is wrong: {row}")

    rows = recap.get("standings", [])
    if len(rows) != 12:
        errors.append(f"standings must have 12 clubs, got {len(rows)}")
    for row in rows:
        if row.get("p") != 4:
            errors.append(f"{row.get('club')}: P {row.get('p')} != 4 entering Matchday 5")
        expected_pts = 3 * row.get("w", 0) + row.get("d", 0)
        if row.get("pts") != expected_pts:
            errors.append(f"{row.get('club')}: PTS {row.get('pts')} != 3W+D {expected_pts}")
        if row.get("w", 0) + row.get("d", 0) + row.get("l", 0) != 4:
            errors.append(f"{row.get('club')}: W+D+L is not 4")
        if row.get("gf", 0) - row.get("ga", 0) != int(str(row.get("gd", "0")).replace("+", "").replace("−", "-")):
            errors.append(f"{row.get('club')}: GD {row.get('gd')} != GF-GA")
    order = sorted(rows, key=lambda r: (-r.get("pts", 0), -int(str(r.get("gd", "0")).replace("+", "").replace("−", "-")), -r.get("gf", 0)))
    if [r.get("club") for r in order] != [r.get("club") for r in rows]:
        errors.append("standings are not sorted by PTS, GD, GF")
    buluh = next((r for r in rows if r.get("club") == "Buluh FC"), None)
    if not buluh or not buluh.get("highlight"):
        errors.append("Buluh FC row must be highlighted")
    elif (buluh.get("pos"), buluh.get("pts"), buluh.get("gd")) != (5, 5, "0"):
        errors.append(f"Buluh row is wrong: {buluh}")

    full_time = script.get("fullTime", {})
    if full_time.get("scoreline") != "BULUH FC 2 – 1 RIMBA RAYA FC":
        errors.append("fullTime.scoreline is wrong")
    after = full_time.get("after", {})
    if (after.get("p"), after.get("pts"), after.get("gf"), after.get("ga"), after.get("gd")) != (5, 8, 7, 6, "+1"):
        errors.append(f"fullTime.after is wrong: {after}")
    if 3 * after.get("w", 0) + after.get("d", 0) != after.get("pts"):
        errors.append("fullTime.after PTS != 3W+D")
    return errors


def check_scorebug(script):
    errors = []
    bug = script.get("scorebug", {})
    events = bug.get("events", [])
    goals = bug.get("goals", [])
    if [e.get("score") for e in events] != ["0 - 0", "0 - 1", "1 - 1", "1 - 1", "1 - 1", "2 - 1", "2 - 1", "2 - 1"]:
        errors.append("scorebug score sequence is wrong")
    if [e.get("clock") for e in events] != ["00:00", "18'", "39'", "46'", "78'", "78'", "90+2'", "FT"]:
        errors.append("scorebug clock sequence is wrong")
    if [g.get("score") for g in goals] != ["0 - 1", "1 - 1", "2 - 1"]:
        errors.append("goal banner sequence is wrong")
    for goal in goals:
        if not (bug.get("appearFrame", 0) <= goal.get("atFrame", -1) <= script["beats"]["fullTime"]):
            errors.append(f"goal banner outside the match: {goal}")
    for previous, following in zip(events, events[1:]):
        if previous.get("toFrame") > following.get("fromFrame"):
            errors.append("scorebug windows overlap")
    # The bug hides only for the half-time whip (halfTime -> secondHalf).
    for previous, following in zip(events, events[1:]):
        if previous.get("toFrame") < following.get("fromFrame"):
            in_half_time = (
                previous.get("toFrame") == script["beats"]["halfTime"]
                and following.get("fromFrame") == script["beats"]["secondHalf"]
            )
            if not in_half_time:
                errors.append("scorebug gap outside the half-time whip")
    return errors


def check_fulltime_toframe(script):
    """fullTime.toFrame must be 2886 (< postMatch 2919) in JSON and JS mirror."""
    errors = []
    expected = 2886
    if script.get("fullTime", {}).get("toFrame") != expected:
        errors.append(f"audio-script.json: fullTime.toFrame {script.get('fullTime', {}).get('toFrame')} != {expected}")
    import re
    for path in (SCRIPT, JS_SCRIPT):
        text = path.read_text(encoding="utf-8")
        m = re.search(r'"fullTime"\s*:\s*\{\s*"fromFrame"\s*:\s*2696,\s*"toFrame"\s*:\s*(\d+)', text)
        if not m or int(m.group(1)) != expected:
            errors.append(f"{path.name}: fullTime.toFrame != {expected}")
    # also ensure < postMatch
    post_match = script.get("beats", {}).get("postMatch", 2919)
    if expected >= post_match:
        errors.append(f"fullTime.toFrame {expected} not < postMatch {post_match}")
    return errors


def check_camera_and_hud(script):
    """Guardrails for the re-render: no Indonesian 'kantung', no Buluh #8,
    and the full-time card must unmount before Rizal's post-match line."""
    errors = []
    mirrors = [SCRIPT, JS_SCRIPT, MD_SCRIPT, PROJECT / "scripts" / "generate_tts.py"]
    for path in mirrors:
        if "kantung" in path.read_text(encoding="utf-8").lower():
            errors.append(f"{path.name}: Indonesian word 'kantung' still present")

    for path in sorted(SCENES.glob("*.js")):
        text = path.read_text(encoding="utf-8")
        if re.search(r"applyBuluhKit\s*\([^)]*?,\s*8\s*\)", text):
            errors.append(f"{path.name}: Buluh FC jersey #8 assigned")
        if re.search(r"\bb8\b", text):
            errors.append(f"{path.name}: Buluh #8 actor still in the scene")

    match = re.search(r"FULL_TIME_HUD_FRAMES\s*=\s*(\d+)", TIMINGS.read_text(encoding="utf-8"))
    if not match:
        errors.append("FULL_TIME_HUD_FRAMES missing from timings.js")
    else:
        unmount = script["beats"]["fullTime"] + int(match.group(1))
        rizal = next((line for line in script["lines"] if line["id"] == "e12_14"), None)
        if not rizal:
            errors.append("e12_14 (Rizal post-match) missing")
        elif unmount >= rizal["fromFrame"]:
            errors.append(
                f"FullTimeStandingsHUD unmounts at {unmount}, not before e12_14 at {rizal['fromFrame']}"
            )

    if script.get("compositionFrames", 0) > HARD_MAX_FRAMES:
        errors.append("durationInFrames breaks the 5400-frame (180s) hard cap")
    return errors


def verify(script):
    errors = []
    lines = script["lines"]
    durations = script.get("measuredDurations", {})
    if sorted(line["id"] for line in lines) != EXPECTED_IDS:
        errors.append(f"line ids are not {EXPECTED_IDS}")
    if script.get("coldOpenFrames") != 0:
        errors.append("Episode 12 must use one continuous timeline (coldOpenFrames = 0)")
    if script.get("hookFrames") != COLD_OPEN_FRAMES:
        errors.append(f"hook must cover the first {COLD_OPEN_FRAMES} frames")
    if lines[0]["fromFrame"] != 0:
        errors.append("the narrator hook must land on frame 0")

    # The six v3 Padang-banter lines keep their exact beloved copy.
    for line in lines:
        if line["id"] in V3_LINES and line["text"] != V3_LINES[line["id"]]:
            errors.append(f"{line['id']} changed the locked v3 line")

    previous = None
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
        if line["fromFrame"] <= line["fromFrame"] - line["gapBefore"] and line["gapBefore"] < 0:
            errors.append(f"{line['id']}: negative gap")
        if previous is not None and line["fromFrame"] < previous["toFrame"]:
            errors.append(f"{line['id']} overlaps {previous['id']}")
        tail = tail_silence(clip)
        if tail < 0.1:
            errors.append(f"{line['id']}: only {tail:.3f}s tail silence (need >= 0.1s)")
        previous = line

    # No dead air: a gap > 0.8s must sit inside a declared action window.
    windows = script.get("actionWindows", [])

    def covered_by_windows(frame):
        return any(w["fromFrame"] <= frame < w["toFrame"] for w in windows)

    for previous, following in zip(lines, lines[1:]):
        gap_start, gap_end = previous["toFrame"], following["fromFrame"]
        if gap_end - gap_start <= 24:
            continue
        # A gap may straddle two adjacent action windows (locker -> pitch).
        if not all(covered_by_windows(frame) for frame in range(gap_start, gap_end)):
            errors.append(f"unscored gap {gap_end - gap_start}f before {following['id']}")

    for beat in EXPECTED_BEATS:
        if beat not in script.get("beats", {}):
            errors.append(f"missing beat {beat}")

    total = script.get("totalFrames")
    if total != script["beats"]["end"]:
        errors.append(f"totalFrames {total} != beats.end {script['beats']['end']}")
    if script.get("compositionFrames") != total + script["coldOpenFrames"]:
        errors.append("compositionFrames mismatch")
    if not (MIN_FRAMES <= script.get("compositionFrames", 0) <= MAX_FRAMES):
        errors.append(
            f"runtime {script.get('compositionFrames')}f outside authorized 125-155s "
            f"({MIN_FRAMES}-{MAX_FRAMES}f)"
        )
    if script.get("compositionFrames", 0) > HARD_MAX_FRAMES:
        errors.append("runtime breaks the 180s hard cap")

    cold = script.get("seasonRecap", {})
    if len(cold.get("results", [])) != 4:
        errors.append("cold-open ledger needs all four Matchday results")
    if not cold.get("fixture"):
        errors.append("cold open must state the Matchday 5 fixture")

    playback = script.get("playback", {})
    if playback.get("tailBufferFrames") != TAIL_BUFFER_FRAMES:
        errors.append("playback.tailBufferFrames mismatch")
    if playback.get("endFadeFrames") != 30:
        errors.append("playback.endFadeFrames must be 30 (1.0s)")

    for sound in script.get("sfxCues", []):
        if not (BEDS / "sfx" / f"{sound['file']}.wav").exists():
            errors.append(f"missing SFX bed {sound['file']}.wav")
    for bed in script.get("audioBeds", {}).values():
        if not (BEDS / bed["directory"] / bed["file"]).exists():
            errors.append(f"missing audio bed {bed['file']}")

    if sum(1 for line in lines if line["speaker"] == "narrator12") < NARRATOR_LINES_MIN:
        errors.append("not enough narrator lines for the narrator/character alternation")
    speakers = {line["speaker"] for line in lines if line["speaker"] != "narrator12"}
    if len(speakers) < 2:
        errors.append("need at least two named characters")

    errors.extend(check_standings(script))
    errors.extend(check_scorebug(script))
    errors.extend(check_camera_and_hud(script))
    errors.extend(check_fulltime_toframe(script))

    # Whole-word linguistic checks (avoid false hits like "ia" inside "Siapa").
    formal = [r"\bia\b", r"\bbeliau\b", r"\bapakah\b", r"\bwalaubagaimanapun\b",
              r"\bmengambil\b", r"\bmenuju\b", r"\bsesungguhnya\b", r"\bpemain kapten\b"]
    indonesian = [r"\bbisa\b", r"\bnggak\b", r"\benggak\b", r"\bbanget\b", r"\bgimana\b",
                  r"\bkalian\b", r"\bteman-teman\b", r"\bay0\b", r"\bayu\b", r"\bpelatih\b",
                  r"\bkiper\b", r"\bgawang\b", r"\barmband\b", r"\bbangku\b", r"\bkantung\b"]
    for line in lines:
        text = (line["text"] + " " + line.get("ttsText", "")).lower()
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
    seconds = script["compositionFrames"] / FPS
    print(f"Episode 12 check OK: {len(script['lines'])} clips, {seconds:.1f}s "
          f"({script['compositionFrames']}f), tail buffer {TAIL_BUFFER_FRAMES}f")
    print(f"Status: {script['status']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
