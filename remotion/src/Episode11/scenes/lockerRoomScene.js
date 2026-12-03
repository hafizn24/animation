import * as THREE from 'three';
import { createStage } from '../../scene/stageKit.js';
import { LockerRoomApp } from '../../../../environments/locker-room.js';
import { SoccerCoachOutfitApp } from '../../../../characters/character-coach.js';
import { SoccerOutfitApp } from '../../../../characters/character-soccer.js';
import { AzamApp } from '../../../../characters/character-azam.js';
import { ALL_LINES, BEATS, FPS, mouthOpenAt } from '../timings.js';
import {
  athleticIdle,
  cameraShot,
  combineActorPresets,
  dampedShake,
  easeOutCubic,
  headNod,
  headShake,
  leanIn,
  microGlance,
  pulseEnvelope,
  shoulderShrug,
  stitchKeys,
  surpriseFlinch,
  talkingUrgent,
} from '../../presets/index.js';

const sec = (frames) => frames / FPS;
// Keep a 0.01f gap at each boundary so stitchKeys sees a real hard cut.
const T = (frames) => (frames - 0.01) / FPS;
const lerp = (a, b, t) => a + (b - a) * t;

const lineById = (id) => {
  const line = ALL_LINES.find((entry) => entry.id === id);
  if (!line) throw new Error(`Episode 11: unknown line ${id}`);
  return line;
};
const win = (id) => {
  const line = lineById(id);
  return { start: sec(line.fromFrame), duration: sec(line.toFrame - line.fromFrame) };
};
const inLine = (id, frame) => {
  const line = lineById(id);
  return frame >= line.fromFrame && frame <= line.toFrame;
};

/*
 * Facing convention (verified in character-azam.js / character-coach.js):
 * the face, front jersey print and whistle are mounted on local +Z; the
 * "AZAM 7" back panel sits on local -Z. With forward = +Z, rotation.y = +θ
 * points the face toward +X, and -θ toward -X.
 *
 * Open V: Coach (left) faces +X/+Z, Azam (right) faces -X/+Z. Both faces read
 * in three-quarter profile from a camera that never leaves the +Z half-space.
 */
// 0.5 rather than the 0.65 example: 1080x1920 at FOV 45 has only ~24deg of
// horizontal FOV, so 0.65 would crop both heads out of the establishing shot.
const COACH_AT = [-0.5, 0, 0];
const AZAM_AT = [0.5, 0, 0];
const RIZAL_AT = [-0.1, 0, -1.5];
const TEAMMATE_ATS = [[-1.55, 0, -2.45], [1.55, 0, -2.45]];
const COACH_FACING = Math.PI * 0.35;   // ~63deg: toward Azam + camera
const AZAM_FACING = -Math.PI * 0.35;   // ~63deg: toward Coach + camera
const MIN_CAMERA_DISTANCE = 1.1;       // world units, head centre to camera

const L1 = win('e11_01');
const L2 = win('e11_02');
const L3 = win('e11_03');
const L4 = win('e11_04');
const L5 = win('e11_05');
const L7 = win('e11_07');
const L8 = win('e11_08');
const L9 = win('e11_09');
const L11 = win('e11_11');
const L12 = win('e11_12');
const L13 = win('e11_13');
const L14 = win('e11_14');
const L15 = win('e11_15');
const L16 = win('e11_16');

const shot = (from, to, positionFrom, positionTo, target, fovFrom = 40, fovTo = fovFrom) => cameraShot({
  from: T(from), to: T(to),
  positionFrom, positionTo,
  targetFrom: target, targetTo: target,
  fovFrom, fovTo,
});

/** Easing.out(Easing.cubic) push: 87.5% of the travel lands in the first half. */
const cubicPush = (from, to, positionFrom, positionTo, target, fovFrom = 42, fovTo = 38) => {
  const k = easeOutCubic(0.5);
  const at = (amount) => positionFrom.map((value, index) => lerp(value, positionTo[index], amount));
  return [
    [T(from), positionFrom, target, fovFrom],
    [T((from + to) / 2), at(k), target, lerp(fovFrom, fovTo, k)],
    [T(to), positionTo, target, fovTo],
  ];
};

