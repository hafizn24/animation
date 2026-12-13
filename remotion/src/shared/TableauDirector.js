// Held-tableau 3D director for the owner-perspective format.
// Pure function of frame (t = frame/30): one static set shot, slow push-in,
// actors held in looped clips via MOVE.sample, plus an optional short goal
// beat (scorer: kick clip -> ball flight -> celebrate). No RAF, no state.
import * as THREE from 'three';
import { YoungOwnerApp } from '../../../characters/young-owner.js';
import { CoachApp } from '../../../characters/coach.js';
import { BuluhPlayerApp } from '../../../characters/buluh-player.js';
import { LocalSmallStadiumApp } from '../../../scenes/local-small-stadium.js';
import { YoungOwnerOfficeApp } from '../../../scenes/young-owner-office.js';
import { DressingRoomApp } from '../../../scenes/dressing-room.js';
import * as MOVE from '../../../animations/basic-movement.js';

const SETS = { stadium: LocalSmallStadiumApp, office: YoungOwnerOfficeApp, dressing: DressingRoomApp };
const KICK_FRAMES = 33; // kick clip duration 1.1s at 30fps
const KICK_CONTACT = 8; // foot meets ball after the wind-up
const BALL_FRAMES = 40;
const NET_CONTACT = KICK_CONTACT + BALL_FRAMES; // goal is official when the ball arrives
export const GOAL_NET_FRAMES = NET_CONTACT;

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (p) => { p = clamp01(p); return p * p * (3 - 2 * p); };

function makeActor(spec) {
  if (spec.kind === 'owner') return new YoungOwnerApp();
  if (spec.kind === 'coach') return new CoachApp();
  return new BuluhPlayerApp(null, spec.number ?? 7, spec.kit || null);
}

export function createTableau(renderer, { width, height, set: setKey, shot = 0, camera = null,
  cast = [], push = 0.08, durationFrames = 300, goal = null, timeOffset = 0, setOptions = null }) {
  const scene = new THREE.Scene();
  const set = new SETS[setKey](null, setOptions ?? {});
  scene.add(set.group);
  const amb = set.ambience || {};
  scene.background = new THREE.Color(amb.background ?? 0x11151b);
  scene.fog = amb.fog ? new THREE.Fog(amb.fog[0], amb.fog[1], amb.fog[2]) : null;

  const shotDef = camera || set.shots[shot] || set.shots[0];
  const targetV = new THREE.Vector3(...shotDef.target);
  const posV = new THREE.Vector3(...shotDef.position);
  const cam = new THREE.PerspectiveCamera(shotDef.fov || 45, width / height, 0.1, 500);

  const actors = cast.map((spec, i) => {
    const app = makeActor(spec);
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

  const render = (frame) => {
    // Clip phase is global across line cuts so looped clips don't pop when the
    // camera angle changes. Goal state uses the scene-relative frame so the
    // second angle can start after the net without resetting the beat.
    const t = (frame + timeOffset) / 30;
    const gf = goal ? frame + (goal.frameOffset ?? 0) : frame;
    const release = goal ? goal.atLocalFrame + NET_CONTACT : 0;
    const progress = clamp01(frame / Math.max(1, durationFrames));
    cam.position.lerpVectors(posV, targetV, push * progress);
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
