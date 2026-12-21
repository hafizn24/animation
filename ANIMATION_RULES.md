# ANIMATION_RULES.md — Buluh FC match simulation & motion rules

Single source of truth for character/ball/camera motion in `index.html` and
`remotion/` episodes. Story canon, audio, captions and timing budgets stay in
`AGENTS.md`, `PRODUCTION_RULES.md` and `season.config.json`.

## Determinism & rig contracts

- **Pure `f(frame/30)`:** Remotion renders frames out of order across parallel
  workers. `render(frame)` in `TableauDirector.js` must never accumulate state,
  velocity or physics between calls. Every simulation (yuka steering, camera
  smoothing, net ripple, crowd pulse) is either a closed-form function of the
  frame or pre-baked once for frames `0..totalFrames` at `dt = 1/30` inside
  `createTableau()` and read back by index.
- **Seeded randomness only:** use `mulberry32(seed)` (see `matchSim.js`); never
  `Math.random()`. Reaction staggers, crowd phases and sim jitter all derive
  from the scene seed / actor index.
- **Fixed skeleton:** `HIP_Y = 0.62`, thigh/shin `0.27`, ankle `0.08`
  (`RIG` in `animations/basic-movement.js`); 1 unit = 1 m; never `group.scale`.
  Preserve `plant()` / `flatFoot()` ground contact in every clip.
- **Verify:** `npm run check` (rig/animation invariants) and `npm test`
  (contract tests) must pass before stills or renders.

## Story sets vs. match sets

- **Dialogue/story sets** (`office`, `boardroom`, `dressing`, `bus`, `mamak`,
  `press_room`): cast marks stay fixed between beats; cameras use subtle
  `push`/`drift` only. Only goal/key-action beats animate the cast beyond
  their held `talk`/`listen`/`idle` clips.
- **Match/training sets** (`stadium`, `away_stadium`, `training_ground`):
  continuous deterministic movement across cuts via actor `path` / `moveTo`
  or scene `matchSim`. Never freeze defenders/teammates in `idle` during live
  play or goal shots — they keep running their path, track the ball
  (`faceBall`) or chase the play.
- **Cast sizing:** only players near the action deserve rigs. Goal scenes
  ≤ 8 cast (scorer, keeper, nearest 2 defenders, 2–3 teammates), build-ups
  12–14, establishing/post-match ≤ 12. No far-half filler (players stationed
  30 m+ from the ball/goal area are never in the tight 9:16 frame). Enforced
  by the episode-format test in `remotion/scripts/test.mjs`.
- **Pre-match beats on stadium sets:** block around the bench (owner/coach
  pair, players in a semicircle facing them, opponent cluster in the
  pitch-level camera zone) with warm-up walk-ins/`ball.keys` passing — never
  two disconnected static clusters.

## Character motion & pose blending

- Cross-fade every state change with `MOVE.blend(a, b, w)` over **4–6 frames**
  (`idle <-> walk/run`, `idle/run -> kick/volley/header`, `idle -> dive*`,
  post-goal reactions). No single-frame joint snaps.
- Auto-switch `idle` (`v < 0.25 m/s`) / `walk` (`0.25 <= v < 2.4 m/s`) /
  `run` (`v >= 2.4 m/s`) from instantaneous horizontal speed unless an explicit
  action clip (`kick`, `volley`, `header`, `tackle`, `diveLeft/Right`,
  `celebrate`, …) is active.
- Sync stride phase to **cumulative distance travelled**
  (`cumDist / strideLength`) so feet plant without sliding; `walk` stride
  ≈ 0.9 m, `run` stride ≈ 1.35 m at full speed.
- Orient `rotationY` smoothly toward the velocity vector, or toward the ball
  when `faceBall: true`.
- After `NET_CONTACT`, stagger reactions by **4–12 frames** (seeded by actor
  index/id): scoring team blends into `celebrate`/`roar`, conceding team into
  `dejected`. The keeper's dive is the same blend into `diveLeft`/`diveRight`.

## Tactical match simulation (`matchSim.js` + `yuka`)

Optional per-scene block in `audio-script.json`:

```json
{
  "seed": 42,
  "formationHome": "4-4-2",
  "formationAway": "4-3-3",
  "play": "counter_attack_right",
  "passChain": [7, 11, 9],
  "pressIntensity": 0.7,
  "finish": { "type": "volley", "atLocalFrame": 54, "target": [48.5, 1.8, -1.2] }
}
```

- `yuka.EntityManager` + `yuka.Vehicle` per simulated player:
  - **Defensive line (`OffsetPursuit`):** the back line shifts laterally and
    steps up/drops as a unit relative to ball `(x, z)`.
  - **Goalkeeper (`Interpose`):** tracks the goal-centre-to-ball bisector,
    then commits to `diveLeft`/`diveRight` on shot release.
  - **Off-ball runs & spacing (`FollowPath` + `Separation` + `Arrive`):**
    curved runs into space, no rig overlap, deceleration before kicking or
    receiving.
- Pre-baked once in `createTableau()` at `dt = 1/30`: immutable
  `bakedFrames[frame]` with each actor `{ x, z, rotY, speed, cumDist, clip }`
  and the ball `{ x, y, z, rx, ry, rz }`. Cast actors without a sim role keep
  their authored mark/path; sim actors are matched to cast entries by index
  (or by squad number when the cast entry carries `number`/`simRole`).
