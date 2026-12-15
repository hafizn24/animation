"""Normalise a rendered episode's loudness in place (EBU R128, -14 LUFS, <= -1.5 dBTP).

Usage: python scripts/normalize_audio.py out/episode-1.mp4

Video is copied; only the AAC track is re-encoded. The bundled imageio-ffmpeg is
used because ffmpeg is not on PATH on the render box. One-pass loudnorm is
dynamic, which also limits the peaks this mix needs: the voice stems already
peak near full scale, so a static gain to -14 LUFS would clip.

The limiter sits at -4.0 dBTP because the AAC encode's true-peak overshoot
varies (measured ~0.3-1.6 dB across Ep16-22); aimed at -1.5 the delivered
file can land above the -1.5 dBTP ceiling (measured 0.3-1.6 dB overshoot).
"""

import os
import subprocess
import sys
from pathlib import Path

import imageio_ffmpeg

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
LOUDNORM = "loudnorm=I=-14:TP=-4.0:LRA=11"


def main():
    if len(sys.argv) != 2:
        raise SystemExit("usage: python scripts/normalize_audio.py <video.mp4>")
    src = Path(sys.argv[1])
    if not src.is_file():
        raise SystemExit(f"missing render: {src}")
    tmp = src.with_name(f"{src.stem}.norm{src.suffix}")
    try:
        subprocess.run(
            [FFMPEG, "-y", "-loglevel", "error", "-i", str(src),
             "-c:v", "copy", "-af", LOUDNORM,
             "-c:a", "aac", "-b:a", "192k", "-ar", "48000", str(tmp)],
            check=True,
        )
        os.replace(tmp, src)
    finally:
        if tmp.exists():
            tmp.unlink()
    print(f"normalized -> {src}")


if __name__ == "__main__":
    main()
