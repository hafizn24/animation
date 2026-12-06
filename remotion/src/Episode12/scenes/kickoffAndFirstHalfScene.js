import * as THREE from 'three';
import { createStage, clamp, lerp, smooth } from '../../scene/stageKit.js';
import { RightFlankPitchApp } from '../../../../environments/right-flank-pitch.js';
import { SoccerCoachOutfitApp } from '../../../../characters/character-coach.js';
import { SoccerOutfitApp } from '../../../../characters/character-soccer.js';
import { AzamApp } from '../../../../characters/character-azam.js';
import { ALL_LINES, BEATS } from '../timings.js';
import {
  athleticIdle,
  cameraShot,
  coachTouchlineTalk,
  combineActorPresets,
  dampedShake,
  headNod,
  headShake,
  impactZoom,
  microGlance,
  stitchKeys,
  talkingUrgent,
  walkCycle,
  weightShift,
} from '../../presets/index.js';
import {
  FPS, T, applyBuluhKit, applyRefereeKit, applyRimbaKit, applyKeeperKit, createMatchBall,
  createNetShake, createTurfSpray, samplePath,
} from './matchShared.js';

const START = BEATS.smashCut;
export const KICKOFF_SCENE_START = START;
const END = BEATS.secondHalf;
const sec = (frames) => frames / FPS;

const line = (id) => {
  const entry = ALL_LINES.find((row) => row.id === id);
  if (!entry) throw new Error(`Episode 12: unknown line ${id}`);
  return { start: sec(entry.fromFrame - START), duration: sec(entry.toFrame - entry.fromFrame + 10), end: sec(entry.toFrame - START + 10) };
};

const L08 = line('e12_08');
const L09 = line('e12_09');
const L05 = line('e12_05');
const L10 = line('e12_10');

const local = (id) => ALL_LINES.find((row) => row.id === id).fromFrame - START;
const localEnd = (id) => ALL_LINES.find((row) => row.id === id).toFrame - START;

const BEAT = {
  reveal: 0,
  formation: 140,
  kickoff: localEnd('e12_08') + 20,
  rimbaThreat: local('e12_09') - 110,
  firstGoal: localEnd('e12_09') + 20,
  command: local('e12_05'),
  tackle: localEnd('e12_05') + 6,
  equalizer: localEnd('e12_10') + 15,
  end: END - START,
};
BEAT.outlet = BEAT.tackle + 16;

const MIN_SEPARATION = 0.85;

const BULUH = {
  bGK: [0, -46], b2: [-18, -30], b4: [-6, -28], b6: [10, -26],
  azam: [18, -22], b8: [0, -14], b11: [20, -8], b9: [1.2, -1.2], rizal: [-4, -6],
};
const RIMBA = {
  rGK: [0, 46], r2: [-24, 12], r3: [-18, 28], r4: [-6, 26], r5: [14, 26],
  r7: [20, 18], r8: [4, 14], r10: [-8, 10], r11: [24, 8], r9: [0, 4], r6: [-16, 4],
};

