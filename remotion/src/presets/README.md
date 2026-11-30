# Buluh FC Animation Preset Library

Reusable, frame-deterministic animation building blocks for the project's existing Three.js scene directors and Remotion renderer.

## Principles

- Preserve the established Buluh FC stylised 3D character rigs, proportions, outfits and environments. Presets animate existing assets; they do not replace character models.
- All animation is derived from `t` / `frame`, never wall-clock time. This keeps Remotion stills and full renders reproducible — including renders that start mid-sequence.
- Presets are opt-in. Existing episode directors and render commands remain unchanged until an episode explicitly adopts a preset.
- Missing named body parts are safe: the preset skips that movement or uses the whole rig as a fallback where appropriate.
- Layered presets never fight: `combineActorPresets` freezes a rest-pose snapshot of the rig and its parts on the first invocation, before any preset writes, so every preset's baseline is pristine. Transient presets write `baseline + offset` every frame and return exactly to rest after their beat.

## Import

From an episode scene director:

```js
import {
  idleBreathing,
  headNod,
  headShake,
  handGesture,
  disappointedSlump,
  walkCycle,
  celebrationJump,
  excitedBounce,
  victoryPump,
  facepalm,
  surpriseFlinch,
  shoulderShrug,
  doubleHandGesture,
  leanIn,
  headTurn,
  dejectedHeadHang,
  weightShift,
  microGlance,
  idleFidget,
  crowdWave,
  nodAlong,
  combineActorPresets,
  cameraPresets,
  stitchKeys,
  cutTo,
  cameraShake,
  dampedShake,
  handheldDrift,
  impactZoom,
  dutchTilt,
  heartbeatPulse,
  revealProgress,
} from '../../presets/index.js';
```

Adjust the relative path when importing from a different folder.

## Character movement

The project's `createSceneDirector` already calls `actor.animate({ t, frame, rig, parts, ... })`. Attach a preset to the actor spec:

```js
{
  Class: BossApp,
  position: [0, 0, 0],
  animate: combineActorPresets(
    idleBreathing(),
    headNod({ start: 2.0, duration: 0.7 }),
    handGesture({ side: 'right', start: 2.2, duration: 0.8 })
  ),
}
```

Timing values are seconds relative to the scene director's local timeline. Keep gestures aligned with the audio-script dialogue and avoid animating a speaking character with a conflicting emotional preset.

### Core idle + locomotion

| Preset | Use |
|---|---|
| `idleBreathing({ amplitude, speed, sway })` | Default subtle idle movement |
| `headNod({ start, duration, angle, repeats })` | Agreement, emphasis |
| `headShake({ start, duration, angle, frequency })` | Disagreement, disbelief |
| `handGesture({ side, start, duration, lift, swing })` | Emphasis / explanation |
| `disappointedSlump({ start, duration, amount, hold, recover })` | Disappointment / defeat; holds by default, optional recovery |
| `walkCycle({ speed, stride, bob, start })` | Simple in-place walk cycle |
| `athleticIdle({ phaseOffset, breathHz, swayHz, stance, elbowBend, shoulderRelax, headScan, lean })` | Standing state: planted athletic stance, breathing chest bob, weight shift, relaxed arms, head scan. NO leg swing — feet stay planted. Give each character a distinct `phaseOffset` (e.g. `index * 1.73`). |
| `talkingUrgent({ side, start, duration, point, leanTorso, pulseHz })` | On-pitch urgent callout on top of `athleticIdle`: torso lean + pointing arm with syllable pulse. |
| `coachTouchlineTalk({ start, duration, pressHz, pressDepth })` | Coach touchline state on top of `athleticIdle`: planted feet + two-hand palms-down tactical press. |

### Expressive acting beats

