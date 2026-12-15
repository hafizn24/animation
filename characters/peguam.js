import * as THREE from 'three';

// Buluh FC's lawyer — the antagonist who only ever existed as a phone call.
// Strict Roblox block skeleton & pose contract preserved. Upgraded with a
// tailored charcoal suit (notched lapels, silver lapel pin, breast pocket
// square, suit buttons, crisp white shirt cuffs, wristwatch), 3D wire-framed
// rectangular glasses (the ONLY face furniture allowed in the series), a
// briefcase properly parented to leftForearm so it swings naturally during
// walks, and a sealed legal dossier in rightForearm.

const C = {
  skin: 0xe6d0b8, hair: 0x1f2026, suit: 0x333844, suitDark: 0x232730,
  trousers: 0x1e2128, trousersDark: 0x15171c, shoes: 0x0d0e11, sole: 0x060709,
  leather: 0x3a281d, leatherDark: 0x221710, brass: 0xcfa34e, silver: 0xc2c8d0,
  paper: 0xf5efe0, folder: 0x5c2326, ink: 0x23252c,
  shirt: 0xf2efe6, tie: 0x6e1d24, glass: 0x11131a, lens: 0xd6e6f2,
};

const plastic = (hex, rough = 0.70, metal = 0) =>
  new THREE.MeshStandardMaterial({ color: hex, roughness: rough, metalness: metal });

function put(geometry, material, parent, x = 0, y = 0, z = 0, rz = 0) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z);
  if (rz) m.rotation.z = rz;
  m.castShadow = true;
  parent.add(m);
  return m;
}

function joint(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

function weld(geometry) {
  const src = geometry.attributes.position;
  const order = geometry.index;
  const count = order ? order.count : src.count;
  const lookup = new Map();
  const positions = [];
  const index = [];
  for (let i = 0; i < count; i++) {
    const at = order ? order.getX(i) : i;
    const x = src.getX(at), y = src.getY(at), z = src.getZ(at);
    const key = `${Math.round(x * 1e5)},${Math.round(y * 1e5)},${Math.round(z * 1e5)}`;
    let welded = lookup.get(key);
    if (welded === undefined) {
      welded = positions.length / 3;
      lookup.set(key, welded);
      positions.push(x, y, z);
    }
    index.push(welded);
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  out.setIndex(index);
  out.computeVertexNormals();
  geometry.dispose();
  return out;
}

function roundedBox(w, h, d, radius = 0.03, segments = 4) {
  const geometry = new THREE.BoxGeometry(w, h, d, segments, segments, segments);
  const pos = geometry.attributes.position;
  const ix = w / 2 - radius, iy = h / 2 - radius, iz = d / 2 - radius;
  const p = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i);
    q.set(
      THREE.MathUtils.clamp(p.x, -ix, ix),
      THREE.MathUtils.clamp(p.y, -iy, iy),
      THREE.MathUtils.clamp(p.z, -iz, iz),
    );
    p.sub(q).normalize().multiplyScalar(radius).add(q);
    pos.setXYZ(i, p.x, p.y, p.z);
  }
  return weld(geometry);
}

const JOINTS = [
  'head', 'torso', 'hips', 'leftArm', 'rightArm', 'leftForearm', 'rightForearm',
  'leftLeg', 'rightLeg', 'leftShin', 'rightShin', 'leftFoot', 'rightFoot',
];
const ZERO = [0, 0, 0];
const HIP_Y = 0.62, THIGH = 0.27, SHIN = 0.27, ANKLE = 0.08;

const STANCE = {
  head: [0, 0, 0], torso: [0, 0, 0], hips: [0, 0, 0],
  leftArm: [0.02, 0, -0.04], rightArm: [0.02, 0, 0.04],
  leftForearm: [-0.04, 0, -0.01], rightForearm: [-0.04, 0, 0.01],
  leftLeg: [0, 0, 0], rightLeg: [0, 0, 0],
  leftShin: [0.02, 0, 0], rightShin: [0.02, 0, 0],
  leftFoot: [-0.02, 0, 0], rightFoot: [-0.02, 0, 0],
};

