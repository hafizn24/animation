import * as THREE from 'three';

// Kota Baja FC — Stadium Kota Baja (away ground, Division 4). A proper
// professional ground: 68 x 44 m mown pitch, both goals with box nets (the
// +x goal matches the shared goal geometry used by the director), two covered
// stands filled with blue/gold/white crowd blocks, four floodlight pylons,
// LED-style ad boards and a big scoreboard. Used for every away match.

const PITCH_L = 68, PITCH_W = 44;
const HALF_L = PITCH_L / 2;
const GOAL_W = 7.32, GOAL_H = 2.44;

const mat = (hex, roughness = 0.88, metalness = 0, extra = {}) =>
  new THREE.MeshStandardMaterial({ color: hex, roughness, metalness, ...extra });

function box(parent, size, material, x = 0, y = 0, z = 0, cast = false, rot = null) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  m.position.set(x, y, z);
  if (rot) m.rotation.set(...rot);
  m.castShadow = cast;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function cyl(parent, rt, rb, h, material, x = 0, y = 0, z = 0, seg = 10, cast = false, rot = null) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material);
  m.position.set(x, y, z);
  if (rot) m.rotation.set(...rot);
  m.castShadow = cast;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function panel(parent, w, h, material, x, y, z, rx = 0, ry = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, 0);
  parent.add(m);
  return m;
}

