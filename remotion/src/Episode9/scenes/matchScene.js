import * as THREE from 'three';
import { createStage, clamp, lerp, smooth } from '../../scene/stageKit.js';
import { StadiumApp } from '../../../../environments/stadium.js';
import { SoccerCoachOutfitApp } from '../../../../characters/character-coach.js';
import { SoccerOutfitApp } from '../../../../characters/character-soccer.js';
import { AzamApp } from '../../../../characters/character-azam.js';
import { createClubKitTexture } from '../../../../characters/core/kits.js';
import { ALL_LINES, BEATS, SCORES } from '../timings.js';
import {
  athleticIdle,
  cameraShot,
  celebrationJump,
  combineActorPresets,
  coachTouchlineTalk,
  crowdWave,
  cutFlashEnvelope,
  dejectedHeadHang,
  disappointedSlump,
  dampedShake,
  doubleHandGesture,
  facepalm,
  headNod,
  headShake,
  headTurn,
  handheldDrift,
  impactZoom,
  idleFidget,
  leanIn,
  microGlance,
  revealProgress,
  shoulderShrug,
  stitchKeys,
  surpriseFlinch,
  talkingUrgent,
  victoryPump,
  walkCycle,
} from '../../presets/index.js';

const FPS = 30;
const sec = (frames) => frames / FPS;
/** Cut boundary just under the frame so `sampleKeys` flips exactly on it. */
const T = (frames) => (frames - 0.01) / FPS;

/** Gesture windows come straight from the measured audio script. */
const win = (id) => {
  const line = ALL_LINES.find((entry) => entry.id === id);
  if (!line) throw new Error(`Episode 9: unknown line ${id}`);
  return { start: sec(line.fromFrame), duration: sec(line.toFrame - line.fromFrame + 6) };
};

/** `walkCycle` has no end time: run it only while the world path moves. */
const runDuring = (spans, opts) => {
  const run = walkCycle(opts);
  const park = walkCycle({ ...opts, start: 1e9 });
  return (context) => (
    spans.some(([from, to]) => context.frame >= from && context.frame <= to)
      ? run(context)
      : park(context)
  );
};

const COACH_AT = [-30.5, 0, -12];
const P = (x, z, rot = 0) => ({ x, z, rot });

/* ------------------------------------------------------------------ *
 * Cast + pitch coordinates. Buluh defend the z = -50 goal and attack
 * the z = +50 goal (same geometry as Episode 8). Pitch is 64m x 100m.
 * ------------------------------------------------------------------ */
