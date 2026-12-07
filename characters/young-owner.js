import * as THREE from 'three';

// Buluh FC's young owner — the protagonist. Human-scale toon rig with a
// hinged upper body (waist → chest → head/arms) and real elbow/knee/ankle
// joints so the shared clips in ../animations/basic-movement.js can act on it.
// Faceless by design: silhouette, hair and the messenger bag carry identity.

const C = {
  skin: 0xf1e5d4, hair: 0x5b3a25, sweater: 0x2b3550, rib: 0x212a41,
  jeans: 0x4a6a8a, jeansDark: 0x3b5670, shoes: 0xf2f2ee, sole: 0xd8d8d2,
  leather: 0x7a4423, leatherDark: 0x4d2a13, paper: 0xf6f1e4, ink: 0x23252c,
  outline: 0x17181c,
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

// Skeleton dimensions shared with animations/basic-movement.js.
const HIP_Y = 0.92, THIGH = 0.40, SHIN = 0.40, ANKLE = 0.12;

const STANCE = {
  head: [0, 0, 0], torso: [0, 0, 0], hips: [0, 0, 0],
  leftArm: [0.02, 0, -0.10], rightArm: [0.02, 0, 0.10],
  leftForearm: [-0.10, 0, -0.02], rightForearm: [-0.10, 0, 0.02],
  leftLeg: [0, 0, 0], rightLeg: [0, 0, 0],
  leftShin: [0.035, 0, 0], rightShin: [0.035, 0, 0],
  leftFoot: [-0.035, 0, 0], rightFoot: [-0.035, 0, 0],
};

const POSES = {
  idle: STANCE,
  walk: {
    ...STANCE,
    leftLeg: [0.45, 0, 0], rightLeg: [-0.40, 0, 0],
    leftShin: [0.10, 0, 0], rightShin: [0.50, 0, 0],
    leftFoot: [-0.55, 0, 0], rightFoot: [-0.10, 0, 0],
    leftArm: [-0.35, 0, -0.10], rightArm: [0.32, 0, 0.10],
    leftForearm: [-0.25, 0, -0.02], rightForearm: [-0.25, 0, 0.02],
    torso: [0.04, -0.04, 0],
  },
  document: {
    ...STANCE,
    head: [0.18, 0.04, 0], torso: [0.02, 0.02, 0],
    rightArm: [-0.55, 0, 0.30], rightForearm: [-0.95, 0, 0.15],
  },
  think: {
    ...STANCE,
    head: [0.12, 0.14, -0.08], torso: [0.02, 0.03, -0.02],
    rightArm: [-0.42, 0.05, 0.16], rightForearm: [-1.95, 0, 0.16],
    leftArm: [-0.12, 0, -0.06], leftForearm: [-0.45, 0, -0.12],
  },
  point: {
    ...STANCE,
    head: [0, 0.16, 0.01], torso: [0, 0.14, 0], hips: [0, 0.05, 0],
    rightArm: [-1.55, 0.10, -0.05], rightForearm: [-0.05, 0, 0],
  },
  handshake: {
    ...STANCE,
    head: [0.05, -0.02, 0], torso: [0.04, -0.03, 0],
    rightArm: [-0.90, 0.02, 0.06], rightForearm: [-0.62, 0, 0.05],
  },
  dejected: {
    ...STANCE,
    head: [0.34, 0.04, 0.02], torso: [0.17, 0, 0],
    leftArm: [-0.16, 0, -0.05], rightArm: [-0.16, 0, 0.05],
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

export class YoungOwnerApp {
  constructor(scene = null) {
    this.group = new THREE.Group();
    this.group.name = 'YoungOwner';
    this.group.userData.kind = 'owner';
    this.parts = {};
    this.pose = 'idle';
    this._m = {
      skin: toon(C.skin), hair: toon(C.hair), sweater: toon(C.sweater), rib: toon(C.rib),
      jeans: toon(C.jeans), jeansDark: toon(C.jeansDark), shoes: toon(C.shoes),
      sole: toon(C.sole), leather: toon(C.leather), leatherDark: toon(C.leatherDark),
      paper: toon(C.paper), ink: toon(C.ink),
      outline: new THREE.MeshBasicMaterial({ color: C.outline, side: THREE.BackSide }),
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
    outlined(new THREE.CylinderGeometry(0.165, 0.150, 0.17, 14), m.jeans, hips, o, 0, 0.01, 0);
    this.parts.hips = hips;

    // Waist pivot: everything above the hips follows torso lean and twist.
    const torso = joint(hips, 0, 0.07, 0);
    this.parts.torso = torso;
    outlined(new THREE.CylinderGeometry(0.190, 0.170, 0.44, 16), m.sweater, torso, o, 0, 0.22, 0);
    put(new THREE.CylinderGeometry(0.178, 0.178, 0.06, 16), m.rib, torso, 0, 0.02, 0);
    put(new THREE.TorusGeometry(0.082, 0.024, 8, 18), m.rib, torso, 0, 0.455, 0).rotation.x = Math.PI / 2;

    // Head on a short neck; no face on purpose.
    const head = joint(torso, 0, 0.46, 0);
    this.parts.head = head;
    outlined(new THREE.CylinderGeometry(0.066, 0.075, 0.12, 12), m.skin, head, o, 0, 0.01, 0);
    outlined(new THREE.SphereGeometry(0.205, 24, 18), m.skin, head, o, 0, 0.17, 0);
    // Cap on top, hair down the back only, so the blank face reads as the front.
    const hair = put(new THREE.SphereGeometry(0.212, 20, 12, 0, TAU, 0, Math.PI * 0.44), m.hair, head, 0, 0.175, 0);
    hair.scale.set(1.02, 0.98, 1.02);
    put(new THREE.SphereGeometry(0.212, 16, 12, Math.PI, Math.PI, 0, Math.PI * 0.60), m.hair, head, 0, 0.175, 0);
    const quiff = put(new THREE.SphereGeometry(0.115, 12, 8), m.hair, head, 0.045, 0.335, 0.105);
    quiff.scale.set(1.45, 0.62, 1.05);
    quiff.rotation.z = -0.22;
    put(new THREE.SphereGeometry(0.035, 8, 6), m.hair, head, -0.185, 0.13, 0.02);

    for (const side of [-1, 1]) {
      const arm = joint(torso, side * 0.195, 0.40, 0);
      this.parts[side < 0 ? 'leftArm' : 'rightArm'] = arm;
      outlined(new THREE.CylinderGeometry(0.058, 0.050, 0.28, 12), m.sweater, arm, o, 0, -0.14, 0);
      put(new THREE.CylinderGeometry(0.060, 0.060, 0.05, 12), m.rib, arm, 0, -0.275, 0);

      const forearm = joint(arm, 0, -0.28, 0);
      this.parts[side < 0 ? 'leftForearm' : 'rightForearm'] = forearm;
      outlined(new THREE.CylinderGeometry(0.050, 0.043, 0.26, 12), m.sweater, forearm, o, 0, -0.13, 0);
      put(new THREE.CylinderGeometry(0.052, 0.052, 0.04, 12), m.rib, forearm, 0, -0.255, 0);
      put(new THREE.SphereGeometry(0.052, 12, 10), m.skin, forearm, 0, -0.285, 0.005);
    }

    // Cross-body messenger bag: the document is his signature, never put down.
    put(new THREE.BoxGeometry(0.22, 0.16, 0.09), m.leather, torso, 0.16, 0.02, 0.02);
    put(new THREE.BoxGeometry(0.23, 0.045, 0.10), m.leatherDark, torso, 0.16, 0.095, 0.02);
    const strap = put(new THREE.BoxGeometry(0.032, 0.50, 0.012), m.leatherDark, torso, 0.0, 0.21, 0.178);
    strap.rotation.z = 0.62;
    const document = put(new THREE.BoxGeometry(0.20, 0.012, 0.15), m.paper, this.parts.rightForearm, 0, -0.295, 0.055);
    document.rotation.x = -0.45;
    put(new THREE.BoxGeometry(0.13, 0.004, 0.02), m.ink, document, 0, 0.008, -0.02);

    for (const side of [-1, 1]) {
      const leg = joint(hips, side * 0.078, 0, 0);
      this.parts[side < 0 ? 'leftLeg' : 'rightLeg'] = leg;
      outlined(new THREE.CylinderGeometry(0.072, 0.060, 0.40, 12), m.jeans, leg, o, 0, -0.20, 0);
      put(new THREE.CylinderGeometry(0.062, 0.062, 0.045, 12), m.jeansDark, leg, 0, -0.385, 0);

      const shin = joint(leg, 0, -THIGH, 0);
      this.parts[side < 0 ? 'leftShin' : 'rightShin'] = shin;
      outlined(new THREE.CylinderGeometry(0.060, 0.050, 0.40, 12), m.jeans, shin, o, 0, -0.20, 0);
      put(new THREE.CylinderGeometry(0.052, 0.052, 0.04, 12), m.jeansDark, shin, 0, -0.385, 0);

      const foot = joint(shin, 0, -SHIN, 0);
      this.parts[side < 0 ? 'leftFoot' : 'rightFoot'] = foot;
      put(new THREE.BoxGeometry(0.15, 0.075, 0.26), m.shoes, foot, 0, -0.047, 0.055);
      put(new THREE.BoxGeometry(0.16, 0.03, 0.28), m.sole, foot, 0, -0.105, 0.055);
      put(new THREE.BoxGeometry(0.13, 0.018, 0.05), m.sole, foot, 0, 0.005, 0.14);
    }
  }

  setPose(name) {
    const table = POSES[name];
    if (!table) return false;
    this.pose = name;
    applyPose(this.parts, table);
    return true;
  }

  /** Standalone idle: re-applies the held pose so it can be called forever. */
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
