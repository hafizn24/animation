import * as THREE from 'three';
import { createStage, clamp, lerp, smooth } from '../../scene/stageKit.js';
import { RightFlankPitchApp } from '../../../../environments/right-flank-pitch.js';
import { createArmbandProp } from '../../../../environments/armband.js';
import { SoccerCoachOutfitApp } from '../../../../characters/character-coach.js';
import { SoccerOutfitApp } from '../../../../characters/character-soccer.js';
import { AzamApp } from '../../../../characters/character-azam.js';
import { createClubKitTexture } from '../../../../characters/core/kits.js';
import { ALL_LINES } from '../timings.js';
import {
  athleticIdle,
  cameraShot,
  coachTouchlineTalk,
  combineActorPresets,
  dampedShake,
  findBodyPart,
  headNod,
  impactZoom,
  leanIn,
  microGlance,
  stitchKeys,
  talkingUrgent,
  walkCycle,
} from '../../presets/index.js';

const FPS = 30;
const START = 472; // Act 2 begins at global frame 472; all frames below are local.
const sec = (frames) => frames / FPS;
const T = (frames) => (frames - 0.01) / FPS;

const win = (id) => {
  const line = ALL_LINES.find((entry) => entry.id === id);
  if (!line) throw new Error(`Episode 12: unknown line ${id}`);
  return {
    start: sec(line.fromFrame - START),
    duration: sec(line.toFrame - line.fromFrame + 7),
  };
};
const LINE4 = win('e12_04'); // Azam's on-pitch command
const LINE5 = win('e12_05'); // Azam's hero close-up line

/** 480->592 command, 592->682 track, 682->772 tackle, 772->862 pass. */
const BEAT = {
  reveal: 0,
  command: 8,
  track: 120,
  tackle: 210,
  rise: 300,
  pass: 340,
  hero: LINE5.fromFrame * FPS,
  hold: 543,
  glance: 573,
  end: 603,
};

const P = (x, z, rot = 0) => ({ x, z, rot });
const COACH_AT = [33.3, 0, -2];
const RIZAL_AT = [22, 0, 3];
const COVER_AT = [20, 0, 7];

const STAGE = () => ({
  coach: P(33.3, -2, -Math.PI / 2),
  azam: P(29.6, 15, 0.12),
  rizal: P(22, 3, -0.2),
  buluhCover: P(20, 7, 0.1),
  rivalWinger: P(29.6, 13, Math.PI),
});

