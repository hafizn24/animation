"""Extract exact frames from the rendered Episode 12 MP4 for visual QA.

Uses the ffmpeg binary bundled with imageio_ffmpeg (no PATH dependency).
    python scripts/extract_qa_frames.py out/episode-12.mp4
"""

import subprocess
import sys
from pathlib import Path

import imageio_ffmpeg

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

FRAMES = {
    "01.0_recap_ledger": 30,
    "04.0_locker_coach": 220,
    "09.0_locker_azam": 460,
    "28.8_kickoff": 865,
    "32.0_scorebug": 960,
    "43.3_rimba_goal": 1300,
    "48.0_azam_command": 1390,
    "49.4_clean_block": 1470,
    "55.6_rizal_equaliser": 1668,
    "63.8_second_half": 1915,
    "84.0_winner": 2522,
    "89.9_full_time": 2698,
    "97.3_rizal_breather": 2970,
    "109.5_coach_band": 3290,
    "126.4_end_card": 3820,
}


def main():
    video = Path(sys.argv[1] if len(sys.argv) > 1 else "out/episode-12.mp4")
    out_dir = video.parent
    for label, frame in FRAMES.items():
        target = out_dir / f"qa-final-{label}.png"
        cmd = [
            FFMPEG, "-y", "-loglevel", "error", "-i", str(video),
            "-vf", f"select=eq(n\\,{frame})", "-frames:v", "1", str(target),
        ]
        subprocess.run(cmd, check=True)
        print(f"frame {frame:4d} -> {target.name}")


if __name__ == "__main__":
    main()
