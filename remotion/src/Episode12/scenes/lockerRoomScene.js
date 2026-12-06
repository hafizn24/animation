import * as THREE from 'three';
import { createStage } from '../../scene/stageKit.js';
import { LockerRoomApp } from '../../../../environments/locker-room.js';
import { createArmbandProp } from '../../../../environments/armband.js';
import { SoccerCoachOutfitApp } from '../../../../characters/character-coach.js';
import { SoccerOutfitApp } from '../../../../characters/character-soccer.js';
import { AzamApp } from '../../../../characters/character-azam.js';
import { ALL_LINES } from '../timings.js';
import {
  athleticIdle,
  cameraShot,
  combineActorPresets,
  handGesture,
  headNod,
  headShake,
  idleFidget,
  leanIn,
  microGlance,
  shoulderShrug,
  stitchKeys,
  talkingUrgent,
  weightShift,
} from '../../presets/index.js';

const FPS = 30;
const START = 72; // Part 1 begins at global frame 72; all frames below are local.
const sec = (frames) => frames / FPS;
const T = (frames) => (frames - 0.01) / FPS;
const lerp = (a, b, t) => a + (b - a) * t;

const win = (id) => {
  const line = ALL_LINES.find((entry) => entry.id === id);
  if (!line) throw new Error(`Episode 12: unknown line ${id}`);
  return {
    start: sec(line.fromFrame - START),
    duration: sec(line.toFrame - line.fromFrame + 10), // line + 10-frame (333ms) tail
  };
};

const L1 = win('e12_01'); // Coach — raises the yellow band
const L2 = win('e12_02'); // Rizal — nominates Azam
const L3 = win('e12_03'); // Azam — waves it off
const L4 = win('e12_04'); // Coach — band stays here, prove it on the pitch

/*
 * Series convention: local +Z is forward (face + jersey print). Camera stays
 * on the +Z side so every speaker's FRONT / three-quarter face is framed.
 * Coach faces +X/+Z, Azam faces -X/+Z, Rizal faces +Z.
 */
const COACH_AT = [-0.65, 0, 0];
const AZAM_AT = [0.65, 0, 0];
const RIZAL_AT = [1.6, 0, 0.15];
const TEAMMATE_ATS = [[-1.9, -0.34, -2.15], [2.4, -0.34, -2.15]];
const COACH_FACING = Math.PI * 0.35;
const AZAM_FACING = -Math.PI * 0.35;
const MIN_CAMERA_DISTANCE = 1.1;

const shot = (from, to, positionFrom, positionTo, target, fovFrom = 40, fovTo = fovFrom) => cameraShot({
  from: T(from), to: T(to),
  positionFrom, positionTo,
  targetFrom: target, targetTo: target,
  fovFrom, fovTo,
});

const cubicPush = (from, to, positionFrom, positionTo, target, fovFrom = 42, fovTo = 38) => {
  const k = 0.875;
  const at = (amount) => positionFrom.map((value, index) => lerp(value, positionTo[index], amount));
  return [
    [T(from), positionFrom, target, fovFrom],
    [T((from + to) / 2), at(k), target, lerp(fovFrom, fovTo, k)],
    [T(to), positionTo, target, fovTo],
  ];
};

/**
 * Camera is bound to the four Act 1 line windows from audio-script.json, each
 * with its 10-frame tail, so no cut lands between syllables. Every angle stays
 * camera-side of the speaker (never a back-of-hoodie shot).
 */
const L1_END = L1.start + L1.duration; // seconds
const L2_END = L2.start + L2.duration;
const L3_END = L3.start + L3.duration;
const L4_END = L4.start + L4.duration;
const beat = 0.23;

/**
 * Camera is bound to the four measured line windows (each with its 10-frame
 * tail), so no cut lands between syllables and every angle stays camera-side.
 */
