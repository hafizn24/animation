# AGENTS.md — Buluh FC repository

Two products share one asset base: `index.html` (single-file Three.js viewer/workbench,
no build) and `remotion/` (Remotion episodes 13–22, 1080×1920@30). Both import root
`characters/`, `scenes/`, `animations/` directly. Two package roots, no workspace:
`npm install` at the root and `npm install --prefix remotion`.

Commands (all from repo root unless noted):

- `npm run check` — animation/rig invariant check (`node animations/check.mjs`).
- `npm run new:episode -- N --title "..."` — scaffold episode N (must be sequential).
- `npm run episode -- tts|retime|check|still|render N` — pipeline (`still` takes `--frame=N`).
- `npm --prefix remotion run standings` — regenerate tables; `... run studio` — preview.
- Use `python`, never `python3` (Store stub on this Windows box). `.env` holds a live
  `ILMU_API_KEY` for ilmu.ai TTS — never echo or commit it; keep `.env`, `node_modules/` gitignored.

## Sources of truth
- Story, characters, canon and open debts: `files/SOURCE_OF_TRUTH.md` (Ep1–22).
  The young owner (`characters/young-owner.js`) is the Ep13+ protagonist.
  `files/_archive/` holds the old drafts — read them for history only, never as a source.
- Current canon/format: `episodes/story-compliance.json` (`canon`, `format`, `episodes[]`).
  Results: `data/fixtures.csv`. Tables: generated `remotion/src/data/standings.json`.
  Never invent or hand-copy a score, opponent or table position.
- Direction: `files/EPISODE-IMPROVEMENT-PLAN.md` (read the current phase before new work).
  Audit evidence: `files/EPISODE-AUDIT.md`. Cleanup record: `files/CLEANUP-MANIFEST.md`.
- `PRODUCTION_RULES.md` holds production rules; its Ep13+ banner supersedes its old
  multi-voice/dual-subtitle sections.
- Fixed canon: debt starts at RM326,500 and three sponsors clear it across Ep15–22 (Kek Maju,
  Apex Corp, Nexus Sports) — 310,000 / 290,000 / 250,000 / 190,000 / 120,000 / 40,000 /
  15,000 / 0; only confirmed cash receipts reduce it; per-episode `debtRm` is that episode's
  **closing balance** and is truth, audited in `data/debt-calculation.csv`; Azam #7; Rizal
  #10; Karim departed and never appears; captaincy vacant Ep13–20 (sparse mentions:
  bench-prop visual, one tease Ep17) → Azam in Ep21, carries it in Ep22; no CTAs.
  Ep13 = MD6, Ep14–18 = MD7–11, Ep19–22 post-season.
- Status: Ep13–22 built and checker-passed. Ep15 was re-rendered after the sponsor-debt
  rework; the Ep16–22 MP4s in `remotion/out/` (gitignored) still carry the pre-rework
  narration and need `npm run episode -- render N`. Ep15+ use the shared composition/
  timings builder + episode CLI. There is no Ep23 story in `files/SOURCE_OF_TRUTH.md` —
  write one before scaffolding any further episode.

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
  `npm run check`.
- 3 sets only, each `group/mount/dispose` + `ambience {background, fog}`,
  `shots[] {name, position, target, fov}`, `marks[] {name, position:[x,z], rotationY}`.
  1 unit = 1 m. Office/dressing walls are single-sided inward `panel()` planes — keep
  that trick (box walls block exterior cameras). Stadium nets are `LineSegments` grids,
  never `wireframe` meshes. The dressing-room bench holds the gold captain's armband
  (unused until Ep21); signs stay rectangular (no round crest/clock).
- Viewer: serve root over HTTP (`python -m http.server 8000`); `file://` fails (ES modules
  + CDN `three@0.180.0` import map; internet required). Viewer repeats one-shot clips in
  preview — exports must use `sample()` clamp semantics. Keep its clip list derived from
  `MOVE.CLIPS`.

## Remotion episodes (`remotion/`, `episodes/episode-X/`)
Series style (locked since Ep13 v4): ~80% narration / ~20% dialogue by runtime seconds —
Malay third-person V.O. about the owner; core dialogue Owner (`voice_4`) + Coach
(`voice_2`); narrator `voice_1`; guest voices capped by `format.maxGuestLines` (one line,
Azam `voice_3`). Held tableaux, one TV angle per line (~5s, cycling `shots[]`, same
blocking); only goal beats animate (kick → ball → net → celebrate, cutting to a second
angle just after the net). Malay-only dual-style subs (narration gold-italic, dialogue
white + speaker label). 60–75s. Palette: gold `#d8b26a` / near-black / warm white.
Overlay system: hook (3–5 words, frames 0–45), episode-specific insert (letter/table/
newspaper/bill), scorebug, debt ticker, top-5 standings, dual-style subs, cut flash, clean
`Buluh FC / EPISOD N` end card. No CTA. The debt ticker shows the episode's closing
balance, so `hud.debt` goes only on scenes at or after that episode's receipt (Ep15: the
closing office scene).

