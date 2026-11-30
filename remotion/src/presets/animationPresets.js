/**
 * Buluh FC reusable Remotion / Three.js animation presets.
 *
 * These presets are deterministic: they derive transforms from the requested
 * frame/time and never use wall-clock time, so Remotion can render frames in
 * any order. They are deliberately rig-agnostic and only touch standard
 * Object3D transforms plus optional named parts when those parts exist.
 *
 * Layering convention: combineActorPresets freezes a rest-pose snapshot of the
 * rig and its parts on the first invocation, before any preset writes, so
 * baselines stay pristine whatever frame Remotion renders first. Transient
 * presets write `baseline + offset` on every frame (offset 0 outside their
 * window) so they always return exactly to rest. Continuous presets
 * (weightShift, crowdWave, nodAlong, ...) are periodic and deterministic.
 * Presets that animate the SAME object+axis from the same stack still
 * last-write-wins — avoid stacking two presets on one axis.
 *
 * Sections:
 *   1. Math + easing utilities
 *   2. Rig part resolution
 *   3. Baseline transform bookkeeping
 *   4. Actor presets (existing + expressive acting + idle life)
 *   5. Camera keyframe helpers ([seconds, position, target, fov])
 *   6. Post-camera effects (shake, drift, punch, tilt)
 *   7. Prop / transition scalar helpers
 */

export const PRESET_FPS = 30;

/* ------------------------------------------------------------------ *
 * 1. Math + easing utilities
 * ------------------------------------------------------------------ */