const STAGE = {
  // 0-118 | hook: Azam plays the familiar pass, Gading #4 reads it and runs.
  s1a: {
    coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
    azam: P(-6, -14, 0.18),
    rizal: P(5, -9, -0.12),
    gadingCaptain: P(0.5, -12, Math.PI),
    gadingWinger: P(10, -6, Math.PI),
    buluhRunner: P(-15, -17, 0.2),
    buluhKeeper: P(0, -48.5, 0),
    gadingKeeper: P(0, 48.5, Math.PI),
  },
  // 119-207 | coach on the west touchline.
  s1b: {
    coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
    azam: P(-20, -10, 0.6),
    rizal: P(-26.2, -3.8, -Math.PI / 2),
    gadingCaptain: P(18, -10, 0),
    gadingWinger: P(22, -4, 0),
    buluhRunner: P(-26.8, -20, -Math.PI / 2),
    buluhKeeper: P(0, -48.5, 0),
    gadingKeeper: P(0, 48.5, Math.PI),
  },
  // 208-314 | Gading keep the ball patiently; Buluh look small under pressure.
  s2: {
    coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
    azam: P(-8, -30, 0.2),
    rizal: P(2, -26, -2.1),
    gadingCaptain: P(1.5, -34, Math.PI),
    gadingWinger: P(9, -30, Math.PI),
    buluhRunner: P(-14, -28, 0.4),
    buluhKeeper: P(0, -48.5, 0),
    gadingKeeper: P(0, 48.5, Math.PI),
  },
  // 315-409 | the Gading captain, low-angle: calm and deliberate.
  s2b: {
    coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
    azam: P(-6, -30, 0.4),
    rizal: P(3, -26, -2.1),
    gadingCaptain: P(0, -36, Math.PI),
    gadingWinger: P(11, -30, Math.PI),
    buluhRunner: P(-14, -28, 0.4),
    buluhKeeper: P(0, -48.5, 0),
    gadingKeeper: P(0, 48.5, Math.PI),
  },
  // 410-781 | impromptu training drill on the same pitch. Gading stand down.
  s3: {
    coach: P(-2, -6, Math.PI / 2),
    azam: P(-3.5, 2.0, -0.45),
    rizal: P(3.0, 1.4, -0.6),
    gadingCaptain: P(26, -40, Math.PI),
    gadingWinger: P(30, -44, Math.PI),
    buluhRunner: P(0.4, -1.2, -0.4),
    buluhKeeper: P(0, -48.5, 0),
    gadingKeeper: P(0, 48.5, Math.PI),
  },
  // 782-872 | goals montage: 0-1 at 792, 1-1 at 840.
  s4: {
    coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
    azam: P(-5, -34, 0.2),
    rizal: P(2, -29, -2.1),
    gadingCaptain: P(0.8, -36.5, Math.PI),
    gadingWinger: P(8, -30, Math.PI),
    buluhRunner: P(-14, -33, 0.3),
    buluhKeeper: P(0, -48.5, 0),
    gadingKeeper: P(0, 48.5, Math.PI),
  },
  // 873-956 | Azam takes the blame before the second corner.
  s4b: {
    coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
    azam: P(-1.4, 1.0, -0.45),
    rizal: P(1.6, 0.6, -0.7),
    gadingCaptain: P(14, -10, 2.3),
    gadingWinger: P(18, -6, 2.2),
    buluhRunner: P(-0.2, -1.0, -0.45),
    buluhKeeper: P(0, -48.5, 0),
    gadingKeeper: P(0, 48.5, Math.PI),
  },
  // 957-1127 | drained centre-circle debrief, then the closing wide.
  s5: {
    coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
    azam: P(-1.2, 1.0, -0.45),
    rizal: P(1.2, 0.6, -0.7),
    gadingCaptain: P(16, -12, 2.4),
    gadingWinger: P(-18, -8, -2.2),
    buluhRunner: P(-0.2, -1.0, -0.45),
    buluhKeeper: P(2.0, -1.5, -0.6),
    gadingKeeper: P(0, 48.5, Math.PI),
  },
};

const stageFor = (frame) => {
  if (frame < 119) return STAGE.s1a;
  if (frame < 208) return STAGE.s1b;
  if (frame < 315) return STAGE.s2;
  if (frame < 410) return STAGE.s2b;
  if (frame < 782) return STAGE.s3;
  if (frame < 873) return STAGE.s4;
  if (frame < 957) return STAGE.s4b;
  return STAGE.s5;
};

/** World paths (metres) layered over the static stage; same spans drive the leg cycle. */
const MOVES = [
  { name: 'azam', from: 0, to: 119, keys: [[0, [-6, -14]], [119, [-4, -19]]] },
  { name: 'rizal', from: 0, to: 119, keys: [[0, [5, -9]], [119, [9, -13]]] },
  { name: 'gadingCaptain', from: 0, to: 119, keys: [[0, [0.5, -12]], [119, [-5, -18]]] },
  { name: 'gadingWinger', from: 0, to: 119, keys: [[0, [10, -6]], [119, [5, -12]]] },
  { name: 'buluhRunner', from: 0, to: 119, keys: [[0, [-15, -17]], [119, [-11, -23]]] },
];

const sampleMove = (keys, frame) => {
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, p0] = keys[i];
    const [f1, p1] = keys[i + 1];
    if (frame <= f1) {
      const k = smooth(clamp((frame - f0) / Math.max(1, f1 - f0), 0, 1));
      return { x: lerp(p0[0], p1[0], k), z: lerp(p0[1], p1[1], k), dx: p1[0] - p0[0], dz: p1[1] - p0[1] };
    }
  }
  const last = keys[keys.length - 1];
  return { x: last[1][0], z: last[1][1], dx: 0, dz: 0 };
};