/*
 * Every camera position below is >= 1.65 units in front of the actors (z = 0)
 * and never sits on the -Z/back side. No blind OTS, no foreground shoulder or
 * inverted-hull head inside the frustum. Fog/near stay at 0.1 / stageKit.
 */
const LOCKER_CAM = stitchKeys(
  // Shot A — establishing locker-room two-shot, slow dolly-in (00:00-00:01.8).
  // Look targets are in WORLD units: the rigs are scaled to 0.42, so a head
  // centre sits at y ~0.97, not 1.45. All shots aim there.
  shot(0, 54, [0, 1.45, 3.2], [0, 1.45, 2.95], [0, 0.88, 0], 45, 44),
  // Shot C — clean single on Azam (e11_02).
  shot(54, 124, [-0.35, 1.5, 1.75], [-0.35, 1.5, 1.65], [0.5, 0.95, 0], 40, 39),
  // Shot B — clean single on Coach, camera past Azam's sight line (e11_03).
  shot(124, 207, [0.35, 1.52, 1.75], [0.35, 1.52, 1.65], [-0.5, 0.95, 0], 40, 39),
  // Shot C — Azam, defensive "Aim saya?" with a chest tap (e11_04).
  shot(207, 270, [-0.35, 1.5, 1.72], [-0.35, 1.5, 1.65], [0.5, 0.94, 0], 40, 39),
  // Shot D — tactical board insert: centred angle keeps Coach (left) and his
  // pointing arm in front of the board; Azam sits at the right edge, never in
  // the foreground. The old right-side angle put Azam's head in the frustum.
  shot(270, 329, [0.1, 1.45, 2.6], [0.05, 1.45, 2.45], [0.05, 0.95, -1.05], 45, 43),
  // Narration breath — medium two-shot drift (e11_06).
  shot(329, 379, [0.1, 1.45, 2.8], [0.05, 1.45, 2.55], [0, 0.88, 0], 43, 41),
  // Reaction beat — clean push-in on Azam through the 0.5s silence (379-394).
  shot(379, 394, [-0.3, 1.5, 1.9], [-0.3, 1.46, 1.65], [0.5, 0.9, 0], 40, 38),
  // Shot B — Coach, impact beat (e11_07, e11_09).
  shot(394, 441, [0.35, 1.52, 1.9], [0.35, 1.52, 1.72], [-0.5, 0.95, 0], 41, 40),
  shot(441, 505, [-0.35, 1.5, 1.9], [-0.35, 1.5, 1.7], [0.5, 0.95, 0], 41, 40),
  shot(505, 585, [0.35, 1.52, 1.9], [0.35, 1.52, 1.7], [-0.5, 0.95, 0], 41, 40),
  // Narration breath — two-shot (e11_10).
  shot(585, 640, [0.05, 1.45, 2.75], [0.05, 1.45, 2.55], [0, 0.88, 0], 43, 41),
  // Shot C — Azam, vulnerable "Kalau saya gagal?" (e11_11).
  shot(640, 694, [-0.35, 1.5, 1.82], [-0.35, 1.48, 1.68], [0.5, 0.9, 0], 40, 38),
  // Shot E — cubic-ease climax push-in on Coach across e11_12 + e11_13.
  ...cubicPush(694, 818, [0.35, 1.52, 2.6], [0.35, 1.48, 1.85], [-0.5, 0.92, 0], 42, 38),
  // Shot D (second use) — dramatic three-quarter on Azam: face + front #7 print.
  shot(818, 879, [0.1, 1.45, 2.1], [-0.15, 1.38, 1.7], [0.5, 0.9, 0], 43, 39),
  // Shot C — Azam taps his chest, locked in (e11_15).
  shot(879, 950, [-0.35, 1.5, 1.9], [-0.35, 1.48, 1.75], [0.5, 0.94, 0], 41, 39),
  // Closing — low-angle hero medium two-shot; Rizal + teammates in depth (00:31.7-35s).
  shot(950, 1049, [0.4, 0.82, 3.05], [0.4, 0.92, 2.85], [0, 1.0, -0.25], 45, 44),
);

/** Last-resort guard: hide a rig if any head centre ever breaches 1.1 units. */
const guardActorDistance = ({ camera, actors }) => {
  const headCentre = new THREE.Vector3();
  actors.forEach(({ rig }) => {
    if (!rig) return;
    const head = rig.getObjectByName('Head');
    if (!head) return;
    head.getWorldPosition(headCentre);
    headCentre.y += 0.36 * rig.scale.y;
    // Only ever hides — onFrame owns the scripted entrances.
    if (camera.position.distanceTo(headCentre) < MIN_CAMERA_DISTANCE) rig.visible = false;
  });
};

