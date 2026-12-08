import * as THREE from 'three';

// Buluh FC's coach — the mentor. Same human-scale, hinged rig as the owner but
// broader through the shoulders and chest, with a full tracksuit, side stripes
// and the orange whistle on its lanyard. Faceless by design.

const C = {
  skin: 0xf1e5d4, hair: 0x2a2018, grey: 0x8d8b86, tracksuit: 0x2c364c,
  rib: 0x1b2230, stripe: 0xe8e4dc, polo: 0xffffff, whistle: 0xf27d31,
  shoes: 0x1e2536, sole: 0xe8e4dc, outline: 0x17181c,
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

const JOINTS = [
  'head', 'torso', 'hips', 'leftArm', 'rightArm', 'leftForearm', 'rightForearm',
  'leftLeg', 'rightLeg', 'leftShin', 'rightShin', 'leftFoot', 'rightFoot',
];
const ZERO = [0, 0, 0];
const HIP_Y = 0.92, THIGH = 0.40, SHIN = 0.40, ANKLE = 0.12;

const STANCE = {
  head: [0, 0, 0], torso: [0, 0, 0], hips: [0, 0, 0],
  leftArm: [0.02, 0, -0.12], rightArm: [0.02, 0, 0.12],
  leftForearm: [-0.10, 0, -0.02], rightForearm: [-0.10, 0, 0.02],
  leftLeg: [0, 0, 0], rightLeg: [0, 0, 0],
  leftShin: [0.035, 0, 0], rightShin: [0.035, 0, 0],
  leftFoot: [-0.035, 0, 0], rightFoot: [-0.035, 0, 0],
};

const POSES = {
  idle: STANCE,
  walk: {
    ...STANCE,
    leftLeg: [0.44, 0, 0], rightLeg: [-0.42, 0, 0],
    leftShin: [0.08, 0, 0], rightShin: [0.52, 0, 0],
    leftFoot: [-0.52, 0, 0], rightFoot: [-0.10, 0, 0],
    leftArm: [-0.38, 0, -0.12], rightArm: [0.36, 0, 0.12],
    leftForearm: [-0.22, 0, -0.02], rightForearm: [-0.22, 0, 0.02],
    torso: [0.04, -0.05, 0],
  },
  whistle: {
    ...STANCE,
    head: [-0.04, 0.03, -0.03], torso: [0.02, 0.02, 0],
    rightArm: [-1.10, 0, 0.18], rightForearm: [-1.50, 0, -0.10],
  },
  point: {
    ...STANCE,
    head: [0.02, 0.16, 0], torso: [0, 0.16, 0], hips: [0, 0.06, 0],
    rightArm: [-1.58, 0.10, -0.06], rightForearm: [-0.05, 0, 0],
    leftArm: [0.04, 0, -0.14],
  },
  armsUp: {
    ...STANCE,
    head: [-0.16, 0, 0], torso: [-0.05, 0, 0],
    leftArm: [-2.55, 0, -0.28], rightArm: [-2.55, 0, 0.28],
    leftForearm: [-0.20, 0, -0.10], rightForearm: [-0.20, 0, 0.10],
    leftShin: [0.10, 0, 0], rightShin: [0.10, 0, 0],
    leftFoot: [-0.10, 0, 0], rightFoot: [-0.10, 0, 0],
  },
  handsClasped: {
    ...STANCE,
    leftArm: [-0.28, 0, 0.28], rightArm: [-0.28, 0, -0.28],
    leftForearm: [-1.20, 0, 0.48], rightForearm: [-1.20, 0, -0.48],
    head: [0.05, 0.03, 0],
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

export class CoachApp {
  constructor(scene = null) {
    this.group = new THREE.Group();
    this.group.name = 'Coach';
    this.group.userData.kind = 'coach';
    // Same metre-scale correction as the other rigs: ~1.7 m, a little broader.
    this.group.scale.set(1.05, 0.92, 1.05);
    this.parts = {};
    this.pose = 'idle';
    this._m = {
      skin: toon(C.skin), hair: toon(C.hair), grey: toon(C.grey),
      tracksuit: toon(C.tracksuit), rib: toon(C.rib), stripe: toon(C.stripe),
      polo: toon(C.polo), whistle: toon(C.whistle), shoes: toon(C.shoes),
      sole: toon(C.sole), outline: new THREE.MeshBasicMaterial({ color: C.outline, side: THREE.BackSide }),
    };
    this._build();
    this.setPose('idle');
    if (scene) this.mount(scene);
  }

  _build() {
    const m = this._m, g = this.group, o = m.outline;

    const root = new THREE.Group();
    root.name = 'root';
    g.add(root);
    this.parts.root = root;

    const hips = joint(root, 0, HIP_Y, 0);
    outlined(new THREE.BoxGeometry(0.34, 0.17, 0.23), m.tracksuit, hips, o, 0, 0.01, 0);
    this.parts.hips = hips;

    const torso = joint(hips, 0, 0.07, 0);
    this.parts.torso = torso;
    const TW = 0.42, TH = 0.44, TD = 0.24;
    outlined(new THREE.BoxGeometry(TW, TH, TD), m.tracksuit, torso, o, 0, 0.22, 0);
    put(new THREE.BoxGeometry(TW + 0.012, 0.06, TD + 0.012), m.rib, torso, 0, 0.02, 0);
    put(new THREE.BoxGeometry(0.18, 0.055, 0.16), m.polo, torso, 0, 0.445, 0);
    put(new THREE.BoxGeometry(0.014, 0.36, 0.012), m.rib, torso, 0, 0.22, TD / 2 + 0.006);
    put(new THREE.BoxGeometry(0.18, 0.10, 0.02), m.polo, torso, 0, 0.36, TD / 2 + 0.004);

    // Whistle lanyard: the coach's signature prop.
    put(new THREE.TorusGeometry(0.095, 0.009, 6, 22), m.whistle, torso, 0, 0.44, 0.03).rotation.x = Math.PI / 2;
    put(new THREE.BoxGeometry(0.012, 0.15, 0.008), m.whistle, torso, 0.048, 0.365, TD / 2 + 0.010).rotation.z = -0.08;
    put(new THREE.BoxGeometry(0.012, 0.15, 0.008), m.whistle, torso, -0.048, 0.365, TD / 2 + 0.010).rotation.z = 0.08;
    put(new THREE.BoxGeometry(0.075, 0.055, 0.05), m.whistle, torso, 0.052, 0.285, TD / 2 + 0.016);
    put(new THREE.CylinderGeometry(0.017, 0.017, 0.055, 8), m.whistle, torso, 0.052, 0.335, TD / 2 + 0.016);

    const head = joint(torso, 0, 0.46, 0);
    this.parts.head = head;
    outlined(new THREE.CylinderGeometry(0.070, 0.080, 0.12, 12), m.skin, head, o, 0, 0.01, 0);
    outlined(new THREE.SphereGeometry(0.210, 32, 24), m.skin, head, o, 0, 0.17, 0);
    const hair = put(new THREE.SphereGeometry(0.216, 32, 16, 0, TAU, 0, Math.PI * 0.44), m.hair, head, 0, 0.18, 0);
    hair.scale.set(1.01, 0.98, 1.01);
    put(new THREE.SphereGeometry(0.216, 24, 16, Math.PI, Math.PI, 0, Math.PI * 0.60), m.hair, head, 0, 0.18, 0);
    for (const side of [-1, 1]) {
      const temple = put(new THREE.SphereGeometry(0.040, 10, 8), m.grey, head, side * 0.195, 0.175, -0.01);
      temple.scale.set(0.55, 1.2, 0.9);
    }

    for (const side of [-1, 1]) {
      const arm = joint(torso, side * 0.235, 0.40, 0);
      this.parts[side < 0 ? 'leftArm' : 'rightArm'] = arm;
      outlined(new THREE.BoxGeometry(0.14, 0.28, 0.14), m.tracksuit, arm, o, 0, -0.14, 0);
      put(new THREE.BoxGeometry(0.014, 0.25, 0.05), m.stripe, arm, side * 0.073, -0.14, 0);
      put(new THREE.BoxGeometry(0.15, 0.05, 0.15), m.rib, arm, 0, -0.275, 0);

      const forearm = joint(arm, 0, -0.28, 0);
      this.parts[side < 0 ? 'leftForearm' : 'rightForearm'] = forearm;
      outlined(new THREE.BoxGeometry(0.125, 0.26, 0.125), m.tracksuit, forearm, o, 0, -0.13, 0);
      put(new THREE.BoxGeometry(0.012, 0.23, 0.045), m.stripe, forearm, side * 0.068, -0.13, 0);
      put(new THREE.BoxGeometry(0.135, 0.04, 0.135), m.rib, forearm, 0, -0.255, 0);
      put(new THREE.BoxGeometry(0.115, 0.10, 0.115), m.skin, forearm, 0, -0.31, 0);
    }

    for (const side of [-1, 1]) {
      const leg = joint(hips, side * 0.09, 0, 0);
      this.parts[side < 0 ? 'leftLeg' : 'rightLeg'] = leg;
      outlined(new THREE.BoxGeometry(0.16, 0.40, 0.16), m.tracksuit, leg, o, 0, -0.20, 0);
      put(new THREE.BoxGeometry(0.014, 0.37, 0.05), m.stripe, leg, side * 0.083, -0.20, 0);
      put(new THREE.BoxGeometry(0.17, 0.045, 0.17), m.rib, leg, 0, -0.385, 0);

      const shin = joint(leg, 0, -THIGH, 0);
      this.parts[side < 0 ? 'leftShin' : 'rightShin'] = shin;
      outlined(new THREE.BoxGeometry(0.15, 0.40, 0.15), m.tracksuit, shin, o, 0, -0.20, 0);
      put(new THREE.BoxGeometry(0.012, 0.37, 0.045), m.stripe, shin, side * 0.078, -0.20, 0);
      put(new THREE.BoxGeometry(0.16, 0.04, 0.16), m.rib, shin, 0, -0.385, 0);

      const foot = joint(shin, 0, -SHIN, 0);
      this.parts[side < 0 ? 'leftFoot' : 'rightFoot'] = foot;
      put(new THREE.BoxGeometry(0.16, 0.09, 0.27), m.shoes, foot, 0, -0.045, 0.055);
      put(new THREE.BoxGeometry(0.17, 0.03, 0.29), m.sole, foot, 0, -0.105, 0.055);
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
    const breath = Math.sin(t * 1.5);
    this.parts.torso.rotation.x += 0.008 * breath;
    this.parts.head.rotation.y += 0.010 * Math.sin(t * 0.6);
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
