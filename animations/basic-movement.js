// Clock-free procedural clips for the Buluh FC Roblox-style block rigs.
//
// A clip is a pure function of time: sample('walk', 1.4) always returns the
// same pose table, whether it runs in the browser RAF loop or a fixed
// Remotion frame. The returned table covers every joint, so applying it never
// leaks channels from the previous clip.
//
// Conventions (character faces +Z, left = -X):
//   negative rotation.x  swings a limb forward
//   negative rotation.z  swings the left arm outward; mirrored on the right
//   positive shin/foot rotation bends the knee/ankle backwards

export const JOINTS = [
  'head', 'torso', 'hips',
  'leftArm', 'rightArm', 'leftForearm', 'rightForearm',
  'leftLeg', 'rightLeg', 'leftShin', 'rightShin', 'leftFoot', 'rightFoot',
];

const TAU = Math.PI * 2;

// Roblox-scale skeleton shared by characters/*.js. Stocky by design: short
// legs, a long torso and a big head. Used for ground contact so the lowest
// blocky shoe is planted on y = 0 instead of letting the rig float.
export const RIG = { HIP_Y: 0.62, THIGH: 0.27, SHIN: 0.27, ANKLE: 0.08 };
const { HIP_Y, THIGH, SHIN, ANKLE } = RIG;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const clamp01 = (v) => clamp(v, 0, 1);
const smooth = (p) => p * p * (3 - 2 * p);
const envelope = (p) => Math.sin(Math.PI * clamp01(p));
const osc = (t, freq = 1, phase = 0) => Math.sin(t * TAU * freq + phase);
const lerp = (a, b, w) => a + (b - a) * w;

/** A complete, all-zero pose. Every clip starts from this shape. */
export function restPose() {
  const pose = {};
  for (const name of JOINTS) pose[name] = [0, 0, 0];
  pose.root = [0, 0, 0];
  return pose;
}

/** Classic blocky stance: straight arms hanging just outside the torso. */
function stance() {
  const pose = restPose();
  pose.leftArm = [0.02, 0, -0.04];
  pose.rightArm = [0.02, 0, 0.04];
  pose.leftForearm = [-0.04, 0, -0.01];
  pose.rightForearm = [-0.04, 0, 0.01];
  pose.leftShin = [0.02, 0, 0];
  pose.rightShin = [0.02, 0, 0];
  pose.leftFoot = [-0.02, 0, 0];
  pose.rightFoot = [-0.02, 0, 0];
  return pose;
}

/**
 * Pulls the root down/up so the lowest shoe rests on the floor.
 * `only` plants one leg (used for kicks, where the other foot is airborne).
 * The ankle height is a good enough contact estimate; toe tilt is cosmetic.
 */
function plant(pose, only = null, floor = 0.0) {
  const bottom = (side) => {
    const hip = pose[side + 'Leg'][0];
    const knee = pose[side + 'Shin'][0];
    return HIP_Y - THIGH * Math.cos(hip) - SHIN * Math.cos(hip + knee) - ANKLE;
  };
  const lowest = only ? bottom(only) : Math.min(bottom('left'), bottom('right'));
  pose.root[1] += floor - lowest;
  return pose;
}

/** Keeps the shoe sole level with the ground while the leg rotates. */
function flatFoot(pose, side, toe = 0) {
  const total = pose[side + 'Leg'][0] + pose[side + 'Shin'][0];
  pose[side + 'Foot'][0] = -total + toe;
}

// ---------------------------------------------------------------------------
// Clips
// ---------------------------------------------------------------------------

function poseIdle(t) {
  const p = stance();
  const breath = osc(t, 1 / 4);          // one slow breath every 4 s
  const sway = osc(t, 1 / 6);            // weight shift every 6 s
  p.head = [0.015 + 0.012 * breath, 0.12 * osc(t, 1 / 9, 0.6), 0.012 * sway];
  p.torso = [-0.012 + 0.018 * breath, 0.018 * sway, 0.008 * sway];
  p.hips = [0, 0.012 * sway, 0];
  p.leftArm = [0.02 + 0.012 * breath, 0, -0.04 - 0.008 * breath];
  p.rightArm = [0.02 + 0.012 * breath, 0, 0.04 + 0.008 * breath];
  p.leftForearm = [-0.04 - 0.012 * breath, 0, -0.01];
  p.rightForearm = [-0.04 - 0.012 * breath, 0, 0.01];
  p.root[0] = 0.012 * sway;
  return plant(p);
}