/*
 * Faceless rigs still need readable acting. A tiny mouth + brow pair sits on
 * the +Z face plane; the mouth is scaled by the clip's real RMS envelope and
 * the brows encode emotion per beat. Built once in `setup`, registered in
 * `parts` so the preset baseline bookkeeping can see them.
 */
const buildFace = () => (app) => {
  // createStage passes { scene, env, rig } to setup — parts live on the app.
  const parts = app.characterParts;
  const head = parts?.head;
  if (!head) return;
  const mouth = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0x3b201c }),
  );
  mouth.name = 'Mouth';
  mouth.position.set(0, 0.24, 0.448);
  mouth.scale.set(1.25, 0.14, 0.35);
  head.add(mouth);

  const browMaterial = new THREE.MeshBasicMaterial({ color: 0x1a1410 });
  const brow = (x) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.026, 0.02), browMaterial);
    mesh.position.set(x, 0.47, 0.44);
    head.add(mesh);
    return mesh;
  };
  const browL = brow(-0.15);
  const browR = brow(0.15);
  parts.mouth = mouth;
  parts.browL = browL;
  parts.browR = browR;
  mouth.userData.e11RestY = mouth.scale.y;
  browL.userData.e11RestY = browL.position.y;
  head.userData.e11RestZ = head.rotation.z;
  head.userData.e11RestY = head.rotation.y;
  if (parts.leftArm) handRest(parts.leftArm);
  if (parts.rightArm) handRest(parts.rightArm);
};

const emotionFor = (speaker, frame) => {
  if (speaker === 'azam') {
    if (inLine('e11_11', frame)) return { raise: 0.018, furrow: -0.06, roll: -0.05 }; // anxious
    if (inLine('e11_14', frame) || inLine('e11_15', frame)) return { raise: -0.02, furrow: 0.16, roll: 0.02 }; // fierce
    if (inLine('e11_04', frame)) return { raise: 0.022, furrow: -0.1, roll: 0.03 }; // defensive
    return { raise: 0, furrow: 0, roll: 0 }; // relaxed / joking
  }
  if (speaker === 'coach') {
    if (frame >= BEATS.rizalEntry) return { raise: -0.004, furrow: 0.06, roll: 0 }; // softens
    return { raise: -0.012, furrow: 0.13, roll: 0 }; // stern, unblinking
  }
  return { raise: 0, furrow: 0, roll: 0 };
};

const faceActing = (speaker) => ({ frame, parts }) => {
  const { mouth, browL, browR, head } = parts || {};
  if (!mouth || !browL || !browR) return;
  const rest = mouth.userData.e11RestY;
  mouth.scale.y = rest * (1 + mouthOpenAt(frame) * 5.5);
  const { raise, furrow, roll } = emotionFor(speaker, frame);
  browL.position.y = browL.userData.e11RestY + raise;
  browR.position.y = browR.userData.e11RestY + raise;
  browL.rotation.z = furrow;
  browR.rotation.z = -furrow;
  if (head) head.rotation.z = (head.userData.e11RestZ ?? 0) + roll;
};

const handRest = (part) => {
  if (!part) return { x: 0, z: 0 };
  if (!part.userData.e11Rest) {
    part.userData.e11Rest = { x: part.rotation.x, y: part.rotation.y, z: part.rotation.z };
  }
  return part.userData.e11Rest;
};

const chestTap = ({ start, duration }) => ({ frame, parts }) => {
  const arm = parts?.rightArm;
  if (!arm) return;
  const rest = handRest(arm);
  const elapsed = sec(frame) - start;
  const env = pulseEnvelope(elapsed, { attack: 0.14, hold: Math.max(0, duration - 0.4), release: 0.22 });
  if (env <= 0) return;
  const tap = Math.sin(Math.max(0, elapsed) * Math.PI * 2 * 4.2) * 0.22;
  arm.rotation.x = rest.x + (-0.78 + tap) * env;
  arm.rotation.z = rest.z - 0.16 * env;
};

