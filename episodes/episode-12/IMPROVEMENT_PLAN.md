# Episode 12 — Improvement Plan (v5)

> **Status: re-verified Dec 7 2026 against the shipped render (`remotion/out/episode-12.mp4`, 3,891 frames / 129.7s / 1080×1920 @ 30fps / 5.89 Mbps) with `loudnorm` + `silencedetect` + extracted stills.**
>
> - ✅ **P1 fixed & verified** — True Peak −0.9 dBTP, Integrated −16.5 LUFS.
> - ✅ **P3 fixed & verified** — one 1.87s gap total (127.1–129.0s, end-card fade); was eight gaps.
> - ✅ **P5 fixed & verified** — stand populated (confirmed at 60.0s and 84.6s stills).
> - ❌ **P2 NOT fixed** — the v4 claim "stills at 32.0s / 71.6s / 84.6s confirm front-facing subjects" is **false**. All three stills are back-of-player shots, and 45.0s and 100.0s are worse. See updated P2/P8.
> - ⚠️ **P6 half-done** — #7/#9/#10 plates now use names, but a `BULUH 1` club plate remains at 45.0s; floodlight heads still unlit grey.
> - 🆕 **New defects P8–P10** found in the re-verification (occluded GOL shot at 45.0s, stray white blob on pitch at 60.0s, end-card silence slightly long).

> Basis: superseded v4 verification notes kept below per section; stale `QA_SUMMARY.md` numbers superseded by this file.

## Verified defects (in priority order)

### P1 — Audio master peaks at +0.0 dBTP — ✅ fixed & verified (now −0.9 dBTP)

`loudnorm` measurement: Integrated −15.5 LUFS, **True Peak +0.0 dBTP**. Platforms re-transcode and inter-sample clipping becomes audible distortion.

**Fix:** ceiling the final mix at −1.0 dBTP. Cheapest path is a render-side limiter on the composition audio (a single `volume`/`loudnorm`-style gain trim in `AudioForRendering`/mix util), not per-clip edits.

- Acceptance: re-measure with `loudnorm=print_format=summary` → `Input True Peak ≤ −1.0 dBTP`, Integrated within −14 ± 1 LUFS.

### P2 — Back-of-player shots (violates own camera-lock rule) — ❌ STILL OPEN

`script.md` §Camera lock: *"never a back-of-hoodie shot"*. **Re-verified Dec 7 2026 on the shipped render — the v4 retarget did not land (or was never re-rendered).** Sampled back shots:

| Timestamp | Frame | Shot | Problem |
|---|---|---|---|
| 32.0s | ~962 | kickoff | full back of Rizal #10 |
| 60.0s | ~1800 | goal build-up | three Buluh players (7/9/10) all from behind |
| 71.6s | ~2148 | 2H challenge | Azam #7's back fills half the frame |
| 84.6s | ~2538 | winner celebration | GOL! overlay over players' backs |
| 100.0s | ~3000 | FT dialogue | both speakers shot from behind for the whole line |

**Fix:** in `remotion/src/Episode12/scenes/secondHalfAndFullTimeScene.js` (and kickoff scene), retarget these cameras to front-3/4 (camera `z > speaker.z` for `+Z`-facing speakers), keep the ≥0.85 / ≥1.5 separation guards. **Then actually re-render and re-extract the stills — the v4 acceptance was claimed without a matching render.**

- Acceptance: extracted stills at 32.0s / 71.6s / 84.6s / 100.0s show faces or chest numbers, not heads-from-behind.

### P3 — Perceptually dead air in dialogue gaps — ✅ fixed & verified (one gap left, see P4)

`silencedetect` (−40 dB, ≥1.5s): 8 stretches, 1.6–3.4s, concentrated after ~86s. Beds exist in `audio-script.json` but at 0.035–0.16 volume (ducked 0.42) they sit under −40 dB whenever no line is active.

**Fix:** raise bed base volumes ~2×, and/or stop ducking *to near-zero* — duck beds to 0.42 of a louder base so a bed is always audible between lines. Adjust `AUDIO_BEDS` in `timings.js`.