function makeCanvasTexture(w, h, drawFn, fallbackHex = 0x1f3a5f) {
  if (typeof document === 'undefined') {
    const c = new THREE.Color(fallbackHex);
    const data = new Uint8Array([Math.round(c.r * 255), Math.round(c.g * 255), Math.round(c.b * 255), 255]);
    const tex = new THREE.DataTexture(data, 1, 1);
    tex.needsUpdate = true;
    return tex;
  }
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  drawFn(canvas.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function instanced(parent, geometry, material, items) {
  if (!items.length) return null;
  const mesh = new THREE.InstancedMesh(geometry, material, items.length);
  const dummy = new THREE.Object3D();
  items.forEach((item, i) => {
    dummy.position.set(...item.position);
    dummy.rotation.set(...(item.rotation || [0, 0, 0]));
    dummy.scale.set(...(item.scale || [1, 1, 1]));
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    if (item.color !== undefined) mesh.setColorAt(i, new THREE.Color(item.color));
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  parent.add(mesh);
  return mesh;
}

function goalNet(parent, xFront, side, material) {
  const topD = 0.75, botD = 1.75, halfW = GOAL_W / 2;
  const pts = [];
  const bCols = 22, bRows = 9;
  for (let i = 0; i <= bCols; i++) {
    const z = -halfW + (i / bCols) * GOAL_W;
    pts.push(xFront + side * botD, 0, z, xFront + side * topD, GOAL_H, z);
  }
  for (let j = 0; j <= bRows; j++) {
    const t = j / bRows, y = t * GOAL_H;
    const x = xFront + side * (botD + (topD - botD) * t);
    pts.push(x, y, -halfW, x, y, halfW);
  }
  for (let i = 0; i <= bCols; i++) {
    const z = -halfW + (i / bCols) * GOAL_W;
    pts.push(xFront, GOAL_H, z, xFront + side * topD, GOAL_H, z);
  }
  for (let j = 1; j < 4; j++) {
    const x = xFront + side * (j / 4) * topD;
    pts.push(x, GOAL_H, -halfW, x, GOAL_H, halfW);
  }
  for (const sz of [-halfW, halfW]) {
    for (let j = 0; j <= bRows; j++) {
      const t = j / bRows, y = t * GOAL_H;
      const xEnd = xFront + side * (botD + (topD - botD) * t);
      pts.push(xFront, y, sz, xEnd, y, sz);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const net = new THREE.LineSegments(geo, material);
  parent.add(net);
  return net;
}

const hash = (i) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

export class AwayStadiumApp {
  constructor(scene = null, opts = {}) {
    this.group = new THREE.Group();
    this.group.name = 'AwayStadium';
    this._opts = opts;
    this.ambience = { background: 0x0b121c, fog: [0x0e1826, 90, 250] };

    this.shots = [
      { name: 'Away wide', position: [-11, 4.2, 8.5], target: [8, 1.3, 20.5], fov: 50 },
      { name: 'Touchline — away bench', position: [4.2, 1.75, 18.6], target: [9.4, 1.3, 22.6], fov: 46 },
      { name: 'Goal end — low', position: [41, 3.2, 0], target: [32, 1.2, 0], fov: 42 },
      { name: 'Far stand — high', position: [12, 8.5, -30], target: [4, 1, 12], fov: 48 },
      { name: 'Pitch level', position: [15, 1.05, 6], target: [7, 1.15, 10], fov: 42 },
      { name: 'Tunnel side', position: [-9, 2.2, 19], target: [-1.5, 1.3, 25], fov: 46 },
      { name: 'Press box — high', position: [-18, 14, 30], target: [0, 0, 6], fov: 48 },
    ];

    this.marks = [
      { name: 'Centre circle', position: [0, 0], rotationY: 0 },
      { name: 'Away touchline', position: [9.5, 21.5], rotationY: 0 },
      { name: 'Away bench', position: [5.5, 22.5], rotationY: 0.35 },
      { name: 'Goal end', position: [29, 1.5], rotationY: -Math.PI / 2 },
      { name: 'Tunnel', position: [-3, 23], rotationY: 0 },
      { name: 'Left wing', position: [-14, 12], rotationY: 0.8 },
    ];

    this._m = this._createMaterials();
    this._build();
    if (scene) this.mount(scene);
  }

  _createMaterials() {
    const pitchTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = i % 2 ? '#2f7a35' : '#3c8d40';
        ctx.fillRect((i / 10) * w, 0, w / 10, h);
      }
    }, 0x2f7a35);
    pitchTex.wrapS = pitchTex.wrapT = THREE.RepeatWrapping;
    pitchTex.repeat.set(2, 1);

    const boardTex = makeCanvasTexture(1024, 128, (ctx, w, h) => {
      ctx.fillStyle = '#102a52';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#d9a441';
      ctx.font = 'bold 70px Arial, sans-serif';
      ctx.fillText('KOTA BAJA FC', 60, 86);
      ctx.fillStyle = '#f2efe6';
      ctx.font = 'bold 44px Arial, sans-serif';
      ctx.fillText('BAJA STEEL', 640, 82);
    }, 0x102a52);

    const boardTex2 = makeCanvasTexture(1024, 128, (ctx, w, h) => {
      ctx.fillStyle = '#0e1b2e';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#d9a441';
      ctx.font = 'bold 62px Arial, sans-serif';
      ctx.fillText('LIGA DIVISYEN 4', 60, 84);
      ctx.fillStyle = '#f2efe6';
      ctx.font = 'bold 42px Arial, sans-serif';
      ctx.fillText('STADIUM KOTA BAJA', 590, 82);
    }, 0x0e1b2e);

    const boardTex3 = makeCanvasTexture(1024, 128, (ctx, w, h) => {
      ctx.fillStyle = '#7a1414';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#f2efe6';
      ctx.font = 'bold 60px Arial, sans-serif';
      ctx.fillText('BULUH FC · NEXUS ARENA', 60, 84);
      ctx.fillStyle = '#d8b26a';
      ctx.font = 'bold 44px Arial, sans-serif';
      ctx.fillText('DIV 4', 720, 84);
    }, 0x7a1414);

    const scoreTex = makeCanvasTexture(512, 256, (ctx, w, h) => {
      ctx.fillStyle = '#0a0f16';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#d9a441';
      ctx.font = 'bold 54px Arial, sans-serif';
      ctx.fillText('KOTA BAJA', 70, 82);
      ctx.fillStyle = '#f4f1e8';
      ctx.font = 'bold 86px Arial, sans-serif';
      ctx.fillText('0 - 0', 160, 190);
      ctx.fillStyle = '#d9a441';
      ctx.font = 'bold 30px Arial, sans-serif';
      ctx.fillText('STADIUM KOTA BAJA', 150, 232);
    }, 0x0a0f16);

    return {
      pitch: new THREE.MeshStandardMaterial({ map: pitchTex, roughness: 0.95 }),
      surround: mat(0x1c3d24, 0.95),
      line: mat(0xeef0e8, 0.9),
      post: mat(0xf4f4ee, 0.45, 0.15),
      net: new THREE.LineBasicMaterial({ color: 0xe8e8e2, transparent: true, opacity: 0.35 }),
      concrete: mat(0x7a8088, 0.92),
      concreteDark: mat(0x4a4f57, 0.92),
      steel: mat(0x5a626d, 0.5, 0.55),
      steelDark: mat(0x2b313a, 0.55, 0.5),
      roof: mat(0x1d2a40, 0.8),
      seatBlue: mat(0x1f3a5f, 0.85),
      seatGold: mat(0xd9a441, 0.85),
      lampBox: mat(0xfff5d8, 0.3, 0, { emissive: 0xfff2cc, emissiveIntensity: 1.4 }),
      boardA: new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.75 }),
      boardB: new THREE.MeshStandardMaterial({ map: boardTex2, roughness: 0.75 }),
      boardC: new THREE.MeshStandardMaterial({ map: boardTex3, roughness: 0.75 }),
      score: new THREE.MeshStandardMaterial({ map: scoreTex, roughness: 0.6, emissive: 0x222222 }),
      tunnel: mat(0x0a0d12, 0.95),
      skyGlow: new THREE.MeshBasicMaterial({ color: 0x1a2a44 }),
    };
  }

  _stand(g, zFront, dir, m, withRoof) {
    // Tiered stand behind a touchline: zFront is the pitch-side face.
    const rows = 12, rowD = 0.95, rise = 0.5, width = 64;
    for (let r = 0; r < rows; r++) {
      const z = zFront + dir * (r * rowD + 0.45);
      const y = 1.2 + r * rise;
      box(g, [width, rise, rowD], r % 2 ? m.concrete : m.concreteDark, 0, y - rise / 2, z);
      // Seat strip + back rail.
      box(g, [width, 0.08, 0.34], m.seatBlue, 0, y + 0.04, z - dir * 0.22);
    }
    // Crowd blocks: instanced blue/gold/white bodies + heads.
    const bodies = [], heads = [];
    const colours = [0x1f3a5f, 0xd9a441, 0xf2efe6, 0x274d7c, 0x14304f];
    for (let r = 0; r < rows; r++) {
      const z = zFront + dir * (r * rowD + 0.45);
      const y = 1.2 + r * rise + 0.08;
      for (let i = 0; i < 42; i++) {
        if (hash(r * 91 + i * 13) < 0.42) continue;
        const x = -width / 2 + 1 + i * 1.48 + (hash(i * 7 + r) - 0.5) * 0.5;
        const c = colours[Math.floor(hash(r * 53 + i * 17) * colours.length)];
        bodies.push({ position: [x, y + 0.3, z], scale: [0.46, 0.58, 0.32], color: c });
        heads.push({ position: [x, y + 0.66, z], scale: [0.24, 0.24, 0.24], color: 0xc9a17f });
      }
    }
    instanced(g, new THREE.BoxGeometry(1, 1, 1), mat(0xffffff, 0.9), bodies);
    instanced(g, new THREE.SphereGeometry(0.5, 8, 6), mat(0xffffff, 0.9), heads);

    // Back wall + optional roof canopy on steel columns.
    const backZ = zFront + dir * (rows * rowD + 1.2);
    box(g, [width, 3.2, 0.5], m.concreteDark, 0, 7.6, backZ, true);
    if (withRoof) {
      box(g, [width + 2, 0.35, rows * rowD + 3.2], m.roof, 0, 12.4, zFront + dir * ((rows * rowD) / 2 + 0.6), true);
      for (let i = -4; i <= 4; i++) {
        cyl(g, 0.22, 0.26, 11.4, m.steel, i * 7.6, 5.7, backZ - dir * 0.4, 8, true);
        box(g, [0.20, 0.20, rows * rowD + 2.6], m.steel, i * 7.6, 11.9, zFront + dir * ((rows * rowD) / 2 + 0.6));
      }
    }
  }

  _build() {
    const m = this._m, g = this.group;

    // Surounding grass, pitch and white markings.
    box(g, [150, 0.2, 130], m.surround, 0, -0.11, 0);
    panel(g, PITCH_L, PITCH_W, m.pitch, 0, 0.02, 0, -Math.PI / 2, 0);
    const lineY = 0.035;
    for (const [w, d, x, z] of [
      [PITCH_L, 0.14, 0, -PITCH_W / 2], [PITCH_L, 0.14, 0, PITCH_W / 2],
      [0.14, PITCH_W, -HALF_L, 0], [0.14, PITCH_W, HALF_L, 0],
      [0.14, PITCH_W, 0, 0],
    ]) box(g, [w, 0.012, d], m.line, x, lineY, z);
    for (const sx of [-1, 1]) {
      box(g, [0.14, 0.012, 24], m.line, sx * (HALF_L - 12), lineY, 0);
      box(g, [8, 0.012, 0.14], m.line, sx * (HALF_L - 4), lineY, -12);
      box(g, [8, 0.012, 0.14], m.line, sx * (HALF_L - 4), lineY, 12);
      box(g, [0.14, 0.012, 12], m.line, sx * (HALF_L - 4.2), lineY, 0);
      box(g, [0.14, 0.012, 12], m.line, sx * (HALF_L - 18), lineY, 0);
      box(g, [4, 0.012, 0.14], m.line, sx * (HALF_L - 20), lineY, -6);
      box(g, [4, 0.012, 0.14], m.line, sx * (HALF_L - 20), lineY, 6);
    }
    const centre = new THREE.Mesh(new THREE.RingGeometry(9.05, 9.2, 64), m.line);
    centre.rotation.x = -Math.PI / 2;
    centre.position.set(0, lineY + 0.001, 0);
    g.add(centre);
    const spot = new THREE.Mesh(new THREE.CircleGeometry(0.35, 16), m.line);
    spot.rotation.x = -Math.PI / 2;
    spot.position.set(0, lineY + 0.002, 0);
    g.add(spot);

    // Goals at both ends (the +x goal matches the director's goal geometry).
    for (const side of [1, -1]) {
      const xFront = side * HALF_L;
      for (const gz of [-GOAL_W / 2, GOAL_W / 2]) {
        cyl(g, 0.06, 0.06, GOAL_H, m.post, xFront, GOAL_H / 2, gz, 10, true);
      }
      box(g, [0.12, 0.12, GOAL_W + 0.12], m.post, xFront, GOAL_H, 0, true);
      goalNet(g, xFront, side, m.net);
    }

    // Stands behind both touchlines (z = +27 main covered, z = -27 open), roof only on +z.
    this._stand(g, 27, 1, m, true);
    this._stand(g, -27, -1, m, false);

    // Tunnel mouth under the main stand at z = 27 (center of stand front).
    box(g, [4.6, 2.8, 0.4], m.tunnel, 0, 1.4, 26.8);
    box(g, [5.2, 0.4, 0.7], m.steelDark, 0, 2.95, 26.7);
    for (const tx of [-2.6, 2.6]) box(g, [0.3, 3.0, 0.7], m.steelDark, tx, 1.5, 26.7);

    // Ad boards along both touchlines and behind the goals.
    const boards = [[m.boardA, m.boardB, m.boardA], [m.boardC, m.boardB, m.boardC]];
    for (let i = 0; i < 8; i++) {
      const bx = -28 + i * 8;
      box(g, [7.4, 0.95, 0.1], boards[0][i % 3], bx, 0.5, 23.4, true);
      box(g, [7.4, 0.95, 0.1], boards[1][i % 3], bx, 0.5, -23.4, true);
    }
    for (const gx of [HALF_L + 2.6, -HALF_L - 2.6]) {
      box(g, [0.1, 1.0, 10], m.boardB, gx, 0.52, 0, true);
    }

    // Floodlight pylons at the four corners.
    for (const [px, pz] of [[-40, 36], [40, 36], [-40, -36], [40, -36]]) {
      cyl(g, 0.35, 0.5, 22, m.steel, px, 11, pz, 10, true);
      box(g, [5.2, 0.5, 1.4], m.steelDark, px, 22.2, pz);
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 2; j++) {
          const toward = pz > 0 ? -1 : 1;
          box(g, [1.05, 0.62, 0.16], m.lampBox, px - 1.8 + i * 1.2, 22.6 + j * 0.72, pz + toward * 0.62);
        }
      }
    }

    // Big scoreboard on the main stand roof.
    box(g, [9.6, 4.6, 0.4], m.steelDark, -16, 15.6, 34.2, true);
    box(g, [9.0, 4.2, 0.12], m.score, -16, 15.6, 33.95);
    for (const sx of [-3.6, 3.6]) cyl(g, 0.12, 0.12, 2.4, m.steel, -16 + sx, 13.4, 34.2, 8);

    // Night sky glow planes behind the stands.
    panel(g, 160, 46, m.skyGlow, 0, 20, 46, 0, Math.PI);
    panel(g, 160, 46, m.skyGlow, 0, 20, -46);

    // Floodlights.
    for (const [px, pz] of [[-40, 36], [40, 36], [-40, -36], [40, -36]]) {
      const l = new THREE.PointLight(0xfff2d8, 16, 110, 2);
      l.position.set(px * 0.8, 20, pz * 0.8);
      g.add(l);
    }
    const pitchKey = new THREE.DirectionalLight(0xfff4e0, 2.4);
    pitchKey.position.set(-18, 26, 22);
    pitchKey.castShadow = true;
    pitchKey.shadow.mapSize.set(2048, 2048);
    pitchKey.shadow.camera.left = -44;
    pitchKey.shadow.camera.right = 44;
    pitchKey.shadow.camera.top = 32;
    pitchKey.shadow.camera.bottom = -32;
    pitchKey.shadow.camera.near = 1;
    pitchKey.shadow.camera.far = 110;
    pitchKey.shadow.bias = -0.0005;
    pitchKey.shadow.normalBias = 0.04;
    g.add(pitchKey);
    const fill = new THREE.DirectionalLight(0x9cb8e0, 0.7);
    fill.position.set(20, 16, -24);
    g.add(fill);
    g.add(new THREE.AmbientLight(0xcfd8e6, 0.34));
    g.add(new THREE.HemisphereLight(0xb9cbe4, 0x25301f, 0.6));
  }

  mount(scene, opts = {}) {
    scene.add(this.group);
    if (opts.position) this.group.position.set(...opts.position);
    if (opts.rotationY !== undefined) this.group.rotation.y = opts.rotationY;
    if (opts.scale !== undefined) this.group.scale.setScalar(opts.scale);
    return this;
  }

  dispose() {
    const geometries = new Set();
    const materials = new Set();
    const textures = new Set();
    this.group.traverse((o) => {
      if (!o.isMesh && !o.isLine) return;
      if (o.geometry) geometries.add(o.geometry);
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((mm) => {
        if (!mm) return;
        materials.add(mm);
        if (mm.map) textures.add(mm.map);
      });
    });
    textures.forEach((t) => t.dispose());
    geometries.forEach((gg) => gg.dispose());
    materials.forEach((mm) => mm.dispose());
    this.group.removeFromParent();
  }
}