const MOVES = [
  { name: 'r11', from: BEAT.rimbaThreat, to: BEAT.firstGoal + 30, keys: [
    [BEAT.rimbaThreat, [24, 8]], [BEAT.rimbaThreat + 60, [22, 0]],
    [local('e12_09') + 60, [16, -18]], [BEAT.firstGoal - 55, [10, -34]],
    [BEAT.firstGoal, [4, -41]], [BEAT.firstGoal + 30, [4, -44]],
  ] },
  { name: 'b4', from: BEAT.rimbaThreat, to: BEAT.firstGoal + 20, keys: [
    [BEAT.rimbaThreat, [-6, -28]], [BEAT.firstGoal - 40, [-8, -26]], [BEAT.firstGoal, [-10, -30]],
  ] },
  { name: 'b6', from: BEAT.rimbaThreat, to: BEAT.firstGoal + 20, keys: [
    [BEAT.rimbaThreat, [10, -26]], [BEAT.firstGoal - 40, [6, -25]], [BEAT.firstGoal, [2, -27]],
  ] },
  { name: 'bGK', from: BEAT.firstGoal - 20, to: BEAT.firstGoal + 30, keys: [
    [BEAT.firstGoal - 20, [0, -46]], [BEAT.firstGoal + 4, [3.2, -46.6]], [BEAT.firstGoal + 30, [4.4, -46.2]],
  ] },
  { name: 'rizal', from: BEAT.command, to: BEAT.equalizer + 30, keys: [
    [BEAT.command, [8, 20]], [BEAT.outlet, [10, 24]], [BEAT.outlet + 60, [6, 30]],
    [BEAT.equalizer - 60, [2, 38]], [BEAT.equalizer, [2, 41]], [BEAT.equalizer + 30, [3, 43]],
  ] },
  { name: 'r11', from: BEAT.command, to: BEAT.tackle + 30, keys: [
    [BEAT.command, [22, 16]], [BEAT.tackle - 40, [21, 8]], [BEAT.tackle, [20, 6]], [BEAT.tackle + 30, [19, 4]],
  ] },
  { name: 'azam', from: BEAT.command - 20, to: BEAT.equalizer + 30, keys: [
    [BEAT.command - 20, [18, -2]], [BEAT.tackle - 40, [20, 4]], [BEAT.tackle, [20.6, 6.2]],
    [BEAT.outlet, [20, 8]], [BEAT.outlet + 40, [16, 14]], [BEAT.equalizer, [12, 18]], [BEAT.equalizer + 30, [11, 19]],
  ] },
  { name: 'b9', from: BEAT.equalizer - 40, to: BEAT.end, keys: [
    [BEAT.equalizer - 40, [1.2, 30]], [BEAT.equalizer, [2, 36]], [BEAT.equalizer + 40, [3, 38]],
  ] },
];

const BALL = [
  [0, 0, 0, 0.14], [BEAT.kickoff - 2, 1.2, -1.2, 0.14],
  [BEAT.kickoff + 8, -2, -4, 0.14], [BEAT.kickoff + 26, -3, -7, 0.2],
  [BEAT.rimbaThreat, 24, 8, 0.14], [BEAT.rimbaThreat + 70, 21, -2, 0.14],
  [local('e12_09') + 60, 16, -20, 0.16], [BEAT.firstGoal - 40, 11, -35, 0.18],
  [BEAT.firstGoal - 6, 5, -43, 0.3], [BEAT.firstGoal, 4.4, -50.5, 0.5],
  [BEAT.firstGoal + 30, 4.4, -51.4, 0.2], [BEAT.command - 15, 0, 0, 0.14],
  [BEAT.command, 22, 16, 0.14], [BEAT.tackle - 30, 21, 8, 0.14],
  [BEAT.tackle, 20.4, 6.6, 0.16], [BEAT.outlet - 2, 19.6, 8.4, 0.14],
  [BEAT.outlet, 17, 13, 0.3], [BEAT.outlet + 30, 12, 19, 0.4],
  [BEAT.outlet + 60, 8, 26, 0.14], [BEAT.equalizer - 60, 3, 37, 0.14],
  [BEAT.equalizer - 6, 2.2, 41, 0.3], [BEAT.equalizer, 2, 50.6, 0.7],
  [BEAT.equalizer + 30, 2.2, 51.2, 0.2], [BEAT.end, 2.2, 51.2, 0.14],
];

