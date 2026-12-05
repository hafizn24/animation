import * as THREE from 'three';
import { createArmbandTexture } from '../characters/core/kits.js';

/**
 * One procedural captain's armband: bright gold band with a high-contrast "C"
 * stripe. Reuses the series' canonical armband canvas painter from kits.js.
 *
 * The band is a short open cylinder, so it reads as an armband whether it is
 * parented to Coach's left hand or resting on the tactical bench. It carries
 * NO captaincy assignment — Buluh's captain remains vacant (series canon).
 */
export function createArmbandProp(env, { radius = 0.13, height = 0.11, letter = 'C' } = {}) {
  const group = new THREE.Group();
  group.name = 'CaptainArmband';

  const texture = createArmbandTexture(letter, { background: '#f2c33c', fill: '#15171c' });
  const material = env.createStdMaterial(0xffffff, {
    roughness: 0.34,
    metalness: 0.12,
    map: texture,
    emissiveMap: texture,
    emissive: 0x5a3d00,
    side: THREE.DoubleSide,
  });

  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, height, 24, 1, true),
    material,
  );
  band.castShadow = true;
  group.add(band);

  // Two slim raised rims make the gold pop against a dark hoodie sleeve.
  const rimMaterial = env.createStdMaterial(0xf7dc85, { roughness: 0.25, metalness: 0.35 });
  [-height / 2, height / 2].forEach((y) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.008, 6, 24), rimMaterial);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = y;
    group.add(rim);
  });

  return {
    group,
    dispose() {
      group.parent?.remove(group);
      band.geometry.dispose();
      group.children.filter((child) => child !== band).forEach((child) => child.geometry.dispose());
      texture?.dispose();
      material.dispose();
      rimMaterial.dispose();
    },
  };
}
