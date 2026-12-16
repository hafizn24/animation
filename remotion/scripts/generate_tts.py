"""Generate per-speaker Malay voice lines for one episode.

Usage: python scripts/generate_tts.py ../episodes/episode-1 [--force]
Reads audio-script.json (lines[].ttsText or .text — .text is casual spoken
Malay, rewritten beforehand by casualize_malay.py), synthesizes each
speaker's voice via ilmu.ai TTS (ilmu-tts-v2.1; TTS_MODEL env overrides),
trims leading silence + loudness-norms with ffmpeg, writes
remotion/public/audio/tts/<line-id>.mp3. Skips files that already exist
unless --force. Run retime.py afterwards to lock frames.
"""

import json
import subprocess
import sys
import urllib.request
from pathlib import Path

import imageio_ffmpeg

SCRIPT_DIR = Path(__file__).resolve().parent
ROOT = SCRIPT_DIR.parents[1]
API = "https://api.ilmu.ai/v1/audio/speech"
DEFAULT_MODEL = "ilmu-tts-v2.1"
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()


def load_env():
    env = {}
    for line in (ROOT / ".env").read_text(encoding="utf-8").splitlines():
        if "=" in line and not line.strip().startswith("#"):
            k, v = line.split("=", 1)
            env[k.strip()] = v.strip().strip("\"'")
    if not env.get("ILMU_API_KEY"):
        raise SystemExit("ILMU_API_KEY missing from repo-root .env")
    return env


def synthesize(env, text, voice, speed, destination):
    payload = json.dumps({
        "model": env.get("TTS_MODEL") or DEFAULT_MODEL,
        "input": text,
        "voice": voice,
        "language": "ms",
        "speed": speed,
        "response_format": "mp3",
    }).encode("utf-8")
    request = urllib.request.Request(
        API, data=payload,
        headers={"Authorization": f"Bearer {env['ILMU_API_KEY']}", "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(request, timeout=180) as response:
        raw = response.read()
    tmp = destination.with_suffix(".raw.mp3")
    tmp.write_bytes(raw)
    # Leading silence only (never trim the tail — final consonants matter),
    # short real-silence pad, loudnorm. Same contract as the Ep8-12 pipeline.
    filt = ("silenceremove=start_periods=1:start_duration=0.02:start_threshold=-45dB,"
            "loudnorm=I=-14:TP=-3:LRA=11,apad=pad_dur=0.15")
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", str(tmp), "-af", filt,
                    "-ar", "44100", "-b:a", "160k", str(destination)], check=True)
    tmp.unlink(missing_ok=True)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    force = "--force" in sys.argv
    ep_dir = Path(args[0]).resolve() if args else ROOT / "episodes/episode-1"
    script = json.loads((ep_dir / "audio-script.json").read_text(encoding="utf-8"))
    cast = script.get("cast") or {"narrator": script["narrator"]}
    out_dir = SCRIPT_DIR.parent / "public/audio/tts"
    out_dir.mkdir(parents=True, exist_ok=True)
    env = load_env()
    print(f"tts model: {env.get('TTS_MODEL') or DEFAULT_MODEL}")
    for line in script["lines"]:
        dest = out_dir / f"{line['id']}.mp3"
        if dest.exists() and not force:
            print(f"skip {dest.name}")
            continue
        text = line.get("ttsText") or line["text"]
        print(f"tts  {line['id']}: {text[:60]}...")
        voice = cast[line.get("speaker", "narrator")]
        synthesize(env, text, voice["voice"], voice["speed"], dest)
    print(f"done -> {out_dir}")


if __name__ == "__main__":
    main()
