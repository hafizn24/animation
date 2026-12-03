import * as THREE from 'three';
import { createStage, clamp, lerp, smooth } from '../../scene/stageKit.js';
import { StadiumApp } from '../../../../environments/stadium.js';
import { SoccerCoachOutfitApp } from '../../../../characters/character-coach.js';
import { SoccerOutfitApp } from '../../../../characters/character-soccer.js';
import { AzamApp } from '../../../../characters/character-azam.js';
import { createClubKitTexture } from '../../../../characters/core/kits.js';
import { ALL_LINES, BEATS, SCENES } from '../timings.js';
import {
  athleticIdle,
  cameraShot,
  celebrationJump,
  combineActorPresets,
  coachTouchlineTalk,
  crowdWave,
  dampedShake,
  dejectedHeadHang,
  disappointedSlump,
  findBodyPart,
  headNod,
  headShake,
  headTurn,
  idleFidget,
  microGlance,
  stitchKeys,
  talkingUrgent,
  walkCycle,
} from '../../presets/index.js';

const FPS = 30;
const sec = (frames) => frames / FPS;
/** Sequence-local camera time: Scene3D hands the director a local frame. */
const T = (frames) => (frames - 0.01) / FPS;
const TL = (globalFrame, offset) => T(globalFrame - offset);
const COACH_AT = [-30.5, 0, -12];
const BULUH_GOAL = -50;
const PADANG_GOAL = 50;

const P = (x, z, rot = 0) => ({ x, z, rot });

/** Dialogue window in SEQUENCE-LOCAL seconds. */
const win = (id, offset) => {
  const line = ALL_LINES.find((entry) => entry.id === id);
  if (!line) throw new Error(`Episode 10: unknown line ${id}`);
  return { start: sec(line.fromFrame - offset), duration: sec(line.toFrame - line.fromFrame + 6) };
};

const localBeat = (global, offset) => global - offset;

const runDuring = (spans, opts) => {
  const run = walkCycle(opts);
  const park = walkCycle({ ...opts, start: 1e9 });
  return (context) => (
    spans.some(([from, to]) => context.frame >= from && context.frame <= to)
      ? run(context)
      : park(context)
  );
};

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

const sampleBall = (path, frame) => {
  if (frame <= path[0][0]) return path[0].slice(1);
  for (let i = 0; i < path.length - 1; i++) {
    const from = path[i];
    const to = path[i + 1];
    if (frame <= to[0]) {
      const k = smooth((frame - from[0]) / Math.max(1, to[0] - from[0]));
      return [lerp(from[1], to[1], k), lerp(from[2], to[2], k), lerp(from[3], to[3], k)];
    }
  }
  return path[path.length - 1].slice(1);
};

/* Episode-10-only beat mechanics. Each writes `baseline + envelope` on rig
 * parts, so they layer over the shared presets without touching their
 * defaults (Episodes 1-9 are untouched). Baselines are captured on the first
 * call, before any other preset in the stack writes to the part. */
const LEFT_ARM = ['leftarm', 'armleft', 'l_arm', 'tangan_kiri'];
const RIGHT_ARM = ['rightarm', 'armright', 'r_arm', 'tangan_kanan'];
const LEFT_LEG = ['leftleg', 'legleft', 'l_leg', 'kaki_kiri'];
const RIGHT_LEG = ['rightleg', 'legright', 'r_leg', 'kaki_kanan'];
const TORSO = ['torso', 'badan', 'body'];

const beatBase = (obj, key) => {
  if (!obj?.rotation) return null;
  if (!obj.userData) obj.userData = {};
  const store = obj.userData.__e10BeatBase || (obj.userData.__e10BeatBase = {});
  if (!store[key]) store[key] = obj.rotation.clone();
  return store[key];
};

const setPart = (obj, base, rx = 0, ry = 0, rz = 0) => {
  if (!obj?.rotation || !base) return;
  obj.rotation.x = base.x + rx;
  obj.rotation.y = base.y + ry;
  obj.rotation.z = base.z + rz;
};

/** Fast backlift -> boot-on-ball contact -> follow-through. */
const kickSwing = ({ at, side = 'right', duration = 0.7, power = 1.4 }) => (context) => {
  const d = context.t - at;
  if (d < -0.12 || d > duration) return;
  const attack = smooth(clamp((d + 0.12) / 0.18, 0, 1));
  const recover = smooth(clamp((d - 0.24) / Math.max(0.1, duration - 0.24), 0, 1));
  const swing = d < 0.1 ? lerp(-0.7, 1.05 * power, attack) : lerp(1.05 * power, 0, recover);
  const leg = findBodyPart(context.parts, side === 'right' ? RIGHT_LEG : LEFT_LEG);
  const arm = findBodyPart(context.parts, side === 'right' ? LEFT_ARM : RIGHT_ARM);
  const torso = findBodyPart(context.parts, TORSO);
  if (leg) setPart(leg, beatBase(leg, 'kick'), swing, 0, 0);
  if (arm) setPart(arm, beatBase(arm, 'kick'), -0.45 * swing, 0, 0);
  if (torso) setPart(torso, beatBase(torso, 'kick'), -0.2 * (1 - recover), 0, 0);
};

/** Keeper's sideways reach; the rig tilt/drift itself is applied in onFrame. */
const keeperReach = ({ at, dir = 1, duration = 0.8 }) => (context) => {
  const d = context.t - at;
  if (d < 0 || d > duration) return;
  const e = Math.sin(Math.PI * clamp(d / duration, 0, 1));
  const left = findBodyPart(context.parts, LEFT_ARM);
  const right = findBodyPart(context.parts, RIGHT_ARM);
  if (left) setPart(left, beatBase(left, 'dive'), -0.75 * e, 0, dir * 0.65 * e);
  if (right) setPart(right, beatBase(right, 'dive'), -0.75 * e, 0, -dir * 0.65 * e);
};

