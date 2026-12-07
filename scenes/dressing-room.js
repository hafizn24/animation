import * as THREE from 'three';

// Buluh FC's dressing room. Eight lockers, a tactics board, the long bench and
// the gold captain's armband nobody has picked up yet (canon: captaincy is
// vacant through Episode 20). Self-contained lights and camera shots.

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

// Seven-segment number plate, e.g. 7 and 10. No texture dependency.
const SEG = { a: [0, 0.5], b: [0.5, 0.25], c: [0.5, -0.25], d: [0, -0.5], e: [-0.5, -0.25], f: [-0.5, 0.25], g: [0, 0] };
const DIGITS = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abfgcd' };

function plaque(parent, value, material, x, y, z, height) {
  const digits = String(value).split('');
  const w = height * 0.58, gap = w * 0.42, t = height * 0.14;
  let cx = x - (digits.length * w + (digits.length - 1) * gap) / 2 + w / 2;
  for (const d of digits) {
    for (const key of DIGITS[d] || '') {
      const [sx, sy] = SEG[key];
      const horizontal = key === 'a' || key === 'd' || key === 'g';
      box(parent, horizontal ? [w, t, 0.012] : [t, height / 2, 0.012],
        material, cx + sx * w, y + sy * height, z);
    }
    cx += w + gap;
  }
}

export class DressingRoomApp {
  constructor(scene = null) {
    this.group = new THREE.Group();
    this.group.name = 'DressingRoom';
    this.ambience = { background: 0x11151a, fog: null };
    this.shots = [
      { name: 'Wide — from the front', position: [0, 2.35, 7.4], target: [0, 1.05, -1.2], fov: 58 },
      { name: 'Doorway — across the room', position: [-4.4, 1.75, 2.4], target: [3.5, 1.2, -2.0], fov: 55 },
      { name: 'Tactics board', position: [2.4, 1.7, 0.5], target: [4.9, 1.8, -0.4], fov: 42 },
      { name: 'Bench — low', position: [-2.6, 1.4, 2.6], target: [0, 0.9, 0.3], fov: 48 },
      { name: 'Locker row', position: [0, 1.6, -0.4], target: [0, 1.4, -3.2], fov: 55 },
    ];
    this.marks = [
      { name: 'In front of the bench', position: [0, 1.45], rotationY: Math.PI },
      { name: 'At the tactics board', position: [3.9, -0.4], rotationY: Math.PI / 2 },
      { name: 'By the lockers', position: [-2.2, -2.2], rotationY: Math.PI },
      { name: 'Centre of the room', position: [0, 0], rotationY: 0 },
      { name: 'Doorway', position: [-4.2, 1.7], rotationY: Math.PI / 2 },
    ];

    this._m = {
      floor: mat(0x6c6f6b, 0.9), floorAlt: mat(0x636661, 0.9), grout: mat(0x4a4c49),
      wall: mat(0xc9c3b5), wallLow: mat(0x2f4450), trim: mat(0x1f2c34),
      ceiling: mat(0xd6d0c3), locker: mat(0x3d566b), lockerDoor: mat(0x4b657b),
      lockerDark: mat(0x2a3b48), bench: mat(0x7a5433, 0.8), benchDark: mat(0x4f351f),
      board: mat(0xf1eee5, 0.95), boardFrame: mat(0x33383d), pitch: mat(0x2f6b3d),
      line: mat(0xf4f4ec, 0.8), magnet: [mat(0xde1326), mat(0x2b3550), mat(0xd9a441)],
      jersey: mat(0xde1326), jerseyWhite: mat(0xf3f3ee), shorts: mat(0xde1326),
      gold: mat(0xd9a441, 0.4, 0.35), towel: mat(0xdedbd2), towelBlue: mat(0x3f6b8a),
      skin: mat(0xf1e5d4), metal: mat(0x8e959d, 0.4, 0.6), dark: mat(0x1b1e22),
      lightPanel: new THREE.MeshBasicMaterial({ color: 0xfff6df }), door: mat(0x4a3626),
    };
    this._build();
    if (scene) this.mount(scene);
  }

