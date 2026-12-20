# AGENTS.md — Buluh FC repository

Season 2 workspace; Episodes 1–20 exist and pass `check` (Ep3/5/6 are the
reference match format). Two products share one
asset base: `index.html` (single-file Three.js viewer/workbench, no build) and
`remotion/` (Remotion episodes, 1080×1920@30). Both import root `characters/`, `scenes/`,
`animations/` directly. Two package roots, no workspace: `npm install` at the root and
`npm install --prefix remotion`.

## Season config (single source of truth for rules)
`season.config.json` at the repo root drives the tooling. Edit it, not the scripts:
- `club`, `season`, `title`, `episodeStart`, `episodesDir`, `ledger`.
- `format`: fps, aspect, runtimeSeconds, narrationShare, speakers, coreSpeakers,
  maxGuestLines, subtitleLanguage, hookMaxSeconds, firstCutMaxSeconds, maxLineSeconds,
  noCta, castKinds, sets, listeningKinds, goal geometry (ballRadius, goalLineX, netBackX,
  goalWidth, goalHeight); pacing/HUD keys cutCadenceSeconds, minShotList, cutWhoosh,
  goalMaxCutSeconds, captions {mode, maxWords}, statusStrip, revealSeconds.
- `voices`: TTS voice/speed/label per speaker id.
- `features`: `league` (fixtures + table checks), `money` (debt ledger checks),
  `forbiddenLineTerms` (regex list banned from any line).
- `league`: division, matches, fixtures, expectedTable, standings, lockedResults.
- `money`: ledgerCsv.

When a feature is off, its data files and checks are skipped. Switch a feature on only
with its data in place.

## Commands (from repo root unless noted)
- `npm run episode -- new N --title "..."` — scaffold episode N (sequential from
  `episodeStart`; `--dry-run` previews). Writes `episodes/episode-N/{manuscript.md,
  audio-script.json, audio-script.js}`, `remotion/src/EpisodeN/EpisodeNComposition.jsx`,
  one `<Composition>` in `remotion/src/Root.jsx`, and one record in
  `episodes/story-compliance.json`.
- `npm run episode -- casual N [--dry-run|--force]` — rewrite `hook.text` + `lines[].text`
  in `audio-script.json` into casual spoken Malay via `ilmu-mini-v3.3` (chat model; stamps
  `casualizedWith`). Run before TTS; register rules in `PRODUCTION_RULES.md` Audio.
- `npm run episode -- tts N` — generate missing TTS lines (`ilmu-tts-v2.1` via ilmu.ai,
  `.env` holds `ILMU_API_KEY`; never echo or commit it). Delete the `eN_NN.mp3` files to re-do
  lines, then run `tts N` and `retime N` (only the deleted lines are regenerated).
- `npm run episode -- retime N` — measure MP3s and write the locked `audio-script.js`.
  Never hand-edit generated files; any `audio-script.json` edit needs a retime. Every scene
  needs at least one line and each line's `scene` must equal the scene's `n`, or retime
  fails (`IndexError`).
- `npm run episode -- check N` — format + art + canon checker; writes
  `compliance-report.json`.
- `npm run episode -- still N --frame=N` — one still to `remotion/out/`.
- `npm run episode -- render N` — check → render → `normalize_audio.py` (~3–5 min).
- `npm run check` — animation/rig invariant check (`node animations/check.mjs`).
- `npm test` — fast contract tests (`remotion/scripts/test.mjs`): sets, rigs, shot presets,
  viewer (`index.html`) sync, data CSVs, shared timings, match-sim determinism,
  episode format scan (match cast ≤14, goal cast ≤8, close cameras ≥3.5 m from
  `ballFrom`). Run before stills/render.
- `npm --prefix remotion run standings` — regenerate tables (only when
  `features.league` is on).
- `npm --prefix remotion run studio` — preview compositions.
- Serve root over HTTP (`python -m http.server 8000`) to open `index.html`; `file://` fails.

Use `python`, never `python3` (Windows Store stub). No lint or typecheck exists;
verification is `npm run check` + the episode checker + stills + render QA.

## Render QA on Windows
- ffmpeg/ffprobe are not on PATH; use the bundled copies at
  `remotion/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe` and `ffprobe.exe`.
- The bundled ffmpeg cannot run `-f null -` ("Automatic encoder selection failed"). Measure
  loudnorm/blackdetect with `python` + `imageio_ffmpeg` (ffmpeg binary from
  `python -c "import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())"`) or write to a
  scratch file.
