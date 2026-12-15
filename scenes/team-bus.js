import * as THREE from 'three';

// Team bus interior (2.7 m wide, 2.5 m high, 11 m long). Rows of blue seats
// either side of a narrow aisle, luggage racks, night windows with passing
// lights, a lit dashboard and the driver's cab. Used for away trips and the
// Nusa Jaya team talk.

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

function makeCanvasTexture(w, h, drawFn, fallbackHex = 0x16233a) {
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

export class TeamBusApp {
  constructor(scene = null, opts = {}) {
    this.group = new THREE.Group();
    this.group.name = 'TeamBus';
    this._opts = opts;
    this.ambience = { background: 0x0a1018, fog: null };

    this.shots = [
      { name: 'Down the aisle', position: [0, 1.82, 5.1], target: [0, 1.15, -2.4], fov: 52 },
      { name: 'Aisle low', position: [0, 1.05, 3.6], target: [0, 1.25, -3.2], fov: 44 },
      { name: 'Seat row', position: [0.95, 1.55, 3.3], target: [-0.25, 1.2, 0.4], fov: 42 },
      { name: 'From the front', position: [0.15, 1.7, -4.4], target: [0, 1.2, 1.9], fov: 46 },
      { name: 'Wide rear', position: [-0.85, 2.02, 4.8], target: [0.3, 1.1, -2.0], fov: 48 },
    ];

    this.marks = [
      { name: 'Aisle front', position: [0, -2.4], rotationY: 0 },
      { name: 'Aisle mid', position: [0, 0.6], rotationY: 0 },
      { name: 'Aisle back', position: [0, 3.3], rotationY: 0 },
      { name: 'Seat left', position: [-0.82, 1.5], rotationY: 0 },
      { name: 'Seat right', position: [0.82, 1.5], rotationY: 0 },
      { name: 'Driver', position: [0.72, -4.7], rotationY: Math.PI },
    ];

    this._m = this._createMaterials();
    this._build();
    if (scene) this.mount(scene);
  }

  _createMaterials() {
    const windowTex = makeCanvasTexture(1024, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#081222');
      g.addColorStop(0.6, '#10233a');
      g.addColorStop(1, '#0a1018');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // Road horizon + street lights streaking past.
      ctx.fillStyle = '#0b1420';
      ctx.fillRect(0, h * 0.66, w, h * 0.34);
      for (let i = 0; i < 14; i++) {
        const x = (i * 83 + 20) % w;
        const y = h * (0.28 + ((i * 37) % 30) / 100);
        const glow = ctx.createLinearGradient(x, y - 4, x + 60, y);
        glow.addColorStop(0, 'rgba(255,200,110,0.9)');
        glow.addColorStop(1, 'rgba(255,200,110,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(x, y - 4, 70, 9);
      }
      ctx.strokeStyle = 'rgba(240,220,160,0.45)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 200, h * 0.95);
        ctx.lineTo(i * 200 + 70, h * 0.78);
        ctx.stroke();
      }
    }, 0x16233a);

    const signTex = makeCanvasTexture(512, 96, (ctx, w, h) => {
      ctx.fillStyle = '#12233d';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#d8b26a';
      ctx.font = 'bold 46px Arial, sans-serif';
      ctx.fillText('BULUH FC · BAS PERSATUAN', 24, 60);
    }, 0x12233d);

    return {
      floor: mat(0x1c1f25, 0.92),
      aisle: mat(0x2a2e36, 0.85),
      wall: mat(0xcdc8ba, 0.9),
      wallLow: mat(0x2a3a52, 0.86),
      ceiling: mat(0xdcd8cc, 0.94),
      rack: mat(0x4a4f57, 0.7, 0.4),
      seat: mat(0x1f3a66, 0.85),
      seatEdge: mat(0x16294a, 0.85),
      seatFrame: mat(0x24272d, 0.6, 0.4),
      curtain: mat(0x7a1c24, 0.92),
      windowView: new THREE.MeshBasicMaterial({ map: windowTex }),
      sign: new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.8 }),
      trim: mat(0x8f969d, 0.45, 0.55),
      dashGlow: new THREE.MeshBasicMaterial({ color: 0x3fa7c9 }),
      lamp: new THREE.MeshBasicMaterial({ color: 0xfff0cf }),
      wheel: mat(0x181a1e, 0.8),
      red: mat(0xa82028, 0.8),
      bag: mat(0x3c4658, 0.92),
    };
  }

  _build() {
    const m = this._m, g = this.group;
    const W = 2.7, H = 2.5, LEN = 11;

    // Floor, aisle strip, ceiling and side shells.
    box(g, [W, 0.1, LEN], m.floor, 0, -0.05, 0);
    box(g, [0.85, 0.02, LEN - 0.6], m.aisle, 0, 0.015, 0.2);
    panel(g, LEN, W, m.ceiling, 0, H, 0, Math.PI / 2, 0);
    for (const sx of [-1, 1]) {
      // Lower wall, window band, upper wall.
      box(g, [0.06, 0.96, LEN], m.wallLow, sx * (W / 2), 0.48, 0);
      panel(g, LEN, 1.04, m.windowView, sx * (W / 2 - 0.01), 1.48, 0, 0, sx < 0 ? Math.PI / 2 : -Math.PI / 2);
      box(g, [0.06, 0.5, LEN], m.wall, sx * (W / 2), 2.25, 0);
      // Window pillars.
      for (let z = -5; z <= 5; z += 1.25) {
        box(g, [0.08, 1.06, 0.08], m.trim, sx * (W / 2 - 0.02), 1.48, z);
      }
      // Luggage rack rail + underside.
      box(g, [0.34, 0.04, LEN - 1.2], m.rack, sx * (W / 2 - 0.17), 2.02, 0.2, true);
      for (let z = -4.4; z <= 4.8; z += 1.55) {
        box(g, [0.04, 0.32, 0.04], m.rack, sx * (W / 2 - 0.3), 1.86, z);
      }
      // Curtains tied at the front and back of the window band.
      box(g, [0.06, 1.04, 0.24], m.curtain, sx * (W / 2 - 0.03), 1.48, -4.85, true);
      box(g, [0.06, 1.04, 0.24], m.curtain, sx * (W / 2 - 0.03), 1.48, 4.85, true);
    }

    // Seat rows: pairs left and right of the aisle, facing the camera (+z).
    for (const sz of [-3.4, -2.2, -1.0, 0.2, 1.4, 2.6, 3.8]) {
      for (const sx of [-1, 1]) {
        const seat = new THREE.Group();
        seat.position.set(sx * 0.98, 0, sz);
        box(seat, [0.62, 0.14, 0.58], m.seat, 0, 0.46, 0, true);
        box(seat, [0.62, 0.78, 0.12], m.seat, 0, 0.92, -0.3, true);
        box(seat, [0.64, 0.06, 0.14], m.seatEdge, 0, 1.32, -0.3);
        box(seat, [0.66, 0.34, 0.05], m.seatEdge, 0, 0.28, -0.28);
        box(seat, [0.04, 0.42, 0.04], m.seatFrame, -0.33, 0.24, 0);
        box(seat, [0.04, 0.42, 0.04], m.seatFrame, 0.33, 0.24, 0);
        g.add(seat);
      }
      // Overhead grab rail on the aisle side.
      box(g, [0.04, 0.04, 0.6], m.trim, 0, 1.86, sz - 0.1);
    }
    // A couple of kit bags on the racks.
    box(g, [0.42, 0.3, 0.7], m.bag, -1.05, 2.2, 1.3, true);
    box(g, [0.42, 0.3, 0.62], m.bag, 1.05, 2.2, 2.9, true);

    // Driver cab at the front (z = -5.4): partition, dash glow, wheel, sign.
    box(g, [W, 1.15, 0.1], m.wall, 0, 0.575, -5.5);
    box(g, [W, 2.5, 0.1], m.wall, 0, 1.25, -5.55);
    box(g, [W - 0.3, 0.08, 0.5], m.rack, 0, 0.92, -5.12);
    box(g, [1.1, 0.3, 0.06], m.dashGlow, -0.45, 1.05, -5.28);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.035, 8, 18), m.wheel);
    wheel.position.set(0.72, 1.05, -4.85);
    wheel.rotation.x = 0.35;
    g.add(wheel);
    box(g, [0.62, 0.5, 0.12], m.seatFrame, 0.72, 0.72, -5.0, true);
    box(g, [1.3, 0.32, 0.05], m.sign, -0.4, 2.1, -5.44);

    // Aisle lighting strips + practicals.
    for (const lz of [-3.2, -0.4, 2.4]) {
      box(g, [0.16, 0.03, 1.15], m.lamp, 0, H - 0.03, lz);
      const light = new THREE.PointLight(0xffe6bd, 2.4, 5.2, 2);
      light.position.set(0, H - 0.18, lz);
      g.add(light);
    }
    const dashLight = new THREE.PointLight(0x66c8e8, 3.2, 4.5, 2);
    dashLight.position.set(-0.4, 1.2, -4.9);
    g.add(dashLight);

    g.add(new THREE.AmbientLight(0xeee2cf, 0.34));
    g.add(new THREE.HemisphereLight(0xd8e4f2, 0x2a2d33, 0.55));
    const key = new THREE.DirectionalLight(0xfff1dc, 1.1);
    key.position.set(2, 5, 4);
    g.add(key);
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