const pointAtBoard = ({ start, duration }) => ({ frame, parts }) => {
  const arm = parts?.rightArm;
  const head = parts?.head;
  if (!arm) return;
  const rest = handRest(arm);
  const elapsed = sec(frame) - start;
  const env = pulseEnvelope(elapsed, { attack: 0.18, hold: Math.max(0, duration - 0.45), release: 0.24 });
  if (env <= 0) return;
  // Raise the right arm outward: local +X after the 63deg yaw lands toward
  // world +X / -Z — the highlighted right flank on the board behind them.
  arm.rotation.x = rest.x + 0.35 * env;
  arm.rotation.z = rest.z + 1.0 * env;
  if (head) {
    head.rotation.y = (head.userData.e11RestY ?? head.rotation.y) + 0.2 * env;
  }
};

/** Portable tactics board + drinks crate, staged inside the narrow 9:16 frustum. */
const dressSet = (scene, { env }) => {
  const board = new THREE.Group();
  board.name = 'E11TacticsBoard';
  board.position.set(0.05, 0.95, -1.35);
  board.rotation.y = -0.08;
  scene.add(board);
  const frameMat = env.createStdMaterial(0x243b2c, { roughness: 0.6 });
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.56, 0.06), frameMat);
  board.add(frame);
  const texture = env.makeCanvasTexture(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#2f8b45';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.beginPath();
    ctx.moveTo(w / 2, 12);
    ctx.lineTo(w / 2, h - 12);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 48, 0, Math.PI * 2);
    ctx.stroke();
    // Right flank highlighted — the "bahagian kanan" Coach points at.
    ctx.fillStyle = '#f2c33c';
    ctx.fillRect(w * 0.78, h * 0.28, 16, h * 0.44);
    ctx.fillStyle = '#c0272d';
    ctx.beginPath();
    ctx.arc(w * 0.78, h * 0.5, 14, 0, Math.PI * 2);
    ctx.fill();
  });
  const panel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.78, 0.48),
    env.createStdMaterial(0xffffff, { roughness: 0.35, map: texture }),
  );
  panel.position.z = 0.035;
  board.add(panel);

  const bottles = new THREE.Group();
  bottles.name = 'E11WaterBottles';
  bottles.position.set(-1.05, 0, -1.25);
  scene.add(bottles);
  const crateMat = env.createStdMaterial(0x1f3a5f, { roughness: 0.8 });
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.2, 0.34), crateMat);
  crate.position.y = 0.1;
  bottles.add(crate);
  const water = env.createStdMaterial(0xcfe4ea, { roughness: 0.18, transparent: true, opacity: 0.75 });
  const cap = env.createStdMaterial(0xde1326, { roughness: 0.6 });
  [-0.17, 0, 0.17].forEach((x) => {
    const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.26, 12), water);
    bottle.position.set(x, 0.33, 0);
    bottles.add(bottle);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.03, 10), cap);
    lid.position.set(x, 0.47, 0);
    bottles.add(lid);
  });
  return { board, bottles };
};

