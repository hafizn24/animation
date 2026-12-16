"""Rewrite an episode's Malay lines into casual spoken Malay with ilmu-mini-v3.3.

Usage: python scripts/casualize_malay.py ../episodes/episode-1 [--dry-run] [--force]
Via the episode CLI: npm run episode -- casual N [--dry-run|--force]

ilmu-mini-v3.3 is a chat/LLM model, not a TTS model (the speech endpoint
rejects it): it drafts the script, ilmu-tts-v2.1 still speaks it. Rewrites
hook.text and lines[].text in audio-script.json in place (that text drives
both captions and, unless ttsText overrides it, the TTS input). Stamps
casualizedWith and refuses a second pass without --force so slang cannot
creep further on every run. Run generate_tts.py afterwards.
"""

import json
import sys
import urllib.error
import urllib.request
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
ROOT = SCRIPT_DIR.parents[1]
API = "https://api.ilmu.ai/v1/chat/completions"
DEFAULT_MODEL = "ilmu-mini-v3.3"

SYSTEM = (
    "Anda penulis skrip Bahasa Melayu. Tulis semula teks dalam Bahasa Melayu santai "
    "yang dituturkan: kontraksi tak/dah/nak/macam/diorang, partikel lah/kan/pun "
    "di tempat yang natural, ayat pendek. Tatabahasa mesti betul — imbuhan dan "
    "susunan ayat jelas, bukan rojak. Kekalkan makna, semua nama pasukan/orang, "
    "dan semua angka/skor persis seperti asal. Jangan tambah "
    "maklumat baharu dan jangan buang isi penting. Panjang lebih kurang sama "
    "seperti asal. Balas dengan teks yang ditulis semula sahaja, tanpa "
    "penjelasan, tanpa tanda petik di hujung."
)


def load_env():
    env = {}
    for line in (ROOT / ".env").read_text(encoding="utf-8").splitlines():
        if "=" in line and not line.strip().startswith("#"):
            k, v = line.split("=", 1)
            env[k.strip()] = v.strip().strip("\"'")
    if not env.get("ILMU_API_KEY"):
        raise SystemExit("ILMU_API_KEY missing from repo-root .env")
    return env


def rewrite(env, model, text):
    payload = json.dumps({
        "model": model,
        "messages": [
            {"role": "system", "content": SYSTEM},
            {"role": "user", "content": f"Tulis semula dalam Melayu santai:\n{text}"},
        ],
        "temperature": 0.3,
    }).encode("utf-8")
    request = urllib.request.Request(
        API, data=payload,
        headers={"Authorization": f"Bearer {env['ILMU_API_KEY']}", "Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(request, timeout=120) as response:
            data = json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as err:
        raise SystemExit(f"HTTP {err.code}: {err.read().decode('utf-8', 'replace')[:300]}")
    out = data["choices"][0]["message"]["content"]
    return " ".join(out.split()).strip("\"'").strip()


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    dry_run = "--dry-run" in sys.argv
    force = "--force" in sys.argv
    ep_dir = Path(args[0]).resolve() if args else ROOT / "episodes/episode-1"
    script_path = ep_dir / "audio-script.json"
    script = json.loads(script_path.read_text(encoding="utf-8"))
    if script.get("casualizedWith") and not force and not dry_run:
        raise SystemExit(
            f"already casualized with {script['casualizedWith']} — re-run with --force to redo"
        )

    env = load_env()
    model = env.get("SCRIPT_MODEL") or DEFAULT_MODEL
    targets = []
    if script.get("hook", {}).get("text"):
        targets.append(("hook", script["hook"]["text"]))
    targets += [(l["id"], l["text"]) for l in script["lines"] if l.get("text")]

    # Rewrite everything before touching the file: a failed call leaves
    # audio-script.json exactly as it was.
    rewritten = {}
    for key, text in targets:
        new = rewrite(env, model, text)
        if not new:
            raise SystemExit(f"empty rewrite for {key} — file unchanged")
        rewritten[key] = new
        print(f"{key}: {text}\n  -> {new}")

    if dry_run:
        print(f"dry run — {script_path} unchanged (model {model})")
        return
    if script.get("hook", {}).get("text"):
        script["hook"]["text"] = rewritten["hook"]
    for line in script["lines"]:
        if line["id"] in rewritten:
            line["text"] = rewritten[line["id"]]
    script["casualizedWith"] = model
    script_path.write_text(
        json.dumps(script, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    print(f"done -> {script_path} (casualizedWith {model})")


if __name__ == "__main__":
    main()
