import * as THREE from 'three';
import { createStage, clamp, smooth } from '../../scene/stageKit.js';
import { RightFlankPitchApp } from '../../../../environments/right-flank-pitch.js';
import { createArmbandProp } from '../../../../environments/armband.js';
import { SoccerCoachOutfitApp } from '../../../../characters/character-coach.js';
import { SoccerOutfitApp } from '../../../../characters/character-soccer.js';
import { AzamApp } from '../../../../characters/character-azam.js';
import { ALL_LINES, BEATS } from '../timings.js';
import {
  athleticIdle,
  cameraShot,
  celebrateJump,
  coachTouchlineTalk,
  combineActorPresets,
  dampedShake,
  dejectedHeadHang,
  headNod,
  headShake,
  idleFidget,
  impactZoom,
  microGlance,
  stitchKeys,
  talkingUrgent,
  walkCycle,
  weightShift,
} from '../../presets/index.js';
import {
  FPS, T, applyBuluhKit, applyRimbaKit, applyKeeperKit, createMatchBall,
  createNetShake, createTurfSpray, samplePath,
} from './matchShared.js';

const START = BEATS.secondHalf;
export const SECOND_HALF_SCENE_START = START;
const END = BEATS.endCard;
const sec = (frames) => frames / FPS;
const local = (id) => ALL_LINES.find((row) => row.id === id).fromFrame - START;
const localEnd = (id) => ALL_LINES.find((row) => row.id === id).toFrame - START;

const L11 = { start: sec(local('e12_11')), duration: sec(localEnd('e12_11') - local('e12_11') + 10) };
const L12 = { start: sec(local('e12_12')), duration: sec(localEnd('e12_12') - local('e12_12') + 10) };
const L14 = { start: sec(local('e12_14')), duration: sec(localEnd('e12_14') - local('e12_14') + 10) };
const L06 = { start: sec(local('e12_06')), duration: sec(localEnd('e12_06') - local('e12_06') + 10) };
const L15 = { start: sec(local('e12_15')), duration: sec(localEnd('e12_15') - local('e12_15') + 10) };

const WINNER = localEnd('e12_12') + 20;

const BEAT = {
  secondHalf: 0,
  press: local('e12_11'),
  challenge: BEATS.challenge - START,
  oneTwo: BEATS.oneTwo - START,
  overlap: BEATS.overlap - START,
  winner: WINNER,
  finalStand: WINNER + 90,
  fullTime: BEATS.fullTime - START,
  postMatch: local('e12_14'),
  conclusion: local('e12_15'),
  end: END - START,
};

const MIN_SEPARATION = 0.9;
const DIALOGUE_SEPARATION = 1.5;

const BULUH = {
  bGK: [0, -46], b2: [-16, -28], b4: [-6, -24], b6: [8, -18],
  azam: [24, 16], b8: [2, 6], b11: [-18, 10], b9: [6, 32], rizal: [15, 26],
  b4b: [-10, -30], b6b: [12, -24],
};
const RIMBA = {
  rGK: [0, 46], r3: [-16, 30], r4: [2, 28], r5: [18, 28],
  r7: [26, 12], r8: [12, 18], r11: [26, 22], r9: [4, 38], r10: [-6, 20], r6: [-20, 16],
};