function poseWalk(t) {
  const p = stance();
  const phase = t * TAU;                  // one full stride per clip length
  const swing = Math.sin(phase) * 0.60;   // + = left leg behind
  const kneeL = Math.max(0, -Math.sin(phase - 0.40)) * 0.38;
  const kneeR = Math.max(0, -Math.sin(phase + Math.PI - 0.40)) * 0.38;

  p.leftLeg = [swing, 0, -0.012];
  p.rightLeg = [-swing, 0, 0.012];
  p.leftShin = [kneeL, 0, 0];
  p.rightShin = [kneeR, 0, 0];
  flatFoot(p, 'left', Math.max(0, swing) * 0.35);
  flatFoot(p, 'right', Math.max(0, -swing) * 0.35);

  // Blocky pendulum arms, nearly straight elbows.
  p.leftArm = [-swing * 0.95, 0, -0.045];
  p.rightArm = [swing * 0.95, 0, 0.045];
  p.leftForearm = [-0.04 - Math.max(0, swing) * 0.18, 0, -0.01];
  p.rightForearm = [-0.04 - Math.max(0, -swing) * 0.18, 0, 0.01];
  p.hips = [0, swing * 0.12, 0];
  p.torso = [0.025, -swing * 0.09, 0];
  p.head = [0.005, -swing * 0.05, 0.01 * Math.sin(phase)];
  p.root[0] = Math.sin(phase) * 0.012;
  return plant(p);
}

function poseRun(t) {
  const p = stance();
  const phase = t * TAU * 2;              // two strides per clip length
  const swing = Math.sin(phase) * 0.90;
  const kneeL = Math.max(0, -Math.sin(phase - 0.15)) * 1.10 + 0.12;
  const kneeR = Math.max(0, -Math.sin(phase + Math.PI - 0.15)) * 1.10 + 0.12;

  p.leftLeg = [swing, 0, -0.02];
  p.rightLeg = [-swing, 0, 0.02];
  p.leftShin = [kneeL, 0, 0];
  p.rightShin = [kneeR, 0, 0];
  flatFoot(p, 'left', 0.15 + Math.max(0, swing) * 0.4);
  flatFoot(p, 'right', 0.15 + Math.max(0, -swing) * 0.4);

  p.leftArm = [-swing * 1.05, 0, -0.06];
  p.rightArm = [swing * 1.05, 0, 0.06];
  p.leftForearm = [-1.25 - Math.max(0, swing) * 0.2, 0, -0.03];
  p.rightForearm = [-1.25 - Math.max(0, -swing) * 0.2, 0, 0.03];
  p.torso = [0.16, -swing * 0.14, 0];
  p.hips = [0, swing * 0.20, 0];
  p.head = [-0.07, -swing * 0.07, 0];
  p.root[0] = Math.sin(phase) * 0.018;
  plant(p);
  // Flight: both feet leave the ground at the top of each stride.
  p.root[1] += Math.max(0, Math.sin(phase * 2)) * 0.04;
  return p;
}

function poseTalk(t) {
  const p = stance();
  const beat = t * TAU / 3.2;
  const gesture = Math.sin(beat * 2);
  const turn = Math.sin(beat);

  p.rightArm = [-0.55 + gesture * 0.16, 0, 0.06 + turn * 0.03];
  p.rightForearm = [-1.15 + Math.sin(beat * 2 + 0.7) * 0.38, 0, 0.08];
  p.leftArm = [0.04, 0, -0.05];
  p.leftForearm = [-0.10, 0, -0.02];
  p.torso = [0.01, 0.06 * turn, 0.01 * turn];
  p.head = [0.02 + 0.03 * gesture, 0.10 * turn + 0.03, -0.015 * turn];
  p.hips = [0, 0.02 * turn, 0];
  p.root[0] = 0.008 * turn;
  return plant(p);
}

function poseListen(t) {
  const p = stance();
  const beat = t * TAU / 4.5;
  p.leftArm = [-0.28, 0, 0.22];
  p.rightArm = [-0.28, 0, -0.22];
  p.leftForearm = [-1.20, 0, 0.42];
  p.rightForearm = [-1.20, 0, -0.42];
  p.torso = [0.015, 0, 0];
  p.head = [0.05 + 0.07 * Math.max(0, Math.sin(beat * 3)), 0.05 * Math.sin(beat), 0.01];
  return plant(p);
}

