import * as THREE from 'three';

// Buluh FC first-team player — athletic toon rig with a striped jersey, shorts,
// hooped socks and cleats. The jersey number is built from geometry (no texture
// dependency), so any squad number survives a headless render.

const C = {
  skin: 0xf1e5d4, hair: 0x23160f, jersey: 0xde1326, stripe: 0xffffff,
  shorts: 0xde1326, socks: 0xffffff, hoops: 0xde1326, cleats: 0xf2f2ee,
  sole: 0x2b2b2b, crest: 0x3f6b4a, ink: 0x1c2230, outline: 0x17181c,
};

const toon = (hex) => new THREE.MeshToonMaterial({ color: hex });
const TAU = Math.PI * 2;

function put(geometry, material, parent, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z);
  m.castShadow = true;
  parent.add(m);
  return m;
}

function outlined(geometry, material, parent, outline, x = 0, y = 0, z = 0) {
  const m = put(geometry, material, parent, x, y, z);
  const shell = new THREE.Mesh(geometry, outline);
  shell.scale.setScalar(1.02);
  m.add(shell);
  return m;
}

function joint(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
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
const HIP_Y = 0.92, THIGH = 0.40, SHIN = 0.40, ANKLE = 0.12;

const STANCE = {
  head: [0, 0, 0], torso: [0, 0, 0], hips: [0, 0, 0],
  leftArm: [0.02, 0, -0.12], rightArm: [0.02, 0, 0.12],
  leftForearm: [-0.12, 0, -0.02], rightForearm: [-0.12, 0, 0.02],
  leftLeg: [0, 0, 0], rightLeg: [0, 0, 0],
  leftShin: [0.04, 0, 0], rightShin: [0.04, 0, 0],
  leftFoot: [-0.04, 0, 0], rightFoot: [-0.04, 0, 0],
};

const POSES = {
  idle: STANCE,
  walk: {
    ...STANCE,
    leftLeg: [0.48, 0, 0], rightLeg: [-0.44, 0, 0],
    leftShin: [0.10, 0, 0], rightShin: [0.55, 0, 0],
    leftFoot: [-0.58, 0, 0], rightFoot: [-0.11, 0, 0],
    leftArm: [-0.42, 0, -0.12], rightArm: [0.40, 0, 0.12],
    leftForearm: [-0.35, 0, -0.02], rightForearm: [-0.35, 0, 0.02],
    torso: [0.05, -0.05, 0],
  },
  run: {
    ...STANCE,
    torso: [0.18, -0.10, 0], head: [-0.08, 0.06, 0],
    leftLeg: [0.62, 0, 0], rightLeg: [-0.70, 0, 0],
    leftShin: [1.05, 0, 0], rightShin: [0.22, 0, 0],
    leftFoot: [-1.30, 0, 0], rightFoot: [0.35, 0, 0],
    leftArm: [0.86, 0, -0.16], rightArm: [-0.90, 0, 0.16],
    leftForearm: [-1.15, 0, -0.05], rightForearm: [-1.30, 0, 0.05],
  },
  pass: {
    ...STANCE,
    torso: [0.03, -0.28, 0], head: [0.02, 0.24, 0],
    rightLeg: [-0.72, 0.16, 0], rightShin: [0.30, 0, 0], rightFoot: [0.30, 0.20, 0],
    leftLeg: [0.04, 0, 0], leftShin: [0.08, 0, 0], leftFoot: [-0.12, 0, 0],
    leftArm: [-0.30, 0, -0.24], rightArm: [0.32, 0, 0.24],
    leftForearm: [-0.55, 0, -0.04], rightForearm: [-0.55, 0, 0.04],
  },
  tackle: {
    ...STANCE,
    torso: [0.42, 0.12, 0], head: [-0.16, 0.12, 0],
    rightLeg: [-0.85, 0, 0.05], rightShin: [0.55, 0, 0], rightFoot: [0.30, 0, 0],
    leftLeg: [0.30, 0, -0.05], leftShin: [0.45, 0, 0], leftFoot: [-0.65, 0, 0],
    leftArm: [0.42, 0, -0.25], rightArm: [-0.55, 0, 0.25],
    leftForearm: [-0.50, 0, -0.05], rightForearm: [-0.35, 0, 0.05],
  },
  celebrate: {
    ...STANCE,
    head: [-0.20, 0, 0], torso: [-0.06, 0, 0],
    leftArm: [-2.55, 0, -0.28], rightArm: [-2.55, 0, 0.28],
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
  constructor(scene = null, number = 7) {
    this.group = new THREE.Group();
    this.group.name = 'BuluhPlayer';
    this.group.userData.kind = 'player';
    this.group.userData.number = number;
    // Metre-scale correction shared by all three rigs: ~1.7 m and stockier.
    this.group.scale.set(1.05, 0.92, 1.05);
    this.number = number;
    this.parts = {};
    this.pose = 'idle';
    this._m = {
      skin: toon(C.skin), hair: toon(C.hair), jersey: toon(C.jersey), stripe: toon(C.stripe),
      shorts: toon(C.shorts), socks: toon(C.socks), hoops: toon(C.hoops),
      cleats: toon(C.cleats), sole: toon(C.sole), crest: toon(C.crest), ink: toon(C.ink),
      outline: new THREE.MeshBasicMaterial({ color: C.outline, side: THREE.BackSide }),
    };
    this._build(number);
    this.setPose('idle');
    if (scene) this.mount(scene);
  }

  _build(number) {
    const m = this._m, g = this.group, o = m.outline;

    const root = new THREE.Group();
    root.name = 'root';
    g.add(root);
    this.parts.root = root;

    const hips = joint(root, 0, HIP_Y, 0);
    outlined(new THREE.BoxGeometry(0.34, 0.17, 0.22), m.shorts, hips, o, 0, 0.01, 0);
    this.parts.hips = hips;

    const torso = joint(hips, 0, 0.07, 0);
    this.parts.torso = torso;

    // Boxy Roblox-style torso with geometric vertical stripes.
    const TW = 0.40, TH = 0.44, TD = 0.22, STRIPES = 12;
    outlined(new THREE.BoxGeometry(TW, TH, TD), m.jersey, torso, o, 0, 0.22, 0);
    for (let i = 1; i < STRIPES; i += 2) {
      const x = -TW / 2 + (i + 0.5) * (TW / STRIPES);
      put(new THREE.BoxGeometry(TW / STRIPES, TH - 0.012, TD + 0.012), m.stripe, torso, x, 0.22, 0);
    }
    put(new THREE.BoxGeometry(TW + 0.01, 0.055, TD + 0.01), m.jersey, torso, 0, 0.02, 0);
    put(new THREE.TorusGeometry(0.085, 0.024, 8, 18), m.stripe, torso, 0, 0.455, 0).rotation.x = Math.PI / 2;

    // Club crest and squad number, built geometrically.
    put(new THREE.BoxGeometry(0.08, 0.095, 0.012), m.crest, torso, -0.10, 0.33, TD / 2 + 0.008);
    put(new THREE.BoxGeometry(0.06, 0.014, 0.014), m.stripe, torso, -0.10, 0.355, TD / 2 + 0.009);
    // Turn the back number to face -Z and read correctly from behind.
    const digits = new THREE.Group();
    digits.position.set(0, 0.26, -TD / 2 - 0.010);
    digits.rotation.y = Math.PI;
    torso.add(digits);
    drawNumber(digits, number, m.ink, 0, 0, 0, 0.24);
    this.group.userData.number = number;

    const head = joint(torso, 0, 0.46, 0);
    this.parts.head = head;
    outlined(new THREE.CylinderGeometry(0.070, 0.080, 0.12, 12), m.skin, head, o, 0, 0.01, 0);
    outlined(new THREE.SphereGeometry(0.207, 32, 24), m.skin, head, o, 0, 0.17, 0);
    const hair = put(new THREE.SphereGeometry(0.214, 32, 16, 0, TAU, 0, Math.PI * 0.44), m.hair, head, 0, 0.18, 0);
    hair.scale.set(1.01, 0.98, 1.01);
    put(new THREE.SphereGeometry(0.214, 24, 16, Math.PI, Math.PI, 0, Math.PI * 0.60), m.hair, head, 0, 0.18, 0);
    const tuft = put(new THREE.SphereGeometry(0.085, 12, 10), m.hair, head, -0.02, 0.33, 0.075);
    tuft.scale.set(1.25, 0.52, 0.9);
    tuft.rotation.x = 0.16;

    for (const side of [-1, 1]) {
      const arm = joint(torso, side * 0.225, 0.40, 0);
      this.parts[side < 0 ? 'leftArm' : 'rightArm'] = arm;
      // Short striped sleeve, then a blocky skin arm.
      outlined(new THREE.BoxGeometry(0.13, 0.17, 0.13), m.jersey, arm, o, 0, -0.075, 0);
      put(new THREE.BoxGeometry(0.14, 0.035, 0.14), m.stripe, arm, 0, -0.165, 0);
      outlined(new THREE.BoxGeometry(0.11, 0.12, 0.11), m.skin, arm, o, 0, -0.23, 0);

      const forearm = joint(arm, 0, -0.28, 0);
      this.parts[side < 0 ? 'leftForearm' : 'rightForearm'] = forearm;
      outlined(new THREE.BoxGeometry(0.10, 0.28, 0.10), m.skin, forearm, o, 0, -0.12, 0);
      put(new THREE.BoxGeometry(0.115, 0.10, 0.115), m.skin, forearm, 0, -0.31, 0);
    }

    for (const side of [-1, 1]) {
      const leg = joint(hips, side * 0.09, 0, 0);
      this.parts[side < 0 ? 'leftLeg' : 'rightLeg'] = leg;
      outlined(new THREE.BoxGeometry(0.15, 0.40, 0.15), m.skin, leg, o, 0, -0.20, 0);
      put(new THREE.BoxGeometry(0.175, 0.24, 0.175), m.shorts, leg, 0, -0.11, 0);
      put(new THREE.BoxGeometry(0.185, 0.03, 0.185), m.stripe, leg, 0, -0.235, 0);

      const shin = joint(leg, 0, -THIGH, 0);
      this.parts[side < 0 ? 'leftShin' : 'rightShin'] = shin;
      outlined(new THREE.BoxGeometry(0.14, 0.40, 0.14), m.socks, shin, o, 0, -0.20, 0);
      for (const y of [-0.14, -0.29]) {
        put(new THREE.BoxGeometry(0.15, 0.045, 0.15), m.hoops, shin, 0, y, 0);
      }

      const foot = joint(shin, 0, -SHIN, 0);
      this.parts[side < 0 ? 'leftFoot' : 'rightFoot'] = foot;
      put(new THREE.BoxGeometry(0.16, 0.09, 0.28), m.cleats, foot, 0, -0.045, 0.06);
      put(new THREE.BoxGeometry(0.17, 0.03, 0.29), m.sole, foot, 0, -0.105, 0.06);
      for (const z of [-0.02, 0.14]) {
        for (const sx of [-0.05, 0.05]) {
          put(new THREE.CylinderGeometry(0.011, 0.008, 0.02, 6), m.sole, foot, sx, -0.118, z);
        }
      }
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
