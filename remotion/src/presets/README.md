# Buluh FC Animation Preset Library

Reusable, frame-deterministic animation building blocks for the project's existing Three.js scene directors and Remotion renderer.

## Principles

- Preserve the established Buluh FC stylised 3D character rigs, proportions, outfits and environments. Presets animate existing assets; they do not replace character models.
- All animation is derived from `t` / `frame`, never wall-clock time. This keeps Remotion stills and full renders reproducible.
- Presets are opt-in. Existing episode directors and render commands remain unchanged until an episode explicitly adopts a preset.
- Missing named body parts are safe: the preset skips that movement or uses the whole rig as a fallback where appropriate.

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
  combineActorPresets,
  cameraPresets,
  cameraShake,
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

Available actor presets:

| Preset | Use |
|---|---|
| `idleBreathing({ amplitude, speed, sway })` | Default subtle idle movement |
| `headNod({ start, duration, angle, repeats })` | Agreement, emphasis |
| `headShake({ start, duration, angle, frequency })` | Disagreement, disbelief |
| `handGesture({ side, start, duration, lift, swing })` | Emphasis / explanation |
| `disappointedSlump({ start, duration, amount })` | Disappointment / defeat |
| `walkCycle({ speed, stride, bob, start })` | Simple in-place walk cycle |
| `combineActorPresets(...presets)` | Layer compatible movements |

Timing values are seconds relative to the scene director's local timeline. Keep gestures aligned with the audio-script dialogue and avoid animating a speaking character with a conflicting emotional preset.

### Rig naming

The preset library tries common English and Malay part-name variants (for example `head` / `kepala`, `leftarm` / `tangan_kiri`). If a rig uses different names, pass the correct names through your own adapter or extend the token list in `animationPresets.js`. The presets never create new body parts or alter the model's design.

## Camera movement

Camera keys follow the exact shape consumed by `sceneKit.sampleKeys`:

```js
import { cameraPresets } from '../../presets/index.js';

const camera = {
  fov: 48,
  keys: [
    ...cameraPresets.cinematicPushIn(0, 1.8),
    ...cameraPresets.reactionCloseUp(1.8, 3.2),
    ...cameraPresets.slowPullBack(3.2, 5.0),
  ],
};
```

Available camera helpers: `cinematicPushIn(from, to, position?, target?)`, `slowPullBack(...)`, `reactionCloseUp(...)`, and `establishingWide(...)`.

When joining multiple camera shots, ensure each shot's first key starts at the previous shot's end time. If two arrays share a boundary, remove the duplicate boundary key or use a small epsilon to avoid zero-length interpolation.

## Camera shake

Use as the director's `postCamera` callback. The scene director resets camera position from its sampled keys before calling `postCamera`, so frame-based offsets do not accumulate:

```js
import { cameraShake } from '../../presets/index.js';

const shakeOnImpact = cameraShake({
  startFrame: 54,
  durationFrames: 9,
  intensity: 0.035,
});

createSceneDirector(renderer, {
  // ...environment, actors, camera
  postCamera: shakeOnImpact,
});
```

## Props, lights and reveal timing

Use `revealProgress(frame, { fromFrame, durationFrames })` for deterministic eased reveals:

```js
const amount = revealProgress(frame, { fromFrame: 90, durationFrames: 18 });
// Example: prop.position.y = baseY + amount * 0.35;
```

## Episode workflow

1. Finish `episodes/episode-X/script.md` and `audio-script.json` first, following `PRODUCTION_RULES.md`.
2. Pick only the movements and camera shots that support the spoken line and story beat.
3. Attach presets to the existing actor specs / director configuration; keep the episode's own scene layout, props, lighting and character assets.
4. Check the shot at the hook, every dialogue gesture, every camera cut and the final frame.
5. Run the episode's existing Remotion still/render command and inspect the output for clipping, foot sliding, overlapping gestures and camera continuity.

Presets are a toolkit, not a mandate to animate every character constantly. Calm shots should stay calm; movement should communicate intent.
