import * as THREE from 'three';

// Buluh FC's coach — the mentor. A broader Roblox-style block rig with the same
// soft-edged head with no face, a full tracksuit with white side stripes,
// and the orange whistle on its lanyard. Grey temples carry his age.

const C = {
  skin: 0xf1e5d4, hair: 0x2a2018, grey: 0x8d8b86, tracksuit: 0x2c364c,
  rib: 0x1b2230, stripe: 0xe8e4dc, polo: 0xffffff, whistle: 0xf27d31,
  shoes: 0x1e2536, sole: 0xe8e4dc,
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
  leftArm: [0.02, 0, -0.045], rightArm: [0.02, 0, 0.045],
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
    leftShin: [0.10, 0, 0], rightShin: [0.40, 0, 0],
    leftFoot: [-0.54, 0, 0], rightFoot: [-0.08, 0, 0],
    leftArm: [-0.46, 0, -0.045], rightArm: [0.44, 0, 0.045],
    leftForearm: [-0.14, 0, -0.01], rightForearm: [-0.14, 0, 0.01],
    torso: [0.03, -0.05, 0],
  },
  whistle: {
    ...STANCE,
    head: [-0.04, 0.03, -0.03], torso: [0.02, 0.02, 0],
    rightArm: [-1.10, 0, 0.14], rightForearm: [-1.50, 0, -0.08],
  },
  point: {
    ...STANCE,
    head: [0.02, 0.16, 0], torso: [0, 0.16, 0], hips: [0, 0.06, 0],
    rightArm: [-1.58, 0.10, -0.06], rightForearm: [-0.05, 0, 0],
    leftArm: [0.04, 0, -0.05],
  },
  armsUp: {
    ...STANCE,
    head: [-0.16, 0, 0], torso: [-0.05, 0, 0],
    leftArm: [-2.55, 0, -0.24], rightArm: [-2.55, 0, 0.24],
    leftForearm: [-0.20, 0, -0.10], rightForearm: [-0.20, 0, 0.10],
    leftShin: [0.10, 0, 0], rightShin: [0.10, 0, 0],
    leftFoot: [-0.10, 0, 0], rightFoot: [-0.10, 0, 0],
  },
  handsClasped: {
    ...STANCE,
    leftArm: [-0.28, 0, 0.20], rightArm: [-0.28, 0, -0.20],
    leftForearm: [-1.20, 0, 0.44], rightForearm: [-1.20, 0, -0.44],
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
    this.parts = {};
    this.pose = 'idle';
    this._m = {
      skin: plastic(C.skin), hair: plastic(C.hair), grey: plastic(C.grey),
      tracksuit: plastic(C.tracksuit), rib: plastic(C.rib), stripe: plastic(C.stripe),
      polo: plastic(C.polo), whistle: plastic(C.whistle), shoes: plastic(C.shoes),
      sole: plastic(C.sole),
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
    put(new THREE.BoxGeometry(0.55, 0.18, 0.27), m.tracksuit, hips, 0, 0.01, 0);

    const torso = joint(hips, 0, 0.08, 0);
    this.parts.torso = torso;
    const TW = 0.60, TH = 0.58, TD = 0.30;
    put(new THREE.BoxGeometry(TW, TH, TD), m.tracksuit, torso, 0, TH / 2, 0);
    put(new THREE.BoxGeometry(TW + 0.012, 0.06, TD + 0.012), m.rib, torso, 0, 0.02, 0);
    put(new THREE.BoxGeometry(0.014, 0.46, 0.012), m.rib, torso, 0, 0.27, TD / 2 + 0.006);
    put(new THREE.BoxGeometry(0.20, 0.10, 0.02), m.polo, torso, 0, TH - 0.10, TD / 2 + 0.008);

    // Whistle lanyard: two cords from the neck down to the orange whistle.
    for (const side of [-1, 1]) {
      const cord = put(new THREE.BoxGeometry(0.012, 0.20, 0.008), m.whistle, torso, side * 0.065, TH - 0.10, TD / 2 + 0.014);
      cord.rotation.z = side * 0.14;
    }
    put(new THREE.BoxGeometry(0.09, 0.06, 0.05), m.whistle, torso, 0, TH - 0.23, TD / 2 + 0.035);
    put(new THREE.CylinderGeometry(0.018, 0.018, 0.06, 8), m.whistle, torso, 0, TH - 0.18, TD / 2 + 0.035);

    // Soft-edged block head with a simple Roblox face.
    const head = joint(torso, 0, TH, 0);
    this.parts.head = head;
    put(new THREE.BoxGeometry(0.16, 0.08, 0.16), m.skin, head, 0, 0, 0);
    const HW = 0.35, HH = 0.37, HD = 0.33;
    put(roundedBox(HW, HH, HD, 0.04), m.skin, head, 0, HH / 2, 0);
    put(new THREE.BoxGeometry(HW + 0.02, 0.06, HD + 0.01), m.hair, head, 0, HH - 0.005, -0.005);
    put(new THREE.BoxGeometry(HW + 0.02, 0.22, 0.04), m.hair, head, 0, HH * 0.6, -HD / 2 - 0.02);
    for (const side of [-1, 1]) {
      // Grey streaks in the hairline at the temples, not earpieces.
      put(new THREE.BoxGeometry(0.06, 0.062, 0.012), m.grey, head, side * 0.115, HH - 0.005, HD / 2 + 0.004);
    }

    const AW = 0.25;
    for (const side of [-1, 1]) {
      const arm = joint(torso, side * (TW / 2 + AW / 2 - 0.015), 0.50, 0);
      this.parts[side < 0 ? 'leftArm' : 'rightArm'] = arm;
      put(new THREE.BoxGeometry(AW, 0.28, AW), m.tracksuit, arm, 0, -0.14, 0);
      put(new THREE.BoxGeometry(0.014, 0.25, 0.05), m.stripe, arm, side * (AW / 2 + 0.001), -0.14, 0);
      put(new THREE.BoxGeometry(AW + 0.015, 0.05, AW + 0.015), m.rib, arm, 0, -0.275, 0);

      const forearm = joint(arm, 0, -0.28, 0);
      this.parts[side < 0 ? 'leftForearm' : 'rightForearm'] = forearm;
      put(new THREE.BoxGeometry(0.24, 0.26, 0.24), m.tracksuit, forearm, 0, -0.13, 0);
      put(new THREE.BoxGeometry(0.012, 0.23, 0.045), m.stripe, forearm, side * 0.121, -0.13, 0);
      put(new THREE.BoxGeometry(0.25, 0.04, 0.25), m.rib, forearm, 0, -0.255, 0);
      put(new THREE.BoxGeometry(0.25, 0.10, 0.25), m.skin, forearm, 0, -0.31, 0);
    }

    const LW = 0.24;
    for (const side of [-1, 1]) {
      const leg = joint(hips, side * 0.135, 0, 0);
      this.parts[side < 0 ? 'leftLeg' : 'rightLeg'] = leg;
      put(new THREE.BoxGeometry(LW, THIGH, LW), m.tracksuit, leg, 0, -THIGH / 2, 0);
      put(new THREE.BoxGeometry(0.014, 0.25, 0.05), m.stripe, leg, side * (LW / 2 + 0.001), -THIGH / 2, 0);
      put(new THREE.BoxGeometry(LW + 0.01, 0.045, LW + 0.01), m.rib, leg, 0, -THIGH + 0.02, 0);

      const shin = joint(leg, 0, -THIGH, 0);
      this.parts[side < 0 ? 'leftShin' : 'rightShin'] = shin;
      put(new THREE.BoxGeometry(LW - 0.01, SHIN, LW - 0.01), m.tracksuit, shin, 0, -SHIN / 2, 0);
      put(new THREE.BoxGeometry(0.012, 0.23, 0.045), m.stripe, shin, side * 0.116, -SHIN / 2, 0);
      put(new THREE.BoxGeometry(LW, 0.04, LW), m.rib, shin, 0, -SHIN + 0.02, 0);

      const foot = joint(shin, 0, -SHIN, 0);
      this.parts[side < 0 ? 'leftFoot' : 'rightFoot'] = foot;
      put(new THREE.BoxGeometry(LW, 0.06, 0.28), m.shoes, foot, 0, -0.04, 0.03);
      put(new THREE.BoxGeometry(LW + 0.01, 0.02, 0.29), m.sole, foot, 0, -0.07, 0.03);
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