- `render N` overwrites `remotion/out/episode-N.mp4`. Keep the previous cut by copying it to
  `remotion/out/episode-N-v.K.mp4` first — but delete `episode-N-v.*.mp4` backups and
  `episode-N-frame-*.png` stills before handover: end product only, and `out/` is NOT
  gitignored (never stage it).
- Review with `npm run episode -- still N --frame=F` (writes
  `remotion/out/episode-N-frame-F.png`). Check frame 0, the opening cut, each reveal card,
  each scene change, the last line and the end card before a full render. Long lines split
  into beats, so pick a frame inside the beat you mean to inspect (a line's first beat is
  its `lineCameras` override; later beats cycle `shotList`).

## Sources of truth
- Story, characters, canon, open threads: `files/SOURCE_OF_TRUTH.md` (written; wins over
  any script — Divisyen 4, 11 matchdays, top 2 promoted, no money ticker, no Karim/peguam).
  `data/{characters,players,teams,episode-plan}.csv` hold the machine-readable version.
- Episode ledger: `episodes/story-compliance.json` (`canon`, `episodes[]`).
- Rules: `season.config.json` (machine) and `PRODUCTION_RULES.md` (craft).
- Match & 3D animation rules: `ANIMATION_RULES.md`.

## Shared contracts (both products depend on them)
- 5 rigs: `YoungOwnerApp`, `CoachApp`, `BuluhPlayerApp(scene=null, number=7, kit=null)`,
  `PeguamApp` (suit, `characters/peguam.js`), `ExecApp` (exec/media, `characters/exec.js`, kind `exec`). Each: `group`, `parts`, `setPose(name)`,
  `update(t)`, `mount(scene, {position, rotationY, scale})`, `dispose()`. Skeleton is
  fixed: `HIP_Y 0.62`, thigh/shin `0.27`, ankle `0.08` (`RIG` in
  `animations/basic-movement.js`); joints `head, torso, hips, left/rightArm,
  left/rightForearm, left/rightLeg, left/rightShin, left/rightFoot` + `parts.root`.
  Metre scale, no `group.scale`. Faceless Roblox blocks — body language carries emotion.
- `animations/basic-movement.js`: 23 clips, clock-free, `sample(name, t)` (loops wrap,
  one-shots clamp), complete pose tables, `blend`, `apply`, `reset`. Preserve
  `plant()`/`flatFoot()` ground contact. Verify with `npm run check`.
- Scene helpers (`mat`, `box`, `cyl`, `panel`, `makeCanvasTexture`) live in `scenes/_kit.js`
  — import them, never copy them into a new set.
- 9 sets: `office` (`scenes/young-owner-office.js`), `dressing`
  (`scenes/dressing-room.js`), `stadium` (`scenes/local-small-stadium.js`), `boardroom`
  (`scenes/boardroom.js`), `training_ground` (`scenes/training-ground.js`), `bus`
  (`scenes/team-bus.js`), `mamak` (`scenes/mamak.js`), `press_room` (`scenes/press-room.js`),
  `away_stadium` (`scenes/away-stadium.js`). Each
  `group/mount/dispose` + `ambience {background, fog}`, `shots[] {name, position,
  target, fov}`, `marks[] {name, position:[x,z], rotationY}`. 1 unit = 1 m. Office/
  dressing walls are single-sided inward panels; keep exterior cameras working. Stadium
  nets are `LineSegments` grids. Ground texture panels must sit above slab tops or the
  slab buries the pitch (away-stadium bug). Both stadium sets expose pure
  `setNetImpact(impactPos, dt, dir)` + `setCrowdExcitement(dt, team)` and read
  `setOptions.score: [home, away]`. Add a new set only after 3+ episodes of reuse; a new set
  needs the same contract and a `sets` entry in `season.config.json`.
- `boardroom` props carry Ep1/Ep11/Ep20 story beats: blue dossier with the printed target
  sheet (`SASARAN MUSIM 2026 / DIVISYEN 3`), red dossier, loose paper, gold nameplate.
  `setOptions: { night: true }` dims the pendants and lets the floodlit window key a night
  scene; the window texture is drawn with floodlights, stand and striped pitch, so frame it
  from ~1–2 m back (`boardroom.windowStadium`), not flush against the glass.
- Viewer: repeats one-shot clips in preview; exports use `sample()` clamp semantics.
  Keep its clip list derived from `MOVE.CLIPS`.
- Shared audio: `remotion/public/audio/bgm` and `/sfx` are kept. Episode TTS lives in
  `remotion/public/audio/tts/` (generated, committed with each episode).

