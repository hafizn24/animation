# Episode 12 — Final QA Summary

**Title:** *Siapa Ketua?* · **Output:** `remotion/out/episode-12.mp4` · **1080×1920 / 30fps / 1,215 frames / 40.51s**

## Verification checks

| Check | Command | Result |
|---|---|---|
| Audio script | `python scripts/check_episode12.py` | PASS — 5 clips, 7-frame (233ms) tails, real tail silence ≥0.1s, all SFX/beds exist, no unscored gap, whole-word casual-Malay checks |
| TypeScript | `npx tsc --noEmit` (scoped to Ep12 + imports) | PASS |
| Rig/environment tests | root `node test.mjs` | ALL CHECKS PASSED |
| Render | `npm run render:ep12` | PASS — H.264 + AAC stereo, 40.51s |

## Frame-by-frame visual QA (frames extracted from the final MP4 with `scripts/extract_qa_frames.py`)

| Timestamp | Frame | QA target | Observation | Verdict |
|---|---|---|---|---|
| 00:01.0 | 30 | Recap / standings | Large centered full-screen card (~75% of safe area), `DIVISYEN 5 · MATCHDAY 5`, last recorded MD3 2–2 scoreline, Buluh row highlighted, MD5 vs Rimba Raya + next MD6 Bintang Timur. Lower pill is still easing in at 1.0s (full by ~1.6s). | PASS |
| 00:04.0 | 120 | Coach opens immediately after hook | Active front/3-quarter Coach with gold armband in hand, teammates on bench, no 4s freeze; white-on-crimson alert pill legible. | PASS |
| 00:09.0 | 270 | Rizal midpoint camera | Locked front single on Rizal (#10), dual subtitles readable, no Coach hoodie in frame. | PASS |
| 00:23.3 | 700 | Act 2 action | Floodlit pitch, right-flank touchline + pylon, Rival Rimba Raya #11 with 3D ball, Azam #7 in a low leaning sliding-block pose beside him, turf flecks, Coach on the technical-area bench. | PASS (after re-shoot: players were initially overlapping; lateral slide offset now applied after world-path staging) |
| 00:30.7 | 922 | Final dialogue | `AZAM` hero push-in locked on his **front**/3-quarter face for the whole line; no mid-sentence cut; subtitles unclipped; banner high contrast. | PASS |
| 00:35.2 | 1056 | Deliberate coach cut | One brief post-line cut to Coach at the touchline glancing down at the gold armband in his hand. | PASS |
| 00:39.9 | 1197 | Clean outro | Black `Buluh FC / ─── / EPISOD 12` card, no CTA, 1.0s audio fade already in progress. | PASS |

## Defects found and fixed during QA

1. **Tackle camera too close / subjects clipped** — pulled back to a front-side low angle, then separated the winger and Azam laterally; re-shot frame 700 until both read clearly.
2. **Hero camera behind Azam** — moved the camera to z > player z (in front) and near-axial; frame 922 now shows a clean striped front, not the `AZAM 7` back plaque.
3. **Old tiny/dim recap** — replaced with a 2.5s full-screen centered card; font/table scaled ~2.7×; alert pill changed from red-on-salmon to pure white bold on `#991B1B` with light border and dark text-shadow.
4. **4s silent locker-room gap** — Coach's line now starts at frame 75 (2.5s), 0.5s active beats between lines, scored 9s action sequence between e12_04 and e12_05.
5. **Clipping / hard cut** — 0.30s synthesis tails + 7-frame playback tails on every clip; 1.0s end fade from frame 1185.

## Canon confirmation

Division **5** (Divisyen 5), Matchday **5** of 11 vs **Rimba Raya FC**, next Matchday **6** vs **Bintang Timur FC**; recap uses the last recorded result (MD3 2–2 Padang Lalang) instead of inventing an MD4 scoreline. Debt RM326,500; captaincy vacant; no Buluh player wears the armband; no CTAs.
