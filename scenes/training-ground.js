import * as THREE from 'three';
import { mat, box, cyl, panel, makeCanvasTexture } from './_kit.js';

// Buluh FC training ground (open air, morning). A grassroots mown practice
// pitch with worn drill patches, portable wheeled goals (with properly oriented
// nets), agility ladder, slalom poles, cones, bib rack, orange Igloo water
// cooler, chain-link perimeter fence, zinc kit shed, and tropical tree line.

function portableGoalNet(parent, gz, dir, material, width = 5.2, height = 1.95) {
  const pts = [];
  const halfW = width / 2;
  const topD = 0.65, botD = 1.45;
  const cols = 16, rows = 7;

  // Back & top grid spanning x = -halfW..+halfW, extending in z by dir
  for (let i = 0; i <= cols; i++) {
    const x = -halfW + (i / cols) * width;
    pts.push(x, height, gz, x, height, gz + dir * topD);
    pts.push(x, 0, gz + dir * botD, x, height, gz + dir * topD);
  }
  for (let j = 0; j <= rows; j++) {
    const t = j / rows;
    const y = t * height;
    const zBack = gz + dir * (botD + (topD - botD) * t);
    pts.push(-halfW, y, zBack, halfW, y, zBack);
    pts.push(-halfW, y, gz, -halfW, y, zBack);
    pts.push(halfW, y, gz, halfW, y, zBack);
  }
  for (let k = 1; k <= 4; k++) {
    const u = k / 4;
    const zTop = gz + dir * u * topD;
    const zBot = gz + dir * u * botD;
    if (k < 4) pts.push(-halfW, height, zTop, halfW, height, zTop);
    pts.push(-halfW, 0, zBot, -halfW, height, zTop);
    pts.push(halfW, 0, zBot, halfW, height, zTop);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const net = new THREE.LineSegments(geo, material);
  parent.add(net);
}

function cone(parent, material, baseMat, x, z, s = 1) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(s);
  box(g, [0.28, 0.025, 0.28], baseMat, 0, 0.015, 0, true);
  cyl(g, 0.028, 0.11, 0.34, material, 0, 0.19, 0, 10, true);
  parent.add(g);
}

function saucerDisc(parent, material, x, z) {
  cyl(parent, 0.045, 0.105, 0.045, material, x, 0.024, z, 12, true);
}

export class TrainingGroundApp {
  constructor(scene = null, opts = {}) {
    this.group = new THREE.Group();
    this.group.name = 'TrainingGround';
    this._opts = opts;
    this.ambience = { background: 0x9dc4e4, fog: [0xc2daea, 55, 165] };

    this.shots = [
      { name: 'Wide — from the touchline', position: [0, 2.7, 13.4], target: [0, 1.05, 0], fov: 46 },
      { name: 'Low — pitch level', position: [4.8, 0.95, 6.8], target: [0.6, 1.0, 0.5], fov: 44 },
      { name: 'Two-shot — near the cones', position: [-3.5, 1.6, 4.8], target: [0.7, 1.15, 0.7], fov: 40 },
      { name: 'Behind the goal', position: [1.5, 1.85, -10.8], target: [0, 1.1, 1.0], fov: 44 },
      { name: 'Medium — centre', position: [0.9, 1.6, 3.6], target: [0, 1.3, 0.1], fov: 38 },
      { name: 'High — training drill', position: [8.4, 5.8, 9.6], target: [0, 0.8, 0], fov: 46 },
    ];

    this.marks = [
      { name: 'Centre', position: [0, 0], rotationY: 0 },
      { name: 'Cones', position: [2.5, 1.6], rotationY: -0.4 },
      { name: 'Coach spot', position: [-2.1, 2.6], rotationY: 0.4 },
      { name: 'Sideline', position: [-5.6, 3.8], rotationY: 1.1 },
      { name: 'Goal', position: [0, -7.8], rotationY: 0 },
      { name: 'Right corner', position: [6.0, -3.2], rotationY: -0.7 },
    ];

    this._m = this._createMaterials();
    this._build();
    if (opts.morning) this._applyMorning();
    if (scene) this.mount(scene);
  }