| Preset | Use |
|---|---|
| `celebrationJump({ start, duration, height, squash, stretch, armLift, repeats })` | Goal / victory jump with anticipation, squash & stretch, arms up |
| `excitedBounce({ start, duration, height, speed, armFlare, headBob })` | Rapid fan-energy bounces |
| `victoryPump({ side, start, duration, lift, pumpSpeed })` | Single-arm fist pump with rig bounce |
| `facepalm({ side, start, duration, headDrop, armLift })` | Head drops, arm swings to face — "kenapa la..." beats |
| `surpriseFlinch({ start, duration, recoil, armSpread, stepBack })` | Bad-news recoil: lean back, step back, arms flare |
| `shoulderShrug({ start, duration, lift, headTilt })` | "Tak tahu la" shrug |
| `doubleHandGesture({ start, duration, lift, spread, sway })` | Both arms explain / present, mirrored sway |
| `leanIn({ start, duration, amount, stepForward, hold, release })` | Lean toward camera / listener; holds for the shot by default |
| `headTurn({ start, duration, angle, hold, returnDuration, torsoFollow })` | Turn toward a character or camera, hold, return |
| `dejectedHeadHang({ start, drop, duration, hold, recover })` | Sustained head hang for defeat beats |

### Idle & background life

| Preset | Use |
|---|---|
| `weightShift({ period, amount, sway, phase })` | Slow side-to-side weight shift so standing characters never freeze |
| `microGlance({ seed, every, glance, angle, torsoFollow })` | Occasional quick glances; direction/size from a deterministic seed |
| `idleFidget({ seed, every, twitch, amount, shoulder })` | Occasional tiny body twitch |
| `crowdWave({ start, phase, amplitude, speed, armLift })` | Stadium wave; give each background character a different `phase` |
| `nodAlong({ start, bpm, amount })` | Rhythmic bob to the BGM beat |

Give every background character a different `seed` / `phase` so the crowd never moves in lockstep.

## Camera movement

Camera keys follow the exact shape consumed by `sceneKit.sampleKeys`:

```js
import { cameraPresets, stitchKeys, cutTo } from '../../presets/index.js';

const camera = {
  fov: 48,
  keys: stitchKeys(
    cameraPresets.cinematicPushIn(0, 1.8),
    cameraPresets.overTheShoulder(1.8, 3.2, { side: -1 }),
    cameraPresets.reactionCloseUp(3.2, 5.0),
  ),
};
```

Available camera helpers:

| Helper | Shot |
|---|---|
| `cinematicPushIn(from, to, position?, target?)` | Smooth hero push-in |
| `slowPullBack(from, to, ...)` | Reveal pull-back |
| `reactionCloseUp(from, to, ...)` | Tight reaction framing |
| `establishingWide(from, to, ...)` | Wide establishing drift |
| `overTheShoulder(from, to, { side, distance, height, target, fov, pushIn })` | Behind the speaker, looking at the listener |
| `lowAngleHero(from, to, { distance, height, target })` | Low angle looking up — dominant / big-line framing |
| `highAnglePressure(from, to, { height, distance, target })` | High angle looking down — debt, pressure, smallness |
| `vertigoPush(from, to, { position, target, travel, fovFrom, fovTo })` | Dolly-zoom: subject stays framed while the background stretches |
| `craneDown(from, to, { fromHeight, toHeight, distance })` | Crane from above the set down to eye level |
| `whipPan(from, to, { radius, fromAngle, toAngle, target })` | Fast angular swing between beats (keep `to - from` short, 0.1–0.2s) |
| `orbitArc(from, to, { center, radius, startAngle, endAngle, segments })` | True arc around the subject (multi-key) |

### Stitching shots and hard cuts

`stitchKeys(...shots)` merges key arrays in order:

- Two boundary keys with the **same** framing (a shot that starts where the previous ended) collapse into one key.
- Two keys at the same second with **different** framings are both kept — that pair is a hard cut for `sampleKeys`.

`cutTo(at, { position, target, fov })` emits the single post-cut framing key:

```js
const keys = stitchKeys(
  cameraPresets.cinematicPushIn(0, 2),
  cutTo(2, { position: [0.85, 1.75, 3.2], target: [-0.55, 1.4, 0], fov: 42 }),
  cameraPresets.overTheShoulder(2, 4, { side: 1 }),
);
```

## Camera shake and post-camera effects

Use these as the director's `postCamera` callback. The scene director resets camera position from its sampled keys (and re-runs `lookAt`) before calling `postCamera`, so frame-based offsets never accumulate:

