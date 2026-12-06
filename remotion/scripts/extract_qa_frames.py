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
    "01.5_recap_subtitle": 45,
    "00.27_kickoff_wide": 820,
    "00.43_rimba_goal": 1300,
    "00.48_azam_callout": 1410,
    "00.49_clean_block": 1470,
    "00.51_pitch_bounds": 1530,
    "00.55_rizal_equaliser": 1668,
    "00.57_celebration": 1710,
    "01.16_cutback": 2500,
    "01.18_winner": 2530,
    "01.31_ft_summary": 2750,
    "01.39_rizal_banter": 2980,
    "01.44_azam_banter": 3130,
    "01.51_coach_band": 3330,
    "01.57_closing": 3480,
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
