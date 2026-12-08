import * as THREE from 'three';

// Buluh FC's dressing room: a warm oak-and-green clubhouse rather than a tiled
// gym hall. 14 x 9 m — slatted back wall, eight locker stalls (Azam's open #7
// and Rizal's #10 plaque), a padded bench, physio bay and tactics board.
// Canon props stay: open #7, #10 plaque and the unused gold captain's armband.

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

// Inward-facing wall panel: solid from inside the room, invisible from outside,
// so any camera angle can film the set without a wall in the way.
function panel(parent, w, h, material, x, y, z, rx = 0, ry = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, 0);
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

// Bold 3 x 5 block lettering, drawn as geometry so it needs no textures.
const FONT = {
  B: ['111', '101', '110', '101', '111'],
  U: ['101', '101', '101', '101', '111'],
  L: ['100', '100', '100', '100', '111'],
  H: ['101', '101', '111', '101', '101'],
  F: ['111', '100', '110', '100', '100'],
  C: ['111', '100', '100', '100', '111'],
  O: ['111', '101', '101', '101', '111'],
  N: ['101', '111', '111', '111', '101'],
  E: ['111', '100', '110', '100', '111'],
  A: ['010', '101', '111', '101', '101'],
  M: ['101', '111', '111', '101', '101'],
  T: ['111', '010', '010', '010', '010'],
  ' ': ['000', '000', '000', '000', '000'],
};

function pixelText(parent, text, px, material, x, y, z) {
  const glyphW = 3 * px, gap = px;
  const total = text.length * glyphW + (text.length - 1) * gap;
  let cx = x - total / 2 + glyphW / 2;
  for (const ch of text) {
    const glyph = FONT[ch] || FONT[' '];
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 3; col++) {
        if (glyph[row][col] === '1') {
          box(parent, [px, px, 0.02], material, cx + (col - 1) * px, y + (2 - row) * px, z);
        }
      }
    }
    cx += glyphW + gap;
  }
}

export class DressingRoomApp {
  constructor(scene = null) {
    this.group = new THREE.Group();
    this.group.name = 'DressingRoom';
    this.ambience = { background: 0x0d1112, fog: null };
    this.shots = [
      { name: 'Wide — from the front', position: [0, 2.9, 8.6], target: [0, 1.2, -1], fov: 55 },
      { name: 'Doorway — across the room', position: [-5.8, 1.9, 3.6], target: [3.2, 1.3, -3.4], fov: 55 },
      { name: 'Tactics board', position: [3.4, 1.8, 1.2], target: [6.8, 1.9, -0.6], fov: 42 },
      { name: 'Bench — low', position: [-3.4, 1.4, 1.8], target: [0, 0.7, -1.9], fov: 48 },
      { name: 'Locker row', position: [0, 1.7, 0.4], target: [0, 1.5, -4.3], fov: 55 },
      { name: 'Room — high wide', position: [0, 3.5, 8.2], target: [0, 1.0, -1.5], fov: 52 },
    ];
    this.marks = [
      { name: 'In front of the bench', position: [0, -0.4], rotationY: Math.PI },
      { name: 'At the tactics board', position: [5.4, -0.6], rotationY: Math.PI / 2 },
      { name: 'By the lockers', position: [-2.8, -3.2], rotationY: Math.PI },
      { name: 'Centre of the room', position: [0, 0], rotationY: 0 },
      { name: 'Doorway', position: [-6.0, 3.0], rotationY: Math.PI / 2 },
      { name: 'At the physio table', position: [-4.7, 0.8], rotationY: -Math.PI / 2 },
    ];

    this._m = {
      floorBase: mat(0x5c5b55, 0.95), floor: mat(0x8f8d83, 0.9), floorAlt: mat(0x86847a, 0.9),
      wall: mat(0xe8e2d4), wainscot: mat(0x1d3a31), wainscotDark: mat(0x142a23),
      trim: mat(0x2b2b26), ceiling: mat(0x242a2b), cornice: mat(0x3a3830),
      oak: mat(0x7a5434, 0.8), oakDark: mat(0x4b3423, 0.82),
      lockerDoor: mat(0x22463b), lockerDark: mat(0x111c18),
      bench: mat(0x4a3526, 0.82), cushion: mat(0x9e1d2a, 0.95),
      rug: mat(0x1b342c, 0.98), rugTrim: mat(0xd9c9a8, 0.9),
      board: mat(0xf0ebdd, 0.95), pitch: mat(0x2f6b3d), line: mat(0xf4f2e8, 0.8),
      magnet: [mat(0xb01c28), mat(0x1d3a31), mat(0xd9a441, 0.4, 0.35)],
      jersey: mat(0xb01c28), jerseyWhite: mat(0xf4f2e8),
      bottle: mat(0x3f6b8a, 0.55),
      gold: mat(0xd9a441, 0.35, 0.5), towel: mat(0xe3ddcf), towelRed: mat(0xa51c28),
      metal: mat(0x8e959d, 0.4, 0.6), dark: mat(0x17191a),
      lightPanel: new THREE.MeshBasicMaterial({ color: 0xfff1d6 }),
      door: mat(0x4a3626), frosted: new THREE.MeshStandardMaterial({
        color: 0xd7e3ea, roughness: 0.3, transparent: true, opacity: 0.45,
      }),
      red: mat(0xb01c28),
    };
    this._build();
    if (scene) this.mount(scene);
  }