/* Kits ---------------------------------------------------------------- */
const gadingKit = (app, number) => {
  app.changeOutfit('soccerRedWhite');
  const texture = createClubKitTexture('menara-gading');
  app.materials.jerseyStriped.map = texture;
  app.materials.jerseyStriped.emissiveMap = texture;
  app.materials.jerseyStriped.needsUpdate = true;
  app.materials.jerseySolid.color.setHex(0xf3efe2);
  app.materials.jerseySolid.emissive?.setHex(0xf3efe2);
  app.materials.shorts.color.setHex(0x1e3a6e);
  app.materials.shorts.emissive?.setHex(0x1e3a6e);
  app.setArmbandVisible(false);
  app.setBootsVisible(true);
  app.setPlayerPrint('MGADING', number);
};

const buluhKeeperKit = (app) => {
  app.changeOutfit('awayBlueWhite');
  app.setPlayerPrint('BULUH', 1);
  app.setArmbandVisible(false);
};

const gadingKeeperKit = (app) => {
  app.changeOutfit('hulubalangKeeper');
  app.setPlayerPrint('MGADING', 1);
  app.setArmbandVisible(false);
};

/* Ball + net ----------------------------------------------------------- */
const createNetRipple = (z, beat) => {
  const geometry = new THREE.PlaneGeometry(7.0, 2.25, 14, 8);
  const material = new THREE.MeshBasicMaterial({
    color: 0xffffff, wireframe: true, transparent: true, opacity: 0.2, depthWrite: false,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = `Episode9NetRipple_${z}`;
  mesh.position.set(0, 1.15, z < 0 ? z - 1.55 : z + 1.55);
  const base = geometry.attributes.position.array.slice();
  return {
    mesh,
    update(frame) {
      const elapsed = frame - beat;
      const strength = elapsed < 0 || elapsed > 22
        ? 0 : Math.sin((elapsed / 22) * Math.PI) * Math.exp(-elapsed / 17);
      const positions = geometry.attributes.position;
      for (let i = 0; i < positions.count; i++) {
        const x = base[i * 3];
        const y = base[i * 3 + 1];
        const envelope = Math.max(0, 1 - Math.abs(x) / 3.5) * Math.max(0, y / 1.125);
        positions.setZ(i, base[i * 3 + 2] + strength * envelope * 0.42);
      }
      positions.needsUpdate = true;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      mesh.parent?.remove(mesh);
    },
  };
};

const createMatchBall = (env) => {
  const group = new THREE.Group();
  group.name = 'Episode9MatchBall';
  const ballMaterial = env.createStdMaterial(0xf7f7f2, { roughness: 0.55 });
  const seamMaterial = env.createStdMaterial(0x17191d, { roughness: 0.72 });
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 16), ballMaterial);
  sphere.castShadow = true;
  group.add(sphere);
  const seam = new THREE.Mesh(new THREE.TorusGeometry(0.132, 0.012, 6, 24), seamMaterial);
  seam.rotation.x = Math.PI / 2;
  group.add(seam);
  group.position.set(0, 0.14, -14);
  return {
    group,
    dispose() {
      group.parent?.remove(group);
      sphere.geometry.dispose();
      seam.geometry.dispose();
      ballMaterial.dispose();
      seamMaterial.dispose();
    },
  };
};

/**
 * [frame, x, z, y]. Gading score into z = -50.6 (792, 928); Rizal equalises
 * into z = +50.6 (840). Cuts hide the resets between the three goals.
 */
const BALL_PATH = [
  [0, -6.0, -14.0, 0.14],
  [20, -4.2, -15.2, 0.14],
  [119, -4.0, -19.0, 0.14],
  [208, -2.5, -28.0, 0.14],
  [410, 0, 0, 0.14],
  [507, 0, 1.4, 0.14],
  [782, 1.2, -38.0, 0.14],
  // 0-1: Gading corner into the near post, Buluh keeper dives.
  [780, 1.2, -47.0, 0.55],
  [792, 1.5, -50.6, 0.82],
  [806, 1.5, -50.7, 0.16],
  // 1-1: quick free kick, Rizal strikes from 10m into the far corner.
  [812, 2.5, -30.0, 0.14],
  [828, 2.7, 30.0, 0.14],
  [836, 2.8, 40.5, 0.16],
  [840, 2.6, 50.6, 0.88],
  [854, 2.6, 50.7, 0.16],
  // 1-2: a second Gading corner, late winner.
  [900, 0.0, -2.0, 0.14],
  [922, -1.4, -47.0, 0.55],
  [928, -1.5, -50.6, 0.82],
  [942, -1.5, -50.7, 0.16],
  [1128, 0.0, 0.0, 0.14],
];

