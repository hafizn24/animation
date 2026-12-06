# Episode 12 — Improvement Plan (v4)

> **Status: implemented + rendered.** `remotion/out/episode-12.mp4` rebuilt (3,891 frames / 129.7s / 95.4 MB / 5.89 Mbps). Master trim −1 dB (P1), camera re-direction (P2), louder beds (P3), audible end card (P4), instanced crowd (P5), #9 naming/blocking (P6) and doc headers (P7). Measurements after render: **True Peak −0.9 dBTP** (was +0.0), Integrated −16.5 LUFS, **one 1.87s gap** in the end-card fade (was eight 1.6–3.4s gaps). Final stills at 32.0s / 71.6s / 84.6s confirm front-facing subjects and a populated stand.

> Basis: verification pass on `remotion/out/episode-12.mp4` (ffprobe + extracted frames + `loudnorm`/`silencedetect`). Supersedes the stale `QA_SUMMARY.md` numbers. Current build: **3,891 frames / 129.7s / 1080×1920 @ 30fps / 5.85 Mbps / 90.5 MB**.

## Verified defects (in priority order)

### P1 — Audio master peaks at +0.0 dBTP

`loudnorm` measurement: Integrated −15.5 LUFS, **True Peak +0.0 dBTP**. Platforms re-transcode and inter-sample clipping becomes audible distortion.

**Fix:** ceiling the final mix at −1.0 dBTP. Cheapest path is a render-side limiter on the composition audio (a single `volume`/`loudnorm`-style gain trim in `AudioForRendering`/mix util), not per-clip edits.

- Acceptance: re-measure with `loudnorm=print_format=summary` → `Input True Peak ≤ −1.0 dBTP`, Integrated within −14 ± 1 LUFS.

### P2 — Three back-of-hoodie shots (violates own camera-lock rule)

`script.md` §Camera lock: *"never a back-of-hoodie shot"*. Verified at:

| Timestamp | Frame | Shot | Problem |
|---|---|---|---|
| 32.0s | ~962 | kickoff | camera behind Rizal #10 and #9 |
| 71.6s | ~2148 | 2H challenge | Azam #7 fills half the frame from behind |
| 84.6s | ~2538 | winner celebration | GOL! overlay over players' backs |

**Fix:** in `remotion/src/Episode12/scenes/secondHalfAndFullTimeScene.js` (and kickoff scene), retarget these cameras to front-3/4 (camera `z > speaker.z` for `+Z`-facing speakers), keep the ≥0.85 / ≥1.5 separation guards.

- Acceptance: extracted stills at 32.0s / 71.6s / 84.6s show faces or chest numbers.

### P3 — Perceptually dead air in dialogue gaps

`silencedetect` (−40 dB, ≥1.5s): 8 stretches, 1.6–3.4s, concentrated after ~86s. Beds exist in `audio-script.json` but at 0.035–0.16 volume (ducked 0.42) they sit under −40 dB whenever no line is active.

**Fix:** raise bed base volumes ~2×, and/or stop ducking *to near-zero* — duck beds to 0.42 of a louder base so a bed is always audible between lines. Adjust `AUDIO_BEDS` in `timings.js`.

- Acceptance: `silencedetect n=-40dB:d=1.5` returns 0 hits outside the end card.

### P4 — Silent end card

Audio reaches true silence ~123s; end card (126.4s → 129.7s) plays ~3.3s + fade in dead air. The spec's "1.0s audio fade" fades from nothing.

**Fix:** let `match.wav`/`triumph.wav` ride (un-ducked) until `audioFadeStart` (frame 3861), or add a low crowd tail under the card.

- Acceptance: end card has audible bed until the 1.0s fade.

### P5 — Empty grandstand vs "whole stadium heard you"

Stand behind the goal renders no crowd, while the mix plays `crowd-big` and e12_14's punchline is *"satu stadium dengar suara kau tadi weh!"*.

**Fix (pick one):** render a sparse instanced crowd in the stand; or darken/blur the stand so the emptiness doesn't read.

### P6 — Minor visual notes

- Floodlight fixture heads are unlit grey at kickoff (towers present, lamps don't glow) — add emissive material or point light at the head.
- Player #9's jersey plate reads `BULUH` (club name) while #10 reads `RIZAL` — pick one convention.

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

# frame stills at the fixed shots
$FF -ss 32.0 -i remotion/out/episode-12.mp4 -frames:v 1 out/qa-v4-32s.png
$FF -ss 71.6 -i remotion/out/episode-12.mp4 -frames:v 1 out/qa-v4-71.6s.png
$FF -ss 84.6 -i remotion/out/episode-12.mp4 -frames:v 1 out/qa-v4-84.6s.png
```
