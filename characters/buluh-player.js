import * as THREE from 'three';

// Buluh FC first-team player — classic Roblox-style block rig: a rounded block
// head with no face, chunky cuboid torso and limbs, a striped jersey,
// shorts, hooped socks and blocky cleats. The jersey number is built from
// geometry (no texture dependency), so any squad number survives a headless render.

const C = {
  skin: 0xf1e5d4, hair: 0x23160f, jersey: 0xde1326, stripe: 0xffffff,
  shorts: 0xde1326, socks: 0xffffff, hoops: 0xde1326, cleats: 0xf2f2ee,
  sole: 0x2b2b2b, crest: 0x3f6b4a, ink: 0x1c2230,
};

const plastic = (hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.72, metalness: 0 });
const TAU = Math.PI * 2;

function put(geometry, material, parent, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z);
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

// Welds coincident vertices so a rounded box shades as one smooth solid.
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

// Rounded box: each vertex is pushed onto the offset surface of the inner box.
// Gives the soft-edged block head without pulling in an examples/ addon.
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

// Seven-segment digits, drawn as thin bars on a plane. Keeps numbers readable
// without a canvas texture, which would not exist in a headless runtime.
const SEGMENTS = {
  a: [0, 0.5], b: [0.5, 0.25], c: [0.5, -0.25], d: [0, -0.5],
  e: [-0.5, -0.25], f: [-0.5, 0.25], g: [0, 0],
};
const DIGITS = {
  0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc',
  5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abfgcd',
};

function drawNumber(parent, value, material, x, y, z, height) {
  const digits = String(value).split('');
  const width = height * 0.58;
  const gap = width * 0.42;
  const total = digits.length * width + (digits.length - 1) * gap;
  let cursor = x - total / 2 + width / 2;
  const thickness = height * 0.14;
  for (const d of digits) {
    const bars = DIGITS[d] || '';
    for (const key of bars) {
      const [sx, sy] = SEGMENTS[key];
      const horizontal = key === 'a' || key === 'd' || key === 'g';
      const geo = horizontal
        ? new THREE.BoxGeometry(width, thickness, 0.008)
        : new THREE.BoxGeometry(thickness, height / 2, 0.008);
      put(geo, material, parent, cursor + sx * width, y + sy * height, z);
    }
    cursor += width + gap;
  }
}

const JOINTS = [
  'head', 'torso', 'hips', 'leftArm', 'rightArm', 'leftForearm', 'rightForearm',
  'leftLeg', 'rightLeg', 'leftShin', 'rightShin', 'leftFoot', 'rightFoot',
];
const ZERO = [0, 0, 0];