function poseThink(t) {
  const p = stance();
  const beat = t * TAU / 5;
  p.rightArm = [-0.42, 0.05, 0.12];
  p.rightForearm = [-1.95 + 0.05 * Math.sin(beat), 0, 0.12];
  p.leftArm = [-0.12, 0, -0.04];
  p.leftForearm = [-0.45, 0, -0.08];
  p.head = [0.10 + 0.03 * Math.sin(beat), 0.14, -0.07];
  p.torso = [0.02, 0.03, -0.02];
  return plant(p);
}

function poseNod(t, opts) {
  const duration = opts.duration || 1.25;
  const p = stance();
  const e = envelope(t / duration);
  p.head = [0.30 * Math.sin((t / duration) * TAU * 2) * e, 0, 0];
  p.torso = [0.04 * Math.sin((t / duration) * TAU * 2) * e, 0, 0];
  return plant(p);
}

function poseShake(t, opts) {
  const duration = opts.duration || 1.45;
  const p = stance();
  const e = envelope(t / duration);
  p.head = [0.03 * e, 0.34 * Math.sin((t / duration) * TAU * 2.5) * e, 0.04 * e];
  p.torso = [0, 0.05 * Math.sin((t / duration) * TAU * 2.5) * e, 0];
  return plant(p);
}

function poseWave(t) {
  const p = stance();
  const swing = Math.sin(t * TAU / 1.8 * 2);
  p.rightArm = [-2.45, 0, 0.30];
  p.rightForearm = [-0.30, 0, -0.18 + swing * 0.38];
  p.head = [0.01, -0.06, 0.08];
  p.torso = [0, -0.04, 0.02];
  p.leftArm = [0.04, 0, -0.05];
  return plant(p);
}

function posePoint(t) {
  const p = stance();
  const pulse = Math.sin(t * TAU / 2.4);
  p.rightArm = [-1.55 + pulse * 0.04, 0.10, -0.05];
  p.rightForearm = [-0.05, 0, 0];
  p.leftArm = [-0.06, 0, -0.05];
  p.leftForearm = [-0.10, 0, -0.02];
  p.torso = [0.01, 0.14 + pulse * 0.02, 0];
  p.head = [0.01, 0.16, 0.01];
  p.hips = [0, 0.05, 0];
  return plant(p);
}

function poseShrug(t, opts) {
  const duration = opts.duration || 1.6;
  const p = stance();
  const e = envelope(t / duration);
  const up = smooth(clamp01(e));
  p.leftArm = [-0.18, 0, -0.04 - 0.45 * up];
  p.rightArm = [-0.18, 0, 0.04 + 0.45 * up];
  p.leftForearm = [-0.12 - 1.35 * up, 0, -0.20 * up];
  p.rightForearm = [-0.12 - 1.35 * up, 0, 0.20 * up];
  p.head = [0.02 * up, 0, 0.10 * up];
  p.torso = [0.01, 0, 0.02 * up];
  return plant(p);
}

function poseDejected(t) {
  const p = stance();
  const breath = osc(t, 1 / 5);
  p.head = [0.34 + 0.02 * breath, 0.04, 0.02];
  p.torso = [0.17 + 0.01 * breath, 0, 0];
  p.leftArm = [-0.16, 0, -0.05];
  p.rightArm = [-0.16, 0, 0.05];
  p.leftForearm = [-0.30, 0, -0.02];
  p.rightForearm = [-0.30, 0, 0.02];
  p.leftLeg = [0.02, 0, -0.03];
  p.rightLeg = [0.02, 0, 0.03];
  p.leftShin = [0.10, 0, 0];
  p.rightShin = [0.10, 0, 0];
  flatFoot(p, 'left');
  flatFoot(p, 'right');
  p.root[0] = 0.004 * osc(t, 1 / 8);
  return plant(p);
}

function poseCelebrate(t) {
  const p = stance();
  const phase = t * TAU / 1.4;
  const pump = Math.sin(phase * 2);
  const hop = Math.max(0, Math.sin(phase * 2)) * 0.05;
  p.leftArm = [-2.55 + pump * 0.10, 0, -0.28];
  p.rightArm = [-2.55 + pump * 0.10, 0, 0.28];
  p.leftForearm = [-0.20, 0, -0.12];
  p.rightForearm = [-0.20, 0, 0.12];
  p.head = [-0.20, 0, 0.03 * pump];
  p.torso = [-0.06, 0, 0.02 * pump];
  p.leftShin = [0.12, 0, 0];
  p.rightShin = [0.12, 0, 0];
  flatFoot(p, 'left');
  flatFoot(p, 'right');
  plant(p, null, hop);
  return p;
}

