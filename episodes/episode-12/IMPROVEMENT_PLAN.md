# Episode 12 — Improvement Plan (v10)

> **Status: shipped and re-verified.** `remotion/out/episode-12.mp4` (file stamp Dec 8 00:02) — 1080×1920, 30 fps, **129.71s / 3,891 frames**, H.264 yuvj420p + AAC stereo, 5,575 kb/s total (5,249 video / 317 audio). Re-measured after the fixes: Integrated **−16.5 LUFS**, True Peak **−0.9 dBTP**, `silencedetect n=-40dB:d=1.5` **0 hits**; acceptance stills extracted at 15.0 / 43.7 / 45.0 / 83.0 / 100.0s and passed (see below).
>
> **Correction to v5–v8 (important, P10 contract):** earlier versions called five shots "back-of-player" based on faceless characters' blank white heads. That was wrong. `characters/core/kits.js` draws two different plates: a **front chest print** (`createFrontNameTexture`: outlined name on a transparent card) and a **rear plaque** (`createBackNameTexture`: cream card with a red border). Cropped stills show Rizal #10 at 32s, Azam #7 at 71.6s, Rizal #10 at 84.6s and both speakers at 100.0s all wear the **front print** — they were front-facing all along. Only the 45.0s GOL shot showed the bordered **rear** plaque. P2 is therefore closed with no camera retargeting of those five shots; the camera fix below addresses the one real shot.

## Final rating (verified on the shipped render)

| Dimension | v8 | Now | Basis |
|---|---|---|---|
| Audio master | 9.5 | **9.5** | Re-measured: −16.5 LUFS / −0.9 dBTP, 0 silences at −40dB/1.5s |
| Structure/HUD/subtitles/canon | 9 | **9** | Scorebug clock fixed (v8), verified end-to-end on the shipped render |
| Camera work | 6 | **8.5** | 18' GOL shot shows the scorer front-on with a legible GOL! card (final still 43.7s); the five "back shots" were a misdiagnosis (see correction) |
| Environment polish | 6.5 | **8.5** | Floodlight lamp arrays now face the pitch and glow (final still 83.0s) |
| QA / doc hygiene | 5 | **7.5** | P7 resolved via existing source-of-truth headers; P12 deferred with rationale |
| **Overall as a cinematic short** | **6.5** | **8.5/10** | All measured defects except one hairline artifact are resolved |

**Shipped-render acceptance results:** 43.7s — scorer front-on, `GOL!` and `RIMBA RAYA · 0 - 1` fully legible ✅; 45.0s — no rear plaque in frame (GOL banner mid-fade by design) ✅; 83.0s — lamp grid visibly lit, scorebug `1-1 · 78'` ✅; 100.0s — both speakers still front-facing (no regression) ✅.

## Implemented fixes

### P8 — 18' GOL shot — ✅ fixed (frame-level verified)
`remotion/src/Episode12/scenes/kickoffAndFirstHalfScene.js`, shots `470–600` and `600–BEAT.command`:
- Both now focus **the scorer (`r11`)** with a touchline-side offset and `rotate: false` (deterministic — no ball-follow yaw rotating the subject's back into frame).
- Still at frame **1310** (43.7s, GOL banner at full opacity): scorer front-on, `GOL!` and `RIMBA RAYA · 0 - 1` fully legible.
- Still at frame **1350** (45.0s): no rear plaque in frame. The card is washed out there because `GoalBanner` fades 1343→1353 by design — that fade is intentional, not a defect; the acceptance check is now framed at full-opacity frames.

### P6b — Floodlight heads unlit — ✅ fixed (frame-level verified)
`environments/right-flank-pitch.js` `applyDressing()`:
- Root cause: `stadium.js` `head.lookAt(0,2,0)` aims the head's **+Z** at the pitch, but the lamp/hood arrays are placed at local **−Z** — from every match camera we saw the dark backing, not the emissive lamps.
- Fix: flip those two mesh families (`width === 0.86` lamps, `0.98` hoods) to +Z inside the `Floodlights` group only. Scoped to Episode 12's stage; other episodes' stadium renders untouched.
- Still at frame **2490** (83.0s): the pylon lamp array at frame left is now visibly lit (white grid).

### P2 — Back-of-player shots — ✅ closed (earlier verdicts retracted)
Cropped stills at 32.0s / 71.6s / 84.6s / 100.0s show the transparent front chest print (`RIZAL 10`, `AZAM 7`), not the cream rear plaque. The 60.0s top-down angle reads as a deliberate tactical cutaway. No camera changes to these shots were needed.

### P14 — Scorebug clock — ✅ fixed in v8
Unchanged from the 23:38 render; bug reads `1-1 · 78'` during the winner build-up.

### P7 — Stale docs — ✅ resolved (no edit needed)
`COMPLETION_REPORT.md`, `PRODUCTION_PLAN.md` and `QA_SUMMARY.md` already carry header notes pointing to `audio-script.json` as source of truth and to this file for the shipped 3,891-frame cut. The v3 frame claims below those headers are explicitly marked abandoned. No further edit required.

### P12 — Hairline vertical line at 15.0s — ⏸ deferred (deliberate, low impact)
Cropped still: one faint black diagonal across Azam's raised forearm/torso (an outlined-toon-mesh edge where the arm intersects the shirt) and one faint seam line on the locker-room wall. Fixing means changing the shared outlined-mesh/character material system or locker-room geometry — a cross-episode risk for a sub-pixel artifact in one shot.
- **ponytail:** accepted ceiling — cosmetic hairline in a single locker-room shot. Upgrade path: per-character outline suppression on the forearm mesh, or nudge the offending locker-room plane, only if it becomes visible at full phone size.

## Final verification (executed on the shipped MP4)

```bash
FF=remotion/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe

# identity (expect 3,891 frames / 129.71s)
$FF -i remotion/out/episode-12.mp4 2>&1 | grep -E "Duration|Stream"

# audio (unchanged)
$FF -i remotion/out/episode-12.mp4 -vn -af loudnorm=print_format=summary -f null /dev/null 2>&1 | grep "Input"
$FF -i remotion/out/episode-12.mp4 -vn -af silencedetect=n=-40dB:d=1.5 -f null /dev/null 2>&1 | grep silence

# fixed shots: scorer front-on + glowing lamps + no regression at the old checkpoints
for t in 43.7 45.0 83.0 100.0; do
  $FF -y -ss $t -i remotion/out/episode-12.mp4 -frames:v 1 "out/qa-$t.png"
done
```

Acceptance: frame 43.7 shows a legible GOL! card and the scorer front-on; frame 83.0 shows lit lamp heads; frames 45.0 / 100.0 show no regression.

## Non-goals

- No re-encode/compression changes.
- No runtime, script or canon changes.
- No changes to other episodes' stadium materials.

## Source checks run before render
- `npx tsc --noEmit` — PASS
- `python scripts/check_episode12.py` — PASS (16 clips, 129.7s / 3,891f, tail buffer 10f)
- `node test.mjs` — ALL CHECKS PASSED
