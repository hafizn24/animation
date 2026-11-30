import * as THREE from 'three';
import { createStage, clamp, lerp, smooth } from '../../scene/stageKit.js';
import { StadiumApp } from '../../../../environments/stadium.js';
import { SoccerCoachOutfitApp } from '../../../../characters/character-coach.js';
import { SoccerOutfitApp } from '../../../../characters/character-soccer.js';
import { AzamApp } from '../../../../characters/character-azam.js';
import { createClubKitTexture } from '../../../../characters/core/kits.js';
import { ALL_LINES, BEATS } from '../timings.js';
import {
  cameraPresets,
  cameraShot,
  celebrationJump,
  combineActorPresets,
  cutFlashEnvelope,
  dejectedHeadHang,
  dampedShake,
  disappointedSlump,
  handGesture,
  headNod,
  headShake,
  headTurn,
  handheldDrift,
  idleBreathing,
  idleFidget,
  impactZoom,
  leanIn,
  microGlance,
  revealProgress,
  shoulderShrug,
  stitchKeys,
  surpriseFlinch,
  victoryPump,
  walkCycle,
  weightShift,
} from '../../presets/index.js';

const FPS = 30;
const sec = (frames) => frames / FPS;
/** Cut boundary in seconds, nudged just under the frame so `sampleKeys` flips ON that frame. */
const T = (frames) => (frames - 0.01) / FPS;

/** Every gesture window is read straight from the measured audio script. */
const win = (id) => {
  const line = ALL_LINES.find((entry) => entry.id === id);
  if (!line) throw new Error(`Episode 8: unknown line ${id}`);
  return { start: sec(line.fromFrame), duration: sec(line.toFrame - line.fromFrame + 6) };
};

/**
 * `walkCycle` has no end time, so legs would stride forever. Run it only in
 * the windows where the world path actually moves; elsewhere park the cycle.
 */
const runDuring = (spans, opts) => {
  const run = walkCycle(opts);
  const park = walkCycle({ ...opts, start: 1e9 });
  return (context) => (
    spans.some(([from, to]) => context.frame >= from && context.frame <= to)
      ? run(context)
      : park(context)
  );
};

const talk = (id, side, lift) => handGesture({ side, start: win(id).start, duration: win(id).duration, lift });

/* ------------------------------------------------------------------ *
 * Cast + pitch coordinates. Buluh defend the z = -50 goal and attack
 * the z = +50 goal. Pitch is 64m x 100m, so players are staged in metres.
 * ------------------------------------------------------------------ */
const COACH_AT = [-30.5, 0, -12];
const P = (x, z, rot = 0) => ({ x, z, rot });

const STAGE = {
  // Scene 1a — kickoff / early high press, spread across Buluh's half.
  s1a: {
    coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
    azam: P(-8, -26, 0.15),
    rizal: P(6, -18, -0.1),
    harimauForward: P(0, -20, Math.PI),
    harimauDefender: P(10, -14, Math.PI),
    buluhRunner: P(-16, -22, 0.2),
    buluhKeeper: P(0, -48.5, 0),
    harimauKeeper: P(0, 48.5, Math.PI),
  },
  // Scene 1b — coach on the west touchline, camera on the pitch looking at him.
  s1b: {
    coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
    azam: P(-20, -10, 0.6),
    rizal: P(-26.2, -3.8, -Math.PI / 2),
    harimauForward: P(18, -10, 0),
    harimauDefender: P(22, -4, 0),
    buluhRunner: P(-26.8, -20, -Math.PI / 2),
    buluhKeeper: P(0, -48.5, 0),
    harimauKeeper: P(0, 48.5, Math.PI),
  },
  // Scene 2 — Azam under pressure from #4, Rizal covering 4-5m off his shoulder.
  s2: {
    coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
    azam: P(-6, -34, 0.2),
    rizal: P(-1, -29.5, -2.2),
    harimauForward: P(2, -42, 0),
    harimauDefender: P(-5, -36.5, 0),
    buluhRunner: P(-14, -28, 0.4),
    buluhKeeper: P(0, -48.5, 0),
    harimauKeeper: P(0, 48.5, Math.PI),
  },
  // Scene 3 — the through ball, #9 running in on Buluh's goal.
  s3: {
    coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
    azam: P(-4, -33, -2.2),
    rizal: P(2, -29, -2.16),
    harimauForward: P(1, -43, Math.PI),
    harimauDefender: P(-7, -36, Math.PI),
    buluhRunner: P(-14, -38, 0.3),
    buluhKeeper: P(0, -48.5, 0),
    harimauKeeper: P(0, 48.5, Math.PI),
  },
  // Scene 4a — coach front/three-quarter on the touchline, players OTS.
  s4a: {
    coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
    azam: P(-26.8, -20, -Math.PI / 2),
    rizal: P(-26.2, -3.8, -Math.PI / 2),
    harimauForward: P(16, -18, 0),
    harimauDefender: P(20, -10, 0),
    buluhRunner: P(-18, -30, 0.5),
    buluhKeeper: P(0, -48.5, 0),
    harimauKeeper: P(0, 48.5, Math.PI),
  },
  // Scene 4b — overlap and equaliser in Harimau's half.
  s4b: {
    coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
    azam: P(-7, 8, 0),
    rizal: P(6, 12, 0),
    harimauForward: P(14, -2, 0),
    harimauDefender: P(12, 4, 0),
    buluhRunner: P(-12, 4, 0),
    buluhKeeper: P(0, -48.5, 0),
    harimauKeeper: P(0, 48.5, Math.PI),
  },
  // Scene 5 — centre-circle debrief, opponents walking away.
  s5: {
    coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
    azam: P(-3, 3, 1.85),
    rizal: P(4, 1, -1.29),
    harimauForward: P(16, -12, 2.4),
    harimauDefender: P(-18, -8, -2.2),
    buluhRunner: P(-10, 7, 2.03),
    buluhKeeper: P(8, -4, -0.93),
    harimauKeeper: P(0, 48.5, Math.PI),
  },
};