const LOCKER_CAM = stitchKeys(
  // L1 Coach — medium 3/4, holds the yellow band up.
  shot(0, L1_END * FPS, [0, 1.6, 5.3], [0, 1.58, 5.05], [0, 1.3, 0], 45, 43),
  // active beat: band insert, no dead air.
  shot(L1_END * FPS, (L2.start + beat) * FPS, [0.35, 1.5, 3.4], [0.32, 1.49, 3.25], [-0.62, 1.25, 0], 38, 36),
  // L2 Rizal — MEDIUM TWO-SHOT with Azam #7 (Rizal gestures to him).
  shot((L2.start + beat) * FPS, L2_END * FPS - 4, [1.6, 1.7, 4.8], [1.5, 1.66, 4.5], [0.95, 1.4, 0], 46, 44),
  // Coach's eyes sharpen between lines.
  shot(L2_END * FPS - 4, (L3.start + beat) * FPS, [0.3, 1.72, 4.0], [0.28, 1.7, 3.9], [-0.65, 1.45, 0], 40, 38),
  // L3 Azam — CLOSE-UP, shaking his head / waving it off.
  shot((L3.start + beat) * FPS, L3_END * FPS - 4, [-0.1, 1.7, 3.9], [-0.2, 1.65, 3.6], [0.65, 1.45, 0], 40, 36),
  // Coach weighs it up — still facing camera.
  shot(L3_END * FPS - 4, (L4.start + beat) * FPS, [0.3, 1.7, 4.0], [0.29, 1.68, 3.9], [-0.65, 1.45, 0], 40, 38),
  // L4 Coach — tight front/3-quarter, lowers the yellow band.
  cubicPush((L4.start + beat) * FPS, L4_END * FPS + 8, [0.35, 1.75, 4.35], [0.35, 1.66, 3.7], [-0.65, 1.45, 0], 40, 34),
);

const guardActorDistance = ({ camera, actors }) => {
  const headCentre = new THREE.Vector3();
  actors.forEach(({ rig }) => {
    const head = rig?.getObjectByName('Head');
    if (!head) return;
    head.getWorldPosition(headCentre);
    headCentre.y += 0.37 * rig.scale.y;
    if (camera.position.distanceTo(headCentre) < MIN_CAMERA_DISTANCE) rig.visible = false;
  });
};

