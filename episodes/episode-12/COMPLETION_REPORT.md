# Episode 12 — Completion Report (v3 polish)

> **Note:** this report describes the abandoned 1,130-frame / 37.67s v3 cut. The shipped file is the **3,891-frame / 129.7s extended cut** — see `audio-script.json` (source of truth) and `IMPROVEMENT_PLAN.md` for the v4 fixes.

**Title:** *Siapa Ketua?* · **Composition:** `Episode12` · **Runtime:** 3,891 frames / 129.71s (extended cut) · **1080×1920 @ 30fps**

## What changed in v3

1. **Six-line Padang-banter arc** replacing the stiff v2 monologues: Rizal nominates Azam, Azam waves it off ("not the vocal leader type"), then on the pitch he barks orders, wins the ball and drops a casual breather line. Coach's nod at the band answers the title through visual subtext. No `"armband"` in Malay TTS (`kapten` / `lilitan ni`).
2. **TTS + tail padding:** six regenerated clips, three distinct voices, **10-frame (333ms) playback padding** over the generator's 0.30s synthesis tail — fixes the v2 clipped final consonant. Locked audio timeline in `audio-script.json` / `audio-script.js`.
3. **Act 2 re-directed** as a four-shot cause-and-effect chain: low retreating threat tracking on `RIMBA 11` with the ball leading his feet; Shot B locked front-3/4 on Azam with Rizal shifting in the midground; Shot C a clean angled block with a hard ≥0.85-unit separation guard and a 14-frame crisp low-driven outlet pass; Shot D a clean Azam close-up plus a tight front-3/4 Coach band-glance and approving nod.
4. **Kept intact:** V2 recap HUD, V2 end card, white-on-crimson alert pill, smooth easing, procedural run/walk interpolation, floodlit environment and the yellow band prop.

## Verification

- `python scripts/check_episode12.py` — PASS (6 clips, 10f tails, no unscored gap).
- `npx tsc --noEmit` — PASS; root `node test.mjs` — ALL CHECKS PASSED.
- Stills inspected at the v3 QA checkpoints (Act 1 L3, Act 2 L5, tackle impact + 0.5s, L6, Coach reaction, recap and end card).
- `npm run render:ep12` → `remotion/out/episode-12.mp4`.
