import * as THREE from 'three';

// Buluh FC's modest home ground: a floodlit pitch with goals, tiered stands,
// ad boards, dugout and four floodlight towers. Standard materials for the set,
// toon characters read against it. Self-contained lighting + camera shots.

const mat = (hex, roughness = 0.85, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color: hex, roughness, metalness });

function box(parent, size, material, x = 0, y = 0, z = 0, cast = false) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function cyl(parent, rt, rb, h, material, x = 0, y = 0, z = 0, seg = 10, cast = false) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function net(parent, w, d, material, x, y, z, rotY = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d, 4, 4), material);
  m.position.set(x, y, z);
  m.rotation.y = rotY;
  parent.add(m);
  return m;
}

export class LocalSmallStadiumApp {
  constructor(scene = null) {
    this.group = new THREE.Group();
    this.group.name = 'LocalSmallStadium';
    this.ambience = { background: 0x17212f, fog: [0x17212f, 34, 90] };
    this.shots = [
      { name: 'Touchline — eye level', position: [0, 1.65, 5.6], target: [0, 1.05, 0], fov: 42 },
      { name: 'Sideline — two-shot', position: [8.6, 2.0, 4.2], target: [0, 1.1, 4.2], fov: 54 },
      { name: 'Wide — floodlit pitch', position: [0, 8, 10], target: [0, 1.0, -1], fov: 50 },
      { name: 'Technical area — coach', position: [0, 1.6, 4.2], target: [0, 1.1, 8.35], fov: 44 },
      { name: 'Goal end — low', position: [16.5, 2.4, 4.5], target: [11.5, 1.1, 0], fov: 42 },
      { name: 'Main stand — high', position: [0, 5.0, 12.4], target: [0, 1.0, -2], fov: 38 },
      { name: 'Dugout — bench', position: [5.2, 1.8, -8.0], target: [0, 1.1, 1.5], fov: 48 },
    ];
    this.marks = [
      { name: 'Centre circle', position: [0, 0], rotationY: 0 },
      { name: 'Technical area', position: [0, 8.35], rotationY: Math.PI },
      { name: 'Right wing', position: [6.5, -1.5], rotationY: Math.PI / 2 },
      { name: 'Left wing', position: [-6.5, 4.0], rotationY: -Math.PI / 2 },
      { name: 'Goalmouth', position: [-10.8, 0], rotationY: Math.PI / 2 },
    ];

    this._m = {
      grassA: mat(0x32743c), grassB: mat(0x2b6634), line: mat(0xf1f1e6, 0.75),
      ground: mat(0x5d594d), concrete: mat(0x596069, 0.95), seatA: mat(0x2b3550),
      seatB: mat(0xde1326), roof: mat(0x303742, 0.7, 0.15), steel: mat(0x8e959d, 0.45, 0.5),
      boardRed: mat(0x8f1f2a), boardWhite: mat(0xe8e4dc), boardNavy: mat(0x26324a),
      goal: mat(0xf4f4ee, 0.4), club: mat(0xb9b2a3), clubDark: mat(0x5f5a4f),
      window: new THREE.MeshBasicMaterial({ color: 0xffd9a0 }),
      lamp: new THREE.MeshBasicMaterial({ color: 0xfff1c9 }),
      flag: mat(0xde1326),
      crowd: [mat(0xde1326), mat(0x2b3550), mat(0xd9a441), mat(0xd8d2c4), mat(0x3f6b4a), mat(0x7a4423)],
    };
    this._netMat = new THREE.MeshBasicMaterial({
      color: 0xe8e8e8, wireframe: true, transparent: true, opacity: 0.38, side: THREE.DoubleSide,
    });
    this._build();
    if (scene) this.mount(scene);
  }

