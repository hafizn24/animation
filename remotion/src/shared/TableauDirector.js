// Held-tableau 3D director for the owner-perspective format.
// Pure function of frame (t = frame/30): one static set shot, slow push-in,
// actors in looped clips via MOVE.sample, optional goal beat and optional
// pre-baked yuka match simulation (see matchSim.js / ANIMATION_RULES.md).
// No RAF, no state carried between render() calls: trajectories, gait speed,
// cumulative stride distance and ball flight are precomputed once here and
// read back by scene-frame index.
import * as THREE from 'three';
import { YoungOwnerApp } from '../../../characters/young-owner.js';
import { CoachApp } from '../../../characters/coach.js';
import { PeguamApp } from '../../../characters/peguam.js';
import { BuluhPlayerApp } from '../../../characters/buluh-player.js';
import { ExecApp } from '../../../characters/exec.js';
import { LocalSmallStadiumApp } from '../../../scenes/local-small-stadium.js';
import { YoungOwnerOfficeApp } from '../../../scenes/young-owner-office.js';
import { DressingRoomApp } from '../../../scenes/dressing-room.js';
import { BoardroomApp } from '../../../scenes/boardroom.js';
import { TrainingGroundApp } from '../../../scenes/training-ground.js';
import { TeamBusApp } from '../../../scenes/team-bus.js';
import { MamakApp } from '../../../scenes/mamak.js';
import { PressRoomApp } from '../../../scenes/press-room.js';
import { AwayStadiumApp } from '../../../scenes/away-stadium.js';
import * as MOVE from '../../../animations/basic-movement.js';
import { bakeMatchSim, mulberry32, KICK_CONTACT, computeShotFrames, goalNetFrames, goalFlightFrames } from './matchSim.js';

export { KICK_CONTACT, computeShotFrames, goalNetFrames, goalFlightFrames };

export const SETS = {
  stadium: LocalSmallStadiumApp, office: YoungOwnerOfficeApp, dressing: DressingRoomApp,
  boardroom: BoardroomApp, training_ground: TrainingGroundApp, bus: TeamBusApp,
  mamak: MamakApp, press_room: PressRoomApp, away_stadium: AwayStadiumApp,
};
// Legacy constant (old fixed 40-frame flight); prefer goalNetFrames(goal).
export const GOAL_NET_FRAMES = KICK_CONTACT + 40;

const BLEND_FRAMES = 5;
const STRIDE = { walk: 0.95, run: 1.5 };
const ACTION_CLIPS = new Set(['kick', 'volley', 'header', 'pass', 'throwIn', 'tackle', 'diveLeft', 'diveRight',
  'celebrate', 'roar', 'dejected', 'point', 'wave', 'whistle', 'think', 'nod', 'shake', 'shrug', 'handshake']);
const POST_GOAL_CLIPS = new Set(['celebrate', 'roar', 'dejected']);

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (p) => { p = clamp01(p); return p * p * (3 - 2 * p); };
const lerp = (a, b, w) => a + (b - a) * w;
const idx = (f, len) => clamp(Math.round(f), 0, Math.max(0, len - 1));

function staggerFor(i, id) {
  const seed = 7919 + i * 131 + String(id ?? i).split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  return 4 + Math.floor(mulberry32(seed)() * 9); // 4..12 frames
}

// Cinematic relight layered over each set's practical lights: warm key from
// front-left, cool rim from behind, and a low bounce fill. Reads as studio
// lighting on the block characters without changing the sets themselves.
const RELIGHT_TINT = {
  boardroom: { key: 0xffe0b5, rim: 0x8fb8ff },
  office: { key: 0xffdcae, rim: 0x94bcff },
  dressing: { key: 0xffe3c2, rim: 0x98c0ff },
  stadium: { key: 0xffe2b8, rim: 0x8fb8ff },
  away_stadium: { key: 0xffe2b8, rim: 0x8fb8ff },
  training_ground: { key: 0xffe4bc, rim: 0x9ec6ff },
  bus: { key: 0xffe0b0, rim: 0x9cc4ff },
  mamak: { key: 0xffd9a0, rim: 0x9cc4ff },
  press_room: { key: 0xffe6c4, rim: 0x9cc4ff },
  default: { key: 0xffe2b8, rim: 0x9cc4ff },
};

