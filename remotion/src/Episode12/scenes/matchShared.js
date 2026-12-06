import * as THREE from 'three';
import { createClubKitTexture, createStripedTexture } from '../../../../characters/core/kits.js';

export const FPS = 30;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => t * t * (3 - 2 * t);
export const T = (frames) => (frames - 0.01) / FPS;

/** Sample [frame, x, z, y, easing] keys, easing before/after the window. */
export const samplePath = (keys, frame) => {
  if (frame <= keys[0][0]) return keys[0].slice(1);
  for (let i = 0; i < keys.length - 1; i += 1) {
    const from = keys[i];
    const to = keys[i + 1];
    if (frame <= to[0]) {
      const raw = (frame - from[0]) / Math.max(1, to[0] - from[0]);
      const k = to[4] === 'linear' ? raw : smooth(raw);
      return [
        lerp(from[1], to[1], k),
        lerp(from[2], to[2], k),
        lerp(from[3] ?? 0.14, to[3] ?? 0.14, k),
      ];
    }
  }
  return keys[keys.length - 1].slice(1);
};

export const createMatchBall = (env) => {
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

/** Deterministic turf flecks for one impact point. */
export const createTurfSpray = (env, at = [30, 0.08, 8.5], count = 14) => {
  const group = new THREE.Group();
  const material = env.createStdMaterial(0xbfe0a8, { roughness: 0.9, transparent: true, opacity: 0.85 });
  const flecks = Array.from({ length: count }, (_, i) => {
    const mesh = new THREE.Mesh(new THREE.TetrahedronGeometry(0.05 + (i % 3) * 0.012), material);
    const angle = (i / count) * Math.PI * 2;
    mesh.userData.dir = [Math.cos(angle), 0.5 + (i % 4) * 0.22, Math.sin(angle)];
    group.add(mesh);
    return mesh;
  });
  group.position.set(at[0], at[1], at[2]);
  return {
    group,
    update(frame, impactFrame) {
      const elapsed = frame - impactFrame;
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

/** Damped goal-net shake so a goal visibly hits the mesh. */
export const createNetShake = (env) => {
  const goals = ['Goal_North', 'Goal_South']
    .map((name) => env.scene.getObjectByName(name))
    .filter(Boolean)
    .map((group) => ({ group, baseX: group.rotation.x, baseZ: group.rotation.z }));
  return {
    update(frame, impacts = []) {
      goals.forEach(({ group, baseX, baseZ }) => {
        let x = 0;
        let z = 0;
        impacts.forEach(([impactFrame, amount = 0.035]) => {
          const e = frame - impactFrame;
          if (e < 0 || e > 26) return;
          const decay = Math.exp(-e / 9);
          x += Math.sin(e * 1.6) * amount * decay;
          z += Math.cos(e * 1.2) * amount * 0.4 * decay;
        });
        group.rotation.x = baseX + x;
        group.rotation.z = baseZ + z;
      });
    },
  };
};

/** Buluh outfield strip + shirt print. */
export const applyBuluhKit = (app, name, number) => {
  app.changeOutfit('soccerRedWhite');
  app.setPlayerPrint?.(name, number);
  app.setArmbandVisible?.(false);
  if (app.characterParts?.frontPanel) app.characterParts.frontPanel.visible = true;
};

/** Goalkeeper strip. */
export const applyKeeperKit = (app, name, number, primary, secondary, shorts) => {
  app.changeOutfit('soccerRedWhite');
  const texture = createStripedTexture(primary, secondary);
  app.materials.jerseyStriped.map = texture;
  app.materials.jerseyStriped.emissiveMap = texture;
  app.materials.jerseyStriped.needsUpdate = true;
  app.materials.jerseySolid.color.setHex(primary);
  app.materials.jerseySolid.emissive?.setHex(primary);
  app.materials.shorts.color.setHex(shorts);
  app.materials.shorts.emissive?.setHex(shorts);
  app.setPlayerPrint?.(name, number);
  app.setArmbandVisible?.(false);
  if (app.characterParts?.frontPanel) app.characterParts.frontPanel.visible = true;
};

/** Rimba Raya (green/orange) outfield strip. */
export const applyRimbaKit = (app, name, number) => {
  app.changeOutfit('soccerRedWhite');
  const texture = createClubKitTexture('rimba-raya');
  app.materials.jerseyStriped.map = texture;
  app.materials.jerseyStriped.emissiveMap = texture;
  app.materials.jerseyStriped.needsUpdate = true;
  app.materials.jerseySolid.color.setHex(0x14532d);
  app.materials.jerseySolid.emissive?.setHex(0x14532d);
  app.materials.shorts.color.setHex(0xe8641c);
  app.materials.shorts.emissive?.setHex(0xe8641c);
  app.setPlayerPrint?.(name, number);
  app.setArmbandVisible?.(false);
  if (app.characterParts?.frontPanel) app.characterParts.frontPanel.visible = true;
};

/** Referee: black shirt, high contrast against both kits. */
export const applyRefereeKit = (app) => {
  app.changeOutfit('hulubalangBlackOrange');
  app.materials.jerseyStriped.map = null;
  app.materials.jerseyStriped.emissiveMap = null;
  app.materials.jerseyStriped.color.setHex(0x121212);
  app.materials.jerseySolid.color.setHex(0x121212);
  app.setArmbandVisible?.(false);
  app.setBootsVisible?.(true);
};
