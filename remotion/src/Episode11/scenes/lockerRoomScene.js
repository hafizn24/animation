import * as THREE from 'three';
import { createStage } from '../../scene/stageKit.js';
import { LockerRoomApp } from '../../../../environments/locker-room.js';
import { SoccerCoachOutfitApp } from '../../../../characters/character-coach.js';
import { SoccerOutfitApp } from '../../../../characters/character-soccer.js';
import { AzamApp } from '../../../../characters/character-azam.js';
import { ALL_LINES, BEATS } from '../timings.js';
import {
  athleticIdle,
  cameraShot,
  combineActorPresets,
  dejectedHeadHang,
  handGesture,
  headNod,
  headShake,
  leanIn,
  microGlance,
  shoulderShrug,
  stitchKeys,
  surpriseFlinch,
  talkingUrgent,
} from '../../presets/index.js';

const FPS = 30;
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

/*
 * Canonical rig convention (character-azam.js / character-coach.js): the face
 * and front jersey print live on local +Z; the "AZAM 7" back plaque on -Z.
 * Coach (left) and Azam (right) face each other in an open V at +-0.65,
 * rotation.y +-Math.PI * 0.35, so both faces read in three-quarter profile.
 * Scale stays at the series-standard 0.7; framing is achieved with camera
 * distance (3.7-5.3m), exactly like Episodes 9 and 10.
 */
const COACH_AT = [-0.65, 0, 0];
const AZAM_AT = [0.65, 0, 0];
// Clear of the portable tactics board (0.05, -1.7), benches and lockers.
const RIZAL_AT = [1.6, 0, 0.15];
const TEAMMATE_ATS = [[-1.9, 0, -2.15], [2.4, 0, -2.15]]; // clear of the bench at z=-3.55
const COACH_FACING = Math.PI * 0.35;
const AZAM_FACING = -Math.PI * 0.35;
const MIN_CAMERA_DISTANCE = 1.1;

const L1 = win('e11_01');
const L2 = win('e11_02');
const L3 = win('e11_03');
const L4 = win('e11_04');
const L5 = win('e11_05');
const L6 = win('e11_06');
const L7 = win('e11_07');
const L8 = win('e11_08');
const L9 = win('e11_09');
const L10 = win('e11_10');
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

/** Easing.out(Easing.cubic) push-in. NOTE: pass as ONE argument to stitchKeys
 *  (not spread) — stitchKeys expects an array of keys per shot. */
const cubicPush = (from, to, positionFrom, positionTo, target, fovFrom = 42, fovTo = 38) => {
  const k = 0.875; // easeOutCubic(0.5)
  const at = (amount) => positionFrom.map((value, index) => lerp(value, positionTo[index], amount));
  return [
    [T(from), positionFrom, target, fovFrom],
    [T((from + to) / 2), at(k), target, lerp(fovFrom, fovTo, k)],
    [T(to), positionTo, target, fovTo],
  ];
};

/*
 * Every camera sits on the +Z side, >= 3.5 units from a head, FOV 38-45.
 * No blind OTS, no foreground shoulder/head inside the frustum. Each shot has
 * a small dolly or lateral drift — nothing is locked off.
 */