const stageFor = (frame) => {
  if (frame < 100) return STAGE.s1a;
  if (frame < 210) return STAGE.s1b;
  if (frame < 458) return STAGE.s2;
  if (frame < 628) return STAGE.s3;
  if (frame < 756) return STAGE.s4a;
  if (frame < 900) return STAGE.s4b;
  return STAGE.s5;
};

/** Frame-ranged world paths (metres) layered on top of the static stage. */
const MOVES = [
  // Kickoff: the three Buluh players drop and press together.
  { name: 'azam', from: 0, to: 100, keys: [[0, [-8, -26]], [100, [-4, -30]]] },
  { name: 'rizal', from: 0, to: 100, keys: [[0, [6, -18]], [100, [10, -22]]] },
  { name: 'harimauForward', from: 0, to: 100, keys: [[0, [0, -20]], [100, [-4, -26]]] },
  { name: 'harimauDefender', from: 0, to: 100, keys: [[0, [10, -14]], [100, [4, -20]]] },
  { name: 'buluhRunner', from: 0, to: 100, keys: [[0, [-16, -22]], [100, [-12, -28]]] },
  // First blow: #9 runs onto the through ball and drives at the goal.
  { name: 'harimauForward', from: 458, to: 628, keys: [[458, [1, -43]], [552, [1, -43]], [590, [1, -46]], [628, [1, -46]]] },
  // Equaliser: Azam dribbles, Rizal overlaps, both end up in Harimau's box.
  { name: 'azam', from: 756, to: 900, keys: [[756, [-7, 8]], [806, [-6, 14]], [830, [-5, 17]], [900, [-4, 31]]] },
  { name: 'rizal', from: 756, to: 900, keys: [[756, [6, 12]], [808, [4, 20]], [840, [3, 29]], [900, [1, 35]]] },
  { name: 'harimauDefender', from: 756, to: 900, keys: [[756, [12, 4]], [830, [9, 18]], [900, [8, 22]]] },
  { name: 'harimauForward', from: 756, to: 900, keys: [[756, [14, -2]], [900, [12, 6]]] },
  { name: 'buluhRunner', from: 756, to: 900, keys: [[756, [-12, 4]], [900, [-10, 12]]] },
];

const sampleMove = (keys, frame) => {
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, p0] = keys[i];
    const [f1, p1] = keys[i + 1];
    if (frame <= f1) {
      const k = smooth(clamp((frame - f0) / Math.max(1, f1 - f0), 0, 1));
      return {
        x: lerp(p0[0], p1[0], k),
        z: lerp(p0[1], p1[1], k),
        dx: p1[0] - p0[0],
        dz: p1[1] - p0[1],
      };
    }
  }
  const last = keys[keys.length - 1];
  return { x: last[1][0], z: last[1][1], dx: 0, dz: 0 };
};

/* ------------------------------------------------------------------ *
 * Kits
 * ------------------------------------------------------------------ */
const harimauKit = (app) => {
  app.changeOutfit('soccerRedWhite');
  const texture = createClubKitTexture('harimau-lembah');
  app.materials.jerseyStriped.map = texture;
  app.materials.jerseyStriped.emissiveMap = texture;
  app.materials.jerseyStriped.needsUpdate = true;
  app.materials.jerseySolid.color.setHex(0xf2a71b);
  app.materials.jerseySolid.emissive?.setHex(0xf2a71b);
  app.materials.shorts.color.setHex(0x15171c);
  app.materials.shorts.emissive?.setHex(0x15171c);
  app.setArmbandVisible(false);
  app.setBootsVisible(true);
};

<<<<<<< HEAD
const buluhKeeperKit = (app) => {
  app.changeOutfit('awayBlueWhite');
  app.setPlayerPrint('BULUH', 1);
  app.setArmbandVisible(false);
};

const harimauKeeperKit = (app) => {
  app.changeOutfit('hulubalangKeeper');
  app.setPlayerPrint('HLEMB', 1);
  app.setArmbandVisible(false);
};

/* ------------------------------------------------------------------ *
 * Ball
 * ------------------------------------------------------------------ */