const sampleBall = (frame) => {
  if (frame <= BALL_PATH[0][0]) return BALL_PATH[0];
  for (let i = 0; i < BALL_PATH.length - 1; i++) {
    const from = BALL_PATH[i];
    const to = BALL_PATH[i + 1];
    if (frame <= to[0]) {
      const k = smooth((frame - from[0]) / Math.max(1, to[0] - from[0]));
      return [lerp(from[1], to[1], k), lerp(from[2], to[2], k), lerp(from[3], to[3], k)];
    }
  }
  return BALL_PATH[BALL_PATH.length - 1];
};

const divePose = (frame, { start, end, z, dir = 1, recover = 26 }) => {
  if (frame < start) return null;
  const up = 1 - smooth(clamp((frame - end - 8) / recover, 0, 1));
  const k = clamp((frame - start) / Math.max(1, end - start), 0, 1);
  const e = smooth(k) * up;
  return {
    x: dir * 2.6 * e,
    y: 0.55 * Math.sin(Math.PI * Math.min(1, k * 1.25)) * up,
    z,
    rz: -1.05 * e,
    ry: z < 0 ? 0 : Math.PI,
  };
};

/* ------------------------------------------------------------------ *
 * One continuous match stage. Camera cuts, ball beats and player paths
 * are pure functions of `frame`; nothing reads the wall clock.
 * ------------------------------------------------------------------ */
