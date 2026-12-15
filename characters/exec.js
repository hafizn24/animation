import * as THREE from 'three';

// Buluh FC — the executive / media rig (Daniel Tan, Nexus Sports; press staff).
// Same Roblox block skeleton and clip/pose contract as the other rigs, dressed
// for the boardroom: navy blazer, open-collar shirt, gold Nexus lanyard with a
// photo badge, and a folder hand prop. No briefcase, no tie, no glasses.

const C = {
  skin: 0xdcb894, hair: 0x1b1a1c, sweater: 0x24324f, rib: 0x18233a,
  jeans: 0x23262e, jeansDark: 0x191b21, shoes: 0x2b1d14, sole: 0x120c08,
  leather: 0x3a2b20, leatherDark: 0x241a12, paper: 0xf6f1e4, ink: 0x23252c,
  shirt: 0xf1f3f7, tie: 0xd8b26a, glass: 0x11131a,
  lanyard: 0xd8b26a, badge: 0x2f6fd0, badgeInk: 0xffffff,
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

export class ExecApp {
  constructor(scene = null) {
    this.group = new THREE.Group();
    this.group.name = 'Exec';
    this.group.userData.kind = 'exec';
    this.parts = {};
    this.pose = 'idle';
    this._m = {
      skin: plastic(C.skin), hair: plastic(C.hair), sweater: plastic(C.sweater), rib: plastic(C.rib),
      jeans: plastic(C.jeans), jeansDark: plastic(C.jeansDark), shoes: plastic(C.shoes),
      sole: plastic(C.sole), leather: plastic(C.leather), leatherDark: plastic(C.leatherDark),
      paper: plastic(C.paper), ink: plastic(C.ink), shirt: plastic(C.shirt), tie: plastic(C.tie),
      glass: plastic(C.glass), lanyard: plastic(C.lanyard), badge: plastic(C.badge),
      badgeInk: plastic(C.badgeInk),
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
    // Open-collar shirt, blazer lapels and the gold Nexus lanyard with badge.
    put(new THREE.BoxGeometry(0.19, 0.30, 0.012), m.shirt, torso, 0, TH * 0.66, TD / 2 + 0.002);
    put(new THREE.BoxGeometry(0.07, 0.26, 0.014), m.rib, torso, -0.12, TH * 0.66, TD / 2 + 0.008);
    put(new THREE.BoxGeometry(0.07, 0.26, 0.014), m.rib, torso, 0.12, TH * 0.66, TD / 2 + 0.008);
    const strapL = put(new THREE.BoxGeometry(0.032, 0.42, 0.012), m.lanyard, torso, -0.075, TH * 0.62, TD / 2 + 0.014);
    strapL.rotation.z = -0.16;
    const strapR = put(new THREE.BoxGeometry(0.032, 0.42, 0.012), m.lanyard, torso, 0.075, TH * 0.62, TD / 2 + 0.014);
    strapR.rotation.z = 0.16;
    put(new THREE.BoxGeometry(0.17, 0.12, 0.014), m.badge, torso, 0, TH * 0.43, TD / 2 + 0.016);
    put(new THREE.BoxGeometry(0.12, 0.025, 0.004), m.badgeInk, torso, 0, TH * 0.46, TD / 2 + 0.024);
    put(new THREE.BoxGeometry(0.09, 0.012, 0.004), m.badgeInk, torso, 0, TH * 0.425, TD / 2 + 0.024);

    // Soft-edged block head with a simple Roblox face.
    const head = joint(torso, 0, TH, 0);
    this.parts.head = head;
    put(new THREE.BoxGeometry(0.16, 0.08, 0.16), m.skin, head, 0, 0, 0);
    const HW = 0.33, HH = 0.35, HD = 0.31;
    put(roundedBox(HW, HH, HD, 0.04), m.skin, head, 0, HH / 2, 0);

    // Short side-part hair with a neat back piece.
    put(new THREE.BoxGeometry(HW + 0.02, 0.06, HD + 0.01), m.hair, head, 0, HH - 0.005, -0.005);
    put(new THREE.BoxGeometry(HW + 0.02, 0.16, 0.04), m.hair, head, 0, HH * 0.72, -HD / 2 - 0.02);
    put(new THREE.BoxGeometry(0.18, 0.075, 0.05), m.hair, head, -0.075, HH - 0.03, HD / 2 - 0.01);
    put(new THREE.BoxGeometry(0.14, 0.07, 0.045), m.hair, head, 0.09, HH - 0.025, HD / 2 - 0.012);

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
