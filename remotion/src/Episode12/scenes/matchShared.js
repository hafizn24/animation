import * as THREE from 'three';
import { createClubKitTexture, createStripedTexture } from '../../../../characters/core/kits.js';

export const FPS = 30;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const smoothstep = (edge0, edge1, x) => {
  const t = clamp((x - edge0) / Math.max(1e-6, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

/**
 * Camera-ray sightline corridor solver. Displaces non-focus actors that fall
 * inside the [cameraPos -> lookTarget] corridor out to minRadius units.
 */
export const enforceCameraCorridorClearance = (cameraPos, lookTarget, allActors, focusActors = [], minRadius = 2.25) => {
  const focusSet = new Set(focusActors);
  const cx0 = Array.isArray(cameraPos) ? cameraPos[0] : cameraPos.x;
  const cz0 = Array.isArray(cameraPos) ? cameraPos[2] : cameraPos.z;
  const tx = Array.isArray(lookTarget) ? lookTarget[0] : lookTarget.x;
  const tz = Array.isArray(lookTarget) ? lookTarget[2] : lookTarget.z;
  const dx = tx - cx0;
  const dz = tz - cz0;
  const len2 = dx * dx + dz * dz;
  if (len2 < 1e-6) return;
  (allActors || []).forEach((actor) => {
    const name = typeof actor === 'string' ? actor : actor?.name;
    if (focusSet.has(name)) return;
    const rig = (actor && actor.rig) ? actor.rig : actor;
    if (!rig || !rig.position) return;
    const px = rig.position.x;
    const pz = rig.position.z;
    // Never displace the subject of the current shot (or any actor standing
    // on the look-target): pushing the focus actor makes the camera follow it
    // and creates a runaway drift (Act 5 tree/fog bug).
    if (Math.hypot(px - tx, pz - tz) < minRadius) return;
    const t = ((px - cx0) * dx + (pz - cz0) * dz) / len2;
    if (t < -0.05 || t > 1.08) return;
    const projX = cx0 + t * dx;
    const projZ = cz0 + t * dz;
    const perpX = px - projX;
    const perpZ = pz - projZ;
    const d = Math.hypot(perpX, perpZ);
    if (d >= minRadius) return;
    let nx = perpX;
    let nz = perpZ;
    if (d < 1e-6) { nx = -dz; nz = dx; }
    const nd = Math.hypot(nx, nz) || 1;
    const w = smoothstep(0, minRadius, minRadius - d);
    const push = (minRadius - d) * (0.6 + 0.4 * w);
    rig.position.x += (nx / nd) * push;
    rig.position.z += (nz / nd) * push;
  });
};

/**
 * Pairwise personal-space solver: pushes apart any two rigs closer than minDist.
 */
export const enforcePersonalSpace = (actors, minDist = 1.0) => {
  if (!actors || actors.length < 2) return;
  const rigs = actors.map((a) => (a && a.rig) ? a.rig : a).filter((r) => r && r.position);
  for (let iter = 0; iter < 3; iter++) {
    for (let i = 0; i < rigs.length; i++) {
      for (let j = i + 1; j < rigs.length; j++) {
        const a = rigs[i].position;
        const b = rigs[j].position;
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const d = Math.hypot(dx, dz);
        if (d >= minDist || d < 1e-6) {
          if (d < 1e-6) {
            // nudge deterministically
            rigs[j].position.x += 0.01 * (j + 1);
            rigs[j].position.z += 0.01 * (i + 1);
          }
          continue;
        }
        const overlap = (minDist - d) * 0.5;
        const nx = dx / d;
        const nz = dz / d;
        rigs[i].position.x -= nx * overlap;
        rigs[i].position.z -= nz * overlap;
        rigs[j].position.x += nx * overlap;
        rigs[j].position.z += nz * overlap;
      }
    }
  }
};
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => t * t * (3 - 2 * t);
export const T = (frames) => (frames - 0.01) / FPS;

/**
 * Hard inner-fence perimeter (rail at x = +/-34.5 / z = +/-52.5, stand at
 * z = 55.5). Keeping every camera inside this box means the brown terrace
 * skirt / brick bases can never fill the lens (the 00:51 underground bug).
 */
export const STADIUM_CAMERA_BOUNDS = {
  minX: -33.2,
  maxX: 33.2,
  minZ: -51.2,
  maxZ: 51.2,
  minY: 1.45,
  maxY: 22,
};

export const clampCameraPosition = (position, bounds = STADIUM_CAMERA_BOUNDS) => [
  clamp(position[0], bounds.minX, bounds.maxX),
  clamp(position[1], bounds.minY, bounds.maxY),
  clamp(position[2], bounds.minZ, bounds.maxZ),
];

/**
 * Entity-locked framing. The camera is always derived from the live rig /
 * ball position plus a relative offset, never from a blind world coordinate.
 * The target is the focus point at chest height (+1.1) and the resulting
 * position is clamped inside the stadium fence and above the turf.
 */
export const frameActorOrPlay = (camera, focusPos, offset = [0, 1.9, 4.5], clampBounds = true) => {
  const focus = focusPos?.position ?? focusPos;
  const x = focus?.x ?? 0;
  const y = focus?.y ?? 0;
  const z = focus?.z ?? 0;
  const raw = [x + offset[0], y + offset[1], z + offset[2]];
  const [cx, cy, cz] = clampBounds ? clampCameraPosition(raw) : raw;
  camera.position.set(cx, cy, cz);
  camera.lookAt(x, y + 1.1, z);
  return [cx, cy, cz];
};

export const actorFocus = (actors, name) => {
  const actor = actors?.find((entry) => entry.name === name);
  const p = actor?.rig?.position;
  return p ? { x: p.x, y: p.y ?? 0, z: p.z } : null;
};

export const ballFocus = (extra) => {
  const p = extra?.ball?.group?.position;
  return p ? { x: p.x, y: p.y ?? 0, z: p.z } : null;
};

export const midpointFocus = (...points) => {
  const valid = points.filter(Boolean);
  if (!valid.length) return { x: 0, y: 0, z: 0 };
  return {
    x: valid.reduce((sum, p) => sum + p.x, 0) / valid.length,
    y: valid.reduce((sum, p) => sum + (p.y ?? 0), 0) / valid.length,
    z: valid.reduce((sum, p) => sum + p.z, 0) / valid.length,
  };
};

/** Apply one entity-locked shot definition at a frame (offset + fov ease).
 *  The horizontal offset is rotated by the focus actor's current yaw so the
 *  camera always sits on the chest side of a single-subject shot instead of
 *  silently becoming a back-of-player shot when the actor turns. */
export const frameShot = (camera, shot, frame, context) => {
  const focus = shot.focus(context) ?? context.ball ?? { x: 0, y: 0, z: 0 };
  const k = smooth(clamp((frame - shot.from) / Math.max(1, shot.to - shot.from), 0, 1));
  const from = shot.offsetFrom ?? shot.offset ?? [0, 1.9, 4.5];
  const to = shot.offsetTo ?? from;
  const offset = from.map((value, index) => lerp(value, to[index], k));

  // Derive the focus actor's yaw (if any) so the camera tracks the chest.
  let yaw = (focus && focus.yaw !== undefined) ? focus.yaw : null;
  const actors = context?.actors;
  const focusPos = focus?.position ?? focus;
  if (yaw === null && !(shot && shot.rotate === false) && actors && focusPos) {
    const near = actors.filter((actor) => {
      const p = actor?.rig?.position;
      if (!p) return false;
      return Math.hypot(p.x - focusPos.x, p.z - focusPos.z) < 0.35;
    });
    if (near.length === 1) yaw = near[0].rig.rotation.y;

  }
  let resolvedYaw = yaw;
  if (resolvedYaw === null && actors && focusPos) {
    let best = null; let bestD = 8;
    for (const actor of actors) {
      const p = actor?.rig?.position;
      if (!p) continue;
      const d = Math.hypot(p.x - focusPos.x, p.z - focusPos.z);
      if (d < bestD) { bestD = d; best = actor; }
    }
    if (best) resolvedYaw = best.rig.rotation.y;
  }
  let finalOffset = offset;
  if (resolvedYaw !== null) {
    const oy = offset[1];
    const fx = Math.sin(resolvedYaw);
    const fz = Math.cos(resolvedYaw);
    const px = Math.cos(resolvedYaw);
    const pz = -Math.sin(resolvedYaw);
    finalOffset = [fx * 4.5 + px * 2.0, oy, fz * 4.5 + pz * 2.0];
  }
  frameActorOrPlay(camera, focus, finalOffset, shot.clampBounds !== false);
  const fov = lerp(shot.fovFrom ?? 46, shot.fovTo ?? shot.fovFrom ?? 46, k);
  if (Math.abs(camera.fov - fov) > 0.01) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
};

/** Sample [frame, x, z, y, easing] keys, easing before/after the window. */
export const samplePath = (keys, frame) => {
  // Scenes author keys as [frame, [x, z]]; BALL-style keys are flat
  // [frame, x, z, y]. Normalising here keeps both shapes valid.
  const keyAt = (key) => (Array.isArray(key[1])
    ? [key[0], key[1][0], key[1][1], key[2] ?? 0.14]
    : key);
  const first = keyAt(keys[0]);
  if (frame <= first[0]) return first.slice(1);
  for (let i = 0; i < keys.length - 1; i += 1) {
    const from = keyAt(keys[i]);
    const to = keyAt(keys[i + 1]);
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
  return keyAt(keys[keys.length - 1]).slice(1);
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
  // Rimba wear a plain jersey: no Buluh-style white chest plate.
  if (app.characterParts?.frontPanel) app.characterParts.frontPanel.visible = false;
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
