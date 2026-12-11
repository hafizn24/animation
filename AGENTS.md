# AGENTS.md — Buluh FC repository

Two products share one asset base: `index.html` (single-file Three.js animation
workbench, no build) and `remotion/` (Remotion episodes 13–22). Root `characters/`,
`scenes/`, `animations/` are shared by both — Remotion imports them directly.

## Canon & sources of truth
- `files/JOURNEY.md` = Episodes 1–12; `files/CONTINUATION.md` = Episodes 13–22.
  Young owner (`characters/young-owner.js`) is the Ep13+ protagonist.
  Fixed: debt RM326,500, Azam #7, Rizal #10, Karim departed/never appears, no CTAs,
  captaincy vacant until Ep21 → Azam. Ep13 done (v3); Ep14–18 = MD7–11, Ep19–22
  post-season — 'five matches left' counts league fixtures, not episodes (9 remain
  after Ep13). `PRODUCTION_RULES.md` holds production rules
  (its Ep13+ format banner supersedes the old multi-voice/dual-sub sections).
- `.env` holds a live API key (ilmu.ai TTS). Never commit or echo it; root
  `.gitignore` ignores `node_modules/` and `.env` — keep those rules.

## Archive (only when current code can't answer)
- Pre-reset project: commit `c2dfc89`. Inspect `git show c2dfc89:<path>`, restore with
  `git checkout c2dfc89 -- <path>`. Best sources: Ep12 composition/timings patterns,
  `remotion/scripts/*`, `remotion/story/episode-6-to-22-roadmap.md`.
- Do NOT port `reset/division5-title-run`'s rigs/stageKit: they use an old incompatible
  contract (`character-*.js` registries, `update(frame, FPS)`). Borrow components only.

## Shared rigs, clips, sets (contracts — breaking these breaks everything)
- 3 rigs only: `YoungOwnerApp`, `CoachApp`, `BuluhPlayerApp(scene=null, number=7, kit=null)`.
  Each: `group`, `parts`, `setPose(name)`, `update(t)`, `mount(scene, {position,
  rotationY, scale})`, `dispose()`. Skeleton fixed: `HIP_Y 0.62`, thigh/shin `0.27`,
  ankle `0.08` (`RIG` in `animations/basic-movement.js`); joints `head, torso, hips,
  left/rightArm, left/rightForearm, left/rightLeg, left/rightShin, left/rightFoot`
  + `parts.root`. Metre scale, no `group.scale`. Faceless Roblox blocks — body
  language carries emotion; hair = top cap + back piece, blank face front.
- `animations/basic-movement.js` is clock-free truth: 18 clips, `sample(name, t)`
  (loops wrap, one-shots clamp), complete pose tables (no channel leaks), `blend`,
  `apply`, `reset`. Preserve `plant()`/`flatFoot()` ground contact in new clips.
  Verify: `node animations/check.mjs` (also `npm run check` at root).
- 3 sets only, each `group/mount/dispose` + `ambience {background, fog}`,
  `shots[] {name, position, target, fov}`, `marks[] {name, position:[x,z], rotationY}`.
  1 unit = 1 m. Office/dressing walls are single-sided inward `panel()` planes —
  keep that trick (box walls block exterior cameras). Stadium nets are `LineSegments`
  grids, never `wireframe` meshes. Dressing-room bench holds the unused gold
  captain's armband prop; its signs stay rectangular (no round crest/clock).
- Viewer: serve root over HTTP (`python -m http.server 8000`); `file://` fails (ES
  modules + CDN three@0.180.0 import map; internet required). Viewer repeats
  one-shot clips in preview — exports must use `sample()` clamp semantics.
  Keep its clip list derived from `MOVE.CLIPS`.

## Remotion Episodes 13–22 (`remotion/`, `episodes/episode-X/`)
- Format (Ep13 v3): ~80% narration / ~20% dialogue by runtime seconds — Malay V.O.
  third person about the owner, dialogue only Owner (`voice_4`) + Coach (`voice_2`)
  at deep-story beats, narrator `voice_1`; held tableaux with TV angle cuts at line
  boundaries (~5s, cycling `shots[]`, same blocking), only goal beats animate
  (kick → ball → celebrate, cut to second angle mid-flight); Malay-only dual-style
  subs (narration gold-italic, dialogue white + speaker label); 1080×1920@30; 60–75s.
