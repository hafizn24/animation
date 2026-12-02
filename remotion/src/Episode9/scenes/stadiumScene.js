import * as THREE from 'three';
import { createStage, clamp, lerp, smooth } from '../../scene/stageKit.js';
import { StadiumApp } from '../../../../environments/stadium.js';
import { SoccerCoachOutfitApp } from '../../../../characters/character-coach.js';
import { SoccerOutfitApp } from '../../../../characters/character-soccer.js';
import { AzamApp } from '../../../../characters/character-azam.js';
import { createClubKitTexture } from '../../../../characters/core/kits.js';
import { ALL_LINES, BEATS } from '../timings.js';
import {
  athleticIdle,
  cameraShot,
  celebrationJump,
  combineActorPresets,
  coachTouchlineTalk,
  crowdWave,
  dejectedHeadHang,
  disappointedSlump,
  dampedShake,
  doubleHandGesture,
  findBodyPart,
  headNod,
  headShake,
  headTurn,
  idleFidget,
  microGlance,
  stitchKeys,
  surpriseFlinch,
  talkingUrgent,
  victoryPump,
  walkCycle,
} from '../../presets/index.js';

const FPS = 30;
const sec = (frames) => frames / FPS;
const T = (frames) => (frames - 0.01) / FPS;

/** Montage-local goal beats, derived from the audio-script timeline. */
const M = {
  goalOne: BEATS.gadingGoalOne - BEATS.sceneFour,
  equaliser: BEATS.buluhGoal - BEATS.sceneFour,
  winner: BEATS.gadingGoalTwo - BEATS.sceneFour,
  end: BEATS.sceneFive - BEATS.sceneFour,
};

/** Dialogue windows in SEQUENCE-LOCAL seconds (offset = sequence fromFrame). */
const win = (id, offset) => {
  const line = ALL_LINES.find((entry) => entry.id === id);
  if (!line) throw new Error(`Episode 9: unknown line ${id}`);
  return { start: sec(line.fromFrame - offset), duration: sec(line.toFrame - line.fromFrame + 6) };
};

/** Leg cycle only while the world path actually moves. */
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

/* Buluh defend the z = -50 goal and attack the z = +50 goal. */
const STAGE_OPENING = {
  // Frame 0: Azam (#7) strikes toward Rizal (#10) in 3/4 view while Gading
  // #4 starts wide and darts into the passing lane (QA fix: no static back).
  s1a: {
    coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
    azam: P(-1.0, -16.5, 0.6),
    rizal: P(-0.5, -11.5, -0.1),
    gadingCaptain: P(-3.2, -14.0, 2.1),
    gadingWinger: P(7, -6, Math.PI),
    buluhRunner: P(-6, -18, 0.2),
    buluhKeeper: P(0, -48.5, 0),
    gadingKeeper: P(0, 48.5, Math.PI),
  },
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
  // The captain turns 3/4 INTO the lens for his line (QA fix #3).
  s2b: {
    coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
    azam: P(-6, -30, 0.4),
    rizal: P(3, -26, -2.1),
    gadingCaptain: P(0, -36, 0.35),
    gadingWinger: P(11, -30, Math.PI),
    buluhRunner: P(-14, -28, 0.4),
    buluhKeeper: P(0, -48.5, 0),
    gadingKeeper: P(0, 48.5, Math.PI),
  },
};

const stageOpening = (frame) => {
  if (frame < BEATS.touchline) return STAGE_OPENING.s1a;
  if (frame < BEATS.sceneTwo) return STAGE_OPENING.s1b;
  if (frame < BEATS.gadingCloseUp) return STAGE_OPENING.s2;
  return STAGE_OPENING.s2b;
};

/* Only the opening breakaway runs; the Gading captain crosses the passing
 * lane between frames 0 and 12, exactly on the ball-thud SFX. */
const MOVES_OPENING = [
  { name: 'azam', from: 0, to: BEATS.touchline, keys: [[0, [-1.0, -16.5]], [BEATS.touchline, [-3.5, -19]]] },
  { name: 'rizal', from: 0, to: BEATS.touchline, keys: [[0, [-0.5, -11.5]], [BEATS.touchline, [6, -13]]] },
  {
    name: 'gadingCaptain', from: 0, to: BEATS.touchline,
    keys: [
      [0, [-3.2, -14.0]], [BEATS.interception, [-0.3, -14.0]],
      [BEATS.hookCut, [-1.5, -16.0]], [BEATS.touchline, [-5, -18]],
    ],
  },
  { name: 'gadingWinger', from: 0, to: BEATS.touchline, keys: [[0, [7, -6]], [BEATS.touchline, [5, -12]]] },
  { name: 'buluhRunner', from: 0, to: BEATS.touchline, keys: [[0, [-6, -18]], [BEATS.touchline, [-11, -23]]] },
];

