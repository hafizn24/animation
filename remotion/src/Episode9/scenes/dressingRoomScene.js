import * as THREE from 'three';
import { createStage } from '../../scene/stageKit.js';
import { LockerRoomApp } from '../../../../environments/locker-room.js';
import { SoccerCoachOutfitApp } from '../../../../characters/character-coach.js';
import { SoccerOutfitApp } from '../../../../characters/character-soccer.js';
import { AzamApp } from '../../../../characters/character-azam.js';
import { ALL_LINES, BEATS } from '../timings.js';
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
  headTurn,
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

const buildActors = (offset) => {
  const rizalWin = win('e9_06', offset);
  return [
  {
    name: 'coach',
    Class: SoccerCoachOutfitApp,
    outfit: 'navyCoach',
    scale: 0.7,
    position: COACH_AT,
    rotationY: -Math.PI / 2,
    animate: combineActorPresets(
      athleticIdle({ phaseOffset: 1.1, breathHz: 0.45, lean: 0 }),
      // "Tukar pelan!..." — bent, low gestures at the board (never a T-pose).
      doubleHandGesture({ start: win('e9_05', offset).start, duration: win('e9_05', offset).duration, lift: 0.55, spread: 0.35 }),
      headShake({ start: win('e9_05', offset).start + 0.4, duration: 1.0, angle: 0.2 }),
      // "Itu masalah kau! Fikir panjang, kalah!"
      headShake({ start: win('e9_08', offset).start, duration: 1.1, angle: 0.22, frequency: 3.2 }),
      leanIn({ start: win('e9_08', offset).start + 0.3, duration: 1.0, amount: 0.16 }),
      // Post-match warning about Padang Lalang.
      talkingUrgent({ side: 'right', start: win('e9_11', offset).start, duration: win('e9_11', offset).duration, phaseOffset: 1.1, leanTorso: 0.06 }),
      // Slaps the "PADANG LALANG FC" card onto the board in Beat 11 only.
      handGesture({ side: 'right', start: sec(BEATS.cardReveal - offset), duration: 0.7, lift: 1.0, swing: 0.45 }),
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
      // "Coach, kiri kanan tengah..." — arms rest ~15-25° from the torso with
      // small bent pulses; no horizontal T-pose (visual QA fix).
      handGesture({ side: 'left', start: rizalWin.start, duration: rizalWin.duration * 0.5, lift: 0.3, swing: 0.05 }),
      handGesture({ side: 'right', start: rizalWin.start + rizalWin.duration * 0.35, duration: rizalWin.duration * 0.5, lift: 0.26, swing: -0.05 }),
      headTurn({ start: rizalWin.start + 0.3, duration: 0.35, angle: -0.42, hold: 0.2, returnDuration: 0.3 }),
      headTurn({ start: rizalWin.start + 1.1, duration: 0.35, angle: 0.42, hold: 0.2, returnDuration: 0.3 }),
      headShake({ start: rizalWin.start + 1.9, duration: 1.2, angle: 0.2 }),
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
      // "Kita lambung jauh je lah Coach!" — embarrassed shrug and facepalm.
      shoulderShrug({ start: win('e9_07', offset).start, duration: 0.9, lift: 0.26, headTilt: 0.12 }),
      facepalm({ side: 'right', start: win('e9_07', offset).start + 0.4, duration: 0.9 }),
      // Post-match accountability, then looks up with determination.
      disappointedSlump({ start: sec(0.2), duration: 0.7, amount: 0.16, hold: 2.4, recover: 1.0 }),
      dejectedHeadHang({ start: sec(0.6), drop: 0.3, duration: 0.7, hold: 1.8, recover: 0.9 }),
      headNod({ start: sec(BEATS.cliffhanger - offset), duration: 1.0, repeats: 2, angle: 0.16 }),
      surpriseFlinch({ start: sec(BEATS.cardReveal - offset), duration: 0.5, recoil: 0.1, stepBack: 0.0 }),
    ),
    setup: (app) => app.setArmbandVisible?.(false),
  },
  ];
};

/* Shot-reverse-shot: every speaker framed 3/4 FRONT at medium distance
 * (QA fix #3) — rigs are ~2m tall, so shots sit 4.5-6m back, zero clipping. */