// Roblox-scale skeleton shared by characters/*.js and animations/basic-movement.js.
// 0.62 m hip height + 0.58 m torso + 0.36 m head ≈ 1.66 m before hair.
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
    leftLeg: [0.55, 0, 0], rightLeg: [-0.52, 0, 0],
    leftShin: [0.12, 0, 0], rightShin: [0.42, 0, 0],
    leftFoot: [-0.60, 0, 0], rightFoot: [-0.08, 0, 0],
    leftArm: [-0.50, 0, -0.04], rightArm: [0.48, 0, 0.04],
    leftForearm: [-0.15, 0, -0.01], rightForearm: [-0.15, 0, 0.01],
    torso: [0.03, -0.06, 0],
  },
  run: {
    ...STANCE,
    torso: [0.16, -0.08, 0], head: [-0.06, 0.05, 0],
    leftLeg: [0.80, 0, 0], rightLeg: [-0.85, 0, 0],
    leftShin: [1.05, 0, 0], rightShin: [0.35, 0, 0],
    leftFoot: [-1.50, 0, 0], rightFoot: [0.35, 0, 0],
    leftArm: [0.95, 0, -0.06], rightArm: [-1.00, 0, 0.06],
    leftForearm: [-1.25, 0, -0.03], rightForearm: [-1.35, 0, 0.03],
  },
  pass: {
    ...STANCE,
    torso: [0.03, -0.28, 0], head: [0.02, 0.24, 0],
    rightLeg: [-0.72, 0.16, 0], rightShin: [0.30, 0, 0], rightFoot: [0.30, 0.20, 0],
    leftLeg: [0.04, 0, 0], leftShin: [0.08, 0, 0], leftFoot: [-0.12, 0, 0],
    leftArm: [-0.30, 0, -0.16], rightArm: [0.32, 0, 0.16],
    leftForearm: [-0.55, 0, -0.04], rightForearm: [-0.55, 0, 0.04],
  },
  tackle: {
    ...STANCE,
    torso: [0.42, 0.12, 0], head: [-0.16, 0.12, 0],
    rightLeg: [-0.85, 0, 0.05], rightShin: [0.55, 0, 0], rightFoot: [0.30, 0, 0],
    leftLeg: [0.30, 0, -0.05], leftShin: [0.45, 0, 0], leftFoot: [-0.65, 0, 0],
    leftArm: [0.42, 0, -0.18], rightArm: [-0.55, 0, 0.18],
    leftForearm: [-0.50, 0, -0.05], rightForearm: [-0.35, 0, 0.05],
  },
  celebrate: {
    ...STANCE,
    head: [-0.20, 0, 0], torso: [-0.06, 0, 0],
    leftArm: [-2.55, 0, -0.24], rightArm: [-2.55, 0, 0.24],
    leftForearm: [-0.20, 0, -0.10], rightForearm: [-0.20, 0, 0.10],
    leftShin: [0.12, 0, 0], rightShin: [0.12, 0, 0],
    leftFoot: [-0.12, 0, 0], rightFoot: [-0.12, 0, 0],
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

export class BuluhPlayerApp {
  constructor(scene = null, number = 7, kit = null) {
    this.group = new THREE.Group();
    this.group.name = 'BuluhPlayer';
    this.group.userData.kind = 'player';
    this.group.userData.number = number;
    this.number = number;
    this.parts = {};
    this.pose = 'idle';
    // Optional kit palette override (opponent teams): any of C's colour keys.
    // Defaults keep the Buluh red/white kit exactly as before.
    const P = { ...C, ...(kit || {}) };
    this._m = {
      skin: plastic(P.skin), hair: plastic(P.hair), jersey: plastic(P.jersey),
      stripe: plastic(P.stripe), shorts: plastic(P.shorts), socks: plastic(P.socks),
      hoops: plastic(P.hoops), cleats: plastic(P.cleats), sole: plastic(P.sole),
      crest: plastic(P.crest), ink: plastic(P.ink),
    };
    this._build(number);
    this.setPose('idle');
    if (scene) this.mount(scene);
  }

  _build(number) {
    const m = this._m, g = this.group;

    const root = new THREE.Group();
    root.name = 'root';
    g.add(root);
    this.parts.root = root;

    const hips = joint(root, 0, HIP_Y, 0);
    this.parts.hips = hips;
    put(new THREE.BoxGeometry(0.52, 0.18, 0.26), m.shorts, hips, 0, 0.01, 0);

    const torso = joint(hips, 0, 0.08, 0);
    this.parts.torso = torso;

    // Roblox torso block, 0.56 x 0.58 x 0.28, with geometric vertical stripes.
    // Four wide white stripes (not six thin ones): thin sub-0.05 m strips
    // alias into moiré at distance, wide stripes hold up on a moving player.
    const TW = 0.56, TH = 0.58, TD = 0.28, STRIPES = 8;
    put(new THREE.BoxGeometry(TW, TH, TD), m.jersey, torso, 0, TH / 2, 0);
    for (let i = 1; i < STRIPES; i += 2) {
      const x = -TW / 2 + (i + 0.5) * (TW / STRIPES);
      put(new THREE.BoxGeometry(TW / STRIPES, TH - 0.02, TD + 0.014), m.stripe, torso, x, TH / 2, 0);
    }
    put(new THREE.BoxGeometry(0.30, 0.04, TD - 0.06), m.stripe, torso, 0, TH - 0.015, 0);

    // Club crest and squad number, built geometrically. number <= 0 is a
    // non-squad body (press, staff): no crest, no digits.
    if (number > 0) {
      put(new THREE.BoxGeometry(0.09, 0.11, 0.012), m.crest, torso, -0.13, 0.38, TD / 2 + 0.008);
      put(new THREE.BoxGeometry(0.065, 0.016, 0.014), m.stripe, torso, -0.13, 0.405, TD / 2 + 0.009);
      put(new THREE.BoxGeometry(0.30, 0.32, 0.008), m.stripe, torso, 0, 0.34, -TD / 2 - 0.006);
      const digits = new THREE.Group();
      // Sit 0.01 m proud of the white back panel so the digits never z-fight it.
      digits.position.set(0, 0.34, -TD / 2 - 0.024);
      digits.rotation.y = Math.PI;
      torso.add(digits);
      drawNumber(digits, number, m.ink, 0, 0, 0, 0.26);

      // Front shirt number on a small white chest plate, so players read as
      // individuals from the front broadcast angles too.
      put(new THREE.BoxGeometry(0.22, 0.22, 0.008), m.stripe, torso, 0.04, 0.40, TD / 2 + 0.010);
      const frontDigits = new THREE.Group();
      frontDigits.position.set(0.04, 0.40, TD / 2 + 0.026);
      torso.add(frontDigits);
      drawNumber(frontDigits, number, m.ink, 0, 0, 0, 0.17);
    }

    const head = joint(torso, 0, TH, 0);
    this.parts.head = head;
    put(new THREE.BoxGeometry(0.16, 0.08, 0.16), m.skin, head, 0, 0, 0);
    const HW = 0.34, HH = 0.36, HD = 0.32;
    put(roundedBox(HW, HH, HD, 0.04), m.skin, head, 0, HH / 2, 0);
    put(new THREE.BoxGeometry(HW + 0.02, 0.06, HD + 0.01), m.hair, head, 0, HH - 0.005, -0.005);
    put(new THREE.BoxGeometry(HW + 0.02, 0.26, 0.04), m.hair, head, 0, HH * 0.6, -HD / 2 - 0.02);
    for (const side of [-1, 1]) {
      put(new THREE.BoxGeometry(0.03, 0.12, 0.06), m.hair, head, side * (HW / 2 + 0.005), 0.20, -0.05);
    }

    const AW = 0.23;
    for (const side of [-1, 1]) {
      const arm = joint(torso, side * (TW / 2 + AW / 2 - 0.015), 0.50, 0);
      this.parts[side < 0 ? 'leftArm' : 'rightArm'] = arm;
      // Full striped sleeve, white cuff, then a blocky skin forearm and hand.
      put(new THREE.BoxGeometry(AW, 0.28, AW), m.jersey, arm, 0, -0.14, 0);
      put(new THREE.BoxGeometry(AW + 0.015, 0.04, AW + 0.015), m.stripe, arm, 0, -0.275, 0);

      const forearm = joint(arm, 0, -0.28, 0);
      this.parts[side < 0 ? 'leftForearm' : 'rightForearm'] = forearm;
      put(new THREE.BoxGeometry(0.22, 0.26, 0.22), m.skin, forearm, 0, -0.13, 0);
      put(new THREE.BoxGeometry(0.24, 0.10, 0.24), m.skin, forearm, 0, -0.31, 0);
    }

    const LW = 0.23;
    for (const side of [-1, 1]) {
      const leg = joint(hips, side * 0.13, 0, 0);
      this.parts[side < 0 ? 'leftLeg' : 'rightLeg'] = leg;
      put(new THREE.BoxGeometry(LW, THIGH, LW), m.skin, leg, 0, -THIGH / 2, 0);
      put(new THREE.BoxGeometry(LW + 0.01, 0.21, LW + 0.01), m.shorts, leg, 0, -0.105, 0);
      put(new THREE.BoxGeometry(LW + 0.015, 0.035, LW + 0.015), m.stripe, leg, 0, -0.21, 0);

      const shin = joint(leg, 0, -THIGH, 0);
      this.parts[side < 0 ? 'leftShin' : 'rightShin'] = shin;
      put(new THREE.BoxGeometry(LW - 0.01, SHIN, LW - 0.01), m.socks, shin, 0, -SHIN / 2, 0);
      for (const y of [-0.08, -0.18]) {
        put(new THREE.BoxGeometry(LW + 0.005, 0.045, LW + 0.005), m.hoops, shin, 0, y, 0);
      }

      const foot = joint(shin, 0, -SHIN, 0);
      this.parts[side < 0 ? 'leftFoot' : 'rightFoot'] = foot;
      put(new THREE.BoxGeometry(LW + 0.01, 0.06, 0.28), m.cleats, foot, 0, -0.04, 0.03);
      put(new THREE.BoxGeometry(LW + 0.02, 0.02, 0.29), m.sole, foot, 0, -0.07, 0.03);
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
    const breath = Math.sin(t * 1.8);
    this.parts.torso.rotation.x += 0.008 * breath;
    this.parts.head.rotation.y += 0.012 * Math.sin(t * 0.65);
    this.parts.root.position.y += 0.004 * breath;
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