/** Frame-0 slide tackle: lead leg extended, trail leg tucked, torso low. */
const slideLunge = ({ from = 0, to = 20 }) => (context) => {
  const d = context.frame - from;
  if (d < 0 || d > to - from) return;
  const e = Math.sin(Math.PI * clamp((d + 4) / (to - from + 4), 0, 1));
  const lead = findBodyPart(context.parts, RIGHT_LEG);
  const trail = findBodyPart(context.parts, LEFT_LEG);
  const torso = findBodyPart(context.parts, TORSO);
  if (lead) setPart(lead, beatBase(lead, 'slide'), 0.85 * e, 0, 0);
  if (trail) setPart(trail, beatBase(trail, 'slide'), -0.45 * e, 0, 0);
  if (torso) setPart(torso, beatBase(torso, 'slide'), -0.35 * e, 0, 0);
};

/** Azam's interception: one boot across the pass, plant cleat nailed to y=0. */
const blockLunge = ({ at, duration = 18 }) => (context) => {
  const d = context.frame - at;
  if (d < -4 || d > duration) return;
  const block = Math.sin(Math.PI * clamp((d + 4) / 14, 0, 1));
  const pass = d > 10 ? Math.sin(Math.PI * clamp((d - 10) / (duration - 10), 0, 1)) : 0;
  const boot = findBodyPart(context.parts, RIGHT_LEG);
  const torso = findBodyPart(context.parts, TORSO);
  // The left leg is deliberately left at baseline: its cleat stays at turf
  // level while the right boot steps across the passing lane. No rig lift is
  // applied in onFrame either, so Azam never floats at the contact frame.
  if (boot) setPart(boot, beatBase(boot, 'block'), 0.78 * block + 0.55 * pass, 0, 0);
  if (torso) setPart(torso, beatBase(torso, 'block'), -0.28 * block, 0, 0);
};

/* Kits ---------------------------------------------------------------- */
const padangKit = (app) => {
  app.changeOutfit('soccerRedWhite');
  const texture = createClubKitTexture('padang-lalang');
  app.materials.jerseyStriped.map = texture;
  app.materials.jerseyStriped.emissiveMap = texture;
  app.materials.jerseyStriped.needsUpdate = true;
  // Locked grassroots red/green — no luxury strip, no name, no number,
  // and critically no captain armband for the speaking opponent.
  app.materials.jerseySolid.color.setHex(0xb02a2a);
  app.materials.jerseySolid.emissive?.setHex(0xb02a2a);
  app.materials.shorts.color.setHex(0x15803d);
  app.materials.shorts.emissive?.setHex(0x15803d);
  app.setPlayerPrint('', 0, false);
  app.setArmbandVisible(false);
  app.setBootsVisible(true);
};

const buluhKit = (app, name, number) => {
  app.changeOutfit('soccerRedWhite');
  app.setPlayerPrint(name, number);
  app.setArmbandVisible(false);
  app.setBootsVisible(true);
};

const keeperKit = (app, padang = false) => {
  app.changeOutfit(padang ? 'hulubalangBlackOrange' : 'awayBlueWhite');
  if (padang) padangKit(app);
  else app.setPlayerPrint('BULUH', 1);
  app.setArmbandVisible(false);
};

/* Ball + net ----------------------------------------------------------- */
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

/* Per-scene configuration --------------------------------------------- */
const sceneStart = (index) => SCENES[index - 1].fromFrame;
const sceneEnd = (index) => sceneStart(index) + SCENES[index - 1].durationFrames;
const O1 = sceneStart(1);
const O2 = sceneStart(2);
const O3 = sceneStart(3);
const O4 = sceneStart(4);