=======
const createNetRipple = () => {
  const geometry = new THREE.PlaneGeometry(7.0, 2.25, 14, 8);
  const material = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    wireframe: true,
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'Episode8GoalNetRipple';
  mesh.position.set(0, 1.15, -51.55);
  const base = geometry.attributes.position.array.slice();
  return {
    mesh,
    update(frame) {
      const pulse = (at) => {
        const elapsed = frame - at;
        return elapsed < 0 || elapsed > 22 ? 0 : Math.sin((elapsed / 22) * Math.PI) * Math.exp(-elapsed / 17);
      };
      const strength = Math.max(pulse(BEATS.conceded), pulse(BEATS.equaliser + 6));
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

>>>>>>> b7154a051f9252929045f361a8152cb9f72ffc87
const createMatchBall = (env) => {
  const group = new THREE.Group();
  group.name = 'Episode8MatchBall';
  const ballMaterial = env.createStdMaterial(0xf7f7f2, { roughness: 0.55 });
  const seamMaterial = env.createStdMaterial(0x17191d, { roughness: 0.72 });
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 20), ballMaterial);
  sphere.castShadow = true;
  group.add(sphere);
  const seam = new THREE.Mesh(new THREE.TorusGeometry(0.202, 0.014, 8, 28), seamMaterial);
  seam.rotation.x = Math.PI / 2;
  group.add(seam);
  group.position.set(0, 0.14, -18);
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
 * Ball path, frame-locked to the new measured audio beats.
 * [frame, x, z, y]. Both goals are real: Harimau score into z = -50,
 * Rizal equalises into z = +50. Cuts hide the two resets.
 */
const BALL_PATH = [
<<<<<<< HEAD
  [0, 0.0, -18.0, 0.14],
  [100, 1.0, -19.5, 0.14],
  [210, -4.8, -33.6, 0.14],
  [458, -5.0, -34.4, 0.14],
  [520, -5.6, -34.8, 0.14],
  [540, -1.2, -40.4, 0.38],
  [552, 1.0, -43.0, 0.14],
  [575, 1.1, -45.0, 0.14],
  [590, 1.4, -46.2, 0.22],
  [612, 2.8, -50.6, 0.78],
  [625, 2.8, -50.7, 0.16],
  [628, 0.0, -2.0, 0.14],
  [756, -7.0, 8.6, 0.14],
  [806, -6.0, 14.2, 0.14],
  [808, -6.0, 14.2, 0.14],
  [820, 2.0, 20.0, 0.30],
  [830, 2.6, 23.6, 0.14],
  [840, 3.0, 29.0, 0.16],
  [854, 2.6, 50.6, 0.88],
  [866, 2.6, 50.7, 0.16],
  [900, 0.0, 0.0, 0.14],
  [1245, 0.0, 0.0, 0.14],
=======
  [0, 0.0, -39.5, 0.14],
  [220, 1.3, -37.5, 0.14],
  [400, 0.4, -38.0, 0.14],
  [476, -0.8, -38.6, 0.14],
  [545, 1.6, -44.0, 0.30],
  [598, 0.5, -50.0, 0.40],
  [610, 0.5, -50.9, 0.10],
  [660, 0.5, -50.9, 0.10],
  [661, 0.0, -39.5, 0.14],
  [792, -1.0, -39.2, 0.14],
  [828, 0.6, -41.0, 0.14],
  [855, 0.9, -44.5, 0.18],
  [864, 0.8, -45.5, 0.26],
  [872, 0.5, -50.0, 0.35],
  [884, 0.5, -50.9, 0.10],
  [1311, 0.5, -50.9, 0.10],
>>>>>>> b7154a051f9252929045f361a8152cb9f72ffc87
];

const PLAYER_PATHS = {
  harimauForward: [[0, 1.6, -47.8], [220, 1.2, -44], [400, 0.6, -41], [545, 1.6, -44], [600, 0.5, -49], [661, 0.5, -49]],
  harimauDefender: [[0, 1.7, -39.4], [220, 1.0, -41], [476, 0.2, -40.5], [864, 1.7, -42]],
  buluhRunner: [[0, -1.4, -41], [476, -1.0, -43.5], [545, 0.2, -46], [660, 0.2, -46]],
  azam: [[0, -0.7, -39.6], [476, -0.9, -40.2], [792, -1.0, -39.2], [864, -0.4, -40], [1100, -0.4, -40]],
  rizal: [[0, 0.7, -38.9], [600, 0.7, -38.9], [828, 2.2, -41.5], [866, 0.8, -45.5], [1100, 0.8, -45]],
};

const samplePath = (path, frame) => {
  if (frame <= path[0][0]) return [path[0][1], path[0][2]];
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i];
    const b = path[i + 1];
    if (frame <= b[0]) {
      const k = smooth((frame - a[0]) / Math.max(1, b[0] - a[0]));
      return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
    }
  }
  const last = path[path.length - 1];
  return [last[1], last[2]];
};

const faceAlongPath = (path, frame) => {
  const before = samplePath(path, Math.max(0, frame - 3));
  const after = samplePath(path, Math.min(1311, frame + 3));
  const dx = after[0] - before[0];
  const dz = after[1] - before[1];
  return Math.hypot(dx, dz) < 0.002 ? null : Math.atan2(dx, dz);
};

const sampleBall = (frame) => {
  if (frame <= BALL_PATH[0][0]) return [BALL_PATH[0][1], BALL_PATH[0][2], BALL_PATH[0][3]];
  for (let i = 0; i < BALL_PATH.length - 1; i++) {
    const from = BALL_PATH[i];
    const to = BALL_PATH[i + 1];
    if (frame <= to[0]) {
      const k = smooth((frame - from[0]) / Math.max(1, to[0] - from[0]));
      return [lerp(from[1], to[1], k), lerp(from[2], to[2], k), lerp(from[3], to[3], k)];
    }
  }
  const last = BALL_PATH[BALL_PATH.length - 1];
  return [last[1], last[2], last[3]];
};

/* ------------------------------------------------------------------ *
 * Goalkeeper dive — deterministic, no preset needed.
 * ------------------------------------------------------------------ */
