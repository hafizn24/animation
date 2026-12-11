# AGENTS.md — Buluh FC repository

Two products share one asset base: `index.html` (single-file Three.js viewer/workbench,
no build) and `remotion/` (Remotion episodes 13–22, 1080×1920@30). Both import root
`characters/`, `scenes/`, `animations/` directly. Two package roots, no workspace:
`npm install` at the root and `npm install --prefix remotion`.

## Sources of truth
- Story: `files/JOURNEY.md` (Episodes 1–12), `files/CONTINUATION.md` (Episodes 13–22).
  The young owner (`characters/young-owner.js`) is the Ep13+ protagonist.
- Current canon/format: `episodes/story-compliance.json` (`canon`, `format`, `episodes[]`).
  Results: `data/fixtures.csv`. Tables: generated `remotion/src/data/standings.json`.
  Never invent or hand-copy a score, opponent or table position.
- `PRODUCTION_RULES.md` holds production rules; its Ep13+ banner supersedes its old
  multi-voice/dual-subtitle sections.
- Fixed: debt RM326,500 (never cleared in Ep13–22 — only confirmed cash receipts reduce
  it; see `data/debt-calculation.csv`); Azam #7; Rizal #10; Karim departed, never appears;
  captaincy vacant until Ep21 → Azam (mentions stay sparse: bench-prop visual, one tease
  Ep17, award Ep21); no CTAs. Ep13 = MD6, Ep14–18 = MD7–11, Ep19–22 post-season.
- Done: Ep13, Ep14 (v2 restructured, 7 scenes). After Ep14 four league matches remain
  (MD8–11); Ep15–22 remain — next scaffold is Ep15 (MD8 vs Metro Selatan).
- `.env` holds a live `ILMU_API_KEY` for ilmu.ai TTS. Never echo or commit it; keep
  `.env` and `node_modules/` gitignored.

## Shared contracts (both products depend on them)
- 3 rigs only: `YoungOwnerApp`, `CoachApp`, `BuluhPlayerApp(scene=null, number=7, kit=null)`.
  Each: `group`, `parts`, `setPose(name)`, `update(t)`, `mount(scene, {position,
  rotationY, scale})`, `dispose()`. Skeleton is fixed: `HIP_Y 0.62`, thigh/shin `0.27`,
  ankle `0.08` (`RIG` in `animations/basic-movement.js`); joints `head, torso, hips,
  left/rightArm, left/rightForearm, left/rightLeg, left/rightShin, left/rightFoot`
  + `parts.root`. Metre scale, no `group.scale`. Faceless Roblox blocks — body language
  carries emotion; hair = top cap + back piece, blank face front.
- `animations/basic-movement.js` is clock-free truth: 18 clips, `sample(name, t)` (loops
  wrap, one-shots clamp), complete pose tables (no channel leaks), `blend`, `apply`,
  `reset`. Preserve `plant()`/`flatFoot()` ground contact in new clips. Verify with
  `npm run check` (or `node animations/check.mjs`).
- 3 sets only, each `group/mount/dispose` + `ambience {background, fog}`,
  `shots[] {name, position, target, fov}`, `marks[] {name, position:[x,z], rotationY}`.
  1 unit = 1 m. Office/dressing walls are single-sided inward `panel()` planes — keep
  that trick (box walls block exterior cameras). Stadium nets are `LineSegments` grids,
  never `wireframe` meshes. The dressing-room bench holds the unused gold captain's
  armband; signs stay rectangular (no round crest/clock).
- Viewer: serve root over HTTP (`python -m http.server 8000`); `file://` fails (ES modules
  + CDN `three@0.180.0` import map; internet required). Viewer repeats one-shot clips in
  preview — exports must use `sample()` clamp semantics. Keep its clip list derived from
  `MOVE.CLIPS`.

## Remotion episodes 13–22 (`remotion/`, `episodes/episode-X/`)
Format (Ep13 v4): ~80% narration / ~20% dialogue by runtime seconds — Malay third-person
V.O. about the owner; dialogue only Owner (`voice_4`) + Coach (`voice_2`) at deep-story
beats; narrator `voice_1`. Held tableaux, one TV angle per line (~5s, cycling `shots[]`,
same blocking); only goal beats animate (kick → ball → net → celebrate, cutting to a
second angle just after the net). Malay-only dual-style subs (narration gold-italic,
dialogue white + speaker label). 60–75s.

**When asked to create an episode, do not ask for story/canon/art rules.** Read
`files/CONTINUATION.md` §Episode N, the previous record's `continuityOpen` in
`episodes/story-compliance.json`, `data/fixtures.csv`, and the generated standings.

