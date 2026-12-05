"""Extract exact frames from a rendered episode MP4 for visual QA.

Uses the ffmpeg binary bundled with imageio_ffmpeg (no PATH dependency).
    python scripts/extract_qa_frames.py out/episode-12.mp4
"""

import subprocess
import sys
from pathlib import Path

import imageio_ffmpeg

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

FRAMES = {
    "01.0_recap": 30,
    "04.0_coach": 120,
    "09.0_rizal": 270,
    "23.3_tackle": 700,
    "30.7_hero": 922,
    "35.2_coach_glance": 1056,
    "39.9_end": 1197,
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
