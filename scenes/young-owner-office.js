import * as THREE from 'three';

// The office the young owner inherited: deliberately too big for one person,
// but now clean and ordered. 18 x 14 m room, 4.4 m ceiling, a recessed window
// onto the city, an oversized desk, the ledger, shelves and the club silverware.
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

// Single-sided panel: visible from inside the room, invisible from outside, so
// the set can be filmed from any angle without a wall blocking the camera.
function panel(parent, w, h, material, x, y, z, rx = 0, ry = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, 0);
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function trophy(parent, m, x, y, z, s = 1) {
  const t = new THREE.Group();
  t.position.set(x, y, z);
  t.scale.setScalar(s);
  cyl(t, 0.12, 0.15, 0.06, m.brass, 0, 0.03, 0, 16);
  cyl(t, 0.035, 0.06, 0.18, m.brass, 0, 0.15, 0, 12);
  cyl(t, 0.13, 0.055, 0.22, m.brass, 0, 0.35, 0, 16);
  for (const sx of [-0.12, 0.12]) {
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.014, 6, 14, Math.PI), m.brass);
    handle.position.set(sx, 0.36, 0);
    handle.rotation.z = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
    t.add(handle);
  }
  parent.add(t);
}

function pottedPlant(parent, m, x, z, s = 1) {
  cyl(parent, 0.36 * s, 0.28 * s, 0.55 * s, m.pot, x, 0.275 * s, z, 16, true);
  for (let i = 0; i < 8; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.22 * s, 10, 8), m.plant);
    leaf.position.set(x + Math.sin(i * 2.1) * 0.34 * s, 0.85 * s + (i % 3) * 0.30 * s, z + Math.cos(i * 1.7) * 0.30 * s);
    leaf.scale.set(0.50, 1.55, 0.50);
    leaf.rotation.z = Math.sin(i) * 0.65;
    leaf.castShadow = true;
    parent.add(leaf);
  }
}

function framedJersey(parent, m, x, y, z, w = 1.1, h = 1.35) {
  box(parent, [w + 0.20, h + 0.20, 0.10], m.frame, x, y, z);
  box(parent, [w, h, 0.06], m.navy, x, y, z + 0.04);
  const stripes = 7, sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    box(parent, [sw, h * 0.70, 0.04], i % 2 ? m.jerseyWhite : m.jersey,
      x - w / 2 + sw * (i + 0.5), y - h * 0.05, z + 0.07);
  }
  box(parent, [w * 0.32, 0.08, 0.05], m.jerseyWhite, x, y + h * 0.38, z + 0.08);
  box(parent, [w * 0.68, 0.10, 0.035], m.brass, x, y - h * 0.46, z + 0.08);
}