export const createMatchdayScene = (renderer, size) => createStage(renderer, {
  ...size,
  environment: StadiumApp,
  environmentOptions: { score: [0, 0] },
  extra: (scene, { env }) => {
    const ball = createMatchBall(env);
    // Both Gading goals use the near net; the far net pulses on the equaliser.
    const nearRipple = createNetRipple(-50, BEATS.gadingGoalOne);
    const farRippleNet = createNetRipple(50, BEATS.buluhGoal);
    scene.add(ball.group, nearRipple.mesh, farRippleNet.mesh);
    return { ball, nearRipple, farRipple: farRippleNet };
  },
  dispose: ({ extra }) => {
    extra.ball?.dispose();
    extra.nearRipple?.dispose();
    extra.farRipple?.dispose();
  },
  actors: [
    {
      name: 'coach',
      Class: SoccerCoachOutfitApp,
      outfit: 'navyCoach',
      scale: 0.95,
      position: COACH_AT,
      rotationY: Math.PI / 2,
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 1.1, breathHz: 0.45, lean: 0 }),
        coachTouchlineTalk({ start: win('e9_02').start, duration: win('e9_02').duration, phaseOffset: 1.1 }),
        doubleHandGesture({ start: win('e9_05').start, duration: win('e9_05').duration, lift: 1.0, spread: 0.7 }),
        headShake({ start: win('e9_05').start + 0.4, duration: 1.0, angle: 0.2 }),
        headShake({ start: win('e9_08').start, duration: 1.1, angle: 0.22, frequency: 3.2 }),
        leanIn({ start: win('e9_08').start + 0.3, duration: 1.0, amount: 0.16 }),
        talkingUrgent({ side: 'right', start: win('e9_11').start, duration: win('e9_11').duration, phaseOffset: 1.1, leanTorso: 0.06 }),
      ),
    },
    {
      name: 'azam',
      Class: AzamApp,
      outfit: 'matchJersey',
      scale: 0.96,
      position: [STAGE.s1a.azam.x, 0, STAGE.s1a.azam.z],
      rotationY: 0.18,
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 1.9 }),
        runDuring([[0, 119]], { speed: 3.1, stride: 0.3, bob: 0.016, start: 0.4 }),
        talkingUrgent({ side: 'right', start: win('e9_01').start, duration: win('e9_01').duration, phaseOffset: 1.9 }),
        surpriseFlinch({ start: sec(BEATS.interception), duration: 0.6, recoil: 0.18, stepBack: 0.1 }),
        dejectedHeadHang({ start: 9.0, drop: 0.32, duration: 0.7, hold: 2.2, recover: 0.9 }),
        shoulderShrug({ start: win('e9_07').start, duration: 0.9, lift: 0.26, headTilt: 0.12 }),
        facepalm({ side: 'right', start: win('e9_07').start + 0.4, duration: 0.9 }),
        headShake({ start: sec(BEATS.gadingGoalOne) + 0.2, duration: 0.8, angle: 0.2 }),
        facepalm({ side: 'left', start: win('e9_10').start, duration: 1.1 }),
        dejectedHeadHang({ start: sec(BEATS.gadingGoalTwo) + 0.2, drop: 0.38, duration: 0.8, hold: Infinity, torsoSlump: 0.14 }),
      ),
      setup: (app) => app.setArmbandVisible?.(false),
    },
    {
      name: 'rizal',
      Class: SoccerOutfitApp,
      outfit: 'soccerRedWhite',
      scale: 0.96,
      position: [STAGE.s1a.rizal.x, 0, STAGE.s1a.rizal.z],
      rotationY: -0.2,
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 3.4, lean: 0 }),
        runDuring([[0, 119], [828, 854]], { speed: 3.4, stride: 0.32, bob: 0.018, start: 1.0 }),
        talkingUrgent({ side: 'left', start: win('e9_01').start + 0.6, duration: 1.4, phaseOffset: 3.4 }),
        doubleHandGesture({ start: win('e9_06').start, duration: win('e9_06').duration, lift: 1.1, spread: 0.9 }),
        headShake({ start: win('e9_06').start + 0.5, duration: 1.2, angle: 0.24 }),
        celebrationJump({ start: sec(BEATS.buluhGoal), duration: 1.1, height: 0.3, repeats: 2 }),
        victoryPump({ side: 'left', start: sec(BEATS.buluhGoal) + 0.3, duration: 1.4, lift: 1.3 }),
        dejectedHeadHang({ start: sec(BEATS.gadingGoalTwo) + 0.3, drop: 0.36, duration: 0.8, hold: Infinity, torsoSlump: 0.13 }),
      ),
      setup: (app) => {
        app.setPlayerPrint('RIZAL', 10);
        app.setArmbandVisible(false);
      },
    },
    {
      name: 'gadingCaptain',
      Class: SoccerOutfitApp,
      outfit: 'soccerRedWhite',
      scale: 0.97,
      position: [STAGE.s1a.gadingCaptain.x, 0, STAGE.s1a.gadingCaptain.z],
      rotationY: Math.PI,
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 5.1 }),
        runDuring([[0, 119]], { speed: 3.2, stride: 0.3, bob: 0.016, start: 0.6 }),
        talkingUrgent({ side: 'left', start: win('e9_04').start, duration: win('e9_04').duration, point: -1.2, phaseOffset: 5.1 }),
        headNod({ start: win('e9_04').start + 0.4, duration: 1.0, repeats: 2, angle: 0.16 }),
        headTurn({ start: sec(BEATS.interception), duration: 0.4, angle: 0.5, hold: 1.2, returnDuration: 0.4, torsoFollow: 0.25 }),
        celebrationJump({ start: sec(BEATS.gadingGoalOne) + 0.1, duration: 1.2, height: 0.3, repeats: 2 }),
        victoryPump({ side: 'right', start: sec(BEATS.gadingGoalTwo) + 0.1, duration: 1.5, lift: 1.35 }),
        idleFidget({ seed: 4, every: 3.4, twitch: 0.1, amount: 0.04 }),
      ),
      setup: (app) => gadingKit(app, 4),
    },
    {
      name: 'gadingWinger',
      Class: SoccerOutfitApp,
      outfit: 'soccerRedWhite',
      scale: 0.97,
      position: [STAGE.s1a.gadingWinger.x, 0, STAGE.s1a.gadingWinger.z],
      rotationY: Math.PI,
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 6.7 }),
        runDuring([[0, 119]], { speed: 2.9, stride: 0.27, bob: 0.014, start: 1.4 }),
        celebrationJump({ start: sec(BEATS.gadingGoalOne) + 0.4, duration: 1.1, height: 0.26, repeats: 1 }),
        surpriseFlinch({ start: sec(BEATS.buluhGoal), duration: 0.6, recoil: 0.2, stepBack: 0.12 }),
        dejectedHeadHang({ start: sec(BEATS.buluhGoal) + 0.4, drop: 0.34, duration: 0.8, hold: Infinity, torsoSlump: 0.14 }),
        crowdWave({ start: 30.0, phase: 1.6, amplitude: 0.09, speed: 1.5, armLift: 0.55 }),
        microGlance({ seed: 12, every: 3.1, glance: 0.4, angle: 0.32 }),
      ),
      setup: (app) => gadingKit(app, 11),
    },
    {
      name: 'buluhRunner',
      Class: SoccerOutfitApp,
      outfit: 'soccerRedWhite',
      scale: 0.94,
      position: [STAGE.s1a.buluhRunner.x, 0, STAGE.s1a.buluhRunner.z],
      rotationY: 0.2,
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 8.2 }),
        runDuring([[0, 119]], { speed: 3.0, stride: 0.28, bob: 0.015, start: 2.0 }),
        surpriseFlinch({ start: sec(BEATS.interception), duration: 0.6, recoil: 0.16, stepBack: 0.1 }),
        disappointedSlump({ start: sec(BEATS.gadingGoalOne) + 0.4, duration: 0.7, amount: 0.15, hold: 3.0, recover: 1.0 }),
        celebrationJump({ start: sec(BEATS.buluhGoal) + 0.05, duration: 1.0, height: 0.26, repeats: 2 }),
        crowdWave({ start: 30.4, phase: 0.3, amplitude: 0.1, speed: 1.5, armLift: 0.6 }),
        microGlance({ seed: 21, every: 3.7, glance: 0.45, angle: 0.36 }),
        idleFidget({ seed: 6, every: 4.6, twitch: 0.09, amount: 0.035 }),
      ),
      setup: (app) => {
        app.setPlayerPrint('BULUH', 6);
        app.setArmbandVisible(false);
      },
    },
    {
      name: 'buluhKeeper',
      Class: SoccerOutfitApp,
      outfit: 'awayBlueWhite',
      scale: 0.96,
      position: [0, 0, -48.5],
      rotationY: 0,
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 0.9, breathHz: 0.5 }),
        disappointedSlump({ start: sec(BEATS.gadingGoalOne) + 0.3, duration: 0.8, amount: 0.18, hold: 3.0, recover: 1.0 }),
        disappointedSlump({ start: sec(BEATS.gadingGoalTwo) + 0.3, duration: 0.8, amount: 0.2, hold: Infinity }),
      ),
      setup: (app) => buluhKeeperKit(app),
    },
    {
      name: 'gadingKeeper',
      Class: SoccerOutfitApp,
      outfit: 'hulubalangKeeper',
      scale: 0.96,
      position: [0, 0, 48.5],
      rotationY: Math.PI,
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 2.5, breathHz: 0.5 }),
        dejectedHeadHang({ start: sec(BEATS.buluhGoal) + 0.3, drop: 0.35, duration: 0.8, hold: Infinity, torsoSlump: 0.12 }),
      ),
      setup: (app) => gadingKeeperKit(app),
    },
  ],
  onFrame: ({ frame, extra, actors, env }) => {
    const byName = Object.fromEntries(actors.map((actor) => [actor.name, actor]));
    const stage = stageFor(frame);

    actors.forEach((actor) => {
      const slot = stage[actor.name];
      if (!slot) return;
      let { x, z, rot } = slot;
      const move = MOVES.find((entry) => entry.name === actor.name && frame >= entry.from && frame <= entry.to);
      if (move) {
        const p = sampleMove(move.keys, frame);
        x = p.x;
        z = p.z;
        if (Math.hypot(p.dx, p.dz) > 0.15) rot = Math.atan2(p.dx, p.dz);
      }
      // The keeper dive owns x/y/roll after staging.
      const dive = actor.name === 'buluhKeeper'
        ? (divePose(frame, { start: 776, end: 792, z: -48.5, dir: 1 })
           || divePose(frame, { start: 912, end: 928, z: -48.5, dir: -1 }))
        : actor.name === 'gadingKeeper'
          ? divePose(frame, { start: 824, end: 840, z: 48.5, dir: 1 })
          : null;
      if (dive) {
        actor.rig.position.set(dive.x, dive.y, dive.z);
        actor.rig.rotation.y = dive.ry;
        actor.rig.rotation.z = dive.rz;
      } else {
        actor.rig.position.x = x;
        actor.rig.position.y = 0;
        actor.rig.position.z = z;
        actor.rig.rotation.y = rot;
        actor.rig.rotation.z = 0;
      }
    });

    // Live 3D scoreboard reads the same JSON as the HUD.
    const score = frame >= BEATS.gadingGoalTwo
      ? SCORES[2]
      : frame >= BEATS.buluhGoal ? SCORES[1] : frame >= BEATS.gadingGoalOne ? SCORES[0] : null;
    env?.characterParts?.scoreboard?.userData?.setScore?.(
      score ? score.home : 0,
      score ? score.away : 0,
    );

    extra.nearRipple?.update(frame);
    extra.farRipple?.update(frame);
    const ball = extra.ball?.group;
    if (!ball) return;
    const [bx, bz, by] = sampleBall(frame);
    const bounce = by <= 0.18 ? Math.abs(Math.sin(frame * 0.19)) * 0.025 : 0;
    ball.position.set(bx, by + bounce, bz);
    ball.rotation.z = frame * 0.1;
    ball.rotation.x = Math.sin(frame * 0.05) * 0.35;
  },
  camera: {
    fov: 46,
    ease: smooth,
    keys: stitchKeys(
      // 0-44 | hook: already mid-pass on the west edge of the box.
      cameraShot({ from: T(0), to: T(45),
        positionFrom: [-16.0, 3.0, -20.0], positionTo: [-18.0, 3.2, -18.0],
        targetFrom: [-1.5, 1.15, -13.0], targetTo: [-1.5, 1.15, -14.0], fovFrom: 50, fovTo: 47 }),
      // 45-118 | whip-pan down the interception and the Gading break.
      cameraShot({ from: T(45), to: T(119),
        positionFrom: [-14.0, 4.0, -16.0], positionTo: [-10.0, 3.4, -20.0],
        targetFrom: [-1.0, 1.1, -14.0], targetTo: [-3.0, 1.1, -18.0], fovFrom: 48, fovTo: 44 }),
      // 119-207 | coach on the touchline, reaction framing.
      cameraShot({ from: T(119), to: T(208),
        positionFrom: [-21.5, 2.1, -9.5], positionTo: [-22.2, 2.06, -9.1],
        targetFrom: [COACH_AT[0], 1.15, COACH_AT[2]], targetTo: [COACH_AT[0], 1.18, COACH_AT[2]], fovFrom: 42, fovTo: 38 }),
      // 208-314 | high pressure: Buluh small, Gading patient.
      cameraShot({ from: T(208), to: T(315),
        positionFrom: [-16.0, 7.0, -20.0], positionTo: [-14.0, 6.6, -18.0],
        targetFrom: [-1.0, 1.0, -32.0], targetTo: [-1.5, 1.0, -33.0], fovFrom: 50, fovTo: 46 }),
      // 315-409 | low-angle on the Gading captain — calm, not cartoonish.
      cameraShot({ from: T(315), to: T(410),
        positionFrom: [3.0, 1.5, -29.0], positionTo: [2.6, 1.6, -30.0],
        targetFrom: [0.5, 1.3, -36.0], targetTo: [0.5, 1.32, -36.0], fovFrom: 40, fovTo: 36 }),
      // 410-506 | training drill: wide drift across the same pitch.
      cameraShot({ from: T(410), to: T(507),
        positionFrom: [-9.0, 4.6, -14.0], positionTo: [-8.0, 4.4, -12.0],
        targetFrom: [0.0, 1.1, -2.0], targetTo: [0.0, 1.1, 0.0], fovFrom: 52, fovTo: 48 }),
      // 507-624 | over Rizal's shoulder: every lane covered.
      cameraShot({ from: T(507), to: T(625),
        positionFrom: [6.0, 2.2, -4.0], positionTo: [5.6, 2.2, -3.6],
        targetFrom: [3.0, 1.3, 1.4], targetTo: [3.0, 1.32, 1.4], fovFrom: 40, fovTo: 36 }),
      // 625-693 | deadpan Azam close-up for the "just kick it" punchline.
      cameraShot({ from: T(625), to: T(694),
        positionFrom: [-4.0, 1.9, -2.2], positionTo: [-3.8, 1.9, -2.0],
        targetFrom: [-3.5, 1.3, 2.0], targetTo: [-3.5, 1.3, 2.0], fovFrom: 34, fovTo: 31 }),
      // 694-781 | whip-pan to the coach, hard truth in low angle.
      cameraShot({ from: T(694), to: T(782),
        positionFrom: [0.0, 1.4, -10.0], positionTo: [0.0, 1.5, -9.4],
        targetFrom: [-2.0, 1.3, -6.0], targetTo: [-2.0, 1.32, -6.0], fovFrom: 38, fovTo: 35 }),
      // 782-839 | behind the Buluh goal: Gading corner, ball into the near post.
      cameraShot({ from: T(782), to: T(840),
        positionFrom: [1.5, 3.4, -31.5], positionTo: [1.6, 3.3, -32.2],
        targetFrom: [1.0, 1.0, -46.5], targetTo: [1.1, 0.95, -47.0], fovFrom: 48, fovTo: 45 }),
      // 840-872 | behind Rizal's strike line: equaliser.
      cameraShot({ from: T(840), to: T(873),
        positionFrom: [3.2, 2.5, 17.5], positionTo: [3.0, 2.4, 18.5],
        targetFrom: [2.8, 1.0, 47.5], targetTo: [2.8, 0.95, 48.0], fovFrom: 45, fovTo: 42 }),
      // 873-956 | reaction close-up on Azam, the winner coming.
      cameraShot({ from: T(873), to: T(957),
        positionFrom: [-3.0, 2.0, 3.0], positionTo: [-2.8, 2.0, 3.2],
        targetFrom: [-1.4, 1.3, 1.0], targetTo: [-1.4, 1.32, 1.0], fovFrom: 36, fovTo: 33 }),
      // 957-1037 | orbit the drained squad in the centre circle.
      cameraShot({ from: T(957), to: T(1038),
        positionFrom: [-4.3, 1.9, 6.8], positionTo: [-3.6, 1.9, 6.4],
        targetFrom: [0.6, 1.15, 0.9], targetTo: [0.6, 1.18, 0.9], fovFrom: 48, fovTo: 46 }),
      // 1038-1127 | pull back wide for the closing question.
      cameraShot({ from: T(1038), to: T(1128),
        positionFrom: [-2.0, 2.9, 14.0], positionTo: [-1.0, 3.1, 17.0],
        targetFrom: [0.0, 1.15, 0.8], targetTo: [0.0, 1.18, 0.8], fovFrom: 44, fovTo: 50 }),
    ),
  },
  postCamera: (() => {
    const drift = handheldDrift({ amplitude: 0.006, speed: 0.4, roll: 0.002 });
    const beats = [BEATS.gadingGoalOne, BEATS.buluhGoal, BEATS.gadingGoalTwo];
    const shakes = beats.map((at) => dampedShake({ startFrame: at, durationFrames: 18, intensity: 0.05, frequency: 3.0, roll: 0.03 }));
    const zooms = beats.map((at) => impactZoom({ startFrame: at, durationFrames: 11, amount: 2.5 }));
    return (context) => {
      drift(context);
      if (context.frame < 8) {
        const k = 1 - context.frame / 8;
        context.camera.position.x += Math.sin(context.frame * 9.3) * 0.02 * k;
      }
      zooms.forEach((zoom) => zoom(context));
      shakes.forEach((shake) => shake(context));
    };
  })(),
});

const CUT_FLASHES = [
  { at: 45, peak: 0.16 }, { at: 119, peak: 0.1 }, { at: 208, peak: 0.16 },
  { at: 315, peak: 0.09 }, { at: 410, peak: 0.13 }, { at: 507, peak: 0.09 },
  { at: 625, peak: 0.11 }, { at: 694, peak: 0.12 }, { at: 782, peak: 0.15 },
  { at: 840, peak: 0.17 }, { at: 873, peak: 0.1 }, { at: 928, peak: 0.16 },
  { at: 957, peak: 0.12 }, { at: 1038, peak: 0.09 },
];

export const cutFlashOpacity = (frame) => CUT_FLASHES.reduce(
  (peak, cut) => Math.max(peak, cutFlashEnvelope(frame, {
    atFrame: cut.at, attackFrames: 1, decayFrames: 5, peak: cut.peak,
  })),
  0,
);

export const scoreReveal = (frame, fromFrame) => revealProgress(frame, { fromFrame, durationFrames: 10 });