  _build() {
    const m = this._m, g = this.group;

    box(g, [10, 0.12, 7], m.floor, 0, -0.06, 0);
    for (let i = 0; i < 8; i++) {
      box(g, [1.20, 0.006, 7], i % 2 ? m.floorAlt : m.floor, -4.2 + i * 1.2, 0.004, 0);
      box(g, [0.025, 0.008, 7], m.grout, -4.8 + i * 1.2, 0.006, 0);
    }
    box(g, [10, 3.0, 0.22], m.wall, 0, 1.5, -3.5);
    box(g, [0.22, 3.0, 7], m.wall, -5.0, 1.5, 0);
    box(g, [0.22, 3.0, 7], m.wall, 5.0, 1.5, 0);
    box(g, [10, 0.12, 7], m.ceiling, 0, 3.0, 0);
    box(g, [10, 1.15, 0.06], m.wallLow, 0, 0.575, -3.38);
    box(g, [10.1, 0.08, 0.10], m.trim, 0, 1.17, -3.36);
    for (const x of [-4.89, 4.89]) box(g, [0.08, 0.10, 7], m.trim, x, 1.17, 0);

    // Eight lockers with vents, handles and number plates on two of them.
    for (let i = 0; i < 8; i++) {
      const x = -4.35 + i * 1.24;
      if (i === 2) {
        // Azam's locker stands open with a jersey hanging in the cavity.
        box(g, [1.12, 2.12, 0.06], m.lockerDark, x, 1.06, -3.36, true);
        for (const sx of [-0.53, 0.53]) box(g, [0.06, 2.12, 0.52], m.lockerDark, x + sx, 1.06, -3.12);
        box(g, [1.12, 0.06, 0.52], m.lockerDark, x, 2.09, -3.12);
        box(g, [1.12, 0.06, 0.52], m.lockerDark, x, 0.03, -3.12);
        box(g, [0.40, 0.55, 0.06], m.jersey, x, 1.55, -3.28, true);
        for (const sx of [-0.27, 0.27]) box(g, [0.13, 0.30, 0.05], m.jerseyWhite, x + sx, 1.67, -3.28);
        box(g, [0.10, 0.30, 0.05], m.jerseyWhite, x, 1.58, -3.28);
        plaque(g, 7, m.jerseyWhite, x, 1.94, -3.31, 0.16);
        const door = new THREE.Group();
        door.position.set(x - 0.50, 1.06, -2.86);
        box(door, [1.02, 2.02, 0.04], m.lockerDoor, 0.51, 0, 0, true);
        box(door, [0.05, 0.20, 0.05], m.metal, 0.94, 0, 0.04);
        door.rotation.y = -1.25;
        g.add(door);
      } else {
        box(g, [1.12, 2.12, 0.52], m.locker, x, 1.06, -3.12, true);
        box(g, [0.98, 1.98, 0.04], m.lockerDoor, x, 1.08, -2.83);
        for (let v = 0; v < 3; v++) box(g, [0.46, 0.028, 0.02], m.lockerDark, x, 1.78 + v * 0.09, -2.80);
        box(g, [0.05, 0.18, 0.05], m.metal, x + 0.40, 1.06, -2.79);
        if (i === 5) plaque(g, 10, m.jerseyWhite, x, 1.85, -2.80, 0.17);
        else box(g, [0.30, 0.13, 0.02], m.trim, x, 1.87, -2.80);
      }
    }

    // Shelf over the lockers: folded towels and spare boots.
    box(g, [9.4, 0.07, 0.56], m.lockerDark, 0, 2.20, -3.15, true);
    for (let i = 0; i < 6; i++) {
      box(g, [0.44, 0.16, 0.40], i % 2 ? m.towel : m.towelBlue, -3.9 + i * 1.5, 2.32, -3.14);
    }
    for (const x of [-3.2, 3.9]) {
      box(g, [0.26, 0.11, 0.40], m.dark, x, 2.29, -3.10);
    }

    // Long bench, boots, bottles, towels and the unused armband.
    box(g, [4.4, 0.10, 0.62], m.bench, 0, 0.49, 0.8, true);
    for (const x of [-1.9, -0.65, 0.65, 1.9]) {
      box(g, [0.10, 0.46, 0.52], m.benchDark, x, 0.24, 0.8);
    }
    for (const [x, z, rot] of [[-1.2, 0.35, 0.3], [-0.7, 0.30, -0.2], [1.3, 0.32, 0.5]]) {
      const boot = new THREE.Group();
      boot.position.set(x, 0, z);
      boot.rotation.y = rot;
      box(boot, [0.14, 0.10, 0.30], m.dark, 0, 0.06, 0.05, true);
      box(boot, [0.15, 0.03, 0.31], m.metal, 0, 0.015, 0.05);
      g.add(boot);
    }
    for (const x of [0.4, 1.05]) {
      cyl(g, 0.045, 0.045, 0.22, m.towelBlue, x, 0.60, 0.58, 10);
      cyl(g, 0.022, 0.022, 0.05, m.towel, x, 0.735, 0.58, 8);
    }
    box(g, [0.46, 0.06, 0.28], m.towel, 2.1, 0.57, 0.80);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.022, 8, 20), m.gold);
    band.rotation.x = Math.PI / 2;
    band.position.set(-1.55, 0.57, 0.86);
    band.castShadow = true;
    g.add(band);

    // Tactics board on the right wall: pitch, magnets, arrow, marker tray.
    box(g, [0.07, 1.45, 2.35], m.boardFrame, 4.94, 1.85, -0.4, true);
    box(g, [0.05, 1.30, 2.20], m.board, 4.90, 1.85, -0.4);
    box(g, [0.02, 1.00, 1.90], m.pitch, 4.87, 1.85, -0.4);
    box(g, [0.01, 0.92, 0.035], m.line, 4.86, 1.85, -0.4);
    for (const z of [-1.30, 0.50]) box(g, [0.01, 0.60, 0.025], m.line, 4.86, 1.85, z);
    cyl(g, 0.16, 0.16, 0.01, m.line, 4.86, 1.85, -0.4, 20).rotation.z = Math.PI / 2;
    for (const [x, y, z, c] of [[-0.02, 0.40, -0.9, 0], [-0.02, -0.32, 0.35, 1], [0.02, 0.22, 0.65, 2], [0.02, -0.15, -0.75, 0], [0.02, 0.05, 0.05, 1]]) {
      const magnet = cyl(g, 0.045, 0.045, 0.014, m.magnet[c], 4.86 + x, 1.85 + y, z, 12);
      magnet.rotation.z = Math.PI / 2;
    }
    const arrow = box(g, [0.02, 0.035, 0.60], m.jerseyWhite, 4.85, 2.02, 0.35);
    arrow.rotation.x = -0.35;
    box(g, [0.10, 0.06, 1.30], m.boardFrame, 4.93, 1.08, -0.4);
    cyl(g, 0.018, 0.018, 0.26, m.magnet[1], 4.88, 1.08, 0.1, 8).rotation.z = Math.PI / 2;

    // Physio table on the left, door and lockers' shadows.
    box(g, [0.72, 0.10, 1.85], m.towelBlue, -3.85, 0.72, 1.15, true);
    for (const x of [-4.12, -3.58]) for (const z of [0.35, 1.95]) cyl(g, 0.035, 0.035, 0.70, m.metal, x, 0.35, z, 8);
    box(g, [0.60, 0.16, 0.25], m.towel, -3.85, 0.83, 1.85);
    box(g, [0.18, 0.38, 0.18], m.dark, -4.45, 0.19, 2.55);
    for (let i = 0; i < 3; i++) {
      const towel = box(g, [0.42, 0.10, 0.32], i % 2 ? m.towel : m.towelBlue, -4.45, 0.10 + i * 0.10, 2.55);
      towel.rotation.y = i * 0.2;
    }

    // Doorway with a warm spill from the corridor.
    box(g, [0.10, 2.35, 1.25], m.trim, -4.94, 1.17, 1.80);
    box(g, [0.06, 2.15, 1.05], m.door, -4.88, 1.07, 1.80);
    cyl(g, 0.03, 0.03, 0.09, m.gold, -4.82, 1.02, 2.18, 8);
    const spill = new THREE.PointLight(0xffd9a0, 3, 5, 2);
    spill.position.set(-4.4, 1.8, 1.8);
    g.add(spill);

    // Fluorescent strips on the ceiling + a clock above the bench.
    for (const [x, z] of [[-2.0, -1.7], [2.0, -1.7], [0, 1.9]]) {
      box(g, [2.4, 0.05, 0.16], m.lightPanel, x, 2.95, z);
      box(g, [2.5, 0.06, 0.22], m.lockerDark, x, 2.97, z);
      const light = new THREE.PointLight(0xfff4e0, 5, 7, 2);
      light.position.set(x, 2.75, z);
      g.add(light);
    }
    cyl(g, 0.24, 0.24, 0.04, m.board, 0, 2.55, -3.36, 20).rotation.x = Math.PI / 2;
    for (const [len, width, angle] of [[0.10, 0.025, 0.6], [0.16, 0.018, -0.7]]) {
      const pivot = new THREE.Group();
      pivot.position.set(0, 2.55, -3.33);
      pivot.rotation.z = angle;
      box(pivot, [width, len, 0.02], m.dark, 0, len / 2, 0);
      g.add(pivot);
    }
    cyl(g, 0.022, 0.022, 0.02, m.dark, 0, 2.55, -3.32, 10).rotation.x = Math.PI / 2;

    const hemi = new THREE.HemisphereLight(0xdfe7ef, 0x2b2b2b, 0.5);
    g.add(hemi);
    const key = new THREE.DirectionalLight(0xfff2e0, 1.7);
    key.position.set(5, 6, 5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -7;
    key.shadow.camera.right = 7;
    key.shadow.camera.top = 7;
    key.shadow.camera.bottom = -7;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 22;
    key.shadow.bias = -0.0005;
    g.add(key);
    const fill = new THREE.DirectionalLight(0xa8c4e0, 0.45);
    fill.position.set(-5, 4, -4);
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
