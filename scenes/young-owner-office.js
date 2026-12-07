import * as THREE from 'three';

// The oversized office the young owner inherited: a room that is deliberately
// too big for one person. Desk, ledger, window, shelves, trophies, club frames.
// Self-contained lighting and camera shots for animation work.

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

function cyl(parent, rt, rb, h, material, x = 0, y = 0, z = 0, seg = 12, cast = false) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

export class YoungOwnerOfficeApp {
  constructor(scene = null) {
    this.group = new THREE.Group();
    this.group.name = 'YoungOwnerOffice';
    this.ambience = { background: 0x15171c, fog: null };
    this.shots = [
      { name: 'Wide — from the doorway', position: [0, 2.5, 7.0], target: [0, 1.2, -2], fov: 50 },
      { name: 'Desk — three-quarter', position: [2.6, 1.7, 0.2], target: [-0.3, 1.15, -2.2], fov: 42 },
      { name: 'Window — against the light', position: [1.6, 1.7, 1.0], target: [-2.4, 1.8, -5.2], fov: 45 },
      { name: 'Shelves — trophy wall', position: [1.4, 1.7, -1.2], target: [5.8, 1.6, -3.8], fov: 45 },
      { name: 'Over the desk', position: [0, 2.0, 2.6], target: [0, 1.3, -3.2], fov: 42 },
    ];
    this.marks = [
      { name: 'Behind the desk', position: [-0.8, -3.7], rotationY: 0 },
      { name: 'Front of desk', position: [0, -0.6], rotationY: Math.PI },
      { name: 'At the window', position: [-2.3, -4.35], rotationY: Math.PI },
      { name: 'At the shelves', position: [4.8, -3.2], rotationY: Math.PI / 2 },
      { name: 'Doorway', position: [-5.2, -1.0], rotationY: Math.PI / 2 },
    ];

    this._m = {
      floor: mat(0x7a5c3e, 0.9), floorAlt: mat(0x715538, 0.9), wall: mat(0xcfc8b9),
      wallLow: mat(0xb3aa98), trim: mat(0x8f8573), ceiling: mat(0xded8cc),
      desk: mat(0x4e3320, 0.65), deskEdge: mat(0x382315, 0.6), leather: mat(0x3c2a22, 0.7),
      leatherDark: mat(0x2b1e18, 0.7), paper: mat(0xf1ecdc, 0.95), ink: mat(0x24262c),
      shelf: mat(0x453322, 0.75), rug: mat(0x6b3f3f, 0.95), rugTrim: mat(0xd9a441, 0.9),
      window: mat(0x22344a, 0.25, 0.1), glassLight: new THREE.MeshBasicMaterial({ color: 0xffd9a0 }),
      frame: mat(0xd8d2c4, 0.8), red: mat(0x8f1f2a), navy: mat(0x2b3550),
      brass: mat(0xb08a3e, 0.35, 0.7), plant: mat(0x3f6b4a), pot: mat(0x7a4423),
      clock: mat(0xf1ecdc), dark: mat(0x1c1e24), door: mat(0x4a3626),
      books: [mat(0x2b3550), mat(0x8f1f2a), mat(0x3f6b4a), mat(0xd9a441), mat(0x6b4a2d)],
    };
    this._build();
    if (scene) this.mount(scene);
  }