```js
import { handheldDrift, impactZoom } from '../../presets/index.js';

const drift = handheldDrift();
const punch = impactZoom({ startFrame: 54, durationFrames: 9, amount: 3.5 });

createSceneDirector(renderer, {
  // ...environment, actors, camera
  postCamera: (context) => {
    drift(context);
    punch(context);
  },
});
```

| Effect | Use |
|---|---|
| `cameraShake({ startFrame, durationFrames, intensity, frequency })` | Original linear micro-shake |
| `dampedShake({ startFrame, durationFrames, intensity, frequency, roll })` | Heavier decaying impact shake with roll |
| `handheldDrift({ amplitude, speed, roll })` | Continuous subtle documentary drift |
| `impactZoom({ startFrame, durationFrames, amount })` | Quick fov punch-in on an impact frame |
| `dutchTilt({ angle, startFrame, durationFrames })` | Rolls the camera in and holds — unease / pressure |
| `heartbeatPulse({ startFrame, durationFrames, bpm, intensity })` | Rhythmic fov thump synced to a heartbeat |

## Props, lights and transition scalars

Deterministic eased scalars driven by `frame` (or `t`):

| Helper | Use |
|---|---|
| `revealProgress(frame, { fromFrame, durationFrames, easing })` | Standard eased reveal (easeOutCubic) |
| `snapProgress(frame, ...)` | Extra-snappy punchy reveal |
| `bounceProgress(frame, ...)` | Landing bounce — boxes, duffel bags, cash stacks |
| `overshootProgress(frame, { overshoot })` | Springy pop for HookTitle-style layers |
| `elasticProgress(frame, ...)` | Rubbery comedy settle |
| `cutFlashEnvelope(frame, { atFrame, attackFrames, decayFrames, peak })` | White-flash envelope for hard cuts |
| `lightFlicker(t, { frequency, depth, base, seed })` | Stepped random flicker for fluorescents / TV glow |
| `pendulumSwing(t, { amplitude, period, damping, phase })` | Damped swing for hanging props |
| `floatBob(t, { amplitude, speed, phase })` | Gentle float for hero props |
| `kickRecoil(t, { start, power, frequency, damping })` | Impact recoil that settles — balls, doors, desks |

```js
const pop = overshootProgress(frame, { fromFrame: 90, durationFrames: 14 });
// Example: prop.position.y = baseY + pop * 0.35;
const flicker = lightFlicker(t, { frequency: 9, depth: 0.5, base: 1.6, seed: 5 });
// Example: lamp.intensity = flicker;
```

## Math utilities

`clamp01`, `lerp`, `smoothstep`, `easeInCubic`, `easeOutQuad`, `easeOutCubic`, `easeOutQuint`, `easeInOutSine`, `easeInOutCubic`, `easeOutBack`, `easeOutElastic`, `easeOutBounce`, `hash01` (deterministic seeded random in `[0, 1)`), `wave`, `dampedWave`, `pulseEnvelope(elapsed, { attack, hold, release })`.

## Rig naming

The preset library resolves the project's canonical part names — `head`, `torso`, `pelvis`, `leftArm`, `rightArm`, `leftHand`, `rightHand`, `leftLeg`, `rightLeg` — plus common English and Malay variants (for example `kepala`, `tangan_kiri`). Use `findBodyPart(parts, tokens)` to build adapters for rigs with other names. The presets never create new body parts or alter the model's design.

## Episode workflow

1. Finish `episodes/episode-X/script.md` and `audio-script.json` first, following `PRODUCTION_RULES.md`.
2. Pick only the movements and camera shots that support the spoken line and story beat.
3. Attach presets to the existing actor specs / director configuration; keep the episode's own scene layout, props, lighting and character assets.
4. Check the shot at the hook, every dialogue gesture, every camera cut and the final frame.
5. Run the episode's existing Remotion still/render command and inspect the output for clipping, foot sliding, overlapping gestures and camera continuity.

Presets are a toolkit, not a mandate to animate every character constantly. Calm shots should stay calm; movement should communicate intent.

## Testing

`npm test` (repo root) runs the preset library suite alongside the rig and stage checks: every transient preset returns the rig exactly to rest, layered stacks are render-order independent, camera keys are valid `sampleKeys` entries, hard cuts survive stitching, and all scalars stay deterministic.