export const createLockerRoomScene = (renderer, size) => createStage(renderer, {
  ...size,
  environment: LockerRoomApp,
  grade: (scene) => {
    // Cool overhead key + warm rim so the navy hoodie separates from the lockers.
    // The old blanket 0.78 multiplier flattened every light into a dim wash.
    scene.traverse((child) => {
      if (!child.isLight) return;
      if (child.isAmbientLight) child.intensity = 0.62;
      else if (child.isHemisphereLight) child.intensity = 0.38;
      else if (child.isPointLight) child.intensity = 14;
      else if (child.isDirectionalLight) child.intensity = child.position.x > 0 ? 1.32 : 0.42;
    });
    const rim = new THREE.DirectionalLight(0xffb877, 0.62);
    rim.position.set(-2.6, 2.2, -1.8);
    rim.name = 'E11WarmRim';
    scene.add(rim);
  },
  actors: [
    {
      name: 'coach',
      Class: SoccerCoachOutfitApp,
      outfit: 'navyCoach',
      hair: 'buzz',
      scale: 0.42,
      position: COACH_AT,
      rotationY: COACH_FACING,
      setup: buildFace(),
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 0.7, breathHz: 0.45, swayAmp: 0.03, headScan: 0.09 }),
        talkingUrgent({ side: 'right', start: L1.start, duration: L1.duration, leanTorso: 0.09 }),
        leanIn({ start: L1.start, duration: L1.duration, amount: 0.09, stepForward: 0.1, release: 0.3 }),
        headShake({ start: L3.start, duration: 0.8, angle: 0.15, frequency: 2.5 }),
        talkingUrgent({ side: 'left', start: L5.start, duration: L5.duration, leanTorso: 0.05 }),
        talkingUrgent({ side: 'right', start: L7.start, duration: L7.duration, leanTorso: 0.08 }),
        talkingUrgent({ side: 'right', start: L9.start, duration: L9.duration, leanTorso: 0.06 }),
        talkingUrgent({ side: 'right', start: L12.start, duration: L13.start + L13.duration - L12.start, leanTorso: 0.07 }),
        headNod({ start: sec(BEATS.rizalEntry) + 1.0, duration: 0.45, repeats: 1, angle: 0.16 }),
        microGlance({ seed: 11, every: 3.2, angle: 0.14 }),
        pointAtBoard({ start: L5.start, duration: L5.duration }),
        faceActing('coach'),
      ),
    },
    {
      name: 'azam',
      Class: AzamApp,
      scale: 0.42,
      position: AZAM_AT,
      rotationY: AZAM_FACING,
      setup: buildFace(),
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 2.1, breathHz: 0.47, swayAmp: 0.03, headScan: 0.1 }),
        shoulderShrug({ start: L2.start, duration: L2.duration, lift: 0.09, headTilt: 0.1 }),
        talkingUrgent({ side: 'left', start: L4.start, duration: L4.duration, leanTorso: 0.05 }),
        chestTap({ start: L4.start, duration: L4.duration }),
        surpriseFlinch({ start: sec(BEATS.reactionBeatOne), duration: 0.5, recoil: 0.07, armSpread: 0.09, stepBack: 0 }),
        talkingUrgent({ side: 'right', start: L8.start, duration: L8.duration, leanTorso: 0.05 }),
        talkingUrgent({ side: 'left', start: L11.start, duration: L11.duration, leanTorso: -0.02 }),
        leanIn({ start: L14.start, duration: L14.duration + L15.duration, amount: 0.1, stepForward: 0.1, release: 0.3 }),
        headNod({ start: L14.start, duration: 0.7, repeats: 2, angle: 0.14 }),
        talkingUrgent({ side: 'right', start: L15.start, duration: L15.duration, leanTorso: 0.06 }),
        chestTap({ start: L15.start, duration: L15.duration }),
        microGlance({ seed: 7, every: 2.9, angle: 0.16 }),
        faceActing('azam'),
      ),
    },
    {
      name: 'rizal',
      Class: SoccerOutfitApp,
      outfit: 'soccerRedWhite',
      scale: 0.42,
      position: RIZAL_AT,
      rotationY: 0.1,
      setup: buildFace(),
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 3.4, breathHz: 0.42, headScan: 0.07 }),
        talkingUrgent({ side: 'right', start: L16.start, duration: L16.duration, leanTorso: 0.05 }),
        headNod({ start: L16.start + 0.8, duration: 0.7, repeats: 1, angle: 0.12 }),
        faceActing('rizal'),
      ),
    },
    ...TEAMMATE_ATS.map((position, index) => ({
      name: `teammate${index + 1}`,
      Class: SoccerOutfitApp,
      outfit: 'soccerRedWhite',
      scale: 0.38,
      position,
      rotationY: index === 0 ? 0.25 : -0.25,
      animate: athleticIdle({ phaseOffset: 5.1 + index * 1.7, breathHz: 0.38, headScan: 0.05 }),
    })),
  ],
  extra: dressSet,
  // Rizal and the teammates stay off-stage until the final reveal.
  onFrame: ({ frame, actors }) => {
    actors.forEach((actor) => {
      if (actor.name === 'rizal' || actor.name.startsWith('teammate')) {
        actor.rig.visible = frame >= BEATS.rizalEntry;
      }
    });
  },
  camera: { keys: LOCKER_CAM },
  postCamera: ({ camera, frame, actors }) => {
    guardActorDistance({ camera, actors });
    dampedShake({ startFrame: BEATS.midpointDrop, durationFrames: 14, intensity: 0.028 })({ camera, frame });
  },
});
