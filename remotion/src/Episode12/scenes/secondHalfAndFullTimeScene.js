import { createStage, clamp, smooth } from '../../scene/stageKit.js';
import { RightFlankPitchApp } from '../../../../environments/right-flank-pitch.js';
import { createArmbandProp } from '../../../../environments/armband.js';
import { SoccerCoachOutfitApp } from '../../../../characters/character-coach.js';
import { SoccerOutfitApp } from '../../../../characters/character-soccer.js';
import { AzamApp } from '../../../../characters/character-azam.js';
import { ALL_LINES, BEATS } from '../timings.js';
import {
  athleticIdle,
  celebrationJump,
  coachTouchlineTalk,
  combineActorPresets,
  dampedShake,
  headNod,
  idleFidget,
  impactZoom,
  microGlance,
  talkingUrgent,
  walkCycle,
  weightShift,
} from '../../presets/index.js';
import {
  FPS, actorFocus, applyBuluhKit, applyRimbaKit, applyKeeperKit, ballFocus,
  createMatchBall, createNetShake, createTurfSpray, frameShot, midpointFocus,
  samplePath,
} from './matchShared.js';

const START = BEATS.secondHalf;
export const SECOND_HALF_SCENE_START = START;
const END = BEATS.endCard;
const sec = (frames) => frames / FPS;
const local = (id) => ALL_LINES.find((row) => row.id === id).fromFrame - START;
const localEnd = (id) => ALL_LINES.find((row) => row.id === id).toFrame - START;

const L11 = { start: sec(local('e12_11')), duration: sec(localEnd('e12_11') - local('e12_11') + 10) };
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
  cutback: WINNER - 24,
  winner: WINNER,
  celebration: WINNER + 15,
  finalStand: WINNER + 90,
  fullTime: BEATS.fullTime - START,
  postMatch: local('e12_14'),
  azamLine: local('e12_06'),
  conclusion: local('e12_15'),
  end: END - START,
};

const MIN_SEPARATION = 0.9;

// Buluh squad: #1 GK, #4, #5, #6, #7 Azam, #9, #10 Rizal, #11. No #8.
const BULUH = {
  bGK: [0, -46], b5: [2, 6], b4: [-6, -24], b6: [8, -18],
  azam: [24, 16], b11: [-18, 10], b9: [6, 32], rizal: [15, 26],
};
const RIMBA = {
  rGK: [0, 46], r3: [-16, 30], r4: [2, 28], r5: [18, 28],
  r7: [26, 12], r8: [12, 18], r11: [26, 22], r9: [4, 38], r10: [-6, 20], r6: [-20, 16],
};

