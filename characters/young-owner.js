import * as THREE from 'three';

// Buluh FC's young owner — the protagonist. A Roblox-style block rig with a
// soft-edged block head with no face, chunky cuboid body and a hinged upper
// torso. The messenger bag, document and brown quiff carry his identity.

const C = {
  skin: 0xf1e5d4, hair: 0x5b3a25, sweater: 0x2b3550, rib: 0x212a41,
  jeans: 0x4a6a8a, jeansDark: 0x3b5670, shoes: 0xf2f2ee, sole: 0xd8d8d2,
  leather: 0x7a4423, leatherDark: 0x4d2a13, paper: 0xf6f1e4, ink: 0x23252c,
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

// Roblox-scale skeleton shared with animations/basic-movement.js.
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

export class YoungOwnerApp {
  constructor(scene = null) {
    this.group = new THREE.Group();
    this.group.name = 'YoungOwner';
    this.group.userData.kind = 'owner';
    this.parts = {};
    this.pose = 'idle';
    this._m = {
      skin: plastic(C.skin), hair: plastic(C.hair), sweater: plastic(C.sweater), rib: plastic(C.rib),
      jeans: plastic(C.jeans), jeansDark: plastic(C.jeansDark), shoes: plastic(C.shoes),
      sole: plastic(C.sole), leather: plastic(C.leather), leatherDark: plastic(C.leatherDark),
      paper: plastic(C.paper), ink: plastic(C.ink),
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

    const hips = joint(root, 0, HIP_Y, 0);
    this.parts.hips = hips;
    put(new THREE.BoxGeometry(0.50, 0.17, 0.25), m.jeans, hips, 0, 0.01, 0);
    put(new THREE.BoxGeometry(0.51, 0.045, 0.26), m.leatherDark, hips, 0, 0.06, 0);
    put(new THREE.BoxGeometry(0.06, 0.036, 0.018), m.leather, hips, 0, 0.06, 0.131);

    const torso = joint(hips, 0, 0.08, 0);
    this.parts.torso = torso;
    const TW = 0.54, TH = 0.56, TD = 0.27;
    put(new THREE.BoxGeometry(TW, TH, TD), m.sweater, torso, 0, TH / 2, 0);
    put(new THREE.BoxGeometry(TW + 0.012, 0.06, TD + 0.012), m.rib, torso, 0, 0.02, 0);
    put(new THREE.BoxGeometry(0.32, 0.04, TD - 0.05), m.rib, torso, 0, TH - 0.015, 0);

    // Soft-edged block head with a simple Roblox face.
    const head = joint(torso, 0, TH, 0);
    this.parts.head = head;
    put(new THREE.BoxGeometry(0.16, 0.08, 0.16), m.skin, head, 0, 0, 0);
    const HW = 0.33, HH = 0.35, HD = 0.31;
    put(roundedBox(HW, HH, HD, 0.04), m.skin, head, 0, HH / 2, 0);

    // Brown hair: blocky cap, back panel, forehead fringe and a swept quiff.
    put(new THREE.BoxGeometry(HW + 0.02, 0.06, HD + 0.01), m.hair, head, 0, HH - 0.005, -0.005);
    put(new THREE.BoxGeometry(HW + 0.02, 0.26, 0.04), m.hair, head, 0, HH * 0.6, -HD / 2 - 0.02);
    put(new THREE.BoxGeometry(HW + 0.004, 0.07, 0.04), m.hair, head, 0, HH - 0.055, HD / 2 - 0.005);
    const quiff = put(new THREE.BoxGeometry(0.22, 0.10, 0.11), m.hair, head, 0.05, HH - 0.01, 0.09);
    quiff.rotation.z = -0.20;

    // Cross-body messenger bag: the document is his signature, never put down.
    put(new THREE.BoxGeometry(0.26, 0.18, 0.10), m.leather, torso, 0.16, 0.06, TD / 2 + 0.05);
    put(new THREE.BoxGeometry(0.27, 0.05, 0.11), m.leatherDark, torso, 0.16, 0.13, TD / 2 + 0.05);
    const strap = put(new THREE.BoxGeometry(0.035, 0.60, 0.014), m.leatherDark, torso, 0, 0.28, TD / 2 + 0.006);
    strap.rotation.z = 0.60;

    const AW = 0.22;
    for (const side of [-1, 1]) {
      const arm = joint(torso, side * (TW / 2 + AW / 2 - 0.015), 0.48, 0);
      this.parts[side < 0 ? 'leftArm' : 'rightArm'] = arm;
      put(new THREE.BoxGeometry(AW, 0.28, AW), m.sweater, arm, 0, -0.14, 0);
      put(new THREE.BoxGeometry(AW + 0.015, 0.045, AW + 0.015), m.rib, arm, 0, -0.275, 0);

      const forearm = joint(arm, 0, -0.28, 0);
      this.parts[side < 0 ? 'leftForearm' : 'rightForearm'] = forearm;
      put(new THREE.BoxGeometry(0.21, 0.26, 0.21), m.sweater, forearm, 0, -0.13, 0);
      put(new THREE.BoxGeometry(0.22, 0.04, 0.22), m.rib, forearm, 0, -0.255, 0);
      put(new THREE.BoxGeometry(0.23, 0.10, 0.23), m.skin, forearm, 0, -0.31, 0);
    }

    const document = put(new THREE.BoxGeometry(0.22, 0.012, 0.16), m.paper, this.parts.rightForearm, 0, -0.39, 0.075);
    document.rotation.x = -0.45;
    put(new THREE.BoxGeometry(0.14, 0.004, 0.02), m.ink, document, 0, 0.008, -0.02);
    put(new THREE.BoxGeometry(0.10, 0.004, 0.02), m.ink, document, -0.01, 0.008, 0.025);

    const LW = 0.22;
    for (const side of [-1, 1]) {
      const leg = joint(hips, side * 0.125, 0, 0);
      this.parts[side < 0 ? 'leftLeg' : 'rightLeg'] = leg;
      put(new THREE.BoxGeometry(LW, THIGH, LW), m.jeans, leg, 0, -THIGH / 2, 0);
      put(new THREE.BoxGeometry(LW + 0.01, 0.045, LW + 0.01), m.jeansDark, leg, 0, -THIGH + 0.02, 0);

      const shin = joint(leg, 0, -THIGH, 0);
      this.parts[side < 0 ? 'leftShin' : 'rightShin'] = shin;
      put(new THREE.BoxGeometry(LW - 0.01, SHIN, LW - 0.01), m.jeans, shin, 0, -SHIN / 2, 0);
      put(new THREE.BoxGeometry(LW, 0.04, LW), m.jeansDark, shin, 0, -SHIN + 0.02, 0);

      const foot = joint(shin, 0, -SHIN, 0);
      this.parts[side < 0 ? 'leftFoot' : 'rightFoot'] = foot;
      put(new THREE.BoxGeometry(LW + 0.01, 0.06, 0.27), m.shoes, foot, 0, -0.04, 0.03);
      put(new THREE.BoxGeometry(LW + 0.02, 0.02, 0.28), m.sole, foot, 0, -0.07, 0.03);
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