const CONFIG = {
  1: {
    offset: sceneStart(1),
    stages: (frame) => {
      if (frame < BEATS.firstCut) return {
        coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
        azam: P(-1.1, -18.2, 0.35),
        padangPlayer: P(0.3, -16.9, -0.3),
        padangWinger: P(9, -14, 0.2),
        buluhRunner: P(-6, -20, 0.2),
        buluhKeeper: P(0, -48.5, 0),
        padangKeeper: P(0, 48.5, Math.PI),
      };
      if (frame < ALL_LINES[2].fromFrame) return {
        coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
        azam: P(-1.2, -16.5, 0.2),
        padangPlayer: P(0.0, -15.7, 0.3),
        padangWinger: P(9, -12, 0.2),
        buluhRunner: P(-5, -17, 0.2),
        buluhKeeper: P(0, -48.5, 0),
        padangKeeper: P(0, 48.5, Math.PI),
      };
      return {
        coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
        azam: P(-2, -15, 0.2),
        // Boots 0.7m off the ball, not planted inside the mesh.
        padangPlayer: P(1.2, -11.75, 0.35),
        padangWinger: P(9, -11, 0.2),
        // Off the camera sightline so the two shirts never intersect.
        buluhRunner: P(-3.2, -17.6, 0.2),
        buluhKeeper: P(0, -48.5, 0),
        padangKeeper: P(0, 48.5, Math.PI),
      };
    },
    moves: [
      { name: 'padangPlayer', keys: [[0, [0.3, -16.9]], [10, [-0.4, -16.6]], [20, [-0.8, -16.2]], [45, [0.0, -15.7]], [156, [1.2, -11.75]], [239, [0.75, -8.7]]] },
      // Azam holds his reaction mark through e10_02 — no unframed back fill.
      { name: 'azam', keys: [[0, [-1.1, -18.2]], [45, [-1.2, -16.5]], [156, [-1.2, -16.5]], [239, [-3, -13]]] },
    ],
    // Loose ball deflects laterally off the sliding boot at frame ~10.
    ball: [[0, 0.9, -16.2, 0.13], [6, 0.4, -16.35, 0.13], [12, -0.6, -16.1, 0.22], [20, -1.4, -15.7, 0.16], [45, -0.2, -15.2, 0.13], [156, 0.7, -11.2, 0.13], [239, 0.3, -8.2, 0.13]],
    ripples: [],
    slide: { actor: 'padangPlayer', from: 0, to: 22 },
    camera: [
      // 0-45 | LOW TRACKING: slider's boot, loose ball and Azam all held inside
      // the centre action zone. Wider fov + re-centred target stop the left crop.
      cameraShot({ from: T(0), to: T(BEATS.firstCut),
        positionFrom: [5.8, 1.05, -23.2], positionTo: [5.5, 1.05, -22.7],
        targetFrom: [-0.35, 0.95, -17.1], targetTo: [-0.1, 0.95, -16.8], fovFrom: 58, fovTo: 54 }),
      // 45-88 | hard cut straight into Azam's 3/4-front reaction — no back hold.
      cameraShot({ from: T(BEATS.firstCut), to: T(ALL_LINES[1].fromFrame),
        positionFrom: [-4.8, 1.35, -12.8], positionTo: [-4.5, 1.35, -12.6],
        targetFrom: [-1.2, 1.45, -16.5], targetTo: [-1.2, 1.45, -16.5], fovFrom: 42, fovTo: 39 }),
      // Azam's line — steady 3/4 front, held back so his head stays framed.
      cameraShot({ from: T(ALL_LINES[1].fromFrame), to: T(ALL_LINES[2].fromFrame),
        positionFrom: [-4.8, 1.4, -12.6], positionTo: [-4.6, 1.4, -12.4],
        targetFrom: [-1.2, 1.45, -16.5], targetTo: [-1.2, 1.45, -16.5], fovFrom: 40, fovTo: 38 }),
      // Padang player's line — distinct angle, steady 3/4 front, sincere.
      cameraShot({ from: T(ALL_LINES[2].fromFrame), to: T(sceneEnd(1)),
        positionFrom: [5.0, 1.7, -7.0], positionTo: [4.8, 1.7, -6.8],
        targetFrom: [0.6, 1.5, -11.5], targetTo: [0.6, 1.5, -11.5], fovFrom: 40, fovTo: 38 }),
    ],
  },
  2: {
    offset: sceneStart(2),
    stages: (frame) => {
      if (frame < ALL_LINES[4].fromFrame) return {
        coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
        azam: P(-5, -28, 0.2), rizal: P(1.5, -30, -0.3),
        padangPlayer: P(-1.5, -28, 0.4), padangWinger: P(6, -24, 0.2),
        buluhRunner: P(-9, -26, 0.2), buluhKeeper: P(0, -48.5, 0),
        padangKeeper: P(0, 48.5, Math.PI),
      };
      if (frame < ALL_LINES[5].fromFrame) return {
        coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
        azam: P(-6, -31, 0.2), rizal: P(1, -34, -0.3),
        padangPlayer: P(-2, -30, 0.4), padangWinger: P(6, -27, 0.2),
        buluhRunner: P(-10, -29, 0.2), buluhKeeper: P(0, -48.5, 0),
        padangKeeper: P(0, 48.5, Math.PI),
      };
      return {
        coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
        azam: P(-6, -36, 0.2), rizal: P(1.5, -39.5, 0.3),
        // Two red/green forwards sprint into the box at the keeper's lane.
        padangPlayer: P(1.8, -45.5, Math.PI), padangWinger: P(3.0, -44, Math.PI),
        buluhRunner: P(-10, -36, 0.2), buluhKeeper: P(0, -48.5, 0),
        padangKeeper: P(0, 48.5, Math.PI),
      };
    },
    moves: [
      { name: 'padangPlayer', keys: [[239, [-1.5, -28]], [326, [-2, -30]], [407, [3.5, -40]], [450, [0.8, -44.5]], [524, [1.2, -46.5]]] },
      { name: 'padangWinger', keys: [[239, [6, -24]], [326, [6, -27]], [407, [6, -38]], [450, [3.0, -45.0]], [524, [2.2, -45.8]]] },
      { name: 'rizal', keys: [[239, [1.5, -30]], [326, [1, -34]], [407, [3.2, -42]], [524, [2.5, -43.5]]] },
    ],
    // Ball sits at the keeper's feet while the press closes his passing lane.
    ball: [[239, -1, -28, 0.14], [300, 0.5, -31, 0.14], [326, -0.5, -33, 0.14], [407, -1.0, -47.8, 0.14], [460, -1.1, -47.5, 0.14], [524, -0.8, -47.2, 0.14]],
    ripples: [],
    slide: null,
    camera: [
      // Relentless press — high angle makes Buluh look small and rushed.
      cameraShot({ from: TL(239, O2), to: TL(ALL_LINES[4].fromFrame, O2),
        positionFrom: [-8, 6.5, -20], positionTo: [-7, 6.2, -21],
        targetFrom: [-1, 1, -30], targetTo: [-0.5, 1, -31], fovFrom: 50, fovTo: 46 }),
      // Touchline cut: Coach calling instructions, 3/4 front.
      cameraShot({ from: TL(ALL_LINES[4].fromFrame, O2), to: TL(ALL_LINES[5].fromFrame, O2),
        positionFrom: [-24.5, 2.0, -9.0], positionTo: [-24.2, 2.0, -8.8],
        targetFrom: [COACH_AT[0], 1.2, COACH_AT[2]], targetTo: [COACH_AT[0], 1.22, COACH_AT[2]], fovFrom: 42, fovTo: 38 }),
      // Pressed keeper + two sprinting opponents, Rizal calling in foreground.
      // Wide enough that the lead runner never fills the frame and hides the box.
      cameraShot({ from: TL(ALL_LINES[5].fromFrame, O2), to: TL(sceneEnd(2), O2),
        positionFrom: [4.5, 2.0, -36], positionTo: [4.2, 2.1, -37],
        targetFrom: [0.5, 1.2, -45], targetTo: [0.4, 1.2, -45.5], fovFrom: 50, fovTo: 46 }),
    ],
  },
  3: {
    offset: sceneStart(3),
    stages: (frame) => {
      if (frame < BEATS.buluhEqualiser) return {
        coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
        azam: P(-2, -44, 0.3), rizal: P(-8, -40, 0.2),
        padangPlayer: P(1.4, -46, 0), padangWinger: P(6, -44, 0),
        buluhRunner: P(-6, -42, 0.2), buluhKeeper: P(0, -48.5, 0),
        padangKeeper: P(0, 48.5, Math.PI),
      };
      if (frame < ALL_LINES[7].fromFrame) return {
        coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
        azam: P(-2, -34, 0.3), rizal: P(1.6, 42, 0),
        padangPlayer: P(-4, 38, Math.PI), padangWinger: P(5, 40, Math.PI),
        buluhRunner: P(-6, 36, 0.2), buluhKeeper: P(0, -48.5, 0),
        padangKeeper: P(0, 48.5, Math.PI),
      };
      if (frame < ALL_LINES[8].fromFrame) return {
        coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
        azam: P(-2, -30, 0.3), rizal: P(-0.4, -27, -Math.PI / 2),
        padangPlayer: P(0.5, -30, 0.25), padangWinger: P(6, -28, 0.2),
        buluhRunner: P(-6, -30, 0.2), buluhKeeper: P(0, -48.5, 0),
        padangKeeper: P(0, 48.5, Math.PI),
      };
      return {
        coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
        azam: P(-2, -30, 0.3), rizal: P(-0.4, -27, -Math.PI / 2),
        padangPlayer: P(0.5, -30, 0.25), padangWinger: P(6, -28, 0.2),
        buluhRunner: P(-6, -30, 0.2), buluhKeeper: P(0, -48.5, 0),
        padangKeeper: P(0, 48.5, Math.PI),
      };
    },
    moves: [
      { name: 'rizal', keys: [[524, [-8, -40]], [548, [2.0, 22]], [572, [1.6, 42]], [601, [-0.4, -27]]] },
      { name: 'padangPlayer', keys: [[524, [1.4, -46]], [548, [3, -44]], [601, [0.5, -30]], [738, [0.5, -30]]] },
    ],
    ball: [[524, 1.2, -38, 0.14], [540, 1.4, -45, 0.5], [546, 1.5, -50.6, 0.82], [552, 1.5, -50.7, 0.16],
      [560, 2.5, 20, 0.14], [568, 2.6, 44, 0.6], [572, 2.6, 50.6, 0.86], [578, 2.6, 50.7, 0.16],
      [601, 0.5, -30, 0.14], [738, 0.5, -30, 0.14]],
    ripples: [{ z: BULUH_GOAL, beats: [BEATS.padangGoalOne] }, { z: PADANG_GOAL, beats: [BEATS.buluhEqualiser] }],
    dives: [
      { actor: 'buluhKeeper', at: BEATS.padangGoalOne, dir: -1 },
      { actor: 'padangKeeper', at: BEATS.buluhEqualiser, dir: 1 },
    ],
    slide: null,
    camera: [
      // Padang's 0-1 — behind the Buluh goal, net ripple readable.
      cameraShot({ from: TL(524, O3), to: TL(BEATS.buluhEqualiser, O3),
        positionFrom: [1.6, 3.2, -32], positionTo: [1.7, 3.1, -33],
        targetFrom: [1.0, 1.0, -47], targetTo: [1.0, 0.95, -47], fovFrom: 48, fovTo: 45 }),
      // Buluh's 1-1 — clean net, no black strut.
      cameraShot({ from: TL(BEATS.buluhEqualiser, O3), to: TL(ALL_LINES[7].fromFrame, O3),
        positionFrom: [3.2, 2.4, 18], positionTo: [3.0, 2.4, 19],
        targetFrom: [2.6, 1.0, 47], targetTo: [2.6, 0.95, 48], fovFrom: 46, fovTo: 43 }),
      // PEMAIN PADANG rallies — sincere 3/4 front from the opposite side.
      cameraShot({ from: TL(ALL_LINES[7].fromFrame, O3), to: TL(ALL_LINES[8].fromFrame, O3),
        positionFrom: [4.0, 1.6, -22], positionTo: [3.8, 1.6, -22],
        targetFrom: [0.5, 1.35, -30], targetTo: [0.5, 1.35, -30], fovFrom: 38, fovTo: 36 }),
      // Azam points the cover for Rizal — low 3/4 front, grounded.
      cameraShot({ from: TL(ALL_LINES[8].fromFrame, O3), to: TL(sceneEnd(3), O3),
        positionFrom: [-6.5, 1.35, -24], positionTo: [-6.2, 1.4, -24],
        targetFrom: [-2, 1.3, -30], targetTo: [-2, 1.32, -30], fovFrom: 36, fovTo: 34 }),
    ],
  },
  4: {
    offset: sceneStart(4),
    stages: (frame) => {
      if (frame < BEATS.azamInterception) return {
        coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
        azam: P(-3, -38, 0.3), rizal: P(-8, -34, 0.2),
        padangPlayer: P(1.2, -46, 0), padangWinger: P(5.5, -43, 0),
        buluhRunner: P(-6, -40, 0.2), buluhKeeper: P(0, -48.5, 0),
        padangKeeper: P(0, 48.5, Math.PI),
      };
      if (frame < ALL_LINES[10].fromFrame) return {
        coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
        azam: P(-1, -38.2, 0.3), rizal: P(-0.4, -33, -Math.PI / 2),
        // One red/green attacker stays inside the 3/4 shot, 1.3-1.6m from
        // Azam, driving the pass forward into the blocking boot.
        padangPlayer: P(0.0, -39.3, -0.46), padangWinger: P(5.5, -34.5, Math.PI),
        buluhRunner: P(-6, -36, 0.2), buluhKeeper: P(0, -48.5, 0),
        padangKeeper: P(0, 48.5, Math.PI),
      };
      if (frame < ALL_LINES[11].fromFrame) return {
        coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
        azam: P(-4, -30, 0.3), rizal: P(2.5, 42, Math.PI),
        padangPlayer: P(-2, 38, Math.PI), padangWinger: P(5, 40, Math.PI),
        buluhRunner: P(-7, 36, 0.2), buluhKeeper: P(0, -48.5, 0),
        padangKeeper: P(0, 48.5, Math.PI),
      };
      if (frame < ALL_LINES[12].fromFrame) return {
        coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
        azam: P(-4, -30, 0.3), rizal: P(2.5, 42, Math.PI),
        padangPlayer: P(-2, 38, Math.PI), padangWinger: P(5, 40, Math.PI),
        buluhRunner: P(-7, 36, 0.2), buluhKeeper: P(0, -48.5, 0),
        padangKeeper: P(0, 48.5, Math.PI),
      };
      return {
        coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
        // Post-whistle: four staggered silhouettes, none on the same sightline.
        azam: P(0.5, -27.5, 0.2), rizal: P(1.8, -30.0, 0.2),
        padangPlayer: P(-1.0, -28.8, 0.35), padangWinger: P(5, -28, 0.2),
        buluhRunner: P(-2.2, -30.2, 0.1), buluhKeeper: P(0, -48.5, 0),
        padangKeeper: P(0, 48.5, Math.PI),
      };
    },
    moves: [
      // The cut at 780 hides the sprint into the interception lane. From there
      // the attacker drives a short pass from his boot into Azam's block.
      { name: 'padangPlayer', keys: [[738, [1.2, -46]], [770, [1.4, -48]], [779, [1.4, -48]], [780, [0.15, -39.6]], [785, [0.0, -39.3]], [800, [0.2, -37.2]], [805, [0.3, -36.6]], [905, [-2, 38]], [988, [-1.0, -28.8]]] },
      { name: 'rizal', keys: [[738, [-8, -34]], [785, [-0.4, -33]], [844, [-4, -30]], [905, [2.5, 42]], [988, [1.8, -30.0]]] },
      { name: 'azam', keys: [[738, [-3, -38]], [785, [-1, -38.2]], [844, [-4, -30]], [988, [0.5, -27.5]]] },
    ],
    // Contact at 785, deflected upfield and clear by 806 — no slow roll.
    // Padang's short pass leaves the attacker's boot at 780, meets Azam's
    // outstretched boot on the 785 contact frame (~2cm clear of the mesh), then
    // deflects upfield into Buluh's counter lane. No foot-inside-ball clipping.
    ball: [[738, 1.2, -38, 0.14], [764, 1.4, -46, 0.5], [770, 1.5, -50.6, 0.82], [776, 1.5, -50.7, 0.16],
      [780, -0.12, -39.35, 0.30], [782, -0.35, -39.0, 0.27], [783, -0.50, -38.82, 0.25],
      [785, -0.675, -38.375, 0.20], [786, -0.50, -38.30, 0.26], [787, -0.30, -38.0, 0.26],
      [790, 0.0, -36.8, 0.22], [800, 0.2, -34.2, 0.16], [806, 0.6, -28.0, 0.18],
      [812, 0.9, -26.0, 0.14], [844, 0, -28, 0.14], [905, 2.5, 42, 0.14],
      [912, 2.5, 49, 0.8], [916, 2.5, 50.6, 0.85], [922, 2.5, 50.7, 0.16], [988, 0, 0, 0.14], [1082, 0, 0, 0.14]],
    ripples: [{ z: BULUH_GOAL, beats: [BEATS.padangGoalTwo] }, { z: PADANG_GOAL, beats: [BEATS.buluhEqualiserLate + 4] }],
    dives: [
      { actor: 'buluhKeeper', at: BEATS.padangGoalTwo, dir: -1 },
      { actor: 'padangKeeper', at: BEATS.buluhEqualiserLate, dir: 1 },
    ],
    block: { actor: 'azam', at: BEATS.azamInterception },
    camera: [
      // Padang's 1-2 — behind the Buluh goal.
      cameraShot({ from: TL(738, O4), to: TL(BEATS.azamInterception - 5, O4),
        positionFrom: [1.5, 3.2, -32], positionTo: [1.6, 3.1, -33],
        targetFrom: [1.0, 1.0, -47], targetTo: [1.0, 0.95, -47], fovFrom: 48, fovTo: 45 }),
      // Azam's block — low 3/4 front: we see his face, the stepping boot and
      // the pass being cut out, never a static back-of-head hold.
      cameraShot({ from: TL(BEATS.azamInterception - 5, O4), to: TL(800, O4),
        positionFrom: [5.2, 0.6, -32.5], positionTo: [5.0, 0.7, -32.5],
        targetFrom: [-1, 0.85, -38.2], targetTo: [-1, 0.85, -38.2], fovFrom: 46, fovTo: 42 }),
      // His first touch launches the counter — tracking, not a hero close-up.
      cameraShot({ from: TL(800, O4), to: TL(ALL_LINES[10].fromFrame, O4),
        positionFrom: [-5.0, 2.0, -28], positionTo: [-4.6, 2.0, -28],
        targetFrom: [0, 1.2, -32], targetTo: [0.5, 1.2, -32], fovFrom: 44, fovTo: 42 }),
      // Coach shouting from the touchline — 3/4 front, distinct from scene 2's angle.
      cameraShot({ from: TL(ALL_LINES[10].fromFrame, O4), to: TL(ALL_LINES[11].fromFrame, O4),
        positionFrom: [-23.0, 1.7, -8.4], positionTo: [-22.7, 1.75, -8.2],
        targetFrom: [COACH_AT[0], 1.2, COACH_AT[2]], targetTo: [COACH_AT[0], 1.22, COACH_AT[2]], fovFrom: 40, fovTo: 37 }),
      // Rizal buries the 2-2 — 3/4 front on the finish; keeper's dive readable.
      cameraShot({ from: TL(ALL_LINES[11].fromFrame, O4), to: TL(ALL_LINES[12].fromFrame, O4),
        positionFrom: [4.0, 2.2, 30], positionTo: [3.8, 2.2, 31],
        targetFrom: [1.6, 1.3, 45], targetTo: [1.6, 1.3, 45], fovFrom: 44, fovTo: 40 }),
      // Full-time — wide, exhausted, no celebration. Whistle + HUD on e10_13.
      cameraShot({ from: TL(ALL_LINES[12].fromFrame, O4), to: TL(sceneEnd(4), O4),
        positionFrom: [-8, 3.0, -20], positionTo: [-7.5, 3.1, -20],
        targetFrom: [0, 1.2, -30], targetTo: [0, 1.2, -30], fovFrom: 52, fovTo: 48 }),
    ],
  },
};