## Remotion engine
- `remotion/src/shared/TableauDirector.js` — the only scene engine: pure `f(frame/30)`,
  set + shot/custom camera + cast in held clips, slow push (`push`, negative pulls back),
  lateral `drift` in metres, optional goal beat, waypoint `path` + speed-driven
  `idle`/`walk`/`run` with stride-sync and `MOVE.blend` transitions, unified
  `ball.keys` build-up into `goal`, distance-based `computeShotFrames` flight,
  parabolic ball physics, staggered post-goal reactions, `trackBall` camera and
  micro-shake. Optional deterministic `matchSim` (see `matchSim.js`, pre-baked
  at `dt = 1/30` in `createTableau()`); full rules in `ANIMATION_RULES.md`.
- `remotion/src/shared/EpisodeComposition.jsx` — the only composition: segments from
  `shared/episodeTimings.js`, inserts, hook, status strip, scorebug, debt ticker,
  standings, safe area, chunk captions, cut flash, end card, SFX, voice lines, beds.
- `remotion/src/shared/episodeTimings.js` — derives everything from the locked script:
  SEGMENTS (fast-cut beats: long lines split into equal angles <= `format.cutCadenceSeconds`
  that cycle `shotList`; `lineCameras` override), `CUTS` + whoosh SFX, `CAPTION_CHUNKS`
  (<= `format.captions.maxWords` words), `STATUS_CELLS`, goal beats
  (kick → net → second camera → optional close third), scorebug/standings/debt windows,
  BGM beds, `crowdPulse` cheer cue and `kickoffWhistle` cue. Extend flags here, not by
  forking per episode.
- `remotion/src/shared/Subtitles.jsx` — chunk captions (reference style) with legacy
  full-line plate fallback (`format.captions.mode = 'line'`). The dialogue speaker chip
  stacks above the caption plate (flex column), never beside it.
- `remotion/src/shared/StatusStrip.jsx` — top HUD strip of 2–4 cells from timings.
- `remotion/src/shared/RevealCard.jsx` — shared full-frame paper reveal beat (offer,
  letter, statement, table). Centered document, 2–3 s max, amount passed as a prop.
- `remotion/src/shared/shotPresets.js` — named camera library. A scene spec accepts a
  name (`'office.wide'`) anywhere a camera goes; unknown names throw. Add new names here.
  Boardroom presets added for Ep1: `boardroom.ownerAlone`, `boardroom.windowStadium`,
  `boardroom.targetSheet`, `boardroom.folderClose` (all clear of the speakerphone pod at
  `(0, 0.83, -2.0)`). Scorer close presets (`*Close`, `goalCloseCamera`) must frame from
  the side at ≥3.5 m from `ballFrom` (test-enforced): behind-goal cameras at fov ~32 put
  the keeper/scorer's back in the whole portrait frame, and the close segment runs
  `trackBall: 0` so it never aims at the settled ball.
- Episode wrapper (`remotion/src/EpisodeN/EpisodeNComposition.jsx`) is thin: it only
  wires episode-specific inserts (`INSERTS` with `{key, from, durationInFrames, node}`)
  and any per-line camera overrides live in the script, not the wrapper. The render call
  must be `<EpisodeComposition episode={N} timings={timings} inserts={INSERTS} />` —
  unbraced `episode=N` is invalid JSX. `Root.jsx` imports every wrapper, so one broken
  wrapper fails bundling for **all** episodes; `check N` only validates the script/data
  and still passes (it does not parse JSX), so a failed bundle after a green check points
  here first.
- Insert cards: full-frame story beats use `RevealCard` centered above the subtitle
  bar; other cards are 2D, fixed to the frame, top-right by convention (`right: 44`). Keep
  them clear of the status strip (top ~88–175), debt ticker (~y 210–320) and subtitle
  bar (bottom third). Never type money amounts into a component; pass them from the
  script/ledger.
- `three` is NOT a `remotion/` dependency: it resolves once from the root
  `package.json` (0.180.0). A second copy under `remotion/node_modules` breaks rendering.
- Loudness is post-render only (`normalize_audio.py`, loudnorm −14 LUFS, TP −4.0).
  Never stack normalize passes; re-cue and render fresh if the true peak fails.
- Scene frames are contiguous, so `blackdetect` should flag only the end card (~last
  2.4 s). Beds stop with their scene; the last one must reach `EPISODE_FRAMES`.

