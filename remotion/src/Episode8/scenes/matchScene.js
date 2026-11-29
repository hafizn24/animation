import * as THREE from 'three';
import { createStage, clamp, lerp, smooth } from '../../scene/stageKit.js';
import { StadiumApp } from '../../../../environments/stadium.js';
import { SoccerCoachOutfitApp } from '../../../../characters/character-coach.js';
import { SoccerOutfitApp } from '../../../../characters/character-soccer.js';
import { AzamApp } from '../../../../characters/character-azam.js';
import { createClubKitTexture } from '../../../../characters/core/kits.js';
import {
  cameraShake,
  celebrationJump,
  combineActorPresets,
  headShake,
  handheldDrift,
  handGesture,
  idleBreathing,
  impactZoom,
  walkCycle,
} from '../../presets/index.js';

const playerMotion = combineActorPresets(
  idleBreathing({ amplitude: 0.012, speed: 2.0 }),
  walkCycle({ speed: 2.8, stride: 0.24, bob: 0.012 }),
);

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

const createMatchBall = (env) => {
  const group = new THREE.Group();
  group.name = 'Episode8MatchBall';
  const ballMaterial = env.createStdMaterial(0xf7f7f2, { roughness: 0.55 });
  const seamMaterial = env.createStdMaterial(0x17191d, { roughness: 0.72 });
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 16), ballMaterial);
  sphere.castShadow = true;
  group.add(sphere);
  const seam = new THREE.Mesh(
    new THREE.TorusGeometry(0.132, 0.012, 6, 24),
    seamMaterial,
  );
  seam.rotation.x = Math.PI / 2;
  group.add(seam);
  group.position.set(0.1, 0.14, 0.2);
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

/** One continuous match stage; camera cuts and ball beats are deterministic by frame. */
export const createMatchdayScene = (renderer, size) => createStage(renderer, {
  ...size,
  environment: StadiumApp,
  extra: (scene, { env }) => {
    const ball = createMatchBall(env);
    scene.add(ball.group);
    return { ball };
  },
  dispose: ({ extra }) => extra.ball?.dispose(),
  actors: [
    {
      name: 'coach',
      Class: SoccerCoachOutfitApp,
      outfit: 'navyCoach',
      scale: 0.95,
      position: [-5.0, 0, 3.0],
      rotationY: 0.45,
      pose: 'talk',
      animate: combineActorPresets(
        idleBreathing(),
        handGesture({ start: 0.2, duration: 1.3, lift: 0.7 }),
      ),
    },
    {
      name: 'azam',
      Class: AzamApp,
      outfit: 'matchJersey',
      scale: 0.96,
      position: [-0.9, 0, 0.35],
      rotationY: 0.2,
      animate: combineActorPresets(
        idleBreathing(),
        walkCycle({ speed: 2.8, stride: 0.28 }),
        headShake({ start: 18.0, duration: 0.8, angle: 0.12 }),
      ),
      setup: (app) => app.setArmbandVisible(false),
    },
    {
      name: 'rizal',
      Class: SoccerOutfitApp,
      outfit: 'soccerRedWhite',
      scale: 0.96,
      position: [0.85, 0, 0.9],
      rotationY: -0.25,
      pose: 'stride',
      animate: combineActorPresets(
        idleBreathing(),
        walkCycle({ speed: 3.0, stride: 0.3 }),
        celebrationJump({ start: 25.0, duration: 1.0, height: 0.22 }),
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
      position: [2.1, 0, -0.65],
      rotationY: Math.PI,
      pose: 'stride',
      animate: playerMotion,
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
      position: [3.3, 0, 0.8],
      rotationY: Math.PI,
      pose: 'stride',
      animate: playerMotion,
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
      position: [-2.2, 0, -1.4],
      rotationY: 0.3,
      pose: 'stride',
      animate: playerMotion,
      setup: (app) => app.setArmbandVisible(false),
    },
  ],
  onFrame: ({ frame, extra, actors }) => {
    const ball = extra.ball?.group;
    if (ball) {
      // Press, turnover, concession, then Azam's forward pass and Rizal's equaliser.
      const x = frame < 150
        ? lerp(0.1, 2.1, smooth(frame / 150))
        : frame < 435
          ? lerp(2.1, -1.0, smooth((frame - 150) / 285))
          : frame < 640
            ? lerp(-1.0, 3.65, smooth((frame - 435) / 205))
            : frame < 850
              ? lerp(3.65, -3.35, smooth((frame - 640) / 210))
              : -3.35;
      const z = frame < 435
        ? 0.2 + Math.sin(frame / 19) * 0.45
        : frame < 640
          ? 0.2 + Math.sin(frame / 11) * 0.25
          : frame < 850
            ? -0.2 + Math.sin(frame / 13) * 0.35
            : 0.0;
      ball.position.set(x, 0.14 + Math.abs(Math.sin(frame * 0.17)) * 0.04, z);
      ball.rotation.z = frame * 0.08;
    }
    const azam = actors.find((actor) => actor.name === 'azam');
    if (azam && frame >= 640 && frame <= 850) {
      azam.rig.rotation.y = -0.25 + Math.sin(frame / 18) * 0.08;
    }
  },
  camera: {
    fov: 44,
    ease: smooth,
    keys: [
      [0, [-2.8, 1.05, 4.8], [0.7, 1.0, 0.0], 44],
      [1.45, [-2.3, 1.0, 4.2], [0.7, 1.0, 0.0], 42],
      [1.5, [3.7, 1.75, 4.8], [-0.8, 1.1, 0.2], 43],
      [7.25, [3.1, 1.65, 4.2], [-0.8, 1.1, 0.2], 42],
      [7.3, [-2.9, 1.55, 3.7], [2.2, 1.15, -0.3], 43],
      [14.45, [-2.2, 1.5, 3.2], [2.2, 1.15, -0.3], 41],
      [14.5, [4.0, 1.25, 3.3], [1.0, 1.0, 0.1], 40],
      [21.25, [3.3, 1.2, 2.8], [1.0, 1.0, 0.1], 39],
      [21.3, [-2.0, 0.95, 4.0], [0.4, 1.2, 0.4], 44],
      [28.25, [-1.3, 0.9, 3.4], [0.4, 1.2, 0.4], 42],
      [28.3, [0.4, 1.45, 5.1], [0.0, 1.1, 0.0], 45],
      [40.0, [0.8, 1.35, 4.6], [0.0, 1.1, 0.0], 44],
    ],
  },
  postCamera: (() => {
    const drift = handheldDrift({ amplitude: 0.006, speed: 0.4, roll: 0.002 });
    const impact = impactZoom({ startFrame: 635, durationFrames: 12, amount: 2.4 });
    const goalShake = cameraShake({ startFrame: 790, durationFrames: 12, intensity: 0.025, frequency: 3.2 });
    return (context) => {
      drift(context);
      impact(context);
      goalShake(context);
    };
  })(),
});