Camera presets: `remotion/src/shared/shotPresets.js` holds the named library
(`stadium.goalLow`, `dressing.benchLow`, `office.overDesk`, …). A scene spec uses a name
anywhere a camera is accepted (`camera`, `openingCamera`, `lineCameras`, `goalShot`,
`goalSecondCamera`, `goalCloseCamera`) or an explicit `{position,target,fov}`; an unknown
name throws. Add a new name to the library instead of inlining a duplicate. Goal beats
always run two angles (`goalShot` before the net, then `goalSecondCamera`); an optional
`goalCloseCamera` + `goalCloseFrames` adds a short third cut after the celebration.

Episode shape is per-episode, not a template: choose set order/scene list from the story
(Ep15: touchline → dressing → tunnel mouth → goals → terrace press → office bill; Ep19–22 post-season: no
goals/scorebug). Keep one scene per goal, conceded included; add a non-goal stadium scene
only when it carries a beat (reaction, press, debt). **Never fork rigs or sets for an
episode** — new sets need explicit approval and the `group/mount/dispose` contract; build
a new rig/set only at 3+ episodes of reuse (a guest voice is cheaper than a guest body).

**When asked to create an episode, do not ask for story/canon/art rules.** Read
`files/SOURCE_OF_TRUTH.md` §6 (Episode N) and §9 (open debts), the previous record's `continuityOpen` in
`episodes/story-compliance.json`, `data/fixtures.csv`, and the generated standings.

### Create episode N — runbook
1. Scaffold: `npm run new:episode -- N --title "..."` (`--dry-run` previews). Episodes must
   be scaffolded in ledger order (N = latest + 1) but several can be scaffolded ahead
   before authoring. It derives fixture/table from the previous ledger record +
   `fixtures.csv` + `standings.json`; writes `episodes/episode-N/{manuscript.md,
   audio-script.json, audio-script.js}` and a thin `remotion/src/EpisodeN/` wrapper over
   the shared engine; registers in `Root.jsx`; appends a ledger record (factual
   result/table, previous `debtRm`, empty `story`/`continuityOpen`). No per-episode npm
   scripts, no generated `timings.js` (Ep13/14 legacy only).
2. Author `manuscript.md` + `audio-script.json`: lines (`speaker`), cast voice map, scenes
   with curated `shotList` (≥2 for multi-line scenes), `hud` flags (`debt`, `scorebug`,
   `standings`), goal specs (`scorer`, `atLocalFrame`, `ballFrom`, `ballTo`, `goalShot`,
   `goalSecondCamera`, optional `goalCloseCamera` + `goalCloseFrames`), `scoreEvents` (0–0
   first, one per goal), `clubKits`. The manuscript is the creative source. When an
   episode receives money, write the new closing balance into `canon.debtRm`, add the
   receipt line, and add its `data/debt-calculation.csv` row in the same change.
   **Budget words before TTS** (measured: narrator
   ≈3.48 w/s, dialogue ≈2.8 w/s — Ep17 first-locked at 76.5s and needed a trim + partial
   re-TTS): aim ~180 spoken words/episode, narrator lines 11–15 words, dialogue 5–8 words,
   narrator words ≥3.3× dialogue words (≈75% share with margin). Short a share/runtime
   fix by converting an owner line to narration (cameras still work; cast just holds idle).
   Checker text traps: never write "Karim" in any *line* (regex scans text — refer to
   "nombor lapan" instead, even in Ep21 whose title contains the name); avoid CTA
   substrings anywhere in lines (`like`, `share`, `follow`, `kongsi`, `langgan`, … — the
   regex has no word boundaries). Opponent `clubKits` must *look* distinct from Buluh's
   red/white (`0xde1326`) in stills — maroon failed this in Ep16 QA; navy/gold passed.
