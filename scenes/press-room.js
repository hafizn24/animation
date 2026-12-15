import * as THREE from 'three';

// Post-match press conference room. Sponsor backdrop wall (BULUH FC x NEXUS
// SPORTS), long draped table with microphones and water bottles, press chairs
// and camera tripods in the dark front rows, studio lights on stands.
// Used for Farid's questions and the final-day press beat.

const mat = (hex, roughness = 0.88, metalness = 0, extra = {}) =>
  new THREE.MeshStandardMaterial({ color: hex, roughness, metalness, ...extra });

function box(parent, size, material, x = 0, y = 0, z = 0, cast = false, rot = null) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  m.position.set(x, y, z);
  if (rot) m.rotation.set(...rot);
  m.castShadow = cast;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function cyl(parent, rt, rb, h, material, x = 0, y = 0, z = 0, seg = 12, cast = false, rot = null) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material);
  m.position.set(x, y, z);
  if (rot) m.rotation.set(...rot);
  m.castShadow = cast;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function panel(parent, w, h, material, x, y, z, rx = 0, ry = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, 0);
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function makeCanvasTexture(w, h, drawFn, fallbackHex = 0x16305c) {
  if (typeof document === 'undefined') {
    const c = new THREE.Color(fallbackHex);
    const data = new Uint8Array([Math.round(c.r * 255), Math.round(c.g * 255), Math.round(c.b * 255), 255]);
    const tex = new THREE.DataTexture(data, 1, 1);
    tex.needsUpdate = true;
    return tex;
  }
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  drawFn(canvas.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export class PressRoomApp {
  constructor(scene = null, opts = {}) {
    this.group = new THREE.Group();
    this.group.name = 'PressRoom';
    this._opts = opts;
    this.ambience = { background: 0x090d14, fog: null };

    this.shots = [
      { name: 'Wide — from the back', position: [0, 2.4, 6.8], target: [0, 1.25, -2.0], fov: 46 },
      { name: 'Medium — speaker', position: [0.5, 1.55, 0.6], target: [0, 1.28, -2.8], fov: 40 },
      { name: 'Close — speaker', position: [-0.4, 1.5, -0.9], target: [0, 1.3, -2.95], fov: 38 },
      { name: 'Reverse — from the stage', position: [2.2, 1.8, -2.9], target: [0, 1.2, 1.8], fov: 46 },
      { name: 'Side — across the room', position: [4.2, 1.7, 2.2], target: [0, 1.25, -2.0], fov: 44 },
    ];

    this.marks = [
      { name: 'Podium centre', position: [0, -3.0], rotationY: 0 },
      { name: 'Podium left', position: [-1.35, -3.0], rotationY: 0 },
      { name: 'Podium right', position: [1.35, -3.0], rotationY: 0 },
      { name: 'Press row', position: [0, 1.2], rotationY: Math.PI },
      { name: 'Side aisle', position: [3.6, 0.6], rotationY: -0.8 },
      { name: 'Second row', position: [-1.6, 2.6], rotationY: Math.PI },
    ];

    this._m = this._createMaterials();
    this._build();
    if (scene) this.mount(scene);
  }

  _createMaterials() {
    const backdropTex = makeCanvasTexture(1024, 384, (ctx, w, h) => {
      ctx.fillStyle = '#122a55';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#d8b26a';
      ctx.fillRect(0, 0, w, 16);
      ctx.fillRect(0, h - 16, w, 16);
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      for (let i = 0; i < 9; i++) ctx.fillRect(i * 120 - 20, 0, 42, h);
      // Three identical brand panels so any portrait crop reads BULUH FC / NEXUS SPORTS.
      const pw = w / 3;
      ctx.textAlign = 'center';
      for (let i = 0; i < 3; i++) {
        const cx = pw * (i + 0.5);
        ctx.fillStyle = '#f4f1e8';
        ctx.font = 'bold 46px Arial, sans-serif';
        ctx.fillText('BULUH FC', cx, 140);
        ctx.fillStyle = '#d8b26a';
        ctx.font = 'bold 34px Arial, sans-serif';
        ctx.fillText('NEXUS SPORTS', cx, 198);
        ctx.fillStyle = 'rgba(244,241,232,0.8)';
        ctx.font = 'bold 22px Arial, sans-serif';
        ctx.fillText('SIDANG MEDIA', cx, 248);
      }
      ctx.textAlign = 'left';
    }, 0x122a55);

    const wallTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#1a1f27';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#20252e';
      for (let i = 0; i < 6; i++) ctx.fillRect(0, i * 86, w, 42);
    }, 0x1a1f27);

    return {
      floor: mat(0x1d222c, 0.95),
      wall: new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.9 }),
      ceiling: mat(0x14171d, 0.94),
      backdrop: new THREE.MeshStandardMaterial({ map: backdropTex, roughness: 0.8 }),
      cloth: mat(0x14264b, 0.92),
      clothTrim: mat(0xd8b26a, 0.7),
      tableLeg: mat(0x2a2d33, 0.7),
      mic: mat(0x1b1d22, 0.6),
      micBand: mat(0xd8b26a, 0.5, 0.3),
      chair: mat(0x20232a, 0.8),
      chairLeg: mat(0x6f757c, 0.5, 0.5),
      bottle: new THREE.MeshStandardMaterial({ color: 0xcfe8f5, roughness: 0.25, transparent: true, opacity: 0.7 }),
      desk: mat(0x3a3f47, 0.7),
      tri: mat(0x22262d, 0.6, 0.3),
      camera: mat(0x15171c, 0.65),
      lamp: mat(0xfff6dd, 0.4, 0.1, { emissive: 0xfff1cc, emissiveIntensity: 0.9 }),
      tube: new THREE.MeshBasicMaterial({ color: 0xfff4da }),
      truss: mat(0x6b7078, 0.4, 0.5),
    };
  }

  _pressChair(parent, x, z, rotY, m) {
    const c = new THREE.Group();
    c.position.set(x, 0, z);
    c.rotation.y = rotY;
    box(c, [0.5, 0.06, 0.46], m.chair, 0, 0.45, 0, true);
    box(c, [0.48, 0.42, 0.05], m.chair, 0, 0.68, -0.21);
    for (const [lx, lz] of [[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]]) {
      box(c, [0.035, 0.45, 0.035], m.chairLeg, lx, 0.225, lz);
    }
    parent.add(c);
  }

  _tripodCam(parent, x, z, rotY, m) {
    const c = new THREE.Group();
    c.position.set(x, 0, z);
    c.rotation.y = rotY;
    cyl(c, 0.035, 0.035, 1.25, m.tri, 0, 1.25, 0, 8);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const leg = box(c, [0.04, 1.36, 0.04], m.tri, Math.sin(a) * 0.22, 0.62, Math.cos(a) * 0.22, true);
      leg.rotation.set(Math.cos(a) * 0.32, 0, -Math.sin(a) * 0.32);
    }
    box(c, [0.34, 0.24, 0.46], m.camera, 0, 1.98, 0, true);
    cyl(c, 0.12, 0.13, 0.2, m.camera, 0, 1.98, 0.32, 14, false, [Math.PI / 2, 0, 0]);
    box(c, [0.16, 0.1, 0.02], m.lamp, 0, 2.08, 0.45);
    parent.add(c);
  }

  _build() {
    const m = this._m, g = this.group;

    box(g, [12, 0.12, 8.5], m.floor, 0, -0.06, 0);
    panel(g, 12, 3.4, m.wall, 0, 1.7, -3.6);
    panel(g, 12, 3.4, m.wall, 0, 1.7, 4.8, 0, Math.PI);
    panel(g, 8.5, 3.4, m.wall, -6, 1.7, 0, 0, Math.PI / 2);
    panel(g, 8.5, 3.4, m.wall, 6, 1.7, 0, 0, -Math.PI / 2);
    panel(g, 12, 8.5, m.ceiling, 0, 3.4, 0, Math.PI / 2, 0);

    // Sponsor backdrop wall.
    box(g, [9.2, 3.0, 0.08], m.backdrop, 0, 1.62, -3.52);
    box(g, [9.3, 0.08, 0.14], m.clothTrim, 0, 3.14, -3.5);

    // Draped press table + back line of chairs.
    box(g, [4.4, 0.06, 0.9], m.desk, 0, 0.78, -1.95, true);
    box(g, [4.44, 0.78, 0.04], m.cloth, 0, 0.4, -1.51);
    box(g, [4.44, 0.78, 0.04], m.cloth, 0, 0.4, -2.39);
    for (const px of [-2.1, 2.1]) {
      box(g, [0.06, 0.76, 0.86], m.cloth, px, 0.39, -1.95);
      box(g, [0.07, 0.05, 0.88], m.clothTrim, px, 0.79, -1.95);
    }
    box(g, [0.16, 0.78, 0.04], m.clothTrim, 0, 0.4, -1.49);
    for (const cx of [-1.35, 0, 1.35]) {
      const c = new THREE.Group();
      c.position.set(cx, 0, -2.55);
      box(c, [0.58, 0.08, 0.56], m.chair, 0, 0.48, 0, true);
      box(c, [0.56, 0.72, 0.08], m.chair, 0, 0.9, -0.27, true);
      for (const sx of [-0.28, 0.28]) {
        for (const sz of [-0.24, 0.24]) cyl(c, 0.016, 0.016, 0.46, m.chairLeg, sx, 0.23, sz, 6);
      }
      g.add(c);
    }

    // Microphones, water bottles and nameplates on the table.
    for (const [mx, rot] of [[-1.15, 0.2], [-0.35, -0.1], [0.45, 0.12], [1.2, -0.18]]) {
      const mic = new THREE.Group();
      mic.position.set(mx, 0.81, -2.12);
      mic.rotation.y = rot;
      cyl(mic, 0.014, 0.014, 0.34, m.mic, 0, 0.17, 0, 6);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), m.mic);
      head.position.set(0, 0.35, 0);
      mic.add(head);
      cyl(mic, 0.02, 0.02, 0.05, m.micBand, 0, 0.3, 0, 8);
      const arm = box(mic, [0.012, 0.012, 0.24], m.mic, 0, 0.04, -0.12, false);
      arm.rotation.x = 0.15;
      g.add(mic);
    }
    for (const bx of [-1.8, -0.7, 0.8, 1.8]) {
      cyl(g, 0.032, 0.036, 0.19, m.bottle, bx, 0.9, -1.74, 10, true);
      cyl(g, 0.02, 0.02, 0.03, m.chairLeg, bx, 1.01, -1.74, 8);
    }
    for (const nx of [-1.35, 0, 1.35]) {
      box(g, [0.42, 0.06, 0.16], m.clothTrim, nx, 0.84, -1.66);
    }

    // Front press rows: chairs + two TV cameras on tripods.
    for (const [px, pz, ry] of [[-1.5, 1.1, Math.PI], [0, 1.1, Math.PI], [1.5, 1.1, Math.PI],
      [-1.3, 2.3, Math.PI], [0.2, 2.3, Math.PI], [1.7, 2.3, Math.PI],
      [-1.1, 3.4, Math.PI], [0.4, 3.4, Math.PI]]) {
      this._pressChair(g, px, pz, ry, m);
    }
    this._tripodCam(g, -3.7, 2.6, 0.35, m);
    this._tripodCam(g, 3.7, 2.9, -0.35, m);

    // Studio light stands + ceiling tube grid.
    for (const [lx, lz] of [[-4.4, -1.2], [4.4, -1.2]]) {
      cyl(g, 0.03, 0.03, 2.7, m.truss, lx, 1.35, lz, 8);
      box(g, [0.5, 0.06, 0.3], m.truss, lx, 2.72, lz);
      box(g, [0.5, 0.04, 0.38], m.lamp, lx, 2.66, lz, false, [0.5, 0, 0]);
    }
    for (const lz of [-2.4, -0.2, 2.0]) {
      for (const lx of [-2.8, 2.8]) {
        box(g, [1.5, 0.04, 0.16], m.tube, lx, 3.36, lz);
      }
      const pt = new THREE.PointLight(0xfff2dd, 5.5, 10.5, 2);
      pt.position.set(0, 3.2, lz);
      g.add(pt);
    }
    const stageKey = new THREE.SpotLight(0xffffff, 14, 12, 0.62, 0.55, 1.4);
    stageKey.position.set(0, 3.3, 0.2);
    stageKey.target.position.set(0, 1.2, -2.3);
    g.add(stageKey, stageKey.target);

    g.add(new THREE.AmbientLight(0xe9eef7, 0.48));
    g.add(new THREE.HemisphereLight(0xd6e2f5, 0x242a34, 0.8));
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
