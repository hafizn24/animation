# Episode 12 — Completion Report

**Title:** *Siapa Ketua?* · **Composition:** `Episode12` · **Runtime:** 1,215 frames / 40.5s · **Resolution:** 1080×1920 @ 30fps

## What changed from the failed prototype

1. **Two acts.** The old static locker-room bottle episode is now Act 1 (locker room, frames 75–472) + Act 2 (floodlit right-flank pitch, frames 472–1045), with a new `RightFlankPitchApp` environment that reuses the locked procedural stadium and adds night floodlighting plus a technical area.
2. **UI.** The 4.8s tiny standings card became a 2.5s full-screen centered card filling ~75% of the safe area, with correct Divisyen 5 numbers, the last recorded MD3 scoreline and MD5/MD6 fixture labels. The alert pill is pure white bold on deep crimson `#991B1B`.
3. **Camera.** Every shot is bound to its audio line window + 7-frame tail. Rizal's single stays on his face; Coach is framed front/3-quarter with the armband; Act 2 tracks from in front of the runners; Azam's closing line is a locked front/3-quarter hero push-in, with only one deliberate coach glance AFTER the line.
4. **Audio.** Five new casual-Malay TTS clips with distinct voices, 0.30s synthesis tails + 233ms playback padding, Act 1 locker-room tension bed, Act 2 stadium/scrimmage bed with whistle, footsteps, slide, block and kick SFX, and a 1.0s end fade.
5. **Language.** All machine-translation artefacts removed; see `LINGUISTIC_AUDIT.md`.

## Source-of-truth files

- `episodes/episode-12/script.md` — scene breakdown, HOOK, canon guardrails, camera/audio choreography.
- `episodes/episode-12/audio-script.json` + `audio-script.js` — locked timings (JS is an ESM mirror of JSON).
- `remotion/src/Episode12/timings.js` — derived values; the composition and both scene directors import it.

## Verification

- `python scripts/check_episode12.py` — PASS (5 clips, 7-frame tail, no unscored gap, whole-word Malay checks).
- `npx tsc --noEmit` (scoped to Episode 12 and its imports via `remotion/tsconfig.json`) — PASS.
- Root `node test.mjs` — ALL CHECKS PASSED (existing rig/environment registration intact).
- Stills rendered and visually inspected at the QA timestamps in `script.md`.
- `npm run render:ep12` → `remotion/out/episode-12.mp4`.