3. TTS: `npm run episode -- tts N` (per-speaker voices; needs `imageio_ffmpeg` — no ffmpeg
   on PATH). Existing MP3s are skipped: after editing a few lines, delete just those
   `eN_NN.mp3` files and rerun. Very short lines can land ~6 dB under other stems (Ep14
   `e14_05`: −22.7 vs ~−17 LUFS); measure the MP3 and normalize that stem directly.
4. Retime: `npm run episode -- retime N` → writes generated `audio-script.js`, locks it
   (`locked-measured`). NEVER hand-edit generated files (`audio-script.js`,
   `remotion/src/data/standings.json`) — any `audio-script.json` edit (cameras/cast
   included) only reaches the composition after rerunning retime.
5. Fill ledger `story` + `continuityOpen`, then `npm run episode -- check N`. Validates
   format/art, fixture truth, conceded goals, score events, table, per-episode debt
   history (any change from the previous episode needs a CSV row covering that episode with
   the same balance), captaincy, Karim, no CTA, hook; writes `compliance-report.json`.
   Draft scripts fail until retime locks them.
6. Adapt `remotion/src/EpisodeN/`: episode-specific inserts + vertical camera framing.
   Scorebug/standings/debt windows, segments, SFX, BEDS all derive from
   `shared/episodeTimings.js`; add a script-driven flag there rather than forking the
   builder. Post-season (`matchday: null`) gets no automatic standings card
   (`STANDINGS_MD` empty, `hud.standings` inert) — show a table via a `StandingsCard`
   insert fed from `standings.json` (see Ep19 composition).
7. Stills before video: `npm run episode -- still N --frame=N` (CLI adds `--gl=angle`,
   required on this Windows box). Check frame 0 hook, opening cut, every net, standings,
   final line, end card — including that scorer/opponent kits read as different teams.
   `shots[]` were framed for landscape — fix vertical framing in episode camera specs,
   never in `scenes/`.
8. Render: `npm run episode -- render N` (~2 min/episode). CLI chains checker → render →
   `normalize_audio.py` (loudnorm −14 LUFS, limiter TP −4.0; delivered must measure
   ≤ −1.5 dBTP — see gotchas). Preview: `npm --prefix remotion run studio`.

Ledger record shape: `episode, title, matchday, opponent, result{home,away},
tableAfter{pos,p,pts}, leagueMatchesLeft, debtRm, audioScript, story[], continuityOpen[]`.
Post-season: matchday/opponent/result/tableAfter `null`, `leagueMatchesLeft: 0`; checker
skips match/table/goal checks but still enforces canon/format/art.

### Remotion internals / gotchas
- `src/shared/TableauDirector.js` is the only scene engine: pure `f(frame/30)`, set + shot/
  custom camera + cast (marks or explicit positions) in held clips, slow push, optional
  goal beat. `shared/EpisodeComposition.jsx` is the only composition: Ep13/14 are thin
  wrappers over their legacy `timings.js`; Ep15+ derive everything from
  `shared/episodeTimings.js`. Episodes render as line-segments (`SEGMENTS`): one angle per
  line cycling the scene's `shotList`; the speaker gets `talk`, the other lead `listen`;
  `timeOffset` keeps looped clips phase-continuous across cuts. Goal beat: scorer kick →
  ball flight → net (`GOAL_NET_FRAMES`), everyone else held idle; cut to
  `goalSecondCamera` just after the net. `TableauScene.jsx` memoizes the director
  (Scene3D rebuilds its engine on director identity change).
- Opponents reuse `BuluhPlayerApp` via its optional `kit` palette; cast entries flag
  `club` (+ `role: gk/def` with `clip: dejected`). For goal beats: offset GK/defenders
  from the `ballFrom→ballTo` lane, put `ballTo` inside the net (x > 34), aim
  `goalSecondCamera` at the scorer, not the net. Three checker traps: **every** goal
  (conceded included) must enter the +x net (checker hard-codes it, so an opponent scorer
  attacks the same end visually); Buluh scorers' cast entries must **omit** `club` (any
  `club` value counts as an away goal); the director auto-celebrates whoever
  `goal.scorer` points at, opponent included.
- Hook text need not equal the episode title: `HookTitle` is fixed 62px — keep the hook
  short enough for one line (Ep14: `BARU SEPARUH MUSIM`, not the full title).
- `three` is deliberately NOT a `remotion/` dependency: it resolves once from the root
  `package.json` (0.180.0). A second copy under `remotion/node_modules` breaks rendering.
  The viewer ignores node_modules (CDN import map).
- Standings are generated: `npm --prefix remotion run standings` recomputes per-matchday
  tables from `data/fixtures.csv`, asserts locked MD1–5 Buluh results and MD11 =
  `data/expected-league-table.csv`.
