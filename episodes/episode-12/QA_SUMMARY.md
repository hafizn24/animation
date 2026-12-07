# Episode 12 — v3 QA Summary

> **Note:** checkpoints below refer to the abandoned 1,130-frame cut. The shipped file is **3,891 frames / 129.7s**; the v4 verification fixes are tracked in [`IMPROVEMENT_PLAN.md`](./IMPROVEMENT_PLAN.md).

**Output:** `remotion/out/episode-12.mp4` · 1080×1920 / 30fps · 3,891 frames / 129.71s (source of truth: `audio-script.json` + `IMPROVEMENT_PLAN.md`)

## Checks

| Check | Result |
|---|---|
| `python scripts/check_episode12.py` | PASS — 6 clips, 10f (333ms) tails, real tail silence ≥0.1s, all beds/SFX present, no unscored gap |
| `npx tsc --noEmit` | PASS |
| `node test.mjs` | ALL CHECKS PASSED |
| Render | PASS — H.264 + AAC stereo |

## Visual QA (stills rendered from the composition at v3 checkpoints)

| Frame | Check | Verdict |
|---|---|---|
| 30 | V2 recap card unchanged; Divisyen 5, MD3 scoreline, MD5/MD6 labels | PASS (v3-era checkpoint, superseded by 3,891-frame cut) |
| 388 (Act 1 L3) | Azam close-up in the locker room waving off the captaincy; dual subtitles | PASS |
| 712 (Act 2 L5) | Azam clearly on screen, front 3/4, pointing, Rizal in midground; no empty turf | PASS |
| 770 (tackle impact) | Azam #7 and RIMBA 11 side by side, front-3/4, ≥0.85-unit separation, ball at feet | PASS |
| 784 (+0.5s) | Azam's angled block/recovery, turf flecks, ball driven upfield ahead of the play | PASS |
| 902 (Act 2 L6) | Clean Azam medium close-up, 3/4 to camera, opponent clear | PASS |
| 972 (Coach reaction) | Tight front-3/4 Coach looking down at the yellow band in his hand | PASS |
| 1110 | V2 `Buluh FC / EPISOD 12` end card unchanged | PASS |

## Defects found and fixed during v3 QA

1. **Act 2 rendered only the night sky** — derived beat fields (`fromFrame`/`toFrame`) were undefined on the line-window helper, producing NaN camera keys and NaN actor positions. Fixed by exposing and using `start`/`end` consistently; verified the set and rigs render.
2. **Shot B pointed at the technical area** — camera targets now follow Azam's world path; he and Rizal both read in the 9:16 frame.
3. **Tackle lost Azam at the frame edge** — widened/retargeted Shot C and added an explicit ≥0.85-unit centre-distance guard.
4. **Pitch too dark to read** — raised floodlight/ambient levels while keeping the night look.
5. **Tail padding** — increased from 7 to 10 frames to kill the 00:05 clipped consonant.

## Canon

Divisyen 5, MD5 vs Rimba Raya FC, next MD6 Bintang Timur FC; last recorded result MD3 2–2 Padang Lalang. Debt RM326,500; captaincy vacant; no Buluh player wears the band; no CTAs.
