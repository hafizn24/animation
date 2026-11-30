import * as THREE from 'three';
import { createStage, clamp, lerp, smooth } from '../../scene/stageKit.js';
import { StadiumApp } from '../../../../environments/stadium.js';
import { SoccerCoachOutfitApp } from '../../../../characters/character-coach.js';
import { SoccerOutfitApp } from '../../../../characters/character-soccer.js';
import { AzamApp } from '../../../../characters/character-azam.js';
import { createClubKitTexture } from '../../../../characters/core/kits.js';
import { ALL_LINES, BEATS, FIRST_SCORE, FINAL_SCORE } from '../timings.js';
import {
  athleticIdle,
  cameraPresets,
  cameraShot,
  coachTouchlineTalk,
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
  idleFidget,
  impactZoom,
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
void talk;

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
  // Scene 2 — Azam on the ball, #4 pressing 3m off his diagonal shoulder,
  // #9 closing from the midfield lane, Rizal covering clear on the near side.
  // Projection-checked against the 355-457 two-shot camera: no overlaps.
  s2: {
    coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
    azam: P(-6, -34, 0.2),
    rizal: P(-1, -29.5, -2.2),
    harimauForward: P(1.0, -41.0, -0.785),
    harimauDefender: P(-5.5, -38, -0.12),
    buluhRunner: P(-14, -28, 0.4),
    buluhKeeper: P(0, -48.5, 0),
    harimauKeeper: P(0, 48.5, Math.PI),
  },
  // Scene 3 — the through ball, #9 arriving from midfield to run onto it.
  s3: {
    coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
    azam: P(-4, -33, -2.2),
    rizal: P(2, -29, -2.16),
    harimauForward: P(0.8, -36.5, Math.PI),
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
  // Scene 5 — centre-circle debrief: the whole squad clustered tight inside
  // the frame (|x| <= 2) catching their breath, opponents walking away.
  s5: {
    coach: P(COACH_AT[0], COACH_AT[2], Math.PI / 2),
    azam: P(-1.2, 1.0, -0.45),
    rizal: P(1.2, 0.6, -0.7),
    harimauForward: P(16, -12, 2.4),
    harimauDefender: P(-18, -8, -2.2),
    buluhRunner: P(-0.2, -1.0, -0.45),
    buluhKeeper: P(2.0, -1.5, -0.6),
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

/** Frame-ranged world paths (metres) layered on top of the static stage.
 *  A span here is also exactly where that character's `runDuring` leg cycle
 *  plays — the STRICT rule: no walk/run animation when the world delta is 0. */
const MOVES = [
  // Kickoff: the three Buluh players drop and press together.
  { name: 'azam', from: 0, to: 100, keys: [[0, [-8, -26]], [100, [-4, -30]]] },
  { name: 'rizal', from: 0, to: 100, keys: [[0, [6, -18]], [100, [10, -22]]] },
  { name: 'harimauForward', from: 0, to: 100, keys: [[0, [0, -20]], [100, [-4, -26]]] },
  { name: 'harimauDefender', from: 0, to: 100, keys: [[0, [10, -14]], [100, [4, -20]]] },
  { name: 'buluhRunner', from: 0, to: 100, keys: [[0, [-16, -22]], [100, [-12, -28]]] },
  // First blow: #9 runs onto the through ball from midfield, strikes from
  // ~10m out (z -40.7, goal at -50), decelerates and celebrates — never
  // runs into the keeper at z -48.5.
  { name: 'harimauForward', from: 458, to: 628, keys: [
    [458, [0.8, -36.5]], [520, [0.8, -36.5]], [550, [1.0, -40.0]],
    [566, [1.05, -40.7]], [578, [1.8, -38.9]], [628, [1.8, -38.9]],
  ] },
  // Equaliser: Azam dribbles with the ball at his feet and plays the pass
  // at 808; Rizal sprints the overlap on the right wing, takes the ball in
  // stride and strikes from ~11m out (z 39.2, goal at 50.6) — 9m clear of
  // the diving keeper. Both then jog back to the centre circle together.
  { name: 'azam', from: 756, to: 930, keys: [
    [756, [-7, 8]], [806, [-6, 14]], [808, [-6, 14.4]], [830, [-5, 17]],
    [856, [-4.6, 22]], [884, [-1.5, 34]], [930, [-1.2, 1.0]],
  ] },
  { name: 'rizal', from: 756, to: 930, keys: [
    [756, [6, 12]], [806, [4, 20]], [830, [3.2, 27]], [842, [2.9, 36.5]],
    // 1-1 strike: 10m back from the goal line (z 40.5 vs 50.6), dx=0/dz>0 so
    // `atan2(dx,dz)` locks him at rotationY=0 — chest to the +Z goal, back to
    // the camera. The diving keeper at z 48.5 is ~8m clear: zero overlap.
    [848, [2.9, 39.0]], [856, [2.9, 40.5]], [864, [2.9, 40.5]],
    [886, [2.9, 40.5]], [930, [1.2, 0.6]],
  ] },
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
/** Wireframe ripple that pulses across the goal net on both goal beats. */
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
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 16), ballMaterial);
  sphere.castShadow = true;
  group.add(sphere);
  const seam = new THREE.Mesh(new THREE.TorusGeometry(0.132, 0.012, 6, 24), seamMaterial);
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
  [0, 0.0, -18.0, 0.14],
  [100, 1.0, -19.5, 0.14],
  [210, -4.8, -33.6, 0.14],
  [458, -5.0, -34.4, 0.14],
  [520, -5.6, -34.8, 0.14],
  // 0-1: through ball splits the defence, #9 takes it in stride at the edge
  // of the box and strikes from ~10m (frame 570) into the far corner.
  [540, -0.8, -38.4, 0.32],
  [552, 1.0, -40.0, 0.14],
  [566, 1.05, -40.7, 0.14],
  [578, 2.0, -46.2, 0.5],
  [600, 2.7, -49.8, 0.7],
  [612, 2.8, -50.6, 0.78],
  [625, 2.8, -50.7, 0.16],
  [628, 0.0, -2.0, 0.14],
  // 1-1: ball at Azam's feet (756-806), through pass at 808 into Rizal's
  // overlap. Rizal strikes from 10m out (frame 846, z 40.5 at his foot); the
  // ball flies down the shot line past the diving keeper (z 48.5) into the net.
  [756, -7.0, 8.6, 0.14],
  [806, -6.0, 14.2, 0.14],
  [808, -6.0, 14.2, 0.14],
  [818, 2.4, 22.5, 0.3],
  [826, 2.8, 26.5, 0.14],
  [838, 2.85, 33.0, 0.14],
  [846, 2.9, 40.5, 0.16],
  [854, 2.7, 50.6, 0.88],
  [866, 2.6, 50.7, 0.16],
  [900, 0.0, 0.0, 0.14],
  [1245, 0.0, 0.0, 0.14],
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
  // Black 3D pitch scoreboard starts at 0-0; live score is driven below from
  // the same JSON the HUD reads, so board + HUD can never disagree.
  environmentOptions: { score: [0, 0] },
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
      animate: combineActorPresets(
        // Feet planted on the touchline; breathing + weight shift live here.
        athleticIdle({ phaseOffset: 1.1, breathHz: 0.45, lean: 0 }),
        // Two-hand tactical gestures, synced to his dialogue windows.
        coachTouchlineTalk({ start: win('e8_02').start, duration: win('e8_02').duration, phaseOffset: 1.1 }),
        coachTouchlineTalk({ start: win('e8_07').start, duration: win('e8_07').duration, pressHz: 1.6, phaseOffset: 1.1 }),
        headNod({ start: win('e8_02').start + 0.5, duration: 1.2, repeats: 2, angle: 0.18 }),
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
        athleticIdle({ phaseOffset: 1.9 }),
        // Leg cycle ONLY while the world path actually moves him.
        runDuring([[0, 100], [756, 806], [856, 930]], { speed: 3.1, stride: 0.3, bob: 0.016, start: 0.4 }),
        // "Aku nampak! Kau cover tengah!" — urgent on-pitch callout.
        talkingUrgent({ side: 'right', start: win('e8_05').start, duration: win('e8_05').duration, phaseOffset: 1.9 }),
        surpriseFlinch({ start: sec(BEATS.conceded), duration: 0.6, recoil: 0.18, stepBack: 0.1 }),
        headShake({ start: sec(BEATS.conceded) + 0.7, duration: 0.9, angle: 0.2, frequency: 3.4 }),
        // "Rizal, overlap! Aku hantar sekarang!"
        talkingUrgent({ side: 'left', start: win('e8_08').start, duration: win('e8_08').duration, point: -1.3, phaseOffset: 1.9 }),
        victoryPump({ side: 'right', start: sec(BEATS.equaliser) + 0.15, duration: 1.3, lift: 1.2 }),
        headNod({ start: win('e8_10').start, duration: 1.1, repeats: 2, angle: 0.16 }),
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
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 3.4, lean: 0 }),
        runDuring([[0, 100], [756, 848], [886, 930]], { speed: 3.4, stride: 0.32, bob: 0.018, start: 1.0 }),
        // "Azam! Belakang kau!" — shoulder check + urgent point.
        talkingUrgent({ side: 'left', start: win('e8_04').start, duration: win('e8_04').duration, phaseOffset: 3.4 }),
        headTurn({ start: win('e8_04').start, duration: 0.5, angle: 0.55, hold: 1.5, returnDuration: 0.5, torsoFollow: 0.3 }),
        headShake({ start: sec(BEATS.conceded) + 0.4, duration: 0.9, angle: 0.24 }),
        dejectedHeadHang({ start: sec(BEATS.conceded) + 0.6, drop: 0.34, duration: 0.7, hold: 2.4, recover: 0.9, torsoSlump: 0.12 }),
        celebrationJump({ start: sec(BEATS.equaliser), duration: 1.1, height: 0.3, repeats: 2 }),
        victoryPump({ side: 'left', start: sec(BEATS.equaliser) + 0.35, duration: 1.4, lift: 1.3 }),
        // Post-match: chest heaving, determined gesture — feet stay planted.
        talkingUrgent({ side: 'right', start: win('e8_10').start, duration: win('e8_10').duration, point: -0.95, leanTorso: 0.05, pulseHz: 1.6, phaseOffset: 3.4 }),
        shoulderShrug({ start: win('e8_10').start, duration: 1.0, lift: 0.24, headTilt: 0.1, side: 'left' }),
        headNod({ start: win('e8_10').start + 1.1, duration: 1.0, repeats: 2, angle: 0.18 }),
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
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 5.1 }),
        // Sprint onto the through ball and the strike; planted afterwards.
        runDuring([[0, 100], [458, 578], [756, 890]], { speed: 3.2, stride: 0.3, bob: 0.016, start: 0.6 }),
        celebrationJump({ start: sec(BEATS.conceded) + 0.1, duration: 1.3, height: 0.34, repeats: 2 }),
        victoryPump({ side: 'right', start: sec(BEATS.conceded) + 0.5, duration: 1.5, lift: 1.35 }),
        dejectedHeadHang({ start: sec(BEATS.equaliser) + 0.4, drop: 0.4, duration: 0.8, hold: Infinity, torsoSlump: 0.15 }),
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
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 6.7 }),
        runDuring([[0, 100], [756, 890]], { speed: 2.9, stride: 0.27, bob: 0.014, start: 1.4 }),
        celebrationJump({ start: sec(BEATS.conceded) + 0.4, duration: 1.1, height: 0.26, repeats: 1 }),
        victoryPump({ side: 'left', start: sec(BEATS.conceded) + 0.7, duration: 1.2, lift: 1.1 }),
        surpriseFlinch({ start: sec(BEATS.equaliser), duration: 0.6, recoil: 0.2, stepBack: 0.12 }),
        dejectedHeadHang({ start: sec(BEATS.equaliser) + 0.5, drop: 0.34, duration: 0.8, hold: Infinity, torsoSlump: 0.14 }),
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
      position: [STAGE.s1a.buluhRunner.x, 0, STAGE.s1a.buluhRunner.z],
      rotationY: 0.2,
      animate: combineActorPresets(
        athleticIdle({ phaseOffset: 8.2 }),
        runDuring([[0, 100], [756, 890]], { speed: 3.0, stride: 0.28, bob: 0.015, start: 2.0 }),
        surpriseFlinch({ start: sec(BEATS.conceded), duration: 0.6, recoil: 0.16, stepBack: 0.1 }),
        disappointedSlump({ start: sec(BEATS.conceded) + 0.5, duration: 0.7, amount: 0.15, hold: 4.8, recover: 1.0 }),
        celebrationJump({ start: sec(BEATS.equaliser) + 0.05, duration: 1.0, height: 0.26, repeats: 2 }),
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
        athleticIdle({ phaseOffset: 2.5, breathHz: 0.5 }),
        dejectedHeadHang({ start: sec(BEATS.equaliser) + 0.3, drop: 0.35, duration: 0.8, hold: Infinity, torsoSlump: 0.12 }),
      ),
      setup: (app) => harimauKeeperKit(app),
    },
  ],
  onFrame: ({ frame, extra, actors, env }) => {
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
    // Timing matches each strike: ball leaves the boot ~16 frames before net.
    const buluhDive = divePose(frame, { start: 596, end: 612, z: -48.5, dir: 1 });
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
    const harimauDive = divePose(frame, { start: 840, end: 854, z: 48.5, dir: 1 });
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

    // Live 3D scoreboard: 0-0 before Goal 1, 0-1 after Goal 1, 1-1 after
    // Goal 2. Values come from audio-script.json, the same source as the HUD.
    env?.characterParts?.scoreboard?.userData?.setScore?.(
      frame >= BEATS.equaliser ? FINAL_SCORE.home : FIRST_SCORE.home,
      frame >= BEATS.conceded ? FIRST_SCORE.away : FIRST_SCORE.away,
    );

    extra.netRipple?.update(frame);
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
    // Hard cuts are two keys sharing a second with different framings;
    // `T(n)` nudges the boundary just under frame n so the cut lands exactly on it.
    keys: stitchKeys(
      // 0-44 | hook: wide from the west touchline, press already moving.
      cameraShot({
        from: T(0), to: T(45),
        positionFrom: [-32.0, 3.1, -32.0], positionTo: [-35.0, 3.45, -28.5],
        targetFrom: [-2.0, 1.15, -22.0], targetTo: [-2.0, 1.15, -23.0],
        fovFrom: 52, fovTo: 49,
      }),
      // 45-99 | high wide of the whole press.
      cameraShot({
        from: T(45), to: T(100),
        positionFrom: [-20.0, 7.4, -36.0], positionTo: [-18.0, 7.2, -33.0],
        targetFrom: [0.0, 1.0, -24.0], targetTo: [0.5, 1.0, -25.0],
        fovFrom: 52, fovTo: 49,
      }),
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
        positionFrom: [2.5, 3.4, -31.5], positionTo: [2.6, 3.3, -32.2],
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
      // 856-883 | celebration two-shot: Rizal fist-pumps at the goal as Azam
      // arrives to join him (verified: both within the portrait FOV).
      cameraShot({
        from: T(856), to: T(884),
        positionFrom: [10.0, 2.2, 47.0], positionTo: [10.0, 2.2, 47.0],
        targetFrom: [1.5, 1.3, 38.0], targetTo: [1.5, 1.3, 38.0],
        fovFrom: 46, fovTo: 44,
      }),
      // 884-929 | chase view from behind: both jog back to the centre circle.
      cameraShot({
        from: T(884), to: T(930),
        positionFrom: [6.0, 2.3, 48.0], positionTo: [3.0, 2.2, 42.0],
        targetFrom: [0.7, 1.3, 36.8], targetTo: [0.0, 1.2, 2.0],
        fovFrom: 48, fovTo: 45,
      }),
      // 930-1040 | settled medium-wide of the centre-circle group: everyone
      // inside the frame, nobody's back blocking the lens.
      cameraShot({
        from: T(930), to: T(1041),
        positionFrom: [-4.3, 1.9, 6.8], positionTo: [-4.0, 1.9, 6.5],
        targetFrom: [0.6, 1.15, 0.9], targetTo: [0.6, 1.18, 0.9],
        fovFrom: 48, fovTo: 46,
      }),
      // 1041-1138 | Rizal's post-match line — he faces the camera 3/4.
      cameraShot({
        from: T(1041), to: T(1139),
        positionFrom: [-2.5, 2.0, 5.0], positionTo: [-2.2, 1.98, 4.7],
        targetFrom: [1.2, 1.3, 0.6], targetTo: [1.2, 1.32, 0.6],
        fovFrom: 38, fovTo: 34,
      }),
      // 1139-1244 | pull back wide for the closer; the whole squad stays
      // comfortably inside the 9:16 frame (|x| <= 2 at 18m distance).
      cameraShot({
        from: T(1139), to: T(1245),
        positionFrom: [-2.0, 2.9, 14.0], positionTo: [-1.0, 3.1, 17.0],
        targetFrom: [0.0, 1.15, 0.8], targetTo: [0.0, 1.18, 0.8],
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
    const zoomB = impactZoom({ startFrame: BEATS.equaliser, durationFrames: 10, amount: 2.2 });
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
  { at: 884, peak: 0.12 },
  { at: 930, peak: 0.15 },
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
