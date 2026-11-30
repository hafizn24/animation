import * as THREE from 'three';
import { createStage, clamp, lerp, smooth } from '../../scene/stageKit.js';
import { StadiumApp } from '../../../../environments/stadium.js';
import { SoccerCoachOutfitApp } from '../../../../characters/character-coach.js';
import { SoccerOutfitApp } from '../../../../characters/character-soccer.js';
import { AzamApp } from '../../../../characters/character-azam.js';
import { createClubKitTexture } from '../../../../characters/core/kits.js';
import {
  ALL_LINES,
  BEATS,
} from '../timings.js';
import {
  cameraPresets,
  cameraShot,
  celebrationJump,
  combineActorPresets,
  crowdWave,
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
 * `walkCycle` has no end time, so a player would stride in place forever.
 * Outside the window the same preset is re-run with a start far in the future,
 * which parks the legs and the rig exactly on their rest baseline.
 */
const jogFor = (fromFrame, toFrame, opts) => {
  const run = walkCycle(opts);
  const park = walkCycle({ ...opts, start: 1e9 });
  return (context) => (context.frame >= fromFrame && context.frame <= toFrame ? run(context) : park(context));
};

const talk = (id, side, lift) => handGesture({ side, start: win(id).start, duration: win(id).duration, lift });

/* ------------------------------------------------------------------ *
 * Cast — staged in Buluh's defending third (goal mouth at z = -50).
 * ------------------------------------------------------------------ */
const COACH_AT = [-5.0, 0, -36.5];
const AZAM_AT = [-0.7, 0, -39.6];
const RIZAL_AT = [0.7, 0, -38.9];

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
  group.position.set(0, 0.14, -39.5);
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
 * Ball path, frame-locked to the audio beats: the press, the turnover, the
 * through ball that Harimau turn into the opener at `BEATS.conceded`, then the
 * restart, Azam's pass and Rizal's equaliser at `BEATS.equaliser`.
 * [frame, x, z, y]. The 660 -> 661 hop lands exactly on a camera cut.
 */
const BALL_PATH = [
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
  [855, 0.9, -45.0, 0.18],
  [864, 0.7, -47.0, 0.26],
  [872, 0.5, -50.0, 0.35],
  [884, 0.5, -50.9, 0.10],
  [1311, 0.5, -50.9, 0.10],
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
 * One continuous match stage. Camera cuts and ball beats are pure
 * functions of `frame`; nothing here reads the wall clock.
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
      rotationY: 0.5,
      pose: 'talk',
      animate: combineActorPresets(
        idleBreathing(),
        weightShift({ period: 4.2, amount: 0.03, sway: 0.02, phase: 1.1 }),
        // Scene 1 shout, then the half-time-team-talk line in Scene 4.
        talk('e8_02', 'right', 0.9),
        headNod({ start: win('e8_02').start + 0.5, duration: 1.2, repeats: 2, angle: 0.18 }),
        talk('e8_07', 'left', 0.75),
        headNod({ start: win('e8_07').start + 0.4, duration: 1.4, repeats: 3, angle: 0.16 }),
        headShake({ start: BEATS.conceded / FPS + 0.2, duration: 0.8, angle: 0.14 }),
      ),
    },
    {
      name: 'azam',
      Class: AzamApp,
      outfit: 'matchJersey',
      scale: 0.96,
      position: AZAM_AT,
      rotationY: 0.15,
      animate: combineActorPresets(
        idleBreathing(),
        jogFor(792, 872, { speed: 2.4, stride: 0.22, bob: 0.014, start: 0.4 }),
        // "Aku nampak! Kau cover tengah!"
        talk('e8_05', 'right', 0.8),
        leanIn({ start: win('e8_05').start, duration: 1.4, hold: 1.4, release: 0.4, amount: 0.16, stepForward: 0.14 }),
        // Conceding: flinch, then a head shake he never fully shakes off.
        surpriseFlinch({ start: BEATS.conceded / FPS, duration: 0.6, recoil: 0.18, stepBack: 0.1 }),
        headShake({ start: BEATS.conceded / FPS + 0.7, duration: 0.9, angle: 0.2, frequency: 3.4 }),
        // "Rizal, overlap! Aku hantar sekarang!"
        talk('e8_08', 'left', 0.85),
        leanIn({ start: win('e8_08').start, duration: 1.6, hold: 1.6, release: 0.4, amount: 0.2, stepForward: 0.18 }),
        victoryPump({ side: 'right', start: BEATS.equaliser / FPS + 0.15, duration: 1.3, lift: 1.2 }),
        headNod({ start: sec(1031), duration: 1.1, repeats: 2, angle: 0.16 }),
        weightShift({ period: 3.6, amount: 0.04, sway: 0.025, phase: 0.4 }),
      ),
      setup: (app) => app.setArmbandVisible(false),
    },
    {
      name: 'rizal',
      Class: SoccerOutfitApp,
      outfit: 'soccerRedWhite',
      scale: 0.96,
      position: RIZAL_AT,
      rotationY: -0.2,
      pose: 'stride',
      animate: combineActorPresets(
        idleBreathing(),
        jogFor(792, 872, { speed: 3.0, stride: 0.28, bob: 0.016, start: 1.7 }),
        // "Azam! Belakang kau!"
        talk('e8_04', 'left', 0.95),
        headTurn({ start: win('e8_04').start, duration: 0.5, angle: 0.5, hold: 1.6, returnDuration: 0.5, torsoFollow: 0.3 }),
        headShake({ start: BEATS.conceded / FPS + 0.4, duration: 0.9, angle: 0.24 }),
        dejectedHeadHang({ start: BEATS.conceded / FPS + 1.0, drop: 0.34, duration: 0.7, hold: 4.4, recover: 0.9, torsoSlump: 0.12 }),
        // The equaliser.
        celebrationJump({ start: BEATS.equaliser / FPS, duration: 1.1, height: 0.3, repeats: 2 }),
        victoryPump({ side: 'left', start: BEATS.equaliser / FPS + 0.35, duration: 1.4, lift: 1.3 }),
        // "Satu mata dulu..."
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
      // Poaching in Buluh's six-yard box — he is the one who turns the ball over.
      position: [1.6, 0, -47.8],
      rotationY: 0.1,
      pose: 'stride',
      animate: combineActorPresets(
        idleBreathing(),
        jogFor(220, 600, { speed: 2.8, stride: 0.28, bob: 0.016, start: 2.3 }),
        celebrationJump({ start: BEATS.conceded / FPS + 0.1, duration: 1.3, height: 0.34, repeats: 2 }),
        victoryPump({ side: 'right', start: BEATS.conceded / FPS + 0.5, duration: 1.5, lift: 1.35 }),
        dejectedHeadHang({ start: BEATS.equaliser / FPS + 0.4, drop: 0.4, duration: 0.8, hold: Infinity, torsoSlump: 0.15 }),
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
      position: [1.7, 0, -39.4],
      rotationY: 0.15,
      pose: 'stride',
      animate: combineActorPresets(
        idleBreathing(),
        jogFor(220, 476, { speed: 2.4, stride: 0.24, bob: 0.013, start: 3.6 }),
        surpriseFlinch({ start: BEATS.conceded / FPS, duration: 0.55, recoil: 0.14, stepBack: 0.08 }),
        surpriseFlinch({ start: BEATS.equaliser / FPS, duration: 0.6, recoil: 0.2, stepBack: 0.12 }),
        dejectedHeadHang({ start: BEATS.equaliser / FPS + 0.5, drop: 0.34, duration: 0.8, hold: Infinity, torsoSlump: 0.14 }),
        crowdWave({ start: 30.0, phase: 1.6, amplitude: 0.09, speed: 1.5, armLift: 0.55 }),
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
      position: [-1.4, 0, -41.0],
      rotationY: 0.1,
      pose: 'stride',
      animate: combineActorPresets(
        idleBreathing(),
        jogFor(220, 476, { speed: 2.3, stride: 0.22, bob: 0.012, start: 5.2 }),
        surpriseFlinch({ start: BEATS.conceded / FPS, duration: 0.6, recoil: 0.16, stepBack: 0.1 }),
        disappointedSlump({ start: BEATS.conceded / FPS + 0.5, duration: 0.7, amount: 0.15, hold: 5.6, recover: 1.0 }),
        celebrationJump({ start: BEATS.equaliser / FPS + 0.05, duration: 1.0, height: 0.26, repeats: 2 }),
        crowdWave({ start: 30.4, phase: 0.3, amplitude: 0.1, speed: 1.5, armLift: 0.6 }),
        microGlance({ seed: 21, every: 3.7, glance: 0.45, angle: 0.36 }),
        idleFidget({ seed: 6, every: 4.6, twitch: 0.09, amount: 0.035 }),
      ),
      setup: (app) => app.setArmbandVisible(false),
    },
  ],
  onFrame: ({ frame, extra, actors }) => {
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
    ball.rotation.x = Math.sin(frame * 0.05) * 0.35;
  },
  camera: {
    fov: 46,
    ease: smooth,
    // Hard cuts are two keys sharing a second with different framings
    // (see presets/README); `stitchKeys` keeps both, `sampleKeys` flips on
    // the first frame past the boundary. `T(n)` nudges the boundary just
    // under frame n so the cut lands exactly on it.
    keys: stitchKeys(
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
      cameraShot({
        from: T(661),
        to: T(792),
        positionFrom: [-10.5, 2.6, -43.5],
        positionTo: [-9.8, 2.55, -44.3],
        targetFrom: [COACH_AT[0], 1.6, COACH_AT[2]],
        targetTo: [COACH_AT[0], 1.65, COACH_AT[2]],
        fovFrom: 40,
        fovTo: 36,
      }),
      // 792-863 | down the pitch behind Azam's pass (e8_08).
      cameraShot({
        from: T(792),
        to: T(864),
        positionFrom: [2.4, 2.4, -32.5],
        positionTo: [1.8, 1.9, -34.0],
        targetFrom: [-1.0, 0.45, -39.2],
        targetTo: [0.7, 0.5, -46.5],
        fovFrom: 47,
        fovTo: 42,
      }),
      // 864-887 | behind Rizal as he strikes — ball flies to the far goal (872).
      cameraShot({
        from: T(864),
        to: T(888),
        positionFrom: [2.2, 2.8, -32.0],
        positionTo: [2.1, 2.7, -33.4],
        targetFrom: [0.5, 0.2, -49.6],
        targetTo: [0.5, 0.15, -49.8],
        fovFrom: 48,
        fovTo: 45,
      }),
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
      }),
      // 1031-1131 | Rizal's post-match line, other side from shot 5 (e8_10).
      cameraPresets.reactionCloseUp(T(1031), T(1132), [3.2, 2.4, -31.5], [RIZAL_AT[0], 1.6, RIZAL_AT[2]]),
      // 1132-1238 | pull back wide for the closer, then hard cut to the card.
      cameraShot({
        from: T(1132),
        to: T(1239),
        positionFrom: [3.5, 3.0, -27.0],
        positionTo: [3.5, 3.1, -24.5],
        targetFrom: [0.3, 1.4, -39.5],
        targetTo: [0.3, 1.45, -39.5],
        fovFrom: 42,
        fovTo: 50,
      }),
    ),
  },
  postCamera: (() => {
    const drift = handheldDrift({ amplitude: 0.006, speed: 0.4, roll: 0.002 });
    const kickoff = { startFrame: 0, durationFrames: 8, intensity: 0.018, frequency: 4.2 };
    const opener = {
      startFrame: BEATS.conceded,
      durationFrames: 18,
      intensity: 0.05,
      frequency: 3.0,
      roll: 0.03,
    };
    const equaliser = {
      startFrame: BEATS.equaliser + 6,
      durationFrames: 16,
      intensity: 0.045,
      frequency: 3.2,
      roll: 0.026,
    };
    const shakeA = dampedShake(opener);
    const zoomA = impactZoom({ startFrame: BEATS.conceded, durationFrames: 12, amount: 2.6 });
    const shakeB = dampedShake(equaliser);
    const zoomB = impactZoom({ startFrame: BEATS.equaliser + 6, durationFrames: 16, amount: 2.8 });
    const whistle = { startFrame: 0, durationFrames: 8, intensity: 0.02, frequency: 4.0 };
    return (context) => {
      drift(context);
      // Kick-off transient on frame 0 (rule 0: frame-0 audio/action punch).
      if (context.frame < whistle.durationFrames) {
        const k = 1 - context.frame / whistle.durationFrames;
        context.camera.position.x += Math.sin(context.frame * 9.3) * whistle.intensity * k;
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
  { at: 45, peak: 0.18 },
  { at: 96, peak: 0.09 },
  { at: 220, peak: 0.16 },
  { at: 366, peak: 0.09 },
  { at: 476, peak: 0.16 },
  { at: 540, peak: 0.09 },
  { at: 661, peak: 0.16 },
  { at: 792, peak: 0.09 },
  { at: 864, peak: 0.12 },
  { at: 888, peak: 0.16 },
  { at: 1031, peak: 0.09 },
  { at: 1132, peak: 0.09 },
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
