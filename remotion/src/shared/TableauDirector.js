// Held-tableau 3D director for the owner-perspective format.
// Pure function of frame (t = frame/30): one static set shot, slow push-in,
// actors held in looped clips via MOVE.sample, plus an optional short goal
// beat (scorer: kick clip -> ball flight -> celebrate). No RAF, no state.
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

export const SETS = {
  stadium: LocalSmallStadiumApp, office: YoungOwnerOfficeApp, dressing: DressingRoomApp,
  boardroom: BoardroomApp, training_ground: TrainingGroundApp, bus: TeamBusApp,
  mamak: MamakApp, press_room: PressRoomApp, away_stadium: AwayStadiumApp,
};
// Strike clips (`kick`, `volley`, `header`) meet the ball at KICK_CONTACT.
const KICK_CONTACT = 8; // foot/head meets ball after the wind-up (0.267 s)
const BALL_FRAMES = 40;
const NET_CONTACT = KICK_CONTACT + BALL_FRAMES; // goal is official when the ball arrives
export const GOAL_NET_FRAMES = NET_CONTACT;

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (p) => { p = clamp01(p); return p * p * (3 - 2 * p); };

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
  ball: ballSpec = null, sceneFromFrame = 0, sceneFrames = durationFrames }) {
  const scene = new THREE.Scene();
  const set = new SETS[setKey](null, setOptions ?? {});
  scene.add(set.group);
  addRelight(scene, setKey);
  const amb = set.ambience || {};
  scene.background = new THREE.Color(amb.background ?? 0x11151b);
  scene.fog = amb.fog ? new THREE.Fog(amb.fog[0], amb.fog[1], amb.fog[2]) : null;

  // Shots may be given as a numeric index or a named shot from set.shots.
  const shotByName = typeof shot === 'string'
    ? set.shots.find((sh) => sh.name === shot) : null;
  const shotDef = tightenForPortrait(camera || shotByName || set.shots[shot] || set.shots[0], width, height);
  const targetV = new THREE.Vector3(...shotDef.target);
  const posV = new THREE.Vector3(...shotDef.position);
  const cam = new THREE.PerspectiveCamera(shotDef.fov || 45, width / height, 0.1, 500);

  const actors = cast.map((spec, i) => {
    const app = makeActor(spec);
    attachProp(app, spec.prop);
    const mark = set.marks[spec.mark ?? i] || { position: [0, 0], rotationY: 0 };
    const x = spec.position ? spec.position[0] : mark.position[0];
    const z = spec.position ? spec.position[1] : mark.position[1];
    const rotationY = spec.rotationY ?? mark.rotationY;
    app.mount(scene, { position: [x, 0, z], rotationY });
    return {
      app, clip: spec.clip || 'idle', offset: spec.offset ?? i * 0.73,
      startX: x, startZ: z, rotationY,
      // Live match play: `moveTo` runs the actor between two marks over the
      // scene clock; `faceBall` turns the body toward the match ball.
      move: Array.isArray(spec.moveTo) ? {
        toX: spec.moveTo[0], toZ: spec.moveTo[1],
        from: spec.moveStart ?? 0, to: spec.moveEnd ?? sceneFrames,
        faceMove: Boolean(spec.faceMove),
      } : null,
      faceBall: Boolean(spec.faceBall),
    };
  });

  let ball = null;
  const ballBits = [];
  const liveBall = !goal && Array.isArray(ballSpec?.keys) && ballSpec.keys.length > 0;
  if (goal || liveBall) {
    const geo = new THREE.SphereGeometry(0.11, 14, 10);
    const mat = new THREE.MeshStandardMaterial({ color: 0xf5f2e8, roughness: 0.55 });
    ball = new THREE.Mesh(geo, mat);
    ball.castShadow = true;
    ball.position.set(...(goal ? goal.ballFrom : ballSpec.keys[0].slice(1, 4)));
    // Dark panels parented to the ball so spin reads on the held tableau.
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

  const from = goal ? new THREE.Vector3(...goal.ballFrom) : new THREE.Vector3();
  const to = goal ? new THREE.Vector3(...goal.ballTo) : new THREE.Vector3();
  // Keyed match-ball path: keys are [sceneFrame, x, y, z], eased between keys
  // so a pass settles at the receiver's feet before the next touch.
  const liveBallAt = (f) => {
    if (!liveBall) return null;
    const keys = ballSpec.keys;
    if (f <= keys[0][0]) return keys[0].slice(1, 4);
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i], b = keys[i + 1];
      if (f <= b[0]) {
        const p = smooth((f - a[0]) / Math.max(1, b[0] - a[0]));
        return [1, 2, 3].map((k) => a[k] + (b[k] - a[k]) * p);
      }
    }
    return keys[keys.length - 1].slice(1, 4);
  };
  const goalOpts = goal ? {
    scorerClip: MOVE.CLIPS[goal.scorerClip] ? goal.scorerClip : 'kick',
    celebrateClip: MOVE.CLIPS[goal.celebrateClip] ? goal.celebrateClip : 'celebrate',
    scorerFrames: Math.max(1, Math.round((MOVE.CLIPS[goal.scorerClip] || MOVE.CLIPS.kick).duration * 30)),
    keeper: Number.isInteger(goal.keeper) ? goal.keeper : -1,
    keeperDive: goal.keeperDive === 'left' ? 'diveLeft' : goal.keeperDive === 'right' ? 'diveRight' : null,
    keeperStart: goal.atLocalFrame + KICK_CONTACT + (goal.keeperLead ?? 5),
    launch: goal.atLocalFrame + KICK_CONTACT,
    release: goal.atLocalFrame + NET_CONTACT,
    arc: goal.arc ?? 0.7,
    bend: goal.bend ?? 0,
    spin: goal.spin ?? 1,
    ballStart: Array.isArray(goal.ballStart) ? new THREE.Vector3(...goal.ballStart) : null,
    approachFrames: Math.max(1, goal.approachFrames ?? 14),
    approachArc: goal.approachArc ?? 0.22,
  } : null;
  // Lateral camera drift (metres over the segment): scene `drift` gives the
  // reference-story move-in feel without moving any actor or mark.
  const camRight = new THREE.Vector3().crossVectors(targetV.clone().sub(posV), new THREE.Vector3(0, 1, 0));
  if (camRight.lengthSq() > 1e-6) camRight.normalize();

  const render = (frame) => {
    // Clip phase is global across line cuts so looped clips don't pop when the
    // camera angle changes. Goal state uses the scene-relative frame so the
    // second angle can start after the net without resetting the beat.
    const t = (frame + timeOffset) / 30;
    const gf = goalOpts ? frame + (goal.frameOffset ?? 0) : frame;
    // Scene-local frame: identical world state from every camera angle.
    const sFrame = frame + timeOffset - sceneFromFrame;
    const liveBallPos = liveBallAt(sFrame);
    const release = goalOpts ? goalOpts.release : 0;
    const progress = clamp01(frame / Math.max(1, durationFrames));
    cam.position.lerpVectors(posV, targetV, push * progress);
    if (drift) cam.position.addScaledVector(camRight, drift * progress);
    // Subtle handheld breathing so held shots never feel frozen.
    cam.position.x += Math.sin(t * 0.63) * 0.012 + Math.sin(t * 1.31 + 1.7) * 0.004;
    cam.position.y += Math.sin(t * 0.47 + 0.8) * 0.008;
    cam.lookAt(targetV);
    if (Math.abs(cam.fov - (shotDef.fov || 45)) > 0.01) {
      cam.fov = shotDef.fov || 45;
      cam.updateProjectionMatrix();
    }

    actors.forEach((actor, i) => {
      if (actor.move) {
        const p = smooth(clamp01((sFrame - actor.move.from)
          / Math.max(1, actor.move.to - actor.move.from)));
        actor.app.group.position.x = actor.startX + (actor.move.toX - actor.startX) * p;
        actor.app.group.position.z = actor.startZ + (actor.move.toZ - actor.startZ) * p;
      }
      if (actor.faceBall && liveBallPos) {
        actor.app.group.rotation.y = Math.atan2(
          liveBallPos[0] - actor.app.group.position.x,
          liveBallPos[2] - actor.app.group.position.z);
      } else if (actor.move?.faceMove) {
        actor.app.group.rotation.y = Math.atan2(
          actor.move.toX - actor.startX, actor.move.toZ - actor.startZ);
      } else {
        actor.app.group.rotation.y = actor.rotationY;
      }
      let pose;
      if (goalOpts && i === goal.scorer) {
        const local = gf - goal.atLocalFrame;
        if (local < 0 || gf >= release) {
          const endClip = gf >= release ? goalOpts.celebrateClip : 'idle';
          pose = MOVE.sample(endClip, t + actor.offset);
        } else if (local < goalOpts.scorerFrames) {
          pose = MOVE.sample(goalOpts.scorerClip, local / 30);
        } else {
          pose = MOVE.sample('idle', t + actor.offset);
        }
      } else if (goalOpts && i === goalOpts.keeper && goalOpts.keeperDive) {
        // Keeper commits a fraction after the striker's contact and then
        // holds the diving pose in the net; later angles keep that state.
        if (gf >= goalOpts.keeperStart) {
          pose = MOVE.sample(goalOpts.keeperDive, (gf - goalOpts.keeperStart) / 30);
        } else {
          pose = MOVE.sample(gf < release ? 'idle' : actor.clip, t + actor.offset);
        }
      } else if (goalOpts && gf < release) {
        // Everyone else holds idle until the ball actually crosses the line.
        pose = MOVE.sample('idle', t + actor.offset);
      } else {
        pose = MOVE.sample(actor.clip, t + actor.offset);
      }
      MOVE.apply(actor.app.parts, pose);
    });

    if (ball && liveBallPos) {
      ball.visible = true;
      ball.position.set(liveBallPos[0], liveBallPos[1], liveBallPos[2]);
      const spin = ballSpec.spin ?? 1;
      ball.rotation.set(0.05 * sFrame * spin, 0.03 * sFrame * spin, -0.22 * sFrame * spin);
    } else if (ball) {
      const launch = goalOpts.launch;
      const approachStart = launch - goalOpts.approachFrames;
      if (goalOpts.ballStart && gf < launch) {
        const a = clamp01((gf - approachStart) / goalOpts.approachFrames);
        ball.visible = gf >= approachStart;
        ball.position.lerpVectors(goalOpts.ballStart, from, a);
        ball.position.y += Math.sin(Math.PI * a) * goalOpts.approachArc;
      } else {
        ball.visible = !goalOpts.ballStart || gf >= approachStart;
        const p = smooth((gf - launch) / BALL_FRAMES);
        ball.position.lerpVectors(from, to, p);
        const bulge = Math.sin(p * Math.PI);
        ball.position.y += bulge * goalOpts.arc;
        ball.position.z += bulge * goalOpts.bend;
        const settle = gf - (launch + BALL_FRAMES);
        if (settle > 0) ball.position.y = Math.max(0.11, ball.position.y - settle * 0.045);
      }
      ball.rotation.set(0.09 * gf * goalOpts.spin, 0.04 * gf * goalOpts.spin, 0.16 * gf * goalOpts.spin);
    }
    renderer.render(scene, cam);
  };

  const dispose = () => {
    actors.forEach((a) => a.app.dispose());
    set.dispose();
    ballBits.forEach((bit) => bit.dispose());
  };

  return { render, dispose, scene, camera: cam, actors };
}