/** Winger carries the ball +Z down the right flank; Azam tracks then slides. */
const MOVES = [
  {
    name: 'rivalWinger', from: 0, to: BEAT.tackle + 40,
    keys: [
      [0, [30.8, -11]], [BEAT.command, [30.8, -9]],
      [BEAT.track, [30.7, -2]], [BEAT.tackle, [30.6, 8]],
      [BEAT.tackle + 40, [29.6, 13]],
    ],
  },
  {
    name: 'azam', from: 0, to: BEAT.rise,
    keys: [
      [0, [28.6, -14]], [BEAT.command, [28.8, -11]],
      [BEAT.track, [29.2, -4]], [BEAT.tackle, [30.0, 8]],
      [BEAT.tackle + 40, [29.8, 12]], [BEAT.rise, [29.6, 15]],
    ],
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

/** [frame, x, z, y] — ball stays with the winger, is cut out, then cleared. */
const BALL_PATH = [
  [0, 30.8, -11.5, 0.14],
  [BEAT.command, 30.8, -9.5, 0.14],
  [BEAT.track, 30.7, -2, 0.14],
  [BEAT.tackle, 30.6, 8, 0.14],
  [BEAT.tackle + 40, 30.1, 13, 0.13],
  [BEAT.rise, 29.6, 15.2, 0.14],
  [BEAT.pass, 26.5, 20, 0.34],
  [BEAT.end, 23, 25, 0.14],
];

const sampleBall = (frame) => {
  const path = BALL_PATH;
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

/** Pale turf flecks thrown up on the sliding block (deterministic, frame-driven). */
const createTurfSpray = (env) => {
  const group = new THREE.Group();
  const material = env.createStdMaterial(0xbfe0a8, { roughness: 0.9, transparent: true, opacity: 0.85 });
  const flecks = Array.from({ length: 14 }, (_, i) => {
    const mesh = new THREE.Mesh(new THREE.TetrahedronGeometry(0.05 + (i % 3) * 0.012), material);
    const angle = (i / 14) * Math.PI * 2;
    mesh.userData.dir = [Math.cos(angle), 0.5 + (i % 4) * 0.22, Math.sin(angle)];
    group.add(mesh);
    return mesh;
  });
  group.position.set(30, 0.08, 9);
  return {
    group,
    update(frame) {
      const elapsed = frame - BEAT.tackle;
      const life = elapsed < 0 || elapsed > 24 ? 0 : Math.sin((elapsed / 24) * Math.PI);
      group.visible = life > 0.01;
      flecks.forEach((fleck, i) => {
        const d = fleck.userData.dir;
        fleck.position.set(d[0] * life * (0.6 + i * 0.02), d[1] * life * 0.55, d[2] * life * 0.5);
        fleck.rotation.set(frame * 0.2 + i, frame * 0.14, 0);
      });
    },
    dispose() {
      group.parent?.remove(group);
      flecks.forEach((fleck) => fleck.geometry.dispose());
      material.dispose();
    },
  };
};

/** Run only while the world path actually moves. */
const runDuring = (spans, opts) => {
  const run = walkCycle(opts);
  const park = walkCycle({ ...opts, start: 1e9 });
  return (context) => (
    spans.some(([from, to]) => context.frame >= from && context.frame <= to) ? run(context) : park(context)
  );
};

/** One sliding block: low, outward, with a boot swing; returns exactly to rest. */
const slidingBlock = ({ from = BEAT.tackle, hold = 40, recover = 30 } = {}) => ({ frame, rig, parts }) => {
  const k = clamp((frame - from) / Math.max(1, hold), 0, 1);
  const up = 1 - smooth(clamp((frame - from - hold) / recover, 0, 1));
  const e = smooth(k) * up;
  if (!rig) return;
  // Lateral offset is applied in onFrame (after the world-path staging), so
  // the slide is not overwritten by the per-frame x assignment.
  rig.position.y -= 0.22 * e;
  rig.rotation.z = -0.95 * e;
  const leg = findBodyPart(parts, ['rightleg', 'legright', 'r_leg']);
  const rest = rig?.userData?.__buluhRestSnapshot?.get(leg);
  if (leg) leg.rotation.x = (rest?.rotation?.x ?? leg.rotation.x) - 0.7 * e;
};

/** Crisp forward pass off the recovery — one boot swing, then park. */
const counterPass = ({ frame, rig, parts }) => {
  if (frame < BEAT.rise || frame > BEAT.pass + 10) return;
  const leg = findBodyPart(parts, ['rightleg', 'legright', 'r_leg']);
  if (!leg) return;
  const rest = rig?.userData?.__buluhRestSnapshot?.get(leg);
  const base = rest?.rotation?.x ?? leg.rotation.x;
  const p = clamp((frame - BEAT.rise) / Math.max(1, BEAT.pass - BEAT.rise), 0, 1);
  leg.rotation.x = base - Math.sin(Math.PI * p) * 0.65;
};

const rivalKit = (app) => {
  app.changeOutfit('soccerRedWhite');
  const texture = createClubKitTexture('rimba-raya');
  app.materials.jerseyStriped.map = texture;
  app.materials.jerseyStriped.emissiveMap = texture;
  app.materials.jerseyStriped.needsUpdate = true;
  app.materials.jerseySolid.color.setHex(0x14532d);
  app.materials.jerseySolid.emissive?.setHex(0x14532d);
  app.materials.shorts.color.setHex(0xe8641c);
  app.materials.shorts.emissive?.setHex(0xe8641c);
  app.setArmbandVisible(false);
  app.setBootsVisible(true);
  app.setPlayerPrint('RIMBA', 11);
};

const CAM = stitchKeys(
  // Local 0-8 | smash-cut reveal: wide floodlit right flank.
  cameraShot({ from: T(0), to: T(8),
    positionFrom: [21, 5.4, -22], positionTo: [21.6, 3.7, -17.5],
    targetFrom: [30, 0.9, -2], targetTo: [30.4, 1.0, 2], fovFrom: 58, fovTo: 52 }),
  // 8-120 | e12_04 Azam command — tracking from IN FRONT of the +Z runners,
  // so the #7 front and the winger's away kit read, never their backs.
  cameraShot({ from: T(8), to: T(120),
    positionFrom: [23.5, 3.2, 2], positionTo: [24.0, 2.7, 10],
    targetFrom: [30.5, 1.1, -6], targetTo: [30.5, 1.1, 4], fovFrom: 52, fovTo: 45 }),
  // 120-210 | Action A — medium follow, high-knee tracking sprint.
  cameraShot({ from: T(120), to: T(210),
    positionFrom: [24.5, 2.4, 12], positionTo: [25.0, 2.4, 18],
    targetFrom: [30.5, 1.1, 0], targetTo: [30.4, 1.1, 8], fovFrom: 45, fovTo: 43 }),
  // 210-300 | Action B — low, readable FRONT angle on the sliding block.
  cameraShot({ from: T(210), to: T(300),
    positionFrom: [27.2, 1.8, 17], positionTo: [27.4, 2.0, 19],
    targetFrom: [30.2, 1.05, 10], targetTo: [30.1, 1.1, 13], fovFrom: 46, fovTo: 43 }),
  // 300-398 | Action C — rising medium on Azam's counter pass + reactions.
  cameraShot({ from: T(300), to: T(398),
    positionFrom: [26.0, 2.2, 24], positionTo: [26.5, 2.5, 25],
    targetFrom: [29.8, 1.1, 15], targetTo: [26.5, 1.2, 20], fovFrom: 43, fovTo: 40 }),
  // 398-543 | e12_05 — FRONT/3-QUARTER MEDIUM CLOSE-UP on Azam #7, locked.
  // Azam faces +Z, so the camera MUST sit at z > 15 (in front), never behind.
  cameraShot({ from: T(398), to: T(543),
    positionFrom: [30.6, 1.78, 19.8], positionTo: [30.4, 1.7, 19.0],
    targetFrom: [29.7, 1.45, 15.5], targetTo: [29.7, 1.45, 15.5], fovFrom: 38, fovTo: 34 }),
  // 543-573 | 1.0s deliberate hero hold — no cut mid-line.
  cameraShot({ from: T(543), to: T(573),
    positionFrom: [30.4, 1.7, 19.0], positionTo: [30.35, 1.68, 18.5],
    targetFrom: [29.7, 1.45, 15.5], targetTo: [29.7, 1.45, 15.5], fovFrom: 34, fovTo: 32 }),
  // 573-603 | deliberate cut to Coach glancing at the armband in his hand.
  cameraShot({ from: T(573), to: T(603),
    positionFrom: [31.6, 1.75, -5.8], positionTo: [31.7, 1.7, -5.5],
    targetFrom: [33.3, 1.42, -2], targetTo: [33.3, 1.25, -2], fovFrom: 40, fovTo: 36 }),
);

export const createPitchScene = (renderer, size) => {
  const shake = dampedShake({ startFrame: BEAT.tackle, durationFrames: 18, intensity: 0.055, frequency: 3.2, roll: 0.025 });
  const punch = impactZoom({ startFrame: BEAT.tackle, durationFrames: 11, amount: 3.2 });

  return createStage(renderer, {
    ...size,
    environment: RightFlankPitchApp,
    environmentOptions: { score: [0, 0] },
    grade: (scene, env) => {
      // The stadium's canvas scoreboard text is unreadable in extreme close-up.
      if (env?.characterParts?.scoreboard) env.characterParts.scoreboard.visible = false;
    },
    actors: [
      {
        name: 'coach',
        Class: SoccerCoachOutfitApp,
        outfit: 'navyCoach',
        scale: 0.96,
        position: COACH_AT,
        rotationY: -Math.PI / 2,
        setup: (app, { env }) => {
          const hand = app.characterParts?.leftHand;
          if (hand) {
            const armband = createArmbandProp(env);
            armband.group.position.set(0.02, -0.08, 0.06);
            armband.group.rotation.z = 0.35;
            hand.add(armband.group);
          }
        },
        animate: combineActorPresets(
          athleticIdle({ phaseOffset: 1.1, breathHz: 0.45, lean: 0 }),
          coachTouchlineTalk({ start: LINE4.start, duration: LINE4.duration, phaseOffset: 1.1 }),
          headNod({ start: sec(BEAT.rise), duration: 1.0, repeats: 1, angle: 0.16 }),
          headNod({ start: sec(BEAT.glance), duration: 1.0, repeats: 1, angle: 0.22 }),
          microGlance({ seed: 11, every: 3.4, angle: 0.13 }),
        ),
      },
      {
        name: 'azam',
        Class: AzamApp,
        outfit: 'matchJersey',
        scale: 0.96,
        setup: (app) => {
          if (app.characterParts?.frontPanel) app.characterParts.frontPanel.visible = false;
          app.setArmbandVisible?.(false);
          if (app.hairGroup) app.hairGroup.position.y += 0.006;
        },
        animate: combineActorPresets(
          athleticIdle({ phaseOffset: 1.9 }),
          runDuring([[BEAT.command, BEAT.tackle + 40]], { speed: 3.4, stride: 0.38, bob: 0.02, start: 0.3 }),
          talkingUrgent({ side: 'right', start: LINE4.start, duration: LINE4.duration, point: -1.2, leanTorso: 0.08 }),
          slidingBlock({ from: BEAT.tackle }),
          counterPass,
          headNod({ start: sec(BEAT.rise + 16), duration: 0.8, repeats: 1, angle: 0.18 }),
          talkingUrgent({ side: 'right', start: LINE5.start, duration: LINE5.duration, leanTorso: 0.04 }),
          leanIn({ start: LINE5.start, duration: LINE5.duration, amount: 0.05, release: 0.3 }),
          microGlance({ seed: 7, every: 3.1, angle: 0.14 }),
        ),
      },
      {
        name: 'rizal',
        Class: SoccerOutfitApp,
        outfit: 'soccerRedWhite',
        scale: 0.96,
        setup: (app) => {
          app.setPlayerPrint('RIZAL', 10);
          if (app.characterParts?.frontPanel) app.characterParts.frontPanel.visible = false;
          app.setArmbandVisible(false);
        },
        animate: combineActorPresets(
          athleticIdle({ phaseOffset: 3.4, lean: 0 }),
          headNod({ start: sec(BEAT.pass), duration: 1.2, repeats: 2, angle: 0.2 }),
          microGlance({ seed: 21, every: 3.2, angle: 0.16 }),
        ),
      },
      {
        name: 'rivalWinger',
        Class: SoccerOutfitApp,
        outfit: 'soccerRedWhite',
        scale: 0.97,
        setup: (app) => rivalKit(app),
        animate: combineActorPresets(
          athleticIdle({ phaseOffset: 5.1 }),
          runDuring([[0, BEAT.tackle + 40]], { speed: 3.7, stride: 0.4, bob: 0.023, start: 0.5 }),
          microGlance({ seed: 12, every: 2.8, angle: 0.22 }),
        ),
      },
      {
        name: 'buluhCover',
        Class: SoccerOutfitApp,
        outfit: 'soccerRedWhite',
        scale: 0.96,
        setup: (app) => {
          app.setPlayerPrint('BULUH', 6);
          app.setArmbandVisible(false);
        },
        animate: combineActorPresets(
          athleticIdle({ phaseOffset: 8.2, breathHz: 0.42 }),
          headNod({ start: sec(BEAT.pass), duration: 1.0, repeats: 1, angle: 0.14 }),
          microGlance({ seed: 19, every: 4.1, angle: 0.2 }),
        ),
      },
    ],
    extra: (scene, { env }) => {
      const ball = createMatchBall(env);
      const spray = createTurfSpray(env);
      scene.add(ball.group, spray.group);
      return { ball, spray };
    },
    dispose: ({ extra }) => {
      extra.ball?.dispose();
      extra.spray?.dispose();
    },
    onFrame: ({ frame, actors, extra, env }) => {
      const stage = STAGE();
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
        // Lateral slide offset survives the world-path staging (onFrame runs
        // after animate), so the block reads beside the winger, not inside him.
        if (actor.name === 'azam' && frame >= BEAT.tackle && frame <= BEAT.tackle + 70) {
          const k = clamp((frame - BEAT.tackle) / 40, 0, 1);
          const up = 1 - smooth(clamp((frame - BEAT.tackle - 40) / 30, 0, 1));
          x += 1.8 * smooth(k) * up;
        }
        actor.rig.position.x = x;
        actor.rig.position.z = z;
        actor.rig.rotation.y = rot;
      });
      const [bx, bz, by] = sampleBall(frame);
      const ball = extra.ball?.group;
      if (ball) {
        ball.position.set(bx, by, bz);
        ball.rotation.z = frame * 0.1;
      }
      extra.spray?.update(frame);
      env?.characterParts?.scoreboard?.userData?.setScore?.(0, 0);
    },
    camera: { fov: 46, ease: smooth, keys: CAM },
    postCamera: ({ camera, frame }) => {
      shake({ camera, frame });
      punch({ camera, frame });
    },
  });
};