const POSES = {
  idle: STANCE,
  walk: {
    ...STANCE,
    leftLeg: [0.52, 0, 0], rightLeg: [-0.48, 0, 0],
    leftShin: [0.12, 0, 0], rightShin: [0.40, 0, 0],
    leftFoot: [-0.56, 0, 0], rightFoot: [-0.08, 0, 0],
    leftArm: [-0.44, 0, -0.04], rightArm: [0.42, 0, 0.04],
    leftForearm: [-0.14, 0, -0.01], rightForearm: [-0.14, 0, 0.01],
    torso: [0.03, -0.05, 0],
  },
  document: {
    ...STANCE,
    head: [0.18, 0.04, 0], torso: [0.02, 0.02, 0],
    rightArm: [-0.55, 0, 0.18], rightForearm: [-0.95, 0, 0.10],
  },
  think: {
    ...STANCE,
    head: [0.12, 0.14, -0.08], torso: [0.02, 0.03, -0.02],
    rightArm: [-0.42, 0.05, 0.12], rightForearm: [-1.95, 0, 0.12],
    leftArm: [-0.12, 0, -0.04], leftForearm: [-0.45, 0, -0.08],
  },
  point: {
    ...STANCE,
    head: [0, 0.16, 0.01], torso: [0, 0.14, 0], hips: [0, 0.05, 0],
    rightArm: [-1.55, 0.10, -0.05], rightForearm: [-0.05, 0, 0],
  },
  handshake: {
    ...STANCE,
    head: [0.05, -0.02, 0], torso: [0.04, -0.03, 0],
    rightArm: [-0.90, 0.02, 0.05], rightForearm: [-0.62, 0, 0.04],
  },
  dejected: {
    ...STANCE,
    head: [0.34, 0.04, 0.02], torso: [0.17, 0, 0],
    leftArm: [-0.16, 0, -0.03], rightArm: [-0.16, 0, 0.03],
    leftForearm: [-0.30, 0, -0.02], rightForearm: [-0.30, 0, 0.02],
    leftShin: [0.10, 0, 0], rightShin: [0.10, 0, 0],
    leftFoot: [-0.10, 0, 0], rightFoot: [-0.10, 0, 0],
  },
};

function applyPose(parts, table) {
  for (const name of JOINTS) {
    const part = parts[name];
    if (!part) continue;
    const r = table[name] || ZERO;
    part.rotation.set(r[0], r[1], r[2]);
  }
  if (!parts.root) return;
  const bottom = (side) => {
    const hip = table[side + 'Leg'][0];
    const knee = table[side + 'Shin'][0];
    return HIP_Y - THIGH * Math.cos(hip) - SHIN * Math.cos(hip + knee) - ANKLE;
  };
  parts.root.position.set(0, -Math.min(bottom('left'), bottom('right')), 0);
}

export class PeguamApp {
  constructor(scene = null) {
    this.group = new THREE.Group();
    this.group.name = 'Peguam';
    this.group.userData.kind = 'peguam';
    this.parts = {};
    this.pose = 'idle';
    this._m = {
      skin: plastic(C.skin, 0.75),
      hair: plastic(C.hair, 0.65),
      suit: plastic(C.suit, 0.68),
      suitDark: plastic(C.suitDark, 0.72),
      trousers: plastic(C.trousers, 0.72),
      trousersDark: plastic(C.trousersDark, 0.76),
      shoes: plastic(C.shoes, 0.35),
      sole: plastic(C.sole, 0.85),
      leather: plastic(C.leather, 0.55),
      leatherDark: plastic(C.leatherDark, 0.62),
      brass: plastic(C.brass, 0.35, 0.65),
      silver: plastic(C.silver, 0.3, 0.7),
      paper: plastic(C.paper, 0.88),
      folder: plastic(C.folder, 0.75),
      ink: plastic(C.ink, 0.6),
      shirt: plastic(C.shirt, 0.75),
      tie: plastic(C.tie, 0.58),
      glass: plastic(C.glass, 0.35, 0.3),
      lens: new THREE.MeshStandardMaterial({ color: C.lens, roughness: 0.15, transparent: true, opacity: 0.28 }),
    };
    this._build();
    this.setPose('idle');
    if (scene) this.mount(scene);
  }

