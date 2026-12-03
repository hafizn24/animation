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
  dampedShake,
  headNod,
  headShake,
  leanIn,
  shoulderShrug,
  stitchKeys,
  surpriseFlinch,
  talkingUrgent,
} from '../../presets/index.js';

const FPS = 30;
const sec = (frames) => frames / FPS;
const T = (frames) => (frames - 0.01) / FPS;

const win = (id) => {
  const line = ALL_LINES.find((entry) => entry.id === id);
  if (!line) throw new Error(`Episode 11: unknown line ${id}`);
  return { start: sec(line.fromFrame), duration: sec(line.toFrame - line.fromFrame) };
};

// Coach and Azam face each other along the X axis at z = -1.2.
// Camera stays strictly on the -z side (180-degree rule).
const COACH_AT = [5.6, 0, -1.2];
const AZAM_AT = [3.8, 0, -1.2];
const RIZAL_AT = [4.7, 0, -2.55];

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

// 5 repeatable camera setups, minimum ~2.2s+ holds except intentional reaction/hook beats.
const LOCKER_CAM = stitchKeys(
  // Setup 1: Tight Two-Shot Push-In (0-54f)
  cameraShot({
    from: T(0), to: T(54),
    positionFrom: [4.7, 1.45, -3.9], positionTo: [4.7, 1.45, -3.45],
    targetFrom: [4.7, 1.32, -1.2], targetTo: [4.7, 1.32, -1.2],
    fovFrom: 46, fovTo: 42,
  }),
  // Setup 2: OTS/Medium Azam (54-124f)
  cameraShot({
    from: T(54), to: T(124),
    positionFrom: [5.15, 1.42, -2.65], positionTo: [5.05, 1.42, -2.55],
    targetFrom: [3.8, 1.32, -1.2], targetTo: [3.8, 1.32, -1.2],
    fovFrom: 38, fovTo: 36,
  }),
  // Setup 3: OTS/Medium Coach (124-207f)
  cameraShot({
    from: T(124), to: T(207),
    positionFrom: [4.25, 1.42, -2.65], positionTo: [4.35, 1.42, -2.55],
    targetFrom: [5.6, 1.32, -1.2], targetTo: [5.6, 1.32, -1.2],
    fovFrom: 38, fovTo: 36,
  }),
  // Setup 2: OTS/Medium Azam (207-270f)
  cameraShot({
    from: T(207), to: T(270),
    positionFrom: [5.1, 1.42, -2.6], positionTo: [5.0, 1.42, -2.5],
    targetFrom: [3.8, 1.32, -1.2], targetTo: [3.8, 1.32, -1.2],
    fovFrom: 37, fovTo: 35,
  }),
  // Setup 3: OTS/Medium Coach (270-329f)
  cameraShot({
    from: T(270), to: T(329),
    positionFrom: [4.3, 1.42, -2.6], positionTo: [4.4, 1.42, -2.5],
    targetFrom: [5.6, 1.32, -1.2], targetTo: [5.6, 1.32, -1.2],
    fovFrom: 37, fovTo: 35,
  }),
  // Setup 4: Tight Reaction Push-In on Azam (329-394f, includes 0.5s silent zoom-in 379-394f)
  cameraShot({
    from: T(329), to: T(394),
    positionFrom: [4.85, 1.44, -2.15], positionTo: [4.65, 1.44, -1.92],
    targetFrom: [3.8, 1.35, -1.2], targetTo: [3.8, 1.36, -1.2],
    fovFrom: 34, fovTo: 29,
  }),
  // Setup 3: OTS/Medium Coach (394-441f) — single dampedShake impact beat at 394f
  cameraShot({
    from: T(394), to: T(441),
    positionFrom: [4.35, 1.42, -2.55], positionTo: [4.45, 1.42, -2.45],
    targetFrom: [5.6, 1.32, -1.2], targetTo: [5.6, 1.32, -1.2],
    fovFrom: 36, fovTo: 34,
  }),
  // Setup 2: OTS/Medium Azam (441-505f)
  cameraShot({
    from: T(441), to: T(505),
    positionFrom: [5.1, 1.42, -2.6], positionTo: [5.0, 1.42, -2.5],
    targetFrom: [3.8, 1.32, -1.2], targetTo: [3.8, 1.32, -1.2],
    fovFrom: 37, fovTo: 35,
  }),
  // Setup 3: OTS/Medium Coach (505-585f)
  cameraShot({
    from: T(505), to: T(585),
    positionFrom: [4.25, 1.42, -2.65], positionTo: [4.38, 1.42, -2.5],
    targetFrom: [5.6, 1.32, -1.2], targetTo: [5.6, 1.32, -1.2],
    fovFrom: 38, fovTo: 35,
  }),
  // Setup 4: Tight Reaction Push-In on Azam (585-694f)
  cameraShot({
    from: T(585), to: T(694),
    positionFrom: [4.85, 1.44, -2.15], positionTo: [4.68, 1.44, -1.96],
    targetFrom: [3.8, 1.35, -1.2], targetTo: [3.8, 1.36, -1.2],
    fovFrom: 34, fovTo: 30,
  }),
  // Setup 3: OTS/Medium Coach (694-818f)
  cameraShot({
    from: T(694), to: T(818),
    positionFrom: [4.25, 1.42, -2.65], positionTo: [4.4, 1.42, -2.48],
    targetFrom: [5.6, 1.32, -1.2], targetTo: [5.6, 1.32, -1.2],
    fovFrom: 38, fovTo: 34,
  }),
  // Setup 2: OTS/Medium Azam (818-950f)
  cameraShot({
    from: T(818), to: T(950),
    positionFrom: [5.1, 1.42, -2.6], positionTo: [4.95, 1.42, -2.42],
    targetFrom: [3.8, 1.32, -1.2], targetTo: [3.8, 1.34, -1.2],
    fovFrom: 37, fovTo: 34,
  }),
  // Setup 5: Final Reveal Wide — Rizal enters (950-1049f)
  cameraShot({
    from: T(950), to: T(1049),
    positionFrom: [4.7, 1.5, -4.45], positionTo: [4.7, 1.5, -4.2],
    targetFrom: [4.7, 1.32, -1.55], targetTo: [4.7, 1.32, -1.55],
    fovFrom: 48, fovTo: 45,
  }),
);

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
      rotationY: -Math.PI / 2,
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 0.7, breathHz: 0.42, lean: 0 }),
        talkingUrgent({ side: 'right', start: L1.start, duration: L1.duration, leanTorso: 0.08 }),
        leanIn({ start: L1.start, duration: L1.duration, amount: 0.1 }),
        talkingUrgent({ side: 'right', start: L3.start, duration: L3.duration, leanTorso: 0.06 }),
        headShake({ start: L3.start, duration: 0.8, angle: 0.15, frequency: 2.5 }),
        talkingUrgent({ side: 'left', start: L5.start, duration: L5.duration, leanTorso: 0.05 }),
        talkingUrgent({ side: 'right', start: L7.start, duration: L7.duration, leanTorso: 0.08 }),
        talkingUrgent({ side: 'right', start: L9.start, duration: L9.duration, leanTorso: 0.06 }),
        talkingUrgent({ side: 'right', start: L12.start, duration: L12.duration + L13.duration, leanTorso: 0.07 }),
      ),
    },
    {
      name: 'azam',
      Class: AzamApp,
      scale: 0.7,
      position: AZAM_AT,
      rotationY: Math.PI / 2,
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 2.1, breathHz: 0.45, lean: 0 }),
        shoulderShrug({ start: L2.start, duration: L2.duration, lift: 0.08, headTilt: 0.1 }),
        talkingUrgent({ side: 'left', start: L4.start, duration: L4.duration, leanTorso: 0.04 }),
        surpriseFlinch({ start: sec(BEATS.reactionBeatOne), duration: 0.5, recoil: 0.06, armSpread: 0.08, stepBack: 0 }),
        talkingUrgent({ side: 'right', start: L8.start, duration: L8.duration, leanTorso: 0.05 }),
        talkingUrgent({ side: 'left', start: L11.start, duration: L11.duration, leanTorso: -0.02 }),
        leanIn({ start: L14.start, duration: L14.duration + L15.duration, amount: 0.1 }),
        headNod({ start: L14.start, duration: 0.7, repeats: 2, angle: 0.14 }),
        talkingUrgent({ side: 'right', start: L15.start, duration: L15.duration, leanTorso: 0.06 }),
      ),
    },
    {
      name: 'rizal',
      Class: SoccerOutfitApp,
      outfit: 'soccerRedWhite',
      scale: 0.7,
      position: RIZAL_AT,
      rotationY: 0,
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 3.4, breathHz: 0.4, lean: 0 }),
        talkingUrgent({ side: 'right', start: L16.start, duration: L16.duration, leanTorso: 0.04 }),
        headNod({ start: L16.start + 0.8, duration: 0.7, repeats: 1, angle: 0.12 }),
      ),
    },
  ],
  camera: { keys: LOCKER_CAM },
});