export class YoungOwnerOfficeApp {
  constructor(scene = null) {
    this.group = new THREE.Group();
    this.group.name = 'YoungOwnerOffice';
    this.ambience = { background: 0x15171c, fog: null };
    this.shots = [
      { name: 'Wide — from the doorway', position: [0, 2.9, 10.4], target: [0, 1.25, -2], fov: 50 },
      { name: 'Desk — three-quarter', position: [2.6, 1.8, 4.0], target: [0, 1.15, -3.6], fov: 40 },
      { name: 'Window — against the light', position: [2.0, 1.9, 0.8], target: [-2.4, 2.0, -7.0], fov: 45 },
      { name: 'Shelves — trophy wall', position: [2.4, 1.8, -1.0], target: [8.5, 1.8, -4.3], fov: 45 },
      { name: 'Over the desk', position: [0, 2.15, 1.8], target: [0, 1.25, -3.9], fov: 42 },
      { name: 'Doorway — low', position: [-6.6, 1.55, 4.4], target: [-0.8, 1.2, -2.6], fov: 48 },
    ];
    this.marks = [
      { name: 'Behind the desk', position: [-0.8, -4.9], rotationY: 0 },
      { name: 'Front of desk', position: [0, -1.7], rotationY: Math.PI },
      { name: 'At the window', position: [-2.4, -5.9], rotationY: Math.PI },
      { name: 'At the shelves', position: [7.2, -3.9], rotationY: Math.PI / 2 },
      { name: 'Doorway', position: [-7.5, -1.4], rotationY: Math.PI / 2 },
      { name: 'Sideboard', position: [-7.4, 2.4], rotationY: Math.PI / 2 },
    ];

    this._m = {
      floor: mat(0x8f6c48, 0.9), floorAlt: mat(0x8a6844, 0.9), wall: mat(0xe8e2d6),
      wainscot: mat(0x27324a, 0.8), trim: mat(0xcbbfa8, 0.7), ceiling: mat(0xf2ede3),
      desk: mat(0x3f2b1c, 0.65), deskTop: mat(0x4b3422, 0.6), leather: mat(0x6b3a33, 0.7),
      leatherDark: mat(0x4a2825, 0.7), paper: mat(0xf1ecdc, 0.95), ink: mat(0x24262c),
      shelf: mat(0x3f2b1c, 0.75), rug: mat(0x6b3f3f, 0.95), rugTrim: mat(0xd9a441, 0.9),
      window: new THREE.MeshStandardMaterial({
        color: 0x142033, roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.28,
      }),
      glassLight: new THREE.MeshBasicMaterial({ color: 0xffd9a0 }),
      frame: mat(0x2b2f36, 0.7, 0.2), red: mat(0x9c1d29), navy: mat(0x26324a),
      brass: mat(0xc49a4a, 0.35, 0.7), plant: mat(0x3f6b4a), pot: mat(0x7a4423),
      clock: mat(0xf1ecdc), dark: mat(0x1c1e24), door: mat(0x4a3626),
      curtain: mat(0x3a2a2c, 0.95), city: mat(0x101a29, 0.95), cityLight: new THREE.MeshBasicMaterial({ color: 0xffd9a0 }),
      jersey: mat(0xd91f2e), jerseyWhite: mat(0xf3f3ee),
      books: [mat(0x26324a), mat(0x9c1d29), mat(0x3f6b4a), mat(0xd9a441), mat(0x6b4a2d)],
    };
    this._build();
    if (scene) this.mount(scene);
  }