  _build() {
    const m = this._m, g = this.group;

    box(g, [13, 0.12, 11], m.floor, 0, -0.06, 0);
    for (let i = 0; i < 12; i++) {
      box(g, [0.90, 0.006, 11], i % 2 ? m.floorAlt : m.floor, -5.4 + i * 0.98, 0.004, 0);
    }
    box(g, [13, 3.6, 0.25], m.wall, 0, 1.8, -5.5);
    box(g, [0.25, 3.6, 11], m.wall, -6.5, 1.8, 0);
    box(g, [0.25, 3.6, 11], m.wall, 6.5, 1.8, 0);
    box(g, [13, 0.15, 11], m.ceiling, 0, 3.6, 0);
    box(g, [13, 0.95, 0.07], m.wallLow, 0, 0.48, -5.34);
    box(g, [13.1, 0.10, 0.12], m.trim, 0, 1.0, -5.33);
    box(g, [0.07, 0.95, 11], m.wallLow, -6.34, 0.48, 0);
    box(g, [0.07, 0.95, 11], m.wallLow, 6.34, 0.48, 0);

    // Rug, deliberately too grand for the debt.
    box(g, [5.2, 0.02, 3.4], m.rug, 0, 0.012, 0.4);
    for (const x of [-2.5, 2.5]) box(g, [0.07, 0.024, 3.4], m.rugTrim, x, 0.013, 0.4);
    for (const z of [-1.25, 2.05]) box(g, [5.2, 0.024, 0.07], m.rugTrim, 0, 0.013, z);

    // Desk and the paperwork that never leaves it.
    box(g, [3.6, 0.12, 1.6], m.desk, 0, 0.84, -2.3, true);
    box(g, [3.7, 0.05, 1.7], m.deskEdge, 0, 0.77, -2.3, true);
    for (const x of [-1.62, 1.62]) {
      for (const z of [-2.95, -1.65]) box(g, [0.14, 0.78, 0.14], m.desk, x, 0.39, z, true);
    }
    box(g, [3.3, 0.52, 0.05], m.desk, 0, 0.50, -3.02);
    box(g, [0.62, 0.56, 0.52], m.deskEdge, 1.45, 0.52, -2.3, true);
    box(g, [0.58, 0.05, 0.48], m.desk, 1.45, 0.72, -2.3);

    const ledger = box(g, [0.58, 0.07, 0.38], m.navy, -1.05, 0.925, -2.15, true);
    ledger.rotation.y = 0.12;
    box(g, [0.52, 0.015, 0.33], m.paper, -1.05, 0.965, -2.15).rotation.y = 0.12;
    for (let i = 0; i < 3; i++) {
      box(g, [0.42, 0.018, 0.30], m.paper, 0.30 + i * 0.02, 0.91 + i * 0.02, -2.45 + i * 0.04);
    }
    cyl(g, 0.025, 0.025, 0.24, m.ink, 0.95, 0.93, -2.55, 8).rotation.z = 1.35;

    // Desk lamp, with a warm practical light.
    cyl(g, 0.15, 0.17, 0.03, m.dark, 1.25, 0.92, -2.55, 16);
    const arm = cyl(g, 0.018, 0.018, 0.62, m.dark, 1.25, 1.20, -2.55, 8);
    arm.rotation.z = 0.35;
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.18, 18, 1, true), m.dark);
    shade.position.set(1.05, 1.48, -2.55);
    shade.rotation.z = -0.5;
    g.add(shade);
    const bulb = new THREE.Mesh(new THREE.CircleGeometry(0.16, 18), m.glassLight);
    bulb.position.set(1.05, 1.42, -2.55);
    bulb.rotation.set(Math.PI / 2, 0, -0.5);
    g.add(bulb);
    const deskLight = new THREE.PointLight(0xffc98a, 7, 5, 2);
    deskLight.position.set(1.05, 1.35, -2.55);
    g.add(deskLight);

    // Two visitor chairs and a side table, angled at the desk.
    for (const [x, z, rot] of [[-2.6, 0.9, 0.5], [1.2, 1.5, -0.35]]) {
      const chair = new THREE.Group();
      chair.position.set(x, 0, z);
      chair.rotation.y = rot;
      box(chair, [0.78, 0.14, 0.72], m.leather, 0, 0.46, 0, true);
      box(chair, [0.78, 0.82, 0.12], m.leather, 0, 0.88, -0.34, true);
      for (const sx of [-0.34, 0.34]) box(chair, [0.1, 0.20, 0.66], m.leatherDark, sx, 0.60, 0);
      for (const sx of [-0.30, 0.30]) for (const sz of [-0.26, 0.26]) box(chair, [0.07, 0.44, 0.07], m.leatherDark, sx, 0.22, sz);
      g.add(chair);
    }
    cyl(g, 0.26, 0.26, 0.05, m.deskEdge, -0.7, 0.52, 1.35, 20);
    cyl(g, 0.04, 0.04, 0.5, m.deskEdge, -0.7, 0.26, 1.35, 10);

    // The owner's chair, behind the desk.
    const seat = new THREE.Group();
    seat.position.set(1.05, 0, -3.35);
    seat.rotation.y = -0.12;
    box(seat, [0.74, 0.12, 0.72], m.leather, 0, 0.48, 0, true);
    box(seat, [0.74, 0.98, 0.12], m.leather, 0, 0.98, -0.34, true);
    for (const sx of [-0.34, 0.34]) box(seat, [0.10, 0.20, 0.66], m.leatherDark, sx, 0.62, 0);
    cyl(seat, 0.05, 0.05, 0.42, m.leatherDark, 0, 0.23, 0, 10);
    for (let i = 0; i < 5; i++) {
      const leg = box(seat, [0.5, 0.04, 0.07], m.leatherDark, 0, 0.06, 0);
      leg.rotation.y = (i / 5) * Math.PI * 2;
      leg.position.set(Math.sin((i / 5) * Math.PI * 2) * 0.24, 0.06, Math.cos((i / 5) * Math.PI * 2) * 0.24);
    }
    g.add(seat);

    // Window: night outside, warm city lights, heavy curtains.
    box(g, [5.3, 2.6, 0.10], m.frame, -2.2, 2.35, -5.36, true);
    const glass = box(g, [4.9, 2.2, 0.05], m.window, -2.2, 2.35, -5.30);
    glass.material = m.window;
    for (const x of [-4.6, -2.2, 0.2]) box(g, [0.10, 2.2, 0.10], m.frame, x, 2.35, -5.27);
    box(g, [4.9, 0.10, 0.10], m.frame, -2.2, 2.35, -5.27);
    for (let i = 0; i < 12; i++) {
      const w = box(g, [0.16, 0.20, 0.02], m.glassLight,
        -4.25 + (i % 6) * 0.78, 1.65 + Math.floor(i / 6) * 0.55, -5.24);
      w.castShadow = false;
    }
    for (const x of [-5.2, 0.75]) {
      box(g, [0.36, 3.1, 0.24], m.rug, x, 2.0, -5.15, true);
    }
    box(g, [5.9, 0.08, 0.10], m.trim, -2.2, 1.06, -5.25);

    // Shelving, books and the only silverware the club owns.
    box(g, [0.50, 3.25, 2.7], m.shelf, 6.18, 1.62, -3.6, true);
    for (const y of [0.55, 1.42, 2.29, 3.10]) box(g, [0.56, 0.06, 2.6], m.deskEdge, 6.14, y, -3.6);
    for (let shelf = 0; shelf < 3; shelf++) {
      for (let i = 0; i < 8; i++) {
        if ((i + shelf) % 4 === 0) continue;
        box(g, [0.34, 0.50 + (i % 3) * 0.08, 0.11],
          m.books[(i + shelf) % m.books.length], 6.0, 0.86 + shelf * 0.87, -4.55 + i * 0.28);
      }
    }
    const trophy = new THREE.Group();
    trophy.position.set(6.0, 2.32, -4.55);
    cyl(trophy, 0.11, 0.13, 0.05, m.brass, 0, 0.02, 0, 16);
    cyl(trophy, 0.03, 0.05, 0.16, m.brass, 0, 0.13, 0, 12);
    cyl(trophy, 0.10, 0.05, 0.16, m.brass, 0, 0.29, 0, 16);
    for (const sx of [-0.10, 0.10]) {
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 6, 14, Math.PI), m.brass);
      handle.position.set(sx, 0.30, 0);
      handle.rotation.z = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
      trophy.add(handle);
    }
    g.add(trophy);

    // Frames, clock, door and a plant that someone still waters.
    for (const [z, y] of [[1.5, 2.15], [2.6, 2.0], [3.7, 2.2]]) {
      box(g, [0.08, 0.62, 0.84], m.frame, -6.31, y, z);
      box(g, [0.09, 0.50, 0.70], m.navy, -6.26, y, z);
      box(g, [0.10, 0.12, 0.70], m.red, -6.23, y + 0.08, z);
    }
    const clockFace = cyl(g, 0.34, 0.34, 0.05, m.clock, 3.2, 2.65, -5.33, 24);
    clockFace.rotation.x = Math.PI / 2;
    for (const [len, width, angle] of [[0.16, 0.035, -0.5], [0.24, 0.026, 0.4]]) {
      const pivot = new THREE.Group();
      pivot.position.set(3.2, 2.65, -5.27);
      pivot.rotation.z = angle;
      box(pivot, [width, len, 0.03], m.ink, 0, len / 2, 0);
      g.add(pivot);
    }
    cyl(g, 0.03, 0.03, 0.02, m.ink, 3.2, 2.65, -5.25, 10).rotation.x = Math.PI / 2;

    box(g, [0.08, 2.25, 1.12], m.frame, -6.32, 1.12, -1.5);
    box(g, [0.06, 2.05, 0.96], m.door, -6.27, 1.08, -1.5);
    cyl(g, 0.035, 0.035, 0.10, m.brass, -6.20, 1.02, -1.12, 8).rotation.z = Math.PI / 2;

    cyl(g, 0.32, 0.24, 0.48, m.pot, -5.55, 0.24, -4.55, 14, true);
    for (let i = 0; i < 7; i++) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), m.plant);
      leaf.position.set(-5.55 + Math.sin(i * 2.1) * 0.28, 0.72 + (i % 3) * 0.22, -4.55 + Math.cos(i * 1.7) * 0.24);
      leaf.scale.set(0.5, 1.4, 0.5);
      leaf.rotation.z = Math.sin(i) * 0.7;
      leaf.castShadow = true;
      g.add(leaf);
    }

    // Pendant lights over the room.
    for (const x of [-1.9, 1.9]) {
      cyl(g, 0.012, 0.012, 0.65, m.dark, x, 3.28, -0.5, 6);
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.30, 0.24, 18, 1, true), m.dark);
      shade.position.set(x, 2.94, -0.5);
      g.add(shade);
      const glow = new THREE.Mesh(new THREE.CircleGeometry(0.24, 18), m.glassLight);
      glow.position.set(x, 2.85, -0.5);
      glow.rotation.x = Math.PI / 2;
      g.add(glow);
      const light = new THREE.PointLight(0xffd9a0, 3.1, 6, 2);
      light.position.set(x, 2.8, -0.5);
      g.add(light);
    }

    const hemi = new THREE.HemisphereLight(0xf0e6d8, 0x3a322a, 0.55);
    g.add(hemi);
    const key = new THREE.DirectionalLight(0xfff0d6, 2.1);
    key.position.set(-3, 6, 4.5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -9;
    key.shadow.camera.right = 9;
    key.shadow.camera.top = 9;
    key.shadow.camera.bottom = -9;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 30;
    key.shadow.bias = -0.0005;
    g.add(key);
    const fill = new THREE.DirectionalLight(0xbcd4f0, 0.7);
    fill.position.set(-6, 4, -3);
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
      if (!o.isMesh) return;
      if (o.geometry) geometries.add(o.geometry);
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((mm) => mm && materials.add(mm));
    });
    geometries.forEach((gg) => gg.dispose());
    materials.forEach((mm) => mm.dispose());
    this.group.removeFromParent();
  }
}
