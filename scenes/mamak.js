import * as THREE from 'three';

// 24-hour mamak restaurant at night. Checker-tiled floor, round marble-look
// tables with red plastic chairs, a glowing drinks cabinet, the flatbread
// stall counter at the back, hanging fluorescent tubes and ceiling fans.
// Used for squad wage talks, the top-scorer race and the final-day eve.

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

function cyl(parent, rt, rb, h, material, x = 0, y = 0, z = 0, seg = 12, cast = false, rot = null) {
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
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function makeCanvasTexture(w, h, drawFn, fallbackHex = 0x2a2118) {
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

export class MamakApp {
  constructor(scene = null, opts = {}) {
    this.group = new THREE.Group();
    this.group.name = 'Mamak';
    this._opts = opts;
    this.ambience = { background: 0x0c0f14, fog: null };

    this.shots = [
      { name: 'Wide — from the street', position: [0, 2.35, 7.4], target: [0, 1.1, -1.4], fov: 46 },
      { name: 'Across the table', position: [0.2, 1.35, 2.1], target: [0, 1.15, -0.4], fov: 42 },
      { name: 'Side — table talk', position: [3.8, 1.6, 3.2], target: [-0.4, 1.15, -0.6], fov: 44 },
      { name: 'Toward the counter', position: [-1.4, 1.15, 1.5], target: [1.4, 1.2, -2.8], fov: 46 },
      { name: 'Low at the table', position: [-1.9, 0.95, 1.2], target: [0.2, 1.2, -0.2], fov: 44 },
    ];

    this.marks = [
      { name: 'Table left', position: [-1.45, 0.35], rotationY: Math.PI / 2 },
      { name: 'Table right', position: [1.45, 0.35], rotationY: -Math.PI / 2 },
      { name: 'Table front', position: [0, 1.75], rotationY: Math.PI },
      { name: 'Table back', position: [0, -1.05], rotationY: 0 },
      { name: 'Counter', position: [3.4, -2.6], rotationY: 0.4 },
      { name: 'Table 2', position: [-3.5, -1.4], rotationY: 0 },
      { name: 'Table 3', position: [3.6, 2.2], rotationY: Math.PI },
    ];

    this._m = this._createMaterials();
    this._build();
    if (scene) this.mount(scene);
  }

  _createMaterials() {
    const tileTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
      const n = 8, s = w / n;
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          ctx.fillStyle = (x + y) % 2 ? '#d9d5c8' : '#5f665f';
          ctx.fillRect(x * s, y * s, s - 2, s - 2);
          ctx.fillStyle = (x + y) % 2 ? '#8b6a44' : '#4a4f48';
          ctx.fillRect(x * s + s * 0.25, y * s + s * 0.25, s * 0.5, s * 0.5);
        }
      }
    }, 0xd9d5c8);
    tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping;
    tileTex.repeat.set(6, 4.5);

    const signTex = makeCanvasTexture(1024, 192, (ctx, w, h) => {
      ctx.fillStyle = '#7a1c18';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#f7e6a8';
      ctx.fillRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#7a1c18';
      ctx.font = 'bold 92px Arial, sans-serif';
      ctx.fillText('MAMAK 24 JAM', 90, 122);
      ctx.font = 'bold 30px Arial, sans-serif';
      ctx.fillText('ROTI CANAI · TEH TARIK · NASI KANDAR', 104, 164);
    }, 0x7a1c18);

    const menuTex = makeCanvasTexture(512, 384, (ctx, w, h) => {
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ffcf5a';
      ctx.font = 'bold 46px Arial, sans-serif';
      ctx.fillText('MENU', 186, 62);
      ctx.fillStyle = '#f2f0e6';
      ctx.font = 'bold 30px Arial, sans-serif';
      const items = ['Roti Canai   RM1.50', 'Teh Tarik   RM2.50', 'Nasi Kandar   RM6', 'Mee Goreng   RM7', 'Ayam Goreng   RM5'];
      items.forEach((it, i) => ctx.fillText(it, 52, 128 + i * 50));
    }, 0x1a1a1a);

    return {
      floor: new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.72 }),
      wall: mat(0xcac2ac, 0.92),
      wallLower: mat(0x6b3d2c, 0.88),
      pillar: mat(0xa6a090, 0.9),
      ceiling: mat(0x2c2f33, 0.94),
      tableTop: mat(0xdcd8cc, 0.45, 0.05),
      tableEdge: mat(0xaeb2b5, 0.4, 0.5),
      tableLeg: mat(0x8f969d, 0.4, 0.6),
      chair: mat(0xb8282c, 0.75),
      chairLeg: mat(0x3b3e44, 0.6, 0.4),
      counter: mat(0x8f969d, 0.4, 0.55),
      counterTop: mat(0x30333a, 0.35, 0.3),
      glass: new THREE.MeshStandardMaterial({ color: 0xcfe6f0, roughness: 0.15, transparent: true, opacity: 0.28, depthWrite: false }),
      glow: new THREE.MeshBasicMaterial({ color: 0xfff0c6 }),
      warm: new THREE.MeshBasicMaterial({ color: 0xffc76b }),
      sign: new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.7 }),
      menu: new THREE.MeshStandardMaterial({ map: menuTex, roughness: 0.85 }),
      steel: mat(0x9aa0a6, 0.4, 0.6),
      pot: mat(0x1c1e22, 0.5, 0.4),
      cup: mat(0xe8e2d2, 0.7),
      cupRed: mat(0xb42b2b, 0.7),
      bottleGreen: mat(0x2f6b3a, 0.35, 0.1),
      plate: mat(0xf4f1e8, 0.5),
      tissue: mat(0xf7f6f0, 0.9),
      street: mat(0x14181f, 0.95),
      towerGlow: new THREE.MeshBasicMaterial({ color: 0xffd08a }),
    };
  }

  _table(g, x, z, m, props = true) {
    const t = new THREE.Group();
    t.position.set(x, 0, z);
    // Square marble-look table (0.9 x 0.9) with steel edge and pedestal.
    box(t, [0.95, 0.06, 0.95], m.tableTop, 0, 0.75, 0, true);
    box(t, [0.99, 0.035, 0.99], m.tableEdge, 0, 0.71, 0);
    cyl(t, 0.045, 0.06, 0.7, m.tableLeg, 0, 0.36, 0, 8);
    box(t, [0.44, 0.04, 0.44], m.tableLeg, 0, 0.02, 0);
    // Four red plastic chairs.
    for (const [cx, cz, ry] of [[0, 0.78, 0], [0, -0.78, Math.PI], [0.78, 0, -Math.PI / 2], [-0.78, 0, Math.PI / 2]]) {
      const c = new THREE.Group();
      c.position.set(cx, 0, cz);
      c.rotation.y = ry;
      box(c, [0.46, 0.05, 0.44], m.chair, 0, 0.44, 0, true);
      box(c, [0.44, 0.42, 0.05], m.chair, 0, 0.66, -0.2, true);
      for (const [lx, lz] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) {
        box(c, [0.04, 0.44, 0.04], m.chairLeg, lx, 0.22, lz);
      }
      t.add(c);
    }
    if (props) {
      // Teh tarik glass, plate, tissue box.
      cyl(t, 0.04, 0.035, 0.1, m.cup, 0.2, 0.83, 0.12, 10);
      cyl(t, 0.07, 0.06, 0.1, m.bottleGreen, -0.22, 0.83, -0.12, 10);
      cyl(t, 0.15, 0.15, 0.02, m.plate, 0.08, 0.79, -0.22, 16);
      box(t, [0.14, 0.1, 0.1], m.tissue, -0.28, 0.83, 0.28);
    }
    g.add(t);
  }

  _build() {
    const m = this._m, g = this.group;

    // Floor and walls: back counter wall, left wall, open front to the street.
    box(g, [13, 0.12, 10], m.floor, 0, -0.06, 0);
    panel(g, 13, 3.4, m.wall, 0, 1.7, -4.6);
    panel(g, 10, 3.4, m.wall, -6.4, 1.7, 0, 0, Math.PI / 2);
    panel(g, 10, 3.4, m.wall, 6.4, 1.7, 0, 0, -Math.PI / 2);
    box(g, [13, 1.05, 0.03], m.wallLower, 0, 0.525, -4.56);
    box(g, [0.03, 1.05, 10], m.wallLower, -6.36, 0.525, 0);
    box(g, [0.03, 1.05, 10], m.wallLower, 6.36, 0.525, 0);

    // Roof canopy / ceiling with hanging tubes and two ceiling fans.
    panel(g, 13, 10, m.ceiling, 0, 3.4, 0, Math.PI / 2, 0);
    for (const [fx, fz] of [[-3.2, -1.6], [3.2, -1.4], [-3.2, 2.4], [3.2, 2.6]]) {
      cyl(g, 0.006, 0.006, 0.72, m.steel, fx, 3.04, fz, 6);
      box(g, [1.25, 0.035, 0.08], m.glow, fx, 2.68, fz);
      const pt = new THREE.PointLight(0xffe9c2, 5.2, 8.5, 2);
      pt.position.set(fx, 2.6, fz);
      g.add(pt);
    }
    for (const [fx, fz] of [[0, 0.8], [0, -2.6]]) {
      cyl(g, 0.02, 0.02, 0.3, m.steel, fx, 3.24, fz, 8);
      cyl(g, 0.1, 0.1, 0.06, m.cup, fx, 3.08, fz, 12);
      for (let b = 0; b < 4; b++) {
        const a = (b / 4) * Math.PI * 2 + 0.4;
        box(g, [0.13, 0.015, 0.62], m.cup, fx + Math.sin(a) * 0.38, 3.08, fz + Math.cos(a) * 0.38, false, [0, a, 0]);
      }
    }

    // Back stall counter: steel counter, glass display, kettles, drinks cabinet.
    box(g, [6.4, 0.05, 0.9], m.counterTop, -1.2, 0.94, -4.05, true);
    box(g, [6.3, 0.9, 0.78], m.counter, -1.2, 0.45, -4.05, true);
    box(g, [6.4, 0.05, 0.7], m.counterTop, -1.2, 2.15, -4.2);
    for (const cx of [-4.2, -3.2, -2.2, -1.2, -0.2, 0.8, 1.8]) {
      cyl(g, 0.03, 0.03, 2.1, m.steel, cx, 1.05, -4.35, 8);
    }
    // Drinks display shelves with coloured cups/bottles.
    for (const sy of [1.18, 1.55, 1.9]) {
      box(g, [4.6, 0.03, 0.5], m.steel, -1.6, sy, -4.25);
      for (let i = 0; i < 14; i++) {
        const cupMat = i % 3 === 0 ? m.cupRed : i % 3 === 1 ? m.cup : m.bottleGreen;
        cyl(g, 0.045, 0.04, 0.17, cupMat, -3.7 + i * 0.31, sy + 0.1, -4.2, 8);
      }
    }
    // Big pots and a griddle on the counter front.
    for (const px of [-3.3, -2.4]) {
      cyl(g, 0.19, 0.17, 0.28, m.pot, px, 1.1, -3.95, 14, true);
      cyl(g, 0.2, 0.2, 0.04, m.steel, px, 1.26, -3.95, 14);
    }
    box(g, [0.9, 0.05, 0.55], m.pot, -0.9, 1.0, -3.95, true);
    // Signboard over the counter + menu board on the right wall.
    box(g, [5.6, 1.05, 0.08], m.sign, -1.2, 2.86, -4.5);
    box(g, [0.06, 1.5, 1.9], m.menu, 6.33, 2.05, -2.4);

    // Hero table (foreground, centre) and two background tables.
    this._table(g, 0, 0.35, m, true);
    this._table(g, -3.5, -2.2, m, true);
    this._table(g, 3.6, 1.4, m, true);

    // Plastic stool stack + tissue roll cart near the left wall, street glow at the open front.
    for (let i = 0; i < 5; i++) {
      cyl(g, 0.19, 0.17, 0.06, m.chair, -5.7, 0.12 + i * 0.07, 1.4, 12, true);
    }
    box(g, [13, 0.02, 2.2], m.street, 0, 0.01, 5.3);
    for (const [sx, sh] of [[-5.4, 0.42], [-3.2, 0.3], [2.6, 0.38], [5.2, 0.34]]) {
      box(g, [1.6, sh, 0.04], m.street, sx, 0.9 + sh / 2, 4.7);
      box(g, [0.5, 0.35, 0.04], m.towerGlow, sx, 0.9 + sh + 0.45, 4.68);
    }

    g.add(new THREE.AmbientLight(0xfff0d8, 0.38));
    g.add(new THREE.HemisphereLight(0xffe6c0, 0x2a241c, 0.65));
    const key = new THREE.DirectionalLight(0xffe2b4, 1.35);
    key.position.set(3, 6, 5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -10;
    key.shadow.camera.right = 10;
    key.shadow.camera.top = 10;
    key.shadow.camera.bottom = -10;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 30;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.025;
    g.add(key);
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