  _build() {
    const m = this._m, g = this.group;

    // ------------------------------------------------------------- shell
    box(g, [18, 0.12, 14], m.floor, 0, -0.06, 0);
    for (let i = 0; i < 40; i++) {
      box(g, [0.45, 0.006, 14], i % 2 ? m.floorAlt : m.floor, -8.775 + i * 0.45, 0.004, 0);
    }
    // Back wall is built around a real window opening (7.4 x 3.0 m). Walls and
    // ceiling are inward-facing planes: from outside the set they disappear.
    panel(g, 2.9, 4.4, m.wall, -7.55, 2.2, -6.875);
    panel(g, 7.7, 4.4, m.wall, 5.15, 2.2, -6.875);
    panel(g, 7.4, 1.05, m.wall, -2.4, 0.525, -6.875);
    panel(g, 7.4, 0.35, m.wall, -2.4, 4.225, -6.875);
    panel(g, 14, 4.4, m.wall, -8.875, 2.2, 0, 0, Math.PI / 2);
    panel(g, 14, 4.4, m.wall, 8.875, 2.2, 0, 0, -Math.PI / 2);
    panel(g, 18, 14, m.ceiling, 0, 4.325, 0, Math.PI / 2, 0);
    box(g, [18.1, 0.30, 0.35], m.trim, 0, 4.28, 6.9);
    box(g, [18, 0.16, 0.06], m.trim, 0, 4.28, -6.86);
    for (const x of [-8.86, 8.86]) box(g, [0.06, 0.16, 13.9], m.trim, x, 4.28, 0);

    // Navy wainscot, chair rail and baseboards.
    const railY = 1.16;
    box(g, [2.9, railY, 0.04], m.wainscot, -7.55, railY / 2, -6.85);
    box(g, [7.7, railY, 0.04], m.wainscot, 5.15, railY / 2, -6.85);
    box(g, [7.4, railY, 0.04], m.wainscot, -2.4, railY / 2, -6.85);
    box(g, [0.04, railY, 14], m.wainscot, -8.85, railY / 2, 0);
    box(g, [0.04, railY, 14], m.wainscot, 8.85, railY / 2, 0);
    box(g, [18, 0.07, 0.10], m.trim, 0, railY, -6.83);
    for (const x of [-8.83, 8.83]) box(g, [0.10, 0.07, 14], m.trim, x, railY, 0);
    for (const [w, x, z] of [[18, 0, -6.84], [0.08, -8.84, 0], [0.08, 8.84, 0]]) {
      box(g, w === 18 ? [w, 0.12, 0.08] : [0.08, 0.12, 14], m.trim, x, 0.06, z);
    }

    // ------------------------------------------------------------- window
    const glass = box(g, [7.4, 3.0, 0.04], m.window, -2.4, 2.55, -7.12);
    glass.material = m.window;
    box(g, [8.0, 0.18, 0.22], m.frame, -2.4, 4.10, -6.86);
    box(g, [8.0, 0.18, 0.22], m.frame, -2.4, 1.00, -6.86);
    for (const x of [-6.2, 1.4]) box(g, [0.18, 3.28, 0.22], m.frame, x, 2.55, -6.86);
    for (const x of [-4.3, -2.4, -0.5]) box(g, [0.10, 3.0, 0.12], m.frame, x, 2.55, -6.88);
    box(g, [7.4, 0.10, 0.12], m.frame, -2.4, 2.55, -6.88);
    box(g, [8.0, 0.14, 0.55], m.trim, -2.4, 0.96, -6.72);
    for (const x of [-6.55, 1.75]) box(g, [0.55, 3.45, 0.35], m.curtain, x, 2.55, -6.66, true);

    // Night skyline outside the glass: silhouettes, lit windows, a low moon.
    box(g, [16, 8, 0.2], m.city, -2.4, 3.6, -11);
    for (let i = 0; i < 13; i++) {
      const w = 0.55 + (i % 3) * 0.22, h = 0.7 + ((i * 7) % 5) * 0.42;
      const x = -8.2 + i * 1.05;
      box(g, [w, h, 0.35], m.city, x, 1.0 + h / 2, -8.4);
      for (let r = 0; r < 4; r++) {
        box(g, [w * 0.28, 0.09, 0.04], m.cityLight,
          x - w * 0.22 + (r % 2) * w * 0.44, 1.25 + r * 0.28, -8.21);
      }
    }
    const moon = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), m.glassLight);
    moon.position.set(0.3, 3.55, -10.8);
    g.add(moon);

    // --------------------------------------------------------------- rug
    box(g, [7.6, 0.02, 5.0], m.rug, 0, 0.012, -0.6);
    for (const x of [-3.7, 3.7]) box(g, [0.08, 0.024, 5.0], m.rugTrim, x, 0.013, -0.6);
    for (const z of [-3.05, 1.85]) box(g, [7.6, 0.024, 0.08], m.rugTrim, 0, 0.013, z);

    // -------------------------------------------------------------- desk
    const dz = -3.6;
    box(g, [4.6, 0.10, 1.9], m.deskTop, 0, 0.78, dz, true);
    box(g, [4.72, 0.05, 2.02], m.desk, 0, 0.72, dz, true);
    for (const x of [-2.18, 2.18]) box(g, [0.14, 0.72, 1.8], m.desk, x, 0.36, dz, true);
    box(g, [4.2, 0.62, 0.08], m.desk, 0, 0.36, dz - 0.9);
    for (const x of [-1.55, 1.55]) {
      box(g, [0.72, 0.60, 0.52], m.desk, x, 0.36, dz - 0.52, true);
      for (let i = 0; i < 3; i++) {
        box(g, [0.62, 0.16, 0.03], m.deskTop, x, 0.16 + i * 0.19, dz - 0.79);
        box(g, [0.12, 0.025, 0.02], m.brass, x, 0.20 + i * 0.19, dz - 0.81);
      }
    }
    box(g, [2.3, 0.018, 1.05], m.leatherDark, 0, 0.84, dz - 0.05);

    const ledger = box(g, [0.62, 0.08, 0.44], m.navy, -1.35, 0.86, dz + 0.15, true);
    ledger.rotation.y = 0.10;
    box(g, [0.56, 0.018, 0.38], m.paper, -1.35, 0.91, dz + 0.15).rotation.y = 0.10;
    for (let i = 0; i < 3; i++) {
      box(g, [0.44, 0.016, 0.30], m.paper, -0.15 + i * 0.03, 0.845 + i * 0.016, dz + 0.05 + i * 0.04);
    }
    cyl(g, 0.022, 0.022, 0.24, m.ink, 0.62, 0.87, dz + 0.12, 8).rotation.z = 1.30;

    // Desk lamp.
    cyl(g, 0.16, 0.18, 0.03, m.dark, 1.62, 0.845, dz + 0.10, 16);
    const arm = cyl(g, 0.018, 0.018, 0.66, m.dark, 1.62, 1.15, dz + 0.10, 8);
    arm.rotation.z = 0.30;
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.20, 18, 1, true), m.dark);
    shade.position.set(1.40, 1.46, dz + 0.10);
    shade.rotation.z = -0.45;
    g.add(shade);
    const bulb = new THREE.Mesh(new THREE.CircleGeometry(0.17, 18), m.glassLight);
    bulb.position.set(1.40, 1.39, dz + 0.10);
    bulb.rotation.set(Math.PI / 2, 0, -0.45);
    g.add(bulb);
    const deskLight = new THREE.PointLight(0xffc98a, 8, 6, 2);
    deskLight.position.set(1.40, 1.32, dz + 0.10);
    g.add(deskLight);

    // Owner's chair and two visitor chairs.
    const seat = new THREE.Group();
    seat.position.set(0.6, 0, -5.15);
    seat.rotation.y = 0.06;
    box(seat, [0.80, 0.14, 0.78], m.leather, 0, 0.50, 0, true);
    box(seat, [0.80, 1.08, 0.14], m.leather, 0, 1.06, -0.38, true);
    box(seat, [0.62, 0.20, 0.12], m.leatherDark, 0, 1.52, -0.40, true);
    for (const sx of [-0.37, 0.37]) box(seat, [0.10, 0.22, 0.70], m.leatherDark, sx, 0.65, 0);
    cyl(seat, 0.055, 0.055, 0.44, m.leatherDark, 0, 0.25, 0, 10);
    for (let i = 0; i < 5; i++) {
      const leg = box(seat, [0.52, 0.045, 0.075], m.leatherDark, 0, 0.07, 0);
      leg.rotation.y = (i / 5) * Math.PI * 2;
      leg.position.set(Math.sin((i / 5) * Math.PI * 2) * 0.25, 0.07, Math.cos((i / 5) * Math.PI * 2) * 0.25);
    }
    g.add(seat);

    for (const [x, z, rot] of [[-2.7, -1.2, Math.PI - 0.22], [2.3, -1.5, Math.PI + 0.26]]) {
      const chair = new THREE.Group();
      chair.position.set(x, 0, z);
      chair.rotation.y = rot;
      box(chair, [0.82, 0.14, 0.76], m.leather, 0, 0.47, 0, true);
      box(chair, [0.82, 0.90, 0.14], m.leather, 0, 0.94, -0.36, true);
      for (const sx of [-0.35, 0.35]) box(chair, [0.10, 0.20, 0.68], m.leatherDark, sx, 0.61, 0);
      for (const sx of [-0.31, 0.31]) for (const sz of [-0.27, 0.27]) {
        box(chair, [0.07, 0.44, 0.07], m.leatherDark, sx, 0.22, sz);
      }
      g.add(chair);
    }
    cyl(g, 0.34, 0.34, 0.05, m.deskTop, 0, 0.55, -0.9, 24);
    cyl(g, 0.045, 0.045, 0.53, m.deskTop, 0, 0.27, -0.9, 10);

    // ----------------------------------------------------------- shelves
    const sx = 8.55, sz = -4.3;
    box(g, [0.50, 3.9, 0.08], m.shelf, sx, 1.95, sz - 2.8, true);
    box(g, [0.50, 3.9, 0.08], m.shelf, sx, 1.95, sz + 2.8, true);
    box(g, [0.08, 3.9, 5.6], m.shelf, sx + 0.22, 1.95, sz, true);
    for (const y of [0.50, 1.30, 2.10, 2.90, 3.60]) {
      box(g, [0.56, 0.07, 5.6], m.shelf, sx, y, sz);
    }
    for (let shelf = 0; shelf < 4; shelf++) {
      for (let i = 0; i < 9; i++) {
        if ((i + shelf) % 5 === 0) continue;
        const h = 0.40 + ((i * 3 + shelf) % 4) * 0.055;
        box(g, [0.34, h, 0.11], m.books[(i + shelf) % m.books.length],
          sx - 0.04, 0.54 + shelf * 0.80 + h / 2, sz - 2.35 + i * 0.48);
      }
    }
    trophy(g, m, sx - 0.05, 0.54, sz + 2.15, 1.05);
    trophy(g, m, sx - 0.05, 1.34, sz + 2.15, 0.85);
    trophy(g, m, sx - 0.05, 2.14, sz + 2.15, 0.70);

    // --------------------------------------------------- framed shirts
    framedJersey(g, m, 3.7, 2.65, -6.84, 1.15, 1.45);
    framedJersey(g, m, 6.7, 2.65, -6.84, 1.15, 1.45);

    // Door, sideboard, crest and plant.
    box(g, [0.10, 2.55, 1.35], m.trim, -8.85, 1.28, -1.4);
    box(g, [0.07, 2.35, 1.15], m.door, -8.80, 1.18, -1.4);
    cyl(g, 0.035, 0.035, 0.10, m.brass, -8.73, 1.08, -0.98, 8).rotation.z = Math.PI / 2;
    box(g, [0.56, 0.90, 4.0], m.shelf, -8.45, 0.45, 2.4, true);
    box(g, [0.60, 0.06, 4.1], m.deskTop, -8.45, 0.92, 2.4);
    trophy(g, m, -8.45, 0.96, 1.2, 0.9);
    trophy(g, m, -8.45, 0.96, 3.5, 0.75);
    box(g, [0.06, 1.15, 0.95], m.frame, -8.86, 2.75, 0.1);
    box(g, [0.04, 1.0, 0.80], m.red, -8.83, 2.75, 0.1);
    box(g, [0.03, 0.20, 0.78], m.jerseyWhite, -8.81, 2.90, 0.1).rotation.x = 0.45;
    box(g, [0.03, 0.12, 0.60], m.brass, -8.81, 2.36, 0.1);

    pottedPlant(g, m, -8.0, -6.1, 1.0);
    pottedPlant(g, m, 8.1, 4.7, 0.9);

    // Clock on the back wall.
    const clockFace = cyl(g, 0.30, 0.30, 0.05, m.clock, 5.2, 3.45, -6.84, 24);
    clockFace.rotation.x = Math.PI / 2;
    for (const [len, width, angle] of [[0.14, 0.030, -0.5], [0.21, 0.022, 0.4]]) {
      const pivot = new THREE.Group();
      pivot.position.set(5.2, 3.45, -6.78);
      pivot.rotation.z = angle;
      box(pivot, [width, len, 0.03], m.ink, 0, len / 2, 0);
      g.add(pivot);
    }
    cyl(g, 0.028, 0.028, 0.02, m.ink, 5.2, 3.45, -6.76, 10).rotation.x = Math.PI / 2;

    // --------------------------------------------------------- lighting
    for (const x of [-1.4, 1.4]) {
      cyl(g, 0.012, 0.012, 0.72, m.dark, x, 3.95, dz, 6);
      const pendant = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.28, 20, 1, true), m.dark);
      pendant.position.set(x, 3.55, dz);
      g.add(pendant);
      const glow = new THREE.Mesh(new THREE.CircleGeometry(0.27, 20), m.glassLight);
      glow.position.set(x, 3.45, dz);
      glow.rotation.x = Math.PI / 2;
      g.add(glow);
      const light = new THREE.PointLight(0xffd9a0, 10, 8, 2);
      light.position.set(x, 3.40, dz);
      g.add(light);
    }
    for (const x of [-4.2, 4.2]) {
      box(g, [2.8, 0.06, 0.22], m.glassLight, x, 4.33, 1.6);
      box(g, [2.9, 0.07, 0.30], m.dark, x, 4.35, 1.6);
      const light = new THREE.PointLight(0xfff4e0, 7, 8, 2);
      light.position.set(x, 4.20, 1.6);
      g.add(light);
    }
    const windowGlow = new THREE.PointLight(0xffd9a0, 28, 14, 2);
    windowGlow.position.set(-2.4, 2.8, -6.5);
    g.add(windowGlow);

    g.add(new THREE.AmbientLight(0xfff0e0, 0.50));
    const hemi = new THREE.HemisphereLight(0xf0e6d8, 0x8a7f70, 0.90);
    g.add(hemi);
    const key = new THREE.DirectionalLight(0xfff0d6, 2.3);
    key.position.set(-5, 9, 7);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -12;
    key.shadow.camera.right = 12;
    key.shadow.camera.top = 12;
    key.shadow.camera.bottom = -12;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 38;
    key.shadow.bias = -0.0005;
    g.add(key);
    const fill = new THREE.DirectionalLight(0xbcd4f0, 0.8);
    fill.position.set(-9, 5, -4);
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
