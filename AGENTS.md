# AGENTS.md — Buluh FC repository

Season 2 workspace; Episodes 1–20 exist and pass `check` (Ep3/5/6 are the
reference match format). Two products share one asset base: `index.html`
(single-file Three.js viewer, no build) and `remotion/` (episodes,
1080×1920@30). Both import root `characters/`, `scenes/`, `animations/`
directly. Two package roots, no workspace: `npm install` at root,
`npm install --prefix remotion`. `three` is NOT a `remotion/` dependency —
it resolves once from root `package.json` (0.180.0); a second copy under
`remotion/node_modules` breaks rendering.

## Commands (from repo root unless noted)

- `npm run episode -- new N --title "..."` — scaffold episode N (sequential
  from `episodeStart`; `--dry-run` previews). Writes `episodes/episode-N/`,
  `remotion/src/EpisodeN/EpisodeNComposition.jsx`, one `<Composition>` in
  `Root.jsx`, one ledger record.
- `npm run episode -- casual N` — casual-Malay rewrite of hook/lines via
  `ilmu-mini-v3.3`. Run before TTS.
- `npm run episode -- tts N` — generate missing TTS (`ilmu-tts-v2.1`;
  `.env` holds `ILMU_API_KEY` — never echo/commit). Delete `eN_NN.mp3`
  files to redo lines, then `tts N` + `retime N`.
- `npm run episode -- retime N` — measure MP3s, write locked
  `audio-script.js`. Never hand-edit generated files; ANY
  `audio-script.json` edit needs a retime. Retime fails (`IndexError`)
  unless every line's `scene` equals its scene's `n`.
- `npm run episode -- check N` — format/art/canon checker (100% required);
  writes `compliance-report.json`.
- `npm run episode -- still N --frame=F` — one still to `remotion/out/`.
- `npm run episode -- sheet N` — contact sheet from the MP4.
- `npm run episode -- render N` — check → render → normalize (~3–5 min).
- `npm run check` — rig/animation invariants (`animations/check.mjs`).
- `npm test` — contract tests (`remotion/scripts/test.mjs`): sets, rigs,
  presets, viewer sync, CSVs, timings, match-sim determinism, episode
  format scan. Run before stills/render and after shared-code changes.
- `npm --prefix remotion run standings` — regenerate tables (league on).
- `npm --prefix remotion run studio` — preview compositions.
- Serve root over HTTP (`python -m http.server 8000`) for `index.html`;
  `file://` fails. Use `python`, never `python3` (Windows Store stub).
  No lint/typecheck exists — verification is check + tests + stills + QA.

## Create episode N — runbook

1. `new N`, then author `manuscript.md` + `audio-script.json`.
2. `casual N` → `tts N` → `retime N`.
3. Fill ledger `story` + `continuityOpen`, run `check N` to 100%.
4. Add 2–3 `RevealCard` beats (≤ `format.revealSeconds`) + inserts in the
   wrapper; camera overrides live in the script, never the wrapper.
5. Stills, fix framing, `render N`, then QA (below).

Authoring traps:

- Rules live in `season.config.json` — edit it, not the scripts. Features:
  `league` on, `money` off (no ledger CSV yet), `forbiddenLineTerms:
  ["karim"]`. Locked results/table in config + `data/*.csv` — never invent
  scores or opponents.
- Budget ~180 spoken words before TTS (narrator ≈3.48 w/s, dialogue
  ≈2.8 w/s); keep lines short for 1–3-word captions. Forbidden/CTA terms
  are scanned as plain substrings (no word boundaries) — avoid `like`,
  `share`, `follow`, `kongsi`, `langgan`, … anywhere in a line.
- Cast caps (checker-enforced): goal scenes ≤8, match/build-up ≤14 near
  the action only. **Append new cast at the end** of a scene's cast array
  so `ball.events.actor`, `goal.scorer` and `goal.keeper` indices stay
  valid.
- `ball.keys`: 8–14 m/s travel bursts + dwell keys at the receiver's real
  position; every travel start must match the sampled actor position at
  that frame, and every pass needs a `ball.events` contact clip.
  Consecutive goals must differ in both `goalShot` and
  `goalSecondCamera`. Give a departure beat its own scene and drop the
  leaving actor from the next cast.
- `sceneTitle` cards are suppressed on scenes with `hud.scorebug` or
  `hud.standings` — stadium scenes get variety from `openingShot` +
  `openingFrames` instead (only the first line of a scene uses it).
