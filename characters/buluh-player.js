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
  shell.scale.setScalar(1.055);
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
    outlined(new THREE.CylinderGeometry(0.170, 0.155, 0.17, 14), m.shorts, hips, o, 0, 0.01, 0);
    this.parts.hips = hips;

    const torso = joint(hips, 0, 0.07, 0);
    this.parts.torso = torso;

    // Twelve jersey sectors give true vertical stripes rather than flat decals.
    const R_TOP = 0.196, R_BOT = 0.174, H = 0.44, STRIPES = 12;
    for (let i = 0; i < STRIPES; i++) {
      const sector = new THREE.CylinderGeometry(
        R_TOP, R_BOT, H, 2, 1, false, (i / STRIPES) * TAU, TAU / STRIPES,
      );
      put(sector, i % 2 === 0 ? m.jersey : m.stripe, torso, 0, 0.22, 0);
    }
    const hull = new THREE.Mesh(new THREE.CylinderGeometry(R_TOP * 1.03, R_BOT * 1.03, H, 18), o);
    hull.position.set(0, 0.22, 0);
    torso.add(hull);
    put(new THREE.CylinderGeometry(0.180, 0.180, 0.055, 16), m.jersey, torso, 0, 0.02, 0);
    put(new THREE.TorusGeometry(0.085, 0.024, 8, 18), m.stripe, torso, 0, 0.455, 0).rotation.x = Math.PI / 2;

    // Club crest and squad number, built geometrically.
    put(new THREE.BoxGeometry(0.08, 0.095, 0.012), m.crest, torso, -0.10, 0.33, 0.188);
    put(new THREE.BoxGeometry(0.06, 0.014, 0.014), m.stripe, torso, -0.10, 0.355, 0.190);
    // Turn the back number to face -Z and read correctly from behind.
    const digits = new THREE.Group();
    digits.position.set(0, 0.26, -0.208);
    digits.rotation.y = Math.PI;
    torso.add(digits);
    drawNumber(digits, number, m.ink, 0, 0, 0, 0.24);
    this.group.userData.number = number;

    const head = joint(torso, 0, 0.46, 0);
    this.parts.head = head;
    outlined(new THREE.CylinderGeometry(0.070, 0.080, 0.12, 12), m.skin, head, o, 0, 0.01, 0);
    outlined(new THREE.SphereGeometry(0.207, 24, 18), m.skin, head, o, 0, 0.17, 0);
    const hair = put(new THREE.SphereGeometry(0.214, 20, 12, 0, TAU, 0, Math.PI * 0.44), m.hair, head, 0, 0.18, 0);
    hair.scale.set(1.01, 0.98, 1.01);
    put(new THREE.SphereGeometry(0.214, 16, 12, Math.PI, Math.PI, 0, Math.PI * 0.60), m.hair, head, 0, 0.18, 0);
    const tuft = put(new THREE.SphereGeometry(0.085, 10, 8), m.hair, head, -0.02, 0.335, 0.07);
    tuft.scale.set(1.25, 0.55, 0.9);

    for (const side of [-1, 1]) {
      const arm = joint(torso, side * 0.205, 0.40, 0);
      this.parts[side < 0 ? 'leftArm' : 'rightArm'] = arm;
      outlined(new THREE.CylinderGeometry(0.062, 0.052, 0.18, 12), m.jersey, arm, o, 0, -0.09, 0);
      put(new THREE.CylinderGeometry(0.064, 0.064, 0.045, 12), m.stripe, arm, 0, -0.175, 0);
      outlined(new THREE.CylinderGeometry(0.050, 0.043, 0.10, 12), m.skin, arm, o, 0, -0.23, 0);

      const forearm = joint(arm, 0, -0.28, 0);
      this.parts[side < 0 ? 'leftForearm' : 'rightForearm'] = forearm;
      outlined(new THREE.CylinderGeometry(0.047, 0.038, 0.26, 12), m.skin, forearm, o, 0, -0.13, 0);
      put(new THREE.SphereGeometry(0.049, 12, 10), m.skin, forearm, 0, -0.285, 0.005);
    }

    for (const side of [-1, 1]) {
      const leg = joint(hips, side * 0.086, 0, 0);
      this.parts[side < 0 ? 'leftLeg' : 'rightLeg'] = leg;
      outlined(new THREE.CylinderGeometry(0.073, 0.058, 0.40, 12), m.skin, leg, o, 0, -0.20, 0);
      put(new THREE.CylinderGeometry(0.088, 0.076, 0.235, 12), m.shorts, leg, 0, -0.12, 0);
      put(new THREE.CylinderGeometry(0.090, 0.090, 0.03, 12), m.stripe, leg, 0, -0.235, 0);

      const shin = joint(leg, 0, -THIGH, 0);
      this.parts[side < 0 ? 'leftShin' : 'rightShin'] = shin;
      outlined(new THREE.CylinderGeometry(0.062, 0.050, 0.40, 12), m.socks, shin, o, 0, -0.20, 0);
      for (const y of [-0.14, -0.29]) {
        put(new THREE.TorusGeometry(0.058, 0.014, 6, 16), m.hoops, shin, 0, y, 0).rotation.x = Math.PI / 2;
      }

      const foot = joint(shin, 0, -SHIN, 0);
      this.parts[side < 0 ? 'leftFoot' : 'rightFoot'] = foot;
      put(new THREE.BoxGeometry(0.15, 0.07, 0.27), m.cleats, foot, 0, -0.048, 0.06);
      put(new THREE.BoxGeometry(0.16, 0.03, 0.28), m.sole, foot, 0, -0.105, 0.06);
      for (const z of [-0.02, 0.14]) {
        for (const sx of [-0.045, 0.045]) {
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