const buildActors = (index) => {
  const offset = sceneStart(index);
  const cfg = CONFIG[index];
  const gwin = (id) => win(id, offset);
  const speaking = (id) => gwin(id);
  const silent = { start: 1e9, duration: 0 };
  const near = (id) => (index === 1 || index === 3 || index === 4 ? speaking(id) : silent);

  return [
    {
      name: 'coach', Class: SoccerCoachOutfitApp, outfit: 'navyCoach', scale: 0.95,
      position: COACH_AT, rotationY: Math.PI / 2,
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 1.1, breathHz: 0.45, lean: 0 }),
        coachTouchlineTalk({ start: index === 2 ? speaking('e10_05').start : index === 4 ? speaking('e10_11').start : 1e9,
          duration: index === 2 ? speaking('e10_05').duration : index === 4 ? speaking('e10_11').duration : 0, phaseOffset: 1.1 }),
        headShake({ start: index === 2 ? speaking('e10_05').start + 0.5 : 1e9, duration: 1.0, angle: 0.2 }),
      ),
    },
    {
      name: 'azam', Class: AzamApp, outfit: 'matchJersey', scale: 0.96,
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 1.9 }),
        runDuring(index === 1 ? [[0, 45]] : index === 4 ? [[localBeat(BEATS.azamInterception, offset) - 6, localBeat(BEATS.azamInterception, offset) - 1]] : [],
          { speed: 3.0, stride: 0.28, bob: 0.015, start: 0.4 }),
        // Cut at frame 45 lands on a live head snap, not a held back-of-head.
        index === 1 ? headTurn({ start: sec(BEATS.firstCut), duration: 0.22, angle: 0.32, hold: 0.35, returnDuration: 0.3 }) : null,
        talkingUrgent({ side: 'right', start: index === 1 ? speaking('e10_02').start : index === 3 ? speaking('e10_09').start : 1e9,
          duration: index === 1 ? speaking('e10_02').duration : index === 3 ? speaking('e10_09').duration : 0, phaseOffset: 1.9 }),
        headNod({ start: localBeat(BEATS.buluhEqualiser, offset) / FPS, duration: 0.8, repeats: 2, angle: 0.16 }),
        dejectedHeadHang({ start: localBeat(BEATS.fullTime, offset) / FPS, drop: 0.26, duration: 0.7, hold: 3, recover: 1 }),
        // Last in the stack so the block boot beats the run cycle.
        index === 4 ? blockLunge({ at: localBeat(BEATS.azamInterception - 3, offset) }) : null,
      ),
      setup: (app) => app.setArmbandVisible?.(false),
    },
    {
      name: 'rizal', Class: SoccerOutfitApp, outfit: 'soccerRedWhite', scale: 0.96,
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 3.4, lean: 0 }),
        runDuring(index === 2 ? [[localBeat(ALL_LINES[5].fromFrame, offset), sceneEnd(index) - offset]]
          : index === 3 ? [[localBeat(BEATS.buluhEqualiser, offset) - 12, localBeat(BEATS.buluhEqualiser, offset) + 6]]
            : index === 4 ? [[localBeat(ALL_LINES[11].fromFrame, offset), localBeat(BEATS.buluhEqualiserLate, offset) + 6]] : [],
          { speed: 3.3, stride: 0.3, bob: 0.016, start: 1.0 }),
        talkingUrgent({ side: 'left', start: index === 2 ? speaking('e10_06').start : index === 4 ? speaking('e10_12').start : 1e9,
          duration: index === 2 ? speaking('e10_06').duration : index === 4 ? speaking('e10_12').duration : 0, phaseOffset: 3.4 }),
        celebrationJump({ start: localBeat(BEATS.buluhEqualiser, offset) / FPS, duration: 0.9, height: 0.26, repeats: 1 }),
        celebrationJump({ start: localBeat(BEATS.buluhEqualiserLate, offset) / FPS, duration: 0.9, height: 0.28, repeats: 1 }),
        dejectedHeadHang({ start: localBeat(BEATS.fullTime, offset) / FPS, drop: 0.3, duration: 0.8, hold: 2.4, recover: 1 }),
        // Last so the contact swing wins over the run cycle.
        // Contact frames sit ~4-6 frames ahead of the HUD flip (net ripple).
        index === 3 ? kickSwing({ at: sec(BEATS.buluhEqualiser - 4 - offset) })
          : index === 4 ? kickSwing({ at: sec(BEATS.buluhEqualiserLate - 2 - offset) }) : null,
      ),
      setup: (app) => buluhKit(app, 'RIZAL', 10),
    },
    {
      name: 'padangPlayer', Class: SoccerOutfitApp, outfit: 'soccerRedWhite', scale: 0.97,
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 5.1 }),
        runDuring(index === 1 ? [[0, 45]]
          : index === 2 ? [[localBeat(ALL_LINES[5].fromFrame, offset), sceneEnd(index) - offset]]
            : index === 4 ? [[localBeat(ALL_LINES[10].fromFrame, offset), localBeat(BEATS.azamInterception, offset)]] : [],
          { speed: 3.1, stride: 0.3, bob: 0.016, start: 0.6 }),
        talkingUrgent({ side: 'left', start: index === 1 ? speaking('e10_03').start : index === 3 ? speaking('e10_08').start : 1e9,
          duration: index === 1 ? speaking('e10_03').duration : index === 3 ? speaking('e10_08').duration : 0, point: -1.1, phaseOffset: 5.1 }),
        headNod({ start: index === 3 ? speaking('e10_08').start + 0.5 : 1e9, duration: 1.0, repeats: 2, angle: 0.16 }),
        celebrationJump({ start: localBeat(BEATS.padangGoalOne, offset) / FPS, duration: 1.0, height: 0.26, repeats: 1 }),
        celebrationJump({ start: localBeat(BEATS.padangGoalTwo, offset) / FPS, duration: 1.0, height: 0.26, repeats: 1 }),
        crowdWave({ start: 10, phase: 0.7, amplitude: 0.08, speed: 1.5, armLift: 0.5 }),
        idleFidget({ seed: 5, every: 3.6, twitch: 0.08, amount: 0.03 }),
        dejectedHeadHang({ start: localBeat(BEATS.fullTime, offset) / FPS, drop: 0.28, duration: 0.7, hold: 3, recover: 1 }),
        // Last so the slide/contact mechanics win over idle and run cycles.
        index === 1 ? slideLunge({ from: 0, to: 22 })
          : index === 3 ? kickSwing({ at: sec(BEATS.padangGoalOne - 6 - offset) })
            : index === 4 ? kickSwing({ at: sec(BEATS.padangGoalTwo - 6 - offset) }) : null,
      ),
      setup: (app) => padangKit(app),
    },
    {
      name: 'padangWinger', Class: SoccerOutfitApp, outfit: 'soccerRedWhite', scale: 0.96,
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 6.7 }),
        runDuring(index === 2 ? [[localBeat(ALL_LINES[5].fromFrame, offset), sceneEnd(index) - offset]] : [],
          { speed: 2.9, stride: 0.27, bob: 0.014, start: 1.4 }),
        celebrationJump({ start: localBeat(BEATS.padangGoalTwo, offset) / FPS, duration: 1.0, height: 0.24, repeats: 1 }),
        microGlance({ seed: 12, every: 3.3, glance: 0.4, angle: 0.3 }),
      ),
      setup: (app) => padangKit(app),
    },
    {
      name: 'buluhRunner', Class: SoccerOutfitApp, outfit: 'soccerRedWhite', scale: 0.94,
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 8.2 }),
        disappointedSlump({ start: localBeat(BEATS.padangGoalTwo, offset) / FPS + 0.3, duration: 0.6, amount: 0.14, hold: 3, recover: 1 }),
        headNod({ start: localBeat(BEATS.buluhEqualiserLate, offset) / FPS, duration: 0.9, repeats: 2, angle: 0.15 }),
        dejectedHeadHang({ start: localBeat(BEATS.fullTime, offset) / FPS, drop: 0.28, duration: 0.7, hold: 2.4, recover: 1 }),
      ),
      setup: (app) => buluhKit(app, 'BULUH', 6),
    },
    {
      name: 'buluhKeeper', Class: SoccerOutfitApp, outfit: 'awayBlueWhite', scale: 0.96,
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 0.9, breathHz: 0.5 }),
        headShake({ start: index === 2 ? speaking('e10_06').start + 0.6 : 1e9, duration: 1.2, angle: 0.16 }),
        disappointedSlump({ start: localBeat(BEATS.padangGoalTwo, offset) / FPS + 0.3, duration: 0.7, amount: 0.18, hold: 3, recover: 1 }),
        dejectedHeadHang({ start: localBeat(BEATS.fullTime, offset) / FPS, drop: 0.3, duration: 0.8, hold: 2.4, recover: 1 }),
        index === 3 ? keeperReach({ at: localBeat(BEATS.padangGoalOne, offset) / FPS, dir: -1 })
          : index === 4 ? keeperReach({ at: localBeat(BEATS.padangGoalTwo, offset) / FPS, dir: -1 }) : null,
      ),
      setup: (app) => keeperKit(app, false),
    },
    {
      name: 'padangKeeper', Class: SoccerOutfitApp, outfit: 'soccerRedWhite', scale: 0.96,
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 2.5, breathHz: 0.5 }),
        dejectedHeadHang({ start: localBeat(BEATS.buluhEqualiserLate, offset) / FPS, drop: 0.3, duration: 0.8, hold: 2.4, recover: 1 }),
        index === 3 ? keeperReach({ at: localBeat(BEATS.buluhEqualiser, offset) / FPS, dir: 1 })
          : index === 4 ? keeperReach({ at: localBeat(BEATS.buluhEqualiserLate, offset) / FPS, dir: 1 }) : null,
      ),
      setup: (app) => keeperKit(app, true),
    },
  ];
};