- Steering targets are **relative to each actor's authored start** (30% toward
  the formation slot plus the play's shift), so authored staging survives.
  Roles are assigned by cast order within each team (first = GK slot), so
  order the cast GK-first per team when enabling `matchSim`. When a scene has
  both `matchSim` and authored `ball.keys`, the authored ball wins and the
  sim drives only the players.

## Ball physics & audio sync

- **Unified build-up:** a goal scene may begin with a 2–3 pass live build-up
  (`ball.keys` or `matchSim`) flowing directly into the finish, within
  `season.config.json` cut limits (`cutCadenceSeconds: 2.5`,
  `goalMaxCutSeconds: 4.2`). `ball.keys` is no longer mutually exclusive with
  `goal`.
- **Ground passes** decelerate on turf (`1 - (1-p)^2`); **lofted passes,
  crosses and shots** use true parabolic gravity (`g = 9.81`) with
  velocity-driven ball spin.
- **Key pattern:** travel bursts at 8–14 m/s separated by dwell keys (repeat
  the receiver's position) — never stretch a <3 m pass over >1 s. Weave the
  keys through the actual kept receivers' positions.
- **Shot flight** is distance-based: `computeShotFrames(ballFrom, ballTo,
  shotType)` at driven `18–24 m/s`, volley `20–25 m/s`, lofted header
  `10–14 m/s`, clamped to `[11, 42]` frames; `goal.flightFrames` overrides.
  `TableauDirector` and `episodeTimings` share this helper so `NET_CONTACT`,
  scorebug timing and crowd SFX stay synced.
- After `NET_CONTACT` the ball takes a damped net rebound plus two turf
  bounces inside the goal area (no constant per-frame drop).
- **Kick SFX** is locked to foot/head contact:
  `scene.fromFrame + goal.atLocalFrame + KICK_CONTACT` (`KICK_CONTACT = 8`,
  shared between `TableauDirector.js` and `episodeTimings.js`).
- **Contact poses:** `ball.events: [{ frame, actor, clip }]` (cast index) blends
  that actor into a one-shot `pass`/`kick`/`tackle` window around the ball
  leaving their foot, then back to gait. Use it on every authored pass.
- **Goal replay:** `goalReplay: { camera, fromLocal, toLocal, speed, frames }` on
  a goal scene inserts a slow-motion segment between the celebration angle and
  the close reaction. The director remaps the scene clock inside the window, so
  ball flight, actor paths and scorer/keeper clips all rewind together; the
  camera must be a fresh angle (checker-enforced), and the crowd does not pop
  twice.

## Broadcast camera & stadium impact

- `trackBall: 0.0–1.0` on a camera blends `lookAt` toward the ball using a
  stateless **5-frame moving average** `mean(ballPos(f-4..f))`.
- `followBallX` on a camera preset pans camera and look target together along x
  (anchored to the preset target, clamped ±22 m) so one touchline angle can hold
  a long move. Add it to `shotPresets.js`, never to a scene.
- Damped **micro-shake** (3–5 frames, decaying sine) at `KICK_CONTACT` and
  `NET_CONTACT`; opt out with `shake: false`.
- `setNetImpact(impactPos, dtSinceContact)` (`local-small-stadium.js`):
  Gaussian spatial falloff × `exp(-dt*4.5) * sin(dt*28)` displacement of the
  cached rest net vertices; `dt < 0` resets cleanly.
- `setCrowdExcitement(dtSinceGoal, team)`: deterministic per-spectator
  staggered vertical jumps (`|sin| * decay`) after a home goal.
- Pegboard scoreboard reads `setOptions.score: [home, away]` (default `[0, 0]`);
  away grounds pass `[opponent, Buluh]` and update it per scene from the
  score progression.
- **Goal close cameras** (`goalCloseCamera`, ≤ ~1.2 s reaction trim): the
  preset must sit ≥ 3.5 m from `ballFrom` at portrait fov (aim ~5 m, fov 40)
  or the scorer's back fills the frame. The close segment always runs with
  `trackBall: 0` (tracking the settled ball aims it at empty grass) — handled
  in `episodeTimings.js`; verify with a still at the scorer's position.
- `crowdPulse: { at, team }` (scene-local frame) triggers the crowd method
  pre-match (e.g. PA announcement); `kickoffWhistle: true` adds a whistle
  cue at the scene start without moving the full-time whistle.

## Set building & path corridors

- Ground layers must stack correctly: texture panels above slab tops (a
  track slab over the pitch panel renders the ground charcoal).
- Every actor `path` must be still-checked against **all** angles in the
  scene's `shotList` (beat cameras cycle): keep endpoints out of tight
  presets' camera→target corridors (e.g. `benchTwo`) — a jog-out that crosses
  a cycling camera reads as a cropped giant for a beat.

## Optional `audio-script.json` fields

`path` (actor waypoints `[[frame, x, z], …]`), `faceBall`, `trackBall`,
`shake`, `matchSim`, `goal.flightFrames`, `goalCloseCamera` +
`goalCloseFrames`, `goalReplay`, `ball.events`, `lineCadence` (per-line
seconds, e.g. accelerate the build-up before a goal), `crowdPulse`,
`kickoffWhistle`, `setOptions.score`. All legacy
fields (`position`, `moveTo`/`moveStart`/`moveEnd`, `ball.keys`, `goal`) keep
working unchanged.