  _createMaterials() {
    const turfTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
      const bands = 10;
      for (let i = 0; i < bands; i++) {
        ctx.fillStyle = i % 2 ? '#3d7a34' : '#48893c';
        ctx.fillRect(0, (i / bands) * h, w, h / bands);
      }
      // Subtle grassroots wear speckles & sandy patches
      for (let i = 0; i < 650; i++) {
        ctx.fillStyle = i % 5 === 0 ? 'rgba(110,92,62,0.16)' : 'rgba(26,56,22,0.15)';
        ctx.fillRect((i * 97) % w, (i * 53) % h, 4, 3);
      }
    }, 0x3d7a34);
    turfTex.wrapS = turfTex.wrapT = THREE.RepeatWrapping;
    turfTex.repeat.set(3, 2);

    const zincTex = makeCanvasTexture(256, 128, (ctx, w, h) => {
      ctx.fillStyle = '#6c737a';
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 12) {
        ctx.fillStyle = x % 24 === 0 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.12)';
        ctx.fillRect(x, 0, 6, h);
      }
    }, 0x6c737a);
    zincTex.wrapS = zincTex.wrapT = THREE.RepeatWrapping;
    zincTex.repeat.set(4, 2);

    const bannerTex = makeCanvasTexture(512, 128, (ctx, w, h) => {
      ctx.fillStyle = '#8e1d26';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#ebd086';
      ctx.lineWidth = 6;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#f6f1e6';
      ctx.font = 'bold 44px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PADANG LATIHAN BULUH FC', w / 2, 78);
    }, 0x8e1d26);

    return {
      turf: new THREE.MeshStandardMaterial({ map: turfTex, roughness: 0.94 }),
      grassEdge: mat(0x36652d, 0.96),
      mud: mat(0x69563e, 0.98),
      cinder: mat(0x6e685c, 0.96),
      line: mat(0xf0efe6, 0.88),
      cone: mat(0xf06e18, 0.65),
      coneBase: mat(0x22252a, 0.85),
      discYellow: mat(0xf4ca2f, 0.7),
      discBlue: mat(0x2868b8, 0.7),
      post: mat(0xf4f3ee, 0.42, 0.2),
      net: new THREE.LineBasicMaterial({ color: 0xf0efe8, transparent: true, opacity: 0.52 }),
      fenceMesh: new THREE.LineBasicMaterial({ color: 0x8b9298, transparent: true, opacity: 0.24 }),
      steel: mat(0x889098, 0.48, 0.55),
      steelDark: mat(0x2a2f36, 0.6, 0.4),
      bib: mat(0xf2c230, 0.88),
      bibAlt: mat(0xf06e18, 0.88),
      crate: mat(0x22529c, 0.78),
      cooler: mat(0xd95824, 0.65),
      bottle: new THREE.MeshStandardMaterial({ color: 0xcfe8f5, roughness: 0.28, transparent: true, opacity: 0.78 }),
      ball: mat(0xf5f2e8, 0.58),
      ballPatch: mat(0x1e2430, 0.7),
      trunk: mat(0x583f27, 0.95),
      bamboo: mat(0x4e6e38, 0.82),
      leaf: mat(0x2d6833, 0.9),
      leafLight: mat(0x3d7c3f, 0.88),
      fence: mat(0x767c82, 0.55, 0.45),
      concrete: mat(0x9a968c, 0.94),
      block: mat(0xd8d0be, 0.92),
      roof: mat(0x7c2b24, 0.84),
      zinc: new THREE.MeshStandardMaterial({ map: zincTex, roughness: 0.65, metalness: 0.35 }),
      banner: new THREE.MeshStandardMaterial({ map: bannerTex, roughness: 0.8 }),
      sandbag: mat(0xb59b6d, 0.95),
    };
  }

  _build() {
    const m = this._m, g = this.group;

    // Outer grass field, cinder service path & mown practice pitch
    box(g, [120, 0.2, 96], m.grassEdge, 0, -0.11, 0);
    box(g, [92, 0.02, 2.6], m.cinder, 0, 0.005, -19.2);
    panel(g, 54, 34, m.turf, 0, 0.015, 0, -Math.PI / 2, 0);

    // Worn muddy goalmouth & drill patches for grassroots realism
    for (const [mx, mz, sx, sz] of [[0, -7.4, 1.5, 0.8], [0, 11.4, 1.5, 0.8], [0, 0, 0.9, 0.9]]) {
      const wear = new THREE.Mesh(new THREE.CircleGeometry(1.1, 16), m.mud);
      wear.rotation.x = -Math.PI / 2;
      wear.scale.set(sx, sz, 1);
      wear.position.set(mx, 0.018, mz);
      g.add(wear);
    }

    // Crisp white training pitch markings
    const lineY = 0.024;
    for (const [w, d, x, z] of [
      [40, 0.11, 0, -17], [40, 0.11, 0, 17],
      [0.11, 34, -20, 0], [0.11, 34, 20, 0],
      [0.11, 34, 0, 0],
    ]) box(g, [w, 0.01, d], m.line, x, lineY, z);

    for (const sx of [-1, 1]) {
      box(g, [0.11, 0.01, 18], m.line, sx * 14, lineY, 0);
      box(g, [6, 0.01, 0.11], m.line, sx * 17, lineY, -9);
      box(g, [6, 0.01, 0.11], m.line, sx * 17, lineY, 9);
    }
    const ring = new THREE.Mesh(new THREE.RingGeometry(3.6, 3.72, 48), m.line);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, lineY + 0.002, 0);
    g.add(ring);

    // Portable wheeled aluminium training goals at z = -8 and z = +12 (fixed net alignment!)
    for (const [gz, dir] of [[-8, -1], [12, 1]]) {
      for (const gx of [-2.6, 2.6]) {
        cyl(g, 0.05, 0.05, 1.95, m.post, gx, 0.975, gz, 12, true);
        // Ground run-back bars, diagonal net stays, wheels & anchor sandbags
        box(g, [0.06, 0.06, 1.45], m.steel, gx, 0.04, gz + dir * 0.725, true);
        cyl(g, 0.022, 0.022, 2.15, m.steel, gx, 1.0, gz + dir * 0.68, 8, false, [dir * 0.56, 0, 0]);
        cyl(g, 0.08, 0.08, 0.05, m.steelDark, gx + (gx < 0 ? -0.07 : 0.07), 0.08, gz + dir * 0.45, 10, false, [0, 0, Math.PI / 2]);
        box(g, [0.34, 0.11, 0.22], m.sandbag, gx * 0.65, 0.06, gz + dir * 1.42, true);
      }
      cyl(g, 0.05, 0.05, 5.30, m.post, 0, 1.95, gz, 12, true, [0, 0, Math.PI / 2]);
      box(g, [5.24, 0.05, 0.05], m.steel, 0, 0.04, gz + dir * 1.45);
      portableGoalNet(g, gz, dir, m.net);
    }

    // Cones, flat saucer discs, yellow agility ladder & slalom poles
    for (let i = 0; i < 6; i++) cone(g, m.cone, m.coneBase, 2.6 + (i % 2 ? 0.35 : -0.35), -2.8 + i * 1.15, 1);
    for (let i = 0; i < 4; i++) cone(g, m.cone, m.coneBase, -3.4 + (i % 2) * 1.2, 3.4 + Math.floor(i / 2) * 1.2, 0.9);
    for (let i = 0; i < 5; i++) saucerDisc(g, i % 2 ? m.discYellow : m.discBlue, -7.4, -2.2 + i * 1.25);

    // Yellow speed/agility ladder laid flat on right wing
    for (const lx of [6.8, 7.3]) box(g, [0.04, 0.012, 4.2], m.discYellow, lx, 0.025, 1.2);
    for (let r = 0; r < 9; r++) {
      box(g, [0.52, 0.014, 0.035], m.discYellow, 7.05, 0.026, -0.72 + r * 0.48);
    }

    // Slalom agility poles along far left drill lane
    for (let p = 0; p < 4; p++) {
      const pz = -5.2 + p * 1.45;
      cyl(g, 0.018, 0.018, 1.62, p % 2 ? m.discYellow : m.cone, -9.2, 0.81, pz, 8, true);
    }

    // Patterned footballs across the drill area
    for (const [bx, bz] of [[-0.6, -3.4], [1.2, 2.2], [-2.4, -1.4], [4.2, -4.6], [0.5, -6.2]]) {
      const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 2), m.ball);
      ball.position.set(bx, 0.11, bz);
      ball.castShadow = true;
      g.add(ball);
      const patch = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 5), m.ballPatch);
      patch.position.set(bx, 0.215, bz);
      g.add(patch);
    }

    // Wheeled Bib & Equipment Rack (left touchline) + Coach's Folding Camp Chair
    const rack = new THREE.Group();
    rack.position.set(-5.8, 0, 1.6);
    rack.rotation.y = 0.5;
    box(rack, [1.44, 0.04, 0.04], m.steel, 0, 1.56, 0, true);
    box(rack, [1.36, 0.03, 0.36], m.steelDark, 0, 0.16, 0);
    for (const rx of [-0.66, 0.66]) {
      cyl(rack, 0.026, 0.026, 1.52, m.steel, rx, 0.80, 0, 8, true);
      box(rack, [0.05, 0.04, 0.54], m.steelDark, rx, 0.05, 0);
      for (const wz of [-0.22, 0.22]) cyl(rack, 0.035, 0.035, 0.03, m.coneBase, rx, 0.035, wz, 8, false, [0, 0, Math.PI / 2]);
    }
    for (let i = 0; i < 6; i++) {
      const bx = -0.52 + i * 0.21;
      const bMat = i % 2 ? m.bibAlt : m.bib;
      box(rack, [0.19, 0.42, 0.04], bMat, bx, 1.28, 0.01, true);
      box(rack, [0.08, 0.09, 0.05], m.turf, bx, 1.46, 0.01); // V-neck cutout illusion
    }
    // Mesh ball bag on lower rack shelf
    for (const ox of [-0.32, 0.0, 0.28]) {
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.105, 1), m.ball);
      b.position.set(ox, 0.28, 0);
      rack.add(b);
    }
    g.add(rack);

    // Sideline Hydration Station: Orange Igloo Cooler on Stool + Bottle Crate
    const cooler = new THREE.Group();
    cooler.position.set(4.6, 0, 3.4);
    cooler.rotation.y = -0.3;
    // Crate of water bottles
    box(cooler, [0.50, 0.26, 0.36], m.crate, 0, 0.13, 0, true);
    for (let i = 0; i < 6; i++) {
      cyl(cooler, 0.034, 0.036, 0.22, m.bottle, -0.16 + (i % 3) * 0.16, 0.28, i < 3 ? -0.07 : 0.07, 8, true);
    }
    // Low metal stand + round orange Igloo water dispenser
    box(cooler, [0.42, 0.32, 0.42], m.steelDark, 0.64, 0.16, 0, true);
    cyl(cooler, 0.19, 0.17, 0.44, m.cooler, 0.64, 0.54, 0, 14, true);
    cyl(cooler, 0.20, 0.20, 0.05, m.line, 0.64, 0.78, 0, 14);
    g.add(cooler);

    // Perimeter Chain-Link Fence + Club Banner + Equipment Shed + Clubhouse + Trees
    const fencePts = [];
    for (let i = -14; i <= 14; i++) {
      const fx = i * 3.2;
      cyl(g, 0.035, 0.035, 1.85, m.fence, fx, 0.925, -20.5, 8, true);
      fencePts.push(fx, 0.2, -20.5, fx, 1.8, -20.5);
    }
    for (const fy of [0.55, 0.95, 1.35, 1.78]) fencePts.push(-44.8, fy, -20.5, 44.8, fy, -20.5);
    const fenceGeo = new THREE.BufferGeometry();
    fenceGeo.setAttribute('position', new THREE.Float32BufferAttribute(fencePts, 3));
    g.add(new THREE.LineSegments(fenceGeo, m.fenceMesh));

    box(g, [90, 0.22, 0.14], m.concrete, 0, 0.11, -20.5);
    box(g, [90, 0.045, 0.045], m.fence, 0, 1.82, -20.5);
    box(g, [4.8, 0.95, 0.04], m.banner, 3.2, 1.12, -20.44);

    // Background clubhouse + corrugated zinc kit shed
    box(g, [8.6, 3.1, 4.4], m.block, -16, 1.55, -27, true);
    box(g, [9.4, 0.32, 5.2], m.roof, -16, 3.25, -27, true);
    box(g, [3.6, 2.3, 2.8], m.zinc, 13.5, 1.15, -24.5, true);
    box(g, [4.0, 0.14, 3.2], m.zinc, 13.5, 2.36, -24.5, true, [0.08, 0, 0]);

    // Tropical shade trees & bamboo clusters behind the fence
    for (const [tx, tz, sc] of [[-28, -26, 1.1], [-22, -28, 0.95], [-7, -26.5, 1.15], [4, -27.5, 1.0], [20, -26, 1.1], [27, -28, 0.95]]) {
      cyl(g, 0.20 * sc, 0.28 * sc, 2.4 * sc, m.trunk, tx, 1.2 * sc, tz, 8, true);
      for (let k = 0; k < 4; k++) {
        const crown = new THREE.Mesh(
          new THREE.DodecahedronGeometry((1.42 - k * 0.16) * sc, 1),
          k % 2 ? m.leafLight : m.leaf
        );
        crown.position.set(tx + (k - 1.5) * 0.45, (2.9 + k * 0.58) * sc, tz + ((k % 2) - 0.5) * 0.4);
        crown.scale.set(1.15, 0.82, 1.1);
        crown.castShadow = true;
        g.add(crown);
      }
    }

    // Crisp tropical morning sunlight + sky fill
    this._hemi = new THREE.HemisphereLight(0xd9eeff, 0x486936, 1.05);
    this._ambient = new THREE.AmbientLight(0xffffff, 0.26);
    const sun = this._sun = new THREE.DirectionalLight(0xfff2d8, 2.45);
    g.add(this._hemi, this._ambient, this._sun);
    sun.position.set(-15, 19, 11);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -24;
    sun.shadow.camera.right = 24;
    sun.shadow.camera.top = 24;
    sun.shadow.camera.bottom = -24;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 65;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.03;
    g.add(sun);
  }

  // `setOptions: { morning: true }` — golden-hour grade for the dawn training
  // scenes: low warm sun, long shadows, and a painted sky dome (blue overhead
  // fading to a warm horizon with a sun glow and soft clouds).
  _applyMorning() {
    const g = this.group;
    this.ambience = { background: 0xf1d3ad, fog: [0xf2d9b8, 62, 170] };
    const skyTex = makeCanvasTexture(1024, 512, (ctx, w, h) => {
      // Dome mapping: zenith at y = 0, horizon at y = 0.5h, ground below.
      // The cameras look toward -z (u ~ 0.76; frame-left = larger u), and the
      // visible sky band for these portrait angles is y 0.40h..0.50h, so the
      // blue has to live there and turn warm only in the last few degrees.
      const horizon = h * 0.5;
      ctx.fillStyle = '#f6e0bd';
      ctx.fillRect(0, horizon, w, h - horizon);
      const grad = ctx.createLinearGradient(0, 0, 0, horizon);
      // Stops are fractions of the gradient span (0 .. horizon = 0.5h), so
      // canvas-y fraction f maps to stop 2*f: blue holds to 0.475h (elev 4.5deg).
      grad.addColorStop(0, '#1b58a2');
      grad.addColorStop(0.5, '#3a7cc6');
      grad.addColorStop(0.76, '#5f9bd6');
      grad.addColorStop(0.88, '#78aee0');
      grad.addColorStop(0.95, '#a9cbe8');
      grad.addColorStop(0.98, '#e8c8a8');
      grad.addColorStop(1, '#ffd9a8');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, horizon);
      // Compact low sun glow front-left, on the horizon (u ~ 0.81)
      ctx.save();
      ctx.translate(w * 0.81, horizon);
      ctx.scale(0.35, 1);
      const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 62);
      glow.addColorStop(0, 'rgba(255,248,220,0.9)');
      glow.addColorStop(0.35, 'rgba(255,224,164,0.4)');
      glow.addColorStop(1, 'rgba(255,210,140,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(-80, -80, 160, 90);
      ctx.restore();
      // Soft cloud banks low in the visible front sky
      ctx.fillStyle = 'rgba(255,250,242,0.62)';
      for (const [cx, cy, rx, ry] of [
        [0.725, 0.452, 30, 5], [0.748, 0.438, 20, 4], [0.778, 0.448, 28, 5],
        [0.80, 0.432, 22, 4], [0.86, 0.442, 36, 6], [0.60, 0.44, 55, 8],
      ]) {
        ctx.beginPath();
        ctx.ellipse(cx * w, cy * h, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }, 0x9cc3e6);
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(170, 32, 18),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
    );
    g.add(sky);
    this._sun.color.set(0xffc98e);
    this._sun.intensity = 3.15;
    this._sun.position.set(-26, 10.5, 16);
    this._hemi.color.set(0xbcd8ff);
    this._hemi.groundColor.set(0x3d572d);
    this._hemi.intensity = 0.8;
    this._ambient.intensity = 0.15;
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
    const textures = new Set();
    this.group.traverse((o) => {
      if (!o.isMesh && !o.isLine) return;
      if (o.geometry) geometries.add(o.geometry);
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((mm) => {
        if (!mm) return;
        materials.add(mm);
        if (mm.map) textures.add(mm.map);
      });
    });
    textures.forEach((t) => t.dispose());
    geometries.forEach((gg) => gg.dispose());
    materials.forEach((mm) => mm.dispose());
    this.group.removeFromParent();
  }
}
