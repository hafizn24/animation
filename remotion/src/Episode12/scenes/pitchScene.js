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
  surpriseFlinch,
  talkingUrgent,
  walkCycle,
} from '../../presets/index.js';

const FPS = 30;
const START = 611; // smash cut; all frames below are Act-2 local.
const sec = (frames) => frames / FPS;
const T = (frames) => (frames - 0.01) / FPS;

const win = (id) => {
  const line = ALL_LINES.find((entry) => entry.id === id);
  if (!line) throw new Error(`Episode 12: unknown line ${id}`);
  const tail = 10;
  return {
    start: sec(line.fromFrame - START),
    duration: sec(line.toFrame - line.fromFrame + tail),
    end: sec(line.toFrame - START + tail),
  };
};
const LINE5 = win('e12_05'); // vocal command (Shot B)
const LINE6 = win('e12_06'); // post-clearance breather (Shot D)

/** Four-shot visual cause-and-effect chain, in ACT-2 LOCAL frames. */
const BEAT = {
  reveal: 0,
  threat: 8,          // Shot A — Rimba #11 carries the ball at speed
  command: LINE5.start * FPS,        // 53 — Shot B, locked to Line 5
  tackle: LINE5.end * FPS,           // Shot C impact = Line 5 + 10f tail
  outlet: 173,        // tackle + 14f: foot planted, crisp low-driven pass
  outletEnd: 233,
  breather: LINE6.start * FPS,       // 240 — Shot D, locked to Line 6
  nod: LINE6.end * FPS,              // Coach glance + approving nod (Line 6 + tail)
  end: 379,
};

const P = (x, z, rot = 0) => ({ x, z, rot });
const COACH_AT = [33.3, 0, -2];
const MIN_SEPARATION = 0.85; // hard world-space guard at the tackle impact
const BREATHER_SEPARATION = 1.5;

const STAGE = () => ({
  coach: P(33.3, -2, -Math.PI / 2),       // faces the pitch (-X), front 3/4 to camera
  azam: P(29.8, 15, 0.35),                // Shot D: 3/4 toward camera/touchline
  rizal: P(22, 12, -0.2),
  buluhCover: P(18, 10, 0.1),
  rivalWinger: P(30.9, 13, Math.PI),
});

