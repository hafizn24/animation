# AGENTS.md — Buluh FC repository

## Current state is an intentional reset
- The working tree was deliberately wiped on 2026-12-08. Only `.env`, `AGENTS.md`, `index.html`, `characters/`, `scenes/`, `animations/`, `files/` and `data/` remain; check `git status` before assuming anything is permanent.
- No `package.json`, build, lint, typecheck, codegen or CI config exists in the working tree. Do not invent npm commands or expect the old Remotion app to run; the only runnable check is `node animations/check.mjs`.
- `files/JOURNEY.md` is canon for Episodes 1–12; `files/CONTINUATION.md` carries Episodes 13–22 through the Division 5 title. The **young owner** (`characters/young-owner.js`) is the protagonist of the continuation — every episode opens on his decision. Keep continuity fixed: debt RM326,500, Azam #7, Rizal #10, Karim departed, no CTAs. Captaincy is vacant through Episode 20 and resolves to Azam in Episode 21.

## Secrets
- `.env` holds a live API key. The root `.gitignore` now ignores `node_modules/` and `.env` — never remove that rule, commit the key, or echo its value.

## The old project is recoverable from git
- The pre-reset project is commit `c2dfc89` (HEAD is now the reset commit). Inspect with `git show c2dfc89:<path>`; restore with `git checkout c2dfc89 -- <path>`. Prefer this to rewriting from memory.
- Highest-value archived sources: `remotion/src/data/standings.ts` (12-club table after Matchday 3), `remotion/story/episode-6-to-22-roadmap.md` (results and debt ledger), `episodes/episode-*/audio-script.json` (locked timings), `PRODUCTION_RULES.md`.

## Character models (`characters/`)
- Exactly three self-contained Three.js models: `young-owner.js` (`YoungOwnerApp`, protagonist), `coach.js` (`CoachApp`), `buluh-player.js` (`BuluhPlayerApp`). No `core/` dependencies and no `three` installed locally — verify edits with `node --check characters/<file>.js`.
- Each exports a class with `group`, `parts`, `setPose(name)`, `update(t)`, `mount(scene, opts)` and `dispose()`. Keep the skeleton contract: `HIP_Y = 0.62`, thigh/shin `0.27`, ankle `0.08` (exported as `RIG` from `animations/basic-movement.js`, which `animations/check.mjs` imports); joints `head`, `torso`, `hips`, `leftArm`/`rightArm`, `leftForearm`/`rightForearm`, `leftLeg`/`rightLeg`, `leftShin`/`rightShin`, `leftFoot`/`rightFoot`, plus `parts.root` for ground offset. Clips in `animations/basic-movement.js` assume these names and dimensions.
- Rigs are built at metre scale directly; no `group.scale` is applied. The owner carries the messenger bag, strap and document; the coach wears the navy tracksuit with white side stripes, grey temples and an orange whistle on a lanyard; the player wears the red/white striped kit with hooped socks, cleats, a geometric crest and a geometrically drawn squad number on a white back panel (`new BuluhPlayerApp(null, 10)`; defaults to 7). Bodies are deliberately Roblox-like: a rounded, faceless block head (body language carries emotion), chunky box torso, hips and limbs, and block hands/feet, all in `MeshStandardMaterial` (`roughness: 0.72`) for a flat plastic look — no outline shells. Hair is a top cap plus a back piece, leaving the front of the head blank.
- Local `POSES` tables are for held inspection poses. The shared clip library can drive all three rigs; keep both in sync when changing joint conventions.

## Animation library (`animations/`)
- `basic-movement.js` is the clock-free source of truth: `RIG` (shared skeleton dimensions), `CLIPS` (18 clips), `sample(name, t)` (looping clips wrap, one-shots clamp), `blend(a, b, w)`, `apply(parts, pose)`, `reset(parts)`, `play(name, t, parts)` and `restPose()`. A sample is a complete pose table, so clips never leak channels.
- `plant()` grounds the lowest shoe at `y = 0` via `parts.root`; `flatFoot()` keeps the sole level. Preserve both when adding clips.
- Old named drivers (`idle`, `walk`, `run`, `wave`, `nod`, `shake`, `point`, `shrug`, `cheer`, `kick`, `pass`, `tackle`) remain as `(t, parts)` wrappers for compatibility.
- Run `node animations/check.mjs` after changing clips. It verifies clip count, ground contact, wrapping/clamping, blending and apply/reset.

