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
  disappointedSlump,
  headNod,
  leanIn,
  stitchKeys,
  talkingUrgent,
} from '../../presets/index.js';

const FPS = 30;
const sec = (frames) => frames / FPS;
const T = (frames) => (frames - 0.01) / FPS;
const OFFSET = BEATS.sceneFive;

const win = (id) => {
  const line = ALL_LINES.find((entry) => entry.id === id);
  if (!line) throw new Error(`Episode 10: unknown line ${id}`);
  return { start: sec(line.fromFrame - OFFSET), duration: sec(line.toFrame - line.fromFrame + 6) };
};

/* Tactics board on the +x wall; Coach stands in front of it facing the room.
 * A sober post-match huddle: no celebration, the 2-2 is a hard-earned lesson. */
const COACH_AT = [5.6, 0, -1.2];
// Foreground/midground edge: the two players face the coach, giving him
// someone to address instead of an empty tactics-board corner.
// Pushed to the frame edges along the camera's lateral axis (right ≈ [-0.66,0,0.75]):
// Azam 0.4m camera-left, Rizal 0.2m camera-right. Coach's full head and torso now
// sit in the clear centre gap for the whole of e10_14.
const RIZAL_AT = [4.06, 0, -1.35];
const AZAM_AT = [5.25, 0, -2.69];

const HOME = {
  coach: [...COACH_AT, -Math.PI / 2],
  rizal: [...RIZAL_AT, 1.36],
  azam: [...AZAM_AT, 0.47],
};

const coachWin = win('e10_14');

const POST_CAM = stitchKeys(
  // Steady 3/4-front on Coach for the whole line — framed wide enough that the
  // FULL TIME HUD (already gone) can never clash with his face or the subtitle plate.
  cameraShot({ from: T(0), to: T(104),
    positionFrom: [1.6, 1.6, -4.6], positionTo: [1.5, 1.65, -4.5],
    targetFrom: [5.2, 1.4, -1.4], targetTo: [5.2, 1.42, -1.4], fovFrom: 44, fovTo: 40 }),
);

export const createSceneFive = (renderer, size) => createStage(renderer, {
  ...size,
  environment: LockerRoomApp,
  // Heavier, dimmer warm contrast — exhausted, not euphoric.
  grade: (scene) => {
    scene.traverse((child) => {
      if (child.isLight) child.intensity = (child.intensity ?? 1) * 0.7;
    });
  },
  actors: [
    {
      name: 'coach', Class: SoccerCoachOutfitApp, outfit: 'navyCoach', scale: 0.7,
      position: COACH_AT, rotationY: -Math.PI / 2,
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 1.1, breathHz: 0.45, lean: 0 }),
        talkingUrgent({ side: 'right', start: coachWin.start, duration: coachWin.duration, phaseOffset: 1.1, leanTorso: 0.06 }),
        leanIn({ start: coachWin.start + 0.4, duration: 1.2, amount: 0.14 }),
        headNod({ start: coachWin.start + coachWin.duration * 0.65, duration: 0.9, repeats: 2, angle: 0.16 }),
      ),
    },
    {
      name: 'rizal', Class: SoccerOutfitApp, outfit: 'soccerRedWhite', scale: 0.7,
      position: RIZAL_AT, rotationY: 1.36,
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 3.4, lean: 0 }),
        disappointedSlump({ start: sec(0.2), duration: 0.5, amount: 0.16, hold: 4, recover: 0.6 }),
        dejectedHeadHang({ start: sec(0.2), drop: 0.28, duration: 0.7, hold: 2.4, recover: 1 }),
      ),
      setup: (app) => {
        app.setPlayerPrint('RIZAL', 10);
        app.setArmbandVisible(false);
      },
    },
    {
      name: 'azam', Class: AzamApp, outfit: 'matchJersey', scale: 0.7,
      position: AZAM_AT, rotationY: 0.47,
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 1.9 }),
        disappointedSlump({ start: sec(0.5), duration: 0.5, amount: 0.15, hold: 4, recover: 0.6 }),
        dejectedHeadHang({ start: sec(0.5), drop: 0.3, duration: 0.7, hold: 2.4, recover: 1 }),
        headNod({ start: coachWin.start + coachWin.duration * 0.7, duration: 0.9, repeats: 2, angle: 0.15 }),
      ),
      setup: (app) => app.setArmbandVisible?.(false),
    },
  ],
  onFrame: ({ frame, actors }) => {
    actors.forEach((actor) => {
      const home = HOME[actor.name];
      if (!home) return;
      actor.rig.position.set(home[0], 0, home[2]);
      actor.rig.rotation.y = home[3];
      actor.rig.rotation.z = 0;
    });
  },
  camera: { fov: 40, keys: POST_CAM },
  postCamera: undefined,
});