function poseHandshake(t, opts) {
  const duration = opts.duration || 2.2;
  const p = stance();
  const e = envelope(t / duration);
  const pump = Math.sin((t / duration) * TAU * 2) * e;
  p.rightArm = [-0.90, 0.02, 0.06];
  p.rightForearm = [-0.62 + pump * 0.10, 0, 0.05];
  p.leftArm = [0.02, 0, -0.04];
  p.head = [0.05 + pump * 0.03, -0.02, 0];
  p.torso = [0.04 + pump * 0.01, -0.03, 0];
  return plant(p);
}

function poseKick(t, opts) {
  const duration = opts.duration || 1.1;
  const x = clamp01(t / duration);
  const p = stance();

  const back = smooth(clamp01(x / 0.3));
  const strike = smooth(clamp01((x - 0.3) / 0.3));
  const settle = smooth(clamp01((x - 0.6) / 0.4));
  const hip = 0.45 * back - 1.25 * strike + 0.55 * settle;
  const knee = 0.85 * back - 0.80 * strike + 0.35 * settle;

  p.leftLeg = [0.02, 0, -0.03];
  p.leftShin = [0.06, 0, 0];
  flatFoot(p, 'left');
  p.rightLeg = [hip, 0, 0.02];
  p.rightShin = [Math.max(0, knee), 0, 0];
  p.rightFoot = [-(hip + Math.max(0, knee)) + 0.25 * strike, 0, 0];
  p.leftArm = [-0.35 - 0.45 * strike, 0, -0.24];
  p.rightArm = [0.25 + 0.45 * strike, 0, 0.24];
  p.torso = [0.10 * back - 0.10 * strike + 0.08 * settle, -0.18 * strike, 0];
  p.hips = [0, 0.10 * strike, 0];
  p.head = [0.03, 0.10 * strike, 0];
  plant(p, 'left');
  return p;
}

function posePass(t, opts) {
  const duration = opts.duration || 1.2;
  const x = clamp01(t / duration);
  const p = stance();
  const back = smooth(clamp01(x / 0.25));
  const strike = smooth(clamp01((x - 0.25) / 0.35));
  const settle = smooth(clamp01((x - 0.6) / 0.4));
  const hip = 0.30 * back - 0.85 * strike + 0.45 * settle;
  const knee = 0.55 * back - 0.45 * strike + 0.25 * settle;

  p.leftLeg = [0.02, 0, -0.03];
  p.leftShin = [0.06, 0, 0];
  flatFoot(p, 'left');
  p.rightLeg = [hip, 0.18 * strike, 0];
  p.rightShin = [Math.max(0, knee), 0, 0];
  flatFoot(p, 'right', 0.15 * strike);
  p.rightFoot[1] = 0.35 * strike;
  p.leftArm = [-0.25, 0, -0.16];
  p.rightArm = [0.15 + 0.30 * strike, 0, 0.18];
  p.torso = [0.04, -0.30 * strike, 0];
  p.head = [0.02, 0.12 + 0.12 * strike, 0];
  plant(p, 'left');
  return p;
}

function poseTackle(t, opts) {
  const duration = opts.duration || 1.4;
  const x = clamp01(t / duration);
  const p = stance();
  const drive = smooth(clamp01(x / 0.4));
  const recover = smooth(clamp01((x - 0.55) / 0.45));
  const lunge = drive * (1 - recover);

  p.rightLeg = [-0.85 * lunge, 0, 0.05];
  p.rightShin = [0.55 * lunge, 0, 0];
  p.rightFoot = [0.30 * lunge, 0, 0];
  p.leftLeg = [0.30 * lunge, 0, -0.04];
  p.leftShin = [0.45 * lunge, 0, 0];
  flatFoot(p, 'left', 0.12 * lunge);
  p.torso = [0.42 * lunge, 0.10 * lunge, 0];
  p.head = [-0.15 * lunge, 0.10 * lunge, 0];
  p.leftArm = [0.40 * lunge, 0, -0.18];
  p.rightArm = [-0.55 * lunge, 0, 0.18];
  p.leftForearm = [-0.50 * lunge, 0, -0.05];
  p.rightForearm = [-0.35 * lunge, 0, 0.05];
  plant(p);
  return p;
}

function poseWhistle(t) {
  const p = stance();
  const pump = Math.sin(t * TAU / 2.5 * 2);
  p.rightArm = [-1.10 + pump * 0.06, 0, 0.14];
  p.rightForearm = [-1.50 + pump * 0.05, 0, -0.08];
  p.head = [-0.04 + pump * 0.02, 0.03, -0.03];
  p.torso = [0.02, 0.02, 0];
  p.leftArm = [0.02, 0, -0.05];
  return plant(p);
}