function addRelight(scene, setKey) {
  const tint = RELIGHT_TINT[setKey] ?? RELIGHT_TINT.default;
  const key = new THREE.DirectionalLight(tint.key, 0.6);
  key.position.set(-3.5, 6, 7);
  key.target.position.set(0, 1, 0);
  const rim = new THREE.DirectionalLight(tint.rim, 1.0);
  rim.position.set(4.5, 5, -7);
  rim.target.position.set(0, 1.1, 0);
  scene.add(key, key.target, rim, rim.target);
}

// 9:16 framing: pull every resolved camera a little closer and narrow the
// vertical fov so the subject fills the portrait frame. Landscape unaffected.
function tightenForPortrait(def, width, height) {
  if (height <= width) return def;
  const k = 0.045;
  const [px, py, pz] = def.position;
  const [tx, ty, tz] = def.target;
  return {
    ...def,
    position: [px + (tx - px) * k, py + (ty - py) * k, pz + (tz - pz) * k],
    fov: (def.fov || 45) * 0.965,
  };
}

// Rig factory per cast kind. A new kind needs an entry here, in
// season.config.json `format.castKinds` and in index.html `CHARS`.
export const RIGS = {
  owner: () => new YoungOwnerApp(),
  coach: () => new CoachApp(),
  peguam: () => new PeguamApp(),
  exec: () => new ExecApp(),
  player: (spec) => new BuluhPlayerApp(null, spec.number ?? 7, spec.kit || null),
  // Non-squad body (number 0: no crest/digits) in a per-spec casual palette.
  civilian: (spec) => new BuluhPlayerApp(null, 0, spec.kit || null),
};

function makeActor(spec) {
  const make = RIGS[spec.kind] ?? RIGS.player;
  return make(spec);
}

/** Hand props are parented to the rig's right forearm so they inherit the
 *  `document`/`talk` poses. Geometry lives inside the rig group, so the rig's
 *  dispose() already collects and frees it. */
function attachProp(app, prop) {
  const hand = app.parts?.rightForearm;
  if (!hand || !prop) return;
  if (prop === 'mic') {
    const mat = new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.6 });
    const foam = new THREE.MeshStandardMaterial({ color: 0x2c3038, roughness: 0.95 });
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.20, 8), mat);
    barrel.position.set(0, -0.38, 0.16);
    barrel.rotation.x = Math.PI / 2.4;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), foam);
    head.position.set(0, -0.36, 0.25);
    hand.add(barrel, head);
  }
  if (prop === 'pen') {
    const mat = new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: 0.45, metalness: 0.3 });
    const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.15, 6), mat);
    pen.position.set(0, -0.40, 0.12);
    pen.rotation.x = Math.PI / 2.2;
    hand.add(pen);
  }
  if (prop === 'band') {
    // Captain's band sits on the upper arm, not the wrist: the forearm box is
    // 0.22 wide, so a 0.078-radius ring would be swallowed whole. Parent to the
    // arm joint and clear the 0.23 sleeve.
    const arm = app.parts?.rightArm ?? hand;
    const gold = new THREE.MeshStandardMaterial({ color: 0xd8b26a, roughness: 0.45, metalness: 0.25 });
    const cloth = new THREE.MeshStandardMaterial({ color: 0x8f1d24, roughness: 0.85 });
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.172, 0.172, 0.085, 14), gold);
    band.position.set(0, -0.17, 0);
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.176, 0.176, 0.028, 14), cloth);
    stripe.position.set(0, -0.17, 0);
    arm.add(band, stripe);
  }
}

