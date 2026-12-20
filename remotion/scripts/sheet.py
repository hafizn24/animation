"""QA contact sheet: sample a rendered episode into a 6x6 grid of thumbnails.

Usage: python scripts/sheet.py out/episode-5.mp4 [out/episode-5-sheet.jpg]
"""
import os
import subprocess
import sys

import imageio_ffmpeg


def main():
    if len(sys.argv) < 2:
        sys.exit("usage: sheet.py <episode.mp4> [sheet.jpg]")
    src = sys.argv[1]
    dst = sys.argv[2] if len(sys.argv) > 2 else os.path.splitext(src)[0] + "-sheet.jpg"
    frames, seconds = imageio_ffmpeg.count_frames_and_secs(src)
    # 36 tiles over the runtime, two columns per second-ish; keeps every beat visible.
    rate = max(0.05, 36.0 / max(1.0, seconds))
    vf = f"fps={rate:.4f},scale=180:320,tile=6x6"
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    r = subprocess.run(
        [ff, "-y", "-i", src, "-vf", vf, "-frames:v", "1", "-q:v", "3", dst],
        capture_output=True, text=True,
    )
    if r.returncode != 0:
        sys.exit(r.stderr[-600:])
    print(f"contact sheet -> {dst} ({frames}f / {seconds:.1f}s)")


if __name__ == "__main__":
    main()
