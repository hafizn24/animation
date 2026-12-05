# Episode 12 — *Siapa Ketua?* — Production Plan

> **Status:** Produced. Source of truth is [`script.md`](./script.md) + [`audio-script.json`](./audio-script.json); this file is a short index, not a second script.

| Field | Value |
|---|---|
| Composition | `Episode12` (`remotion/src/Episode12/`) |
| Resolution / FPS | 1080×1920 / 30 |
| Runtime | 1,215 frames = 40.5s (Divisyen 5, Matchday 5 of 11 vs Rimba Raya FC) |
| Voices | Coach `voice_2`, Rizal `voice_3`, Azam `voice_5` — three named voices, no narrator VO |
| Subtitles | Dual Malay + English via `Episode5Subtitles` |
| Ending | Hard cut to `Buluh FC / ─── / EPISOD 12`, no CTA, 1.0s audio fade |

## Two-act layout

| Act | Global frames | Set | Camera rule |
|---|---|---|---|
| Hook | 0–75 | Full-screen DIVISYEN 5 standings/scoreline card | 2.5s only; no silent wait |
| Act 1 | 75–472 | Locker room (enhanced) — Coach holds gold armband, 2 seated teammates | Shots bound to each line window + 7-frame tail; Rizal front/3-quarter throughout his line |
| Act 2 | 472–1045 | Floodlit right-flank pitch — Rimba Raya #11, ball, Azam #7 sliding block, Coach on touchline | Wide→medium tracking, low-angle front impact + shake, then hero push-in locked on Azam |
| Outro | 1045–1215 | 1s Coach glance at armband, then black title card | Clean end frame, no CTA |

## Canon lock

Divisyen 5 (never Division 8). Last **recorded** result = Matchday 3, Buluh FC 2–2 Padang Lalang FC; Matchday 4 has no recorded result, so the recap shows locked after-Matchday-3 standings verbatim. Next: Matchday 6 vs Bintang Timur FC. Debt RM326,500 unchanged; captaincy vacant; Karim never appears; no player wears the armband.

## Audio workflow

`python scripts/generate_tts.py e12_` from `remotion/` → five clips with 0.30s synthesis tails. `python scripts/check_episode12.py` verifies lengths, 7-frame (233ms) playback tails, SFX/bed existence, no unscored gaps and whole-word casual-Malay checks. Beds: `locker-room.wav` + `tension-pulse.wav` (Act 1), `match.wav` + whistle/footsteps/slide/block/kick (Act 2), ducked under dialogue.

## Render / QA

`npm run render:ep12` → `remotion/out/episode-12.mp4`. Checks: `npx tsc --noEmit`, root `node test.mjs`, `python scripts/check_episode12.py`, and still-frame extraction at the QA timestamps listed in `script.md`.