const MOVES = [
  { name: 'azam', from: BEAT.press, to: BEAT.winner + 40, keys: [
    [BEAT.press, [24, 16]], [BEAT.challenge, [25, 24]], [BEAT.oneTwo, [20, 30]],
    [BEAT.overlap - 40, [26, 34]], [BEAT.overlap, [29, 40]], [BEAT.winner - 30, [29, 46]],
    [BEAT.winner, [27, 47]], [BEAT.winner + 40, [25, 45]],
  ] },
  { name: 'rizal', from: BEAT.press, to: BEAT.winner + 60, keys: [
    [BEAT.press, [15, 26]], [BEAT.challenge, [14, 30]], [BEAT.oneTwo, [16, 34]],
    [BEAT.overlap - 40, [8, 38]], [BEAT.winner - 30, [4, 40]], [BEAT.winner, [3, 41]],
    [BEAT.winner + 60, [4, 43]],
  ] },
  { name: 'r8', from: BEAT.press, to: BEAT.challenge + 40, keys: [
    [BEAT.press, [12, 18]], [BEAT.challenge, [22, 26]], [BEAT.challenge + 40, [24, 22]],
  ] },
  { name: 'r11', from: BEAT.overlap - 30, to: BEAT.winner + 50, keys: [
    [BEAT.overlap - 30, [26, 22]], [BEAT.winner, [24, 32]], [BEAT.winner + 50, [22, 35]],
  ] },
  { name: 'b9', from: BEAT.overlap, to: BEAT.winner + 50, keys: [
    [BEAT.overlap, [6, 32]], [BEAT.winner, [5, 38]], [BEAT.winner + 50, [6, 40]],
  ] },
  { name: 'rGK', from: BEAT.winner - 20, to: BEAT.winner + 30, keys: [
    [BEAT.winner - 20, [0, 46]], [BEAT.winner + 2, [3, 46.8]], [BEAT.winner + 30, [4, 46.2]],
  ] },
  // 90+2 final stand — a montage cut repositions everyone in the Buluh box.
  { name: 'azam', from: BEAT.finalStand, to: BEAT.fullTime + 30, keys: [
    [BEAT.finalStand, [14, -30]], [BEAT.finalStand + 20, [18, -34]], [BEAT.fullTime, [16, -28]],
  ] },
  { name: 'r11', from: BEAT.finalStand, to: BEAT.fullTime, keys: [
    [BEAT.finalStand, [18, -34]], [BEAT.finalStand + 40, [12, -40]], [BEAT.fullTime, [10, -43]],
  ] },
];

const BALL = [
  [0, 22, 18, 0.14], [BEAT.press, 24, 24, 0.14], [BEAT.challenge, 22, 26, 0.16],
  [BEAT.challenge + 8, 22.4, 25.4, 0.16], [BEAT.oneTwo, 20, 29, 0.14],
  [BEAT.oneTwo + 22, 16, 34, 0.14], [BEAT.overlap - 40, 8, 38, 0.14],
  [BEAT.overlap, 7, 40, 0.14], [BEAT.winner - 30, 5, 44, 0.14],
  [BEAT.winner - 6, 3.4, 46, 0.3], [BEAT.winner, 3, 50.6, 0.55],
  [BEAT.winner + 30, 3.2, 51.3, 0.2], [BEAT.finalStand, 14, -42, 0.4],
  [BEAT.finalStand + 20, 18, -36, 0.3], [BEAT.fullTime - 6, 12, -28, 2.2],
  [BEAT.fullTime, 6, -6, 1.2], [BEAT.end, 6, -6, 1.2],
];

const CAM = stitchKeys(
  // 2H kick-off — high wide, both lines.
  cameraShot({ from: T(0), to: T(BEAT.challenge - 40),
    positionFrom: [-4, 10, -22], positionTo: [0, 8, -12],
    targetFrom: [14, 0.8, 20], targetTo: [18, 0.9, 24], fovFrom: 56, fovTo: 50 }),
  // Azam pressing/talking on the right channel — front 3/4.
  cameraShot({ from: T(BEAT.challenge - 40), to: T(BEAT.oneTwo),
    positionFrom: [20, 2.0, 12], positionTo: [20, 2.0, 16],
    targetFrom: [25, 1.45, 23], targetTo: [22, 1.4, 29], fovFrom: 44, fovTo: 42 }),
  // One-two and overlap down the right.
  cameraShot({ from: T(BEAT.oneTwo), to: T(BEAT.winner - 40),
    positionFrom: [22, 2.2, 34], positionTo: [24, 2.0, 42],
    targetFrom: [20, 1.0, 30], targetTo: [28, 1.0, 44], fovFrom: 46, fovTo: 44 }),
  // Cutback + finish into the +Z net.
  cameraShot({ from: T(BEAT.winner - 40), to: T(BEAT.winner + 50),
    positionFrom: [20, 2.4, 44], positionTo: [16, 2.2, 47],
    targetFrom: [10, 1.0, 42], targetTo: [3, 1.0, 50], fovFrom: 46, fovTo: 42 }),
  // 90+2 clearance.
  cameraShot({ from: T(BEAT.finalStand), to: T(BEAT.fullTime),
    positionFrom: [22, 2.2, -34], positionTo: [20, 2.4, -26],
    targetFrom: [14, 1.0, -40], targetTo: [12, 1.0, -32], fovFrom: 46, fovTo: 44 }),
  // Full-time — exhausted players, Coach on the touchline.
  cameraShot({ from: T(BEAT.fullTime), to: T(BEAT.postMatch - 20),
    positionFrom: [18, 2.4, 12], positionTo: [20, 2.2, 14],
    targetFrom: [24, 1.0, 22], targetTo: [24, 1.0, 24], fovFrom: 46, fovTo: 44 }),
  // Rizal grins at Azam — two-shot, front 3/4.
  cameraShot({ from: T(BEAT.postMatch - 20), to: T(BEAT.conclusion - 25),
    positionFrom: [27, 1.9, 24], positionTo: [27, 1.85, 21],
    targetFrom: [29, 1.4, 16], targetTo: [29.5, 1.4, 15.5], fovFrom: 40, fovTo: 36 }),
  // Coach with the yellow band — tight front 3/4.
  cameraShot({ from: T(BEAT.conclusion - 25), to: T(BEAT.end),
    positionFrom: [31.2, 1.8, 4], positionTo: [31.5, 1.72, 2.4],
    targetFrom: [33.4, 1.4, -2], targetTo: [33.4, 1.32, -2], fovFrom: 38, fovTo: 32 }),
);