export const clamp01 = (value) => Math.max(0, Math.min(1, value));
export const lerp = (a, b, amount) => a + (b - a) * amount;
export const smoothstep = (value) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};
export const easeOutCubic = (value) => 1 - Math.pow(1 - clamp01(value), 3);
export const easeInCubic = (value) => Math.pow(clamp01(value), 3);
export const easeOutQuad = (value) => 1 - Math.pow(1 - clamp01(value), 2);
export const easeOutQuint = (value) => 1 - Math.pow(1 - clamp01(value), 5);
export const easeInOutSine = (value) => -(Math.cos(Math.PI * clamp01(value)) - 1) / 2;
export const easeInOutCubic = (value) => {
  const t = clamp01(value);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
export const easeOutBack = (value, overshoot = 1.70158) => {
  const t = clamp01(value);
  const c3 = overshoot + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + overshoot * Math.pow(t - 1, 2);
};
export const easeOutElastic = (value) => {
  const t = clamp01(value);
  const c4 = (2 * Math.PI) / 3;
  if (t === 0) return 0;
  if (t === 1) return 1;
  return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
};
export const easeOutBounce = (value) => {
  let t = clamp01(value);
  const n1 = 7.5625;
  const d1 = 2.75;
  if (t < 1 / d1) return n1 * t * t;
  if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
  if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
  return n1 * (t -= 2.625 / d1) * t + 0.984375;
};

/**
 * Deterministic pseudo-random scalar in [0, 1) from one or more numeric seeds.
 * Pure integer math, so the same seeds always produce the same value across
 * runs, machines and render orders. Use it for glance direction, fidget
 * variety and crowd phase offsets.
 */
export const hash01 = (...values) => {
  let h = 2166136261 >>> 0;
  values.forEach((v) => {
    const n = Math.floor((Number.isFinite(v) ? v : 0) * 1024) | 0;
    h = (h ^ (n & 0xffff)) >>> 0;
    h = Math.imul(h, 16777619) >>> 0;
    h = (h ^ ((n >>> 16) & 0xffff)) >>> 0;
    h = Math.imul(h, 16777619) >>> 0;
  });
  h ^= h >>> 13;
  h = Math.imul(h, 1274126177) >>> 0;
  return (h ^ (h >>> 16)) / 4294967296;
};

/** Simple sine wave scalar, handy for prop bob and light sweeps. */
export const wave = (t, { amplitude = 1, frequency = 1, phase = 0 } = {}) =>
  amplitude * Math.sin(t * Math.PI * 2 * frequency + phase);

/** Cosine oscillation that decays after `start` (impacts, recoils, settles). */
export const dampedWave = (t, { amplitude = 1, frequency = 1, damping = 1.2, phase = 0, start = 0 } = {}) => {
  const elapsed = t - start;
  if (elapsed < 0) return 0;
  return amplitude * Math.exp(-damping * elapsed) * Math.cos(elapsed * Math.PI * 2 * frequency + phase);
};

/**
 * Attack / hold / release envelope in seconds. Returns 0 before start,
 * ramps 0 -> 1 over `attack`, holds 1 through `hold` (Infinity = hold to the
 * end of the shot) and falls 1 -> 0 over `release`. Zero total footprint
 * outside the window, so transient presets return exactly to baseline.
 */
export const pulseEnvelope = (elapsed, { attack = 0.15, hold = 0, release = 0.25 } = {}) => {
  if (!Number.isFinite(elapsed) || elapsed < 0) return 0;
  if (elapsed < attack) return smoothstep(elapsed / Math.max(0.0001, attack));
  if (elapsed < attack + hold) return 1;
  const released = (elapsed - attack - hold) / Math.max(0.0001, release);
  if (released >= 1) return 0;
  return 1 - smoothstep(released);
};

/* ------------------------------------------------------------------ *
 * 2. Rig part resolution
 * ------------------------------------------------------------------ */

const HEAD_TOKENS = ['head', 'kepala'];
const TORSO_TOKENS = ['torso', 'badan', 'body'];
const PELVIS_TOKENS = ['pelvis', 'pelvisgroup'];
const LEFT_ARM_TOKENS = ['leftarm', 'armleft', 'l_arm', 'tangan_kiri'];
const RIGHT_ARM_TOKENS = ['rightarm', 'armright', 'r_arm', 'tangan_kanan'];
const LEFT_LEG_TOKENS = ['leftleg', 'legleft', 'l_leg', 'kaki_kiri'];
const RIGHT_LEG_TOKENS = ['rightleg', 'legright', 'r_leg', 'kaki_kanan'];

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

/** Public part lookup for episode adapters and custom presets. */
export const findBodyPart = (parts, tokens) => findPart(parts, tokens);

const secondsAt = (context) => Number.isFinite(context?.t)
  ? context.t
  : (Number.isFinite(context?.frame) ? context.frame / PRESET_FPS : 0);

/* ------------------------------------------------------------------ *
 * 3. Baseline transform bookkeeping
 *
 * Every preset writes `baseline + offset` so each frame stays a pure
 * function of the frame number. Baselines come from a rest snapshot that is
 * frozen from the rig + parts on the FIRST animate invocation, BEFORE any
 * preset in the stack writes a transform. That keeps baselines pristine even
 * when Remotion starts rendering mid-sequence (parallel render tabs, stills)
 * and even when several presets in one stack animate the same object.
 * ------------------------------------------------------------------ */

const restSnapshotFor = (context) => {
  const { rig, parts } = context || {};
  if (!rig) return null;
  if (!rig.userData) rig.userData = {};
  let snap = rig.userData.__buluhRestSnapshot;
  if (!snap) {
    snap = new Map();
    const collect = (obj) => {
      if (obj && !snap.has(obj)) {
        snap.set(obj, {
          position: obj.position?.clone?.(),
          rotation: obj.rotation?.clone?.(),
          scale: obj.scale?.clone?.(),
        });
      }
    };
    collect(rig);
    if (parts) {
      (Array.isArray(parts) ? parts : Object.values(parts)).forEach((part) => collect(part));
    }
    rig.userData.__buluhRestSnapshot = snap;
  }
  return snap;
};

const baselineFor = (context, target, key) => {
  if (!target) return null;
  if (!target.userData) target.userData = {};
  const store = target.userData.__buluhPresetBaseline || (target.userData.__buluhPresetBaseline = {});
  if (!store[key]) {
    const fromRest = restSnapshotFor(context)?.get(target);
    store[key] = fromRest || {
      position: target.position?.clone?.(),
      rotation: target.rotation?.clone?.(),
      scale: target.scale?.clone?.(),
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

const applyScaleY = (object, baseline, sy) => {
  if (!object?.scale || !baseline) return;
  object.scale.y = baseline.y * (1 + sy);
  object.scale.x = baseline.x * (1 - sy * 0.5);
  object.scale.z = baseline.z * (1 - sy * 0.5);
};

/** Compose multiple actor behaviours; each behaviour receives the normal actor context. Freezes the rest snapshot first so layered presets never contaminate each other's baselines. */
export const combineActorPresets = (...presets) => (context) => {
  restSnapshotFor(context);
  presets.filter(Boolean).forEach((preset) => preset(context));
};

/* ------------------------------------------------------------------ *
 * 4. Actor presets — core idle + locomotion (unchanged behaviour)
 * ------------------------------------------------------------------ */

/** Gentle breathing and micro-sway. Safe as a default animation for any character rig. */
export const idleBreathing = ({ amplitude = 0.018, speed = 1.7, sway = 0.012 } = {}) => {
  const key = 'idleBreathing';
  return (context) => {
    const { rig } = context || {};
    if (!rig) return;
    const base = baselineFor(context, rig, key);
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
    const head = findPart(parts, HEAD_TOKENS);
    const target = head || rig;
    if (!target?.rotation) return;
    const base = baselineFor(context, target, key)?.rotation;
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
    const target = findPart(parts, HEAD_TOKENS) || rig;
    if (!target?.rotation) return;
    const base = baselineFor(context, target, key)?.rotation;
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
    const tokens = side === 'left' ? LEFT_ARM_TOKENS : RIGHT_ARM_TOKENS;
    const arm = findPart(parts, tokens);
    if (!arm?.rotation) return;
    const base = baselineFor(context, arm, key)?.rotation;
    const elapsed = secondsAt(context) - start;
    const progress = clamp01(elapsed / Math.max(0.01, duration));
    const envelope = elapsed < 0 || elapsed > duration ? 0 : Math.sin(Math.PI * progress);
    applyRotation(arm, base, -lift * envelope, NaN, swing * envelope);
  };
};

/**
 * A quick shoulder/head slump for disappointment; uses the full rig as fallback.
 * With defaults the slump is held for the rest of the shot (existing behaviour).
 * Pass `hold` (seconds) + `recover` (seconds) to let the character recover.
 */
export const disappointedSlump = ({ start = 0, duration = 0.6, amount = 0.18, hold = Infinity, recover = 0 } = {}) => {
  const key = 'disappointedSlump';
  return (context) => {
    const { rig } = context || {};
    if (!rig) return;
    const base = baselineFor(context, rig, key);
    const elapsed = secondsAt(context) - start;
    const progress = clamp01(elapsed / Math.max(0.01, duration));
    let amountNow = elapsed < 0 ? 0 : amount * easeOutCubic(progress);
    if (recover > 0 && elapsed > duration + hold) {
      amountNow = amount * (1 - smoothstep((elapsed - duration - hold) / recover));
    }
    if (base?.rotation) applyRotation(rig, base.rotation, amountNow, NaN, NaN);
  };
};

/** Deterministic walk cycle for a rig with optional left/right leg parts. */
export const walkCycle = ({ speed = 2.2, stride = 0.42, bob = 0.025, start = 0 } = {}) => {
  const key = 'walkCycle';
  return (context) => {
    const { rig, parts } = context || {};
    if (!rig) return;
    const base = baselineFor(context, rig, key);
    const elapsed = Math.max(0, secondsAt(context) - start);
    const phase = elapsed * speed * Math.PI * 2;
    if (base?.position) rig.position.y = base.position.y + Math.abs(Math.sin(phase)) * bob;
    const left = findPart(parts, LEFT_LEG_TOKENS);
    const right = findPart(parts, RIGHT_LEG_TOKENS);
    if (left?.rotation) applyRotation(left, baselineFor(context, left, key)?.rotation, Math.sin(phase) * stride, NaN, NaN);
    if (right?.rotation) applyRotation(right, baselineFor(context, right, key)?.rotation, -Math.sin(phase) * stride, NaN, NaN);
  };
};

/* ------------------------------------------------------------------ *
 * 4b. Actor presets — expressive acting beats
 * ------------------------------------------------------------------ */

/**
 * Celebration jump with anticipation crouch, squash & stretch, both arms up.
 * Lands exactly back on baseline at the end of the (last) cycle.
 */
export const celebrationJump = ({ start = 0, duration = 1.0, height = 0.32, squash = 0.16, stretch = 0.10, armLift = 1.05, repeats = 1 } = {}) => {
  const rigKey = 'celebrationJump';
  const leftKey = 'celebrationJump:left';
  const rightKey = 'celebrationJump:right';
  return (context) => {
    const { rig, parts } = context || {};
    if (!rig) return;
    const base = baselineFor(context, rig, rigKey);
    const elapsed = secondsAt(context) - start;
    const count = Math.max(1, Math.floor(repeats));
    const cycle = Math.max(0.25, duration / count);
    const active = elapsed >= 0 && elapsed < duration ? 1 : 0;
    const p = active ? (elapsed % cycle) / cycle : 1;
    let y = 0;
    let sy = 0;
    if (p < 0.18) {
      const k = smoothstep(p / 0.18);
      y = -0.3 * height * k;
      sy = -squash * k;
    } else if (p < 0.85) {
      const a = (p - 0.18) / 0.67;
      y = height * Math.sin(Math.PI * a);
      sy = stretch * Math.sin(Math.PI * Math.min(1, a * 2.4));
    } else {
      const k = 1 - smoothstep((p - 0.85) / 0.15);
      sy = -squash * k;
    }
    if (base?.position) rig.position.y = base.position.y + y;
    if (base?.scale) applyScaleY(rig, base.scale, sy);
    const armEnv = active * Math.sin(Math.PI * clamp01((p - 0.1) / 0.8));
    const left = findPart(parts, LEFT_ARM_TOKENS);
    const right = findPart(parts, RIGHT_ARM_TOKENS);
    if (left?.rotation) applyRotation(left, baselineFor(context, left, leftKey)?.rotation, NaN, NaN, -armLift * armEnv);
    if (right?.rotation) applyRotation(right, baselineFor(context, right, rightKey)?.rotation, NaN, NaN, armLift * armEnv);
  };
};

/** Rapid small excited bounces with arm flare and synced head bob (fan energy). */
export const excitedBounce = ({ start = 0, duration = 1.2, height = 0.09, speed = 3.2, armFlare = 0.35, headBob = 0.07 } = {}) => {
  const rigKey = 'excitedBounce';
  const leftKey = 'excitedBounce:left';
  const rightKey = 'excitedBounce:right';
  const headKey = 'excitedBounce:head';
  return (context) => {
    const { rig, parts } = context || {};
    if (!rig) return;
    const elapsed = secondsAt(context) - start;
    const t01 = clamp01(elapsed / Math.max(0.01, duration));
    const env = t01 <= 0 || t01 >= 1 ? 0 : Math.sin(Math.PI * t01);
    const bounce = Math.abs(Math.sin(Math.max(0, elapsed) * Math.PI * 2 * speed));
    const base = baselineFor(context, rig, rigKey);
    if (base?.position) rig.position.y = base.position.y + height * env * bounce;
    const armEnv = env * (0.35 + 0.65 * bounce);
    const left = findPart(parts, LEFT_ARM_TOKENS);
    const right = findPart(parts, RIGHT_ARM_TOKENS);
    if (left?.rotation) applyRotation(left, baselineFor(context, left, leftKey)?.rotation, NaN, NaN, -armFlare * armEnv);
    if (right?.rotation) applyRotation(right, baselineFor(context, right, rightKey)?.rotation, NaN, NaN, armFlare * armEnv);
    const head = findPart(parts, HEAD_TOKENS);
    if (head?.rotation) applyRotation(head, baselineFor(context, head, headKey)?.rotation, -headBob * env * bounce, NaN, NaN);
  };
};

/** Single-arm fist pump for victory beats: arm raises, pumps, rig bounces. */
export const victoryPump = ({ side = 'right', start = 0, duration = 1.1, lift = 1.35, pumpSpeed = 3.4, bounce = 0.03, headTilt = 0.1 } = {}) => {
  const dir = side === 'left' ? -1 : 1;
  const armKey = `victoryPump:${side}`;
  const rigKey = 'victoryPump';
  const headKey = 'victoryPump:head';
  return (context) => {
    const { rig, parts } = context || {};
    const arm = findPart(parts, side === 'left' ? LEFT_ARM_TOKENS : RIGHT_ARM_TOKENS);
    const elapsed = secondsAt(context) - start;
    const env = pulseEnvelope(elapsed, { attack: 0.14, hold: Math.max(0, duration - 0.42), release: 0.28 });
    if (rig) {
      const base = baselineFor(context, rig, rigKey);
      if (base?.position) rig.position.y = base.position.y + Math.abs(Math.sin(elapsed * pumpSpeed * Math.PI)) * bounce * env;
    }
    if (arm?.rotation) {
      const base = baselineFor(context, arm, armKey)?.rotation;
      const pump = (0.5 + 0.5 * Math.sin(elapsed * pumpSpeed * Math.PI * 2)) * 0.35 * env;
      applyRotation(arm, base, -pump, NaN, dir * lift * env);
    }
    const head = findPart(parts, HEAD_TOKENS);
    if (head?.rotation) applyRotation(head, baselineFor(context, head, headKey)?.rotation, NaN, NaN, -dir * headTilt * env);
  };
};

/** Facepalm beat: head drops, speaking-side arm swings up toward the face, torso slumps. */
export const facepalm = ({ start = 0, duration = 1.4, headDrop = 0.5, armLift = 1.35, side = 'right', torsoSlump = 0.1 } = {}) => {
  const dir = side === 'left' ? -1 : 1;
  const headKey = 'facepalm:head';
  const armKey = `facepalm:${side}`;
  const torsoKey = 'facepalm:torso';
  return (context) => {
    const { parts } = context || {};
    const elapsed = secondsAt(context) - start;
    const env = pulseEnvelope(elapsed, { attack: 0.22, hold: Math.max(0, duration - 0.55), release: 0.33 });
    const head = findPart(parts, HEAD_TOKENS);
    if (head?.rotation) applyRotation(head, baselineFor(context, head, headKey)?.rotation, -headDrop * env, NaN, NaN);
    const arm = findPart(parts, side === 'left' ? LEFT_ARM_TOKENS : RIGHT_ARM_TOKENS);
    if (arm?.rotation) {
      const base = baselineFor(context, arm, armKey)?.rotation;
      applyRotation(arm, base, -armLift * env, NaN, -dir * 0.7 * env);
    }
    const torso = findPart(parts, TORSO_TOKENS);
    if (torso?.rotation) applyRotation(torso, baselineFor(context, torso, torsoKey)?.rotation, torsoSlump * env, NaN, NaN);
  };
};

/** Surprise / bad-news flinch: fast recoil lean-back, step back, arms flare out. */
export const surpriseFlinch = ({ start = 0, duration = 0.6, recoil = 0.22, armSpread = 0.55, stepBack = 0.16, headTilt = 0.16 } = {}) => {
  const rigKey = 'surpriseFlinch';
  const leftKey = 'surpriseFlinch:left';
  const rightKey = 'surpriseFlinch:right';
  const headKey = 'surpriseFlinch:head';
  return (context) => {
    const { rig, parts } = context || {};
    if (!rig) return;
    const elapsed = secondsAt(context) - start;
    const env = pulseEnvelope(elapsed, { attack: 0.09, hold: Math.max(0, duration - 0.33), release: 0.24 });
    const base = baselineFor(context, rig, rigKey);
    if (base?.position) rig.position.z = base.position.z - stepBack * env;
    if (base?.rotation) applyRotation(rig, base.rotation, -recoil * env, NaN, NaN);
    const left = findPart(parts, LEFT_ARM_TOKENS);
    const right = findPart(parts, RIGHT_ARM_TOKENS);
    if (left?.rotation) applyRotation(left, baselineFor(context, left, leftKey)?.rotation, NaN, NaN, -armSpread * env);
    if (right?.rotation) applyRotation(right, baselineFor(context, right, rightKey)?.rotation, NaN, NaN, armSpread * env);
    const head = findPart(parts, HEAD_TOKENS);
    if (head?.rotation) applyRotation(head, baselineFor(context, head, headKey)?.rotation, -headTilt * env, NaN, NaN);
  };
};

/** Shrug: both arms raise, head tilts, chest lifts — "tak tahu la" beats. */
export const shoulderShrug = ({ start = 0, duration = 0.9, lift = 0.3, headTilt = 0.12, side = 'right' } = {}) => {
  const leftKey = 'shoulderShrug:left';
  const rightKey = 'shoulderShrug:right';
  const headKey = 'shoulderShrug:head';
  const torsoKey = 'shoulderShrug:torso';
  return (context) => {
    const { parts } = context || {};
    const elapsed = secondsAt(context) - start;
    const env = pulseEnvelope(elapsed, { attack: 0.16, hold: Math.max(0, duration - 0.4), release: 0.24 });
    const left = findPart(parts, LEFT_ARM_TOKENS);
    const right = findPart(parts, RIGHT_ARM_TOKENS);
    if (left?.rotation) applyRotation(left, baselineFor(context, left, leftKey)?.rotation, NaN, NaN, -lift * env);
    if (right?.rotation) applyRotation(right, baselineFor(context, right, rightKey)?.rotation, NaN, NaN, lift * env);
    const head = findPart(parts, HEAD_TOKENS);
    if (head?.rotation) applyRotation(head, baselineFor(context, head, headKey)?.rotation, NaN, NaN, (side === 'left' ? -1 : 1) * headTilt * env);
    const torso = findPart(parts, TORSO_TOKENS);
    if (torso?.rotation) applyRotation(torso, baselineFor(context, torso, torsoKey)?.rotation, -0.04 * env, NaN, NaN);
  };
};

/** Both arms explain / present, mirrored with a soft sway. Great for pitches and reveals. */
export const doubleHandGesture = ({ start = 0, duration = 1.0, lift = 0.75, spread = 0.28, sway = 0.1, swaySpeed = 1.6 } = {}) => {
  const leftKey = 'doubleHandGesture:left';
  const rightKey = 'doubleHandGesture:right';
  const headKey = 'doubleHandGesture:head';
  return (context) => {
    const { parts } = context || {};
    const elapsed = secondsAt(context) - start;
    const env = pulseEnvelope(elapsed, { attack: 0.2, hold: Math.max(0, duration - 0.5), release: 0.3 });
    const swayOsc = Math.sin(Math.max(0, elapsed) * Math.PI * 2 * swaySpeed) * sway;
    const left = findPart(parts, LEFT_ARM_TOKENS);
    const right = findPart(parts, RIGHT_ARM_TOKENS);
    if (left?.rotation) {
      const base = baselineFor(context, left, leftKey)?.rotation;
      applyRotation(left, base, -lift * env, NaN, -spread * env + swayOsc * env);
    }
    if (right?.rotation) {
      const base = baselineFor(context, right, rightKey)?.rotation;
      applyRotation(right, base, -lift * env, NaN, spread * env - swayOsc * env);
    }
    const head = findPart(parts, HEAD_TOKENS);
    if (head?.rotation) applyRotation(head, baselineFor(context, head, headKey)?.rotation, NaN, swayOsc * 0.5 * env, NaN);
  };
};

/** Lean toward the camera / listener. Holds for the shot by default (hold = Infinity). */
export const leanIn = ({ start = 0, duration = 0.5, amount = 0.22, stepForward = 0.22, hold = Infinity, release = 0.4 } = {}) => {
  const rigKey = 'leanIn';
  const torsoKey = 'leanIn:torso';
  const headKey = 'leanIn:head';
  return (context) => {
    const { rig, parts } = context || {};
    if (!rig) return;
    const elapsed = secondsAt(context) - start;
    const env = pulseEnvelope(elapsed, { attack: Math.max(0.05, duration), hold, release });
    const base = baselineFor(context, rig, rigKey);
    if (base?.position) rig.position.z = base.position.z + stepForward * env;
    if (base?.rotation) applyRotation(rig, base.rotation, amount * 0.35 * env, NaN, NaN);
    const torso = findPart(parts, TORSO_TOKENS);
    if (torso?.rotation) applyRotation(torso, baselineFor(context, torso, torsoKey)?.rotation, amount * env, NaN, NaN);
    const head = findPart(parts, HEAD_TOKENS);
    if (head?.rotation) applyRotation(head, baselineFor(context, head, headKey)?.rotation, amount * 0.45 * env, NaN, NaN);
  };
};

/** Turn the head (with optional torso follow) toward a character or camera, hold, return. */
export const headTurn = ({ start = 0, duration = 0.45, angle = 0.55, hold = 0.35, returnDuration = 0.45, torsoFollow = 0.3 } = {}) => {
  const headKey = 'headTurn:head';
  const torsoKey = 'headTurn:torso';
  return (context) => {
    const { parts } = context || {};
    const elapsed = secondsAt(context) - start;
    const total = duration + hold + returnDuration;
    let angleNow = 0;
    if (elapsed >= 0 && elapsed < total) {
      if (elapsed < duration) angleNow = angle * smoothstep(elapsed / Math.max(0.0001, duration));
      else if (elapsed < duration + hold) angleNow = angle;
      else angleNow = angle * (1 - smoothstep((elapsed - duration - hold) / Math.max(0.0001, returnDuration)));
    }
    const head = findPart(parts, HEAD_TOKENS);
    if (head?.rotation) applyRotation(head, baselineFor(context, head, headKey)?.rotation, NaN, angleNow, NaN);
    if (torsoFollow) {
      const torso = findPart(parts, TORSO_TOKENS);
      if (torso?.rotation) applyRotation(torso, baselineFor(context, torso, torsoKey)?.rotation, NaN, angleNow * torsoFollow, NaN);
    }
  };
};

/** Sustained dejected head hang (head down, torso slumped). Holds until `recover`. */
export const dejectedHeadHang = ({ start = 0, drop = 0.5, duration = 0.7, hold = Infinity, recover = 0, torsoSlump = 0.16 } = {}) => {
  const headKey = 'dejectedHeadHang:head';
  const torsoKey = 'dejectedHeadHang:torso';
  const rigKey = 'dejectedHeadHang';
  return (context) => {
    const { rig, parts } = context || {};
    if (!rig) return;
    const elapsed = secondsAt(context) - start;
    const env = pulseEnvelope(elapsed, { attack: Math.max(0.05, duration), hold, release: recover });
    const base = baselineFor(context, rig, rigKey);
    if (base?.position) rig.position.y = base.position.y - 0.02 * env;
    const head = findPart(parts, HEAD_TOKENS);
    if (head?.rotation) applyRotation(head, baselineFor(context, head, headKey)?.rotation, -drop * env, NaN, NaN);
    const torso = findPart(parts, TORSO_TOKENS);
    if (torso?.rotation) applyRotation(torso, baselineFor(context, torso, torsoKey)?.rotation, torsoSlump * env, NaN, NaN);
  };
};

/* ------------------------------------------------------------------ *
 * 4c. Actor presets — idle & background life
 * ------------------------------------------------------------------ */

/** Slow side-to-side weight shift; keeps standing characters from looking frozen. */
export const weightShift = ({ period = 3.4, amount = 0.05, sway = 0.035, phase = 0 } = {}) => {
  const key = 'weightShift';
  return (context) => {
    const { rig } = context || {};
    if (!rig) return;
    const base = baselineFor(context, rig, key);
    const t = secondsAt(context);
    const cyc = Math.sin((t * Math.PI * 2) / Math.max(0.1, period) + phase);
    if (base?.position) {
      rig.position.x = base.position.x + cyc * amount;
      rig.position.y = base.position.y - Math.abs(cyc) * amount * 0.3;
    }
    applyRotation(rig, base?.rotation, NaN, NaN, cyc * sway);
  };
};

/* ------------------------------------------------------------------ *
 * 4c. Standing states — planted athletic idles and talking callouts.
 *
 * These replace the frozen A-pose / arms-at-sides default for stationary
 * characters. NOTHING here plays a leg-swing cycle: when a character's world
 * (x, z) delta is zero, its feet stay planted on the turf. Every frequency is
 * a slow human-scale rhythm and every offset is driven by `phaseOffset`
 * (e.g. `index * 1.73` or the jersey number) so a group of players never
 * breathes or sways in robotic unison. Pure functions of frame / t.
 * ------------------------------------------------------------------ */

/**
 * On-pitch footballer standing idle: planted shoulder-width stance with a
 * subtle knee flex, breathing chest bob (~0.45–0.65 Hz), lateral weight
 * shift (~0.25 Hz), relaxed shoulders with slightly bent elbows and
 * asynchronous micro-sway, and a slow deterministic head scan.
 * Pair with transient presets (handGesture, headTurn, victoryPump…) —
 * they are applied after this one and win during their windows.
 */
export const athleticIdle = ({
  phaseOffset = 0,
  breathAmp = 0.016,
  breathHz = 0.55,
  swayAmp = 0.025,
  swayHz = 0.25,
  stance = 0.05,
  elbowBend = -0.18,
  shoulderRelax = 0.1,
  headScan = 0.11,
  lean = 0,
} = {}) => {
  const rigKey = 'athleticIdle:rig';
  const legKey = 'athleticIdle:legs';
  const armKey = 'athleticIdle:arms';
  const headKey = 'athleticIdle:head';
  const torsoKey = 'athleticIdle:torso';
  const TAU = Math.PI * 2;
  return (context) => {
    const { rig, parts } = context || {};
    if (!rig) return;
    const t = secondsAt(context) + phaseOffset;
    const breath = Math.sin(t * TAU * breathHz);
    const sway = Math.sin(t * TAU * swayHz);

    const rigBase = baselineFor(context, rig, rigKey);
    // Chest breathing bob + gentle lateral weight shift (whole body).
    if (rigBase?.position) rig.position.y = rigBase.position.y + breath * breathAmp;
    applyRotation(rig, rigBase?.rotation, NaN, NaN, sway * swayAmp);

    // Planted athletic stance: slight leg splay + relaxed knee micro-flex.
    // NO alternating swing — the feet never leave the turf.
    const leftLeg = findPart(parts, LEFT_LEG_TOKENS);
    const rightLeg = findPart(parts, RIGHT_LEG_TOKENS);
    if (leftLeg?.rotation) {
      applyRotation(leftLeg, baselineFor(context, leftLeg, legKey)?.rotation, 0.02 + breath * 0.008, NaN, stance);
    }
    if (rightLeg?.rotation) {
      applyRotation(rightLeg, baselineFor(context, rightLeg, legKey)?.rotation, 0.02 - breath * 0.008, NaN, -stance);
    }

    // Arms: shoulders relaxed slightly outward, elbows bent a little forward,
    // micro-sway asynchronous between the two arms (offset phases).
    const leftArm = findPart(parts, LEFT_ARM_TOKENS);
    const rightArm = findPart(parts, RIGHT_ARM_TOKENS);
    if (leftArm?.rotation) {
      applyRotation(
        leftArm,
        baselineFor(context, leftArm, armKey)?.rotation,
        elbowBend + Math.sin(t * TAU * breathHz + 1.1) * 0.03,
        NaN,
        -shoulderRelax + sway * 0.02,
      );
    }
    if (rightArm?.rotation) {
      applyRotation(
        rightArm,
        baselineFor(context, rightArm, armKey)?.rotation,
        elbowBend + Math.sin(t * TAU * breathHz + 2.6) * 0.03,
        NaN,
        shoulderRelax - sway * 0.02,
      );
    }

    // Head / gaze life: slow scan drift, tiny vertical settles.
    const head = findPart(parts, HEAD_TOKENS);
    if (head?.rotation) {
      applyRotation(
        head,
        baselineFor(context, head, headKey)?.rotation,
        Math.sin(t * TAU * 0.21 + 0.7) * 0.03,
        Math.sin(t * TAU * 0.13) * headScan,
        NaN,
      );
    }

    // Optional torso lean + counter-roll so the chest reads the weight shift.
    const torso = findPart(parts, TORSO_TOKENS);
    if (torso?.rotation) {
      applyRotation(torso, baselineFor(context, torso, torsoKey)?.rotation, lean, NaN, -sway * 0.012);
    }
    if (torso?.position && baselineFor(context, torso, torsoKey)?.position) {
      const torsoBase = baselineFor(context, torso, torsoKey);
      torso.position.y = torsoBase.position.y + breath * 0.012;
    }
  };
};

/**
 * On-pitch urgent callout (Rizal warning Azam, Azam covering the middle):
 * plant the lower body with `athleticIdle` and add this on top — torso leaned
 * slightly forward, one arm pointing toward the space/teammate with a soft
 * syllable-emphasis pulse, the other arm balancing naturally.
 */
export const talkingUrgent = ({
  side = 'right',
  start = 0,
  duration = 2.0,
  point = -1.2,
  leanTorso = 0.08,
  pulseHz = 2.2,
  phaseOffset = 0,
} = {}) => {
  const armKey = 'talkingUrgent:arm';
  const torsoKey = 'talkingUrgent:torso';
  const TAU = Math.PI * 2;
  return (context) => {
    const { parts } = context || {};
    const t = secondsAt(context) + phaseOffset;
    const elapsed = t - phaseOffset - start;
    const env = pulseEnvelope(elapsed, { attack: 0.25, hold: Math.max(0, duration - 0.6), release: 0.35 });
    if (env <= 0) return;
    const torso = findPart(parts, TORSO_TOKENS);
    if (torso?.rotation) {
      applyRotation(torso, baselineFor(context, torso, torsoKey)?.rotation, leanTorso * env, NaN, NaN);
    }
    const tokens = side === 'left' ? LEFT_ARM_TOKENS : RIGHT_ARM_TOKENS;
    const arm = findPart(parts, tokens);
    if (arm?.rotation) {
      const pulse = Math.sin(t * TAU * pulseHz) * 0.12;
      applyRotation(arm, baselineFor(context, arm, armKey)?.rotation, (point + pulse) * env, NaN, NaN);
    }
  };
};

/**
 * Coach on the touchline: feet firmly planted (combine with `athleticIdle`),
 * calm breathing, and natural two-hand tactical gestures — a palms-down
 * "calm down / press wide" press with slightly asynchronous arms instead of
 * stiff straight arms twitching at the sides.
 */
export const coachTouchlineTalk = ({
  start = 0,
  duration = 3.0,
  pressHz = 1.4,
  pressDepth = 0.3,
  phaseOffset = 0,
} = {}) => {
  const armKey = 'coachTouchlineTalk:arms';
  const torsoKey = 'coachTouchlineTalk:torso';
  const TAU = Math.PI * 2;
  return (context) => {
    const { parts } = context || {};
    const t = secondsAt(context) + phaseOffset;
    const elapsed = t - phaseOffset - start;
    const env = pulseEnvelope(elapsed, { attack: 0.3, hold: Math.max(0, duration - 0.7), release: 0.4 });
    if (env <= 0) return;
    const press = Math.sin(t * TAU * pressHz) * pressDepth;
    const leftArm = findPart(parts, LEFT_ARM_TOKENS);
    const rightArm = findPart(parts, RIGHT_ARM_TOKENS);
    if (leftArm?.rotation) {
      applyRotation(
        leftArm,
        baselineFor(context, leftArm, armKey)?.rotation,
        (-0.72 - press) * env,
        NaN,
        -0.16 * env,
      );
    }
    if (rightArm?.rotation) {
      applyRotation(
        rightArm,
        baselineFor(context, rightArm, armKey)?.rotation,
        (-0.62 + Math.sin(t * TAU * pressHz + 0.9) * pressDepth) * env,
        NaN,
        0.16 * env,
      );
    }
    const torso = findPart(parts, TORSO_TOKENS);
    if (torso?.rotation) {
      applyRotation(torso, baselineFor(context, torso, torsoKey)?.rotation, 0.06 * env, NaN, NaN);
    }
  };
};

/** Occasional quick glances left/right with deterministic (seeded) direction and size. */
export const microGlance = ({ seed = 1, every = 2.6, glance = 0.55, angle = 0.4, torsoFollow = 0.18 } = {}) => {
  const headKey = 'microGlance:head';
  const torsoKey = 'microGlance:torso';
  return (context) => {
    const { parts } = context || {};
    const t = secondsAt(context);
    const interval = Math.max(0.2, every);
    const length = Math.max(0.15, glance);
    let env = 0;
    let dir = 1;
    let mag = 0;
    if (t >= interval) {
      const k = Math.floor((t - interval) / interval);
      const elapsed = t - (interval + k * interval);
      if (elapsed >= 0 && elapsed <= length) {
        env = pulseEnvelope(elapsed, { attack: length * 0.3, hold: length * 0.4, release: length * 0.3 });
        dir = hash01(seed, k, 1.3) < 0.5 ? -1 : 1;
        mag = 0.55 + 0.45 * hash01(seed, k, 7.9);
      }
    }
    const head = findPart(parts, HEAD_TOKENS);
    if (head?.rotation) applyRotation(head, baselineFor(context, head, headKey)?.rotation, NaN, dir * angle * mag * env, NaN);
    if (torsoFollow) {
      const torso = findPart(parts, TORSO_TOKENS);
      if (torso?.rotation) applyRotation(torso, baselineFor(context, torso, torsoKey)?.rotation, NaN, dir * angle * mag * env * torsoFollow, NaN);
    }
  };
};

/** Occasional tiny full-body fidget twitch, deterministic per seed. */
export const idleFidget = ({ seed = 3, every = 4.2, twitch = 0.12, amount = 0.045, shoulder = 0.05 } = {}) => {
  const key = 'idleFidget';
  return (context) => {
    const { rig } = context || {};
    if (!rig) return;
    const t = secondsAt(context);
    const interval = Math.max(0.3, every);
    const twitchLength = Math.max(0.1, twitch);
    let env = 0;
    let dir = 1;
    if (t >= interval) {
      const k = Math.floor((t - interval) / interval);
      const elapsed = t - (interval + k * interval);
      if (elapsed >= 0 && elapsed <= twitchLength * 3) {
        env = pulseEnvelope(elapsed, { attack: twitchLength, hold: twitchLength * 0.4, release: twitchLength });
        dir = hash01(seed, k, 4.4) < 0.5 ? -1 : 1;
      }
    }
    const base = baselineFor(context, rig, key);
    if (base?.position) rig.position.x = base.position.x + dir * amount * env;
    applyRotation(rig, base?.rotation, NaN, NaN, dir * shoulder * env);
  };
};

/** Stadium wave for background crowds: phase offsets per character create the travelling wave. */
export const crowdWave = ({ start = 0, phase = 0, amplitude = 0.12, speed = 1.4, armLift = 0.9 } = {}) => {
  const rigKey = 'crowdWave';
  const leftKey = 'crowdWave:left';
  const rightKey = 'crowdWave:right';
  return (context) => {
    const { rig, parts } = context || {};
    if (!rig) return;
    const t = secondsAt(context) - start;
    const cyc = t < 0 ? 0 : Math.sin(t * speed * Math.PI * 2 - phase);
    const lift = Math.max(0, cyc);
    const base = baselineFor(context, rig, rigKey);
    if (base?.position) rig.position.y = base.position.y + amplitude * lift;
    const left = findPart(parts, LEFT_ARM_TOKENS);
    const right = findPart(parts, RIGHT_ARM_TOKENS);
    if (left?.rotation) applyRotation(left, baselineFor(context, left, leftKey)?.rotation, NaN, NaN, -armLift * lift);
    if (right?.rotation) applyRotation(right, baselineFor(context, right, rightKey)?.rotation, NaN, NaN, armLift * lift);
  };
};

/** Rhythmic bob to the BGM beat — fans and players vibing on the sideline. */
export const nodAlong = ({ start = 0, bpm = 96, amount = 0.14, attack = 0.5, hold = Infinity, release = 0.5, torsoFollow = 0.25 } = {}) => {
  const headKey = 'nodAlong:head';
  const torsoKey = 'nodAlong:torso';
  return (context) => {
    const { parts } = context || {};
    const elapsed = secondsAt(context) - start;
    const env = pulseEnvelope(elapsed, { attack, hold, release });
    const beat = Math.sin(Math.max(0, elapsed) * (bpm / 60) * Math.PI * 2);
    const bob = (0.45 + 0.55 * Math.max(0, beat)) * env;
    const head = findPart(parts, HEAD_TOKENS);
    if (head?.rotation) applyRotation(head, baselineFor(context, head, headKey)?.rotation, -amount * bob, NaN, NaN);
    if (torsoFollow) {
      const torso = findPart(parts, TORSO_TOKENS);
      if (torso?.rotation) applyRotation(torso, baselineFor(context, torso, torsoKey)?.rotation, amount * torsoFollow * bob, NaN, NaN);
    }
  };
};

/* ------------------------------------------------------------------ *
 * 5. Camera keyframe helpers. Each key matches sceneKit.sampleKeys:
 *    [seconds, position, target, fov]
 * ------------------------------------------------------------------ */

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
  /** Over-the-shoulder: camera behind `side` of a speaker, looking at the listener. */
  overTheShoulder: (from, to, opts = {}) => {
    const { side = 1, distance = 3.2, height = 1.75, target, fov = 42, pushIn = 0.4 } = opts;
    const look = target || [-side * 0.55, 1.4, 0];
    return cameraShot({
      from, to,
      positionFrom: [side * 0.85, height, distance],
      positionTo: [side * 0.85, height - 0.05, distance - pushIn],
      targetFrom: look,
      targetTo: [look[0], look[1] + 0.05, look[2]],
      fovFrom: fov, fovTo: fov - 4,
    });
  },
  /** Low angle looking up — the hero/dominant framing for big lines. */
  lowAngleHero: (from, to, { distance = 4.4, height = 0.5, side = 0.55, target = [0, 1.5, 0], fov = 44 } = {}) => cameraShot({
    from, to,
    positionFrom: [side, height, distance],
    positionTo: [side * 0.6, height + 0.12, distance - 0.55],
    targetFrom: target, targetTo: [target[0], target[1] + 0.08, target[2]],
    fovFrom: fov + 2, fovTo: fov - 3,
  }),
  /** High angle looking down — pressure, debt, feeling small. */
  highAnglePressure: (from, to, { height = 4.3, distance = 4.9, side = 0.75, target = [0, 1.05, 0], fov = 48 } = {}) => cameraShot({
    from, to,
    positionFrom: [side, height, distance],
    positionTo: [side * 0.55, height - 0.45, distance - 0.4],
    targetFrom: target, targetTo: target,
    fovFrom: fov, fovTo: fov - 3,
  }),
  /** Dolly-zoom (Vertigo) push: subject stays framed while the background stretches. */
  vertigoPush: (from, to, { position = [0, 1.85, 5.4], target = [0, 1.35, 0], travel = 1.35, fovFrom = 40, fovTo = 54 } = {}) => cameraShot({
    from, to,
    positionFrom: position,
    positionTo: [position[0], position[1] - 0.08, position[2] - travel],
    targetFrom: target, targetTo: target,
    fovFrom, fovTo,
  }),
  /** Crane down from above the set to eye level. */
  craneDown: (from, to, { fromHeight = 4.4, toHeight = 1.75, distance = 6.2, side = 0.5, target = [0, 1.25, 0], fov = 48 } = {}) => cameraShot({
    from, to,
    positionFrom: [side, fromHeight, distance],
    positionTo: [side * 0.25, toHeight, distance - 0.7],
    targetFrom: target, targetTo: [target[0], target[1] + 0.15, target[2]],
    fovFrom: fov, fovTo: fov - 4,
  }),
  /** Fast angular swing across the subject — the whip-pan feel between beats. */
  whipPan: (from, to, { radius = 5.4, height = 1.85, fromAngle = -1.05, toAngle = 1.05, target = [0, 1.3, 0], fov = 46 } = {}) => {
    const span = Math.max(0.01, to - from);
    const midAngle = (fromAngle + toAngle) / 2;
    const at = (angle, y) => [radius * Math.sin(angle), y, radius * Math.cos(angle)];
    return [
      [from, at(fromAngle, height), target, fov],
      [from + span * 0.38, at(midAngle, height - 0.22), target, fov + 5],
      [to, at(toAngle, height), target, fov],
    ];
  },
  /** Arc around the subject on a circle (multi-key so the path actually curves). */
  orbitArc: (from, to, { center = [0, 1.3, 0], radius = 5.0, height = 1.95, startAngle = 0.55, endAngle = -0.55, segments = 4, fov = 44 } = {}) => {
    const seg = Math.max(1, Math.floor(segments));
    const keys = [];
    for (let i = 0; i <= seg; i++) {
      const k = i / seg;
      const angle = startAngle + (endAngle - startAngle) * k;
      keys.push([
        from + (to - from) * k,
        [center[0] + radius * Math.sin(angle), height, center[2] + radius * Math.cos(angle)],
        [center[0], center[1], center[2]],
        fov,
      ]);
    }
    return keys;
  },
};

/**
 * Merge camera key arrays into one timeline. Keys that share a second and the
 * same framing collapse into one; keys that share a second with a DIFFERENT
 * framing are kept as a pair — that is how a hard cut is expressed for
 * `sceneKit.sampleKeys`. Shots must already be in chronological order.
 */
export const stitchKeys = (...shots) => {
  const flat = [];
  shots.filter(Boolean).forEach((shot) => shot.forEach((key) => {
    if (Array.isArray(key) && key.length >= 4 && Number.isFinite(Number(key[0]))) flat.push(key);
  }));
  flat.sort((a, b) => a[0] - b[0]);
  const merged = [];
  flat.forEach((key) => {
    const prev = merged[merged.length - 1];
    if (prev && Math.abs(prev[0] - key[0]) < 1e-6) {
      const sameFraming = [1, 2].every((idx) => [0, 1, 2].every((c) => Math.abs((prev[idx][c] || 0) - (key[idx][c] || 0)) < 1e-9))
        && Math.abs((prev[3] || 0) - (key[3] || 0)) < 1e-9;
      if (sameFraming) merged[merged.length - 1] = key;
      else merged.push(key);
    } else {
      merged.push(key);
    }
  });
  return merged;
};

/** Single key that forces a new framing at `at` seconds — pair with a shot that ends at `at`. */
export const cutTo = (at, { position, target = [0, 1.2, 0], fov = 48 } = {}) => {
  if (!position) throw new Error('cutTo requires position');
  return [[at, position, target, fov]];
};

/* ------------------------------------------------------------------ *
 * 6. Post-camera effects ({ camera, t, frame, ... } callbacks)
 * ------------------------------------------------------------------ */

/** Frame-driven micro camera shake. Call from sceneKit config.postCamera. */
export const cameraShake = ({ startFrame = 0, durationFrames = 10, intensity = 0.035, frequency = 2.4 } = {}) => ({ camera, frame }) => {
  if (!camera || frame < startFrame || frame >= startFrame + durationFrames) return;
  const elapsed = frame - startFrame;
  const envelope = 1 - elapsed / Math.max(1, durationFrames);
  camera.position.x += Math.sin(elapsed * frequency) * intensity * envelope;
  camera.position.y += Math.cos(elapsed * frequency * 1.37) * intensity * envelope * 0.6;
};

/** Decaying impact shake with a little roll — heavier than cameraShake, settles cleanly. */
export const dampedShake = ({ startFrame = 0, durationFrames = 14, intensity = 0.03, frequency = 2.6, roll = 0.02 } = {}) => ({ camera, frame }) => {
  if (!camera || frame < startFrame || frame >= startFrame + durationFrames) return;
  const elapsed = frame - startFrame;
  const decay = Math.exp(-3.4 * (elapsed / Math.max(1, durationFrames)));
  camera.position.x += Math.sin(elapsed * frequency * 1.21) * intensity * decay;
  camera.position.y += Math.cos(elapsed * frequency * 0.93) * intensity * decay * 0.7;
  if (camera.rotation) camera.rotation.z += Math.sin(elapsed * frequency * 0.67) * roll * decay;
};

/** Continuous subtle documentary-style drift; runs for the whole shot. */
export const handheldDrift = ({ amplitude = 0.012, speed = 0.55, roll = 0.006 } = {}) => ({ camera, frame }) => {
  if (!camera) return;
  const s = frame * speed;
  camera.position.x += Math.sin(s * 2.1 + 1.3) * amplitude;
  camera.position.y += Math.sin(s * 2.7 + 4.1) * amplitude * 0.75;
  if (camera.rotation) camera.rotation.z += Math.sin(s * 1.3 + 2.2) * roll;
};

/** Quick fov punch-in and back — lands weight on an impact frame. */
export const impactZoom = ({ startFrame = 0, durationFrames = 9, amount = 3.5 } = {}) => ({ camera, frame }) => {
  if (!camera || frame < startFrame || frame >= startFrame + durationFrames) return;
  const env = Math.sin(Math.PI * ((frame - startFrame) / Math.max(1, durationFrames)));
  camera.fov -= amount * env;
  camera.updateProjectionMatrix?.();
};

/** Dutch tilt that ramps in and holds — unease, pressure, something-is-wrong. */
export const dutchTilt = ({ angle = 0.09, startFrame = 0, durationFrames = 15 } = {}) => ({ camera, frame }) => {
  if (!camera || !camera.rotation || frame < startFrame) return;
  camera.rotation.z += angle * smoothstep((frame - startFrame) / Math.max(1, durationFrames));
};

/** Rhythmic fov/position thump synced to a heartbeat bpm for tension beats. */
export const heartbeatPulse = ({ startFrame = 0, durationFrames = 60, bpm = 72, intensity = 0.9, wobble = 0.006 } = {}) => ({ camera, frame }) => {
  if (!camera || frame < startFrame || frame >= startFrame + durationFrames) return;
  const t = (frame - startFrame) / PRESET_FPS;
  const phase = (t * bpm / 60) % 1;
  const env = Math.exp(-phase * 7) + (phase > 0.16 ? Math.exp(-(phase - 0.16) * 7) * 0.6 : 0);
  camera.position.x += Math.sin(frame * 1.9) * wobble * env;
  camera.fov += intensity * env;
  camera.updateProjectionMatrix?.();
};

/* ------------------------------------------------------------------ *
 * 7. Prop / transition scalar helpers
 * ------------------------------------------------------------------ */

/** Deterministic eased scalar useful for prop reveals, lights and scene-specific effects. */
export const revealProgress = (frame, { fromFrame = 0, durationFrames = 18, easing = easeOutCubic } = {}) => {
  if (frame < fromFrame) return 0;
  if (durationFrames <= 0) return 1;
  return easing((frame - fromFrame) / durationFrames);
};

/** Reveal with a landing bounce — props that settle (boxes, duffel bags, cash stacks). */
export const bounceProgress = (frame, { fromFrame = 0, durationFrames = 18 } = {}) => {
  if (frame < fromFrame) return 0;
  if (durationFrames <= 0) return 1;
  return easeOutBounce((frame - fromFrame) / durationFrames);
};

/** Reveal with overshoot — springy UI-ish pops, HookTitle-style layers. */
export const overshootProgress = (frame, { fromFrame = 0, durationFrames = 16, overshoot = 1.70158 } = {}) => {
  if (frame < fromFrame) return 0;
  if (durationFrames <= 0) return 1;
  return easeOutBack((frame - fromFrame) / durationFrames, overshoot);
};

/** Elastic settle reveal — rubbery comedy beats. */
export const elasticProgress = (frame, { fromFrame = 0, durationFrames = 22 } = {}) => {
  if (frame < fromFrame) return 0;
  if (durationFrames <= 0) return 1;
  return easeOutElastic((frame - fromFrame) / durationFrames);
};

/** Extra-snappy reveal — punchy, no softness (fast cuts, whip reveals). */
export const snapProgress = (frame, { fromFrame = 0, durationFrames = 10 } = {}) => {
  if (frame < fromFrame) return 0;
  if (durationFrames <= 0) return 1;
  return easeOutQuint((frame - fromFrame) / durationFrames);
};

/** White-flash envelope for hard cuts: 0 before, up to `peak`, decays to 0. */
export const cutFlashEnvelope = (frame, { atFrame = 0, attackFrames = 2, decayFrames = 5, peak = 1 } = {}) => {
  if (frame < atFrame) return 0;
  const elapsed = frame - atFrame;
  if (elapsed < attackFrames) return peak * smoothstep(elapsed / Math.max(0.0001, attackFrames));
  const decayed = (elapsed - attackFrames) / Math.max(0.0001, decayFrames);
  if (decayed >= 1) return 0;
  return peak * (1 - smoothstep(decayed));
};

/** Stepped random light flicker (fluorescents, TV glow). Returns a base-relative intensity. */
export const lightFlicker = (t, { frequency = 9, depth = 0.5, base = 1, seed = 5 } = {}) => {
  const step = Math.floor(Math.max(0, t) * Math.max(0.1, frequency));
  const n = hash01(step, seed, 11.7);
  return base * (1 - depth * n * n);
};

/** Damped pendulum for hanging props (signs, bags, punching bags). */
export const pendulumSwing = (t, { amplitude = 0.35, period = 1.6, damping = 0.8, phase = 0 } = {}) =>
  amplitude * Math.exp(-damping * Math.max(0, t)) * Math.sin((2 * Math.PI / Math.max(0.1, period)) * t + phase);

/** Gentle float for hero props (ball hovering, cheque reveal). */
export const floatBob = (t, { amplitude = 0.05, speed = 0.9, phase = 0 } = {}) =>
  amplitude * Math.sin(t * speed * Math.PI * 2 + phase);

/** Kick / impact recoil that settles — footballs, doors, desks. */
export const kickRecoil = (t, { start = 0, power = 1, frequency = 5.5, damping = 3.2 } = {}) => {
  const elapsed = t - start;
  if (elapsed < 0) return 0;
  return power * Math.exp(-damping * elapsed) * Math.cos(elapsed * Math.PI * 2 * frequency);
};