/** World paths. Rival breaks down the wing; Azam closes from the inside-right. */
const MOVES = [
  {
    name: 'rivalWinger', from: 0, to: BEAT.outletEnd + 60,
    keys: [
      [0, [30.8, -11]], [BEAT.threat, [30.8, -10]],
      [BEAT.command, [30.8, -8]], [120, [30.7, -1]],
      [BEAT.tackle, [30.6, 8]], [BEAT.outlet, [30.9, 11.5]],
      [BEAT.outletEnd, [30.9, 13]],
    ],
  },
  {
    name: 'azam', from: BEAT.threat, to: BEAT.breather,
    keys: [
      [BEAT.threat, [28.6, -13]], [BEAT.command, [28.9, -8]],
      [120, [29.2, -2]], [BEAT.tackle, [29.2, 7.4]],
      [BEAT.outlet, [29.5, 9.4]], [BEAT.outletEnd, [29.8, 13]],
      [BEAT.breather, [29.8, 15]],
    ],
  },
  {
    name: 'rizal', from: 0, to: BEAT.end,
    keys: [
      [0, [28, -4]], [BEAT.command, [28, -3]],
      [120, [28, 0]], [BEAT.tackle, [28, 4]], [BEAT.outletEnd, [25, 10]],
      [BEAT.end, [22, 12]],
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

/** [frame, x, z, y, easing] — ball leads the winger, is cut out, then cleared fast. */
const BALL_PATH = [
  [0, 30.8, -10.4, 0.14, 'smooth'],
  [BEAT.threat, 30.8, -9.4, 0.14, 'smooth'],
  [BEAT.command, 30.8, -7.4, 0.14, 'smooth'],
  [120, 30.7, -0.4, 0.14, 'smooth'],
  [BEAT.tackle, 30.2, 8.5, 0.14, 'smooth'],
  [BEAT.outlet - 2, 29.7, 9.8, 0.12, 'smooth'],
  [BEAT.outlet, 29.2, 11.2, 0.22, 'linear'],   // plant + crisp low-driven kick
  [BEAT.outlet + 18, 26.6, 17.5, 0.3, 'linear'],
  [BEAT.outletEnd, 23, 25, 0.14, 'smooth'],
  [BEAT.end, 23, 25, 0.14, 'smooth'],
];

const sampleBall = (frame) => {
  const path = BALL_PATH;
  if (frame <= path[0][0]) return path[0].slice(1, 4);
  for (let i = 0; i < path.length - 1; i++) {
    const from = path[i];
    const to = path[i + 1];
    if (frame <= to[0]) {
      const raw = (frame - from[0]) / Math.max(1, to[0] - from[0]);
      const k = to[4] === 'linear' ? raw : smooth(raw);
      return [lerp(from[1], to[1], k), lerp(from[2], to[2], k), lerp(from[3], to[3], k)];
    }
  }
  return path[path.length - 1].slice(1, 4);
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

/** Turf flecks on the block — deterministic, frame-driven. */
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
  group.position.set(30, 0.08, 8.5);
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

const runDuring = (spans, opts) => {
  const run = walkCycle(opts);
  const park = walkCycle({ ...opts, start: 1e9 });
  return (context) => (
    spans.some(([from, to]) => context.frame >= from && context.frame <= to) ? run(context) : park(context)
  );
};

/** Lead-leg block across the ball's path; lateral offset is applied in onFrame. */
const slidingBlock = ({ from = BEAT.tackle, hold = 14, recover = 20 } = {}) => ({ frame, rig, parts }) => {
  const k = clamp((frame - from) / hold, 0, 1);
  const up = 1 - smooth(clamp((frame - from - hold) / recover, 0, 1));
  const e = smooth(k) * up;
  if (!rig) return;
  rig.position.y -= 0.2 * e;
  rig.rotation.z = -0.9 * e;
  const leg = findBodyPart(parts, ['rightleg', 'legright', 'r_leg']);
  const rest = rig?.userData?.__buluhRestSnapshot?.get(leg);
  if (leg) leg.rotation.x = (rest?.rotation?.x ?? leg.rotation.x) - 0.85 * e;
};

/** Plant-and-drive outlet pass — one crisp boot swing starting 14f after the block. */
const counterPass = ({ frame, rig, parts }) => {
  if (frame < BEAT.outlet - 2 || frame > BEAT.outlet + 26) return;
  const leg = findBodyPart(parts, ['rightleg', 'legright', 'r_leg']);
  if (!leg) return;
  const rest = rig?.userData?.__buluhRestSnapshot?.get(leg);
  const base = rest?.rotation?.x ?? leg.rotation.x;
  const p = clamp((frame - (BEAT.outlet - 2)) / 12, 0, 1);
  leg.rotation.x = base - Math.sin(Math.PI * p) * 0.78;
};

/** Coach: look down at the band, look up, then one unmistakable approving nod. */
const coachArmbandGlance = ({ start = BEAT.nod, duration = 36 } = {}) => ({ frame, rig, parts }) => {
  const head = findBodyPart(parts, ['head']);
  if (!head) return;
  const rest = rig?.userData?.__buluhRestSnapshot?.get(head);
  const baseX = rest?.rotation?.x ?? head.rotation.x;
  const e = frame - start;
  if (e < 0 || e > duration) return;
  let pitch;
  if (e < 12) pitch = 0.38 * smooth(clamp(e / 12, 0, 1));                 // down at the band
  else if (e < 24) pitch = 0.38 * (1 - smooth(clamp((e - 12) / 12, 0, 1))); // up to Azam
  else pitch = 0.24 * Math.max(0, Math.sin(Math.PI * clamp((e - 24) / 12, 0, 1))); // nod
  head.rotation.x = baseX + pitch;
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
  if (app.characterParts?.frontPanel) app.characterParts.frontPanel.visible = false;
};

/**
 * CAMERA — four readable shots. Both players face +Z, so every camera sits
 * downfield (z greater than the play) looking BACK at a front-3/4 angle. The
 * vertical 9:16 frame is narrow, so targets stay tight to the action.
 */
const CAM = stitchKeys(
  // Reveal — wide floodlit right flank, unchanged V2 framing.
  cameraShot({ from: T(0), to: T(8),
    positionFrom: [21, 5.4, -22], positionTo: [21.6, 3.7, -17.5],
    targetFrom: [30, 0.9, -2], targetTo: [30.4, 1.0, 2], fovFrom: 58, fovTo: 52 }),
  // Shot A — low 3/4 front-tracking, retreating AHEAD of Rimba #11.
  cameraShot({ from: T(8), to: T(53),
    positionFrom: [26.8, 1.5, -4], positionTo: [27.2, 1.5, 11],
    targetFrom: [30.8, 1.05, -10], targetTo: [30.8, 1.05, -1], fovFrom: 50, fovTo: 46 }),
  // Shot B — LOCKED to Azam's upper chest/head. Target keys follow his world
  // path (z -8 -> -2 -> +7) so he never drifts out of the narrow 9:16 frame.
  cameraShot({ from: T(53), to: T(120),
    positionFrom: [25.5, 2.0, -4], positionTo: [25.8, 2.0, 3],
    targetFrom: [29.0, 1.45, -8], targetTo: [29.2, 1.45, -2], fovFrom: 48, fovTo: 46 }),
  cameraShot({ from: T(120), to: T(159),
    positionFrom: [25.8, 2.0, 3], positionTo: [26.2, 2.0, 12],
    targetFrom: [29.2, 1.45, -2], targetTo: [29.4, 1.45, 7.4], fovFrom: 46, fovTo: 44 }),
  // Shot C — downfield/touchline-side LOW front-3/4 looking back at the block
  // and the immediate outlet pass; both chests and shirt numbers read.
  cameraShot({ from: T(159), to: T(233),
    positionFrom: [27.0, 1.6, 15], positionTo: [27.4, 1.9, 20],
    targetFrom: [29.7, 1.05, 8.2], targetTo: [27.5, 1.2, 17], fovFrom: 50, fovTo: 44 }),
  // Shot D — LOCKED front-3/4 medium close-up on Azam for Line 6.
  cameraShot({ from: T(240), to: T(353),
    positionFrom: [30.6, 1.78, 19.8], positionTo: [30.4, 1.7, 19.0],
    targetFrom: [29.8, 1.45, 15.5], targetTo: [29.8, 1.45, 15.5], fovFrom: 38, fovTo: 34 }),
  // Reaction — tight FRONT-3/4 on Coach glancing at the band and nodding.
  cameraShot({ from: T(353), to: T(379),
    positionFrom: [31.0, 1.72, -5.6], positionTo: [31.1, 1.68, -5.3],
    targetFrom: [33.3, 1.42, -2], targetTo: [33.3, 1.28, -2], fovFrom: 36, fovTo: 32 }),
);

export const createPitchScene = (renderer, size) => {
  const blockShake = dampedShake({ startFrame: BEAT.tackle, durationFrames: 16, intensity: 0.05, frequency: 3.2, roll: 0.022 });
  const kickShake = dampedShake({ startFrame: BEAT.outlet, durationFrames: 10, intensity: 0.04, frequency: 4, roll: 0.012 });
  const kickPunch = impactZoom({ startFrame: BEAT.outlet, durationFrames: 10, amount: 3.5 });

  return createStage(renderer, {
    ...size,
    environment: RightFlankPitchApp,
    environmentOptions: { score: [0, 0] },
    grade: (scene, env) => {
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
          coachTouchlineTalk({ start: LINE5.start, duration: LINE5.duration, phaseOffset: 1.1 }),
          headNod({ start: sec(BEAT.outlet + 6), duration: 0.8, repeats: 1, angle: 0.14 }),
          coachArmbandGlance({ start: BEAT.nod, duration: 36 }),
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
          runDuring([[BEAT.threat, BEAT.tackle]], { speed: 3.4, stride: 0.38, bob: 0.02, start: 0.3 }),
          // Shot B — pointing centrally while sprinting diagonally.
          talkingUrgent({ side: 'right', start: LINE5.start, duration: LINE5.duration, point: -1.3, leanTorso: 0.09 }),
          slidingBlock({ from: BEAT.tackle }),
          counterPass,
          headNod({ start: sec(BEAT.outlet + 10), duration: 0.7, repeats: 1, angle: 0.16 }),
          // Shot D — casual breather line, chest rising from the sprint.
          talkingUrgent({ side: 'right', start: LINE6.start, duration: LINE6.duration, leanTorso: 0.03 }),
          leanIn({ start: LINE6.start, duration: LINE6.duration, amount: 0.05, release: 0.3 }),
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
          runDuring([[BEAT.threat, BEAT.outletEnd]], { speed: 2.6, stride: 0.3, bob: 0.015, start: 1.0 }),
          headNod({ start: sec(BEAT.outlet + 8), duration: 1.0, repeats: 2, angle: 0.18 }),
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
          runDuring([[0, BEAT.outlet]], { speed: 3.8, stride: 0.4, bob: 0.023, start: 0.5 }),
          surpriseFlinch({ start: sec(BEAT.tackle), duration: 0.7, recoil: 0.22, stepBack: 0.12 }),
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
          headNod({ start: sec(BEAT.outlet + 8), duration: 1.0, repeats: 1, angle: 0.14 }),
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
      // Resolve the rival first so the no-clipping guard never depends on
      // actor iteration order.
      const rivalPath = MOVES.find((entry) => entry.name === 'rivalWinger');
      const rivalNow = sampleMove(rivalPath.keys, frame);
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
        // Hard no-clipping guard: on the impact frame the two bodies must stay
        // at least 0.85 world units apart (centre-to-centre on X/Z).
        if (actor.name === 'azam' && frame >= BEAT.tackle && frame <= BEAT.tackle + 14) {
          const dist = Math.hypot(x - rivalNow.x, z - rivalNow.z);
          if (dist < MIN_SEPARATION) {
            x = rivalNow.x - Math.sqrt(Math.max(0.01, MIN_SEPARATION ** 2 - (z - rivalNow.z) ** 2));
          }
          const k = clamp((frame - BEAT.tackle) / 14, 0, 1);
          const up = 1 - smooth(clamp((frame - BEAT.tackle - 14) / 20, 0, 1));
          x -= 0.25 * smooth(k) * up; // lunge from the inside-right channel
        }
        // Shot D: >=1.5 units clear of the nearest opponent.
        if (actor.name === 'azam' && frame >= BEAT.breather) {
          if (Math.hypot(x - rivalNow.x, z - rivalNow.z) < BREATHER_SEPARATION) {
            z = rivalNow.z + BREATHER_SEPARATION + 0.2;
          }
          rot = 0.35; // 3/4 toward camera/touchline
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
      blockShake({ camera, frame });
      kickShake({ camera, frame });
      kickPunch({ camera, frame });
    },
  });
};