- HUD timing flags live in `episodeTimings.js` (extend there, don't fork):
  `hud.standingsFromLine` holds the table until the line that reads it;
  status-strip cells can switch value via `afterLine`/`afterValue`.

## Architecture contracts

- **Engine:** `remotion/src/shared/TableauDirector.js` is the only scene
  engine (pure `f(frame/30)`); `EpisodeComposition.jsx` is the only
  composition; `episodeTimings.js` derives segments/captions/HUD/SFX/beds
  from the locked script; `shotPresets.js` is the named camera library
  (a preset name works anywhere a camera goes; unknown names throw).
  Extend these shared files — never fork per episode.
- **Wrapper pitfall:** `Root.jsx` imports every wrapper, so one broken
  wrapper fails bundling for ALL episodes while `check N` stays green
  (it doesn't parse JSX). The render call must be
  `<EpisodeComposition episode={N} ... />` — unbraced `episode=N` is
  invalid JSX. First suspect on bundle failure after a green check.
- **Rigs/clips:** `animations/basic-movement.js` holds 29 clock-free clips
  (`sample()` loops wrap, one-shots clamp); preserve `plant()`/
  `flatFoot()` ground contact and complete pose tables. New action clips
  must be added to `ACTION_CLIPS` in `TableauDirector.js`, or the gait
  driver overrides them mid-play. Fixed skeleton `RIG` (HIP_Y 0.62,
  thigh/shin 0.27, ankle 0.08), metre scale, no `group.scale`. Scene
  helpers (`mat`, `box`, `cyl`, `panel`, `makeCanvasTexture`) live in
  `scenes/_kit.js` — import, never copy.
- **Sets (9):** `office`, `dressing`, `stadium`, `boardroom`,
  `training_ground`, `bus`, `mamak`, `press_room`, `away_stadium` — each
  `group/mount/dispose` + `ambience`, `shots[]`, `marks[]`. Add a set
  only after 3+ episodes of reuse, with the same contract + a `sets`
  entry in config. Ground texture panels must sit above slab tops;
  office/dressing walls are single-sided inward panels.
- **Inserts:** full-frame beats use `RevealCard` above the subtitle bar;
  other cards pin top-right (`right: 44`) and must clear the status
  strip (top ~88–175), debt ticker (~210–320) and subtitle bar. Never
  type money amounts into components — pass from script/ledger.

## Cameras (where most visual defects come from)

- Portrait horizontal FOV is only ~28–33°. Before rendering, project the
  cast + ball into every beat camera (NDC) and raycast new presets
  against set geometry. The checker's framing warning is ADVISORY only —
  empty/corner-cropped beats still pass with a WARN, so verify yourself.
- Stadium obstructions: main-stand roof poles at x ±7/±21, z 26.65
  (y 0–7.35), roof slab y 7.55 / z 25.9–34.3, floodlight poles at
  (±40, ±29), ball-stop net x ±42.8 h7. Cameras under the stand roof
  (z > 26, y < 7.5) put a pole dead-centre; behind-goal cameras shoot
  through the ball-stop net.
- Actor `path` endpoints must stay out of every cycling beat camera's
  corridor — a jog-out crossing a lens reads as a cropped giant for a
  beat.
- Ball dwell keys sit at the receiver's feet and are hidden behind the
  body from low cameras — use elevated/bird angles for possession and
  set-piece flight so the ball is visible in transit and at control.
- Goal-close presets frame from the side at ≥3.5 m from `ballFrom`
  (test-enforced); the close segment runs `trackBall: 0`.
- A line's first beat uses its `lineCameras` override; later beats cycle
  `shotList` (adjacent repeats are auto-skipped to the next distinct
  angle — a fallback can silently become a bad camera, so give every
  beat an explicit entry when it matters).

## Render QA on Windows

- ffmpeg/ffprobe are not on PATH; use bundled copies at
  `remotion/node_modules/@remotion/compositor-win32-x64-msvc/`.
  The bundled ffmpeg cannot run `-f null -`; measure loudnorm/
  blackdetect against a scratch wav/mp4 (or `imageio_ffmpeg`'s binary).
- Loudness is post-render only (`normalize_audio.py`, loudnorm −14 LUFS,
  TP −4.0; true peak ≤ −1.5 dBTP required). Never stack normalize
  passes — re-cue and render fresh if true peak fails.
- `render N` overwrites `remotion/out/episode-N.mp4`. If the MP4 is open
  in VLC, the render fails at the final rename — but the frames survive
  in `episode-N.mp4.<uuid>.remotion-in-progress`: ffprobe-verify it,
  faststart-copy into place, normalize, don't re-render. (Close VLC
  before rendering.)
- `blackdetect` should flag at most the end card (~last 2.4 s). `out/`
  is NOT gitignored: delete stills, sheets and `v.*` backups before
  handover, and never stage `out/`.

## Data, canon, git

- Sources of truth: `files/SOURCE_OF_TRUTH.md` (wins over scripts),
  `data/{characters,players,teams,episode-plan}.csv`,
  `episodes/story-compliance.json` (`canon`, `episodes[]`),
  `season.config.json` (machine rules), `PRODUCTION_RULES.md` (craft),
  `ANIMATION_RULES.md` (match/motion rules — read before match work).
- `audio-script.json` is CRLF + 2-space indent. For scripted edits,
  parse → modify → `JSON.stringify(o, null, 2)` with `\n`→`\r\n`:
  untouched regions round-trip byte-identical, keeping diffs reviewable.
- Keep `episodes/story-compliance.json` LF-only (Python text-mode writes
  on Windows convert to CRLF; write with `newline="\n"` or as bytes).
- `check N`/`render N` rewrite the tracked `compliance-report.json`
  (`checkedAt`), so expect modified tracked files after verification.
- Direct commits on `main`, no PR/CI (no CI workflows exist). Commit TTS
  MP3s, locked `audio-script.js`, lockfiles; never `out/`,
  `node_modules/`, `.env`, `__pycache__/`.

## Definition of done

- [ ] `check N` = 100% (no WARNs either — fix framing warnings too)
- [ ] `npm run check` ok if rigs/animations changed; `npm test` passes
- [ ] Final MP4: −14±0.5 LUFS, true peak ≤ −1.5 dBTP, blackdetect clean
      except end card; 1080×1920@30, frame count matches `totalFrames`
- [ ] Stills inspected: frame 0, opening cut, each reveal, each scene
      change, last line, end card (pick frames inside the beat inspected)
- [ ] Cadence ≤2.5 s/angle, captions 1–3 words, no card under the
      status strip / ticker / subtitle bar, no stale inserts
- [ ] `out/` holds only the final `episode-N.mp4`; ledger written
