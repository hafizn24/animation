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
const KICK_FRAMES = 33; // kick clip duration 1.1s at 30fps
const KICK_CONTACT = 8; // foot meets ball after the wind-up
const BALL_FRAMES = 40;
const NET_CONTACT = KICK_CONTACT + BALL_FRAMES; // goal is official when the ball arrives
export const GOAL_NET_FRAMES = NET_CONTACT;

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (p) => { p = clamp01(p); return p * p * (3 - 2 * p); };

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
  cast = [], push = 0.08, drift = 0, durationFrames = 300, goal = null, timeOffset = 0, setOptions = null }) {
  const scene = new THREE.Scene();
  const set = new SETS[setKey](null, setOptions ?? {});
  scene.add(set.group);
  const amb = set.ambience || {};
  scene.background = new THREE.Color(amb.background ?? 0x11151b);
  scene.fog = amb.fog ? new THREE.Fog(amb.fog[0], amb.fog[1], amb.fog[2]) : null;

  // Shots may be given as a numeric index or a named shot from set.shots.
  const shotByName = typeof shot === 'string'
    ? set.shots.find((sh) => sh.name === shot) : null;
  const shotDef = camera || shotByName || set.shots[shot] || set.shots[0];
  const targetV = new THREE.Vector3(...shotDef.target);
  const posV = new THREE.Vector3(...shotDef.position);
  const cam = new THREE.PerspectiveCamera(shotDef.fov || 45, width / height, 0.1, 500);

  const actors = cast.map((spec, i) => {
    const app = makeActor(spec);
    attachProp(app, spec.prop);
    const mark = set.marks[spec.mark ?? i] || { position: [0, 0], rotationY: 0 };
    const x = spec.position ? spec.position[0] : mark.position[0];
    const z = spec.position ? spec.position[1] : mark.position[1];
    app.mount(scene, { position: [x, 0, z], rotationY: spec.rotationY ?? mark.rotationY });
    return { app, clip: spec.clip || 'idle', offset: spec.offset ?? i * 0.73 };
  });

  let ball = null;
  if (goal) {
    const geo = new THREE.SphereGeometry(0.11, 14, 10);
    const mat = new THREE.MeshStandardMaterial({ color: 0xf5f2e8, roughness: 0.55 });
    ball = new THREE.Mesh(geo, mat);
    ball.castShadow = true;
    ball.position.set(...goal.ballFrom);
    scene.add(ball);
  }

  const from = goal ? new THREE.Vector3(...goal.ballFrom) : new THREE.Vector3();
  const to = goal ? new THREE.Vector3(...goal.ballTo) : new THREE.Vector3();
  // Lateral camera drift (metres over the segment): scene `drift` gives the
  // reference-story move-in feel without moving any actor or mark.
  const camRight = new THREE.Vector3().crossVectors(targetV.clone().sub(posV), new THREE.Vector3(0, 1, 0));
  if (camRight.lengthSq() > 1e-6) camRight.normalize();

  const render = (frame) => {
    // Clip phase is global across line cuts so looped clips don't pop when the
    // camera angle changes. Goal state uses the scene-relative frame so the
    // second angle can start after the net without resetting the beat.
    const t = (frame + timeOffset) / 30;
    const gf = goal ? frame + (goal.frameOffset ?? 0) : frame;
    const release = goal ? goal.atLocalFrame + NET_CONTACT : 0;
    const progress = clamp01(frame / Math.max(1, durationFrames));
    cam.position.lerpVectors(posV, targetV, push * progress);
    if (drift) cam.position.addScaledVector(camRight, drift * progress);
    cam.lookAt(targetV);
    if (Math.abs(cam.fov - (shotDef.fov || 45)) > 0.01) {
      cam.fov = shotDef.fov || 45;
      cam.updateProjectionMatrix();
    }

    actors.forEach((actor, i) => {
      let pose;
      if (goal && i === goal.scorer) {
        const local = gf - goal.atLocalFrame;
        if (local < 0 || gf >= release) pose = MOVE.sample(gf >= release ? 'celebrate' : 'idle', t + actor.offset);
        else if (local < KICK_FRAMES) pose = MOVE.sample('kick', local / 30);
        else pose = MOVE.sample('idle', t + actor.offset);
      } else if (goal && gf < release) {
        // Everyone else holds idle until the ball actually crosses the line.
        pose = MOVE.sample('idle', t + actor.offset);
      } else {
        pose = MOVE.sample(actor.clip, t + actor.offset);
      }
      MOVE.apply(actor.app.parts, pose);
    });

    if (ball) {
      const launch = goal.atLocalFrame + KICK_CONTACT;
      const p = smooth((gf - launch) / BALL_FRAMES);
      ball.position.lerpVectors(from, to, p);
      ball.position.y += Math.sin(p * Math.PI) * 0.7;
      const settle = gf - (launch + BALL_FRAMES);
      if (settle > 0) ball.position.y = Math.max(0.11, ball.position.y - settle * 0.045);
      ball.visible = true;
    }
    renderer.render(scene, cam);
  };

  const dispose = () => {
    actors.forEach((a) => a.app.dispose());
    set.dispose();
    if (ball) { ball.geometry.dispose(); ball.material.dispose(); }
  };

  return { render, dispose, scene, camera: cam, actors };
}
