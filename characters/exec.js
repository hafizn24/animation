import * as THREE from 'three';

// Buluh FC — Executive / Media Rig (Daniel Tan, Nexus Sports; press staff).
// Strict Roblox block skeleton & pose contract preserved. Tailored navy sports
// blazer over a crisp open-collar white Oxford shirt, gold Nexus lanyard with
// metal clip & VIP photo credential pass, sports chronometer watch, Nexus
// presentation folder in rightForearm, tapered dark chinos, and brown leather
// loafers. Strictly NO briefcase, NO tie, NO glasses.

const C = {
  skin: 0xdcb894, hair: 0x19181b, blazer: 0x22314e, blazerDark: 0x162138,
  chinos: 0x22252d, chinosDark: 0x181a20, shoes: 0x3b2416, sole: 0x140d09,
  leather: 0x452d1e, leatherDark: 0x291b12, gold: 0xd8b26a, silver: 0xc2c8d0,
  paper: 0xf6f1e4, folder: 0x16294a, ink: 0x23252c,
  shirt: 0xf3f5f8, badge: 0x1e5bb8, badgeHeader: 0x9c1d29, badgeInk: 0xffffff,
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

export class ExecApp {
  constructor(scene = null) {
    this.group = new THREE.Group();
    this.group.name = 'Exec';
    this.group.userData.kind = 'exec';
    this.parts = {};
    this.pose = 'idle';
    this._m = {
      skin: plastic(C.skin, 0.74),
      hair: plastic(C.hair, 0.62),
      blazer: plastic(C.blazer, 0.66),
      blazerDark: plastic(C.blazerDark, 0.70),
      chinos: plastic(C.chinos, 0.74),
      chinosDark: plastic(C.chinosDark, 0.78),
      shoes: plastic(C.shoes, 0.42),
      sole: plastic(C.sole, 0.85),
      leather: plastic(C.leather, 0.55),
      leatherDark: plastic(C.leatherDark, 0.62),
      gold: plastic(C.gold, 0.35, 0.55),
      silver: plastic(C.silver, 0.3, 0.7),
      paper: plastic(C.paper, 0.88),
      folder: plastic(C.folder, 0.68),
      ink: plastic(C.ink, 0.6),
      shirt: plastic(C.shirt, 0.75),
      badge: plastic(C.badge, 0.55),
      badgeHeader: plastic(C.badgeHeader, 0.6),
      badgeInk: plastic(C.badgeInk, 0.8),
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

    // Pelvis + brown leather belt with brushed gold buckle
    const hips = joint(root, 0, HIP_Y, 0);
    this.parts.hips = hips;
    put(roundedBox(0.50, 0.17, 0.25, 0.02), m.chinos, hips, 0, 0.01, 0);
    put(new THREE.BoxGeometry(0.51, 0.042, 0.26), m.leather, hips, 0, 0.065, 0);
    put(new THREE.BoxGeometry(0.065, 0.046, 0.018), m.gold, hips, 0, 0.065, 0.132);

    // Smart-Casual Navy Sports Blazer Torso
    const torso = joint(hips, 0, 0.08, 0);
    this.parts.torso = torso;
    const TW = 0.54, TH = 0.56, TD = 0.27;
    put(roundedBox(TW, TH, TD, 0.025), m.blazer, torso, 0, TH / 2, 0);
    put(new THREE.BoxGeometry(TW + 0.01, 0.052, TD + 0.01), m.blazerDark, torso, 0, 0.025, 0);

    // Open-collar white Oxford shirt with relaxed V-neck skin triangle + collar wings
    put(new THREE.BoxGeometry(0.19, 0.34, 0.012), m.shirt, torso, 0, TH * 0.66, TD / 2 + 0.003);
    put(new THREE.BoxGeometry(0.065, 0.09, 0.015), m.skin, torso, 0, TH * 0.89, TD / 2 + 0.005); // Open neck V
    put(new THREE.BoxGeometry(0.085, 0.058, 0.017), m.shirt, torso, -0.068, TH * 0.91, TD / 2 + 0.008, -0.28);
    put(new THREE.BoxGeometry(0.085, 0.058, 0.017), m.shirt, torso, 0.068, TH * 0.91, TD / 2 + 0.008, 0.28);

    // Blazer notched lapels + gold Nexus lapel pin + patch pockets
    put(new THREE.BoxGeometry(0.075, 0.31, 0.015), m.blazerDark, torso, -0.115, TH * 0.66, TD / 2 + 0.009, 0.16);
    put(new THREE.BoxGeometry(0.075, 0.31, 0.015), m.blazerDark, torso, 0.115, TH * 0.66, TD / 2 + 0.009, -0.16);
    put(new THREE.BoxGeometry(0.020, 0.020, 0.02), m.gold, torso, -0.12, TH * 0.76, TD / 2 + 0.015);
    for (const px of [-0.16, 0.16]) {
      put(new THREE.BoxGeometry(0.12, 0.02, 0.012), m.blazerDark, torso, px, TH * 0.22, TD / 2 + 0.007);
    }

    // Gold Nexus Neck Lanyard (front straps + neck wrap + silver swivel clip + VIP photo pass)
    put(new THREE.BoxGeometry(0.20, 0.028, 0.018), m.gold, torso, 0, TH - 0.01, -TD / 2 - 0.006);
    put(new THREE.BoxGeometry(0.030, 0.40, 0.012), m.gold, torso, -0.068, TH * 0.64, TD / 2 + 0.013, -0.17);
    put(new THREE.BoxGeometry(0.030, 0.40, 0.012), m.gold, torso, 0.068, TH * 0.64, TD / 2 + 0.013, 0.17);
    put(new THREE.BoxGeometry(0.022, 0.032, 0.016), m.silver, torso, 0, TH * 0.45, TD / 2 + 0.016);
    // Detailed Credential Pass Card
    put(roundedBox(0.15, 0.19, 0.012, 0.005), m.badgeInk, torso, 0, TH * 0.32, TD / 2 + 0.016);
    put(new THREE.BoxGeometry(0.142, 0.042, 0.014), m.badgeHeader, torso, 0, TH * 0.385, TD / 2 + 0.017);
    put(new THREE.BoxGeometry(0.142, 0.125, 0.013), m.badge, torso, 0, TH * 0.295, TD / 2 + 0.0165);
    put(new THREE.BoxGeometry(0.046, 0.056, 0.015), m.skin, torso, -0.038, TH * 0.31, TD / 2 + 0.018); // ID photo square
    put(new THREE.BoxGeometry(0.062, 0.016, 0.015), m.badgeInk, torso, 0.026, TH * 0.325, TD / 2 + 0.018);
    put(new THREE.BoxGeometry(0.052, 0.012, 0.015), m.gold, torso, 0.022, TH * 0.295, TD / 2 + 0.018);

    // Clean Block Head + Modern Textured Side-Part Executive Hair (strictly no glasses)
    const head = joint(torso, 0, TH, 0);
    this.parts.head = head;
    put(new THREE.BoxGeometry(0.16, 0.08, 0.16), m.skin, head, 0, 0, 0);
    const HW = 0.33, HH = 0.35, HD = 0.31;
    put(roundedBox(HW, HH, HD, 0.04), m.skin, head, 0, HH / 2, 0);

    put(roundedBox(HW + 0.026, 0.075, HD + 0.02, 0.022), m.hair, head, 0, HH - 0.002, -0.004);
    put(new THREE.BoxGeometry(HW + 0.022, 0.19, 0.045), m.hair, head, 0, HH * 0.68, -HD / 2 - 0.016);
    for (const sx of [-1, 1]) {
      put(new THREE.BoxGeometry(0.022, 0.13, HD * 0.72), m.hair, head, sx * (HW / 2 + 0.005), HH * 0.78, -0.02);
    }
    put(new THREE.BoxGeometry(0.19, 0.065, 0.048), m.hair, head, -0.068, HH - 0.02, HD / 2 - 0.008, 0.08);
    put(new THREE.BoxGeometry(0.13, 0.052, 0.042), m.hair, head, 0.092, HH - 0.028, HD / 2 - 0.010, -0.06);

    // Arms + Shirt Cuffs + Sports Chronometer Watch + Nexus Presentation Folder
    const AW = 0.22;
    for (const side of [-1, 1]) {
      const arm = joint(torso, side * (TW / 2 + AW / 2 - 0.015), 0.48, 0);
      this.parts[side < 0 ? 'leftArm' : 'rightArm'] = arm;
      put(roundedBox(AW, 0.28, AW, 0.02), m.blazer, arm, 0, -0.14, 0);

      const forearm = joint(arm, 0, -0.28, 0);
      this.parts[side < 0 ? 'leftForearm' : 'rightForearm'] = forearm;
      put(roundedBox(0.21, 0.24, 0.21, 0.02), m.blazer, forearm, 0, -0.12, 0);
      put(new THREE.BoxGeometry(0.214, 0.032, 0.214), m.shirt, forearm, 0, -0.248, 0);
      if (side < 0) {
        // Metallic sports watch on left wrist
        put(new THREE.BoxGeometry(0.222, 0.026, 0.222), m.silver, forearm, 0, -0.26, 0);
        put(new THREE.BoxGeometry(0.058, 0.032, 0.016), m.blazerDark, forearm, 0, -0.26, 0.112);
      }
      put(roundedBox(0.21, 0.10, 0.21, 0.02), m.skin, forearm, 0, -0.31, 0);
    }

    // Navy & Gold Nexus Sports Presentation Folder in rightForearm
    const folder = new THREE.Group();
    folder.position.set(0, -0.39, 0.075);
    folder.rotation.x = -0.45;
    put(new THREE.BoxGeometry(0.23, 0.018, 0.17), m.folder, folder, 0, 0, 0);
    put(new THREE.BoxGeometry(0.232, 0.020, 0.022), m.gold, folder, 0, 0, -0.076); // Gold folder spine
    put(new THREE.BoxGeometry(0.21, 0.008, 0.15), m.paper, folder, 0, 0.008, 0.005);
    put(new THREE.BoxGeometry(0.13, 0.004, 0.018), m.ink, folder, 0, 0.013, -0.02);
    put(new THREE.BoxGeometry(0.09, 0.004, 0.014), m.gold, folder, -0.015, 0.013, 0.022);
    this.parts.rightForearm.add(folder);

    // Tapered Chinos & Burnished Brown Leather Loafers
    const LW = 0.22;
    for (const side of [-1, 1]) {
      const leg = joint(hips, side * 0.125, 0, 0);
      this.parts[side < 0 ? 'leftLeg' : 'rightLeg'] = leg;
      put(roundedBox(LW, THIGH, LW, 0.02), m.chinos, leg, 0, -THIGH / 2, 0);

      const shin = joint(leg, 0, -THIGH, 0);
      this.parts[side < 0 ? 'leftShin' : 'rightShin'] = shin;
      put(roundedBox(LW - 0.01, SHIN, LW - 0.01, 0.018), m.chinos, shin, 0, -SHIN / 2, 0);
      put(new THREE.BoxGeometry(LW, 0.035, LW), m.chinosDark, shin, 0, -SHIN + 0.02, 0);

      const foot = joint(shin, 0, -SHIN, 0);
      this.parts[side < 0 ? 'leftFoot' : 'rightFoot'] = foot;
      put(roundedBox(LW + 0.008, 0.062, 0.275, 0.015), m.shoes, foot, 0, -0.038, 0.032);
      put(new THREE.BoxGeometry(LW + 0.012, 0.016, 0.05), m.leatherDark, foot, 0, -0.012, 0.045); // Loafer penny strap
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