### Create episode N — runbook
1. `npm run episode -- new N --title "..."` (sequential; `--dry-run` previews).
2. Author `manuscript.md` + `audio-script.json`: lines (`speaker`), cast, scenes with
   curated `shotList` (≥ `format.minShotList`, 3 angles; beats auto-cut every ≤ 2.5 s),
   optional `push`/`drift`, `trackBall`, `shake`, `matchSim`, `crowdPulse`,
   `kickoffWhistle`, actor `path`/`faceBall`, `hud` flags (`debt`, `scorebug`, `standings`), optional
   `statusStrip.cells`, goal specs (`scorer`, `atLocalFrame`, `ballFrom`, `ballTo`,
   `goalShot`, `goalSecondCamera`, optional `goalCloseCamera` + `goalCloseFrames`),
   `scoreEvents` (0-0 first, one per goal), `clubKits`, per-scene `setOptions` (e.g.
   `{night: true}` on boardroom, `score: [home, away]` on stadium sets) and `bed`
   (e.g. `'night'`). Match format (see `ANIMATION_RULES.md`): goal cast ≤8, match
   cast ≤14 near the action only; `ball.keys` as 8–14 m/s travel bursts + dwell
   keys at receivers; consecutive goals must differ in both `goalShot` and
   `goalSecondCamera` (checker-enforced). Give a departure beat its own
   scene and drop the leaving actor from the next scene's cast (Ep1 scenes 4–6: Daniel in
   scene 4, owner only in scenes 5–6). Budget words before TTS: aim
   ~180 spoken words; narrator ≈3.48 w/s, dialogue ≈2.8 w/s. Keep lines short so captions
   chunk at 1–3 words. Checker traps: forbidden terms are scanned as plain regex
   substrings (no word boundaries); avoid CTA substrings (`like`, `share`, `follow`,
   `kongsi`, `langgan`, …) in lines.
3. `npm run episode -- casual N` (casual-Malay rewrite), then `tts N`, then `retime N`.
4. Fill `story` + `continuityOpen` in the ledger, then `npm run episode -- check N`.
5. Add 2–3 full-frame `RevealCard` beats (≤ `format.revealSeconds`) and any other
   episode inserts in `remotion/src/EpisodeN/`.
6. `npm run episode -- still N --frame=N` and check framing before video.
7. `npm run episode -- render N`.

## Definition of done
- [ ] `npm run episode -- check N` = 100%.
- [ ] Final MP4 ≈ −14 LUFS (measure with loudnorm analysis), true peak ≤ −1.5 dBTP,
      `blackdetect` clean except the end card.
- [ ] `npm run check` ok if rigs/animations changed.
- [ ] Stills at frame 0, opening cut, every key beat, reveal cards, last line, end card.
- [ ] Cut cadence passes (new angle every ≤ 2.5 s), captions chunk at 1–3 words,
      status strip visible above scorebug/ticker.
- [ ] No old episode insert left in, and no card under the status strip, debt ticker or
      subtitle bar.
- [ ] `remotion/out/` holds only the final `episode-N.mp4` for this episode (stills and
      `v.*` backups deleted).
- [ ] Ledger `story` + `continuityOpen` written for the next episode.

## Data files (`data/`)
- Current flags: `features.league` on, `features.money` off (no ledger CSV yet),
  `forbiddenLineTerms: ["karim"]`. Absolute and final table are already locked here —
  never invent scores/opponents; episodes must match them.
  - `league.fixtures` (`data/fixtures.csv`): `matchday,team_a,team_b,score_a,score_b,note`.
  - `league.expectedTable` (`data/expected-league-table.csv`):
    `pos,club,p,w,d,l,gf,ga,gd,pts`.
  - `league.standings` output: `remotion/src/data/standings.json`, regenerated by
    `npm --prefix remotion run standings` after any data change.
  - `league.lockedResults`: `[{matchday, opponent, gf, ga}]` asserted by
    `build-standings.mjs`.
  - `money.ledgerCsv` (only when money is enabled): `step,episode,event,change_rm,
    running_balance_rm,notes`; rows are audited history — add rows, never edit event
    rows; an obsolete projection row is narrowed and re-noted, not deleted.

## Git
- Direct commits on `main`, no PR/CI. Commit generated artifacts (TTS MP3s, locked
  `audio-script.js`, lockfiles); never `out/`,
  `node_modules/`, `.env`, `__pycache__/`. (`out/` is NOT gitignored — stage
  paths explicitly or check `git status`.)
- Keep `episodes/story-compliance.json` LF-only (Python text-mode writes on Windows
  convert to CRLF; write with `newline="\n"` or as bytes).
- `check N` / `render N` rewrite the tracked `episodes/episode-N/compliance-report.json`
  (`checkedAt` timestamp), so expect modified tracked files after verification.
