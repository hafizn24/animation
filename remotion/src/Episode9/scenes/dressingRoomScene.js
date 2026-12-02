import * as THREE from 'three';
import { createStage } from '../../scene/stageKit.js';
import { LockerRoomApp } from '../../../../environments/locker-room.js';
import { SoccerCoachOutfitApp } from '../../../../characters/character-coach.js';
import { SoccerOutfitApp } from '../../../../characters/character-soccer.js';
import { AzamApp } from '../../../../characters/character-azam.js';
import { ALL_LINES } from '../timings.js';
import {
  athleticIdle,
  cameraShot,
  combineActorPresets,
  dejectedHeadHang,
  disappointedSlump,
  doubleHandGesture,
  facepalm,
  handGesture,
  headNod,
  headShake,
  leanIn,
  stitchKeys,
  surpriseFlinch,
  talkingUrgent,
  overshootProgress,
  shoulderShrug,
} from '../../presets/index.js';

const FPS = 30;
const sec = (frames) => frames / FPS;
const T = (frames) => (frames - 0.01) / FPS;

/** Dialogue window in SEQUENCE-LOCAL seconds (offset = sequence fromFrame). */
const win = (id, offset) => {
  const line = ALL_LINES.find((entry) => entry.id === id);
  if (!line) throw new Error(`Episode 9: unknown line ${id}`);
  return { start: sec(line.fromFrame - offset), duration: sec(line.toFrame - line.fromFrame + 6) };
};

/* Room: 14.4 x 10.4 m. Tactics board on the right wall (x +7.15, z -1.2).
 * Coach stands in front of it facing the room; the two players face him. */
const COACH_AT = [5.6, 0, -1.2];
const RIZAL_AT = [-0.4, 0, -2.6];
const AZAM_AT = [-2.6, 0, -3.1];

/* The character apps reset rig yaw in their own update(), so the staging is
 * re-asserted every frame (same contract as the stadium scene). */
const HOME = {
  coach: [...COACH_AT, -Math.PI / 2],
  rizal: [...RIZAL_AT, Math.PI / 2],
  azam: [...AZAM_AT, Math.PI / 2],
};

const buildActors = (offset) => [
  {
    name: 'coach',
    Class: SoccerCoachOutfitApp,
    outfit: 'navyCoach',
    scale: 0.7,
    position: COACH_AT,
    rotationY: -Math.PI / 2,
    animate: combineActorPresets(
      athleticIdle({ phaseOffset: 1.1, breathHz: 0.45, lean: 0 }),
      // "Latihan! Cuba lain. Jangan guna plan lama!" — gesturing at the board.
      doubleHandGesture({ start: win('e9_05', offset).start, duration: win('e9_05', offset).duration, lift: 1.0, spread: 0.7 }),
      headShake({ start: win('e9_05', offset).start + 0.4, duration: 1.0, angle: 0.2 }),
      // "Itu masalah kau! Fikir panjang, kalah!"
      headShake({ start: win('e9_08', offset).start, duration: 1.1, angle: 0.22, frequency: 3.2 }),
      leanIn({ start: win('e9_08', offset).start + 0.3, duration: 1.0, amount: 0.16 }),
      // Post-match warning about Padang Lalang.
      talkingUrgent({ side: 'right', start: win('e9_11', offset).start, duration: win('e9_11', offset).duration, phaseOffset: 1.1, leanTorso: 0.06 }),
      // Slaps the "PADANG LALANG FC" card onto the board at the cliffhanger.
      handGesture({ side: 'right', start: sec(165), duration: 0.7, lift: 1.3, swing: 0.6 }),
    ),
  },
  {
    name: 'rizal',
    Class: SoccerOutfitApp,
    outfit: 'soccerRedWhite',
    scale: 0.7,
    position: RIZAL_AT,
    rotationY: Math.PI / 2,
    animate: combineActorPresets(
      athleticIdle({ phaseOffset: 3.4, lean: 0 }),
      // "Coach, kiri, kanan, tengah — semua ada orang dia."
      doubleHandGesture({ start: win('e9_06', offset).start, duration: win('e9_06', offset).duration, lift: 1.1, spread: 0.9 }),
      headShake({ start: win('e9_06', offset).start + 0.5, duration: 1.2, angle: 0.24 }),
    ),
    setup: (app) => {
      app.setPlayerPrint('RIZAL', 10);
      app.setArmbandVisible(false);
    },
  },
  {
    name: 'azam',
    Class: AzamApp,
    outfit: 'matchJersey',
    scale: 0.7,
    position: AZAM_AT,
    rotationY: Math.PI / 2,
    animate: combineActorPresets(
      athleticIdle({ phaseOffset: 1.9 }),
      // Halftime deadpan: "Boleh tak kita tendang je? Habis kita."
      shoulderShrug({ start: win('e9_07', offset).start, duration: 0.9, lift: 0.26, headTilt: 0.12 }),
      facepalm({ side: 'right', start: win('e9_07', offset).start + 0.4, duration: 0.9 }),
      // Post-match accountability, then looks up with determination.
      disappointedSlump({ start: sec(0.2), duration: 0.7, amount: 0.16, hold: 2.4, recover: 1.0 }),
      dejectedHeadHang({ start: sec(0.6), drop: 0.3, duration: 0.7, hold: 1.8, recover: 0.9 }),
      headNod({ start: sec(178), duration: 1.0, repeats: 2, angle: 0.16 }),
      surpriseFlinch({ start: sec(165), duration: 0.5, recoil: 0.1, stepBack: 0.0 }),
    ),
    setup: (app) => app.setArmbandVisible?.(false),
  },
];

