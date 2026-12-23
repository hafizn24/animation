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
  // Every term must complete whole cycles inside the 6 s loop or the wrap
  // snaps a joint (head-yaw used to jump ~11 deg every 6 s).
  p.head = [0.015 + 0.012 * breath, 0.12 * osc(t, 1 / 6, 0.6), 0.012 * sway];
  p.torso = [-0.012 + 0.018 * breath, 0.018 * sway, 0.008 * sway];
  p.hips = [0, 0.012 * sway, 0];
  p.leftArm = [0.02 + 0.012 * breath, 0, -0.04 - 0.008 * breath];
  p.rightArm = [0.02 + 0.012 * breath, 0, 0.04 + 0.008 * breath];
  p.leftForearm = [-0.04 - 0.012 * breath, 0, -0.01];
  p.rightForearm = [-0.04 - 0.012 * breath, 0, 0.01];
  p.root[0] = 0.012 * sway;
  return plant(p);
}

function poseWalk(t, opts = {}) {
  const p = stance();
  // Normalise by the clip duration: sample() wraps at `duration`, so a raw
  // t * TAU phase would jump at every wrap (the walk hitch).
  const phase = (t / (opts.duration || 1.05)) * TAU; // one full stride per clip length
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

function poseRun(t, opts = {}) {
  const p = stance();
  const phase = (t / (opts.duration || 0.72)) * TAU * 2; // two strides per clip length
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

// Seated base: thighs forward, shins down, feet flat (plant keeps contact).
// Root drops so the hip block rests on a ~0.30 m seat (rig-scale chair).
function seatedLegs(p) {
  for (const side of ['left', 'right']) {
    p[side + 'Leg'] = [-1.45, 0, side === 'left' ? -0.035 : 0.035];
    p[side + 'Shin'] = [1.32, 0, 0];
    flatFoot(p, side, 0);
  }
  p.root[1] = 0;
  return plant(p);
}

function poseSit(t) {
  const p = seatedLegs(poseIdle(t));
  p.leftArm = [-0.38, 0, -0.08];
  p.rightArm = [-0.38, 0, 0.08];
  p.leftForearm = [-0.95, 0, -0.06];
  p.rightForearm = [-0.95, 0, 0.06];
  return p;
}

// Seated variants keep a standing clip's upper body on seated legs, so a
// speaker can gesture from a chair (episodeTimings maps sit -> these).
const poseSitTalk = (t) => seatedLegs(poseTalk(t));
const poseSitListen = (t) => seatedLegs(poseListen(t));
const poseSitShake = (t, opts) => seatedLegs(poseShake(t, opts));
const poseSitShrug = (t, opts) => seatedLegs(poseShrug(t, opts));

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

function poseThrowIn(t, opts) {
  const duration = opts.duration || 1.2;
  const x = clamp01(t / duration);
  const p = stance();
  const wind = smooth(clamp01(x / 0.4));       // ball behind the head
  const release = smooth(clamp01((x - 0.4) / 0.25)); // snap forward
  const settle = smooth(clamp01((x - 0.65) / 0.35));
  const up = wind * (1 - settle);
  const snap = release * (1 - settle);

  // Both hands overhead (a throw-in is two-handed), elbows folded behind the
  // head in the wind-up, then extended as the torso snaps forward.
  p.leftArm = [-2.55 * up + 0.9 * snap - 0.1, 0, -0.26 * up - 0.05];
  p.rightArm = [-2.55 * up + 0.9 * snap - 0.1, 0, 0.26 * up + 0.05];
  p.leftForearm = [0.85 * up - 0.35 * snap - 0.04, 0, -0.02];
  p.rightForearm = [0.85 * up - 0.35 * snap - 0.04, 0, 0.02];
  p.torso = [-0.14 * up + 0.30 * snap + 0.01, 0, 0];
  p.head = [-0.08 * up + 0.06 * snap, 0, 0];
  p.hips = [-0.05 * up + 0.08 * snap, 0, 0];
  p.leftLeg = [0.18 * up, 0, -0.03];
  p.rightLeg = [-0.14 * up, 0, 0.03];
  p.leftShin = [0.10 * up, 0, 0];
  p.rightShin = [0.14 * up, 0, 0];
  flatFoot(p, 'left');
  flatFoot(p, 'right');
  return plant(p);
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
// Match beats: diving keeper, side volley, header and a chest-out roar.
// Root motion (root[0] lateral, root[1] lift) is intentional; TableauDirector
// applies MOVE.apply directly, so these offsets reach the rig root.
// ---------------------------------------------------------------------------

/** Full-stretch keeper dive. `side` +1 = keeper's right (+X local), -1 = left. */
function makeDive(side) {
  const dir = side >= 0 ? 1 : -1;
  return (t, opts) => {
    const duration = opts.duration || 0.95;
    const x = clamp01(t / duration);
    const p = stance();
    const coil = smooth(clamp01(x / 0.12)) * (1 - smooth(clamp01((x - 0.10) / 0.14)));
    const push = smooth(clamp01((x - 0.10) / 0.26));
    const stretch = smooth(clamp01((x - 0.12) / 0.28))
      * (1 - 0.18 * smooth(clamp01((x - 0.68) / 0.32)));
    const fly = smooth(clamp01(x / 0.62));
    const tilt = -dir * (0.16 * coil + 1.26 * push);

    // Legs trail the hips; the upper leg splits slightly toward the sky.
    p.leftLeg = [0.24 * coil + 0.06 * push, 0, -0.05 - 0.20 * stretch];
    p.rightLeg = [0.22 * coil + 0.04 * push, 0, 0.05 + 0.12 * stretch];
    p.leftShin = [0.10 + 0.38 * coil + 0.24 * stretch, 0, 0];
    p.rightShin = [0.08 + 0.38 * coil + 0.10 * stretch, 0, 0];
    p.leftFoot = [-0.36 * coil - 0.10 * stretch + 0.20, 0, 0];
    p.rightFoot = [-0.34 * coil - 0.06 * stretch + 0.16, 0, 0];

    p.hips = [0.02 + 0.05 * coil, -dir * 0.05 * stretch, tilt];
    p.torso = [0.05 * coil + 0.09 * stretch, dir * 0.07 * stretch, -dir * 0.10 * stretch];
    // Head picks up the ball instead of lying flat with the body.
    p.head = [-0.10 * stretch, -dir * 0.22 * stretch, dir * 0.22 * stretch];

    if (dir > 0) {
      p.rightArm = [-0.20 * stretch, 0, 0.06 + 2.76 * stretch];
      p.rightForearm = [-0.12, 0, 0.10];
      p.leftArm = [-0.26 * stretch, 0, -0.06 - 0.82 * stretch];
      p.leftForearm = [-0.36 * stretch, 0, -0.10 - 0.16 * stretch];
    } else {
      p.leftArm = [-0.20 * stretch, 0, -0.06 - 2.76 * stretch];
      p.leftForearm = [-0.12, 0, -0.10];
      p.rightArm = [-0.26 * stretch, 0, 0.06 + 0.82 * stretch];
      p.rightForearm = [-0.36 * stretch, 0, 0.10 + 0.16 * stretch];
    }

    p.root[0] = dir * (0.18 * smooth(clamp01((x - 0.06) / 0.18)) + 0.90 * fly);
    p.root[1] = -0.055 * coil - 0.295 * push - 0.045 * stretch;
    p.root[2] = 0.02 * stretch;
    return p;
  };
}

/** Side volley: plant left, swing the right leg across a waist-high ball at
 *  t ~ 0.267 s (frame 8), then recover to stance. */
function poseVolley(t, opts) {
  const duration = opts.duration || 1.0;
  const x = clamp01(t / duration);
  const base = plant(stance());
  const wind = smooth(clamp01(x / 0.16)) * (1 - smooth(clamp01((x - 0.16) / 0.10)));
  const strike = smooth(clamp01((x - 0.16) / 0.107)) * (1 - smooth(clamp01((x - 0.36) / 0.16)));
  const follow = smooth(clamp01((x - 0.40) / 0.14)) * (1 - smooth(clamp01((x - 0.66) / 0.20)));

  const windP = stance();
  windP.leftLeg = [0.10, 0, -0.06]; windP.leftShin = [0.24, 0, 0]; flatFoot(windP, 'left');
  windP.rightLeg = [0.72, 0.10, 0.06]; windP.rightShin = [1.10, 0, 0]; windP.rightFoot = [0.20, 0, 0];
  windP.torso = [0.14, 0.26, -0.06]; windP.hips = [0, 0.12, 0]; windP.head = [0.03, -0.04, 0.02];
  windP.leftArm = [-0.50, 0, -0.62]; windP.leftForearm = [-0.65, 0, -0.10];
  windP.rightArm = [0.34, 0, 0.48]; windP.rightForearm = [-0.40, 0, 0.08];
  plant(windP, 'left');

  const hitP = stance();
  hitP.leftLeg = [0.06, 0, -0.08]; hitP.leftShin = [0.20, 0, 0]; flatFoot(hitP, 'left');
  hitP.rightLeg = [-1.55, 0.20, 0.18]; hitP.rightShin = [0.14, 0, 0]; hitP.rightFoot = [0.22, 0, 0];
  hitP.torso = [0.30, 0.14, 0.16]; hitP.hips = [0, -0.12, 0.04]; hitP.head = [-0.08, -0.10, 0.02];
  hitP.leftArm = [-0.62, 0, -0.92]; hitP.leftForearm = [-0.40, 0, -0.12];
  hitP.rightArm = [0.55, 0, 0.58]; hitP.rightForearm = [-0.38, 0, 0.06];
  plant(hitP, 'left');

  const followP = stance();
  followP.leftLeg = [0.02, 0, -0.05]; followP.leftShin = [0.14, 0, 0]; flatFoot(followP, 'left');
  followP.rightLeg = [-0.72, 0.10, 0.10]; followP.rightShin = [0.55, 0, 0]; followP.rightFoot = [0.10, 0, 0];
  followP.torso = [0.14, -0.20, 0.06]; followP.hips = [0, -0.04, 0]; followP.head = [-0.02, 0.08, 0];
  followP.leftArm = [-0.30, 0, -0.45]; followP.leftForearm = [-0.40, 0, -0.06];
  followP.rightArm = [-0.15, 0, 0.35]; followP.rightForearm = [-0.55, 0, 0.06];
  plant(followP, 'left');

  let p = blend(base, windP, wind);
  p = blend(p, hitP, strike);
  p = blend(p, followP, follow);
  return p;
}

/** Jumping header: crouch, leap, snap the head through the ball at
 *  t ~ 0.267 s (frame 8), land and recover. */
function poseHeader(t, opts) {
  const duration = opts.duration || 1.05;
  const x = clamp01(t / duration);
  const base = plant(stance());
  const crouch = smooth(clamp01(x / 0.10)) * (1 - smooth(clamp01((x - 0.12) / 0.10)));
  const air = smooth(clamp01((x - 0.12) / 0.15)) * (1 - smooth(clamp01((x - 0.34) / 0.18)));
  const hit = smooth(clamp01((x - 0.18) / 0.087)) * (1 - smooth(clamp01((x - 0.32) / 0.16)));
  const land = smooth(clamp01((x - 0.48) / 0.12)) * (1 - smooth(clamp01((x - 0.64) / 0.26)));
  const jump = 0.36 * smooth(clamp01((x - 0.10) / 0.17)) * (1 - smooth(clamp01((x - 0.40) / 0.20)));

  const crouchP = stance();
  crouchP.leftLeg = [-0.45, 0, -0.10]; crouchP.rightLeg = [-0.45, 0, 0.10];
  crouchP.leftShin = [0.95, 0, 0]; crouchP.rightShin = [0.95, 0, 0];
  flatFoot(crouchP, 'left'); flatFoot(crouchP, 'right');
  crouchP.torso = [0.35, 0, 0]; crouchP.head = [0.18, 0, 0]; crouchP.hips = [0.06, 0, 0];
  crouchP.leftArm = [0.42, 0, -0.26]; crouchP.rightArm = [0.42, 0, 0.26];
  crouchP.leftForearm = [-0.25, 0, -0.04]; crouchP.rightForearm = [-0.25, 0, 0.04];
  plant(crouchP);

  const airP = stance();
  airP.leftLeg = [0.16, 0, -0.04]; airP.rightLeg = [0.10, 0, 0.04];
  airP.leftShin = [0.30, 0, 0]; airP.rightShin = [0.22, 0, 0];
  airP.leftFoot = [0.35, 0, 0]; airP.rightFoot = [0.30, 0, 0];
  airP.torso = [-0.24, 0, 0]; airP.head = [0.24, 0, 0]; airP.hips = [0.04, 0, 0];
  airP.leftArm = [-0.28, 0, -0.86]; airP.rightArm = [-0.28, 0, 0.86];
  airP.leftForearm = [-0.46, 0, -0.10]; airP.rightForearm = [-0.46, 0, 0.10];
  plant(airP);

  const hitP = stance();
  hitP.leftLeg = [-0.22, 0, -0.05]; hitP.rightLeg = [-0.18, 0, 0.05];
  hitP.leftShin = [0.46, 0, 0]; hitP.rightShin = [0.40, 0, 0];
  hitP.leftFoot = [0.10, 0, 0]; hitP.rightFoot = [0.10, 0, 0];
  hitP.torso = [0.32, 0, 0]; hitP.head = [-0.55, 0, 0]; hitP.hips = [0.10, 0, 0];
  hitP.leftArm = [0.30, 0, -0.58]; hitP.rightArm = [0.30, 0, 0.58];
  hitP.leftForearm = [-0.24, 0, -0.05]; hitP.rightForearm = [-0.24, 0, 0.05];
  plant(hitP);

  const landP = stance();
  landP.leftLeg = [-0.52, 0, -0.12]; landP.rightLeg = [-0.52, 0, 0.12];
  landP.leftShin = [1.06, 0, 0]; landP.rightShin = [1.06, 0, 0];
  flatFoot(landP, 'left'); flatFoot(landP, 'right');
  landP.torso = [0.34, 0, 0]; landP.head = [0.06, 0, 0]; landP.hips = [0.05, 0, 0];
  landP.leftArm = [-0.46, 0, -0.36]; landP.rightArm = [-0.46, 0, 0.36];
  landP.leftForearm = [-0.56, 0, -0.08]; landP.rightForearm = [-0.56, 0, 0.08];
  plant(landP);

  let p = blend(base, crouchP, crouch);
  p = blend(p, airP, air);
  p = blend(p, hitP, hit);
  p = blend(p, landP, land);
  p.root[1] += jump - 0.05 * land;
  p.root[2] += 0.10 * hit;
  return p;
}

/** Chest-out roar: twin flexed arms pump overhead, wide stance, looping. */
function poseRoar(t) {
  const p = stance();
  const phase = t * TAU / 1.6;
  const pump = Math.sin(phase * 2);
  const sway = Math.sin(phase);
  const hop = Math.max(0, Math.sin(phase * 2 - 0.3)) * 0.035;
  p.leftArm = [-2.35 - 0.15 * pump, 0, -0.62 - 0.18 * sway];
  p.rightArm = [-2.35 - 0.15 * pump, 0, 0.62 + 0.18 * sway];
  p.leftForearm = [-1.10 + 0.35 * pump, 0, -0.35];
  p.rightForearm = [-1.10 + 0.35 * pump, 0, 0.35];
  p.torso = [-0.12 + 0.04 * pump, 0.08 * sway, 0.03 * sway];
  p.head = [-0.32 + 0.05 * pump, 0.10 * sway, 0.03 * sway];
  p.hips = [0, 0.05 * sway, 0];
  p.leftLeg = [0.05, 0, -0.14]; p.rightLeg = [0.05, 0, 0.14];
  p.leftShin = [0.16, 0, 0]; p.rightShin = [0.16, 0, 0];
  flatFoot(p, 'left'); flatFoot(p, 'right');
  plant(p, null, hop);
  p.root[0] = 0.02 * sway;
  return p;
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
  sit:        { label: 'Sit — at a table, feet flat', loop: true,  duration: 6,   fn: poseSit },
  sitTalk:    { label: 'Sit talk — gesturing seated', loop: true,  duration: 3.2, fn: poseSitTalk },
  sitListen:  { label: 'Sit listen — hands clasped seated', loop: true, duration: 4.5, fn: poseSitListen },
  sitShake:   { label: 'Sit shake head', loop: false, duration: 1.45, fn: poseSitShake },
  sitShrug:   { label: 'Sit shrug', loop: false, duration: 1.6, fn: poseSitShrug },
  think:     { label: 'Think — hand at chest', loop: true,  duration: 5,   fn: poseThink },
  nod:       { label: 'Nod', loop: false, duration: 1.25, fn: poseNod },
  shake:     { label: 'Shake head', loop: false, duration: 1.45, fn: poseShake },
  wave:      { label: 'Wave', loop: true,  duration: 1.8,  fn: poseWave },
  point:     { label: 'Point', loop: true,  duration: 2.4,  fn: posePoint },
  shrug:     { label: 'Shrug', loop: false, duration: 1.6,  fn: poseShrug },
  dejected:  { label: 'Dejected', loop: true,  duration: 5,   fn: poseDejected },
  celebrate: { label: 'Celebrate — fists up', loop: true,  duration: 1.4, fn: poseCelebrate },
  handshake: { label: 'Handshake', loop: false, duration: 2.2, fn: poseHandshake },
  // `contact` = seconds from clip start to foot/head meeting the ball. The
  // director aligns a contact pose so this instant lands on the ball release.
  kick:      { label: 'Kick', loop: false, duration: 1.1, contact: 0.6, fn: poseKick },
  pass:      { label: 'Pass', loop: false, duration: 1.2, contact: 0.6, fn: posePass },
  throwIn:   { label: 'Throw-in', loop: false, duration: 1.2, contact: 0.55, fn: poseThrowIn },
  tackle:    { label: 'Tackle', loop: false, duration: 1.4, fn: poseTackle },
  diveLeft:  { label: 'Goalkeeper dive — left', loop: false, duration: 0.95, fn: makeDive(-1) },
  diveRight: { label: 'Goalkeeper dive — right', loop: false, duration: 0.95, fn: makeDive(1) },
  volley:    { label: 'Side volley', loop: false, duration: 1.0, contact: 0.27, fn: poseVolley },
  header:    { label: 'Jumping header', loop: false, duration: 1.05, contact: 0.28, fn: poseHeader },
  roar:      { label: 'Roar — fists pumping', loop: true, duration: 1.6, fn: poseRoar },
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
