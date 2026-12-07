import * as THREE from 'three';
import { createStage, clamp, lerp, smooth } from '../../scene/stageKit.js';
import { RightFlankPitchApp } from '../../../../environments/right-flank-pitch.js';
import { SoccerCoachOutfitApp } from '../../../../characters/character-coach.js';
import { SoccerOutfitApp } from '../../../../characters/character-soccer.js';
import { AzamApp } from '../../../../characters/character-azam.js';
import { ALL_LINES, BEATS, isTalking } from '../timings.js';
import {
  athleticIdle,
  celebrationJump,
  coachTouchlineTalk,
  combineActorPresets,
  dampedShake,
  headNod,
  headShake,
  impactZoom,
  microGlance,
  talkingUrgent,
  walkCycle,
  weightShift,
} from '../../presets/index.js';
import {
  FPS, actorFocus, applyBuluhKit, applyRefereeKit, applyRimbaKit, applyKeeperKit,
  ballFocus, createMatchBall, createNetShake, createTurfSpray, enforceCameraCorridorClearance,
  enforcePersonalSpace, frameShot, midpointFocus, samplePath,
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
const L05 = line('e12_05');

const local = (id) => ALL_LINES.find((row) => row.id === id).fromFrame - START;
const localEnd = (id) => ALL_LINES.find((row) => row.id === id).toFrame - START;

const BEAT = {
  reveal: 0,
  formation: 192,
  kickoff: localEnd('e12_08') + 20,
  rimbaThreat: local('e12_09') - 110,
  firstGoal: localEnd('e12_09') + 20,
  command: local('e12_05'),
  tackle: localEnd('e12_05') + 6,
  outlet: localEnd('e12_05') + 22,
  equalizer: localEnd('e12_10') + 15,
  celebration: localEnd('e12_10') + 21,
  resetWide: localEnd('e12_10') + 141,
  end: END - START,
};

const MIN_SEPARATION = 0.85;

// Buluh squad: #1 GK, #4, #5, #6, #7 Azam, #9, #10 Rizal, #11. Never #8
// (Karim left the club in Act 1).
const BULUH = {
  bGK: [0, -46], b5: [-18, -30], b4: [-6, -28], b6: [10, -26],
  azam: [18, -22], b11: [20, -8], b9: [8, -5], rizal: [-4, -6],
};
const RIMBA = {
  rGK: [0, 46], r2: [-24, 12], r3: [-18, 28], r4: [-6, 26], r5: [14, 26],
  r7: [20, 18], r8: [4, 14], r10: [-8, 10], r11: [24, 8], r9: [0, 4], r6: [-16, 4],
};

const MOVES = [
  { name: 'rizal', from: 0, to: BEAT.end, keys: [
    [0, [-4, -6]], [BEAT.kickoff, [2, -1]], [BEAT.rimbaThreat, [8, 12]],
    [BEAT.command, [8, 20]], [BEAT.outlet, [10, 24]], [BEAT.outlet + 60, [6, 30]],
    [BEAT.equalizer - 60, [2, 38]], [BEAT.equalizer, [2, 41]], [BEAT.end, [3, 42]],
  ] },
  { name: 'azam', from: 0, to: BEAT.end, keys: [
    [0, [18, -22]], [BEAT.kickoff, [18, -18]], [BEAT.rimbaThreat, [20, -8]],
    [BEAT.command, [20, 4]], [BEAT.tackle - 40, [20, 4.8]], [BEAT.tackle, [20.6, 6.2]],
    [BEAT.outlet, [20, 8]], [BEAT.outlet + 40, [16, 14]], [BEAT.equalizer, [12, 18]],
    [BEAT.celebration - 4, [11, 19]], [BEAT.celebration, [4.6, 43]], [BEAT.end, [4.6, 43]],
  ] },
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
  { name: 'r11', from: BEAT.command, to: BEAT.tackle + 30, keys: [
    [BEAT.command, [22, 16]], [BEAT.tackle - 40, [21, 8]], [BEAT.tackle, [20, 6]], [BEAT.tackle + 30, [19, 4]],
  ] },
  { name: 'rGK', from: BEAT.equalizer - 30, to: BEAT.equalizer + 40, keys: [
    [BEAT.equalizer - 30, [0, 46]], [BEAT.equalizer + 2, [3, 46.8]], [BEAT.equalizer + 40, [4, 46.2]],
  ] },
  { name: 'b9', from: BEAT.equalizer - 40, to: BEAT.end, keys: [
    [BEAT.equalizer - 40, [8, 30]], [BEAT.equalizer, [2, 36]], [BEAT.equalizer + 40, [3, 38]],
  ] },
];

const BALL = [
  [0, 0, 0, 0.14], [BEAT.kickoff - 2, 1.2, -1.2, 0.14],
  [BEAT.kickoff + 8, -2, -4, 0.14], [BEAT.kickoff + 26, -3, -7, 0.2],
  [BEAT.rimbaThreat, 24, 8, 0.14], [BEAT.rimbaThreat + 70, 21, -2, 0.14],
  [local('e12_09') + 60, 16, -20, 0.16], [BEAT.firstGoal - 40, 11, -35, 0.18],
  [BEAT.firstGoal - 6, 5, -43, 0.3], [BEAT.firstGoal, 4.4, -50.5, 0.5],
  [BEAT.firstGoal + 30, 4.4, -51.4, 0.2], [BEAT.command - 1, 4.4, -51.4, 0.2],
  [BEAT.command, 22, 16, 0.14], [BEAT.tackle - 30, 21, 8, 0.14],
  [BEAT.tackle, 20.4, 6.6, 0.16], [BEAT.outlet - 2, 19.6, 8.4, 0.14],
  [BEAT.outlet, 17, 13, 0.3], [BEAT.outlet + 30, 12, 19, 0.4],
  [BEAT.outlet + 60, 8, 26, 0.14], [BEAT.equalizer - 60, 3, 37, 0.14],
  [BEAT.equalizer - 6, 2.2, 41, 0.3], [BEAT.equalizer, 2, 50.6, 0.7],
  [BEAT.equalizer + 30, 2.2, 51.2, 0.2], [BEAT.end, 2.2, 51.2, 0.14],
];

/**
 * Entity-locked shot list. Every focus is a live rig / ball position and
 * every camera position is focus + relative offset, clamped inside the fence.
 */
const SHOTS = [
  // Formation reveal — high wide behind the Buluh goal, both teams readable.
  { from: 0, to: BEAT.formation, focus: ballFocus,
    offsetFrom: [-4, 17, -44], offsetTo: [-2, 10.5, -28], fovFrom: 60, fovTo: 56 },
  // Rizal pre-kickoff — front 3/4, centre circle behind him.
  { from: BEAT.formation, to: 280, focus: (ctx) => actorFocus(ctx.actors, 'rizal'),
    offsetFrom: [4.6, 2.5, -7.0], offsetTo: [4.2, 2.3, -6.4], fovFrom: 44, fovTo: 42 },
  // Kickoff tap — low, locked to the ball.
  { from: 280, to: BEAT.rimbaThreat, focus: ballFocus,
    offsetFrom: [4.5, 1.9, 5.0], offsetTo: [3.8, 1.7, 4.2], fovFrom: 50, fovTo: 46 },
  // Rimba #11 breaks toward the Buluh goal — camera trails the ball-carrier.
  { from: BEAT.rimbaThreat, to: 470, focus: (ctx) => actorFocus(ctx.actors, 'r11'),
    offsetFrom: [4.5, 2.6, -9.0], offsetTo: [2.2, 2.4, -7.5], fovFrom: 52, fovTo: 48 },
  // The 18' finish — touchline 3/4 on the scorer, facing the goal. Static
  // offset (rotate:false) so the GOL! window never lands on a back-of-player
  // rear plaque when the ball-follow yaw turns the subject away.
  { from: 470, to: 600, focus: (ctx) => actorFocus(ctx.actors, 'r11'),
    offsetFrom: [10.5, 3.0, 1.5], offsetTo: [9.5, 2.8, 1.0], fovFrom: 54, fovTo: 52, rotate: false },
  // Restart reaction — hold the same scorer-side angle through the GOL! fade.
  { from: 600, to: BEAT.command, focus: (ctx) => actorFocus(ctx.actors, 'r11'),
    offsetFrom: [9.5, 2.8, 1.0], offsetTo: [9.0, 2.7, 0.8], fovFrom: 52, fovTo: 50, rotate: false },
  // Shot A — 4.5 units ahead of RIMBA 11, looking back at the ball-carrier.
  { from: BEAT.command, to: 660, focus: (ctx) => actorFocus(ctx.actors, 'r11'),
    offsetFrom: [-1.2, 1.4, -4.5], offsetTo: [-1.0, 1.4, -4.5], fovFrom: 48, fovTo: 46 },
  // Shot B — locked front 3/4 on Azam at ~3.4 units while he calls the block.
  { from: 660, to: BEAT.tackle, focus: (ctx) => actorFocus(ctx.actors, 'azam'),
    offsetFrom: [1.8, 1.75, -4.2], offsetTo: [1.6, 1.7, -3.8], fovFrom: 40, fovTo: 36 },
  // Shot C — block + outlet, midpoint of Azam and the ball, >=0.85 separation.
  { from: BEAT.tackle, to: BEAT.outlet + 40, focus: (ctx) => midpointFocus(
    actorFocus(ctx.actors, 'azam'), ballFocus(ctx.extra)),
    offsetFrom: [5.2, 1.8, -5.8], offsetTo: [5.0, 1.7, -5.2], fovFrom: 48, fovTo: 46 },
  // Equaliser build — camera trails the ball through midfield.
  { from: BEAT.outlet + 40, to: BEAT.equalizer - 60, focus: ballFocus,
    offsetFrom: [6.5, 2.2, -7.5], offsetTo: [7.5, 2.3, -7.0], fovFrom: 50, fovTo: 50 },
  // Shot D — Rizal strikes; Rizal, diving GK and the +Z net are visible.
  { from: BEAT.equalizer - 60, to: BEAT.celebration, focus: (ctx) => actorFocus(ctx.actors, 'rizal'),
    offsetFrom: [10.5, 3.0, 9.5], offsetTo: [10, 2.9, 9.0], fovFrom: 57, fovTo: 55 },
  // 2.5s two-shot celebration (replaces the old frozen GK stare).
  { from: BEAT.celebration, to: BEAT.resetWide, focus: (ctx) => midpointFocus(
    actorFocus(ctx.actors, 'rizal'), actorFocus(ctx.actors, 'azam')),
    offsetFrom: [6.2, 2.0, -7.2], offsetTo: [6.0, 1.95, -7.0], fovFrom: 46, fovTo: 44 },
  // Reset wide — both scorers and the goal remain in frame.
  { from: BEAT.resetWide, to: BEAT.end, focus: (ctx) => midpointFocus(
    actorFocus(ctx.actors, 'rizal'), actorFocus(ctx.actors, 'azam')),
    offsetFrom: [-7, 9, -15], offsetTo: [-6.5, 8.5, -14], fovFrom: 54, fovTo: 52 },
];

const COACH_AT = [33.2, 0, -2];

export const createKickoffAndFirstHalfScene = (renderer, size) => {
  const blockShake = dampedShake({ startFrame: BEAT.tackle, durationFrames: 16, intensity: 0.05, frequency: 3.2, roll: 0.022 });
  const kickShake = dampedShake({ startFrame: BEAT.outlet, durationFrames: 10, intensity: 0.04, frequency: 4, roll: 0.012 });
  const goalShake = dampedShake({ startFrame: BEAT.firstGoal, durationFrames: 14, intensity: 0.05, frequency: 3, roll: 0.02 });
  const goalShake2 = dampedShake({ startFrame: BEAT.equalizer, durationFrames: 14, intensity: 0.055, frequency: 3, roll: 0.022 });
  const microImpact = dampedShake({ startFrame: BEAT.tackle, durationFrames: 2, intensity: 0.018, frequency: 6, roll: 0.008 });
  const kickPunch = impactZoom({ startFrame: BEAT.outlet, durationFrames: 10, amount: 3.5 });
  const goalPunch = impactZoom({ startFrame: BEAT.firstGoal, durationFrames: 10, amount: 4 });
  const goalPunch2 = impactZoom({ startFrame: BEAT.equalizer, durationFrames: 10, amount: 4 });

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
          celebrationJump({ start: sec(BEAT.celebration) + 0.15, duration: 1.1, height: 0.26, repeats: 1 }),
          microGlance({ seed: 7, every: 3.1, angle: 0.14 }),
        ) },
      { name: 'rizal', Class: SoccerOutfitApp, outfit: 'soccerRedWhite', scale: 0.96,
        position: [BULUH.rizal[0], 0, BULUH.rizal[1]], rotationY: 0.2,
        setup: (app) => applyBuluhKit(app, 'RIZAL', 10),
        animate: combineActorPresets(
          athleticIdle({ phaseOffset: 3.4 }),
          talkingUrgent({ side: 'right', start: L08.start, duration: L08.duration, leanTorso: 0.06 }),
          headNod({ start: L08.start + 0.5, duration: 0.7, repeats: 1, angle: 0.14 }),
          celebrationJump({ start: sec(BEAT.celebration) + 0.05, duration: 1.1, height: 0.3, repeats: 1 }),
          microGlance({ seed: 21, every: 3.2, angle: 0.16 }),
        ) },
      outfield('bGK', 'bGK', (app) => applyKeeperKit(app, 'GK', 1, 0x22c55e, 0x111827, 0x111827)),
      outfield('b5', 'b5', (app) => applyBuluhKit(app, '', 5)),
      outfield('b4', 'b4', (app) => applyBuluhKit(app, '', 4)),
      outfield('b6', 'b6', (app) => applyBuluhKit(app, '', 6)),
      outfield('b11', 'b11', (app) => applyBuluhKit(app, '', 11)),
      outfield('b9', 'b9', (app) => applyBuluhKit(app, 'ARIF', 9)),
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
      const shadowGeo = new THREE.CircleGeometry(0.18, 16);
      const shadowMat = env.createStdMaterial(0x000000, { roughness: 1, transparent: true, opacity: 0.35 });
      const ballShadow = new THREE.Mesh(shadowGeo, shadowMat);
      ballShadow.rotation.x = -Math.PI / 2;
      scene.add(ball.group, spray.group, ballShadow);
      return { ball, spray, ballShadow, netShake: createNetShake(env) };
    },
    dispose: ({ extra }) => {
      extra.ball?.dispose();
      extra.spray?.dispose();
      if (extra.ballShadow) { extra.ballShadow.geometry?.dispose(); extra.ballShadow.material?.dispose(); extra.ballShadow.parent?.remove(extra.ballShadow); }
    },
    onFrame: ({ frame, actors, extra }) => {
      const coachActor1 = actors.find((a) => a.name === 'coach');
      if (coachActor1?.rig?.position) {
        coachActor1.rig.position.set(33.2, 0, -2);
        coachActor1.rig.rotation.y = -Math.PI / 2;
      }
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
      });
      if (frame >= BEAT.celebration) {
        // Choreographed fist-bump two-shot: both scorers meet in front of the net.
        const rizalActor = actors.find((a) => a.name === 'rizal');
        const azamActor = actors.find((a) => a.name === 'azam');
        if (rizalActor) {
          rizalActor.rig.position.x = 3.0;
          rizalActor.rig.position.z = 42.2;
          rizalActor.rig.rotation.y = 0.52;
        }
        if (azamActor) {
          azamActor.rig.position.x = 4.6;
          azamActor.rig.position.z = 42.8;
          azamActor.rig.rotation.y = 0.32;
        }
      }
      if (frame >= BEAT.firstGoal - 30 && frame < BEAT.command - 15) {
        const keeper = actors.find((a) => a.name === 'bGK');
        if (keeper) keeper.rig.rotation.z = clamp((frame - BEAT.firstGoal + 30) / 24, 0, 1) * -0.9;
      }

      // Pairwise personal space.
      const globalFrame = frame + START;
      const personalMin = (globalFrame >= 738 && globalFrame <= 962) ? 1.20 : 0.88;
      enforcePersonalSpace(actors, personalMin);

      // Off-ball actors orient toward the ball.
      const [bx0, bz0] = samplePath(BALL, frame);
      actors.forEach((actor) => {
        if (actor.name === 'azam' || actor.name === 'rizal') return;
        const hasMove = MOVES.some((m) => m.name === actor.name && frame >= m.from && frame <= m.to);
        if (hasMove) return;
        const dx = bx0 - actor.rig.position.x;
        const dz = bz0 - actor.rig.position.z;
        const target = Math.atan2(dx, dz);
        actor.rig.rotation.y += (target - actor.rig.rotation.y) * 0.12;
      });

      // Camera corridor solver.
      const shot = SHOTS.find((entry) => frame >= entry.from && frame < entry.to) ?? SHOTS[SHOTS.length - 1];
      const focus = (shot.focus && typeof shot.focus === 'function') ? shot.focus({ actors, extra }) : (shot.focus ?? { x: 0, y: 0, z: 0 });
      const fk = smooth(clamp((frame - shot.from) / Math.max(1, shot.to - shot.from), 0, 1));
      const fromOff = shot.offsetFrom ?? shot.offset ?? [0, 1.9, 4.5];
      const toOff = shot.offsetTo ?? fromOff;
      const off = fromOff.map((v, i) => lerp(v, toOff[i], fk));
      const cameraPos = { x: (focus?.x ?? 0) + off[0], y: (focus?.y ?? 0) + off[1], z: (focus?.z ?? 0) + off[2] };
      const lookTarget = { x: focus?.x ?? 0, y: (focus?.y ?? 0) + 1.1, z: focus?.z ?? 0 };
      enforceCameraCorridorClearance(cameraPos, lookTarget, actors, ['azam', 'rizal'], 2.25);

      // Pin speaking actors to the camera for the duration of their line.
      const globalFrameK = frame + START;
      const rizalActorK = actors.find((a) => a.name === 'rizal');
      const azamActorK = actors.find((a) => a.name === 'azam');
      if (rizalActorK && isTalking(globalFrameK, 'rizal')) {
        rizalActorK.rig.rotation.y = Math.atan2(cameraPos.x - rizalActorK.rig.position.x, cameraPos.z - rizalActorK.rig.position.z);
      }
      if (azamActorK && isTalking(globalFrameK, 'azam')) {
        azamActorK.rig.rotation.y = Math.atan2(cameraPos.x - azamActorK.rig.position.x, cameraPos.z - azamActorK.rig.position.z);
      }

      const [bx, bz, by] = samplePath(BALL, frame);
      if (extra.ball?.group) {
        const prev = extra.ballPrev ?? [bx, bz, by];
        const movedX = bx - prev[0];
        const movedZ = bz - prev[2];
        const r = 0.13;
        extra.ball.group.rotation.x += movedZ / r;
        extra.ball.group.rotation.z -= movedX / r;
        extra.ball.group.position.set(bx, by, bz);
        extra.ballPrev = [bx, bz, by];
      }
      if (extra.ballShadow) {
        extra.ballShadow.position.set(bx, 0.015, bz);
        const h = Math.max(0, by);
        const s = 1 / (1 + h * 2);
        extra.ballShadow.scale.setScalar(0.6 + 0.4 * s);
        extra.ballShadow.material.opacity = 0.35 / (1 + h * 1.5);
        extra.ballShadow.visible = h <= 0.32;
      }
      if (extra.spray?.group) {
        const [ix, , iz] = samplePath(BALL, BEAT.tackle);
        extra.spray.group.position.set(ix, 0.08, iz);
      }
      extra.spray?.update(frame, BEAT.tackle);
      extra.netShake?.update(frame, [[BEAT.firstGoal, 0.04], [BEAT.equalizer, 0.05], [BEAT.firstGoal + 3, 0.05], [BEAT.equalizer + 3, 0.05]]);
    },
    // Placeholder only: postCamera re-derives the position from the rigs every frame.
    camera: { fov: 46, ease: smooth, keys: [[0, [0, 3, -20], [0, 1.1, 0], 46]] },
    postCamera: ({ camera, frame, actors, extra }) => {
      const shot = SHOTS.find((entry) => frame >= entry.from && frame < entry.to) ?? SHOTS[SHOTS.length - 1];
      frameShot(camera, shot, frame, { actors, extra });
      blockShake({ camera, frame });
      kickShake({ camera, frame });
      goalShake({ camera, frame });
      goalShake2({ camera, frame });
      microImpact({ camera, frame });
      kickPunch({ camera, frame });
      goalPunch({ camera, frame });
      goalPunch2({ camera, frame });
      camera.position.y = Math.max(1.35, camera.position.y);
    },
  });
};