const MOVES_MONTAGE = [
  {
    name: 'rizal', from: M.equaliser - 12, to: M.equaliser + 6,
    keys: [[M.equaliser - 12, [2.7, 26.0]], [M.equaliser + 6, [2.6, 40.5]]],
  },
  {
    name: 'gadingCaptain', from: 0, to: M.goalOne + 14,
    keys: [[0, [1.2, -40.0]], [M.goalOne, [1.4, -47.0]], [M.goalOne + 14, [1.4, -47.0]]],
  },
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
const createNetRipple = (z, beats) => {
  const geometry = new THREE.PlaneGeometry(7.0, 2.25, 14, 8);
  const material = new THREE.MeshBasicMaterial({
    color: 0xffffff, wireframe: true, transparent: true, opacity: 0.2, depthWrite: false,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(0, 1.15, z < 0 ? z - 1.55 : z + 1.55);
  const base = geometry.attributes.position.array.slice();
  return {
    mesh,
    update(frame) {
      const strength = beats.reduce((max, at) => {
        const elapsed = frame - at;
        const pulse = elapsed < 0 || elapsed > 22
          ? 0 : Math.sin((elapsed / 22) * Math.PI) * Math.exp(-elapsed / 17);
        return Math.max(max, pulse);
      }, 0);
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
  const ballMaterial = env.createStdMaterial(0xf7f7f2, { roughness: 0.55 });
  const seamMaterial = env.createStdMaterial(0x17191d, { roughness: 0.72 });
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 16), ballMaterial);
  sphere.castShadow = true;
  group.add(sphere);
  const seam = new THREE.Mesh(new THREE.TorusGeometry(0.132, 0.012, 6, 24), seamMaterial);
  seam.rotation.x = Math.PI / 2;
  group.add(seam);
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
 * [frame, x, z, y] in SEQUENCE-LOCAL frames.
 * Opening: the ball is leaving Azam's boot at frame 0 and Gading #4 strips
 * it at BEATS.interception (frame 12), mid-shot.
 * Montage: goal beats are taken from the audio script so the HUD flips on
 * each impact and the 1-2 lands BEFORE the cut back inside.
 */
const BALL_OPENING = [
  [0, 0.25, -15.7, 0.18],
  [6, 0.2, -15.0, 0.22],
  [BEATS.interception, -0.1, -13.8, 0.14],
  [BEATS.hookCut, -1.5, -16.0, 0.14],
  [BEATS.touchline, -5.0, -17.5, 0.14],
  [BEATS.sceneTwo, -2.5, -28.0, 0.14],
  [BEATS.sceneThree - 1, -1.0, -30.0, 0.14],
];

const BALL_MONTAGE = [
  [0, 1.2, -38.0, 0.14],
  [M.goalOne - 4, 1.3, -47.0, 0.5],
  [M.goalOne, 1.5, -50.6, 0.82],
  [M.goalOne + 6, 1.5, -50.7, 0.16],
  [M.equaliser - 30, 2.5, -30.0, 0.14],
  [M.equaliser - 20, 2.7, 30.0, 0.14],
  [M.equaliser, 2.6, 50.6, 0.88],
  [M.equaliser + 6, 2.6, 50.7, 0.16],
  [M.winner - 32, -1.0, -30.0, 0.14],
  [M.winner - 20, -1.4, -47.0, 0.5],
  [M.winner, -1.5, -50.6, 0.82],
  [M.winner + 6, -1.5, -50.7, 0.16],
  [M.end, -1.5, -50.7, 0.16],
];

/** One crisp boot swing for the frame-0 pass, read from the frozen rest pose
 * so it stays deterministic even when Remotion renders frames out of order. */
const passKick = ({ from = 0, to = 14, swing = 0.6 } = {}) => ({ frame, rig, parts }) => {
  const leg = findBodyPart(parts, ['rightleg', 'legright', 'r_leg', 'leftleg', 'legleft']);
  if (!leg?.rotation) return;
  const rest = rig?.userData?.__buluhRestSnapshot?.get(leg);
  const base = rest?.rotation?.x ?? leg.rotation.x;
  const p = clamp((frame - from) / Math.max(1, to - from), 0, 1);
  leg.rotation.x = base - Math.sin(Math.PI * (0.25 + p * 0.75)) * swing;
};

const coordsOf = (key) => [key[1], key[2], key[3]];
const sampleBall = (path, frame) => {
  if (frame <= path[0][0]) return coordsOf(path[0]);
  for (let i = 0; i < path.length - 1; i++) {
    const from = path[i];
    const to = path[i + 1];
    if (frame <= to[0]) {
      const k = smooth((frame - from[0]) / Math.max(1, to[0] - from[0]));
      return [lerp(from[1], to[1], k), lerp(from[2], to[2], k), lerp(from[3], to[3], k)];
    }
  }
  return coordsOf(path[path.length - 1]);
};

const divePose = (frame, { start, end, z, dir = 1, recover = 20 }) => {
  if (frame < start) return null;
  const up = 1 - smooth(clamp((frame - end - 6) / recover, 0, 1));
  const k = clamp((frame - start) / Math.max(1, end - start), 0, 1);
  const e = smooth(k) * up;
  return {
    x: dir * 2.4 * e,
    y: 0.5 * Math.sin(Math.PI * Math.min(1, k * 1.25)) * up,
    z,
    rz: -1.0 * e,
    ry: z < 0 ? 0 : Math.PI,
  };
};

const buildActors = (offset, mode) => {
  /** Dialogue window only when this mode plays that line. */
  const gwin = (id) => (mode === 'opening' ? win(id, offset) : { start: 1e9, duration: 0 });
  /** Montage-local beat in local seconds; never fires in opening mode. */
  const mb = (local) => (mode === 'montage' ? sec(local) : 1e9);
  const spans = (montageSpans, openingSpans) => (mode === 'montage' ? montageSpans : openingSpans);
  return [
  {
    name: 'coach',
    Class: SoccerCoachOutfitApp,
    outfit: 'navyCoach',
    scale: 0.95,
    position: COACH_AT,
    rotationY: Math.PI / 2,
    animate: combineActorPresets(
      athleticIdle({ phaseOffset: 1.1, breathHz: 0.45, lean: 0 }),
      coachTouchlineTalk({ start: gwin('e9_02').start, duration: gwin('e9_02').duration, phaseOffset: 1.1 }),
      headShake({ start: gwin('e9_02').start + 0.4, duration: 1.0, angle: 0.2 }),
    ),
  },
  {
    name: 'azam',
    Class: AzamApp,
    outfit: 'matchJersey',
    scale: 0.96,
    animate: combineActorPresets(
      athleticIdle({ phaseOffset: 1.9 }),
      runDuring(spans([], [[0, BEATS.touchline]]), { speed: 3.1, stride: 0.3, bob: 0.016, start: 0.4 }),
      mode === 'opening' ? passKick({ from: 0, to: BEATS.interception + 2, swing: 0.55 }) : null,
      surpriseFlinch({ start: mode === 'opening' ? sec(BEATS.interception) : 1e9, duration: 0.6, recoil: 0.18, stepBack: 0.1 }),
      headShake({ start: mode === 'opening' ? sec(BEATS.interception) + 0.7 : 1e9, duration: 0.9, angle: 0.2 }),
      dejectedHeadHang({ start: mode === 'opening' ? sec(BEATS.gadingCloseUp) : 1e9, drop: 0.3, duration: 0.7, hold: 3.0, recover: 0.9 }),
      surpriseFlinch({ start: mb(M.goalOne), duration: 0.6, recoil: 0.16, stepBack: 0.1 }),
    ),
    setup: (app) => app.setArmbandVisible?.(false),
  },
  {
    name: 'rizal',
    Class: SoccerOutfitApp,
    outfit: 'soccerRedWhite',
    scale: 0.96,
    animate: combineActorPresets(
      athleticIdle({ phaseOffset: 3.4, lean: 0 }),
      runDuring(spans([[M.equaliser - 12, M.equaliser + 6]], [[0, BEATS.touchline]]), { speed: 3.4, stride: 0.32, bob: 0.018, start: 1.0 }),
      talkingUrgent({ side: 'left', start: gwin('e9_01').start + 0.6, duration: gwin('e9_01').duration, phaseOffset: 3.4 }),
      headShake({ start: mode === 'opening' ? sec(BEATS.interception) + 0.5 : 1e9, duration: 0.9, angle: 0.22 }),
      celebrationJump({ start: sec(M.equaliser), duration: 1.1, height: 0.3, repeats: 2 }),
      victoryPump({ side: 'left', start: sec(M.equaliser) + 0.3, duration: 1.4, lift: 1.3 }),
      dejectedHeadHang({ start: sec(M.winner), drop: 0.36, duration: 0.8, hold: Infinity, torsoSlump: 0.13 }),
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
    animate: combineActorPresets(
      athleticIdle({ phaseOffset: 5.1 }),
      runDuring(spans([[0, M.goalOne + 14]], [[0, BEATS.touchline]]), { speed: 3.2, stride: 0.3, bob: 0.016, start: 0.6 }),
      // 3/4 INTO the lens for the smug line (QA fix #3).
      talkingUrgent({ side: 'left', start: gwin('e9_04').start, duration: gwin('e9_04').duration, point: -1.2, phaseOffset: 5.1 }),
      headNod({ start: gwin('e9_04').start + 0.4, duration: 1.0, repeats: 2, angle: 0.16 }),
      celebrationJump({ start: sec(M.goalOne), duration: 1.2, height: 0.3, repeats: 2 }),
      celebrationJump({ start: sec(M.winner), duration: 1.2, height: 0.3, repeats: 2 }),
      victoryPump({ side: 'right', start: sec(M.winner) + 0.2, duration: 1.5, lift: 1.35 }),
      idleFidget({ seed: 4, every: 3.4, twitch: 0.1, amount: 0.04 }),
    ),
    setup: (app) => gadingKit(app, 4),
  },
  {
    name: 'gadingWinger',
    Class: SoccerOutfitApp,
    outfit: 'soccerRedWhite',
    scale: 0.97,
    animate: combineActorPresets(
      athleticIdle({ phaseOffset: 6.7 }),
      runDuring(spans([], [[0, BEATS.touchline]]), { speed: 2.9, stride: 0.27, bob: 0.014, start: 1.4 }),
      celebrationJump({ start: sec(M.goalOne), duration: 1.1, height: 0.26, repeats: 1 }),
      surpriseFlinch({ start: sec(M.equaliser), duration: 0.6, recoil: 0.2, stepBack: 0.12 }),
      dejectedHeadHang({ start: sec(M.equaliser) + 0.4, drop: 0.34, duration: 0.8, hold: 2.4, recover: 1.0 }),
      crowdWave({ start: 24.0, phase: 1.6, amplitude: 0.09, speed: 1.5, armLift: 0.55 }),
      microGlance({ seed: 12, every: 3.1, glance: 0.4, angle: 0.32 }),
    ),
    setup: (app) => gadingKit(app, 11),
  },
  {
    name: 'buluhRunner',
    Class: SoccerOutfitApp,
    outfit: 'soccerRedWhite',
    scale: 0.94,
    animate: combineActorPresets(
      athleticIdle({ phaseOffset: 8.2 }),
      runDuring(spans([], [[0, BEATS.touchline]]), { speed: 3.0, stride: 0.28, bob: 0.015, start: 2.0 }),
      surpriseFlinch({ start: mode === 'opening' ? sec(BEATS.interception) : 1e9, duration: 0.6, recoil: 0.16, stepBack: 0.1 }),
      disappointedSlump({ start: sec(M.goalOne) + 0.4, duration: 0.7, amount: 0.15, hold: 3.0, recover: 1.0 }),
      celebrationJump({ start: sec(M.equaliser) + 0.05, duration: 1.0, height: 0.26, repeats: 2 }),
      crowdWave({ start: 24.4, phase: 0.3, amplitude: 0.1, speed: 1.5, armLift: 0.6 }),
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
    animate: combineActorPresets(
      athleticIdle({ phaseOffset: 0.9, breathHz: 0.5 }),
      disappointedSlump({ start: sec(M.goalOne) + 0.3, duration: 0.8, amount: 0.18, hold: 2.4, recover: 1.0 }),
      disappointedSlump({ start: sec(M.winner) + 0.3, duration: 0.8, amount: 0.2, hold: Infinity }),
    ),
    setup: (app) => buluhKeeperKit(app),
  },
  {
    name: 'gadingKeeper',
    Class: SoccerOutfitApp,
    outfit: 'hulubalangKeeper',
    scale: 0.96,
    animate: combineActorPresets(
      athleticIdle({ phaseOffset: 2.5, breathHz: 0.5 }),
      dejectedHeadHang({ start: sec(M.equaliser) + 0.3, drop: 0.35, duration: 0.8, hold: 2.4, recover: 1.0 }),
    ),
    setup: (app) => gadingKeeperKit(app),
  },
  ];
};

const openCam = stitchKeys(
  // 0-45 | HOOK: 3/4 on Azam striking the pass. Gading #4 cuts the lane at
  // frame 12; the whistle + ball-thud land on frame 0. No static back-of-head.
  cameraShot({ from: T(0), to: T(BEATS.hookCut),
    positionFrom: [-1.0, 2.5, -25.0], positionTo: [-0.8, 2.5, -24.5],
    targetFrom: [-1.0, 1.2, -15.0], targetTo: [-1.0, 1.22, -14.8], fovFrom: 42, fovTo: 40 }),
  // hookCut–touchline | wider, smooth pan across the break and Buluh's reaction.
  cameraShot({ from: T(BEATS.hookCut), to: T(BEATS.touchline),
    positionFrom: [-6.0, 2.6, -13.0], positionTo: [-5.0, 2.5, -15.0],
    targetFrom: [-1.0, 1.1, -15.0], targetTo: [-3.0, 1.1, -18.0], fovFrom: 50, fovTo: 46 }),
  // touchline–sceneTwo | coach on the touchline.
  cameraShot({ from: T(BEATS.touchline), to: T(BEATS.sceneTwo),
    positionFrom: [-21.5, 2.1, -9.5], positionTo: [-22.2, 2.06, -9.1],
    targetFrom: [COACH_AT[0], 1.15, COACH_AT[2]], targetTo: [COACH_AT[0], 1.18, COACH_AT[2]], fovFrom: 42, fovTo: 38 }),
  // sceneTwo–gadingCloseUp | high pressure: Buluh small, Gading patient.
  cameraShot({ from: T(BEATS.sceneTwo), to: T(BEATS.gadingCloseUp),
    positionFrom: [-16.0, 7.0, -20.0], positionTo: [-14.0, 6.6, -18.0],
    targetFrom: [-1.0, 1.0, -32.0], targetTo: [-1.5, 1.0, -33.0], fovFrom: 50, fovTo: 46 }),
  // gadingCloseUp–sceneThree | 3/4 FRONT on the Gading captain.
  cameraShot({ from: T(BEATS.gadingCloseUp), to: T(BEATS.sceneThree),
    positionFrom: [4.2, 1.55, -30.5], positionTo: [4.0, 1.6, -31.0],
    targetFrom: [0.2, 1.3, -36.0], targetTo: [0.2, 1.32, -36.0], fovFrom: 38, fovTo: 35 }),
);

const montageCam = stitchKeys(
  // Gading corner, behind the Buluh goal.
  cameraShot({ from: T(0), to: T(39),
    positionFrom: [1.5, 3.4, -31.5], positionTo: [1.6, 3.3, -32.2],
    targetFrom: [1.0, 1.0, -46.5], targetTo: [1.1, 0.95, -47.0], fovFrom: 48, fovTo: 45 }),
  // Buluh quick free kick, behind the Gading goal.
  cameraShot({ from: T(39), to: T(76),
    positionFrom: [3.2, 2.5, 17.5], positionTo: [3.0, 2.4, 18.5],
    targetFrom: [2.8, 1.0, 47.5], targetTo: [2.8, 0.95, 48.0], fovFrom: 45, fovTo: 42 }),
  // Second Gading corner, low side angle with a clean net (no black strut).
  cameraShot({ from: T(76), to: T(M.end),
    positionFrom: [-8.0, 1.8, -38.0], positionTo: [-7.0, 1.8, -39.0],
    targetFrom: [0.0, 1.1, -49.0], targetTo: [0.5, 1.05, -49.5], fovFrom: 46, fovTo: 43 }),
);

/** Factory: `opening` runs global 0–408, `montage` runs 822–940. */
const buildStadiumDirector = (mode) => (renderer, size) => {
  const offset = mode === 'montage' ? BEATS.sceneFour : 0;
  const ballPath = mode === 'montage' ? BALL_MONTAGE : BALL_OPENING;
  const moves = mode === 'montage' ? MOVES_MONTAGE : MOVES_OPENING;
  const stageOf = mode === 'montage' ? () => null : stageOpening;
  const montageStage = {
    coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
    azam: P(-5, -34, 0.2),
    rizal: P(2, -29, -2.1),
    gadingCaptain: P(0.8, -36.5, Math.PI),
    gadingWinger: P(8, -30, Math.PI),
    buluhRunner: P(-14, -33, 0.3),
    buluhKeeper: P(0, -48.5, 0),
    gadingKeeper: P(0, 48.5, Math.PI),
  };
  return createStage(renderer, {
    ...size,
    environment: StadiumApp,
    environmentOptions: { score: [0, 0] },
    // QA fix #4: hide the garbled 3D pitch scoreboard text entirely.
    grade: (scene, env) => {
      if (env?.characterParts?.scoreboard) env.characterParts.scoreboard.visible = false;
    },
    extra: (scene, { env }) => {
      const ball = createMatchBall(env);
      ball.group.position.set(0, 0.14, -14);
      const nearRipple = createNetRipple(-50, mode === 'montage' ? [M.goalOne, M.winner] : []);
      const farRipple = createNetRipple(50, mode === 'montage' ? [M.equaliser] : []);
      scene.add(ball.group, nearRipple.mesh, farRipple.mesh);
      return { ball, nearRipple, farRipple };
    },
    dispose: ({ extra }) => {
      extra.ball?.dispose();
      extra.nearRipple?.dispose();
      extra.farRipple?.dispose();
    },
    actors: buildActors(offset, mode),
    onFrame: ({ frame, extra, actors, env }) => {
      const stage = mode === 'montage' ? montageStage : stageOf(frame);
      actors.forEach((actor) => {
        const slot = stage?.[actor.name];
        if (!slot) return;
        let { x, z, rot } = slot;
        const move = moves.find((entry) => entry.name === actor.name && frame >= entry.from && frame <= entry.to);
        if (move) {
          const p = sampleMove(move.keys, frame);
          x = p.x;
          z = p.z;
          if (Math.hypot(p.dx, p.dz) > 0.15) rot = Math.atan2(p.dx, p.dz);
        }
        // Keeper dives own x/y/roll after staging (goal impacts only).
        const dive = actor.name === 'buluhKeeper'
          ? (mode === 'montage'
            ? (divePose(frame, { start: M.goalOne - 6, end: M.goalOne, z: -48.5, dir: 1 })
               || divePose(frame, { start: M.winner - 6, end: M.winner, z: -48.5, dir: -1 }))
            : null)
          : actor.name === 'gadingKeeper' && mode === 'montage'
            ? divePose(frame, { start: M.equaliser - 6, end: M.equaliser, z: 48.5, dir: 1 })
            : null;
        if (dive) {
          actor.rig.position.set(dive.x, dive.y, dive.z);
          actor.rig.rotation.y = dive.ry;
          actor.rig.rotation.z = dive.rz;
        } else {
          actor.rig.position.set(x, 0, z);
          actor.rig.rotation.y = rot;
          actor.rig.rotation.z = 0;
        }
      });
      // 3D board is hidden; keep the data hook harmless.
      env?.characterParts?.scoreboard?.userData?.setScore?.(0, 0);
      extra.nearRipple?.update(frame);
      extra.farRipple?.update(frame);
      const ball = extra.ball?.group;
      if (!ball) return;
      const [bx, bz, by] = sampleBall(ballPath, frame);
      const bounce = by <= 0.18 ? Math.abs(Math.sin(frame * 0.19)) * 0.02 : 0;
      ball.position.set(bx, by + bounce, bz);
      ball.rotation.z = frame * 0.1;
    },
    camera: {
      fov: 46,
      ease: smooth,
      keys: mode === 'montage' ? montageCam : openCam,
    },
    // QA fix #1: steady cameras everywhere. The ONLY shake allowed is a
    // <=0.04-unit, <=5-frame micro impact at the two corner-goal net hits.
    postCamera: mode === 'montage'
      ? (() => {
        const hitA = dampedShake({ startFrame: M.goalOne, durationFrames: 5, intensity: 0.028, frequency: 4 });
        const hitB = dampedShake({ startFrame: M.winner, durationFrames: 5, intensity: 0.032, frequency: 4 });
        return (context) => {
          hitA(context);
          hitB(context);
        };
      })()
      : undefined,
  });
};

export const createStadiumOpening = buildStadiumDirector('opening');
export const createStadiumMontage = buildStadiumDirector('montage');