const COACH_AT = [33.4, 0, -2];

const coachArmbandGlance = ({ start, duration = 42 }) => ({ frame, rig, parts }) => {
  const head = parts.head;
  if (!head) return;
  const rest = rig?.userData?.__buluhRestSnapshot?.get(head);
  const baseX = rest?.rotation?.x ?? head.rotation.x;
  const e = frame - start;
  if (e < 0 || e > duration) return;
  let pitch;
  if (e < 14) pitch = 0.38 * smooth(clamp(e / 14, 0, 1));
  else if (e < 28) pitch = 0.38 * (1 - smooth(clamp((e - 14) / 14, 0, 1)));
  else pitch = 0.22 * Math.max(0, Math.sin(Math.PI * clamp((e - 28) / 14, 0, 1)));
  head.rotation.x = baseX + pitch;
};

export const createSecondHalfAndFullTimeScene = (renderer, size) => {
  const goalShake = dampedShake({ startFrame: BEAT.winner, durationFrames: 16, intensity: 0.055, frequency: 3.1, roll: 0.022 });
  const blockShake = dampedShake({ startFrame: BEAT.challenge, durationFrames: 12, intensity: 0.04, frequency: 3.6, roll: 0.016 });
  const shotPunch = impactZoom({ startFrame: BEAT.winner, durationFrames: 10, amount: 4 });

  const buluh = (name, key, setup) => ({
    name, Class: SoccerOutfitApp, outfit: 'soccerRedWhite', scale: 0.96,
    position: [BULUH[key][0], 0, BULUH[key][1]], rotationY: Math.PI,
    setup,
    animate: combineActorPresets(
      athleticIdle({ phaseOffset: key.length * 1.3, breathHz: 0.43 }),
      weightShift({ period: 3.6, amount: 0.04, sway: 0.03, phase: key.length }),
      microGlance({ seed: key.length + 3, every: 3.4, angle: 0.14 }),
    ),
  });
  const rival = (name, key) => ({
    name, Class: SoccerOutfitApp, outfit: 'soccerRedWhite', scale: 0.97,
    position: [RIMBA[key][0], 0, RIMBA[key][1]], rotationY: 0,
    setup: (app) => (key === 'rGK'
      ? applyKeeperKit(app, 'GK', 1, 0xf2c744, 0x1f2937, 0x1f2937)
      : applyRimbaKit(app, 'RIMBA', Number(key.replace('r', '')) || 2)),
    animate: combineActorPresets(
      athleticIdle({ phaseOffset: key.length * 1.7, breathHz: 0.46 }),
      weightShift({ period: 3.9, amount: 0.04, sway: 0.03, phase: key.length }),
      microGlance({ seed: key.length + 9, every: 3.1, angle: 0.16 }),
    ),
  });

  return createStage(renderer, {
    ...size,
    environment: RightFlankPitchApp,
    environmentOptions: { score: [2, 1] },
    grade: (scene, env) => {
      if (env?.characterParts?.scoreboard) env.characterParts.scoreboard.visible = false;
    },
    actors: [
      { name: 'coach', Class: SoccerCoachOutfitApp, outfit: 'navyCoach', scale: 0.96,
        position: COACH_AT, rotationY: -Math.PI / 2,
        setup: (app, { env }) => {
          const hand = app.characterParts?.leftHand;
          if (hand && env) {
            const armband = createArmbandProp(env, { radius: 0.11, height: 0.1 });
            armband.group.position.set(0.02, -0.08, 0.06);
            armband.group.rotation.z = 0.35;
            hand.add(armband.group);
          }
        },
        animate: combineActorPresets(
          athleticIdle({ phaseOffset: 1.1, breathHz: 0.45 }),
          coachTouchlineTalk({ start: L11.start, duration: L11.duration, phaseOffset: 1.1 }),
          talkingUrgent({ side: 'right', start: L15.start, duration: L15.duration, leanTorso: 0.05 }),
          coachArmbandGlance({ start: Math.round(BEAT.conclusion + 10), duration: 42 }),
          headNod({ start: Math.round(BEAT.conclusion + 34), duration: 0.8, repeats: 1, angle: 0.18 }),
          microGlance({ seed: 11, every: 3.4, angle: 0.13 }),
        ) },
      { name: 'azam', Class: AzamApp, outfit: 'matchJersey', scale: 0.96,
        position: [BULUH.azam[0], 0, BULUH.azam[1]], rotationY: Math.PI,
        setup: (app) => { applyBuluhKit(app, 'AZAM', 7); if (app.hairGroup) app.hairGroup.position.y += 0.006; },
        animate: combineActorPresets(
          athleticIdle({ phaseOffset: 1.9 }),
          walkCycle({ speed: 3.4, stride: 0.38, bob: 0.022, start: sec(BEAT.press) }),
          talkingUrgent({ side: 'right', start: L11.start, duration: L11.duration, point: -1.2, leanTorso: 0.1 }),
          talkingUrgent({ side: 'right', start: L06.start, duration: L06.duration, leanTorso: 0.02 }),
          headNod({ start: Math.round(BEAT.fullTime + 20), duration: 0.9, repeats: 2, angle: 0.16 }),
          microGlance({ seed: 7, every: 3.1, angle: 0.14 }),
        ) },
      { name: 'rizal', Class: SoccerOutfitApp, outfit: 'soccerRedWhite', scale: 0.96,
        position: [BULUH.rizal[0], 0, BULUH.rizal[1]], rotationY: 0.3,
        setup: (app) => applyBuluhKit(app, 'RIZAL', 10),
        animate: combineActorPresets(
          athleticIdle({ phaseOffset: 3.4 }),
          walkCycle({ speed: 3.2, stride: 0.36, bob: 0.02, start: sec(BEAT.press) }),
          talkingUrgent({ side: 'right', start: L14.start, duration: L14.duration, leanTorso: 0.04 }),
          headNod({ start: L14.start + 1.2, duration: 0.6, repeats: 1, angle: 0.12 }),
          microGlance({ seed: 21, every: 3.2, angle: 0.16 }),
        ) },
      buluh('bGK', 'bGK', (app) => applyKeeperKit(app, 'GK', 1, 0x22c55e, 0x111827, 0x111827)),
      buluh('b2', 'b2', (app) => applyBuluhKit(app, 'BULUH', 2)),
      buluh('b4', 'b4', (app) => applyBuluhKit(app, 'BULUH', 4)),
      buluh('b6', 'b6', (app) => applyBuluhKit(app, 'BULUH', 6)),
      buluh('b8', 'b8', (app) => applyBuluhKit(app, 'BULUH', 8)),
      buluh('b11', 'b11', (app) => applyBuluhKit(app, 'BULUH', 11)),
      buluh('b9', 'b9', (app) => applyBuluhKit(app, 'BULUH', 9)),
      rival('rGK', 'rGK'),
      rival('r3', 'r3'), rival('r4', 'r4'), rival('r5', 'r5'), rival('r6', 'r6'),
      rival('r7', 'r7'), rival('r8', 'r8'), rival('r9', 'r9'), rival('r10', 'r10'), rival('r11', 'r11'),
      { name: 'referee', Class: SoccerOutfitApp, outfit: 'hulubalangBlackOrange', scale: 0.97,
        position: [-4, 0, 10], rotationY: Math.PI * 0.2,
        setup: (app) => {
          app.changeOutfit('hulubalangBlackOrange');
          app.materials.jerseyStriped.map = null;
          app.materials.jerseyStriped.emissiveMap = null;
          app.materials.jerseyStriped.color.setHex(0x121212);
          app.materials.jerseySolid.color.setHex(0x121212);
          app.setArmbandVisible?.(false);
        },
        animate: combineActorPresets(
          athleticIdle({ phaseOffset: 2.6, breathHz: 0.4 }),
          idleFidget({ seed: 12, every: 4.6, amount: 0.03 }),
        ) },
    ],
    extra: (scene, { env }) => {
      const ball = createMatchBall(env);
      const spray = createTurfSpray(env, [22, 0.08, 26], 12);
      scene.add(ball.group, spray.group);
      return { ball, spray, netShake: createNetShake(env), env };
    },
    dispose: ({ extra }) => {
      extra.ball?.dispose();
      extra.spray?.dispose();
    },
    onFrame: ({ frame, actors, extra }) => {
      actors.forEach((actor) => {
        const moves = MOVES.filter((entry) => entry.name === actor.name && frame >= entry.from && frame <= entry.to);
        const move = moves[moves.length - 1];
        if (!move) return;
        const [x, z] = samplePath(move.keys, frame);
        let px = x;
        let pz = z;
        if (actor.name === 'azam' && frame >= BEAT.challenge && frame <= BEAT.challenge + 14) {
          const rivalNow = samplePath(MOVES.find((m) => m.name === 'r8').keys, frame);
          if (Math.hypot(px - rivalNow[0], pz - rivalNow[1]) < MIN_SEPARATION) {
            px = rivalNow[0] - Math.sqrt(Math.max(0.01, MIN_SEPARATION ** 2 - (pz - rivalNow[1]) ** 2));
          }
        }
        if ((actor.name === 'rizal' || actor.name === 'azam') && frame >= BEAT.postMatch) {
          // Dialogue separation: keep the two stars clear of the nearest Rimba body.
          const rivalNow = samplePath(MOVES.find((m) => m.name === 'r11').keys, Math.min(frame, BEAT.winner + 50));
          const d = Math.hypot(px - rivalNow[0], pz - rivalNow[1]);
          if (d < DIALOGUE_SEPARATION) pz = rivalNow[1] + DIALOGUE_SEPARATION + 0.2;
        }
        actor.rig.position.x = px;
        actor.rig.position.z = pz;
        const prev = samplePath(move.keys, Math.max(move.from, frame - 2));
        if (Math.hypot(x - prev[0], z - prev[1]) > 0.12) {
          actor.rig.rotation.y = Math.atan2(x - prev[0], z - prev[1]);
        }
        if ((actor.name === 'azam' || actor.name === 'rizal') && frame >= BEAT.postMatch) {
          actor.rig.rotation.y = 0.35;
        }
      });

      // Full-time exhaustion: hands to knees, then back up for the exchange.
      if (frame >= BEAT.fullTime && frame < BEAT.postMatch - 10) {
        actors.forEach((actor) => {
          if (['azam', 'rizal', 'b8', 'b11', 'b6'].includes(actor.name)) {
            const t = clamp((frame - BEAT.fullTime) / 14, 0, 1);
            actor.rig.rotation.x = 0.42 * t;
          } else actor.rig.rotation.x = 0;
        });
      } else {
        actors.forEach((actor) => { actor.rig.rotation.x = 0; });
      }

      const [bx, bz, by] = samplePath(BALL, frame);
      if (extra.ball?.group) {
        extra.ball.group.position.set(bx, by, bz);
        extra.ball.group.rotation.z = frame * 0.12;
      }
      extra.spray?.update(frame, BEAT.challenge);
      extra.netShake?.update(frame, [[BEAT.winner, 0.05]]);
      extra.env?.characterParts?.scoreboard?.userData?.setScore?.(2, 1);
    },
    camera: { fov: 44, ease: smooth, keys: CAM },
    postCamera: ({ camera, frame }) => {
      goalShake({ camera, frame });
      blockShake({ camera, frame });
      shotPunch({ camera, frame });
    },
  });
};