const MOVES = [
  { name: 'azam', from: BEAT.press, to: BEAT.finalStand, keys: [
    [BEAT.press, [24, 16]], [BEAT.challenge, [25, 24]], [BEAT.oneTwo, [20, 30]],
    [BEAT.overlap - 40, [26, 34]], [BEAT.overlap, [29, 40]], [BEAT.winner - 30, [29, 46]],
    [BEAT.winner, [27, 47]], [BEAT.celebration, [7, 43]], [BEAT.finalStand - 1, [5, 43]],
  ] },
  { name: 'rizal', from: BEAT.press, to: BEAT.finalStand, keys: [
    [BEAT.press, [15, 26]], [BEAT.challenge, [14, 30]], [BEAT.oneTwo, [16, 34]],
    [BEAT.overlap - 40, [8, 38]], [BEAT.winner - 30, [4, 41]], [BEAT.winner, [3, 41]],
    [BEAT.celebration, [3.5, 42.2]], [BEAT.finalStand - 1, [3.5, 42.2]],
  ] },
  { name: 'r8', from: BEAT.press, to: BEAT.challenge + 40, keys: [
    [BEAT.press, [12, 18]], [BEAT.challenge, [22, 26]], [BEAT.challenge + 40, [24, 22]],
  ] },
  { name: 'r11', from: BEAT.overlap - 30, to: BEAT.celebration, keys: [
    [BEAT.overlap - 30, [26, 22]], [BEAT.winner, [24, 32]], [BEAT.celebration, [22, 35]],
  ] },
  { name: 'b9', from: BEAT.overlap, to: BEAT.celebration, keys: [
    [BEAT.overlap, [6, 32]], [BEAT.winner, [5, 38]], [BEAT.celebration, [6, 40]],
  ] },
  { name: 'rGK', from: BEAT.winner - 20, to: BEAT.winner + 30, keys: [
    [BEAT.winner - 20, [0, 46]], [BEAT.winner + 2, [3, 46.8]], [BEAT.winner + 30, [4, 46.2]],
  ] },
  // 90+2 final stand — montage cut repositions everyone in the Buluh box.
  { name: 'azam', from: BEAT.finalStand, to: BEAT.fullTime, keys: [
    [BEAT.finalStand, [14, -30]], [BEAT.finalStand + 20, [18, -34]], [BEAT.fullTime, [16, -28]],
  ] },
  { name: 'r11', from: BEAT.finalStand, to: BEAT.fullTime, keys: [
    [BEAT.finalStand, [18, -34]], [BEAT.finalStand + 40, [12, -40]], [BEAT.fullTime, [10, -43]],
  ] },
  // Full time / post-match staging by the touchline — both speakers stay on
  // screen together and Azam can look across to Coach at x = 33.4.
  { name: 'azam', from: BEAT.fullTime, to: BEAT.end, keys: [
    [BEAT.fullTime, [28.5, 9]], [BEAT.postMatch, [28.5, 9.2]],
    [BEAT.conclusion, [28.5, 9.2]], [BEAT.end, [28.5, 9.2]],
  ] },
  { name: 'rizal', from: BEAT.fullTime, to: BEAT.end, keys: [
    [BEAT.fullTime, [27.2, 10.4]], [BEAT.postMatch, [27.0, 10.6]],
    [BEAT.conclusion, [27.0, 10.6]], [BEAT.end, [27.0, 10.6]],
  ] },
];

const BALL = [
  [0, 22, 18, 0.14], [BEAT.press, 24, 24, 0.14], [BEAT.challenge, 24, 25, 0.16],
  [BEAT.challenge + 8, 24.4, 25.4, 0.16], [BEAT.oneTwo, 22, 30, 0.14],
  [BEAT.oneTwo + 30, 26, 36, 0.14], [BEAT.overlap - 40, 28, 39, 0.14],
  [BEAT.overlap, 29, 42, 0.14], [BEAT.cutback, 29, 47, 0.14],
  [BEAT.winner - 8, 4, 42, 0.22], [BEAT.winner, 3, 50.6, 0.55],
  [BEAT.winner + 30, 3.2, 51.3, 0.2], [BEAT.finalStand, 18, -34, 0.3],
  [BEAT.finalStand + 20, 16, -38, 0.3], [BEAT.finalStand + 49, 16, -30, 0.3],
  [BEAT.finalStand + 59, 14, -18, 2.6], [BEAT.fullTime, 6, 4, 1.4],
  [BEAT.end, 6, 4, 1.4],
];

/**
 * Entity-locked shot list. Focus is always a live rig / ball position; the
 * camera is focus + relative offset and is fence-clamped in matchShared.
 */