// ---------------------------------------------------------------------------
// Registry
// ---------------------------------------------------------------------------

export const CLIPS = {
  idle:      { label: 'Idle — breathing & weight shift', loop: true,  duration: 6,   fn: poseIdle },
  walk:      { label: 'Walk', loop: true,  duration: 1.05, fn: poseWalk },
  run:       { label: 'Run', loop: true,  duration: 0.72, fn: poseRun },
  talk:      { label: 'Talk — explaining', loop: true,  duration: 3.2, fn: poseTalk },
  listen:    { label: 'Listen — hands clasped', loop: true,  duration: 4.5, fn: poseListen },
  think:     { label: 'Think — hand at chest', loop: true,  duration: 5,   fn: poseThink },
  nod:       { label: 'Nod', loop: false, duration: 1.25, fn: poseNod },
  shake:     { label: 'Shake head', loop: false, duration: 1.45, fn: poseShake },
  wave:      { label: 'Wave', loop: true,  duration: 1.8,  fn: poseWave },
  point:     { label: 'Point', loop: true,  duration: 2.4,  fn: posePoint },
  shrug:     { label: 'Shrug', loop: false, duration: 1.6,  fn: poseShrug },
  dejected:  { label: 'Dejected', loop: true,  duration: 5,   fn: poseDejected },
  celebrate: { label: 'Celebrate — fists up', loop: true,  duration: 1.4, fn: poseCelebrate },
  handshake: { label: 'Handshake', loop: false, duration: 2.2, fn: poseHandshake },
  kick:      { label: 'Kick', loop: false, duration: 1.1, fn: poseKick },
  pass:      { label: 'Pass', loop: false, duration: 1.2, fn: posePass },
  tackle:    { label: 'Tackle', loop: false, duration: 1.4, fn: poseTackle },
  whistle:   { label: 'Whistle', loop: true,  duration: 2.5, fn: poseWhistle },
};

/** Samples a clip at an absolute time. Looping clips wrap; one-shots clamp. */
export function sample(name, t, opts = {}) {
  const clip = CLIPS[name] || CLIPS.idle;
  let local = t;
  if (clip.loop) {
    local = ((t % clip.duration) + clip.duration) % clip.duration;
  } else {
    local = clamp(t, 0, clip.duration);
  }
  return clip.fn(local, { duration: clip.duration, ...opts });
}

/** Linear blend between two complete pose tables. */
export function blend(a, b, w) {
  const out = restPose();
  for (const name of JOINTS) {
    const from = a[name] || [0, 0, 0];
    const to = b[name] || [0, 0, 0];
    out[name] = [lerp(from[0], to[0], w), lerp(from[1], to[1], w), lerp(from[2], to[2], w)];
  }
  const ra = a.root || [0, 0, 0];
  const rb = b.root || [0, 0, 0];
  out.root = [lerp(ra[0], rb[0], w), lerp(ra[1], rb[1], w), lerp(ra[2], rb[2], w)];
  return out;
}

/** Applies a pose table to a live rig. Missing joints are skipped. */
export function apply(parts, pose) {
  if (!parts || !pose) return;
  for (const name of JOINTS) {
    const part = parts[name];
    const r = pose[name] || [0, 0, 0];
    if (part) part.rotation.set(r[0], r[1], r[2]);
  }
  if (parts.root) {
    const r = pose.root || [0, 0, 0];
    parts.root.position.set(r[0], r[1], r[2]);
  }
}

/** Resets every animated channel, including the root offset. */
export function reset(parts) {
  apply(parts, restPose());
}

/** Sample + apply in one call. */
export function play(name, t, parts, opts = {}) {
  apply(parts, sample(name, t, opts));
}

// Backwards-compatible named drivers — (t seconds, parts) like before.
export const idle = (t, parts) => play('idle', t, parts);
export const walk = (t, parts) => play('walk', t, parts);
export const run = (t, parts) => play('run', t, parts);
export const wave = (t, parts) => play('wave', t, parts);
export const nod = (t, parts) => play('nod', t, parts);
export const shake = (t, parts) => play('shake', t, parts);
export const point = (t, parts) => play('point', t, parts);
export const shrug = (t, parts) => play('shrug', t, parts);
export const cheer = (t, parts) => play('celebrate', t, parts);
export const kick = (t, parts) => play('kick', t, parts);
export const pass = (t, parts) => play('pass', t, parts);
export const tackle = (t, parts) => play('tackle', t, parts);