/* Shot-reverse-shot: every speaker framed 3/4 FRONT at medium distance
 * (QA fix #3) — rigs are ~2m tall, so shots sit 4.5-6m back, zero clipping. */
const HALFTIME_CAM = stitchKeys(
  // Shot A — 3/4 front on the coach at the tactical board.
  cameraShot({ from: T(0), to: T(97),
    positionFrom: [1.6, 1.8, -4.2], positionTo: [1.7, 1.8, -4.1],
    targetFrom: [5.4, 1.45, -1.2], targetTo: [5.4, 1.48, -1.2], fovFrom: 40, fovTo: 37 }),
  // Shot B — 3/4 front on Rizal, frustrated.
  cameraShot({ from: T(97), to: T(215),
    positionFrom: [3.4, 1.7, 0.2], positionTo: [3.3, 1.7, 0.25],
    targetFrom: [-0.4, 1.5, -2.6], targetTo: [-0.4, 1.52, -2.6], fovFrom: 38, fovTo: 35 }),
  // Shot C — medium close-up on Azam, stressed.
  cameraShot({ from: T(215), to: T(284),
    positionFrom: [1.8, 1.6, -0.2], positionTo: [1.75, 1.6, -0.15],
    targetFrom: [-2.6, 1.45, -3.1], targetTo: [-2.6, 1.47, -3.1], fovFrom: 34, fovTo: 32 }),
  // Shot D — low-angle 3/4 punch-in on the coach.
  cameraShot({ from: T(284), to: T(372),
    positionFrom: [2.2, 1.1, -3.6], positionTo: [2.6, 1.25, -3.2],
    targetFrom: [5.4, 1.6, -1.2], targetTo: [5.4, 1.62, -1.2], fovFrom: 38, fovTo: 34 }),
);

const POST_CAM = stitchKeys(
  // Azam accountability — pulled BACK to a 3/4 medium shot, zero clipping.
  cameraShot({ from: T(0), to: T(84),
    positionFrom: [2.2, 1.7, 0.0], positionTo: [2.1, 1.7, 0.05],
    targetFrom: [-2.6, 1.4, -3.1], targetTo: [-2.6, 1.42, -3.1], fovFrom: 34, fovTo: 32 }),
  // Coach warning about Padang Lalang, 3/4 front.
  cameraShot({ from: T(84), to: T(165),
    positionFrom: [1.6, 1.8, -4.2], positionTo: [1.5, 1.8, -4.1],
    targetFrom: [5.4, 1.45, -1.2], targetTo: [5.4, 1.48, -1.2], fovFrom: 40, fovTo: 38 }),
  // Cliffhanger wide: the board reveal, Azam looking up. Hold to the end.
  cameraShot({ from: T(165), to: T(259),
    positionFrom: [-2.5, 2.3, 2.2], positionTo: [-2.3, 2.4, 2.4],
    targetFrom: [4.6, 1.5, -1.4], targetTo: [4.6, 1.55, -1.4], fovFrom: 44, fovTo: 46 }),
);

/** Factory: `halftime` runs global 410-781, `post` runs global 873-1130. */
const buildDressingDirector = (mode) => (renderer, size) => {
  const offset = mode === 'post' ? 873 : 410;
  
  return createStage(renderer, {
    ...size,
    environment: LockerRoomApp,
    // Post-match mood: heavier, dimmer warm contrast.
    grade: (scene) => {
      if (mode !== 'post') return;
      scene.traverse((child) => {
        if (child.isLight) child.intensity = (child.intensity ?? 1) * 0.72;
      });
    },
    extra: (scene, { env }) => {
      // "PADANG LALANG FC" card slapped onto the tactics board at the
      // cliffhanger (local frame 165). Deterministic scale pop.
      const board = scene.getObjectByName('TacticsBoard');
      let card = null;
      if (board && typeof env.makeCanvasTexture === 'function') {
        const texture = env.makeCanvasTexture(512, 192, (ctx, w, h) => {
          ctx.fillStyle = '#f6f2e7';
          ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = '#8c1d18';
          ctx.lineWidth = 10;
          ctx.strokeRect(6, 6, w - 12, h - 12);
          ctx.fillStyle = '#8c1d18';
          ctx.font = 'bold 60px Arial';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('PADANG LALANG FC', w / 2, h / 2 + 4);
        });
        card = new THREE.Mesh(
          new THREE.PlaneGeometry(1.28, 0.42),
          new THREE.MeshBasicMaterial({ map: texture }),
        );
        card.position.set(-0.1, 0.45, 0.1);
        card.visible = false;
        card.name = 'PadangLalangCard';
        board.add(card);
      }
      return { board, card };
    },
    dispose: ({ extra }) => {
      extra?.card?.geometry.dispose();
      extra?.card?.material.dispose();
    },
    actors: buildActors(offset),
    onFrame: ({ frame, actors, extra }) => {
      actors.forEach((actor) => {
        const home = HOME[actor.name];
        if (!home) return;
        actor.rig.position.set(home[0], 0, home[2]);
        actor.rig.rotation.y = home[3];
        actor.rig.rotation.z = 0;
      });
      const card = extra?.card;
      if (!card) return;
      if (frame < 165) {
        card.visible = false;
        return;
      }
      card.visible = true;
      const pop = overshootProgress(frame, { fromFrame: 165, durationFrames: 10 });
      card.scale.setScalar(0.6 + pop * 0.4);
    },
    camera: {
      fov: 40,
      keys: mode === 'post' ? POST_CAM : HALFTIME_CAM,
    },
    // QA fix #1: dressing-room dialogue shots are steady, locked-off frames.
    postCamera: undefined,
  });
};

export const createDressingRoomHalftime = buildDressingDirector('halftime');
export const createDressingRoomPostMatch = buildDressingDirector('post');