const CAM = stitchKeys(
  // Formation reveal — high wide from the near touchline, both teams + ref.
  cameraShot({ from: T(0), to: T(BEAT.kickoff - 40),
    positionFrom: [-6, 15, -34], positionTo: [-2, 9, -22],
    targetFrom: [2, 0.6, 6], targetTo: [2, 0.8, 2], fovFrom: 62, fovTo: 56 }),
  // Rizal pre-kickoff — front 3/4, Azam and the centre circle behind him.
  cameraShot({ from: T(BEAT.kickoff - 40), to: T(BEAT.kickoff + 30),
    positionFrom: [4, 2.2, 4], positionTo: [3.6, 2.0, 1.8],
    targetFrom: [-4, 1.35, -6], targetTo: [-3.4, 1.3, -5.4], fovFrom: 44, fovTo: 40 }),
  // Kickoff — quick low angle on the centre tap.
  cameraShot({ from: T(BEAT.kickoff + 30), to: T(BEAT.rimbaThreat + 20),
    positionFrom: [8, 2.4, -14], positionTo: [10, 2.2, -8],
    targetFrom: [0, 0.8, -6], targetTo: [4, 0.9, -2], fovFrom: 50, fovTo: 46 }),
  // Rimba #11 breaks down the wing toward the Buluh goal.
  cameraShot({ from: T(BEAT.rimbaThreat + 20), to: T(BEAT.firstGoal - 60),
    positionFrom: [24, 2.0, -14], positionTo: [18, 2.1, -26],
    targetFrom: [24, 1.0, 4], targetTo: [14, 1.0, -22], fovFrom: 48, fovTo: 46 }),
  // The 18' finish into the Buluh net.
  cameraShot({ from: T(BEAT.firstGoal - 60), to: T(BEAT.firstGoal + 40),
    positionFrom: [14, 2.2, -34], positionTo: [12, 2.0, -37],
    targetFrom: [8, 1.0, -42], targetTo: [4, 1.0, -50], fovFrom: 46, fovTo: 44 }),
  // Azam's vocal command — locked front 3/4.
  cameraShot({ from: T(BEAT.command), to: T(BEAT.tackle),
    positionFrom: [16.5, 1.9, 13], positionTo: [17.5, 1.9, 11],
    targetFrom: [20.4, 1.45, 5.4], targetTo: [20.6, 1.4, 6.2], fovFrom: 40, fovTo: 36 }),
  // Clean block + outlet.
  cameraShot({ from: T(BEAT.tackle), to: T(BEAT.outlet + 40),
    positionFrom: [16, 1.7, 12], positionTo: [14, 2.0, 18],
    targetFrom: [20.4, 1.0, 6.4], targetTo: [15, 1.1, 14], fovFrom: 44, fovTo: 42 }),
  // Rizal receives, drives and finishes the equaliser.
  cameraShot({ from: T(BEAT.outlet + 40), to: T(BEAT.equalizer),
    positionFrom: [12, 2.6, 55], positionTo: [9, 2.3, 50],
    targetFrom: [8, 1.0, 26], targetTo: [2.2, 1.0, 43], fovFrom: 46, fovTo: 42 }),
  cameraShot({ from: T(BEAT.equalizer), to: T(BEAT.end),
    positionFrom: [9, 2.4, 50], positionTo: [8, 2.2, 48],
    targetFrom: [2, 1.0, 44], targetTo: [2, 1.0, 47], fovFrom: 40, fovTo: 38 }),
);

const COACH_AT = [33.2, 0, -2];