const HALFTIME_CAM = stitchKeys(
  // Shot A — 3/4 front on the coach at the tactical board ("Tukar pelan!").
  cameraShot({ from: T(0), to: T(BEATS.rizalSpeak - BEATS.sceneThree),
    positionFrom: [1.6, 1.8, -4.2], positionTo: [1.7, 1.8, -4.1],
    targetFrom: [5.4, 1.45, -1.2], targetTo: [5.4, 1.48, -1.2], fovFrom: 40, fovTo: 37 }),
  // Shot B — 3/4 front on Rizal, frustrated.
  cameraShot({ from: T(BEATS.rizalSpeak - BEATS.sceneThree), to: T(BEATS.azamSpeak - BEATS.sceneThree),
    positionFrom: [3.4, 1.7, 0.2], positionTo: [3.3, 1.7, 0.25],
    targetFrom: [-0.4, 1.5, -2.6], targetTo: [-0.4, 1.52, -2.6], fovFrom: 38, fovTo: 35 }),
  // Shot C — medium close-up on Azam, stressed.
  cameraShot({ from: T(BEATS.azamSpeak - BEATS.sceneThree), to: T(BEATS.coachSnap - BEATS.sceneThree),
    positionFrom: [1.8, 1.6, -0.2], positionTo: [1.75, 1.6, -0.15],
    targetFrom: [-2.6, 1.45, -3.1], targetTo: [-2.6, 1.47, -3.1], fovFrom: 34, fovTo: 32 }),
  // Shot D — low-angle 3/4 punch-in on the coach.
  cameraShot({ from: T(BEATS.coachSnap - BEATS.sceneThree), to: T(BEATS.sceneFour - BEATS.sceneThree),
    positionFrom: [2.2, 1.1, -3.6], positionTo: [2.6, 1.25, -3.2],
    targetFrom: [5.4, 1.6, -1.2], targetTo: [5.4, 1.62, -1.2], fovFrom: 38, fovTo: 34 }),
);

const POST_CAM = stitchKeys(
  // Azam accountability — pulled BACK to a 3/4 medium shot, zero clipping.
  cameraShot({ from: T(0), to: T(BEATS.cardReveal - BEATS.sceneFive),
    positionFrom: [2.2, 1.7, 0.0], positionTo: [2.1, 1.7, 0.05],
    targetFrom: [-2.6, 1.4, -3.1], targetTo: [-2.6, 1.42, -3.1], fovFrom: 34, fovTo: 32 }),
  // Coach announces Padang Lalang; wider so the board card is in frame.
  cameraShot({ from: T(BEATS.cardReveal - BEATS.sceneFive), to: T(BEATS.cliffhanger - BEATS.sceneFive),
    positionFrom: [2.0, 1.9, -3.8], positionTo: [1.8, 1.9, -3.7],
    targetFrom: [6.0, 1.5, -1.2], targetTo: [6.0, 1.52, -1.2], fovFrom: 48, fovTo: 46 }),
  // Cliffhanger wide: the board reveal, Azam looking up. Hold to the end.
  cameraShot({ from: T(BEATS.cliffhanger - BEATS.sceneFive), to: T(BEATS.end - BEATS.sceneFive),
    positionFrom: [-2.5, 2.3, 2.2], positionTo: [-2.3, 2.4, 2.4],
    targetFrom: [4.6, 1.5, -1.4], targetTo: [4.6, 1.55, -1.4], fovFrom: 44, fovTo: 46 }),
);

/** Factory: `halftime` runs global 410-781, `post` runs global 873-1130. */
const buildDressingDirector = (mode) => (renderer, size) => {
  const offset = mode === 'post' ? BEATS.sceneFive : BEATS.sceneThree;
  const reveal = BEATS.cardReveal - offset;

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
      const board = scene.getObjectByName('TacticsBoard');
      let card = null;
      // Halftime: Buluh are still playing Menara Gading, so the board shows
      // only the clean tactical diagram. The opponent card exists in Beat 11.
      if (mode === 'post' && board && typeof env.makeCanvasTexture === 'function') {
        const label = 'PADANG LALANG FC';
        const texture = env.makeCanvasTexture(640, 180, (ctx, w, h) => {
          ctx.fillStyle = '#f6f2e7';
          ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = '#8c1d18';
          ctx.lineWidth = 8;
          ctx.strokeRect(8, 8, w - 16, h - 16);
          ctx.fillStyle = '#8c1d18';
          let size = 62;
          do {
            ctx.font = `bold ${size}px Arial`;
            size -= 2;
          } while (ctx.measureText(label).width > w - 64 && size > 24);
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, w / 2, h / 2 + 2);
        });
        card = new THREE.Mesh(
          new THREE.PlaneGeometry(1.72, 0.485),
          new THREE.MeshBasicMaterial({ map: texture, depthWrite: false }),
        );
        // Board local +z faces into the room: 0.14 clears the 0.04 panel and
        // the 0.035 frame, so no z-fighting or clipped letters.
        card.position.set(0, 0.4, 0.14);
        card.renderOrder = 2;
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
      if (frame < reveal) {
        card.visible = false;
        return;
      }
      card.visible = true;
      const pop = overshootProgress(frame, { fromFrame: reveal, durationFrames: 10 });
      card.scale.setScalar(0.85 + pop * 0.15);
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