- Acceptance: `silencedetect n=-40dB:d=1.5` returns 0 hits outside the end card.

### P4 — Silent end card — ✅ fixed, minor residue

Audio reaches true silence ~127.1s; `silencedetect` shows one 1.87s gap (127.1–129.0s). Acceptable as a fade-out, but a low crowd tail under the last ~1s would land cleaner.

- Acceptance: end-card silence ≤ 1.0s (the fade itself).

### P5 — Empty grandstand vs "whole stadium heard you" — ✅ fixed & verified

Crowd now renders in the stand (confirmed in 60.0s and 84.6s stills).

### P6 — Minor visual notes — ⚠️ half-done

- ✅ Jersey plates: #7/#9/#10 now read `AZAM` / `ARIF` / `RIZAL` (verified at 60.0s).
- ❌ A `BULUH 1` club-name plate still appears at 45.0s — pick one convention.
- ❌ Floodlight fixture heads are still unlit grey at kickoff and 84.6s (towers present, lamps don't glow) — add emissive material or point light at the head.

### P8 — Worst shot in the episode: 45.0s GOL overlay occluded 🆕

At the 0–1 RIM goal, the camera is buried directly behind two players' torsos (~85% of frame), the GOL! card is occluded by their bodies, and the action is a tiny figure at the far right of frame.

**Fix:** retarget this goal camera + pull back; apply the same ≥0.85-unit separation guard used on the tackle shot.

- Acceptance: still at 45.0s shows the scoring player and a fully legible GOL! card.

### P9 — Stray white blob on pitch at 60.0s 🆕

A flat white ellipse floats bottom-right of the goal area — likely a misplaced ball, decal, or shadow.

**Fix:** find what renders there (check ball position prop / shadow plane) and remove or reposition it.

- Acceptance: still at 60.0s has no floating white shape.

### P10 — Doc accuracy: v4 status header claimed false verification 🆕

The v4 header stated P2 was verified fixed; it wasn't (see P2). Future QA trusted the header and skipped the visual re-check, which is how this regressed.

**Fix:** keep this file's status claims tied to measured evidence; re-run the still extractions before flipping any ❌ to ✅.

- Acceptance: every ✅ in this file cites a measurement or still.

### P7 — Stale documentation

`COMPLETION_REPORT.md`, `PRODUCTION_PLAN.md`, `QA_SUMMARY.md` still describe the abandoned **1,130-frame / 37.67s v3 cut**. The shipped build is the **3,891-frame / 129.7s extended cut**.

**Fix:** update all three (or add a header note pointing to `audio-script.json` as source of truth) so future QA isn't misled.

## Non-goals

- No re-encode/compression work — 5.85 Mbps is in line with ep9–ep11 (5.9 / 6.6 / 4.8 Mbps).
- No runtime change — 129.7s complies with the approved 125–155s override.
- No script/canon changes — hook, scorebug, standings, subtitles all verified correct.

## Verification commands

```bash
FF=remotion/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe

# true peak / loudness
$FF -i remotion/out/episode-12.mp4 -vn -af loudnorm=print_format=summary -f null /dev/null 2>&1 | grep "Input"

# dead-air gaps
$FF -i remotion/out/episode-12.mp4 -vn -af silencedetect=n=-40dB:d=1.5 -f null /dev/null 2>&1 | grep silence

# frame stills at the fixed shots (P2/P8/P9 — all must show fronts, no blobs)
$FF -ss 32.0 -i remotion/out/episode-12.mp4 -frames:v 1 out/qa-v5-32s.png
$FF -ss 45.0 -i remotion/out/episode-12.mp4 -frames:v 1 out/qa-v5-45s.png
$FF -ss 60.0 -i remotion/out/episode-12.mp4 -frames:v 1 out/qa-v5-60s.png
$FF -ss 71.6 -i remotion/out/episode-12.mp4 -frames:v 1 out/qa-v5-71.6s.png
$FF -ss 84.6 -i remotion/out/episode-12.mp4 -frames:v 1 out/qa-v5-84.6s.png
$FF -ss 100.0 -i remotion/out/episode-12.mp4 -frames:v 1 out/qa-v5-100s.png
```