export const createKickoffAndFirstHalfScene = (renderer, size) => {
  const blockShake = dampedShake({ startFrame: BEAT.tackle, durationFrames: 16, intensity: 0.05, frequency: 3.2, roll: 0.022 });
  const kickShake = dampedShake({ startFrame: BEAT.outlet, durationFrames: 10, intensity: 0.04, frequency: 4, roll: 0.012 });
  const goalShake = dampedShake({ startFrame: BEAT.firstGoal, durationFrames: 14, intensity: 0.05, frequency: 3, roll: 0.02 });
  const kickPunch = impactZoom({ startFrame: BEAT.outlet, durationFrames: 10, amount: 3.5 });

  const outfield = (name, key, setup) => ({
    name, Class: SoccerOutfitApp, outfit: 'soccerRedWhite', scale: 0.96,
    position: [BULUH[key][0], 0, BULUH[key][1]],
    rotationY: 0,
    setup,
    animate: combineActorPresets(
      athleticIdle({ phaseOffset: key.length * 1.3, breathHz: 0.44 }),
      weightShift({ period: 3.6, amount: 0.04, sway: 0.03, phase: key.length }),
      microGlance({ seed: key.length + 3, every: 3.4, angle: 0.14 }),
    ),
  });

  const rival = (name, key, setup) => ({
    name, Class: SoccerOutfitApp, outfit: 'soccerRedWhite', scale: 0.97,
    position: [RIMBA[key][0], 0, RIMBA[key][1]],
    rotationY: Math.PI,
    setup,
    animate: combineActorPresets(
      athleticIdle({ phaseOffset: key.length * 1.7, breathHz: 0.46 }),
      weightShift({ period: 3.9, amount: 0.04, sway: 0.03, phase: key.length }),
      microGlance({ seed: key.length + 9, every: 3.1, angle: 0.16 }),
    ),
  });

  return createStage(renderer, {
    ...size,
    environment: RightFlankPitchApp,
    environmentOptions: { score: [0, 0] },
    grade: (scene, env) => {
      if (env?.characterParts?.scoreboard) env.characterParts.scoreboard.visible = false;
    },
    actors: [
      { name: 'coach', Class: SoccerCoachOutfitApp, outfit: 'navyCoach', scale: 0.96,
        position: COACH_AT, rotationY: -Math.PI / 2,
        animate: combineActorPresets(
          athleticIdle({ phaseOffset: 1.1, breathHz: 0.45 }),
          coachTouchlineTalk({ start: L05.start, duration: L05.duration, phaseOffset: 1.1 }),
          headNod({ start: sec(BEAT.equalizer), duration: 0.9, repeats: 2, angle: 0.16 }),
          headShake({ start: sec(BEAT.firstGoal), duration: 0.9, angle: 0.16, frequency: 2.2 }),
          microGlance({ seed: 11, every: 3.4, angle: 0.13 }),
        ) },
      { name: 'azam', Class: AzamApp, outfit: 'matchJersey', scale: 0.96,
        position: [BULUH.azam[0], 0, BULUH.azam[1]], rotationY: 0,
        setup: (app) => { applyBuluhKit(app, 'AZAM', 7); if (app.hairGroup) app.hairGroup.position.y += 0.006; },
        animate: combineActorPresets(
          athleticIdle({ phaseOffset: 1.9 }),
          walkCycle({ speed: 3.2, stride: 0.36, bob: 0.02, start: sec(BEAT.command) }),
          talkingUrgent({ side: 'right', start: L05.start, duration: L05.duration, point: -1.2, leanTorso: 0.1 }),
          headNod({ start: sec(BEAT.equalizer), duration: 0.8, repeats: 2, angle: 0.18 }),
          microGlance({ seed: 7, every: 3.1, angle: 0.14 }),
        ) },
      { name: 'rizal', Class: SoccerOutfitApp, outfit: 'soccerRedWhite', scale: 0.96,
        position: [BULUH.rizal[0], 0, BULUH.rizal[1]], rotationY: 0.2,
        setup: (app) => applyBuluhKit(app, 'RIZAL', 10),
        animate: combineActorPresets(
          athleticIdle({ phaseOffset: 3.4 }),
          talkingUrgent({ side: 'right', start: L08.start, duration: L08.duration, leanTorso: 0.06 }),
          headNod({ start: L08.start + 0.5, duration: 0.7, repeats: 1, angle: 0.14 }),
          microGlance({ seed: 21, every: 3.2, angle: 0.16 }),
        ) },
      outfield('bGK', 'bGK', (app) => applyKeeperKit(app, 'GK', 1, 0x22c55e, 0x111827, 0x111827)),
      outfield('b2', 'b2', (app) => applyBuluhKit(app, 'BULUH', 2)),
      outfield('b4', 'b4', (app) => applyBuluhKit(app, 'BULUH', 4)),
      outfield('b6', 'b6', (app) => applyBuluhKit(app, 'BULUH', 6)),
      outfield('b8', 'b8', (app) => applyBuluhKit(app, 'BULUH', 8)),
      outfield('b11', 'b11', (app) => applyBuluhKit(app, 'BULUH', 11)),
      outfield('b9', 'b9', (app) => applyBuluhKit(app, 'BULUH', 9)),
      rival('rGK', 'rGK', (app) => applyKeeperKit(app, 'GK', 1, 0xf2c744, 0x1f2937, 0x1f2937)),
      rival('r2', 'r2', (app) => applyRimbaKit(app, 'RIMBA', 2)),
      rival('r3', 'r3', (app) => applyRimbaKit(app, 'RIMBA', 3)),
      rival('r4', 'r4', (app) => applyRimbaKit(app, 'RIMBA', 4)),
      rival('r5', 'r5', (app) => applyRimbaKit(app, 'RIMBA', 5)),
      rival('r6', 'r6', (app) => applyRimbaKit(app, 'RIMBA', 6)),
      rival('r7', 'r7', (app) => applyRimbaKit(app, 'RIMBA', 7)),
      rival('r8', 'r8', (app) => applyRimbaKit(app, 'RIMBA', 8)),
      rival('r9', 'r9', (app) => applyRimbaKit(app, 'RIMBA', 9)),
      rival('r10', 'r10', (app) => applyRimbaKit(app, 'RIMBA', 10)),
      rival('r11', 'r11', (app) => applyRimbaKit(app, 'RIMBA', 11)),
      { name: 'referee', Class: SoccerOutfitApp, outfit: 'hulubalangBlackOrange', scale: 0.97,
        position: [4.5, 0, -4.5], rotationY: Math.PI * 0.15,
        setup: (app) => applyRefereeKit(app),
        animate: combineActorPresets(
          athleticIdle({ phaseOffset: 2.6, breathHz: 0.4 }),
          microGlance({ seed: 31, every: 3.8, angle: 0.2 }),
        ) },
    ],
    extra: (scene, { env }) => {
      const ball = createMatchBall(env);
      const spray = createTurfSpray(env, [20, 0.08, 7], 14);
      scene.add(ball.group, spray.group);
      return { ball, spray, netShake: createNetShake(env) };
    },
    dispose: ({ extra }) => {
      extra.ball?.dispose();
      extra.spray?.dispose();
    },
    onFrame: ({ frame, actors, extra }) => {
      const homes = { ...BULUH, ...RIMBA };
      actors.forEach((actor) => {
        const move = MOVES.find((entry) => entry.name === actor.name && frame >= entry.from && frame <= entry.to);
        if (!move) return;
        const [x, z] = samplePath(move.keys, frame);
        let px = x;
        let pz = z;
        if (actor.name === 'azam' && frame >= BEAT.tackle && frame <= BEAT.tackle + 14) {
          const rivalNow = samplePath(MOVES.find((m) => m.name === 'r11' && m.from === BEAT.command).keys, frame);
          const dist = Math.hypot(px - rivalNow[0], pz - rivalNow[1]);
          if (dist < MIN_SEPARATION) {
            px = rivalNow[0] - Math.sqrt(Math.max(0.01, MIN_SEPARATION ** 2 - (pz - rivalNow[1]) ** 2));
          }
        }
        actor.rig.position.x = px;
        actor.rig.position.z = pz;
        const prev = samplePath(move.keys, Math.max(move.from, frame - 2));
        if (Math.hypot(x - prev[0], z - prev[1]) > 0.12) {
          actor.rig.rotation.y = Math.atan2(x - prev[0], z - prev[1]);
        }
        void homes;
      });
      if (frame >= BEAT.firstGoal - 20 && frame < BEAT.command - 15) {
        const keeper = actors.find((a) => a.name === 'bGK');
        if (keeper) keeper.rig.rotation.z = clamp((frame - BEAT.firstGoal + 20) / 24, 0, 1) * -0.9;
      }
      const [bx, bz, by] = samplePath(BALL, frame);
      if (extra.ball?.group) {
        extra.ball.group.position.set(bx, by, bz);
        extra.ball.group.rotation.z = frame * 0.1;
      }
      extra.spray?.update(frame, BEAT.tackle);
      extra.netShake?.update(frame, [[BEAT.firstGoal, 0.04], [BEAT.equalizer, 0.05]]);
    },
    camera: { fov: 46, ease: smooth, keys: CAM },
    postCamera: ({ camera, frame }) => {
      blockShake({ camera, frame });
      kickShake({ camera, frame });
      goalShake({ camera, frame });
      kickPunch({ camera, frame });
    },
  });
};