### Create episode N — default runbook
1. Scaffold: `npm run new:episode -- N --title "..."` (`--dry-run` previews). It derives
   the next Buluh fixture/table from the previous ledger record + `fixtures.csv` +
   `standings.json`; writes `episodes/episode-N/{manuscript.md,audio-script.json,
   audio-script.js}` and `remotion/src/EpisodeN/` from the Ep13 baseline; registers
   `EpisodeN` in `Root.jsx`; adds `tts/retime/check/still/render` scripts; appends a
   ledger record with factual result/table and empty `story`/`continuityOpen`.
2. Author `manuscript.md` + `audio-script.json`: lines (`speaker`), cast voice map, scenes
   with curated `shotList` (≥2 for multi-line scenes), `hud` flags (`debt`, `scorebug`,
   `standings`), goal specs (`scorer`, `atLocalFrame`, `ballFrom`, `ballTo`,
   `goalSecondCamera`), `scoreEvents` (0–0 first, one per goal), `clubKits` for the
   opponent. The manuscript is the creative source.
3. TTS: `npm --prefix remotion run tts:epN` (per-speaker voices; needs `imageio_ffmpeg` —
   no ffmpeg on PATH). Existing MP3s are skipped: after editing a few lines, delete just
   those `eN_NN.mp3` files and rerun (cheaper than `--force`, which redoes every line).
   Very short lines can land ~6 dB under the other stems (Ep14 `e14_05`: −22.7 vs ~−17
   LUFS); measure the MP3 and normalize that stem directly rather than retrying TTS.
4. Retime: `npm --prefix remotion run retime:epN` → writes the generated `audio-script.js`
   and locks it (`status: "locked-measured"`). NEVER hand-edit generated files
   (`audio-script.js`, `remotion/src/data/standings.json`).
5. Fill the ledger record's `story` + `continuityOpen`, then
   `npm run check:episode -- episodes/episode-N`. It validates format/art, fixture truth,
   conceded goals, score events, table, debt, captaincy, Karim, no CTA and hook, and
   writes `compliance-report.json`. Scaffold/draft scripts fail until retime locks them.
6. Adapt `remotion/src/EpisodeN/`: episode-specific inserts, scorebug/standings windows,
   SFX/BEDS, camera framing. Any `audio-script.json` edit (cameras/cast included) only
   reaches the composition after rerunning retime — timings import the generated `.js`.
   Scaffold SFX lacks Ep13's frame-0 `paper` cue (re-add it) and fires `crowd-big` after
   the *last* goal scene (only right if that goal is Buluh's winner).
7. Stills before video: `cd remotion && npx remotion still src/index.js EpisodeN out/s.png
   --frame=N --gl=angle` (or `npm --prefix remotion run still:epN`). `--gl=angle` is
   required on this Windows box. Check frame 0 hook, opening cut, every net, standings,
   final line, end card. `shots[]` were framed for landscape — fix vertical framing in the
   episode's camera specs, never in `scenes/`.
8. Render: `npm --prefix remotion run render:epN`; output `remotion/out/` is gitignored.
   Scaffolded scripts chain checker → render → `normalize_audio.py` (loudnorm −14 LUFS,
   TP −1.5); Ep13's hand-written `render:ep13` does neither. Preview:
   `npm --prefix remotion run studio`.

Ledger record shape: `episode, title, matchday, opponent, result{home,away},
tableAfter{pos,p,pts}, leagueMatchesLeft, audioScript, story[], continuityOpen[]`.
Post-season: matchday/opponent/result/tableAfter `null`, `leagueMatchesLeft: 0`; the
checker skips match/table/goal checks but still enforces canon/format/art.

### Series style lock (Ep13 v4 is the default)
- **8-scene shape**: office problem → dressing-room decision → stadium match beats (one
  scene per goal, including conceded goals) → post-match aftermath → dressing-room
  cliffhanger. Adapt only when the story needs it (Ep14 v2 precedent: 7 scenes, intro
  merged into the conceded-goal scene, coach joins the final two-shot).
- **Never fork rigs or sets for an episode.** New sets need explicit approval and the
  `group/mount/dispose` contract.
- **Held tableaux**: one TV angle per line, cuts on line boundaries, slow push; opponents
  are static idle/dejected in distinct `clubKits`.
- **Overlay system**: hook (3–5 words, frames 0–45), episode-specific insert
  (letter/table/newspaper), scorebug, debt ticker, top-5 standings, dual-style Malay subs,
  cut flash, clean `Buluh FC / EPISOD N` end card. No CTA.
- **Palette**: gold `#d8b26a` / near-black / warm white. Faceless Roblox blocks; body
  language carries emotion.

### Remotion internals / gotchas
- `src/shared/TableauDirector.js` is the only scene engine: pure `f(frame/30)`, set + shot/
  custom camera + cast (marks or explicit positions) in held clips, slow push, optional
  goal beat. Episodes render as line-segments (`timings.js` `SEGMENTS`): one angle per
  line cycling the scene's `shotList`; the speaker gets `talk`, the other lead `listen`;
  `timeOffset` keeps looped clips phase-continuous across cuts. Goal beat: scorer kick →
  ball flight → net (`GOAL_NET_FRAMES`), everyone else held idle; cut to
  `goalSecondCamera` just after the net so the celebration is visible. `TableauScene.jsx`
  memoizes the director (Scene3D rebuilds its engine on director identity change).
- Opponents reuse `BuluhPlayerApp` via its optional `kit` palette. Define per-club kits in
  `clubKits` in `audio-script.json`; cast entries flag `club` (+ `role: gk/def` with
  `clip: dejected`). For goal beats: offset GK/defenders from the `ballFrom→ballTo` lane,
  put `ballTo` inside the net (x > 34) and aim `goalSecondCamera` at the scorer, not the
  net. Three checker traps: **every** goal (conceded included) must enter the +x net —
  the checker hard-codes it, so an opponent scorer attacks the same end visually;
  Buluh scorers' cast entries must **omit** `club` (any `club` value counts as an away
  goal); the director auto-celebrates whoever `goal.scorer` points at, opponent included.
