import * as THREE from 'three';

// Buluh FC training ground (open air, morning). A mown practice pitch with
// white line boxes, orange cones, two portable goals, a bib rack, a water
// cooler and a tree-lined fence behind. Used for academy call-ups and the
// Mazlan / Rizal agent beat.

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

function makeCanvasTexture(w, h, drawFn, fallbackHex = 0x3f7a35) {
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

function goalNet(parent, x, dir, material, width = 5.2, height = 1.9) {
  const pts = [];
  const halfW = width / 2;
  const topD = 0.7, botD = 1.5;
  const cols = 14, rows = 6;
  for (let i = 0; i <= cols; i++) {
    const z = -halfW + (i / cols) * width;
    pts.push(x, height, z, x + dir * topD, height, z);
    for (let j = 0; j <= rows; j++) {
      const t = j / rows;
      pts.push(x + dir * (botD + (topD - botD) * t), t * height, z,
        x + dir * (botD + (topD - botD) * (t + 1 / rows)), Math.min(1, t + 1 / rows) * height, z);
    }
  }
  for (let j = 0; j <= rows; j++) {
    const t = j / rows;
    const y = t * height;
    const xa = x + dir * (botD + (topD - botD) * t);
    pts.push(x, y, -halfW, x, y, halfW);
    pts.push(xa, y, -halfW, xa, y, halfW);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const net = new THREE.LineSegments(geo, material);
  parent.add(net);
}

function cone(parent, material, x, z, s = 1) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(s);
  box(g, [0.30, 0.035, 0.30], material, 0, 0.018, 0, true);
  cyl(g, 0.03, 0.12, 0.36, material, 0, 0.21, 0, 10, true);
  parent.add(g);
}

export class TrainingGroundApp {
  constructor(scene = null, opts = {}) {
    this.group = new THREE.Group();
    this.group.name = 'TrainingGround';
    this._opts = opts;
    this.ambience = { background: 0x9dc3e2, fog: [0xbcd5e4, 55, 160] };

    this.shots = [
      { name: 'Wide — from the touchline', position: [0, 2.7, 13.4], target: [0, 1.05, 0], fov: 46 },
      { name: 'Low — pitch level', position: [4.8, 0.95, 6.8], target: [0.6, 1.0, 0.5], fov: 44 },
      { name: 'Two-shot — near the cones', position: [-3.5, 1.6, 4.8], target: [0.7, 1.15, 0.7], fov: 40 },
      { name: 'Behind the goal', position: [1.5, 1.85, -10.8], target: [0, 1.1, 1.0], fov: 44 },
      { name: 'Medium — centre', position: [0.9, 1.6, 3.6], target: [0, 1.3, 0.1], fov: 38 },
      { name: 'High — training drill', position: [8.4, 5.8, 9.6], target: [0, 0.8, 0], fov: 46 },
    ];

    this.marks = [
      { name: 'Centre', position: [0, 0], rotationY: 0 },
      { name: 'Cones', position: [2.5, 1.6], rotationY: -0.4 },
      { name: 'Coach spot', position: [-2.1, 2.6], rotationY: 0.4 },
      { name: 'Sideline', position: [-5.6, 3.8], rotationY: 1.1 },
      { name: 'Goal', position: [0, -7.8], rotationY: 0 },
      { name: 'Right corner', position: [6.0, -3.2], rotationY: -0.7 },
    ];

    this._m = this._createMaterials();
    this._build();
    if (scene) this.mount(scene);
  }

  _createMaterials() {
    const turfTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
      const bands = 8;
      for (let i = 0; i < bands; i++) {
        ctx.fillStyle = i % 2 ? '#3f7d36' : '#4b8d3e';
        ctx.fillRect(0, (i / bands) * h, w, h / bands);
      }
      ctx.fillStyle = 'rgba(30,60,25,0.16)';
      for (let i = 0; i < 500; i++) {
        ctx.fillRect((i * 97) % w, (i * 53) % h, 3, 2);
      }
    }, 0x3f7d36);
    turfTex.wrapS = turfTex.wrapT = THREE.RepeatWrapping;
    turfTex.repeat.set(3, 2);

    return {
      turf: new THREE.MeshStandardMaterial({ map: turfTex, roughness: 0.95 }),
      grassEdge: mat(0x3b6b31, 0.95),
      line: mat(0xf0efe6, 0.9),
      cone: mat(0xf07a1e, 0.7),
      post: mat(0xf2f1ec, 0.5, 0.2),
      net: new THREE.LineBasicMaterial({ color: 0xf0efe8, transparent: true, opacity: 0.55 }),
      steel: mat(0x8a9199, 0.5, 0.5),
      bib: mat(0xf2c230, 0.9),
      bibAlt: mat(0xf07a1e, 0.9),
      crate: mat(0x2452a0, 0.8),
      bottle: new THREE.MeshStandardMaterial({ color: 0xcfe8f5, roughness: 0.3, transparent: true, opacity: 0.75 }),
      ball: mat(0xf5f2e8, 0.6),
      trunk: mat(0x5a4128, 0.95),
      leaf: mat(0x2f6b35, 0.9),
      fence: mat(0x80858b, 0.6, 0.4),
      block: mat(0xd9d2c0, 0.92),
      roof: mat(0x7a2a24, 0.85),
    };
  }

  _build() {
    const m = this._m, g = this.group;

    // Ground plane + training pitch surface.
    box(g, [110, 0.2, 90], m.grassEdge, 0, -0.11, 0);
    box(g, [54, 0.02, 34], m.turf, 0, 0.012, 0);

    // White training-area lines.
    for (const [w, d, x, z] of [
      [40, 0.12, 0, -17], [40, 0.12, 0, 17], [0.12, 34, -20, 0], [0.12, 34, 20, 0],
      [0.12, 34, 0, 0],
    ]) box(g, [w, 0.012, d], m.line, x, 0.026, z);
    // Penalty box outlines at both ends of the training area.
    for (const sx of [-1, 1]) {
      box(g, [0.12, 0.012, 18], m.line, sx * 14, 0.026, 0);
      box(g, [6, 0.012, 0.12], m.line, sx * 17, 0.026, -9);
      box(g, [6, 0.012, 0.12], m.line, sx * 17, 0.026, 9);
    }
    // Centre circle.
    const ring = new THREE.Mesh(new THREE.RingGeometry(3.6, 3.75, 48), m.line);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, 0.027, 0);
    g.add(ring);

    // Portable goals at z = -8 and z = +12 with nets.
    for (const [gz, dir] of [[-8, -1], [12, 1]]) {
      for (const zx of [-2.6, 2.6]) cyl(g, 0.05, 0.05, 1.95, m.post, zx, 0.975, gz, 10, true);
      box(g, [5.3, 0.09, 0.09], m.post, 0, 1.95, gz, true);
      goalNet(g, gz, dir, m.net);
    }

    // Orange cones: slalom row + grid.
    for (let i = 0; i < 6; i++) cone(g, m.cone, 2.6 + (i % 2 ? 0.35 : -0.35), -2.8 + i * 1.15, 1);
    for (let i = 0; i < 4; i++) cone(g, m.cone, -3.4 + (i % 2) * 1.2, 3.4 + Math.floor(i / 2) * 1.2, 0.9);
    for (let i = 0; i < 5; i++) cone(g, m.cone, -7.4, -2 + i * 1.3, 0.85);

    // Balls.
    for (const [bx, bz] of [[-0.6, -3.4], [1.2, 2.2], [-2.4, -1.4], [4.2, -4.6], [0.5, -6.2]]) {
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), m.ball);
      ball.position.set(bx, 0.11, bz);
      ball.castShadow = true;
      g.add(ball);
    }

    // Bib rack with hanging bibs (right side), water cooler + crate (left side).
    const rack = new THREE.Group();
    rack.position.set(-5.8, 0, 1.6);
    rack.rotation.y = 0.5;
    box(rack, [1.4, 0.05, 0.05], m.steel, 0, 1.55, 0, true);
    for (const rx of [-0.65, 0.65]) {
      cyl(rack, 0.03, 0.03, 1.6, m.steel, rx, 0.8, 0, 8, true);
      box(rack, [0.06, 0.04, 0.5], m.steel, rx, 0.03, 0);
    }
    for (let i = 0; i < 5; i++) {
      box(rack, [0.22, 0.42, 0.05], i % 2 ? m.bibAlt : m.bib, -0.48 + i * 0.24, 1.28, 0.02, true);
    }
    g.add(rack);

    const cooler = new THREE.Group();
    cooler.position.set(4.6, 0, 3.4);
    box(cooler, [0.52, 0.34, 0.36], m.crate, 0, 0.17, 0, true);
    for (let i = 0; i < 5; i++) {
      cyl(cooler, 0.035, 0.04, 0.22, m.bottle, -0.18 + i * 0.09, 0.44, 0.02, 8, true);
    }
    cyl(cooler, 0.15, 0.13, 0.46, m.crate, 0.62, 0.23, 0, 12, true);
    g.add(cooler);

    // Perimeter fence posts + rail, distant clubhouse block, trees.
    for (let i = -14; i <= 14; i++) {
      cyl(g, 0.035, 0.035, 1.5, m.fence, i * 3.2, 0.75, -20.5, 6);
    }
    box(g, [90, 0.05, 0.05], m.fence, 0, 1.35, -20.5);
    box(g, [90, 0.05, 0.05], m.fence, 0, 0.7, -20.5);
    box(g, [7.5, 3.0, 4.0], m.block, -16, 1.5, -27, true);
    box(g, [8.4, 0.3, 4.8], m.roof, -16, 3.15, -27);
    for (const tx of [-26, -12, 9, 18, 24]) {
      cyl(g, 0.22, 0.30, 2.2, m.trunk, tx, 1.1, -26 - (tx % 3), 8, true);
      for (let k = 0; k < 3; k++) {
        const crown = new THREE.Mesh(new THREE.SphereGeometry(1.35 - k * 0.15, 10, 8), m.leaf);
        crown.position.set(tx + (k - 1) * 0.5, 3.0 + k * 0.7, -26 - (tx % 3));
        crown.castShadow = true;
        g.add(crown);
      }
    }

    // Morning light: warm sun + blue sky fill.
    g.add(new THREE.HemisphereLight(0xd9ecff, 0x4b6b3a, 1.05));
    g.add(new THREE.AmbientLight(0xffffff, 0.28));
    const sun = new THREE.DirectionalLight(0xfff1d6, 2.5);
    sun.position.set(-14, 18, 10);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -22;
    sun.shadow.camera.right = 22;
    sun.shadow.camera.top = 22;
    sun.shadow.camera.bottom = -22;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 60;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.03;
    g.add(sun);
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