/** Tactics board + drinks crate, same pattern as Episodes 9-11. */
const dressSet = (scene, { env }) => {
  const board = new THREE.Group();
  board.name = 'E12TacticsBoard';
  board.position.set(0.05, 1.45, -1.7);
  board.rotation.y = -0.08;
  scene.add(board);
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.56, 0.06),
    env.createStdMaterial(0x243b2c, { roughness: 0.6 }),
  );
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
    ctx.fillStyle = '#f2c33c';
    ctx.fillRect(w * 0.78, h * 0.28, 16, h * 0.44);
  });
  const panel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.78, 0.48),
    env.createStdMaterial(0xffffff, { roughness: 0.3, map: texture }),
  );
  panel.position.z = 0.035;
  board.add(panel);

  const bottles = new THREE.Group();
  bottles.name = 'E12WaterBottles';
  bottles.position.set(-1.05, 0, -1.3);
  scene.add(bottles);
  const crate = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.2, 0.34),
    env.createStdMaterial(0x1f3a5f, { roughness: 0.8 }),
  );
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
    scene.traverse((child) => {
      if (child.isLight) child.intensity = (child.intensity ?? 1) * 0.78;
    });
  },
  actors: [
    {
      name: 'coach',
      Class: SoccerCoachOutfitApp,
      outfit: 'navyCoach',
      scale: 0.7,
      position: COACH_AT,
      rotationY: COACH_FACING,
      setup: (app, { env }) => {
        // The single canonical armband lives in Coach's left hand. No player
        // ever wears it — Buluh's captaincy stays vacant.
        const hand = app.characterParts?.leftHand;
        if (hand) {
          const armband = createArmbandProp(env);
          armband.group.position.set(0.02, -0.08, 0.06);
          armband.group.rotation.z = 0.35;
          hand.add(armband.group);
        }
      },
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 0.7, breathHz: 0.45, lean: 0 }),
        weightShift({ period: 3.2, amount: 0.05, sway: 0.03, phase: 0.7 }),
        // L1 — holds the yellow band UP for the question.
        talkingUrgent({ side: 'right', start: L1.start, duration: L1.duration, leanTorso: 0.09 }),
        handGesture({ side: 'left', start: L1.start, duration: L1.duration, lift: 0.95, swing: 0.12 }),
        // Reacts to Rizal putting Azam forward.
        headShake({ start: L2.start + 0.3, duration: 0.9, angle: 0.15, frequency: 2.5 }),
        // L4 — eyes sharp, band lowered.
        talkingUrgent({ side: 'right', start: L4.start, duration: L4.duration, leanTorso: 0.07 }),
        handGesture({ side: 'left', start: L4.start, duration: L4.duration, lift: 0.18, swing: 0.06 }),
        headNod({ start: sec(242), duration: 0.23, repeats: 1, angle: 0.16 }),
        microGlance({ seed: 11, every: 3.2, angle: 0.14 }),
      ),
    },
    {
      name: 'azam',
      Class: AzamApp,
      outfit: 'matchJersey',
      scale: 0.7,
      position: AZAM_AT,
      rotationY: AZAM_FACING,
      setup: (app) => {
        if (app.characterParts?.frontPanel) app.characterParts.frontPanel.visible = false;
        app.setArmbandVisible?.(false);
        if (app.hairGroup) app.hairGroup.position.y += 0.006;
      },
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 2.1, breathHz: 0.47, lean: 0 }),
        weightShift({ period: 3.8, amount: 0.045, sway: 0.035, phase: 2.1 }),
        // L3 — "tak payah lah weh": head shake + casual wave-off + shrug.
        talkingUrgent({ side: 'right', start: L3.start, duration: L3.duration, leanTorso: -0.03 }),
        headShake({ start: L3.start, duration: L3.duration, angle: 0.24, frequency: 2.8 }),
        handGesture({ side: 'right', start: L3.start + 0.3, duration: L3.duration - 0.5, lift: 0.62, swing: 0.3 }),
        shoulderShrug({ start: L3.start + 0.6, duration: 0.9, lift: 0.11, headTilt: 0.12 }),
        headNod({ start: L4.start + 0.4, duration: 0.7, repeats: 1, angle: 0.14 }),
        microGlance({ seed: 7, every: 2.9, angle: 0.16 }),
      ),
    },
    {
      name: 'rizal',
      Class: SoccerOutfitApp,
      outfit: 'soccerRedWhite',
      scale: 0.7,
      position: RIZAL_AT,
      rotationY: 0.12,
      setup: (app) => {
        app.setPlayerPrint('RIZAL', 10);
        if (app.characterParts?.frontPanel) app.characterParts.frontPanel.visible = false;
        app.setArmbandVisible(false);
      },
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 3.4, breathHz: 0.42, lean: 0 }),
        weightShift({ period: 4.1, amount: 0.05, sway: 0.03, phase: 3.4 }),
        // L2 — nominates Azam: points across the two-shot.
        talkingUrgent({ side: 'right', start: L2.start, duration: L2.duration, leanTorso: 0.05 }),
        handGesture({ side: 'left', start: L2.start + 0.3, duration: L2.duration - 0.5, lift: 0.7, swing: 0.25 }),
        leanIn({ start: L2.start, duration: L2.duration, amount: 0.12, release: 0.3 }),
        headNod({ start: L2.start + 0.8, duration: 0.7, repeats: 1, angle: 0.12 }),
      ),
    },
    ...TEAMMATE_ATS.map((position, index) => ({
      name: `teammate${index + 1}`,
      Class: SoccerOutfitApp,
      outfit: 'soccerRedWhite',
      scale: 0.7,
      position,
      rotationY: index === 0 ? 0.25 : -0.25,
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 5.1 + index * 1.7, breathHz: 0.38, lean: 0 }),
        weightShift({ period: 5 + index, amount: 0.04, sway: 0.025, phase: 5.1 + index * 1.7 }),
        idleFidget({ seed: 3 + index, every: 4.2 + index, amount: 0.04 }),
      ),
    })),
  ],
  extra: dressSet,
  // Re-assert canonical yaw every frame so a preset can never rotate the
  // hoodie's back into a speaker's close-up.
  onFrame: ({ actors }) => {
    const home = {
      coach: COACH_FACING,
      azam: AZAM_FACING,
      rizal: 0.12,
      teammate1: 0.25,
      teammate2: -0.25,
    };
    actors.forEach((actor) => {
      const yaw = home[actor.name];
      if (yaw !== undefined) actor.rig.rotation.y = yaw;
    });
  },
  camera: { fov: 40, keys: LOCKER_CAM },
  postCamera: ({ camera, actors }) => guardActorDistance({ camera, actors }),
});