const SHOTS = [
  // 2H kick-off — high wide behind the Buluh half.
  { from: 0, to: BEAT.press, focus: (ctx) => midpointFocus(
    actorFocus(ctx.actors, 'azam'), actorFocus(ctx.actors, 'rizal')),
    offsetFrom: [-9, 17, -66], offsetTo: [-7, 14, -55], fovFrom: 60, fovTo: 56 },
  // Shot A — front 3/4 on Azam barking the line up.
  { from: BEAT.press, to: BEAT.challenge, focus: (ctx) => actorFocus(ctx.actors, 'azam'),
    offsetFrom: [3.0, 1.45, 4.4], offsetTo: [2.6, 1.35, 4.0], fovFrom: 44, fovTo: 40 },
  // Shot B — camera runs alongside Azam and the ball.
  { from: BEAT.challenge, to: BEAT.oneTwo + 30, focus: (ctx) => midpointFocus(
    actorFocus(ctx.actors, 'azam'), ballFocus(ctx.extra)),
    offsetFrom: [4.8, 1.9, 2.4], offsetTo: [4.6, 1.9, 1.6], fovFrom: 46, fovTo: 46 },
  // Overlap down the right — no empty-grass panning.
  { from: BEAT.oneTwo + 30, to: BEAT.overlap, focus: (ctx) => midpointFocus(
    actorFocus(ctx.actors, 'azam'), ballFocus(ctx.extra)),
    offsetFrom: [4.6, 2.0, -2.0], offsetTo: [4.4, 2.0, -1.4], fovFrom: 48, fovTo: 46 },
  // Byline cutback — camera trails Azam toward the goal.
  { from: BEAT.overlap, to: BEAT.cutback, focus: (ctx) => actorFocus(ctx.actors, 'azam'),
    offsetFrom: [3.6, 1.7, -4.6], offsetTo: [3.4, 1.7, -4.2], fovFrom: 46, fovTo: 44 },
  // Winning strike — Rizal, diving keeper and the 3D net in frame.
  { from: BEAT.cutback, to: BEAT.celebration, focus: (ctx) => actorFocus(ctx.actors, 'rizal'),
    offsetFrom: [8.6, 2.3, -8.2], offsetTo: [8.4, 2.3, -7.8], fovFrom: 54, fovTo: 52 },
  // 2s two-shot celebration.
  { from: BEAT.celebration, to: BEAT.finalStand, focus: (ctx) => midpointFocus(
    actorFocus(ctx.actors, 'rizal'), actorFocus(ctx.actors, 'azam')),
    offsetFrom: [6.0, 2.0, 7.2], offsetTo: [5.8, 1.95, 6.8], fovFrom: 46, fovTo: 44 },
  // 90+2 — Azam steps in front of the Rimba attacker and clears.
  { from: BEAT.finalStand, to: BEAT.fullTime, focus: (ctx) => midpointFocus(
    actorFocus(ctx.actors, 'azam'), actorFocus(ctx.actors, 'r11')),
    offsetFrom: [4.6, 1.8, 6.2], offsetTo: [4.4, 1.8, 5.8], fovFrom: 50, fovTo: 48 },
  // Full time — exhausted two-shot, HUD exits before the banter begins.
  { from: BEAT.fullTime, to: BEAT.postMatch, focus: (ctx) => midpointFocus(
    actorFocus(ctx.actors, 'azam'), actorFocus(ctx.actors, 'rizal')),
    offsetFrom: [3.6, 2.4, 7.0], offsetTo: [3.2, 2.2, 6.4], fovFrom: 48, fovTo: 46 },
  // Rizal's post-match line — medium front 3/4 two-shot.
  { from: BEAT.postMatch, to: BEAT.azamLine, focus: (ctx) => midpointFocus(
    actorFocus(ctx.actors, 'azam'), actorFocus(ctx.actors, 'rizal')),
    offsetFrom: [3.0, 1.75, 4.8], offsetTo: [2.9, 1.72, 4.6], fovFrom: 44, fovTo: 42 },
  // Azam's breather — clean close-up, looking across to Coach.
  { from: BEAT.azamLine, to: BEAT.conclusion - 17, focus: (ctx) => actorFocus(ctx.actors, 'azam'),
    offsetFrom: [2.0, 2.0, -4.8], offsetTo: [1.9, 1.95, -4.6], fovFrom: 42, fovTo: 38 },
  // Coach + yellow band conclusion — front 3/4, unobstructed.
  { from: BEAT.conclusion - 17, to: BEAT.end, focus: (ctx) => actorFocus(ctx.actors, 'coach'),
    offsetFrom: [-4.4, 1.85, 3.4], offsetTo: [-3.6, 1.7, 2.6], fovFrom: 38, fovTo: 33 },
];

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
          celebrationJump({ start: sec(BEAT.celebration) + 0.1, duration: 1.0, height: 0.28, repeats: 1 }),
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
          celebrationJump({ start: sec(BEAT.celebration) + 0.05, duration: 1.0, height: 0.3, repeats: 1 }),
          microGlance({ seed: 21, every: 3.2, angle: 0.16 }),
        ) },
      buluh('bGK', 'bGK', (app) => applyKeeperKit(app, 'GK', 1, 0x22c55e, 0x111827, 0x111827)),
      buluh('b5', 'b5', (app) => applyBuluhKit(app, 'BULUH', 5)),
      buluh('b4', 'b4', (app) => applyBuluhKit(app, 'BULUH', 4)),
      buluh('b6', 'b6', (app) => applyBuluhKit(app, 'BULUH', 6)),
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
        actor.rig.position.x = px;
        actor.rig.position.z = pz;
        const prev = samplePath(move.keys, Math.max(move.from, frame - 2));
        if (Math.hypot(x - prev[0], z - prev[1]) > 0.12) {
          actor.rig.rotation.y = Math.atan2(x - prev[0], z - prev[1]);
        }
      });

      // Celebration is a staged two-shot at the +Z net.
      if (frame >= BEAT.celebration && frame < BEAT.finalStand) {
        const rizalActor = actors.find((a) => a.name === 'rizal');
        const azamActor = actors.find((a) => a.name === 'azam');
        if (rizalActor) {
          rizalActor.rig.position.x = 3.5;
          rizalActor.rig.position.z = 42.2;
          rizalActor.rig.rotation.y = 0.5;
        }
        if (azamActor) {
          azamActor.rig.position.x = 5.0;
          azamActor.rig.position.z = 42.8;
          azamActor.rig.rotation.y = 0.28;
        }
      }

      // Full-time exhaustion: hands to knees, then back up for the exchange.
      if (frame >= BEAT.fullTime && frame < BEAT.postMatch - 10) {
        actors.forEach((actor) => {
          if (['azam', 'rizal', 'b5', 'b11', 'b6'].includes(actor.name)) {
            const t = clamp((frame - BEAT.fullTime) / 14, 0, 1);
            actor.rig.rotation.x = 0.42 * t;
          } else actor.rig.rotation.x = 0;
        });
      } else {
        actors.forEach((actor) => { actor.rig.rotation.x = 0; });
      }

      // Post-match staging: both speakers face the camera; Azam turns to Coach
      // for his own line (e12_06).
      const azamActor = actors.find((a) => a.name === 'azam');
      const rizalActor = actors.find((a) => a.name === 'rizal');
      if (frame >= BEAT.fullTime) {
        if (azamActor) azamActor.rig.rotation.y = frame >= BEAT.azamLine ? 2.72 : 0.42;
        if (rizalActor) rizalActor.rig.rotation.y = frame >= BEAT.postMatch ? 0.75 : 0.45;
      }

      const [bx, bz, by] = samplePath(BALL, frame);
      if (extra.ball?.group) {
        extra.ball.group.position.set(bx, by, bz);
        extra.ball.group.rotation.z = frame * 0.12;
      }
      if (extra.spray?.group) {
        const [ix, , iz] = samplePath(BALL, BEAT.challenge);
        extra.spray.group.position.set(ix, 0.08, iz);
      }
      extra.spray?.update(frame, BEAT.challenge);
      extra.netShake?.update(frame, [[BEAT.winner, 0.05]]);
      extra.env?.characterParts?.scoreboard?.userData?.setScore?.(2, 1);
    },
    // Placeholder only: postCamera re-derives the position from the rigs every frame.
    camera: { fov: 44, ease: smooth, keys: [[0, [0, 3, -20], [0, 1.1, 0], 44]] },
    postCamera: ({ camera, frame, actors, extra }) => {
      const shot = SHOTS.find((entry) => frame >= entry.from && frame < entry.to) ?? SHOTS[SHOTS.length - 1];
      frameShot(camera, shot, frame, { actors, extra });
      goalShake({ camera, frame });
      blockShake({ camera, frame });
      shotPunch({ camera, frame });
      camera.position.y = Math.max(1.35, camera.position.y);
    },
  });
};
