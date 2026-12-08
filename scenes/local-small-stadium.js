import * as THREE from 'three';

// Buluh FC's modest home ground. Built at 1 unit = 1 metre so the ~1.7 m rigs
// read at human scale: a 68 x 44 m pitch, 7.32 x 2.44 m goals, a covered main
// stand, open terraces at the other three sides, floodlights and a clubhouse.
// Self-contained lighting and camera shots; crowd and seats are instanced.

const PITCH_L = 68, PITCH_W = 44;
const HALF_L = PITCH_L / 2, HALF_W = PITCH_W / 2;
const GOAL_W = 7.32, GOAL_H = 2.44;
const STAND_FRONT = 27, ROW_RISE = 0.42, ROW_DEPTH = 0.92;

const mat = (hex, roughness = 0.85, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color: hex, roughness, metalness });

function box(parent, size, material, x = 0, y = 0, z = 0, cast = false) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function cyl(parent, rt, rb, h, material, x = 0, y = 0, z = 0, seg = 10, cast = false) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

// Clean square net grid (horizontal + vertical lines only).
function netPlane(parent, w, h, material, x, y, z, rx = 0, ry = 0, cols = 12, rows = 6) {
  const pts = [];
  for (let i = 0; i <= cols; i++) {
    const px = -w / 2 + (i / cols) * w;
    pts.push(px, -h / 2, 0, px, h / 2, 0);
  }
  for (let j = 0; j <= rows; j++) {
    const py = -h / 2 + (j / rows) * h;
    pts.push(-w / 2, py, 0, w / 2, py, 0);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const m = new THREE.LineSegments(geo, material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, 0);
  parent.add(m);
  return m;
}

function instanced(parent, geometry, material, items, cast = false) {
  const mesh = new THREE.InstancedMesh(geometry, material, items.length);
  const dummy = new THREE.Object3D();
  items.forEach((item, i) => {
    dummy.position.set(...item.position);
    dummy.rotation.set(...(item.rotation || [0, 0, 0]));
    dummy.scale.set(...(item.scale || [1, 1, 1]));
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    if (item.color) mesh.setColorAt(i, new THREE.Color(item.color));
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

const hash = (i) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

export class LocalSmallStadiumApp {
  constructor(scene = null) {
    this.group = new THREE.Group();
    this.group.name = 'LocalSmallStadium';
    this.ambience = { background: 0x17212f, fog: [0x17212f, 85, 230] };
    this.shots = [
      { name: 'Touchline — eye level', position: [0, 1.75, 6.4], target: [0, 1.05, 0], fov: 40 },
      { name: 'Sideline — two-shot', position: [9.2, 1.9, 7.6], target: [2.4, 1.1, 2.4], fov: 48 },
      { name: 'Wide — floodlit pitch', position: [0, 24, -36], target: [0, 0, 8], fov: 52 },
      { name: 'Technical area — coach', position: [12.5, 1.85, 21.5], target: [6.5, 1.1, 25.2], fov: 42 },
      { name: 'Goal end — low', position: [41, 3.2, 0], target: [32, 1.2, 0], fov: 40 },
      { name: 'Main stand — high', position: [12, 6.6, 30], target: [0, 0.9, -12], fov: 44 },
      { name: 'Dugout — bench', position: [13.2, 1.7, 24.4], target: [8, 1.0, 25.4], fov: 42 },
    ];
    this.marks = [
      { name: 'Centre circle', position: [0, 0], rotationY: 0 },
      { name: 'Technical area', position: [6, 25], rotationY: Math.PI },
      { name: 'Right wing', position: [20, -6], rotationY: -Math.PI / 2 },
      { name: 'Left wing', position: [-20, 6], rotationY: Math.PI / 2 },
      { name: 'Goalmouth', position: [-31, 0], rotationY: Math.PI / 2 },
      { name: 'Tunnel mouth', position: [0, 24.8], rotationY: Math.PI },
    ];

    this._m = {
      grassA: mat(0x32743c), grassB: mat(0x2b6634), line: mat(0xf1f1e6, 0.75),
      ground: mat(0x55554c), concrete: mat(0x777b80, 0.95), concreteDark: mat(0x5b6066, 0.95),
      seat: mat(0xffffff, 0.85), crowd: mat(0xffffff, 0.9), skin: mat(0xffffff, 0.95),
      roof: mat(0x2c333e, 0.7, 0.15), steel: mat(0x9aa1a8, 0.45, 0.55),
      boardRed: mat(0x9c1d29), boardWhite: mat(0xe8e4dc), boardNavy: mat(0x26324a),
      goal: mat(0xf4f4ee, 0.4), club: mat(0xbcb4a4), clubDark: mat(0x5f5a4f),
      window: new THREE.MeshBasicMaterial({ color: 0xffd9a0 }),
      lamp: new THREE.MeshBasicMaterial({ color: 0xfff1c9 }),
      flag: mat(0xd91f2e), glass: mat(0x22344a, 0.25, 0.1),
      tunnel: mat(0x1b1e24, 0.95), red: mat(0xa3202b),
      ball: mat(0xf4f4ee, 0.6), ballDark: mat(0x1c2230, 0.7),
    };
    this._netMat = new THREE.LineBasicMaterial({
      color: 0xe8e8e8, transparent: true, opacity: 0.26,
    });
    this._build();
    if (scene) this.mount(scene);
  }

  _build() {
    const m = this._m, g = this.group;
    const seats = [], bodies = [], heads = [];
    const crowdColors = [0xd91f2e, 0x26324a, 0xd9a441, 0xe8e4dc, 0x3f6b4a, 0x6b4a2d, 0x1b2230];
    const skinColors = [0xf1e5d4, 0xdfc0a0, 0xc79a72, 0x9c6b48, 0x7a4e33];

    // ---------------------------------------------------------------- ground
    box(g, [420, 0.10, 420], m.ground, 0, -0.40, 0);
    box(g, [96, 0.30, 78], m.ground, 0, -0.22, 0);
    for (let i = 0; i < 12; i++) {
      box(g, [PITCH_L / 12, 0.05, PITCH_W], i % 2 ? m.grassB : m.grassA,
        -HALF_L + (i + 0.5) * (PITCH_L / 12), -0.025, 0);
    }

    const lineY = 0.006;
    const line = (size, x, z) => box(g, size, m.line, x, lineY, z);
    for (const z of [-HALF_W, HALF_W]) line([PITCH_L, 0.012, 0.12], 0, z);
    for (const x of [-HALF_L, 0, HALF_L]) line([0.12, 0.012, PITCH_W], x, 0);

    const circle = new THREE.Mesh(new THREE.TorusGeometry(9.15, 0.055, 6, 72), m.line);
    circle.rotation.x = Math.PI / 2;
    circle.position.set(0, lineY, 0);
    g.add(circle);
    cyl(g, 0.11, 0.11, 0.014, m.line, 0, lineY, 0, 12);

    // Penalty areas, six-yard boxes, spots and the D.
    for (const side of [-1, 1]) {
      // Penalty area: 16.5 m deep, 40.32 m wide, front edge parallel to the goal line.
      line([0.12, 0.012, 40.32], side * (HALF_L - 16.5), 0);
      for (const z of [-20.16, 20.16]) line([16.5, 0.012, 0.12], side * (HALF_L - 8.25), z);
      // Six-yard box: 5.5 m deep, 18.32 m wide.
      line([0.12, 0.012, 18.32], side * (HALF_L - 5.5), 0);
      for (const z of [-9.16, 9.16]) line([5.5, 0.012, 0.12], side * (HALF_L - 2.75), z);
      cyl(g, 0.10, 0.10, 0.014, m.line, side * (HALF_L - 11), lineY, 0, 12);
      const arc = new THREE.Mesh(
        new THREE.RingGeometry(9.10, 9.20, 40, 1,
          side < 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI), m.line,
      );
      arc.rotation.x = -Math.PI / 2;
      arc.position.set(side * (HALF_L - 11), lineY, 0);
      g.add(arc);
    }

    // Corner arcs.
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const arc = new THREE.Mesh(
          new THREE.RingGeometry(0.95, 1.02, 12, 1,
            sx > 0 ? (sz > 0 ? Math.PI : Math.PI / 2) : (sz > 0 ? -Math.PI / 2 : 0), Math.PI / 2), m.line,
        );
        arc.rotation.x = -Math.PI / 2;
        arc.position.set(sx * HALF_L, lineY, sz * HALF_W);
        g.add(arc);
      }
    }

    // --------------------------------------------------------------- goals
    for (const side of [-1, 1]) {
      const x = side * HALF_L;
      const back = x + side * 2.0;
      for (const z of [-GOAL_W / 2, GOAL_W / 2]) {
        cyl(g, 0.06, 0.06, GOAL_H, m.goal, x, GOAL_H / 2, z, 10, true);
        cyl(g, 0.045, 0.045, GOAL_H, m.goal, back, GOAL_H / 2, z, 8, true);
      }
      box(g, [0.12, 0.12, GOAL_W + 0.12], m.goal, x, GOAL_H, 0, true);
      box(g, [0.08, 0.08, GOAL_W], m.goal, back, GOAL_H, 0);
      netPlane(g, GOAL_W, GOAL_H, this._netMat, back, GOAL_H / 2, 0, 0, Math.PI / 2, 24, 8);
      netPlane(g, 2.0, GOAL_H, this._netMat, x + side, GOAL_H / 2, -GOAL_W / 2, 0, 0, 8, 8);
      netPlane(g, 2.0, GOAL_H, this._netMat, x + side, GOAL_H / 2, GOAL_W / 2, 0, 0, 8, 8);
      netPlane(g, 2.0, GOAL_W, this._netMat, x + side, GOAL_H, 0, -Math.PI / 2, 0, 8, 24);
    }

    // -------------------------------------------------------- corner flags
    for (const x of [-HALF_L, HALF_L]) {
      for (const z of [-HALF_W, HALF_W]) {
        cyl(g, 0.025, 0.025, 1.55, m.line, x, 0.775, z, 6);
        box(g, [0.02, 0.34, 0.50], m.flag, x, 1.38, z + Math.sign(z) * 0.25);
      }
    }

    // ----------------------------------------------------------- terraces
    // South main stand: ten rows, covered.
    for (let row = 0; row < 10; row++) {
      const top = ROW_RISE * (row + 1);
      const z = STAND_FRONT + row * ROW_DEPTH;
      box(g, [64, ROW_RISE, ROW_DEPTH], m.concrete, 0, top - ROW_RISE / 2, z, true);
      for (let i = 0; i < 82; i++) {
        if (i % 14 === 0) continue;
        const x = -30.4 + i * 0.75;
        seats.push({ position: [x, top + 0.04, z + 0.13], color: i % 2 ? 0x26324a : 0x2e3b55 });
        if (hash(i + row * 97) > 0.26) {
          const c = crowdColors[Math.floor(hash(i * 3 + row * 31) * crowdColors.length)];
          const s = skinColors[Math.floor(hash(i * 7 + row * 13) * skinColors.length)];
          bodies.push({ position: [x, top + 0.34, z + 0.08], color: c });
          heads.push({ position: [x, top + 0.74, z + 0.08], color: s });
        }
      }
    }
    box(g, [64, 1.15, 0.35], m.concreteDark, 0, 0.575, STAND_FRONT - 0.55, true);
    box(g, [64, 8.2, 0.4], m.concreteDark, 0, 4.1, STAND_FRONT + 10 * ROW_DEPTH + 0.2, true);
    box(g, [66, 0.30, 13.4], m.roof, 0, 8.5, STAND_FRONT + 5.2, true);
    box(g, [66, 0.55, 0.25], m.roof, 0, 8.25, STAND_FRONT - 1.1, true);
    for (const x of [-30, -18, -6, 6, 18, 30]) {
      cyl(g, 0.14, 0.18, 8.3, m.steel, x, 4.15, STAND_FRONT + 0.4, 8, true);
    }
    for (const z of [STAND_FRONT + 0.4, STAND_FRONT + 8.8]) {
      box(g, [64, 0.18, 0.18], m.steel, 0, 8.15, z, true);
    }
    // Warm practicals under the main-stand roof.
    for (const x of [-16, 16]) {
      box(g, [1.6, 0.06, 0.16], m.lamp, x, 8.22, STAND_FRONT + 1.0);
      const light = new THREE.PointLight(0xffd9a0, 90, 26, 2);
      light.position.set(x, 7.9, STAND_FRONT + 1.0);
      g.add(light);
    }

    // North terrace: eight open rows.
    for (let row = 0; row < 8; row++) {
      const top = ROW_RISE * (row + 1);
      const z = -STAND_FRONT - row * ROW_DEPTH;
      box(g, [60, ROW_RISE, ROW_DEPTH], m.concrete, 0, top - ROW_RISE / 2, z, true);
      for (let i = 0; i < 78; i++) {
        if (i % 14 === 0) continue;
        const x = -28.9 + i * 0.75;
        seats.push({ position: [x, top + 0.04, z + 0.13], color: i % 2 ? 0x26324a : 0x2e3b55 });
        if (hash(i + row * 57) > 0.3) {
          const c = crowdColors[Math.floor(hash(i * 5 + row * 19) * crowdColors.length)];
          const s = skinColors[Math.floor(hash(i * 11 + row * 23) * skinColors.length)];
          bodies.push({ position: [x, top + 0.34, z + 0.08], color: c });
          heads.push({ position: [x, top + 0.74, z + 0.08], color: s });
        }
      }
    }
    box(g, [60, 1.15, 0.35], m.concreteDark, 0, 0.575, -STAND_FRONT + 0.55, true);
    box(g, [60, 6.8, 0.4], m.concreteDark, 0, 3.4, -STAND_FRONT - 8 * ROW_DEPTH - 0.2, true);
    box(g, [62, 0.25, 9.2], m.roof, 0, 7.1, -STAND_FRONT - 3.4, true);
    for (const x of [-27, -9, 9, 27]) {
      cyl(g, 0.12, 0.16, 6.9, m.steel, x, 3.45, -STAND_FRONT - 0.4, 8, true);
    }
    for (const x of [-24, 0, 24]) {
      box(g, [1.4, 0.05, 0.14], m.lamp, x, 6.94, -STAND_FRONT - 1.0);
      const light = new THREE.PointLight(0xffd9a0, 45, 16, 2);
      light.position.set(x, 6.7, -STAND_FRONT - 1.0);
      g.add(light);
    }

    // End terraces behind both goals: six rows each.
    for (const side of [-1, 1]) {
      for (let row = 0; row < 6; row++) {
        const top = ROW_RISE * (row + 1);
        const x = side * (38 + row * ROW_DEPTH);
        box(g, [ROW_DEPTH, ROW_RISE, 40], m.concrete, x, top - ROW_RISE / 2, 0, true);
        for (let i = 0; i < 52; i++) {
          if (i % 13 === 0) continue;
          const z = -19.1 + i * 0.75;
          seats.push({ position: [x + side * 0.13, top + 0.04, z], color: i % 2 ? 0x26324a : 0x2e3b55 });
          if (hash(i + row * 41 + side * 17) > 0.34) {
            const c = crowdColors[Math.floor(hash(i * 13 + row * 29 + side) * crowdColors.length)];
            const s = skinColors[Math.floor(hash(i * 17 + row * 37 + side) * skinColors.length)];
            bodies.push({ position: [x + side * 0.08, top + 0.34, z], color: c });
            heads.push({ position: [x + side * 0.08, top + 0.74, z], color: s });
          }
        }
      }
      box(g, [0.4, 3.2, 40], m.concreteDark, side * (38 + 6 * ROW_DEPTH + 0.2), 1.6, 0, true);
    }

    instanced(g, new THREE.BoxGeometry(0.42, 0.09, 0.42), m.seat, seats);
    instanced(g, new THREE.BoxGeometry(0.34, 0.52, 0.30), m.crowd, bodies);
    instanced(g, new THREE.SphereGeometry(0.135, 8, 6), m.skin, heads);

    // -------------------------------------------------------- ad boards
    for (const side of [-1, 1]) {
      for (let i = 0; i < 21; i++) {
        const board = i % 3 === 0 ? m.boardRed : i % 3 === 1 ? m.boardWhite : m.boardNavy;
        box(g, [2.85, 0.95, 0.10], board, -30 + i * 3.0, 0.48, side * 23.5);
      }
      box(g, [63, 0.06, 0.12], m.steel, 0, 0.97, side * 23.5);
    }
    for (const side of [-1, 1]) {
      for (let i = 0; i < 12; i++) {
        const board = i % 3 === 0 ? m.boardNavy : i % 3 === 1 ? m.boardRed : m.boardWhite;
        box(g, [0.10, 0.95, 2.85], board, side * 36.5, 0.48, -18 + i * 3.0);
      }
    }

    // ------------------------------------------------------------ dugout
    const dx = 8, dz = 25.2;
    box(g, [5.4, 0.16, 1.9], m.roof, dx, 2.72, dz, true);
    for (const x of [dx - 2.3, dx + 2.3]) {
      for (const z of [dz - 0.75, dz + 0.75]) cyl(g, 0.045, 0.045, 2.65, m.steel, x, 1.32, z, 6);
    }
    box(g, [4.6, 0.10, 0.50], m.seat, dx, 0.56, dz, true);
    for (const x of [dx - 2.1, dx - 1.05, dx, dx + 1.05, dx + 2.1]) {
      box(g, [0.08, 0.46, 0.44], m.steel, x, 0.28, dz);
    }
    box(g, [0.55, 0.55, 0.45], m.boardNavy, dx + 2.0, 0.95, dz + 0.6);
    box(g, [0.50, 0.06, 0.40], m.lamp, dx + 2.0, 1.22, dz + 0.6);

    // --------------------------------------------------------- floodlights
    for (const x of [-42, 42]) {
      for (const z of [-33, 33]) {
        cyl(g, 0.22, 0.30, 24, m.steel, x, 12, z, 10, true);
        box(g, [2.4, 1.55, 0.22], m.roof, x, 24.1, z, true);
        for (let i = 0; i < 8; i++) {
          box(g, [0.44, 0.30, 0.06], m.lamp,
            x - 0.82 + (i % 4) * 0.55, 23.75 + Math.floor(i / 4) * 0.48, z + Math.sign(z) * -0.14);
        }
        const light = new THREE.PointLight(0xffd9a0, 2400, 90, 2);
        light.position.set(x, 23.6, z);
        g.add(light);
      }
    }

    // ---------------------------------------------------------- clubhouse
    box(g, [24, 8, 9], m.club, 0, 4, -44, true);
    box(g, [25, 0.4, 10], m.roof, 0, 8.2, -44, true);
    box(g, [7.5, 1.25, 0.20], m.boardRed, 0, 6.4, -39.4);
    box(g, [6.9, 0.22, 0.22], m.boardWhite, 0, 6.4, -39.3);
    box(g, [2.0, 2.5, 0.20], m.clubDark, 0, 1.25, -39.4);
    for (let i = 0; i < 5; i++) {
      box(g, [2.3, 1.5, 0.08], m.window, -8 + i * 4.0, 4.4, -39.4);
      box(g, [2.5, 1.7, 0.10], m.clubDark, -8 + i * 4.0, 4.4, -39.45);
    }

    // Tunnel mouth under the main stand.
    box(g, [4.6, 3.4, 0.5], m.red, 0, 1.7, STAND_FRONT - 0.7, true);
    box(g, [3.9, 2.9, 0.55], m.tunnel, 0, 1.45, STAND_FRONT - 0.66);
    box(g, [4.6, 0.22, 1.6], m.roof, 0, 3.35, STAND_FRONT - 0.2, true);
    const tunnelLight = new THREE.PointLight(0xffd9a0, 3, 9, 2);
    tunnelLight.position.set(0, 2.4, STAND_FRONT - 1.1);
    g.add(tunnelLight);

    // A couple of match balls on the touchline.
    for (const [x, z] of [[4.2, 5.4], [-6.8, -4.2]]) {
      putBall(g, m, x, z);
    }

    // ------------------------------------------------------------ lighting
    const hemi = new THREE.HemisphereLight(0x9db7d6, 0x2b3a2a, 0.75);
    g.add(hemi);
    const key = new THREE.DirectionalLight(0xffe2b8, 2.4);
    key.position.set(30, 40, 22);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -56;
    key.shadow.camera.right = 56;
    key.shadow.camera.top = 46;
    key.shadow.camera.bottom = -46;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 140;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.03;
    g.add(key);
    const fill = new THREE.DirectionalLight(0x8fb4e0, 1.0);
    fill.position.set(-30, 18, -24);
    g.add(fill);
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
    this.group.traverse((o) => {
      if (!o.isMesh && !o.isLine) return;
      if (o.geometry) geometries.add(o.geometry);
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((mm) => mm && materials.add(mm));
    });
    geometries.forEach((gg) => gg.dispose());
    materials.forEach((mm) => mm.dispose());
    this.group.removeFromParent();
  }
}

function putBall(parent, m, x, z) {
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), m.ball);
  ball.position.set(x, 0.11, z);
  ball.castShadow = true;
  parent.add(ball);
  for (let i = 0; i < 5; i++) {
    const patch = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.02, 0.055), m.ballDark);
    const a = (i / 5) * Math.PI * 2;
    patch.position.set(x + Math.cos(a) * 0.075, 0.11 + 0.07, z + Math.sin(a) * 0.075);
    patch.rotation.y = -a;
    parent.add(patch);
  }
}
