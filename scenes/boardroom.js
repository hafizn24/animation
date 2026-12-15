import * as THREE from 'three';

// Nexus Arena boardroom (14 x 9 m, 3.6 m ceiling). Dark timber-panelled room
// above the main stand: long conference table, leather chairs, a night window
// looking onto the floodlit pitch, a NEXUS SPORTS sponsor wall and the club
// honours shelf. Used for Daniel Tan's meetings and the Season 2 finale.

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

function makeCanvasTexture(w, h, drawFn, fallbackHex = 0x30343c) {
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

export class BoardroomApp {
  constructor(scene = null, opts = {}) {
    this.group = new THREE.Group();
    this.group.name = 'Boardroom';
    this._opts = opts;
    this.ambience = { background: 0x0c1118, fog: null };

    this.shots = [
      { name: 'Wide — from the door', position: [0, 2.7, 8.4], target: [0, 1.2, -1.4], fov: 48 },
      { name: 'Over the table — head end', position: [0, 2.25, -3.9], target: [0, 1.15, 0.4], fov: 46 },
      { name: 'Side — across the table', position: [-4.7, 1.75, 3.3], target: [0.5, 1.2, -1.0], fov: 42 },
      { name: 'Head of table — close', position: [0.95, 1.55, -1.5], target: [0, 1.27, -3.5], fov: 38 },
      { name: 'Window side', position: [4.5, 1.9, 3.1], target: [-0.7, 1.2, -2.2], fov: 46 },
      { name: 'Low over the table', position: [1.5, 1.12, 2.7], target: [-0.5, 1.3, -2.8], fov: 44 },
    ];

    this.marks = [
      { name: 'Head of table', position: [0, -3.55], rotationY: 0 },
      { name: 'Left side', position: [-1.45, -1.1], rotationY: Math.PI / 2 },
      { name: 'Right side', position: [1.45, -1.1], rotationY: -Math.PI / 2 },
      { name: 'Left side low', position: [-1.45, 0.6], rotationY: Math.PI / 2 },
      { name: 'Right side low', position: [1.45, 0.6], rotationY: -Math.PI / 2 },
      { name: 'By the window', position: [4.7, -3.0], rotationY: -0.5 },
      { name: 'By the door', position: [5.2, 3.2], rotationY: -2.3 },
    ];

    this._m = this._createMaterials();
    this._build();
    if (scene) this.mount(scene);
  }

  _createMaterials() {
    const sponsorTex = makeCanvasTexture(1024, 256, (ctx, w, h) => {
      ctx.fillStyle = '#0d1c33';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#d8b26a';
      ctx.fillRect(0, h - 14, w, 14);
      ctx.fillStyle = '#f4f1e8';
      ctx.font = 'bold 96px Arial, sans-serif';
      ctx.fillText('NEXUS SPORTS', 60, 128);
      ctx.fillStyle = '#d8b26a';
      ctx.font = 'bold 34px Arial, sans-serif';
      ctx.fillText('RAKAN BULUH FC · DIVISYEN 4', 62, 190);
    }, 0x0d1c33);

    const windowTex = makeCanvasTexture(1024, 512, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#0b1424');
      g.addColorStop(1, '#12253b');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // Dark stand silhouette + floodlights
      ctx.fillStyle = '#0a1019';
      ctx.fillRect(0, h * 0.58, w, h * 0.42);
      for (const fx of [150, 380, 640, 880]) {
        ctx.fillStyle = '#25303d';
        ctx.fillRect(fx - 5, h * 0.18, 10, h * 0.42);
        ctx.fillStyle = '#fff4d6';
        ctx.fillRect(fx - 46, h * 0.13, 92, 34);
      }
      ctx.fillStyle = '#1c5a2c';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.72);
      ctx.lineTo(w, h * 0.66);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.fill();
      ctx.strokeStyle = 'rgba(240,240,230,0.55)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.86, 260, 56, 0, 0, Math.PI * 2);
      ctx.stroke();
    }, 0x0b1424);

    const artTex = makeCanvasTexture(512, 384, (ctx, w, h) => {
      ctx.fillStyle = '#132a45';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#d8b26a';
      ctx.fillRect(22, 22, w - 44, h - 44);
      ctx.fillStyle = '#132a45';
      ctx.fillRect(38, 38, w - 76, h - 76);
      ctx.fillStyle = '#f4f1e8';
      ctx.font = 'bold 58px Georgia, serif';
      ctx.fillText('BULUH FC', 92, 150);
      ctx.fillStyle = '#d8b26a';
      ctx.font = 'bold 30px Georgia, serif';
      ctx.fillText('DIVISYEN 5', 128, 210);
      ctx.fillText('JUARA 2026', 122, 262);
    }, 0x132a45);

    return {
      floor: mat(0x262a33, 0.95),
      floorTrim: mat(0x5a4630, 0.8),
      wall: mat(0x3a3027, 0.86),
      wallLower: mat(0x2a221b, 0.88),
      ceiling: mat(0xe8e4d8, 0.94),
      tableTop: mat(0x4b2f1d, 0.55),
      tableLeg: mat(0x2c1c11, 0.7),
      leather: mat(0x1c1e24, 0.6),
      leatherTrim: mat(0x3d2a1c, 0.7),
      chrome: mat(0xb9bec4, 0.3, 0.75),
      paper: mat(0xf4f0e4, 0.94),
      folder: mat(0x1f3a5f, 0.8),
      glass: mat(0x9ec4dd, 0.2, 0.2, { transparent: true, opacity: 0.35, depthWrite: false }),
      alu: mat(0x8f969d, 0.45, 0.6),
      plant: mat(0x38613e, 0.86),
      pot: mat(0x1f2329, 0.75),
      gold: mat(0xd8b26a, 0.45, 0.35),
      sponsor: new THREE.MeshStandardMaterial({ map: sponsorTex, roughness: 0.75 }),
      windowView: new THREE.MeshBasicMaterial({ map: windowTex }),
      art: new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.8 }),
      tube: new THREE.MeshBasicMaterial({ color: 0xfff3dc }),
    };
  }

  _chair(parent, x, z, rotY) {
    const m = this._m;
    const c = new THREE.Group();
    c.position.set(x, 0, z);
    c.rotation.y = rotY;
    box(c, [0.62, 0.10, 0.60], m.leather, 0, 0.48, 0, true);
    box(c, [0.60, 0.78, 0.09], m.leather, 0, 0.92, -0.28, true);
    box(c, [0.02, 0.74, 0.10], m.leatherTrim, -0.31, 0.92, -0.28);
    box(c, [0.02, 0.74, 0.10], m.leatherTrim, 0.31, 0.92, -0.28);
    for (const sx of [-0.31, 0.31]) {
      box(c, [0.05, 0.03, 0.42], m.leatherTrim, sx, 0.66, 0.0);
      cyl(c, 0.016, 0.016, 0.2, m.chrome, sx, 0.56, 0.1, 6);
    }
    cyl(c, 0.035, 0.035, 0.38, m.chrome, 0, 0.24, 0, 8);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      box(c, [0.045, 0.035, 0.32], m.chrome, Math.sin(a) * 0.16, 0.05, Math.cos(a) * 0.16, false, [0, a, 0]);
    }
    parent.add(c);
  }

  _build() {
    const m = this._m, g = this.group;

    // Floor & shell (single-sided inward walls).
    box(g, [14, 0.12, 9], m.floor, 0, -0.06, 0);
    box(g, [10.4, 0.02, 5.6], m.floorTrim, 0, 0.012, -0.6);
    panel(g, 14, 3.6, m.wall, 0, 1.8, -4.5);
    panel(g, 14, 3.6, m.wall, 0, 1.8, 4.5, 0, Math.PI);
    panel(g, 9, 3.6, m.wall, -7, 1.8, 0, 0, Math.PI / 2);
    panel(g, 9, 3.6, m.wall, 7, 1.8, 0, 0, -Math.PI / 2);
    panel(g, 14, 9, m.ceiling, 0, 3.62, 0, Math.PI / 2, 0);
    box(g, [14, 1.05, 0.03], m.wallLower, 0, 0.525, -4.46);
    box(g, [0.03, 1.05, 9], m.wallLower, -6.96, 0.525, 0);
    box(g, [0.03, 1.05, 9], m.wallLower, 6.96, 0.525, 0);

    // Back window onto the floodlit pitch.
    box(g, [6.6, 2.2, 0.04], m.windowView, -2.6, 2.05, -4.47);
    box(g, [6.9, 0.10, 0.16], m.alu, -2.6, 3.2, -4.42);
    box(g, [6.9, 0.10, 0.16], m.alu, -2.6, 0.9, -4.42);
    for (const wx of [-5.95, -4.3, -2.6, -0.9, 0.75]) {
      box(g, [0.07, 2.3, 0.12], m.alu, wx, 2.05, -4.42);
    }

    // NEXUS SPORTS sponsor wall (right side x=-7) and framed honours (left x=+7).
    box(g, [0.06, 1.55, 5.6], m.sponsor, -6.93, 2.25, -0.4);
    box(g, [0.05, 1.15, 1.5], m.art, 6.93, 2.25, -2.2);
    box(g, [0.05, 1.15, 1.5], m.art, 6.93, 2.25, -0.2);
    box(g, [0.05, 1.15, 1.5], m.art, 6.93, 2.25, 1.8);

    // Conference table (long along z), pedestal legs and table props.
    box(g, [1.7, 0.075, 4.8], m.tableTop, 0, 0.78, -0.9, true);
    box(g, [1.5, 0.05, 4.5], m.tableLeg, 0, 0.72, -0.9);
    for (const pz of [-2.6, 0.8]) {
      box(g, [0.52, 0.68, 0.28], m.tableLeg, 0, 0.36, pz, true);
      box(g, [0.9, 0.06, 0.5], m.tableLeg, 0, 0.03, pz);
    }
    // Props: folders, water bottles, a small brass nameplate, carafe.
    box(g, [0.32, 0.025, 0.24], m.folder, -0.42, 0.83, -2.6, false, [0, 0.12, 0]);
    box(g, [0.30, 0.025, 0.22], m.paper, 0.45, 0.83, -1.8, false, [0, -0.1, 0]);
    box(g, [0.30, 0.025, 0.22], m.paper, 0.35, 0.83, -0.3, false, [0, 0.08, 0]);
    box(g, [0.44, 0.07, 0.12], m.gold, 0, 0.84, -3.25);
    for (const [bx, bz] of [[-0.5, -0.9], [0.55, 0.1], [-0.46, 0.35], [0.5, -2.9]]) {
      cyl(g, 0.035, 0.04, 0.20, m.glass, bx, 0.92, bz, 10, true);
      cyl(g, 0.022, 0.022, 0.03, m.alu, bx, 1.035, bz, 10);
    }
    cyl(g, 0.05, 0.07, 0.24, m.glass, 0.62, 0.94, -1.2, 12, true);

    // Chairs: one at the head, four per side.
    this._chair(g, 0, -3.55, 0);
    for (const cz of [-2.3, -1.2, -0.1, 1.0]) {
      this._chair(g, -1.45, cz, Math.PI / 2);
      this._chair(g, 1.45, cz, -Math.PI / 2);
    }

    // Sideboard with coffee service + two planters.
    box(g, [0.55, 0.85, 2.6], m.tableLeg, 5.6, 0.425, -3.2, true);
    box(g, [0.6, 0.04, 2.7], m.tableTop, 5.6, 0.87, -3.2);
    cyl(g, 0.09, 0.10, 0.26, m.chrome, 5.6, 1.02, -3.7, 12, true);
    for (let i = 0; i < 4; i++) cyl(g, 0.04, 0.04, 0.09, m.paper, 5.55, 0.935, -2.9 + i * 0.18, 10);
    for (const [px, pz] of [[-6.3, -3.9], [6.3, -3.9]]) {
      cyl(g, 0.24, 0.20, 0.42, m.pot, px, 0.21, pz, 14, true);
      for (let i = 0; i < 7; i++) {
        const a = i * 1.9;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), m.plant);
        leaf.position.set(px + Math.cos(a) * 0.2, 0.62 + (i % 3) * 0.2, pz + Math.sin(a) * 0.2);
        leaf.scale.set(0.45, 1.35, 0.45);
        leaf.rotation.z = Math.sin(i) * 0.5;
        leaf.castShadow = true;
        g.add(leaf);
      }
    }

    // Ceiling light troughs + practicals.
    for (const lz of [-2.6, 0.6, 3.2]) {
      box(g, [3.8, 0.05, 0.26], m.tube, 0, 3.56, lz);
      const light = new THREE.PointLight(0xffe7c4, 5.2, 9.5, 2);
      light.position.set(0, 3.4, lz);
      g.add(light);
    }
    for (const [lx, lz] of [[-3.6, -1.8], [3.6, -1.8]]) {
      box(g, [0.22, 0.03, 2.0], m.tube, lx, 3.56, lz);
      const light = new THREE.PointLight(0xffe7c4, 3.2, 8, 2);
      light.position.set(lx, 3.4, lz);
      g.add(light);
    }

    g.add(new THREE.AmbientLight(0xf3ead9, 0.36));
    g.add(new THREE.HemisphereLight(0xdfe8f2, 0x3a322a, 0.62));
    const key = new THREE.DirectionalLight(0xfff0d8, 1.55);
    key.position.set(4, 8, 7);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -10;
    key.shadow.camera.right = 10;
    key.shadow.camera.top = 10;
    key.shadow.camera.bottom = -10;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 32;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.025;
    g.add(key);
    const windowSpill = new THREE.PointLight(0x9fc4ff, 9, 10, 2);
    windowSpill.position.set(-2.6, 2.2, -3.9);
    g.add(windowSpill);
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