export function createTableau(renderer, { width, height, set: setKey, shot = 0, camera = null,
  cast = [], push = 0.08, drift = 0, durationFrames = 300, goal = null, timeOffset = 0, setOptions = null,
  ball: ballSpec = null, sceneFromFrame = 0, sceneFrames = durationFrames,
  matchSim: matchSimSpec = null, trackBall: trackBallScene = null, shake: shakeScene = null,
  crowdPulse = null, replay = null }) {
  const scene = new THREE.Scene();
  const set = new SETS[setKey](null, setOptions ?? {});
  scene.add(set.group);
  addRelight(scene, setKey);
  const amb = set.ambience || {};
  scene.background = new THREE.Color(amb.background ?? 0x11151b);
  scene.fog = amb.fog ? new THREE.Fog(amb.fog[0], amb.fog[1], amb.fog[2]) : null;

  const shotByName = typeof shot === 'string'
    ? set.shots.find((sh) => sh.name === shot) : null;
  const shotDef = tightenForPortrait(camera || shotByName || set.shots[shot] || set.shots[0], width, height);
  const targetV = new THREE.Vector3(...shotDef.target);
  const posV = new THREE.Vector3(...shotDef.position);
  const cam = new THREE.PerspectiveCamera(shotDef.fov || 45, width / height, 0.1, 500);
  const trackBallAmt = clamp01(shotDef.trackBall ?? trackBallScene ?? 0);
  const shakeOn = (shotDef.shake ?? shakeScene ?? true) !== false;

  const maxSceneFrame = Math.max(1, Math.round(sceneFrames));
  const starts = cast.map((spec, i) => {
    const mark = set.marks[spec.mark ?? i] || { position: [0, 0], rotationY: 0 };
    return {
      x: spec.position ? spec.position[0] : mark.position[0],
      z: spec.position ? spec.position[1] : mark.position[1],
      club: spec.club ?? null, number: spec.number,
    };
  });
  const baked = matchSimSpec
    ? bakeMatchSim(matchSimSpec, starts, maxSceneFrame, { goal }) : null;

  const actors = cast.map((spec, i) => {
    const app = makeActor(spec);
    attachProp(app, spec.prop);
    const mark = set.marks[spec.mark ?? i] || { position: [0, 0], rotationY: 0 };
    const { x, z } = starts[i];
    const rotationY = spec.rotationY ?? mark.rotationY;
    app.mount(scene, { position: [x, 0, z], rotationY });
    const pathCurve = Array.isArray(spec.path) && spec.path.length >= 2
      ? new THREE.CatmullRomCurve3(spec.path.map((p) => new THREE.Vector3(p[1], 0, p[2])), false, 'centripetal', 0.5)
      : null;
    return {
      app, clip: spec.clip || 'idle', authoredClip: spec.clip || null,
      kind: spec.kind, id: spec.id ?? spec.kind, club: spec.club ?? null,
      offset: spec.offset ?? i * 0.73, startX: x, startZ: z, rotationY,
      stagger: staggerFor(i, spec.id ?? spec.kind),
      move: Array.isArray(spec.moveTo) ? {
        toX: spec.moveTo[0], toZ: spec.moveTo[1],
        from: spec.moveStart ?? 0, to: spec.moveEnd ?? sceneFrames,
        faceMove: Boolean(spec.faceMove),
      } : null,
      path: Array.isArray(spec.path) && spec.path.length ? spec.path : null,
      pathCurve,
      faceBall: Boolean(spec.faceBall),
      hasMotion: Boolean(baked || spec.path?.length || spec.moveTo),
    };
  });

  // Authored ball-contact beats: a cast member plays a one-shot action clip
  // (pass/kick/tackle) when the ball leaves their foot. Windows are precomputed
  // so render stays pure f(frame).
  const contactEvents = (ballSpec?.events ?? []).flatMap((e) => {
    const clip = MOVE.CLIPS[e.clip] ? e.clip : null;
    if (!clip || !Number.isInteger(e.actor) || e.actor < 0 || e.actor >= actors.length
      || !Number.isFinite(e.frame)) return [];
    return [{ actor: e.actor, from: e.frame,
      to: e.frame + Math.round(MOVE.CLIPS[clip].duration * 30), clip,
      contact: MOVE.CLIPS[clip].contact ?? 0 }];
  });
  const contactAt = (i, f) => contactEvents.find((e) => e.actor === i && f >= e.from && f < e.to) ?? null;

  // ---- Precomputed actor trajectories (scene-frame indexed, closed-form) --
  const pathPosAt = (actor, f) => {
    const path = actor.path;
    if (f <= path[0][0]) return [path[0][1], path[0][2]];
    if (f >= path[path.length - 1][0]) { const p = path.at(-1); return [p[1], p[2]]; }
    let i = 0;
    while (i < path.length - 2 && f > path[i + 1][0]) i++;
    const p = (f - path[i][0]) / Math.max(1, path[i + 1][0] - path[i][0]);
    if (actor.pathCurve) {
      const v = actor.pathCurve.getPoint((i + p) / (path.length - 1));
      return [v.x, v.z];
    }
    return [lerp(path[i][1], path[i + 1][1], p), lerp(path[i][2], path[i + 1][2], p)];
  };
  const actorPosAt = (actor, i, f) => {
    const fi = idx(f, maxSceneFrame + 1);
    if (baked) { const a = baked.frames[fi].actors[i]; return [a.x, a.z]; }
    if (actor.path) return pathPosAt(actor, f);
    if (actor.move) {
      const p = smooth((f - actor.move.from) / Math.max(1, actor.move.to - actor.move.from));
      return [lerp(actor.startX, actor.move.toX, p), lerp(actor.startZ, actor.move.toZ, p)];
    }
    return [actor.startX, actor.startZ];
  };
  actors.forEach((actor, i) => {
    if (!actor.hasMotion) return;
    actor.posArr = Array.from({ length: maxSceneFrame + 1 }, (_, f) => actorPosAt(actor, i, f));
    actor.cumArr = [0];
    actor.speedArr = new Array(maxSceneFrame + 1).fill(0);
    for (let f = 1; f <= maxSceneFrame; f++) {
      actor.cumArr[f] = actor.cumArr[f - 1]
        + Math.hypot(actor.posArr[f][0] - actor.posArr[f - 1][0], actor.posArr[f][1] - actor.posArr[f - 1][1]);
    }
    for (let f = 0; f <= maxSceneFrame; f++) {
      const a = actor.posArr[Math.max(0, f - 1)], b = actor.posArr[Math.min(maxSceneFrame, f + 1)];
      actor.speedArr[f] = Math.hypot(b[0] - a[0], b[1] - a[1]) * 30 / Math.max(1, Math.min(maxSceneFrame, f + 1) - Math.max(0, f - 1));
    }
  });
  const speedAt = (actor, f) => actor.speedArr?.[idx(f, actor.speedArr.length)] ?? 0;
  const cumAt = (actor, f) => actor.cumArr?.[idx(f, actor.cumArr.length)] ?? 0;
  const posAt = (actor, f) => actor.posArr?.[idx(f, actor.posArr.length)] ?? [actor.startX, actor.startZ];

  // ---- Ball: live keys, goal flight, and/or baked match-sim ball ----------
  const ballKeys = Array.isArray(ballSpec?.keys) && ballSpec.keys.length ? ballSpec.keys : null;
  const livePosAt = (f) => {
    if (f <= ballKeys[0][0]) return ballKeys[0].slice(1, 4);
    for (let i = 0; i < ballKeys.length - 1; i++) {
      const a = ballKeys[i], b = ballKeys[i + 1];
      if (f <= b[0]) {
        const p = clamp01((f - a[0]) / Math.max(1, b[0] - a[0]));
        if (a[2] <= 0.25 && b[2] <= 0.25) { // ground pass: decelerating turf roll
          const e = 1 - Math.pow(1 - p, 2);
          return [1, 2, 3].map((k) => a[k] + (b[k] - a[k]) * e);
        }
        const arc = ballSpec.arc ?? Math.max(0.25, Math.hypot(b[1] - a[1], b[3] - a[3]) * 0.07);
        return [lerp(a[1], b[1], p), lerp(a[2], b[2], p) + 4 * arc * p * (1 - p), lerp(a[3], b[3], p)];
      }
    }
    return ballKeys.at(-1).slice(1, 4);
  };
  const liveArr = ballKeys ? Array.from({ length: maxSceneFrame + 1 }, (_, f) => livePosAt(f)) : null;
  const liveCum = liveArr ? [0] : null;
  if (liveArr) for (let f = 1; f < liveArr.length; f++) {
    liveCum[f] = liveCum[f - 1] + Math.hypot(...[0, 1, 2].map((k) => liveArr[f][k] - liveArr[f - 1][k]));
  }

  const goalOpts = goal ? {
    scorerClip: MOVE.CLIPS[goal.scorerClip] ? goal.scorerClip : 'kick',
    celebrateClip: MOVE.CLIPS[goal.celebrateClip] ? goal.celebrateClip : 'celebrate',
    scorerFrames: Math.max(1, Math.round((MOVE.CLIPS[goal.scorerClip] || MOVE.CLIPS.kick).duration * 30)),
    keeper: Number.isInteger(goal.keeper) ? goal.keeper : -1,
    keeperDive: goal.keeperDive === 'left' ? 'diveLeft' : goal.keeperDive === 'right' ? 'diveRight' : null,
    keeperStart: goal.atLocalFrame + KICK_CONTACT + (goal.keeperLead ?? 5),
    launch: goal.atLocalFrame + KICK_CONTACT,
    flight: goalFlightFrames(goal),
    ballStart: Array.isArray(goal.ballStart) ? goal.ballStart : null,
    approachFrames: Math.max(1, goal.approachFrames ?? 14),
    approachArc: goal.approachArc ?? 0.22,
  } : null;
  if (goalOpts) {
    goalOpts.release = goalOpts.launch + goalOpts.flight;
    goalOpts.arc = goal.arc ?? Math.min(0.7, (9.81 * (goalOpts.flight / 30) ** 2) / 8);
    goalOpts.bend = goal.bend ?? 0;
    goalOpts.spin = goal.spin ?? 1;
  }
  const contacts = goalOpts ? [goalOpts.launch, goalOpts.release]
    : baked ? [baked.contactFrame, baked.netFrame] : [];

  // Pre-baked goal ball (flight parabola + damped net rebound / turf bounces).
  let goalArr = null, goalCum = null, goalVis = null;
  if (goalOpts) {
    const from = goal.ballFrom, to = goal.ballTo;
    const len = goalOpts.release + 180;
    goalArr = []; goalVis = []; goalCum = [0];
    let settle = null;
    const fSec = goalOpts.flight / 30;
    for (let gf = 0; gf <= len; gf++) {
      let pos, vis = true;
      if (gf < goalOpts.launch) {
        if (ballKeys) pos = livePosAt(gf);
        else if (baked) { const b = baked.frames[idx(gf, baked.frames.length)].ball; pos = [b.x, b.y, b.z]; }
        else if (goalOpts.ballStart) {
          const approachStart = goalOpts.launch - goalOpts.approachFrames;
          const a = clamp01((gf - approachStart) / goalOpts.approachFrames);
          pos = [lerp(goalOpts.ballStart[0], from[0], a),
            lerp(goalOpts.ballStart[1], from[1], a) + Math.sin(Math.PI * a) * goalOpts.approachArc,
            lerp(goalOpts.ballStart[2], from[2], a)];
          vis = gf >= approachStart;
        } else pos = [...from];
      } else if (gf < goalOpts.release) {
        const p = (gf - goalOpts.launch) / goalOpts.flight;
        pos = [lerp(from[0], to[0], p),
          lerp(from[1], to[1], p) + 4 * goalOpts.arc * p * (1 - p),
          lerp(from[2], to[2], p) + Math.sin(Math.PI * p) * goalOpts.bend];
      } else {
        if (!settle) {
          const vx = (to[0] - from[0]) / fSec, vz = (to[2] - from[2]) / fSec;
          const vy = (to[1] - from[1] - 4 * goalOpts.arc) / fSec;
          // The net catches almost all of the shot: a 0.28 rebound rolled the
          // ball metres back out of the goal, into celebration close-ups.
          settle = { p: [...to], v: [-vx * 0.06, Math.max(0.4, -vy * 0.2), -vz * 0.06] };
        }
        const dt = 1 / 30;
        if (settle.p[1] > 0.11 || Math.abs(settle.v[1]) > 0.3) settle.v[1] -= 9.81 * dt;
        settle.p[0] += settle.v[0] * dt; settle.p[1] += settle.v[1] * dt; settle.p[2] += settle.v[2] * dt;
        // Keep the ball inside the net: without this the rebound parks it on
        // the goal line, reading as "no goal" from the reaction camera.
        const shotDir = Math.sign(to[0] - from[0]) || 1;
        if ((settle.p[0] - to[0]) * shotDir < -0.25) {
          settle.p[0] = to[0] - shotDir * 0.25;
          settle.v[0] *= 0.3;
        }
        const fr = settle.p[1] <= 0.111 ? 0.82 : 0.99;
        settle.v[0] *= fr; settle.v[2] *= fr;
        if (settle.p[1] < 0.11) {
          settle.p[1] = 0.11;
          settle.v[1] = Math.abs(settle.v[1]) > 0.8 ? -settle.v[1] * 0.45 : 0; // turf bounce
        }
        pos = [...settle.p];
      }
      goalArr.push(pos); goalVis.push(vis);
      if (gf > 0) goalCum[gf] = goalCum[gf - 1]
        + Math.hypot(pos[0] - goalArr[gf - 1][0], pos[1] - goalArr[gf - 1][1], pos[2] - goalArr[gf - 1][2]);
    }
  }

  const ballStateAt = (sFrame, gf) => {
    if (baked && !goalOpts && !ballKeys) { // authored ball.keys win over the sim ball
      const b = baked.frames[idx(sFrame, baked.frames.length)].ball;
      return { pos: [b.x, b.y, b.z], rot: [b.rx, b.ry, b.rz], visible: true };
    }
    if (goalOpts) {
      if (gf < goalOpts.launch && ballKeys) {
        const f = idx(sFrame, liveArr.length);
        const a = (liveCum[f] ?? 0) * 1.2 * (ballSpec.spin ?? 1);
        return { pos: liveArr[f], rot: [a * 0.8, a * 0.3, a * 0.5], visible: true };
      }
      if (gf < goalOpts.launch && baked) {
        const b = baked.frames[idx(sFrame, baked.frames.length)].ball;
        return { pos: [b.x, b.y, b.z], rot: [b.rx, b.ry, b.rz], visible: true };
      }
      const f = idx(gf, goalArr.length);
      const a = (goalCum[f] ?? 0) * 1.2 * goalOpts.spin;
      return { pos: goalArr[f], rot: [a * 0.8, a * 0.3, a * 0.5], visible: goalVis[f] };
    }
    if (ballKeys) {
      const f = idx(sFrame, liveArr.length);
      const a = (liveCum[f] ?? 0) * 1.2 * (ballSpec.spin ?? 1);
      return { pos: liveArr[f], rot: [a * 0.8, a * 0.3, a * 0.5], visible: true };
    }
    if (baked) {
      const b = baked.frames[idx(sFrame, baked.frames.length)].ball;
      return { pos: [b.x, b.y, b.z], rot: [b.rx, b.ry, b.rz], visible: true };
    }
    return null;
  };

  // ---- Pre-baked facing ----------------------------------------------------
  // The raw target is an instant atan2: a `faceBall` actor flips 180 deg in one
  // frame whenever the ball crosses behind it (the rondo read as a twitch).
  // Ease every target with a fixed exponential filter, precomputed once for
  // the scene, so render stays a pure function of the frame.
  const FACE_EASE = 4; // frames (~0.13 s time constant)
  const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const hasBall = Boolean(goalOpts || ballKeys || baked);
  actors.forEach((actor) => {
    const n = maxSceneFrame + 1;
    actor.rotArr = new Float32Array(n);
    let rot = actor.rotationY;
    for (let f = 0; f < n; f++) {
      const st = hasBall ? ballStateAt(f, f) : null;
      const bpos = st?.visible ? st.pos : null;
      const pos = posAt(actor, f);
      const speed = speedAt(actor, f);
      let target;
      if (actor.faceBall && bpos && speed < 1.5) {
        target = Math.atan2(bpos[0] - pos[0], bpos[2] - pos[1]);
      } else if (speed >= 0.25 && actor.posArr) {
        const back = posAt(actor, Math.max(0, f - 3));
        target = Math.atan2(pos[0] - back[0], pos[1] - back[1]);
      } else if (actor.move?.faceMove) {
        target = Math.atan2(actor.move.toX - actor.startX, actor.move.toZ - actor.startZ);
      } else {
        target = actor.rotationY;
      }
      rot = wrapAngle(rot + wrapAngle(target - rot) * (1 - Math.exp(-1 / FACE_EASE)));
      actor.rotArr[f] = rot;
    }
  });

  let ball = null;
  const ballBits = [];
  if (goalOpts || ballKeys || baked) {
    const geo = new THREE.SphereGeometry(0.11, 14, 10);
    const mat = new THREE.MeshStandardMaterial({ color: 0xf5f2e8, roughness: 0.55 });
    ball = new THREE.Mesh(geo, mat);
    ball.castShadow = true;
    const st = ballStateAt(0, 0);
    if (st) ball.position.set(...st.pos);
    const patchGeo = new THREE.SphereGeometry(0.048, 8, 6);
    const patchMat = new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.7 });
    for (const [dx, dy, dz] of [[0.76, 0.48, 0.44], [-0.70, 0.40, -0.58], [-0.20, -0.92, 0.34],
      [0.40, -0.52, -0.76], [-0.66, -0.24, 0.71]]) {
      const patch = new THREE.Mesh(patchGeo, patchMat);
      patch.position.set(dx * 0.082, dy * 0.082, dz * 0.082);
      patch.castShadow = false;
      ball.add(patch);
    }
    ballBits.push(geo, mat, patchGeo, patchMat);
    scene.add(ball);
  }

  // ---- Pose selection (pure) + 4-6 frame cross-fades -----------------------
  const gaitAt = (actor, f) => {
    const v = speedAt(actor, f);
    return v < 0.25 ? 'idle' : v < 2.4 ? 'walk' : 'run';
  };
  const reactionClip = (actor, i) => {
    if (actor.kind !== 'player') return actor.clip;
    const authored = actor.authoredClip ?? actor.clip;
    if (POST_GOAL_CLIPS.has(authored)) return authored;
    const scorerTeam = actors[goal.scorer]?.club ?? null;
    return (actor.club ?? null) === scorerTeam ? 'celebrate' : 'dejected';
  };
  const clipAt = (actor, i, gf, sFrame) => {
    const contact = contactAt(i, sFrame);
    if (contact && !(goalOpts && i === goal.scorer && gf >= goal.atLocalFrame)) return contact.clip;
    const gait = gaitAt(actor, sFrame);
    if (goalOpts) {
      if (i === goal.scorer) {
        const local = gf - goal.atLocalFrame;
        if (local < 0) return speedAt(actor, sFrame) >= 0.25 ? gait : 'idle';
        if (local < goalOpts.scorerFrames) return goalOpts.scorerClip;
        if (gf >= goalOpts.release + actor.stagger) return goalOpts.celebrateClip;
        return actor.hasMotion ? gait : 'idle';
      }
      if (i === goalOpts.keeper && goalOpts.keeperDive) {
        return gf >= goalOpts.keeperStart ? goalOpts.keeperDive
          : (speedAt(actor, sFrame) >= 0.25 ? gait : 'idle');
      }
      if (gf >= goalOpts.release + actor.stagger) return reactionClip(actor, i);
      // Live play continues through the shot: gait from real movement, else
      // the authored clip (post-goal clips must not show before the goal).
      if (actor.hasMotion && speedAt(actor, sFrame) >= 0.25) return gait;
      if (POST_GOAL_CLIPS.has(actor.clip)) return actor.hasMotion ? gait : 'idle';
      return actor.clip;
    }
    if (actor.hasMotion && speedAt(actor, sFrame) >= 0.25 && !ACTION_CLIPS.has(actor.clip)) return gait;
    return actor.clip;
  };
  const poseForClip = (actor, i, clipName, ctx) => {
    const contact = contactAt(i, ctx.sFrame);
    if (contact && clipName === contact.clip) {
      // Start the clip `contact` seconds in so the foot/head strike lands on
      // the frame the ball leaves, not half a second after it.
      return MOVE.sample(clipName, contact.contact + Math.max(0, ctx.sFrame - contact.from) / 30);
    }
    if (clipName === 'walk') {
      return MOVE.sample('walk', (cumAt(actor, ctx.sFrame) / STRIDE.walk) * MOVE.CLIPS.walk.duration);
    }
    if (clipName === 'run') {
      return MOVE.sample('run', (cumAt(actor, ctx.sFrame) / STRIDE.run) * MOVE.CLIPS.run.duration / 2);
    }
    if (goalOpts && i === goal.scorer && clipName === goalOpts.scorerClip) {
      // Same alignment for goal finishes: strike at the ball's launch frame.
      return MOVE.sample(clipName,
        Math.max(0, (ctx.gf - goalOpts.launch) / 30 + (MOVE.CLIPS[clipName].contact ?? 0)));
    }
    if (goalOpts && i === goalOpts.keeper && clipName === goalOpts.keeperDive) {
      return MOVE.sample(clipName, Math.max(0, ctx.gf - goalOpts.keeperStart) / 30);
    }
    return MOVE.sample(clipName, ctx.t + actor.offset);
  };
  const poseAt = (actor, i, ctx) => {
    const curName = clipAt(actor, i, ctx.gf, ctx.sFrame);
    const curPose = poseForClip(actor, i, curName, ctx);
    for (let d = 1; d <= BLEND_FRAMES; d++) {
      const prevName = clipAt(actor, i, ctx.gf - d, ctx.sFrame - d);
      if (prevName !== curName) {
        const w = smooth((d) / BLEND_FRAMES); // age = d-1 frames since transition
        return MOVE.blend(poseForClip(actor, i, prevName, ctx), curPose, w);
      }
    }
    return curPose;
  };

  const camRight = new THREE.Vector3().crossVectors(targetV.clone().sub(posV), new THREE.Vector3(0, 1, 0));
  if (camRight.lengthSq() > 1e-6) camRight.normalize();

  const render = (frame) => {
    const t = (frame + timeOffset) / 30;
    // A replay segment remaps its own local frames back over an earlier window
    // of the same scene, so goal flight, actor paths and poses all rewind
    // together. `gf` follows the same clock so scorer/keeper clips replay too.
    const sFrame = replay
      ? Math.min(replay.to, replay.from + frame * (replay.speed ?? 1))
      : frame + timeOffset - sceneFromFrame;
    const gf = replay ? sFrame : goalOpts ? frame + (goal.frameOffset ?? 0) : frame;
    const ballSt = ball ? ballStateAt(sFrame, gf) : null;
    const ballPos = ballSt?.visible ? ballSt.pos : null;
    const progress = clamp01(frame / Math.max(1, durationFrames));
    // Optional broadcast rail: pan camera and look target together along x so a
    // long move stays framed. Anchor is the preset's target; clamped so the
    // camera never leaves the touchline.
    const followShift = (shotDef.followBallX && ballPos)
      ? clamp((ballPos[0] - targetV.x) * shotDef.followBallX,
        -(shotDef.followClamp ?? 22), shotDef.followClamp ?? 22)
      : 0;
    cam.position.lerpVectors(posV, targetV, push * progress);
    if (drift) cam.position.addScaledVector(camRight, drift * progress);
    if (followShift) cam.position.x += followShift;
    cam.position.x += Math.sin(t * 0.63) * 0.012 + Math.sin(t * 1.31 + 1.7) * 0.004;
    cam.position.y += Math.sin(t * 0.47 + 0.8) * 0.008;
    // Broadcast micro-shake at kick / net contacts (pure decayed sine).
    const contactFrameVal = goalOpts ? gf : sFrame;
    if (shakeOn) {
      for (const c of contacts) {
        const d = contactFrameVal - c;
        if (d >= 0 && d <= 4) {
          const amp = Math.sin(d * 2.1) * Math.exp(-d * 1.1) * 0.035;
          cam.position.y += amp; cam.position.x += amp * 0.6;
        }
      }
    }
    let lookTarget = targetV;
    if (trackBallAmt > 0 && ballPos) {
      const acc = [0, 0, 0]; let n = 0;
      for (let k = 0; k < 5; k++) {
        const st = ballStateAt(sFrame - k, gf - k);
        if (st?.visible) { acc[0] += st.pos[0]; acc[1] += st.pos[1]; acc[2] += st.pos[2]; n++; }
      }
      if (n) lookTarget = targetV.clone().lerp(new THREE.Vector3(acc[0] / n, acc[1] / n, acc[2] / n), trackBallAmt);
    }
    if (followShift) {
      lookTarget = lookTarget.clone();
      lookTarget.x += followShift;
    }
    cam.lookAt(lookTarget);
    if (Math.abs(cam.fov - (shotDef.fov || 45)) > 0.01) {
      cam.fov = shotDef.fov || 45;
      cam.updateProjectionMatrix();
    }

    actors.forEach((actor, i) => {
      const pos = posAt(actor, sFrame);
      actor.app.group.position.x = pos[0];
      actor.app.group.position.z = pos[1];
      actor.app.group.rotation.y = actor.rotArr[idx(sFrame, actor.rotArr.length)];
      MOVE.apply(actor.app.parts, poseAt(actor, i, { t, gf, sFrame }));
    });

    if (ball && ballSt) {
      ball.visible = ballSt.visible;
      ball.position.set(...ballSt.pos);
      ball.rotation.set(...ballSt.rot);
    }

    // Stadium impact beats (methods exist on the home stadium; away sets may
    // implement them too — absence is fine).
    const impactDt = goalOpts ? (gf - goalOpts.release) / 30
      : baked ? (sFrame - baked.netFrame) / 30 : null;
    if (impactDt != null && typeof set.setNetImpact === 'function') {
      const impactPos = goal ? goal.ballTo
        : (() => { const b = baked.frames[idx(baked.netFrame, baked.frames.length)].ball; return [b.x, b.y, b.z]; })();
      const fromP = goal ? goal.ballFrom : impactPos;
      const dir = [impactPos[0] - fromP[0], impactPos[1] - fromP[1], impactPos[2] - fromP[2]];
      set.setNetImpact(impactPos, impactDt, dir);
    }
    if (impactDt != null && typeof set.setCrowdExcitement === 'function') {
      const team = goalOpts ? (actors[goal.scorer]?.club ? 'away' : 'home') : 'home';
      // A replay must not pop the crowd a second time; negative dt resets it.
      set.setCrowdExcitement(replay ? -1 : impactDt, team);
    }
    // Pre-match crowd pulse (e.g. PA announcement): same pure crowd method,
    // keyed to a scene-local frame instead of a goal.
    if (crowdPulse && typeof set.setCrowdExcitement === 'function') {
      set.setCrowdExcitement((sFrame - (crowdPulse.at ?? 0)) / 30, crowdPulse.team ?? 'away');
    }

    renderer.render(scene, cam);
  };

  const dispose = () => {
    actors.forEach((a) => a.app.dispose());
    set.dispose();
    ballBits.forEach((bit) => bit.dispose());
  };

  return { render, dispose, scene, camera: cam, actors, ball, bakedFrames: baked?.frames ?? null };
}