  _build() {
    const m = this._m, g = this.group;

    box(g, [42, 0.20, 32], m.ground, 0, -0.15, 0);

    // Mown stripes: eight bands across a 24 x 16 pitch.
    for (let i = 0; i < 8; i++) {
      box(g, [3, 0.05, 16], i % 2 ? m.grassB : m.grassA, -10.5 + i * 3, -0.025, 0);
    }

    const lineY = 0.006;
    for (const z of [-8, 8]) box(g, [24, 0.012, 0.10], m.line, 0, lineY, z);
    for (const x of [-12, 0, 12]) box(g, [0.10, 0.012, 16], m.line, x, lineY, 0);
    const circle = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.045, 6, 48), m.line);
    circle.rotation.x = Math.PI / 2;
    circle.position.set(0, lineY, 0);
    g.add(circle);
    cyl(g, 0.10, 0.10, 0.014, m.line, 0, lineY, 0, 12);

    // Penalty and six-yard boxes, both ends.
    for (const side of [-1, 1]) {
      box(g, [0.09, 0.012, 9.0], m.line, side * 7.5, lineY, 0);
      for (const z of [-4.5, 4.5]) box(g, [4.5, 0.012, 0.09], m.line, side * 9.75, lineY, z);
      box(g, [0.09, 0.012, 5.0], m.line, side * 10.2, lineY, 0);
      for (const z of [-2.5, 2.5]) box(g, [1.8, 0.012, 0.09], m.line, side * 11.1, lineY, z);
      cyl(g, 0.09, 0.09, 0.014, m.line, side * 8.8, lineY, 0, 12);
    }

    // Goals with wireframe nets.
    for (const side of [-1, 1]) {
      const x = side * 12;
      for (const z of [-1.9, 1.9]) {
        cyl(g, 0.05, 0.05, 1.5, m.goal, x, 0.75, z, 10, true);
      }
      box(g, [0.10, 0.10, 3.8], m.goal, x, 1.5, 0, true);
      const back = x + side * 1.3;
      box(g, [0.06, 0.06, 3.8], m.goal, back, 1.48, 0);
      net(g, 3.8, 1.5, this._netMat, back, 0.74, 0, Math.PI / 2);
      const roof = net(g, 1.3, 3.8, this._netMat, (x + back) / 2, 1.4, 0, 0);
      roof.rotation.set(-Math.PI / 2, 0, 0);
      for (const z of [-1.9, 1.9]) net(g, 1.3, 1.5, this._netMat, (x + back) / 2, 0.72, z, 0);
      for (const z of [-1.9, 1.9]) cyl(g, 0.018, 0.018, 1.48, m.goal, back, 0.74, z, 6);
    }

    // Corner flags.
    for (const x of [-11.9, 11.9]) {
      for (const z of [-7.9, 7.9]) {
        cyl(g, 0.018, 0.018, 0.95, m.line, x, 0.475, z, 6);
        box(g, [0.02, 0.18, 0.30], m.flag, x, 0.85, z + Math.sign(z) * 0.15);
      }
    }

    // Two sides of terracing; the main stand gets a roof.
    for (const side of [-1, 1]) {
      for (let row = 0; row < 4; row++) {
        const y = 0.16 + row * 0.32;
        const z = side * (9.3 + row * 1.05);
        box(g, [26, 0.32, 1.08], row === 3 ? m.seatA : m.concrete, 0, y, z, true);
        for (let i = 0; i < 12; i++) {
          if ((i + row * 3) % 5 === 0) continue;
          const x = -10.2 + i * 1.85;
          box(g, [0.26, 0.34, 0.22], m.crowd[(i + row * 2) % m.crowd.length],
            x, y + 0.33, z + side * 0.05);
        }
      }
      box(g, [27, 0.7, 0.2], m.concrete, 0, 1.15, side * 13.6, true);

      for (let i = 0; i < 10; i++) {
        const board = i % 3 === 0 ? m.boardRed : i % 3 === 1 ? m.boardWhite : m.boardNavy;
        box(g, [2.1, 0.45, 0.07], board, -9.5 + i * 2.1, 0.225, side * 8.5);
      }
    }

    // Covered main stand: four posts and a flat roof over the south terrace.
    for (const x of [-11, -3.8, 3.8, 11]) {
      cyl(g, 0.09, 0.11, 3.5, m.steel, x, 1.75, 13.3, 8, true);
    }
    box(g, [28, 0.18, 4.8], m.roof, 0, 3.45, 11.5, true);
    box(g, [28, 0.14, 0.3], m.roof, 0, 3.3, 13.85, true);
    // Warm strips under the main-stand roof lift the technical area at night.
    for (const x of [-6, 6]) {
      box(g, [1.2, 0.05, 0.14], m.lamp, x, 3.32, 9.5);
      const practical = new THREE.PointLight(0xffd9a0, 11, 11, 2);
      practical.position.set(x, 3.15, 9.5);
      g.add(practical);
    }

    // Dugout and bench on the far touchline.
    box(g, [2.6, 0.08, 0.9], m.roof, 4.2, 1.75, -8.65, true);
    for (const x of [3.1, 5.3]) {
      for (const z of [-8.95, -8.35]) cyl(g, 0.035, 0.035, 1.7, m.steel, x, 0.85, z, 6);
    }
    box(g, [2.2, 0.08, 0.42], m.seatA, 4.2, 0.46, -8.65);
    for (const x of [3.3, 5.1]) box(g, [0.08, 0.44, 0.36], m.steel, x, 0.22, -8.65);

    // Four floodlight towers.
    for (const x of [-15.5, 15.5]) {
      for (const z of [-12.5, 12.5]) {
        cyl(g, 0.13, 0.18, 7.6, m.steel, x, 3.8, z, 10, true);
        box(g, [1.05, 0.62, 0.16], m.roof, x, 7.9, z, true);
        for (let i = 0; i < 4; i++) {
          box(g, [0.20, 0.16, 0.05], m.lamp,
            x - 0.36 + (i % 2) * 0.72, 7.78 + Math.floor(i / 2) * 0.24, z + Math.sign(z) * -0.12);
        }
        const light = new THREE.PointLight(0xffd9a0, 30, 24, 2);
        light.position.set(x, 7.7, z);
        g.add(light);
      }
    }

    // Low clubhouse behind the north terrace.
    box(g, [11, 2.6, 3.2], m.club, 0, 1.3, -16.5, true);
    box(g, [11.8, 0.25, 3.9], m.roof, 0, 2.7, -16.5, true);
    box(g, [7.2, 0.55, 0.08], m.window, 0, 1.5, -14.85);

    // The scene carries its own lights so it looks the same anywhere.
    const hemi = new THREE.HemisphereLight(0x8aa4c8, 0x2b3a2a, 0.55);
    g.add(hemi);
    const key = new THREE.DirectionalLight(0xffe2b8, 2.2);
    key.position.set(16, 22, 14);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -22;
    key.shadow.camera.right = 22;
    key.shadow.camera.top = 22;
    key.shadow.camera.bottom = -22;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 65;
    key.shadow.bias = -0.0004;
    g.add(key);
    const fill = new THREE.DirectionalLight(0x8fb4e0, 0.9);
    fill.position.set(-14, 9, -10);
    g.add(fill);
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
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((mm) => mm && materials.add(mm));
    });
    geometries.forEach((gg) => gg.dispose());
    materials.forEach((mm) => mm.dispose());
    this.group.removeFromParent();
  }
}
