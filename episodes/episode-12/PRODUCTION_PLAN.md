# Episode 12 — *Siapa Ketua?* (v3) — Production Plan

> Status: produced. The source of truth is [`script.md`](./script.md) + [`audio-script.json`](./audio-script.json). This file is a short index.
>
> **Note:** the 1,130-frame / 37.67s runtime in the table below is the abandoned v3 cut. The shipped build is **3,891 frames / 129.7s** (extended full-match cut); see [`IMPROVEMENT_PLAN.md`](./IMPROVEMENT_PLAN.md).

| Field | Value |
|---|---|
| Composition | `Episode12` (`remotion/src/Episode12/`) |
| Resolution / FPS | 1080×1920 / 30 |
| Runtime | 3,891 frames = 129.71s (extended cut) |
| Voices | Coach `voice_2`, Rizal `voice_3`, Azam `voice_5` |
| Subtitles | Dual Malay + English (`Episode5Subtitles`) |
| Ending | Unchanged V2 black `Buluh FC / ─── / EPISOD 12` card, no CTA, 1.0s fade |

## Structure

| Segment | Global frames | Direction |
|---|---|---|
| Recap HUD (V2, untouched) | 0–75 | Full-screen centered DIVISYEN 5 card, high-contrast pill |
| Act 1 — locker room | 75–611 | L1 Coach raises band → L2 Rizal nominates Azam (two-shot) → L3 Azam waves it off (close-up) → L4 Coach lowers band |
| Smash cut | 611–619 | Flash + sharp whistle |
| Act 2 — right flank | 619–990 | Shot A threat (low tracking on RIMBA 11 with ball leading) → Shot B L5 Azam shouts, locked front-3/4 with Rizal midground → Shot C interception + 14f outlet pass → Shot D L6 Azam breather → Coach band-glance + nod |
| End card (V2, untouched) | 990–1130 | Clean title card |

## Non-regression contract

Unchanged from V2: recap and end-card components, `#FFFFFF` on `#991B1B` alert pill, `interpolate()`/`spring()` easing, procedural run/walk interpolation, `RightFlankPitchApp` floodlit environment, `RIMBA 11` away-kit rig, and Coach's gold captain's-band prop. Only the derived beats, six dialogue lines, Act 1 acting beats and the Act 2 camera/choreography were re-directed.

## Audio

`python scripts/generate_tts.py e12_` → six clips. `python scripts/check_episode12.py` verifies 6 clips, **10-frame (333ms) tails**, ≥0.1s real silence, bed/SFX existence, no unscored gap, and whole-word Malay checks. Beds: `locker-room.wav` + `tension-pulse.wav` (Act 1), `match.wav` + whistle/footsteps/slide/block/kick (Act 2), ducked under vocals.

## Render / QA

`npm run render:ep12` → `remotion/out/episode-12.mp4`; `npx tsc --noEmit`; root `node test.mjs`; stills via `scripts/extract_qa_frames.py` at the v3 checkpoints in `script.md`.