- Scene frames are contiguous (`retime.py` `SCENE_PAD = GAP_BETWEEN_SCENES`), so
  `blackdetect` should flag only the near-black end card (~last 2.4s). Beds stop with
  their scene — extend the last to `EPISODE_FRAMES` (`BEDS.outro`) or the end card is silent.
- Loudness is post-render only: don't raise `MASTER_GAIN` in `src/shared/audioKit.jsx`
  (voice stems peak near full scale). AAC true-peak overshoot over the loudnorm limiter
  measured **0.3–1.6 dB** across Ep16–22 (Ep20 hit −0.60 dBTP at a −2.0 ceiling) — hence
  TP −4.0 in `normalize_audio.py`. **Never stack normalize passes**: re-normalizing an
  already-normalized file regressed Ep17 (−1.72 → −1.06 dBTP); if TP fails, re-render
  fresh and normalize once. Verify every MP4 by measuring loudnorm analysis output.
- If a still shows HUDs over black, check the director receives Scene3D's `{width, height}`
  (aspect NaN is silent).
- Insert cards are 2D and fixed in frame space. They sit top-right by convention
  (`right: 44`), so keep them clear of the debt ticker (top-right, ~y 190–330) and of the
  subtitle bar (bottom third). Ep15 QA caught the bill card under the ticker — always read
  a still of the closing insert, and take money amounts from `timings.DEBT_RM`, never type
  them into a component.

### Definition of done
- [ ] `npm run episode -- check N` = 100% (MP4 itself still QA'd by stills + audio + runtime).
- [ ] Final MP4 ≈ −14 LUFS (Ep16–22 landed −13.7 to −14.6; the Ep15 re-render measured
      −14.98), true peak ≤ −1.5 dBTP
      (measured, not assumed), `blackdetect` clean except the end card. This ffmpeg build
      lacks `-vsync`: extract exact frames with
      `-vf trim=start_frame=N:end_frame=N+1 -frames:v 1`.
- [ ] `npm run check` still ok if rigs/animations changed.
- [ ] Stills at frame 0, opening cut, every net, standings, last line, end card.
- [ ] No earlier episode's insert (e.g. Ep13 lawyer letter) left in by accident, and no
      insert card sits under the debt ticker or the subtitle bar.
- [ ] The debt ticker, any money card and `canon.debtRm` show the same closing balance.
- [ ] Ledger `story` + `continuityOpen` written for the next episode.

## Archive (only when current code can't answer)
- Pre-reset project: commit `c2dfc89`. Inspect `git show c2dfc89:<path>`, restore with
  `git checkout c2dfc89 -- <path>`. Best sources: Ep12 composition/timings patterns,
  `remotion/scripts/*`, `remotion/story/episode-6-to-22-roadmap.md`.
- Do NOT port `reset/division5-title-run`'s rigs/stageKit: old incompatible contract
  (`character-*.js` registries, `update(frame, FPS)`). Borrow components only.

## Data files (`data/`)
- `debt-calculation.csv`: RM450,000 → RM326,500 by Ep6, then the sponsor clearance arc
  (Ep15–22, rows 6–13) down to RM0. The RM68,500 pre-Karim-sale reduction has no documented
  source — do not invent one. It is the audited history: each ledger record carries its own
  `debtRm`; the checker requires the script to match the record and any change from the
  previous episode to have a CSV row covering that episode with the same balance. A new
  receipt adds a row; an event row is never edited. A projection row that no longer applies
  (row 5 was "no income through Ep22") is narrowed and re-noted, not deleted.
- `fixtures.csv` + `expected-league-table.csv`: single round-robin projection (66 matches).
  Only Buluh's MD1–5 results are locked canon; the rest is projection.
- Archived MD3/MD4 standings conflict (Sungai Bunyi W2D1L0 → W1D1L2). Don't reconcile;
  build from Buluh's locked results via the standings script.

## Git
- Direct commits on `main` (no PR/CI workflow). No lint or typecheck exists — verification
  is `npm run check` + the episode checker + stills + render QA.
- Commit generated artifacts (TTS MP3s, `audio-script.js`, `standings.json`, lockfiles);
  never `out/` (ignored via `remotion/.gitignore`), `node_modules/`, `.env`, `__pycache__/`.
- Keep `episodes/story-compliance.json` LF-only: on Windows, Python text-mode writes
  convert to CRLF and turn a one-record edit into a whole-file diff — write with
  `newline="\n"` or as bytes.
