/**
 * Buluh FC reusable Remotion / Three.js animation presets.
 *
 * These presets are deterministic: they derive transforms from the requested
 * frame/time and never use wall-clock time, so Remotion can render frames in
 * any order. They are deliberately rig-agnostic and only touch standard
 * Object3D transforms plus optional named parts when those parts exist.
 */

export const PRESET_FPS = 30;

export const clamp01 = (value) => Math.max(0, Math.min(1, value));
export const lerp = (a, b, amount) => a + (b - a) * amount;
export const smoothstep = (value) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};
export const easeOutCubic = (value) => 1 - Math.pow(1 - clamp01(value), 3);
export const easeInOutCubic = (value) => {
  const t = clamp01(value);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

const secondsAt = (context) => Number.isFinite(context?.t)
  ? context.t
  : (Number.isFinite(context?.frame) ? context.frame / PRESET_FPS : 0);

const findPart = (parts, tokens) => {
  if (!parts) return null;
  const entries = Array.isArray(parts) ? parts.map((part, index) => [String(index), part]) : Object.entries(parts);
  const match = entries.find(([name, part]) => {
    const key = String(name).toLowerCase();
    const objectName = String(part?.name || '').toLowerCase();
    return tokens.some((token) => key.includes(token) || objectName.includes(token));
  });
  return match?.[1] || null;
};

const baselineFor = (rig, key) => {
  if (!rig) return null;
  if (!rig.userData) rig.userData = {};
  const store = rig.userData.__buluhPresetBaseline || (rig.userData.__buluhPresetBaseline = {});
  if (!store[key]) {
    store[key] = {
      position: rig.position?.clone?.(),
      rotation: rig.rotation?.clone?.(),
      scale: rig.scale?.clone?.(),
    };
  }
  return store[key];
};

const applyRotation = (object, baseline, x, y, z) => {
  if (!object?.rotation) return;
  if (Number.isFinite(x)) object.rotation.x = (baseline?.x || 0) + x;
  if (Number.isFinite(y)) object.rotation.y = (baseline?.y || 0) + y;
  if (Number.isFinite(z)) object.rotation.z = (baseline?.z || 0) + z;
};

/** Compose multiple actor behaviours; each behaviour receives the normal actor context. */
export const combineActorPresets = (...presets) => (context) => {
  presets.filter(Boolean).forEach((preset) => preset(context));
};

/** Gentle breathing and micro-sway. Safe as a default animation for any character rig. */
export const idleBreathing = ({ amplitude = 0.018, speed = 1.7, sway = 0.012 } = {}) => {
  const key = 'idleBreathing';
  return (context) => {
    const { rig } = context || {};
    if (!rig) return;
    const base = baselineFor(rig, key);
    const t = secondsAt(context);
    if (base?.position) rig.position.y = base.position.y + Math.sin(t * speed * Math.PI * 2) * amplitude;
    applyRotation(rig, base?.rotation, NaN, Math.sin(t * speed * 0.65) * sway, NaN);
  };
};

/** A readable single head nod, with a configurable onset and duration in seconds. */
export const headNod = ({ start = 0, duration = 0.7, angle = 0.22, repeats = 1 } = {}) => {
  const key = 'headNod';
  return (context) => {
    const { rig, parts } = context || {};
    const head = findPart(parts, ['head', 'kepala']);
    const target = head || rig;
    if (!target?.rotation) return;
    const base = baselineFor(target, key)?.rotation;
    const elapsed = secondsAt(context) - start;
    const count = Math.max(1, Math.floor(repeats));
    const cycle = Math.max(0.12, duration / count);
    const local = ((elapsed % cycle) + cycle) % cycle;
    const active = elapsed < 0 || elapsed >= duration ? 0 : Math.sin(Math.PI * clamp01(local / cycle));
    applyRotation(target, base, -angle * active, NaN, NaN);
  };
};

/** Repeated small left/right head shake for disagreement or disbelief. */
export const headShake = ({ start = 0, duration = 0.9, angle = 0.28, frequency = 4 } = {}) => {
  const key = 'headShake';
  return (context) => {
    const { rig, parts } = context || {};
    const target = findPart(parts, ['head', 'kepala']) || rig;
    if (!target?.rotation) return;
    const base = baselineFor(target, key)?.rotation;
    const elapsed = secondsAt(context) - start;
    const progress = clamp01(elapsed / Math.max(0.01, duration));
    const envelope = Math.sin(Math.PI * progress);
    const oscillation = elapsed < 0 || elapsed > duration ? 0 : Math.sin(elapsed * Math.PI * 2 * frequency);
    applyRotation(target, base, NaN, angle * oscillation * envelope, NaN);
  };
};

/** Raise/lower arm-like parts; gracefully does nothing if a rig has no named arms. */
export const handGesture = ({ side = 'right', start = 0, duration = 0.8, lift = 0.85, swing = 0.12 } = {}) => {
  const key = `handGesture-${side}`;
  return (context) => {
    const { parts } = context || {};
    const tokens = side === 'left' ? ['leftarm', 'armleft', 'l_arm', 'tangan_kiri'] : ['rightarm', 'armright', 'r_arm', 'tangan_kanan'];
    const arm = findPart(parts, tokens);
    if (!arm?.rotation) return;
    const base = baselineFor(arm, key)?.rotation;
    const elapsed = secondsAt(context) - start;
    const progress = clamp01(elapsed / Math.max(0.01, duration));
    const envelope = elapsed < 0 || elapsed > duration ? 0 : Math.sin(Math.PI * progress);
    applyRotation(arm, base, -lift * envelope, NaN, swing * envelope);
  };
};

/** A quick shoulder/head slump for disappointment; uses the full rig as fallback. */
export const disappointedSlump = ({ start = 0, duration = 0.6, amount = 0.18 } = {}) => {
  const key = 'disappointedSlump';
  return (context) => {
    const { rig } = context || {};
    if (!rig) return;
    const base = baselineFor(rig, key);
    const elapsed = secondsAt(context) - start;
    const progress = clamp01(elapsed / Math.max(0.01, duration));
    const amountNow = elapsed < 0 ? 0 : amount * easeOutCubic(progress);
    if (base?.rotation) applyRotation(rig, base.rotation, amountNow, NaN, NaN);
  };
};

/** Deterministic walk cycle for a rig with optional left/right leg parts. */
export const walkCycle = ({ speed = 2.2, stride = 0.42, bob = 0.025, start = 0 } = {}) => {
  const key = 'walkCycle';
  return (context) => {
    const { rig, parts } = context || {};
    if (!rig) return;
    const base = baselineFor(rig, key);
    const elapsed = Math.max(0, secondsAt(context) - start);
    const phase = elapsed * speed * Math.PI * 2;
    if (base?.position) rig.position.y = base.position.y + Math.abs(Math.sin(phase)) * bob;
    const left = findPart(parts, ['leftleg', 'legleft', 'l_leg', 'kaki_kiri']);
    const right = findPart(parts, ['rightleg', 'legright', 'r_leg', 'kaki_kanan']);
    if (left?.rotation) applyRotation(left, baselineFor(left, key)?.rotation, Math.sin(phase) * stride, NaN, NaN);
    if (right?.rotation) applyRotation(right, baselineFor(right, key)?.rotation, -Math.sin(phase) * stride, NaN, NaN);
  };
};

/** Camera keyframe helpers. Each key matches sceneKit.sampleKeys: [seconds, position, target, fov]. */
export const cameraShot = ({ from = 0, to = 2, positionFrom, positionTo, targetFrom = [0, 1.2, 0], targetTo = targetFrom, fovFrom = 48, fovTo = fovFrom } = {}) => {
  if (!positionFrom || !positionTo) throw new Error('cameraShot requires positionFrom and positionTo');
  return [
    [from, positionFrom, targetFrom, fovFrom],
    [to, positionTo, targetTo, fovTo],
  ];
};

export const cameraPresets = {
  cinematicPushIn: (from, to, position = [0, 2.1, 7], target = [0, 1.2, 0]) => cameraShot({
    from, to, positionFrom: position, positionTo: [position[0], position[1], position[2] - 1.15],
    targetFrom: target, targetTo: target, fovFrom: 48, fovTo: 42,
  }),
  slowPullBack: (from, to, position = [0, 2.1, 5.8], target = [0, 1.2, 0]) => cameraShot({
    from, to, positionFrom: position, positionTo: [position[0], position[1], position[2] + 1.8],
    targetFrom: target, targetTo: target, fovFrom: 42, fovTo: 50,
  }),
  reactionCloseUp: (from, to, position = [1.25, 1.8, 4.2], target = [0, 1.45, 0]) => cameraShot({
    from, to, positionFrom: position, positionTo: [position[0] * 0.8, position[1], position[2] - 0.35],
    targetFrom: target, targetTo: [target[0], target[1] + 0.08, target[2]], fovFrom: 38, fovTo: 34,
  }),
  establishingWide: (from, to, position = [0, 4.2, 11], target = [0, 1, 0]) => cameraShot({
    from, to, positionFrom: position, positionTo: [position[0] + 0.35, position[1], position[2] - 0.25],
    targetFrom: target, targetTo: target, fovFrom: 56, fovTo: 54,
  }),
};

/** Frame-driven micro camera shake. Call from sceneKit config.postCamera. */
export const cameraShake = ({ startFrame = 0, durationFrames = 10, intensity = 0.035, frequency = 2.4 } = {}) => ({ camera, frame }) => {
  if (!camera || frame < startFrame || frame >= startFrame + durationFrames) return;
  const elapsed = frame - startFrame;
  const envelope = 1 - elapsed / Math.max(1, durationFrames);
  camera.position.x += Math.sin(elapsed * frequency) * intensity * envelope;
  camera.position.y += Math.cos(elapsed * frequency * 1.37) * intensity * envelope * 0.6;
};

/** Deterministic eased scalar useful for prop reveals, lights and scene-specific effects. */
export const revealProgress = (frame, { fromFrame = 0, durationFrames = 18, easing = easeOutCubic } = {}) => {
  if (frame < fromFrame) return 0;
  if (durationFrames <= 0) return 1;
  return easing((frame - fromFrame) / durationFrames);
};