  _build() {
    const m = this._m, g = this.group;

    const root = new THREE.Group();
    root.name = 'root';
    g.add(root);
    this.parts.root = root;

    // Pelvis + leather dress belt & silver buckle
    const hips = joint(root, 0, HIP_Y, 0);
    this.parts.hips = hips;
    put(roundedBox(0.50, 0.17, 0.25, 0.02), m.trousers, hips, 0, 0.01, 0);
    put(new THREE.BoxGeometry(0.51, 0.042, 0.26), m.leatherDark, hips, 0, 0.065, 0);
    put(new THREE.BoxGeometry(0.065, 0.046, 0.018), m.silver, hips, 0, 0.065, 0.132);

    // Tailored Charcoal Suit Torso
    const torso = joint(hips, 0, 0.08, 0);
    this.parts.torso = torso;
    const TW = 0.54, TH = 0.56, TD = 0.27;
    put(roundedBox(TW, TH, TD, 0.025), m.suit, torso, 0, TH / 2, 0);
    // Jacket skirt hem & rear center vent
    put(new THREE.BoxGeometry(TW + 0.01, 0.055, TD + 0.01), m.suitDark, torso, 0, 0.025, 0);
    put(new THREE.BoxGeometry(0.014, 0.18, 0.01), m.suitDark, torso, 0, 0.09, -TD / 2 - 0.004);

    // Crisp dress shirt V-bib, collar wings, burgundy silk tie, tie-bar & suit buttons
    put(new THREE.BoxGeometry(0.19, 0.32, 0.012), m.shirt, torso, 0, TH * 0.68, TD / 2 + 0.003);
    put(new THREE.BoxGeometry(0.09, 0.055, 0.016), m.shirt, torso, -0.055, TH * 0.92, TD / 2 + 0.008, -0.35);
    put(new THREE.BoxGeometry(0.09, 0.055, 0.016), m.shirt, torso, 0.055, TH * 0.92, TD / 2 + 0.008, 0.35);
    put(new THREE.BoxGeometry(0.068, 0.052, 0.018), m.tie, torso, 0, TH * 0.87, TD / 2 + 0.014); // Windsor knot
    put(new THREE.BoxGeometry(0.058, 0.28, 0.015), m.tie, torso, 0, TH * 0.61, TD / 2 + 0.013);
    put(new THREE.BoxGeometry(0.062, 0.012, 0.02), m.silver, torso, 0, TH * 0.66, TD / 2 + 0.016); // Silver tie clip

    // Structured notched suit lapels + breast pocket square + two front suit buttons
    put(new THREE.BoxGeometry(0.075, 0.32, 0.016), m.suitDark, torso, -0.11, TH * 0.66, TD / 2 + 0.009, 0.18);
    put(new THREE.BoxGeometry(0.075, 0.32, 0.016), m.suitDark, torso, 0.11, TH * 0.66, TD / 2 + 0.009, -0.18);
    put(new THREE.BoxGeometry(0.018, 0.018, 0.02), m.silver, torso, -0.12, TH * 0.76, TD / 2 + 0.015); // Lapel pin
    put(new THREE.BoxGeometry(0.09, 0.016, 0.014), m.suitDark, torso, -0.16, TH * 0.70, TD / 2 + 0.008);
    put(new THREE.BoxGeometry(0.065, 0.026, 0.012), m.shirt, torso, -0.16, TH * 0.725, TD / 2 + 0.007); // Pocket square
    for (const by of [TH * 0.34, TH * 0.19]) {
      put(new THREE.BoxGeometry(0.024, 0.024, 0.016), m.suitDark, torso, 0, by, TD / 2 + 0.008);
    }

    // Block Head + Slicked Side-Part Hair + 3D Rectangular Glasses (series' sole face furniture)
    const head = joint(torso, 0, TH, 0);
    this.parts.head = head;
    put(new THREE.BoxGeometry(0.16, 0.08, 0.16), m.skin, head, 0, 0, 0);
    const HW = 0.33, HH = 0.35, HD = 0.31;
    put(roundedBox(HW, HH, HD, 0.04), m.skin, head, 0, HH / 2, 0);

    // Neat slicked lawyer hair with razor side-part
    put(roundedBox(HW + 0.024, 0.072, HD + 0.018, 0.02), m.hair, head, 0, HH - 0.005, -0.004);
    put(new THREE.BoxGeometry(HW + 0.022, 0.23, 0.045), m.hair, head, 0, HH * 0.62, -HD / 2 - 0.016);
    for (const sx of [-1, 1]) {
      put(new THREE.BoxGeometry(0.024, 0.15, HD * 0.78), m.hair, head, sx * (HW / 2 + 0.006), HH * 0.74, -0.02);
    }
    put(new THREE.BoxGeometry(0.21, 0.042, 0.035), m.hair, head, 0.045, HH - 0.032, HD / 2 - 0.004, -0.06);

    // 3D Rectangular Wire-Frame Glasses (hollow rims, bridge, tinted lenses & side temples)
    const gy = HH * 0.58, gz = HD / 2 + 0.009;
    for (const gx of [-0.078, 0.078]) {
      put(new THREE.BoxGeometry(0.115, 0.062, 0.006), m.lens, head, gx, gy, gz);
      put(new THREE.BoxGeometry(0.125, 0.012, 0.014), m.glass, head, gx, gy + 0.028, gz + 0.002);
      put(new THREE.BoxGeometry(0.125, 0.010, 0.014), m.glass, head, gx, gy - 0.028, gz + 0.002);
      put(new THREE.BoxGeometry(0.012, 0.064, 0.014), m.glass, head, gx - 0.058, gy, gz + 0.002);
      put(new THREE.BoxGeometry(0.012, 0.064, 0.014), m.glass, head, gx + 0.058, gy, gz + 0.002);
    }
    put(new THREE.BoxGeometry(0.042, 0.012, 0.014), m.glass, head, 0, gy + 0.012, gz + 0.003); // Nose bridge
    for (const sx of [-1, 1]) {
      put(new THREE.BoxGeometry(0.010, 0.012, HD * 0.56), m.glass, head, sx * (HW / 2 + 0.004), gy + 0.01, 0.07);
    }

    // Arms + Shirt Cuffs + Left-Hand Briefcase + Right-Hand Legal Dossier
    const AW = 0.22;
    for (const side of [-1, 1]) {
      const arm = joint(torso, side * (TW / 2 + AW / 2 - 0.015), 0.48, 0);
      this.parts[side < 0 ? 'leftArm' : 'rightArm'] = arm;
      put(roundedBox(AW, 0.28, AW, 0.02), m.suit, arm, 0, -0.14, 0);

      const forearm = joint(arm, 0, -0.28, 0);
      this.parts[side < 0 ? 'leftForearm' : 'rightForearm'] = forearm;
      put(roundedBox(0.21, 0.24, 0.21, 0.02), m.suit, forearm, 0, -0.12, 0);
      // Crisp white shirt cuff + cufflink peeking below suit sleeve
      put(new THREE.BoxGeometry(0.214, 0.032, 0.214), m.shirt, forearm, 0, -0.248, 0);
      if (side < 0) {
        // Silver dress watch on left wrist
        put(new THREE.BoxGeometry(0.222, 0.024, 0.222), m.leatherDark, forearm, 0, -0.258, 0);
        put(new THREE.BoxGeometry(0.055, 0.028, 0.014), m.silver, forearm, 0, -0.258, 0.112);
      }
      put(roundedBox(0.21, 0.10, 0.21, 0.02), m.skin, forearm, 0, -0.31, 0);
    }

    // Slim Hard-Shell Leather Briefcase parented to leftForearm (moves naturally with walk!)
    const briefcase = new THREE.Group();
    briefcase.position.set(-0.08, -0.44, 0.02);
    put(roundedBox(0.09, 0.27, 0.36, 0.015), m.leatherDark, briefcase, 0, 0, 0);
    put(new THREE.BoxGeometry(0.096, 0.035, 0.366), m.leather, briefcase, 0, 0.12, 0);
    put(new THREE.BoxGeometry(0.025, 0.055, 0.12), m.leather, briefcase, 0, 0.16, 0); // Handle
    for (const bz of [-0.11, 0.11]) {
      put(new THREE.BoxGeometry(0.10, 0.035, 0.028), m.brass, briefcase, 0, 0.105, bz); // Brass clasps
    }
    this.parts.leftForearm.add(briefcase);

    // Closed Burgundy Legal Dossier Folder in rightForearm (never opened)
    const dossier = new THREE.Group();
    dossier.position.set(0, -0.38, 0.08);
    dossier.rotation.x = -0.45;
    put(new THREE.BoxGeometry(0.23, 0.022, 0.17), m.folder, dossier, 0, 0, 0);
    put(new THREE.BoxGeometry(0.215, 0.016, 0.158), m.paper, dossier, 0.004, 0, 0);
    put(new THREE.BoxGeometry(0.13, 0.004, 0.045), m.paper, dossier, 0, 0.013, -0.02);
    put(new THREE.BoxGeometry(0.09, 0.004, 0.012), m.ink, dossier, 0, 0.015, -0.02);
    this.parts.rightForearm.add(dossier);

    // Pressed Suit Trousers & Polished Cap-Toe Oxford Shoes
    const LW = 0.22;
    for (const side of [-1, 1]) {
      const leg = joint(hips, side * 0.125, 0, 0);
      this.parts[side < 0 ? 'leftLeg' : 'rightLeg'] = leg;
      put(roundedBox(LW, THIGH, LW, 0.02), m.trousers, leg, 0, -THIGH / 2, 0);

      const shin = joint(leg, 0, -THIGH, 0);
      this.parts[side < 0 ? 'leftShin' : 'rightShin'] = shin;
      put(roundedBox(LW - 0.01, SHIN, LW - 0.01, 0.018), m.trousers, shin, 0, -SHIN / 2, 0);
      // Sharp front trouser crease + cuffed hem
      put(new THREE.BoxGeometry(0.012, SHIN - 0.04, 0.01), m.trousersDark, shin, 0, -SHIN / 2, LW / 2 - 0.004);
      put(new THREE.BoxGeometry(LW, 0.035, LW), m.trousersDark, shin, 0, -SHIN + 0.02, 0);

      const foot = joint(shin, 0, -SHIN, 0);
      this.parts[side < 0 ? 'leftFoot' : 'rightFoot'] = foot;
      put(roundedBox(LW + 0.008, 0.062, 0.275, 0.015), m.shoes, foot, 0, -0.038, 0.032);
      put(new THREE.BoxGeometry(LW + 0.018, 0.022, 0.285), m.sole, foot, 0, -0.070, 0.032);
    }
  }

  setPose(name) {
    const table = POSES[name];
    if (!table) return false;
    this.pose = name;
    applyPose(this.parts, table);
    return true;
  }

  update(t) {
    applyPose(this.parts, POSES[this.pose] || POSES.idle);
    const breath = Math.sin(t * 1.6);
    this.parts.torso.rotation.x += 0.008 * breath;
    this.parts.head.rotation.y += 0.012 * Math.sin(t * 0.55);
    this.parts.root.position.y += 0.003 * breath;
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
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m && materials.add(m));
    });
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    this.group.removeFromParent();
  }
}