const LOCKER_CAM = stitchKeys(
  // Shot A — establishing locker-room two-shot, slow dolly-in (00:00-00:01.8).
  shot(0, 54, [0, 1.6, 5.3], [0, 1.6, 5.05], [0, 1.25, 0], 45, 44),
  // Shot C — clean single on Azam (e11_02).
  shot(54, 124, [-0.35, 1.75, 4.05], [-0.35, 1.75, 3.85], [0.65, 1.45, 0], 40, 39),
  // Shot B — clean single on Coach, camera past Azam's sight line (e11_03).
  shot(124, 207, [0.35, 1.75, 4.05], [0.35, 1.75, 3.85], [-0.65, 1.45, 0], 40, 39),
  // Shot C — Azam, defensive "Aim saya?" (e11_04).
  shot(207, 270, [-0.35, 1.75, 4.0], [-0.35, 1.75, 3.8], [0.65, 1.44, 0], 40, 39),
  // Shot D — tactical board insert; Coach + board, no foreground head.
  shot(270, 329, [0.15, 1.7, 4.7], [0.1, 1.7, 4.45], [0.05, 1.4, -1.7], 44, 42),
  // Narration "Satu silap..." + the 0.5s silent beat — continuous slow push on
  // Azam looking down tense (internal-pressure voiceover, not a physical guest).
  shot(329, 394, [0.1, 1.75, 4.5], [-0.1, 1.7, 3.8], [0.65, 1.45, 0], 40, 36),
  // Shot B — Coach, impact beat (e11_07, e11_09).
  shot(394, 441, [0.35, 1.75, 4.1], [0.35, 1.75, 3.85], [-0.65, 1.45, 0], 41, 40),
  shot(441, 505, [-0.35, 1.75, 4.1], [-0.35, 1.75, 3.85], [0.65, 1.45, 0], 41, 40),
  shot(505, 585, [0.35, 1.75, 4.1], [0.35, 1.75, 3.85], [-0.65, 1.45, 0], 41, 40),
  // Narration "Kali ni..." + "Kalau saya gagal?" — one slow Azam push-in.
  shot(585, 694, [0.05, 1.75, 4.5], [-0.15, 1.68, 3.75], [0.65, 1.45, 0], 41, 37),
  // Shot E1 — "Kita kalah lagi. Tiga mata lagi hilang." Coach push-in (00:23-00:25).
  cubicPush(694, 761, [0.35, 1.78, 4.6], [0.35, 1.68, 3.85], [-0.65, 1.45, 0], 42, 38),
  // Shot E2 — "Dan stadium ni makin dekat kena tarik." tense Azam reaction.
  // Panned +0.18 on camera AND lookAt: Coach is off-screen here and his sleeve
  // used to poke into the far-left border. The whole framing shifts right.
  shot(761, 818, [-0.22, 1.72, 4.2], [-0.17, 1.65, 3.9], [0.83, 1.45, 0], 39, 37),
  // Shot D (second use) — dramatic three-quarter on Azam's determined face.
  shot(818, 879, [0.1, 1.7, 4.3], [-0.15, 1.62, 3.85], [0.65, 1.45, 0], 43, 39),
  // Shot C — Azam taps his chest, locked in (e11_15).
  shot(879, 950, [-0.35, 1.75, 4.1], [-0.35, 1.7, 3.85], [0.65, 1.45, 0], 41, 39),
  // Closing — dedicated Rizal shot: he turns toward Azam with a supportive
  // gesture, standing in open floor space clear of the tactical board.
  shot(950, 1049, [2.6, 1.7, 4.4], [2.45, 1.62, 4.05], [1.6, 1.45, 0.15], 41, 38),
);

/** Last-resort guard: hide a rig if a head centre ever breaches 1.1 units. */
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