  _build() {
    const m = this._m, g = this.group;

    // ------------------------------------------------------------- shell
    // Large stone tiles instead of the old small grid; dark backing reads as grout.
    box(g, [14, 0.10, 9], m.floorBase, 0, -0.05, 0);
    for (let ix = 0; ix < 7; ix++) {
      for (let iz = 0; iz < 5; iz++) {
        box(g, [1.97, 0.012, 1.77], (ix + iz) % 2 ? m.floor : m.floorAlt,
          -6 + ix * 2, 0.006, -3.6 + iz * 1.8);
      }
    }
    // Inward-facing walls and ceiling: exterior cameras still see into the set.
    panel(g, 14, 3.9, m.wall, 0, 1.95, -4.375);
    panel(g, 9, 3.9, m.wall, -6.875, 1.95, 0, 0, Math.PI / 2);
    panel(g, 9, 3.9, m.wall, 6.875, 1.95, 0, 0, -Math.PI / 2);
    panel(g, 14, 9, m.ceiling, 0, 3.825, 0, Math.PI / 2, 0);
    panel(g, 14, 1.15, m.wainscot, 0, 0.575, -4.345);
    panel(g, 9, 1.15, m.wainscot, -6.845, 0.575, 0, 0, Math.PI / 2);
    panel(g, 9, 1.15, m.wainscot, 6.845, 0.575, 0, 0, -Math.PI / 2);

    // Dark oak rails and baseboards tie the panelling together.
    box(g, [14, 0.06, 0.09], m.oakDark, 0, 1.16, -4.32);
    for (const x of [-6.83, 6.83]) box(g, [0.09, 0.06, 9], m.oakDark, x, 1.16, 0);
    box(g, [14, 0.07, 0.08], m.oakDark, 0, 0.04, -4.33);
    for (const x of [-6.84, 6.84]) box(g, [0.08, 0.07, 9], m.oakDark, x, 0.04, 0);
    // Vertical battens on the side wainscots.
    for (const x of [-6.83, 6.83]) {
      for (const z of [-3.8, -2.6, -1.4, 0.2]) {
        box(g, [0.05, 1.12, 0.07], m.wainscotDark, x, 0.575, z);
      }
    }

    // Ceiling: dark panelled slab, timber beams and three linear light bars.
    box(g, [14, 0.08, 0.10], m.cornice, 0, 3.78, -4.32);
    for (const x of [-6.82, 6.82]) box(g, [0.10, 0.08, 9], m.cornice, x, 3.78, 0);
    for (const z of [-1.7, 1.5]) box(g, [14, 0.14, 0.18], m.oakDark, 0, 3.72, z);
    for (const z of [-2.7, 0, 2.7]) {
      box(g, [7.7, 0.06, 0.28], m.dark, 0, 3.80, z);
      box(g, [7.4, 0.03, 0.16], m.lightPanel, 0, 3.76, z);
    }
    for (const x of [-4.7, 4.7]) box(g, [1.15, 0.018, 0.30], m.dark, x, 3.815, 2.7);

    // ------------------------------------------------------- back slat wall
    // Oak slats above the lockers; the old round crest is replaced by a
    // rectangular, back-lit club sign.
    box(g, [12.7, 2.36, 0.06], m.oakDark, 0, 1.18, -4.32);
    for (let x = -5.58; x <= 5.58; x += 0.135) {
      box(g, [0.085, 1.28, 0.035], m.oak, x, 3.08, -4.33);
    }

    const sign = new THREE.Group();
    sign.position.set(0, 3.10, -4.28);
    g.add(sign);
    box(sign, [4.55, 0.94, 0.07], m.oakDark, 0, 0, 0, true);
    box(sign, [4.30, 0.76, 0.05], m.red, 0, 0, 0.05);
    pixelText(sign, 'BULUH FC', 0.072, m.jerseyWhite, 0, 0.02, 0.085);
    for (const sx of [-1.78, 1.78]) {
      box(sign, [0.03, 0.58, 0.02], m.gold, sx, 0.02, 0.085);
      for (const [dy, rot] of [[0.18, 0.65], [0.02, -0.7], [-0.16, 0.5]]) {
        box(sign, [0.17, 0.024, 0.02], m.gold, sx + 0.09, 0.02 + dy, 0.085).rotation.z = rot;
      }
    }

    // ------------------------------------------------------------ lockers
    const LOCKER_W = 1.34, STEP = 1.45;
    box(g, [12.7, 0.12, 0.62], m.oakDark, 0, 0.06, -3.98);
    for (let i = 0; i < 8; i++) {
      const x = -5.075 + i * STEP;
      if (i === 2) {
        // Azam's #7 stands open: lit cavity, hanging jersey and boots.
        box(g, [LOCKER_W + 0.02, 2.22, 0.05], m.lockerDark, x, 1.20, -4.15);
        for (const sx of [-0.65, 0.65]) box(g, [0.06, 2.22, 0.55], m.lockerDark, x + sx, 1.20, -3.88);
        box(g, [LOCKER_W + 0.02, 0.06, 0.55], m.lockerDark, x, 2.29, -3.88);
        box(g, [LOCKER_W + 0.02, 0.06, 0.55], m.lockerDark, x, 0.11, -3.88);

        // Hanger then jersey with angled sleeves.
        box(g, [0.03, 0.12, 0.02], m.metal, x, 1.93, -3.99);
        for (const [sx, rot] of [[-0.16, 0.48], [0.16, -0.48]]) {
          box(g, [0.36, 0.026, 0.02], m.metal, x + sx, 1.86, -3.99).rotation.z = rot;
        }
        box(g, [0.50, 0.62, 0.05], m.jersey, x, 1.52, -3.99, true);
        for (const [sx, rot] of [[-0.32, 0.34], [0.32, -0.34]]) {
          box(g, [0.19, 0.32, 0.05], m.jersey, x + sx, 1.63, -3.99).rotation.z = rot;
          box(g, [0.035, 0.26, 0.055], m.jerseyWhite, x + sx * 1.02, 1.64, -3.988).rotation.z = rot;
        }
        box(g, [0.17, 0.05, 0.055], m.jerseyWhite, x, 1.80, -3.988);
        plaque(g, 7, m.jerseyWhite, x, 1.53, -3.945, 0.16);

        // Folded shorts and boots inside the stall.
        box(g, [1.18, 0.04, 0.46], m.oak, x, 0.96, -3.89);
        box(g, [0.44, 0.09, 0.32], m.jersey, x, 1.03, -3.88, true);
        box(g, [0.40, 0.03, 0.30], m.jerseyWhite, x, 1.08, -3.88);
        for (const sx of [-0.17, 0.17]) {
          box(g, [0.17, 0.10, 0.33], m.dark, x + sx, 0.18, -3.86, true);
          box(g, [0.18, 0.03, 0.34], m.metal, x + sx, 0.125, -3.86);
        }
        const glow = new THREE.PointLight(0xffd39a, 1.4, 2.4, 2);
        glow.position.set(x, 2.08, -3.78);
        g.add(glow);

        // Open door, hinged on the left.
        const door = new THREE.Group();
        door.position.set(x - 0.64, 1.20, -3.70);
        box(door, [1.24, 2.16, 0.04], m.lockerDoor, 0.62, 0, 0, true);
        box(door, [0.045, 0.24, 0.05], m.gold, 1.12, -0.06, 0.05);
        door.rotation.y = -1.30;
        g.add(door);
      } else {
        box(g, [LOCKER_W, 2.22, 0.58], m.oak, x, 1.20, -4.00, true);
        box(g, [1.24, 2.08, 0.04], m.lockerDoor, x, 1.20, -3.695, true);
        box(g, [1.24, 0.035, 0.02], m.gold, x, 2.21, -3.673);
        for (let v = 0; v < 3; v++) {
          box(g, [0.52, 0.026, 0.02], m.lockerDark, x, 1.94 + v * 0.09, -3.668);
        }
        box(g, [0.045, 0.24, 0.05], m.gold, x + 0.47, 1.06, -3.66);
        // Brass nameplate holder; Rizal's #10 plaque replaces the card.
        if (i === 5) plaque(g, 10, m.gold, x, 1.72, -3.668, 0.17);
        else {
          box(g, [0.40, 0.10, 0.02], m.gold, x, 1.72, -3.668);
          box(g, [0.33, 0.055, 0.022], m.towel, x, 1.72, -3.664);
        }
      }
    }

    // Shelf, warm strip light and match-day clutter above the stalls.
    box(g, [12.6, 0.08, 0.68], m.oak, 0, 2.40, -3.96, true);
    box(g, [12.4, 0.022, 0.035], m.lightPanel, 0, 2.35, -3.65);
    for (let i = 0; i < 8; i++) {
      box(g, [0.48, 0.16, 0.44], i % 3 === 0 ? m.towelRed : m.towel,
        -5.0 + i * 1.42, 2.52, -3.97);
    }
    for (const [x, c] of [[-3.9, m.towelRed], [4.9, m.wainscot]]) {
      box(g, [0.40, 0.30, 0.30], c, x, 2.59, -3.96, true);
    }
    for (const x of [-1.9, 0.2]) box(g, [0.36, 0.22, 0.28], m.oakDark, x, 2.55, -3.97);

    // -------------------------------------------------------------- bench
    // A single padded bench facing the lockers, on a green club rug.
    box(g, [8.9, 0.012, 1.95], m.rug, 0, 0.018, -1.95);
    for (const z of [-2.90, -1.00]) box(g, [8.55, 0.008, 0.045], m.rugTrim, 0, 0.026, z);
    for (const x of [-4.25, 4.25]) box(g, [0.045, 0.008, 1.86], m.rugTrim, x, 0.026, -1.95);

    for (const x of [-2.9, -1.45, 0, 1.45, 2.9]) {
      box(g, [0.09, 0.34, 0.50], m.metal, x, 0.18, -1.95, true);
    }
    box(g, [6.4, 0.10, 0.52], m.bench, 0, 0.37, -1.95, true);
    box(g, [6.3, 0.12, 0.60], m.cushion, 0, 0.48, -1.95, true);
    box(g, [6.0, 0.03, 0.38], m.oakDark, 0, 0.16, -1.95);
    // Folded towels, the unused captain's armband and boots underneath.
    box(g, [0.52, 0.06, 0.36], m.towel, 0, 0.56, -1.95);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.024, 8, 22), m.gold);
    band.rotation.x = Math.PI / 2;
    band.position.set(0, 0.60, -1.95);
    band.castShadow = true;
    g.add(band);
    box(g, [0.50, 0.055, 0.34], m.towelRed, 2.2, 0.56, -1.95);
    for (const [x, rot] of [[-2.5, 0.3], [-1.8, -0.2], [2.4, 0.35]]) {
      const boot = new THREE.Group();
      boot.position.set(x, 0.10, -1.95);
      boot.rotation.y = rot;
      box(boot, [0.15, 0.10, 0.31], m.dark, 0, 0.05, 0.04, true);
      box(boot, [0.16, 0.03, 0.32], m.metal, 0, 0.01, 0.04);
      g.add(boot);
    }

    // -------------------------------------------------------- tactics board
    // Oak-framed magnetic board; no circles, just pitch lines and square magnets.
    const bx = 6.80, bz = -0.6, y0 = 2.05, L = 2.72, H = 1.58;
    box(g, [0.10, 1.95, 3.14], m.oak, 6.87, 2.02, bz, true);
    box(g, [0.06, 1.82, 3.00], m.board, 6.81, 2.02, bz);
    box(g, [0.025, 1.56, 2.72], m.pitch, 6.77, 2.02, bz);
    const mark = (h, w, y, z) => box(g, [0.012, h, w], m.line, 6.755, y, z);
    mark(0.03, L, y0 + H / 2, bz);
    mark(0.03, L, y0 - H / 2, bz);
    mark(H, 0.03, y0, bz - L / 2);
    mark(H, 0.03, y0, bz + L / 2);
    mark(H, 0.03, y0, bz);
    for (const side of [-1, 1]) {
      const end = bz + side * (L / 2);
      // Penalty area.
      mark(0.76, 0.025, y0, end - side * 0.52);
      mark(0.025, 0.52, y0 + 0.38, end - side * 0.26);
      mark(0.025, 0.52, y0 - 0.38, end - side * 0.26);
      // Six-yard box.
      mark(0.36, 0.02, y0, end - side * 0.19);
      mark(0.02, 0.19, y0 + 0.18, end - side * 0.095);
      mark(0.02, 0.19, y0 - 0.18, end - side * 0.095);
      // Square penalty spot, no arc.
      mark(0.045, 0.045, y0, end - side * 0.34);
    }
    mark(0.045, 0.045, y0, bz);
    for (const [y, z, c] of [[2.38, -1.15, 0], [1.72, 0.05, 1], [2.14, 0.55, 2], [1.82, -0.88, 0], [2.02, -0.15, 1], [1.70, -1.30, 2]]) {
      box(g, [0.02, 0.075, 0.075], m.magnet[c], 6.74, y, z);
    }
    // Marker tray.
    box(g, [0.12, 0.06, 2.55], m.oak, 6.77, 1.05, bz);
    for (const [z, c] of [[-1.5, m.red], [-0.9, m.wainscot], [-0.3, m.gold]]) {
      box(g, [0.035, 0.035, 0.20], c, 6.72, 1.10, z);
    }
    box(g, [0.20, 0.05, 0.12], m.towel, 6.72, 1.10, 0.7);

    // ------------------------------------------------ hydration + shower end
    box(g, [0.34, 0.07, 0.90], m.oak, 6.72, 1.32, 1.62, true);
    box(g, [0.03, 0.30, 0.90], m.wainscotDark, 6.86, 1.48, 1.62);
    for (const z of [1.36, 1.56, 1.76, 1.96]) {
      box(g, [0.10, 0.24, 0.10], m.bottle, 6.64, 1.47, z);
      box(g, [0.06, 0.035, 0.06], m.towel, 6.64, 1.61, z);
    }
    box(g, [0.12, 0.07, 0.22], m.metal, 6.64, 1.39, 1.18);

    box(g, [0.10, 2.55, 1.35], m.metal, 6.85, 1.27, 3.0);
    box(g, [0.05, 2.35, 1.15], m.frosted, 6.79, 1.18, 3.0);
    box(g, [0.025, 0.42, 0.025], m.metal, 6.75, 1.15, 2.52);
    const showerLight = new THREE.PointLight(0xfff4e0, 3.2, 4, 2);
    showerLight.position.set(6.95, 2.0, 3.0);
    g.add(showerLight);
    box(g, [0.85, 0.012, 0.62], m.wainscotDark, 6.25, 0.02, 3.0);
    // Towel hooks between the board and the shower.
    for (const z of [2.18, 2.42]) {
      box(g, [0.10, 0.025, 0.025], m.metal, 6.82, 1.76, z);
      box(g, [0.05, 0.48, 0.26], z === 2.18 ? m.towel : m.towelRed, 6.80, 1.49, z);
    }

    // ------------------------------------------------------- physio bay
    // Low padded treatment table, cabinet with a green cross, floor mat.
    box(g, [1.25, 0.012, 2.55], m.wainscotDark, -6.10, 0.02, 0.80);
    box(g, [0.92, 0.12, 2.12], m.dark, -6.02, 0.78, 0.80, true);
    box(g, [0.86, 0.035, 1.95], m.towelRed, -6.02, 0.855, 0.80);
    for (const x of [-6.30, -5.74]) {
      for (const z of [-0.18, 1.78]) cyl(g, 0.038, 0.038, 0.72, m.metal, x, 0.36, z, 8);
    }
    box(g, [0.72, 0.04, 1.80], m.metal, -6.02, 0.22, 0.80);
    box(g, [0.52, 0.06, 0.38], m.towel, -6.02, 0.89, 1.42);
    box(g, [0.10, 0.20, 0.10], m.towel, -6.02, 0.96, 0.30);

    box(g, [0.30, 0.86, 1.10], m.towel, -6.70, 2.20, 0.80, true);
    for (const z of [0.55, 1.05]) {
      box(g, [0.02, 0.72, 0.46], m.wall, -6.54, 2.20, z);
      box(g, [0.03, 0.14, 0.025], m.metal, -6.52, 2.20, z + 0.17);
    }
    // Square medical cross.
    box(g, [0.025, 0.24, 0.075], m.pitch, -6.52, 2.28, 0.80);
    box(g, [0.025, 0.075, 0.24], m.pitch, -6.52, 2.28, 0.80);

    // --------------------------------------------------------------- door
    box(g, [0.10, 2.65, 1.45], m.oakDark, -6.85, 1.32, 3.2);
    box(g, [0.07, 2.45, 1.25], m.door, -6.79, 1.22, 3.2);
    box(g, [0.035, 0.62, 0.52], m.frosted, -6.75, 1.92, 3.2);
    box(g, [0.05, 0.05, 0.24], m.gold, -6.74, 1.08, 3.46);
    const spill = new THREE.PointLight(0xffd9a0, 5, 7, 2);
    spill.position.set(-6.3, 1.9, 3.2);
    g.add(spill);

    // Rectangular "HOME" sign above the door, no round clock badge.
    const home = new THREE.Group();
    home.position.set(-6.82, 3.05, 3.2);
    home.rotation.y = Math.PI / 2;
    g.add(home);
    box(home, [1.15, 0.42, 0.04], m.oakDark, 0, 0, 0);
    box(home, [1.03, 0.31, 0.03], m.red, 0, 0, 0.03);
    pixelText(home, 'HOME', 0.042, m.jerseyWhite, 0, 0.005, 0.05);

    // Wall motto on the left, between the physio bay and the door.
    const motto = new THREE.Group();
    motto.position.set(-6.82, 2.35, -1.55);
    motto.rotation.y = Math.PI / 2;
    g.add(motto);
    box(motto, [2.35, 0.92, 0.05], m.oakDark, 0, 0, 0, true);
    box(motto, [2.20, 0.77, 0.03], m.wainscot, 0, 0, 0.035);
    pixelText(motto, 'ONE TEAM', 0.061, m.rugTrim, 0, 0.01, 0.06);

    // Laundry hamper and bin.
    box(g, [0.62, 0.72, 0.52], m.towel, 5.62, 0.36, 2.45, true);
    box(g, [0.66, 0.06, 0.56], m.oak, 5.62, 0.75, 2.45);
    box(g, [0.56, 0.04, 0.46], m.red, 5.62, 0.79, 2.45);
    box(g, [0.34, 0.55, 0.34], m.lockerDark, -5.95, 0.275, -2.65, true);
    box(g, [0.30, 0.04, 0.30], m.dark, -5.95, 0.57, -2.65);

    // ----------------------------------------------------------- lighting
    g.add(new THREE.AmbientLight(0xffffff, 0.20));
    g.add(new THREE.HemisphereLight(0xe9e2d2, 0x4c4a42, 0.72));
    const key = new THREE.DirectionalLight(0xfff1dc, 2.2);
    key.position.set(8, 10, 7);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -10;
    key.shadow.camera.right = 10;
    key.shadow.camera.top = 10;
    key.shadow.camera.bottom = -10;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 32;
    key.shadow.bias = -0.0005;
    g.add(key);
    const fill = new THREE.DirectionalLight(0xa8c4e0, 0.5);
    fill.position.set(-8, 5, -5);
    g.add(fill);
    for (const [x, z] of [[-3.4, -1.2], [3.4, -1.2], [-3.4, 2.4], [3.4, 2.4]]) {
      const light = new THREE.PointLight(0xffedd4, 7, 8, 2);
      light.position.set(x, 3.58, z);
      g.add(light);
    }
    const shelfGlow = new THREE.PointLight(0xffd7a1, 1.1, 3.2, 2);
    shelfGlow.position.set(0, 2.28, -3.55);
    g.add(shelfGlow);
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