- Per-episode pipeline, in order:
  1. Author `episodes/episode-X/manuscript.md` + `audio-script.json` (lines with
     `speaker`, `cast` voice map, scenes with curated `shotList`, HUD/SFX cues).
     Manuscript is the creative source.
  2. `python remotion/scripts/generate_tts.py ../episodes/episode-X`
     (per-speaker ilmu.ai voices via root `.env`; needs `imageio_ffmpeg` — no ffmpeg on PATH).
  3. `python remotion/scripts/retime.py ../episodes/episode-X` → writes generated
     `audio-script.js`. NEVER hand-edit generated files (`audio-script.js`,
     `remotion/src/data/standings.json`).
  4. Add the episode record to `episodes/story-compliance.json` (canon
     result/table, story facts, `continuityOpen` for the next episode), then run
     `node remotion/scripts/check-episode.mjs episodes/episode-X` — it writes
     `compliance-report.json` and fails on format/canon/goal-geometry breaks.
  5. Add `remotion/src/EpisodeX/` (composition + `timings.js` adapter + scene specs).
  6. Stills first: `npx remotion still src/index.js EpisodeX out/s.png --frame=N --gl=angle`
     (--gl=angle required on this Windows box). `shots[]` were framed for landscape —
     fix vertical framing in episode specs, not in `scenes/`.
  7. Render: `npm --prefix remotion run render:ep13` pattern (per-episode scripts in
     `remotion/package.json`). Output `remotion/out/` is gitignored.
- `src/shared/TableauDirector.js` is the only scene engine: pure `f(frame/30)`,
  set + shot/custom camera + cast (marks or explicit positions) in held clips,
  slow push toward target, optional goal beat. Episodes render as line-segments
  (`timings.js` `SEGMENTS`): one angle per line cycling the scene's `shotList`,
  speaker gets `talk` clip / other lead gets `listen`; `timeOffset` keeps looped
  clips phase-continuous across cuts. Goal beat: scorer kick → ball flight →
  net, with every other actor held idle until `GOAL_NET_FRAMES`; cut to
  `goalSecondCamera` just after the net so the celebration is visible.
  `TableauScene.jsx` memoizes the
  director (Scene3D rebuilds its engine on director identity change).
  Gotcha: if a still shows HUDs over black, check camera aspect — the director
  must receive Scene3D's `{width, height}` or the projection goes NaN silently.
- Opponents reuse `BuluhPlayerApp` via its optional `kit` palette param (default =
  Buluh kit; viewer/Buluh instances unaffected). Define per-club kits in `clubKits`
  in `audio-script.json`; cast entries flag `club` (+ `role: gk/def` with
  `clip: dejected`; the director holds them idle until the ball crosses the line).
  Opponents are static idle/dejected only — no match
  choreography in this format. For goal beats: offset GK/defender from the
  `ballFrom→ballTo` lane, put `ballTo` inside the net (x > 34) and aim
  `goalSecondCamera` at the scorer/celebration, not at the net.
- `three` is deliberately NOT a `remotion/` dependency: it resolves once from the
  root `package.json` (0.180.0). A second copy under `remotion/node_modules` breaks
  rendering. The viewer ignores node_modules (CDN import map).
- Standings data is generated: `node remotion/scripts/build-standings.mjs` computes
  per-matchday tables from `data/fixtures.csv`, asserts locked MD1–5 Buluh results
  and MD11 = `data/expected-league-table.csv`. Never hand-copy tables.
- Git: direct commits on `main` (no PR/CI workflow in repo). Commit generated
  artifacts (TTS MP3s, `audio-script.js`, `standings.json`, lockfiles); never
  `out/`, `node_modules/`, `.env`, or `__pycache__/`. No CI/lint/typecheck exists —
  verification is `animations/check.mjs` + stills + render QA.

## Data files (`data/`)
- `debt-calculation.csv`: RM450,000 → RM326,500. The RM68,500 pre-Karim-sale reduction
  has no documented source — do not invent one.
- `fixtures.csv` + `expected-league-table.csv`: single round-robin projection (66
  matches). Only Buluh's MD1–5 results are locked canon; the rest is projection.
- Archived MD3/MD4 standings conflict (Sungai Bunyi W2D1L0 → W1D1L2). Don't reconcile;
  build from Buluh's locked results via `build-standings.mjs`.