const divePose = (frame, { start, end, z, dir = 1, recover = 26 }) => {
  if (frame < start) return null;
  // After the impact the keeper gets back on his feet instead of lying
  // prone until the final whistle.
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
 * are pure functions of `frame`; nothing here reads the wall clock.
 * ------------------------------------------------------------------ */
export const createMatchdayScene = (renderer, size) => createStage(renderer, {
  ...size,
  environment: StadiumApp,
  extra: (scene, { env }) => {
    const ball = createMatchBall(env);
    const netRipple = createNetRipple();
    scene.add(ball.group, netRipple.mesh);
    return { ball, netRipple };
  },
  dispose: ({ extra }) => {
    extra.ball?.dispose();
    extra.netRipple?.dispose();
  },
  actors: [
    {
      name: 'coach',
      Class: SoccerCoachOutfitApp,
      outfit: 'navyCoach',
      scale: 0.95,
      position: COACH_AT,
      rotationY: Math.PI / 2,
      pose: 'talk',
      animate: combineActorPresets(
        idleBreathing(),
        weightShift({ period: 4.2, amount: 0.03, sway: 0.02, phase: 1.1 }),
        talk('e8_02', 'right', 0.9),
        headNod({ start: win('e8_02').start + 0.5, duration: 1.2, repeats: 2, angle: 0.18 }),
        talk('e8_07', 'left', 0.8),
        headNod({ start: win('e8_07').start + 0.4, duration: 1.4, repeats: 3, angle: 0.16 }),
        headShake({ start: sec(BEATS.conceded) + 0.2, duration: 0.8, angle: 0.14 }),
      ),
    },
    {
      name: 'azam',
      Class: AzamApp,
      outfit: 'matchJersey',
      scale: 0.96,
      position: [STAGE.s1a.azam.x, 0, STAGE.s1a.azam.z],
      rotationY: 0.15,
      animate: combineActorPresets(
        idleBreathing(),
<<<<<<< HEAD
        runDuring([[0, 100], [756, 830]], { speed: 3.1, stride: 0.3, bob: 0.016, start: 0.4 }),
=======
        jogFor(792, 872, { speed: 2.4, stride: 0.22, bob: 0.014, start: 0.4 }),
        // "Aku nampak! Kau cover tengah!"
>>>>>>> b7154a051f9252929045f361a8152cb9f72ffc87
        talk('e8_05', 'right', 0.8),
        leanIn({ start: win('e8_05').start, duration: 1.2, hold: 1.0, release: 0.4, amount: 0.16, stepForward: 0.14 }),
        surpriseFlinch({ start: sec(BEATS.conceded), duration: 0.6, recoil: 0.18, stepBack: 0.1 }),
        headShake({ start: sec(BEATS.conceded) + 0.7, duration: 0.9, angle: 0.2, frequency: 3.4 }),
        talk('e8_08', 'left', 0.85),
        leanIn({ start: win('e8_08').start, duration: 1.4, hold: 1.2, release: 0.4, amount: 0.2, stepForward: 0.18 }),
        victoryPump({ side: 'right', start: sec(BEATS.equaliser) + 0.15, duration: 1.3, lift: 1.2 }),
        headNod({ start: win('e8_10').start, duration: 1.1, repeats: 2, angle: 0.16 }),
        weightShift({ period: 3.6, amount: 0.04, sway: 0.025, phase: 0.4 }),
      ),
      setup: (app) => {
        // AzamApp bakes the AZAM / 7 print into its jersey texture.
        app.setArmbandVisible?.(false);
      },
    },
    {
      name: 'rizal',
      Class: SoccerOutfitApp,
      outfit: 'soccerRedWhite',
      scale: 0.96,
      position: [STAGE.s1a.rizal.x, 0, STAGE.s1a.rizal.z],
      rotationY: -0.2,
      pose: 'stride',
      animate: combineActorPresets(
        idleBreathing(),
<<<<<<< HEAD
        runDuring([[0, 100], [756, 846]], { speed: 3.4, stride: 0.32, bob: 0.018, start: 1.0 }),
=======
        jogFor(792, 872, { speed: 3.0, stride: 0.28, bob: 0.016, start: 1.7 }),
        // "Azam! Belakang kau!"
>>>>>>> b7154a051f9252929045f361a8152cb9f72ffc87
        talk('e8_04', 'left', 0.95),
        headTurn({ start: win('e8_04').start, duration: 0.5, angle: 0.55, hold: 1.5, returnDuration: 0.5, torsoFollow: 0.3 }),
        headShake({ start: sec(BEATS.conceded) + 0.4, duration: 0.9, angle: 0.24 }),
        dejectedHeadHang({ start: sec(BEATS.conceded) + 0.6, drop: 0.34, duration: 0.7, hold: 2.4, recover: 0.9, torsoSlump: 0.12 }),
        celebrationJump({ start: sec(BEATS.equaliser), duration: 1.1, height: 0.3, repeats: 2 }),
        victoryPump({ side: 'left', start: sec(BEATS.equaliser) + 0.35, duration: 1.4, lift: 1.3 }),
        shoulderShrug({ start: win('e8_10').start, duration: 1.0, lift: 0.24, headTilt: 0.1, side: 'left' }),
        headNod({ start: win('e8_10').start + 1.1, duration: 1.0, repeats: 2, angle: 0.18 }),
        weightShift({ period: 3.9, amount: 0.035, sway: 0.02, phase: 2.2 }),
      ),
      setup: (app) => {
        app.setPlayerPrint('RIZAL', 10);
        app.setArmbandVisible(false);
      },
    },
    {
      name: 'harimauForward',
      Class: SoccerOutfitApp,
      outfit: 'soccerRedWhite',
      scale: 0.97,
      position: [STAGE.s1a.harimauForward.x, 0, STAGE.s1a.harimauForward.z],
      rotationY: Math.PI,
      pose: 'stride',
      animate: combineActorPresets(
        idleBreathing(),
<<<<<<< HEAD
        runDuring([[0, 100], [458, 612], [756, 900]], { speed: 3.2, stride: 0.3, bob: 0.016, start: 0.6 }),
        celebrationJump({ start: sec(BEATS.conceded) + 0.1, duration: 1.3, height: 0.34, repeats: 2 }),
        victoryPump({ side: 'right', start: sec(BEATS.conceded) + 0.5, duration: 1.5, lift: 1.35 }),
        dejectedHeadHang({ start: sec(BEATS.equaliser) + 0.4, drop: 0.4, duration: 0.8, hold: Infinity, torsoSlump: 0.15 }),
=======
        jogFor(220, 600, { speed: 2.8, stride: 0.28, bob: 0.016, start: 2.3 }),
        celebrationJump({ start: BEATS.conceded / FPS + 0.1, duration: 1.3, height: 0.34, repeats: 2 }),
        victoryPump({ side: 'right', start: BEATS.conceded / FPS + 0.5, duration: 1.5, lift: 1.35 }),
        dejectedHeadHang({ start: BEATS.equaliser / FPS + 0.4, drop: 0.4, duration: 0.8, hold: Infinity, torsoSlump: 0.15 }),
>>>>>>> b7154a051f9252929045f361a8152cb9f72ffc87
        idleFidget({ seed: 4, every: 3.4, twitch: 0.1, amount: 0.04 }),
      ),
      setup: (app) => {
        harimauKit(app);
        app.setPlayerPrint('HLEMB', 9);
      },
    },
    {
      name: 'harimauDefender',
      Class: SoccerOutfitApp,
      outfit: 'soccerRedWhite',
      scale: 0.97,
      position: [STAGE.s1a.harimauDefender.x, 0, STAGE.s1a.harimauDefender.z],
      rotationY: Math.PI,
      pose: 'stride',
      animate: combineActorPresets(
        idleBreathing(),
<<<<<<< HEAD
        runDuring([[0, 100], [756, 854]], { speed: 2.9, stride: 0.27, bob: 0.014, start: 1.4 }),
        celebrationJump({ start: sec(BEATS.conceded) + 0.4, duration: 1.1, height: 0.26, repeats: 1 }),
        victoryPump({ side: 'left', start: sec(BEATS.conceded) + 0.7, duration: 1.2, lift: 1.1 }),
        surpriseFlinch({ start: sec(BEATS.equaliser), duration: 0.6, recoil: 0.2, stepBack: 0.12 }),
        dejectedHeadHang({ start: sec(BEATS.equaliser) + 0.5, drop: 0.34, duration: 0.8, hold: Infinity, torsoSlump: 0.14 }),
=======
        jogFor(220, 476, { speed: 2.4, stride: 0.24, bob: 0.013, start: 3.6 }),
        surpriseFlinch({ start: BEATS.conceded / FPS, duration: 0.55, recoil: 0.14, stepBack: 0.08 }),
        surpriseFlinch({ start: BEATS.equaliser / FPS, duration: 0.6, recoil: 0.2, stepBack: 0.12 }),
        dejectedHeadHang({ start: BEATS.equaliser / FPS + 0.5, drop: 0.34, duration: 0.8, hold: Infinity, torsoSlump: 0.14 }),
        crowdWave({ start: 30.0, phase: 1.6, amplitude: 0.09, speed: 1.5, armLift: 0.55 }),
>>>>>>> b7154a051f9252929045f361a8152cb9f72ffc87
        microGlance({ seed: 12, every: 3.1, glance: 0.4, angle: 0.32 }),
      ),
      setup: (app) => {
        harimauKit(app);
        app.setPlayerPrint('HLEMB', 4);
      },
    },
    {
      name: 'buluhRunner',
      Class: SoccerOutfitApp,
      outfit: 'soccerRedWhite',
      scale: 0.94,
      position: [STAGE.s1a.buluhRunner.x, 0, STAGE.s1a.buluhRunner.z],
      rotationY: 0.2,
      pose: 'stride',
      animate: combineActorPresets(
        idleBreathing(),
<<<<<<< HEAD
        runDuring([[0, 100], [756, 900]], { speed: 3.0, stride: 0.28, bob: 0.015, start: 2.0 }),
        surpriseFlinch({ start: sec(BEATS.conceded), duration: 0.6, recoil: 0.16, stepBack: 0.1 }),
        disappointedSlump({ start: sec(BEATS.conceded) + 0.5, duration: 0.7, amount: 0.15, hold: 4.8, recover: 1.0 }),
        celebrationJump({ start: sec(BEATS.equaliser) + 0.05, duration: 1.0, height: 0.26, repeats: 2 }),
=======
        jogFor(220, 476, { speed: 2.3, stride: 0.22, bob: 0.012, start: 5.2 }),
        surpriseFlinch({ start: BEATS.conceded / FPS, duration: 0.6, recoil: 0.16, stepBack: 0.1 }),
        disappointedSlump({ start: BEATS.conceded / FPS + 0.5, duration: 0.7, amount: 0.15, hold: 5.6, recover: 1.0 }),
        celebrationJump({ start: BEATS.equaliser / FPS + 0.05, duration: 1.0, height: 0.26, repeats: 2 }),
        crowdWave({ start: 30.4, phase: 0.3, amplitude: 0.1, speed: 1.5, armLift: 0.6 }),
>>>>>>> b7154a051f9252929045f361a8152cb9f72ffc87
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
        idleBreathing(),
        disappointedSlump({ start: sec(BEATS.conceded) + 0.3, duration: 0.8, amount: 0.18, hold: 6.0, recover: 1.0 }),
        celebrationJump({ start: sec(BEATS.equaliser) + 0.3, duration: 1.0, height: 0.22, repeats: 1 }),
      ),
      setup: (app) => buluhKeeperKit(app),
    },
    {
      name: 'harimauKeeper',
      Class: SoccerOutfitApp,
      outfit: 'hulubalangKeeper',
      scale: 0.96,
      position: [0, 0, 48.5],
      rotationY: Math.PI,
      animate: combineActorPresets(
        idleBreathing(),
        dejectedHeadHang({ start: sec(BEATS.equaliser) + 0.3, drop: 0.35, duration: 0.8, hold: Infinity, torsoSlump: 0.12 }),
      ),
      setup: (app) => harimauKeeperKit(app),
    },
  ],
  onFrame: ({ frame, extra, actors }) => {
<<<<<<< HEAD
    const byName = Object.fromEntries(actors.map((actor) => [actor.name, actor]));
    const stage = stageFor(frame);

    actors.forEach((actor) => {
      const slot = stage[actor.name];
      if (!slot) return;
      let { x, z, rot } = slot;
      const move = MOVES.find((entry) => (
        entry.name === actor.name && frame >= entry.from && frame <= entry.to
      ));
      if (move) {
        const p = sampleMove(move.keys, frame);
        x = p.x;
        z = p.z;
        const dist = Math.hypot(p.dx, p.dz);
        if (dist > 0.15) rot = Math.atan2(p.dx, p.dz);
      }
      actor.rig.position.x = x;
      actor.rig.position.z = z;
      actor.rig.rotation.y = rot;
    });

    // Keeper dives, layered after staging so they own x/y/roll.
    const buluhDive = divePose(frame, { start: 590, end: 612, z: -48.5, dir: 1 });
    if (buluhDive) {
      const rig = byName.buluhKeeper?.rig;
      if (rig) {
        rig.position.x = buluhDive.x;
        rig.position.y = buluhDive.y;
        rig.position.z = buluhDive.z;
        rig.rotation.z = buluhDive.rz;
        rig.rotation.y = buluhDive.ry;
      }
    }
    const harimauDive = divePose(frame, { start: 838, end: 854, z: 48.5, dir: 1 });
    if (harimauDive) {
      const rig = byName.harimauKeeper?.rig;
      if (rig) {
        rig.position.x = harimauDive.x;
        rig.position.y = harimauDive.y;
        rig.position.z = harimauDive.z;
        rig.rotation.z = harimauDive.rz;
        rig.rotation.y = harimauDive.ry;
      }
    }

    const ball = extra.ball?.group;
    if (!ball) return;
    const [bx, bz, by] = sampleBall(frame);
    const bounce = by <= 0.18 ? Math.abs(Math.sin(frame * 0.19)) * 0.025 : 0;
    ball.position.set(bx, by + bounce, bz);
    ball.rotation.z = frame * 0.1;
=======
    // Move every outfield actor along a deterministic, frame-locked route.
    actors.forEach((actor) => {
      const path = PLAYER_PATHS[actor.name];
      if (!path) return;
      const [x, z] = samplePath(path, frame);
      actor.rig.position.x = x;
      actor.rig.position.z = z;
      const heading = faceAlongPath(path, frame);
      if (heading !== null) actor.rig.rotation.y = heading;
    });

    extra.netRipple?.update(frame);
    const ball = extra.ball?.group;
    if (!ball) return;
    const [x, z, y] = sampleBall(frame);
    const roll = y <= 0.22 ? Math.abs(Math.sin(frame * 0.19)) * 0.025 : 0;
    ball.position.set(x, y + roll, z);
    ball.rotation.z = frame * 0.11;
>>>>>>> b7154a051f9252929045f361a8152cb9f72ffc87
    ball.rotation.x = Math.sin(frame * 0.05) * 0.35;
  },
  camera: {
    fov: 46,
    ease: smooth,
    // Hard cuts are two keys sharing a second with different framings;
    // `T(n)` nudges the boundary just under frame n so the cut lands exactly on it.
    keys: stitchKeys(
<<<<<<< HEAD
      // 0-44 | hook: wide from the west touchline, press already moving.
=======
      // 0-44 | hook — behind the press, goal beyond, already moving.
      cameraPresets.cinematicPushIn(T(0), T(45), [-4.5, 2.8, -29.0], [0.2, 1.6, -40.0]),
      // 45-95 | high wide of the whole defending third under the whistle.
      cameraPresets.establishingWide(T(45), T(96), [-9.0, 6.5, -22.0], [0.2, 1.2, -41.0]),
      // 96-219 | touchline, camera on the coach's back for e8_02.
      cameraPresets.slowPullBack(T(96), T(220), [-1.5, 2.2, -27.0], [COACH_AT[0], 1.5, COACH_AT[2]]),
      // 220-365 | high angle: Buluh look small under the press (e8_03).
      cameraShot({
        from: T(220),
        to: T(366),
        positionFrom: [-13.5, 2.4, -39.0],
        positionTo: [-12.0, 2.2, -42.0],
        targetFrom: [1.2, 0.9, -44.0],
        targetTo: [0.5, 0.9, -41.0],
        fovFrom: 48,
        fovTo: 44,
      }),
      // 366-475 | over Rizal's shoulder, name plate reads, goal beyond (e8_04).
      cameraPresets.reactionCloseUp(T(366), T(476), [2.6, 2.2, -31.5], [RIZAL_AT[0], 1.6, RIZAL_AT[2]]),
      // 476-539 | low angle on Azam's defensive call (e8_05).
      cameraPresets.lowAngleHero(T(476), T(540), {
        distance: -33.0,
        height: 0.7,
        side: -3.0,
        target: [AZAM_AT[0], 1.6, AZAM_AT[2]],
        fov: 46,
      }),
      // 540-660 | over the defenders' shoulders: whole goal in frame (goal 600).
      cameraShot({
        from: T(540),
        to: T(661),
        positionFrom: [2.5, 1.2, -45.0],
        positionTo: [2.3, 1.45, -43.8],
        targetFrom: [1.6, 0.45, -44.0],
        targetTo: [0.5, 0.2, -50.9],
        fovFrom: 48,
        fovTo: 43,
      }),
      // 661-791 | coach three-quarter from the goal side (e8_07).
>>>>>>> b7154a051f9252929045f361a8152cb9f72ffc87
      cameraShot({
        from: T(0), to: T(45),
        positionFrom: [-32.0, 3.1, -32.0], positionTo: [-35.0, 3.45, -28.5],
        targetFrom: [-2.0, 1.15, -22.0], targetTo: [-2.0, 1.15, -23.0],
        fovFrom: 52, fovTo: 49,
      }),
<<<<<<< HEAD
      // 45-99 | high wide of the whole press.
=======
      // 792-863 | down the pitch behind Azam's pass (e8_08).
      cameraShot({
        from: T(792),
        to: T(864),
        positionFrom: [2.4, 2.4, -32.5],
        positionTo: [1.8, 1.9, -34.0],
        targetFrom: [-1.0, 0.45, -39.2],
        targetTo: [0.8, 0.5, -45.5],
        fovFrom: 47,
        fovTo: 42,
      }),
      // 864-887 | behind Rizal as he strikes — ball flies to the far goal (872).
>>>>>>> b7154a051f9252929045f361a8152cb9f72ffc87
      cameraShot({
        from: T(45), to: T(100),
        positionFrom: [-20.0, 7.4, -36.0], positionTo: [-18.0, 7.2, -33.0],
        targetFrom: [0.0, 1.0, -24.0], targetTo: [0.5, 1.0, -25.0],
        fovFrom: 52, fovTo: 49,
      }),
<<<<<<< HEAD
      // 100-209 | coach on the touchline, camera on the pitch looking at him.
      cameraShot({
        from: T(100), to: T(210),
        positionFrom: [-21.5, 2.1, -9.5], positionTo: [-22.2, 2.06, -9.1],
        targetFrom: [COACH_AT[0], 1.15, COACH_AT[2]], targetTo: [COACH_AT[0], 1.18, COACH_AT[2]],
        fovFrom: 42, fovTo: 38,
      }),
      // 210-354 | high pressure: Buluh small under the press.
      cameraShot({
        from: T(210), to: T(355),
        positionFrom: [-16.0, 7.0, -20.0], positionTo: [-14.0, 6.6, -18.0],
        targetFrom: [-1.0, 1.0, -32.0], targetTo: [-1.5, 1.0, -33.0],
        fovFrom: 50, fovTo: 46,
      }),
      // 355-457 | two-shot inside the portrait FOV: Rizal checks his shoulder
      // and warns Azam while #4 presses behind Azam. Camera sits on the
      // bisector of the Azam-Rizal pair so both land ~10 deg off axis.
      cameraShot({
        from: T(355), to: T(458),
        positionFrom: [-18.5, 2.7, -16.5], positionTo: [-18.2, 2.65, -16.2],
        targetFrom: [-3.5, 1.15, -31.75], targetTo: [-3.4, 1.18, -31.9],
        fovFrom: 46, fovTo: 45,
      }),
      // 458-519 | low angle on Azam's defensive call.
      cameraShot({
        from: T(458), to: T(520),
        positionFrom: [-11.0, 1.55, -27.0], positionTo: [-10.5, 1.6, -26.5],
        targetFrom: [-4.0, 1.25, -33.0], targetTo: [-4.0, 1.28, -33.2],
        fovFrom: 42, fovTo: 39,
      }),
      // 520-627 | goal view straight down the shot line: through ball,
      // #9 strike, keeper dive and net impact all inside the portrait FOV.
      cameraShot({
        from: T(520), to: T(628),
        positionFrom: [2.5, 3.0, -35.5], positionTo: [2.6, 2.9, -36.2],
        targetFrom: [1.0, 1.0, -46.5], targetTo: [1.1, 0.95, -47.0],
        fovFrom: 48, fovTo: 45,
      }),
      // 628-755 | coach front/three-quarter, players OTS in the foreground.
      cameraShot({
        from: T(628), to: T(756),
        positionFrom: [-21.8, 2.0, -8.8], positionTo: [-22.6, 1.98, -8.4],
        targetFrom: [COACH_AT[0], 1.12, COACH_AT[2]], targetTo: [COACH_AT[0], 1.15, COACH_AT[2]],
        fovFrom: 40, fovTo: 36,
      }),
      // 756-807 | side tracking: Azam dribbles, Rizal sprints the overlap.
      cameraShot({
        from: T(756), to: T(808),
        positionFrom: [-19.0, 2.4, 4.0], positionTo: [-17.0, 2.4, 10.0],
        targetFrom: [-1.0, 1.2, 12.0], targetTo: [0.0, 1.2, 16.0],
        fovFrom: 48, fovTo: 45,
      }),
      // 808-829 | from ahead of the play: the pass arrives into Rizal's stride.
      cameraShot({
        from: T(808), to: T(830),
        positionFrom: [-13.0, 2.4, 32.0], positionTo: [-12.0, 2.35, 31.4],
        targetFrom: [0.0, 1.15, 22.0], targetTo: [1.0, 1.15, 23.0],
        fovFrom: 46, fovTo: 43,
      }),
      // 830-855 | behind the shot line: Rizal's strike, ball flight and the
      // Harimau keeper's dive all stay inside the portrait FOV.
      cameraShot({
        from: T(830), to: T(856),
        positionFrom: [3.2, 2.5, 17.5], positionTo: [3.0, 2.4, 18.5],
        targetFrom: [2.8, 1.0, 47.5], targetTo: [2.8, 0.95, 48.0],
        fovFrom: 45, fovTo: 42,
      }),
      // 856-899 | celebration: framed on Rizal and Azam converging.
      cameraShot({
        from: T(856), to: T(900),
        positionFrom: [7.5, 2.2, 40.5], positionTo: [7.0, 2.15, 40.0],
        targetFrom: [-2.0, 1.25, 27.5], targetTo: [-2.0, 1.28, 27.0],
        fovFrom: 42, fovTo: 38,
      }),
      // 900-1040 | slow arc around the centre-circle group.
      cameraPresets.orbitArc(T(900), T(1041), {
        center: [0.0, 1.2, 2.0],
        radius: 7.5,
        height: 2.2,
        startAngle: Math.PI * 0.9,
        endAngle: Math.PI * 0.45,
        segments: 5,
        fov: 48,
=======
      // 888-1030 | slow arc in front of the squad for the summary (e8_09).
      cameraShot({
        from: T(888),
        to: T(1031),
        positionFrom: [0.0, 3.2, -57.0],
        positionTo: [1.2, 3.0, -55.5],
        targetFrom: [0.0, 1.4, -39.5],
        targetTo: [0.4, 1.4, -39.0],
        fovFrom: 54,
        fovTo: 50,
>>>>>>> b7154a051f9252929045f361a8152cb9f72ffc87
      }),
      // 1041-1138 | Rizal's post-match line, facing Azam / the camera side.
      cameraShot({
        from: T(1041), to: T(1139),
        positionFrom: [-2.0, 2.0, 6.0], positionTo: [-1.6, 1.98, 5.5],
        targetFrom: [4.0, 1.3, 1.0], targetTo: [4.0, 1.32, 1.0],
        fovFrom: 38, fovTo: 34,
      }),
      // 1139-1244 | pull back wide for the closer, then hard cut to the card.
      cameraShot({
        from: T(1139), to: T(1245),
        positionFrom: [-2.0, 2.8, 12.0], positionTo: [-1.0, 3.0, 15.0],
        targetFrom: [0.0, 1.1, 2.0], targetTo: [0.0, 1.15, 2.0],
        fovFrom: 44, fovTo: 50,
      }),
    ),
  },
  postCamera: (() => {
    const drift = handheldDrift({ amplitude: 0.006, speed: 0.4, roll: 0.002 });
    const opener = {
      startFrame: BEATS.conceded,
      durationFrames: 20,
      intensity: 0.05,
      frequency: 3.0,
      roll: 0.03,
    };
    const equaliser = {
      startFrame: BEATS.equaliser,
      durationFrames: 18,
      intensity: 0.045,
      frequency: 3.2,
      roll: 0.026,
    };
    const shakeA = dampedShake(opener);
    const zoomA = impactZoom({ startFrame: BEATS.conceded, durationFrames: 12, amount: 2.6 });
    const shakeB = dampedShake(equaliser);
<<<<<<< HEAD
    const zoomB = impactZoom({ startFrame: BEATS.equaliser, durationFrames: 10, amount: 2.2 });
=======
    const zoomB = impactZoom({ startFrame: BEATS.equaliser + 6, durationFrames: 16, amount: 2.8 });
    const whistle = { startFrame: 0, durationFrames: 8, intensity: 0.02, frequency: 4.0 };
>>>>>>> b7154a051f9252929045f361a8152cb9f72ffc87
    return (context) => {
      drift(context);
      // Kick-off transient on frame 0 (rule 0: frame-0 action punch).
      if (context.frame < 8) {
        const k = 1 - context.frame / 8;
        context.camera.position.x += Math.sin(context.frame * 9.3) * 0.02 * k;
      }
      zoomA(context);
      shakeA(context);
      zoomB(context);
      shakeB(context);
    };
  })(),
});

/** Hard-cut flash envelope — every camera cut in the shot list above. */
export const CUT_FLASHES = [
  { at: 45, peak: 0.16 },
  { at: 100, peak: 0.08 },
  { at: 210, peak: 0.16 },
  { at: 355, peak: 0.08 },
  { at: 458, peak: 0.15 },
  { at: 520, peak: 0.09 },
  { at: 628, peak: 0.12 },
  { at: 756, peak: 0.14 },
  { at: 808, peak: 0.07 },
  { at: 830, peak: 0.1 },
  { at: 856, peak: 0.17 },
  { at: 900, peak: 0.15 },
  { at: 1041, peak: 0.08 },
  { at: 1139, peak: 0.08 },
];

export const cutFlashOpacity = (frame) => CUT_FLASHES.reduce(
  (peak, cut) => Math.max(peak, cutFlashEnvelope(frame, {
    atFrame: cut.at,
    attackFrames: 1,
    decayFrames: 5,
    peak: cut.peak,
  })),
  0,
);

/** 0 -> 1 reveal used by the score HUD on both goal beats. */
export const scoreReveal = (frame, fromFrame) => revealProgress(frame, { fromFrame, durationFrames: 10 });