/** Portable tactics board + drinks crate (same extra-callback pattern as Ep9). */
const dressSet = (scene, { env }) => {
  const board = new THREE.Group();
  board.name = 'E11TacticsBoard';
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
  bottles.name = 'E11WaterBottles';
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
  // Same dim indoor contrast as Episodes 9/10 — no bespoke relighting.
  grade: (scene) => {
    scene.traverse((child) => {
      if (child.isLight) child.intensity = (child.intensity ?? 1) * 0.72;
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
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 0.7, breathHz: 0.45, lean: 0 }),
        talkingUrgent({ side: 'right', start: L1.start, duration: L1.duration, leanTorso: 0.09 }),
        leanIn({ start: L1.start, duration: L1.duration, amount: 0.1, release: 0.3 }),
        headShake({ start: L3.start, duration: 0.8, angle: 0.15, frequency: 2.5 }),
        handGesture({ side: 'right', start: L5.start, duration: L5.duration, lift: 0.62, swing: 0.24 }),
        talkingUrgent({ side: 'right', start: L7.start, duration: L7.duration, leanTorso: 0.08 }),
        talkingUrgent({ side: 'right', start: L9.start, duration: L9.duration, leanTorso: 0.06 }),
        talkingUrgent({ side: 'right', start: L12.start, duration: L13.start + L13.duration - L12.start, leanTorso: 0.07 }),
        // Softening nod while Rizal delivers the final line.
        headNod({ start: sec(BEATS.rizalEntry) + 1.0, duration: 0.45, repeats: 1, angle: 0.16 }),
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
        // Canonical #7 usage: back plaque only, clean striped front.
        if (app.characterParts?.frontPanel) app.characterParts.frontPanel.visible = false;
        app.setArmbandVisible?.(false);
        // Swept cap sits ~0.003 below the head sphere; lift it a hair so no
        // skin-tone bald patch pokes through at any angle.
        if (app.hairGroup) app.hairGroup.position.y += 0.006;
      },
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 2.1, breathHz: 0.47, lean: 0 }),
        shoulderShrug({ start: L2.start, duration: L2.duration, lift: 0.09, headTilt: 0.1 }),
        talkingUrgent({ side: 'left', start: L4.start, duration: L4.duration, leanTorso: 0.05 }),
        handGesture({ side: 'right', start: L4.start, duration: L4.duration, lift: 0.34, swing: 0.08 }),
        // Internal-pressure narration beats: head drops, camera pushes in.
        dejectedHeadHang({ start: L6.start, drop: 0.2, duration: 0.5, hold: 1.0, recover: 0.4 }),
        dejectedHeadHang({ start: L10.start, drop: 0.18, duration: 0.5, hold: 1.0, recover: 0.4 }),
        surpriseFlinch({ start: sec(BEATS.reactionBeatOne), duration: 0.5, recoil: 0.07, armSpread: 0.09, stepBack: 0 }),
        talkingUrgent({ side: 'right', start: L8.start, duration: L8.duration, leanTorso: 0.05 }),
        talkingUrgent({ side: 'left', start: L11.start, duration: L11.duration, leanTorso: -0.02 }),
        leanIn({ start: L14.start, duration: L14.duration + L15.duration, amount: 0.1, release: 0.3 }),
        headNod({ start: L14.start, duration: 0.7, repeats: 2, angle: 0.14 }),
        talkingUrgent({ side: 'right', start: L15.start, duration: L15.duration, leanTorso: 0.06 }),
        handGesture({ side: 'right', start: L15.start, duration: L15.duration, lift: 0.4, swing: 0.1 }),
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
        // Back plaque only — clean striped front, matching Azam's kit fix.
        app.setPlayerPrint('RIZAL', 10);
        if (app.characterParts?.frontPanel) app.characterParts.frontPanel.visible = false;
        app.setArmbandVisible(false);
      },
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 3.4, breathHz: 0.42, lean: 0 }),
        talkingUrgent({ side: 'right', start: L16.start, duration: L16.duration, leanTorso: 0.05 }),
        handGesture({ side: 'left', start: L16.start + 0.3, duration: L16.duration - 0.5, lift: 0.45, swing: 0.16 }),
        headNod({ start: L16.start + 0.8, duration: 0.7, repeats: 1, angle: 0.12 }),
      ),
    },
    ...TEAMMATE_ATS.map((position, index) => ({
      name: `teammate${index + 1}`,
      Class: SoccerOutfitApp,
      outfit: 'soccerRedWhite',
      scale: 0.7,
      position,
      rotationY: index === 0 ? 0.25 : -0.25,
      animate: athleticIdle({ phaseOffset: 5.1 + index * 1.7, breathHz: 0.38, lean: 0 }),
    })),
  ],
  extra: dressSet,
  // Re-assert canonical yaw every frame (Episodes 9/10 pattern) so no preset
  // or app.update() can drift Coach's hoodie around between solo shots.
  onFrame: ({ frame, actors, extra }) => {
    const home = {
      coach: [COACH_AT[0], COACH_AT[2], COACH_FACING],
      azam: [AZAM_AT[0], AZAM_AT[2], AZAM_FACING],
      rizal: [RIZAL_AT[0], RIZAL_AT[2], 0.12],
      teammate1: [TEAMMATE_ATS[0][0], TEAMMATE_ATS[0][2], 0.25],
      teammate2: [TEAMMATE_ATS[1][0], TEAMMATE_ATS[1][2], -0.25],
    };
    actors.forEach((actor) => {
      if (actor.name === 'rizal' || actor.name.startsWith('teammate')) {
        actor.rig.visible = frame >= BEATS.rizalEntry;
      }
      const placement = home[actor.name];
      if (!placement) return;
      actor.rig.position.x = placement[0];
      actor.rig.rotation.y = placement[2];
    });
    // Keep the drinks crate out of the closing Rizal shot's foreground.
    if (extra?.bottles) extra.bottles.visible = frame < BEATS.rizalEntry;
  },
  camera: { fov: 40, keys: LOCKER_CAM },
  postCamera: ({ camera, actors }) => guardActorDistance({ camera, actors }),
});