## Viewer
- `index.html` is a single-file animation workbench (import map → `three@0.180.0` on jsDelivr; internet required at view time; no npm/build step). Serve the repo root over HTTP — `python -m http.server 8000` — and open `http://localhost:8000`; `file://` will not work with ES modules.
- Scenes tab: pick a set and camera shot, add up to six actors, pin an actor then click the stage to place them, and give each actor its own clip. Switching sets keeps the cast but snaps everyone to the new scene's marks. The timeline loops (default 8 s); one-shots repeat in preview but still clamp for export via `sample`.
- Characters tab: inspect each model in a studio, play any clip, or hold one of the character's local poses. Cross-fades, play/pause, time scrubbing, PNG snapshots, WebM/MediaRecorder capture and "Copy setup" JSON are built in.
- Keep module paths in sync when renaming files, and keep the viewer's clip list derived from `MOVE.CLIPS` so new clips appear automatically.

## Scenes (`scenes/`)
- Exactly three self-contained locations: `local-small-stadium.js` (`LocalSmallStadiumApp`), `young-owner-office.js` (`YoungOwnerOfficeApp`), `dressing-room.js` (`DressingRoomApp`). Each exposes `group`, `mount(scene, opts)`, `dispose()`, plus `ambience` (`{ background, fog }`), `shots` (`{ name, position, target, fov }`) and `marks` (`{ name, position: [x, z], rotationY }`) for the viewer.
- Sets are built at 1 unit = 1 metre so the ~1.7 m rigs read correctly; keep new props and camera shots on that scale. The stadium is a 68 x 44 m pitch with 7.32 x 2.44 m goals, a 10-row covered main stand, an 8-row north terrace, 6-row end terraces, 24 m floodlights, clubhouse, tunnel, dugout and warm under-roof practicals. The office is 18 x 14 x 4.4 m with the oversized desk, ledger, window/city, shelves and trophies. The dressing room is 14 x 9 x 3.9 m: oak-slat feature wall, eight deep-green stalls with Azam's lit open #7, Rizal's #10 plaque, a padded club-red bench on a green rug, physio bay, shower and a square-marked tactics board; the unused gold captain's armband sits on the bench (canon: captaincy vacant). The room has no round wall crest or clock — keep its signs rectangular.
- The office and dressing room build their walls/ceiling from single-sided inward-facing `panel()` planes, not boxes. From outside the set the walls vanish, so any camera angle can film in; keep that trick when adding walls (a box wall will block exterior shots). The stadium's goal nets are fine, low-opacity `LineSegments` grids (24 x 8 back panel), not `wireframe` meshes — `wireframe` adds triangle diagonals that read as stray lines across the pitch.
- No `three` is installed locally, so verify edits with `node --check <file>.js` rather than trying to instantiate a scene. A headless Chrome smoke test of `index.html` is the quickest way to catch runtime errors.

## Data files (`data/`)
- `league-table.csv` — real 12-club standings after Matchday 4 from Episode 12's recap. `debt-calculation.csv` — RM450,000 → RM326,500; the RM68,500 reduction before the Karim sale has no documented source event, do not invent one.
- `fixtures.csv` + `expected-league-table.csv` — hypothetical single round-robin in which Buluh FC win the league: 66 matches, 11 rounds of 6, every pairing exactly once. Only Buluh's five real results are locked; everything else is projection.
- The archived standings conflict: after Matchday 3 Sungai Bunyi FC are W2 D1 L0, but Episode 12's after-Matchday-4 recap has W1 D1 L2 — impossible after one match. Do not try to reconcile the two tables; build projections from Buluh's locked results instead.