- Hook text need not equal the episode title: `HookTitle` is fixed 62px, so keep the hook
  short enough for one line (Ep14: `BARU SEPARUH MUSIM`, not the full title).
- `three` is deliberately NOT a `remotion/` dependency: it resolves once from the root
  `package.json` (0.180.0). A second copy under `remotion/node_modules` breaks rendering.
  The viewer ignores node_modules (CDN import map).
- Standings are generated: `npm --prefix remotion run standings` recomputes per-matchday
  tables from `data/fixtures.csv`, asserts locked MD1–5 Buluh results and MD11 =
  `data/expected-league-table.csv`.
- Scene frames are contiguous (`retime.py` `SCENE_PAD = GAP_BETWEEN_SCENES`), so
  `blackdetect` should flag only the near-black end card. Beds stop with their scene —
  extend the last one to `EPISODE_FRAMES` (`BEDS.outro`) or the end card plays silent.
- Mix loudness is a post-render concern: don't raise `MASTER_GAIN` in
  `src/shared/audioKit.jsx` (voice stems already peak near full scale); `normalize_audio.py`
  does the −14 LUFS / −1.5 dBTP pass.
- If a still shows HUDs over black, check the director receives Scene3D's `{width, height}`
  (aspect NaN is silent).

### Definition of done
- [ ] `npm run check:episode -- episodes/episode-N` = 100% (the MP4 itself is still QA'd by
      stills + audio peak + runtime).
- [ ] Final MP4 ≈ −14 LUFS, true peak ≤ −1.5 dBTP, and `blackdetect` clean except the end
      card. This ffmpeg build lacks `-vsync`: extract exact frames with
      `-vf trim=start_frame=N:end_frame=N+1 -frames:v 1`.
- [ ] `npm run check` still ok if rigs/animations changed.
- [ ] Stills at frame 0, opening cut, every net, standings, last line, end card.
- [ ] No Ep13-specific insert (lawyer letter) left in a new episode by accident.
- [ ] Ledger `story` + `continuityOpen` written for the next episode.

## Archive (only when current code can't answer)
- Pre-reset project: commit `c2dfc89`. Inspect `git show c2dfc89:<path>`, restore with
  `git checkout c2dfc89 -- <path>`. Best sources: Ep12 composition/timings patterns,
  `remotion/scripts/*`, `remotion/story/episode-6-to-22-roadmap.md`.
- Do NOT port `reset/division5-title-run`'s rigs/stageKit: old incompatible contract
  (`character-*.js` registries, `update(frame, FPS)`). Borrow components only.

## Data files (`data/`)
- `debt-calculation.csv`: RM450,000 → RM326,500. The RM68,500 pre-Karim-sale reduction has
  no documented source — do not invent one. If a future episode ever reduces the debt,
  refactor first: the checker compares every episode's `debtRm` against the single global
  `canon.debtRm`, so lowering it retroactively fails Ep13–14 until it becomes per-episode.
- `fixtures.csv` + `expected-league-table.csv`: single round-robin projection (66 matches).
  Only Buluh's MD1–5 results are locked canon; the rest is projection.
- Archived MD3/MD4 standings conflict (Sungai Bunyi W2D1L0 → W1D1L2). Don't reconcile;
  build from Buluh's locked results via the standings script.

## Git
- Direct commits on `main` (no PR/CI workflow). No lint or typecheck exists — verification
  is `npm run check` + the episode checker + stills + render QA.
- Commit generated artifacts (TTS MP3s, `audio-script.js`, `standings.json`, lockfiles);
  never `out/` (ignored via `remotion/.gitignore`), `node_modules/`, `.env`, `__pycache__/`.
- Keep `episodes/story-compliance.json` LF-only: on Windows, Python `write_text` converts
  to CRLF and turns a one-record edit into a whole-file diff — write bytes instead.