const buildStadiumDirector = (index) => (renderer, size) => {
  const cfg = CONFIG[index];
  const offset = cfg.offset;
  return createStage(renderer, {
    ...size,
    environment: StadiumApp,
    environmentOptions: { score: [0, 0] },
    grade: (scene, env) => {
      // The in-3D scoreboard text is unreadable in 9:16 — the DOM HUD owns it.
      if (env?.characterParts?.scoreboard) env.characterParts.scoreboard.visible = false;
      if (index === 4) {
        scene.traverse((child) => {
          if (child.isLight) child.intensity = (child.intensity ?? 1) * 0.86;
        });
      }
    },
    extra: (scene, { env }) => {
      const ball = createMatchBall(env);
      const ripples = cfg.ripples.map(({ z, beats }) => createNetRipple(z, beats.map((b) => b - offset)));
      scene.add(ball.group, ...ripples.map((r) => r.mesh));
      return { ball, ripples };
    },
    dispose: ({ extra }) => {
      extra.ball?.dispose();
      extra.ripples?.forEach((r) => r.dispose());
    },
    actors: buildActors(index),
    onFrame: ({ frame, actors, extra }) => {
      const global = frame + offset;
      const stage = cfg.stages(global);
      actors.forEach((actor) => {
        const slot = stage[actor.name];
        if (!slot) return;
        let { x, z, rot } = slot;
        const move = cfg.moves.find((entry) => entry.name === actor.name && global >= entry.keys[0][0] && global <= entry.keys[entry.keys.length - 1][0]);
        if (move) {
          const p = sampleMove(move.keys, global);
          x = p.x;
          z = p.z;
          if (Math.hypot(p.dx, p.dz) > 0.15) rot = Math.atan2(p.dx, p.dz);
        }
        actor.rig.position.set(x, 0, z);
        actor.rig.rotation.y = rot;
        actor.rig.rotation.z = 0;
      });

      // Frame-0 slide: the Padang player goes low and skids through the ball.
      if (cfg.slide) {
        const actor = actors.find((a) => a.name === cfg.slide.actor);
        if (actor && frame >= cfg.slide.from && frame <= cfg.slide.to) {
          // Frame 0 is already mid-slide, not the start of the motion.
          const k = clamp((frame - cfg.slide.from + 8) / (cfg.slide.to - cfg.slide.from + 8), 0, 1);
          const e = Math.sin(Math.PI * Math.min(1, k * 1.15)) * (1 - smooth(k));
          actor.rig.position.y = 0.13 * e;
          actor.rig.rotation.z = -0.85 * e;
        }
      }

      // Azam's block: a step across the passing lane with boot extension.
      if (cfg.block) {
        const actor = actors.find((a) => a.name === cfg.block.actor);
        const at = cfg.block.at - offset;
        if (actor && Math.abs(frame - at) <= 10) {
          const e = 1 - smooth(clamp(Math.abs(frame - at) / 10, 0, 1));
          actor.rig.rotation.z = -0.46 * e;
          actor.rig.position.x += 0.32 * e;
          // No vertical lift here: the plant cleat stays on the turf at y=0.
        }
      }

      // Keepers actually dive at contact — tilt, drift and (from the preset)
      // reaching gloves — so no goal beat ends with an upright statue.
      (cfg.dives || []).forEach(({ actor: name, at, dir }) => {
        const actor = actors.find((a) => a.name === name);
        const d = frame - (at - offset);
        if (!actor || d < -2 || d > 20) return;
        const e = smooth(clamp((d + 2) / 6, 0, 1)) * (1 - smooth(clamp((d - 6) / 14, 0, 1)));
        actor.rig.rotation.z = dir * 0.72 * e;
        actor.rig.position.x += dir * 0.55 * e;
        actor.rig.position.y = 0.1 * e;
      });

      extra.ripples.forEach((r) => r.update(frame));
      const [bx, bz, by] = sampleBall(cfg.ball, global);
      const bounce = by <= 0.18 ? Math.abs(Math.sin(global * 0.19)) * 0.02 : 0;
      extra.ball.group.position.set(bx, by + bounce, bz);
      extra.ball.group.rotation.z = global * 0.1;
    },
    camera: { fov: 46, ease: smooth, keys: stitchKeys(...cfg.camera) },
    postCamera: index === 3 || index === 4
      ? (() => {
        const small = (at) => dampedShake({ startFrame: at - offset, durationFrames: 5, intensity: 0.026, frequency: 4 });
        const hits = [BEATS.padangGoalOne, BEATS.buluhEqualiser, BEATS.padangGoalTwo, BEATS.buluhEqualiserLate]
          .filter((at) => at >= offset && at < sceneEnd(index))
          .map(small);
        return (context) => hits.forEach((hit) => hit(context));
      })()
      : undefined,
  });
};

export const createSceneOne = buildStadiumDirector(1);
export const createSceneTwo = buildStadiumDirector(2);
export const createSceneThree = buildStadiumDirector(3);
export const createSceneFour = buildStadiumDirector(4);
