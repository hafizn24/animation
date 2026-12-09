import * as THREE from 'three';

// Buluh FC — The Young Owner's Inherited Office (18 x 14 m, 4.4 m ceiling).
// Deliberately vast for one person, now composed and ordered: smoked-walnut
// herringbone parquet, midnight-navy boiserie, coffered ceiling, deep window
// onto a layered night skyline, fluted partner's desk with the open ledger,
// backlit silverware vitrine, museum-framed kits, and a stadium scale model.

const mat = (hex, roughness = 0.82, metalness = 0, extra = {}) =>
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

function cyl(parent, rt, rb, h, material, x = 0, y = 0, z = 0, seg = 14, cast = false, rot = null) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material);
  m.position.set(x, y, z);
  if (rot) m.rotation.set(...rot);
  m.castShadow = cast;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

// Single-sided inward-facing plane: solid from inside, invisible from outside.
function panel(parent, w, h, material, x, y, z, rx = 0, ry = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, 0);
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

// Browser-safe procedural CanvasTexture with SSR DataTexture fallback.
function makeCanvasTexture(w, h, drawFn, fallbackHex = 0x242830) {
  if (typeof document === 'undefined') {
    const c = new THREE.Color(fallbackHex);
    const data = new Uint8Array([
      Math.round(c.r * 255), Math.round(c.g * 255), Math.round(c.b * 255), 255,
    ]);
    const tex = new THREE.DataTexture(data, 1, 1);
    tex.needsUpdate = true;
    return tex;
  }
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function trophyCup(parent, m, x, y, z, s = 1, matOverride = null) {
  const metal = matOverride || m.brass;
  const t = new THREE.Group();
  t.position.set(x, y, z);
  t.scale.setScalar(s);
  // Stepped walnut plinth + brass plaque
  cyl(t, 0.13, 0.15, 0.06, m.walnutDark, 0, 0.03, 0, 18, true);
  box(t, [0.11, 0.03, 0.02], m.brass, 0, 0.03, 0.135);
  cyl(t, 0.10, 0.12, 0.035, metal, 0, 0.075, 0, 18);
  // Stem & knop
  cyl(t, 0.03, 0.055, 0.14, metal, 0, 0.16, 0, 14, true);
  const knop = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), metal);
  knop.position.set(0, 0.17, 0);
  knop.scale.y = 0.65;
  t.add(knop);
  // Flared chalice bowl + lid spire
  cyl(t, 0.135, 0.055, 0.22, metal, 0, 0.34, 0, 20, true);
  cyl(t, 0.02, 0.125, 0.06, metal, 0, 0.48, 0, 18);
  cyl(t, 0.008, 0.022, 0.06, metal, 0, 0.53, 0, 10);
  for (const sx of [-0.125, 0.125]) {
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.013, 8, 18, Math.PI), metal);
    handle.position.set(sx, 0.35, 0);
    handle.rotation.z = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
    t.add(handle);
  }
  parent.add(t);
}

function silverShield(parent, m, x, y, z, s = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(s);
  box(g, [0.24, 0.03, 0.16], m.walnutDark, 0, 0.015, 0);
  const plate = cyl(g, 0.19, 0.19, 0.022, m.silver, 0, 0.22, 0, 24, true, [0.22, 0, Math.PI / 2]);
  plate.rotation.set(0, 0, Math.PI / 2);
  plate.rotation.y = Math.PI / 2;
  plate.rotation.x = -0.22;
  cyl(g, 0.12, 0.12, 0.026, m.brass, 0, 0.22, 0.004, 20, false, [Math.PI / 2 - 0.22, 0, 0]);
  parent.add(g);
}

function architecturalPlant(parent, m, x, z, s = 1) {
  const pg = new THREE.Group();
  pg.position.set(x, 0, z);
  pg.scale.setScalar(s);
  // Fluted bronze-terracotta planter + dark soil
  cyl(pg, 0.35, 0.27, 0.58, m.pot, 0, 0.29, 0, 18, true);
  cyl(pg, 0.365, 0.365, 0.04, m.brass, 0, 0.57, 0, 18);
  cyl(pg, 0.32, 0.32, 0.03, m.walnutDark, 0, 0.56, 0, 16);
  // Multi-stem woody trunks + layered botanical foliage
  for (let st = 0; st < 3; st++) {
    const ang = st * 2.1;
    const h = 0.85 + st * 0.22;
    cyl(pg, 0.022, 0.035, h, m.walnut, Math.cos(ang) * 0.08, 0.55 + h / 2, Math.sin(ang) * 0.08, 8, true, [Math.sin(ang) * 0.12, 0, Math.cos(ang) * 0.12]);
  }
  for (let i = 0; i < 14; i++) {
    const a = i * 1.65;
    const r = 0.16 + (i % 3) * 0.12;
    const ly = 0.98 + (i % 4) * 0.24;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8), i % 2 ? m.plant : m.plantLight);
    leaf.position.set(Math.cos(a) * r, ly, Math.sin(a) * r);
    leaf.scale.set(0.62, 0.22, 1.35);
    leaf.rotation.set(0.35, a, 0.2);
    leaf.castShadow = true;
    pg.add(leaf);
  }
  parent.add(pg);
}

function museumJerseyFrame(parent, m, x, y, z, numStr = '10', w = 1.15, h = 1.45) {
  const fg = new THREE.Group();
  fg.position.set(x, y, z);
  // Outer walnut-and-brass shadowbox frame
  box(fg, [w + 0.20, h + 0.20, 0.10], m.walnutDark, 0, 0, 0, true);
  box(fg, [w + 0.22, h + 0.22, 0.03], m.brass, 0, 0, -0.02);
  box(fg, [w + 0.04, h + 0.04, 0.07], m.navyDark, 0, 0, 0.03);

  // Striped Buluh FC heritage shirt with angled sleeves & collar
  const jw = w * 0.58, jh = h * 0.56;
  const stripes = 7, sw = jw / stripes;
  for (let i = 0; i < stripes; i++) {
    box(
      fg,
      [sw, jh, 0.035],
      i % 2 ? m.jerseyWhite : m.jersey,
      -jw / 2 + sw * (i + 0.5),
      0.06,
      0.072
    );
  }
  for (const [sx, rot] of [[-jw * 0.62, 0.36], [jw * 0.62, -0.36]]) {
    box(fg, [jw * 0.30, jh * 0.48, 0.032], m.jersey, sx, 0.18, 0.07, false, [0, 0, rot]);
    box(fg, [jw * 0.31, 0.035, 0.036], m.brass, sx * 1.12, 0.02, 0.072, false, [0, 0, rot]);
  }
  box(fg, [jw * 0.36, 0.055, 0.04], m.jerseyWhite, 0, 0.06 + jh / 2, 0.075);

  // Museum brass caption plate + protective glass front
  box(fg, [w * 0.58, 0.11, 0.025], m.brass, 0, -h * 0.39, 0.072);
  box(fg, [w * 0.52, 0.07, 0.028], m.walnutDark, 0, -h * 0.39, 0.075);
  box(fg, [w, h, 0.012], m.vitrineGlass, 0, 0, 0.092);

  // Brass gallery picture light mounted above frame
  cyl(fg, 0.014, 0.014, 0.22, m.brass, 0, h / 2 + 0.18, 0.11, 8, false, [Math.PI / 2, 0, 0]);
  cyl(fg, 0.032, 0.032, 0.46, m.brass, 0, h / 2 + 0.17, 0.22, 12, false, [0, 0, Math.PI / 2]);
  box(fg, [0.42, 0.015, 0.03], m.glassLight, 0, h / 2 + 0.15, 0.22);
  const picLight = new THREE.PointLight(0xffdca2, 2.2, 3.2, 2);
  picLight.position.set(0, h / 2 + 0.08, 0.28);
  fg.add(picLight);

  parent.add(fg);
  return numStr;
}

export class YoungOwnerOfficeApp {
  constructor(scene = null) {
    this.group = new THREE.Group();
    this.group.name = 'YoungOwnerOffice';
    this.ambience = { background: 0x0e1219, fog: null };

    this.shots = [
      { name: 'Wide — from the doorway', position: [0, 2.9, 10.4], target: [0, 1.25, -2], fov: 50 },
      { name: 'Desk — three-quarter', position: [2.6, 1.8, 4.0], target: [0, 1.15, -3.6], fov: 40 },
      { name: 'Window — against the light', position: [2.0, 1.9, 0.8], target: [-2.4, 2.0, -7.0], fov: 45 },
      { name: 'Shelves — trophy wall', position: [2.4, 1.8, -1.0], target: [8.5, 1.8, -4.3], fov: 45 },
      { name: 'Over the desk', position: [0, 2.15, 1.8], target: [0, 1.25, -3.9], fov: 42 },
      { name: 'Doorway — low', position: [-6.6, 1.55, 4.4], target: [-0.8, 1.2, -2.6], fov: 48 },
    ];

    this.marks = [
      { name: 'Behind the desk', position: [-0.8, -4.9], rotationY: 0 },
      { name: 'Front of desk', position: [0, -1.7], rotationY: Math.PI },
      { name: 'At the window', position: [-2.4, -5.9], rotationY: Math.PI },
      { name: 'At the shelves', position: [7.2, -3.9], rotationY: Math.PI / 2 },
      { name: 'Doorway', position: [-7.5, -1.4], rotationY: Math.PI / 2 },
      { name: 'Sideboard', position: [-7.4, 2.4], rotationY: Math.PI / 2 },
    ];

    this._m = this._createMaterials();
    this._build();
    if (scene) this.mount(scene);
  }

  _createMaterials() {
    // Smoked-walnut chevron/herringbone parquet floor
    const parquetTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#5c4028';
      ctx.fillRect(0, 0, w, h);
      const shades = ['#6a4b31', '#583d26', '#735236', '#4f3621'];
      const pw = 64, ph = 24;
      for (let y = 0; y < h; y += ph) {
        for (let x = 0; x < w; x += pw) {
          ctx.fillStyle = shades[((x / pw) + Math.floor(y / ph)) % shades.length];
          ctx.fillRect(x + 1, y + 1, pw - 2, ph - 2);
          ctx.strokeStyle = 'rgba(24, 14, 8, 0.32)';
          ctx.strokeRect(x + 0.5, y + 0.5, pw - 1, ph - 1);
        }
      }
    }, 0x5c4028);
    parquetTex.wrapS = parquetTex.wrapT = THREE.RepeatWrapping;
    parquetTex.repeat.set(6, 5);

    // Heritage medallion Persian-style rug texture
    const rugTex = makeCanvasTexture(1024, 768, (ctx, w, h) => {
      ctx.fillStyle = '#5b2328';
      ctx.fillRect(0, 0, w, h);
      // Outer navy & gold borders
      ctx.strokeStyle = '#1d293e';
      ctx.lineWidth = 44;
      ctx.strokeRect(36, 36, w - 72, h - 72);
      ctx.strokeStyle = '#c89b3c';
      ctx.lineWidth = 8;
      ctx.strokeRect(64, 64, w - 128, h - 128);
      ctx.strokeRect(82, 82, w - 164, h - 164);

      // Subtle geometric corner spandrels & center medallion
      ctx.strokeStyle = 'rgba(216, 178, 98, 0.38)';
      ctx.lineWidth = 5;
      ctx.strokeRect(110, 110, w - 220, h - 220);
      ctx.fillStyle = 'rgba(29, 41, 62, 0.55)';
      ctx.beginPath();
      ctx.ellipse(w / 2, h / 2, 190, 130, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }, 0x5b2328);

    // Ruled open financial ledger pages
    const ledgerTex = makeCanvasTexture(512, 384, (ctx, w, h) => {
      ctx.fillStyle = '#f3ebd9';
      ctx.fillRect(0, 0, w, h);
      // Center spine shadow
      const grad = ctx.createLinearGradient(w / 2 - 22, 0, w / 2 + 22, 0);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.5, 'rgba(40,28,18,0.32)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(w / 2 - 22, 0, 44, h);

      for (const pageX of [22, w / 2 + 18]) {
        const pw = w / 2 - 40;
        ctx.strokeStyle = '#c45b5b';
        ctx.lineWidth = 2;
        ctx.strokeRect(pageX, 28, pw, h - 52);
        // Horizontal ledger lines + neat ink entries
        ctx.strokeStyle = 'rgba(70, 95, 130, 0.32)';
        ctx.lineWidth = 1;
        for (let ly = 54; ly < h - 32; ly += 18) {
          ctx.beginPath();
          ctx.moveTo(pageX, ly);
          ctx.lineTo(pageX + pw, ly);
          ctx.stroke();
          if (ly < 270 && ly % 36 === 0) {
            ctx.fillStyle = '#262b34';
            ctx.fillRect(pageX + 10, ly - 9, 92, 4);
            ctx.fillStyle = ly === 144 ? '#9c1d29' : '#262b34';
            ctx.fillRect(pageX + pw - 48, ly - 9, 36, 4);
          }
        }
      }
    }, 0xf3ebd9);

    // Roman-numeral heritage wall clock dial
    const clockTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#f4efe2';
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 122, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#242934';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 108, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#1e2638';
      ctx.font = 'bold 16px serif';
      ctx.textAlign = 'center';
      ctx.fillText('BULUH FC', w / 2, 92);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        const tx = w / 2 + Math.cos(a) * 90;
        const ty = h / 2 + Math.sin(a) * 90 + 6;
        const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
        ctx.fillText(numerals[i], tx, ty);
      }
    }, 0xf4efe2);

    // Framed heritage club crest / stadium oil painting above sideboard
    const portraitTex = makeCanvasTexture(384, 512, (ctx, w, h) => {
      ctx.fillStyle = '#182232';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#c89b3c';
      ctx.lineWidth = 10;
      ctx.strokeRect(22, 22, w - 44, h - 44);
      // Crimson shield emblem
      ctx.fillStyle = '#8f1b26';
      ctx.beginPath();
      ctx.moveTo(w / 2 - 95, 110);
      ctx.lineTo(w / 2 + 95, 110);
      ctx.lineTo(w / 2 + 95, 275);
      ctx.quadraticCurveTo(w / 2, 385, w / 2 - 95, 275);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f5efe2';
      ctx.font = 'bold 42px serif';
      ctx.textAlign = 'center';
      ctx.fillText('B F C', w / 2, 240);
      ctx.fillStyle = '#d9a441';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('EST. 1988', w / 2, 442);
    }, 0x182232);

    // Night sky gradient backdrop outside window
    const skyTex = makeCanvasTexture(512, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#090f1c');
      g.addColorStop(0.62, '#132238');
      g.addColorStop(1, '#263348');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // Subtle horizon city amber haze
      const haze = ctx.createRadialGradient(w * 0.45, h * 0.92, 10, w * 0.45, h * 0.92, 210);
      haze.addColorStop(0, 'rgba(255, 198, 130, 0.25)');
      haze.addColorStop(1, 'rgba(255, 198, 130, 0)');
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, w, h);
    }, 0x0f1829);

    return {
      slateBorder: mat(0x22262c, 0.88),
      parquet: new THREE.MeshStandardMaterial({ map: parquetTex, roughness: 0.58, metalness: 0.04 }),
      wall: mat(0xe6dfd1, 0.88),
      wainscot: mat(0x1e293d, 0.75),
      wainscotDark: mat(0x141d2b, 0.82),
      trim: mat(0xd2c6af, 0.72),
      ceiling: mat(0xefe9dd, 0.9),
      walnut: mat(0x4a3120, 0.62, 0.04),
      walnutDark: mat(0x2f1e13, 0.68, 0.05),
      deskTop: mat(0x3e2819, 0.52, 0.05),
      marbleDark: mat(0x23272d, 0.35, 0.1),
      leather: mat(0x6e2c29, 0.58, 0.04),
      leatherDark: mat(0x3e1b1a, 0.62, 0.04),
      rug: new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.94 }),
      ledgerPages: new THREE.MeshStandardMaterial({ map: ledgerTex, roughness: 0.88 }),
      clockDial: new THREE.MeshStandardMaterial({ map: clockTex, roughness: 0.5 }),
      portrait: new THREE.MeshStandardMaterial({ map: portraitTex, roughness: 0.55 }),
      skyBackdrop: new THREE.MeshBasicMaterial({ map: skyTex }),
      paper: mat(0xf3ecdc, 0.92),
      ink: mat(0x1d2028, 0.5),
      window: new THREE.MeshStandardMaterial({
        color: 0x1a2c44, roughness: 0.12, metalness: 0.15, transparent: true, opacity: 0.24, depthWrite: false,
      }),
      vitrineGlass: new THREE.MeshStandardMaterial({
        color: 0xd8e6f2, roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.22, depthWrite: false,
      }),
      glassLight: new THREE.MeshBasicMaterial({ color: 0xffe4b5 }),
      lampEmerald: mat(0x1c5c3e, 0.3, 0.1),
      frame: mat(0x252930, 0.55, 0.35),
      red: mat(0x9c1d29, 0.75),
      navy: mat(0x233048, 0.78),
      navyDark: mat(0x151e2e, 0.85),
      brass: mat(0xcfa14a, 0.30, 0.74),
      silver: mat(0xd8dde4, 0.24, 0.82),
      plant: mat(0x2f5c3b, 0.82),
      plantLight: mat(0x3f734b, 0.80),
      pot: mat(0x6e4328, 0.72, 0.12),
      dark: mat(0x1a1d23, 0.55, 0.25),
      curtain: mat(0x422328, 0.92),
      cityNear: mat(0x111a28, 0.92),
      cityFar: mat(0x182538, 0.95),
      cityLightWarm: new THREE.MeshBasicMaterial({ color: 0xffdca4 }),
      cityLightCool: new THREE.MeshBasicMaterial({ color: 0xaed4ff }),
      jersey: mat(0xc81e2b, 0.82),
      jerseyWhite: mat(0xf4f2eb, 0.82),
      pitchMini: mat(0x2d6e38, 0.85),
      books: [
        mat(0x1f2c44, 0.75),
        mat(0x8e1c26, 0.75),
        mat(0x264d38, 0.75),
        mat(0x634328, 0.75),
        mat(0x363942, 0.75),
      ],
    };
  }

  _build() {
    const m = this._m, g = this.group;

    // ------------------------------------------------- 1. Floor & Wall Shell
    // Dark slate border framing a vast smoked-walnut herringbone floor
    box(g, [18, 0.12, 14], m.slateBorder, 0, -0.06, 0);
    box(g, [16.4, 0.014, 12.4], m.parquet, 0, 0.007, 0);
    for (const z of [-6.22, 6.22]) box(g, [16.46, 0.016, 0.035], m.brass, 0, 0.008, z);
    for (const x of [-8.22, 8.22]) box(g, [0.035, 0.016, 12.46], m.brass, x, 0.008, 0);

    // Cutaway single-sided walls around the 7.4 x 3.0 m recessed window opening
    panel(g, 2.9, 4.4, m.wall, -7.55, 2.2, -6.875);
    panel(g, 7.7, 4.4, m.wall, 5.15, 2.2, -6.875);
    panel(g, 7.4, 1.02, m.wall, -2.4, 0.51, -6.875);
    panel(g, 7.4, 0.38, m.wall, -2.4, 4.21, -6.875);
    panel(g, 14, 4.4, m.wall, -8.875, 2.2, 0, 0, Math.PI / 2);
    panel(g, 14, 4.4, m.wall, 8.875, 2.2, 0, 0, -Math.PI / 2);
    panel(g, 18, 14, m.ceiling, 0, 4.34, 0, Math.PI / 2, 0);

    // Coffered architectural ceiling beams & warm perimeter cove lighting
    box(g, [18.1, 0.24, 0.30], m.walnutDark, 0, 4.26, 6.90);
    box(g, [18, 0.18, 0.24], m.walnutDark, 0, 4.26, -6.78);
    for (const x of [-8.78, 8.78]) box(g, [0.24, 0.18, 13.8], m.walnutDark, x, 4.26, 0);
    for (const z of [-3.6, 0.6, 4.2]) box(g, [17.5, 0.14, 0.20], m.walnut, 0, 4.27, z);
    for (const x of [-4.6, 4.6]) box(g, [0.20, 0.12, 13.5], m.walnut, x, 4.28, 0);

    // Midnight-navy boiserie (raised-panel wainscoting) + walnut chair rail & baseboards
    const railY = 1.18;
    box(g, [2.9, railY, 0.04], m.wainscot, -7.55, railY / 2, -6.85);
    box(g, [7.7, railY, 0.04], m.wainscot, 5.15, railY / 2, -6.85);
    box(g, [7.4, 0.96, 0.04], m.wainscot, -2.4, 0.48, -6.85);
    box(g, [0.04, railY, 14], m.wainscot, -8.85, railY / 2, 0);
    box(g, [0.04, railY, 14], m.wainscot, 8.85, railY / 2, 0);

    // Moulded boiserie recessed panels along left & back walls
    for (let z = -5.8; z <= 5.8; z += 1.65) {
      if (Math.abs(z + 1.4) > 0.95) {
        box(g, [0.025, 0.76, 1.25], m.wainscotDark, -8.83, 0.60, z);
      }
      if (z > 1.8) {
        box(g, [0.025, 0.76, 1.25], m.wainscotDark, 8.83, 0.60, z);
      }
    }
    box(g, [18, 0.07, 0.10], m.walnutDark, 0, railY, -6.82);
    for (const x of [-8.82, 8.82]) {
      box(g, [0.10, 0.07, 14], m.walnutDark, x, railY, 0);
      box(g, [0.09, 0.13, 14], m.walnutDark, x, 0.065, 0);
    }
    box(g, [18, 0.13, 0.09], m.walnutDark, 0, 0.065, -6.83);

    // ------------------------------- 2. Recessed Window & Parallax Skyline
    box(g, [7.4, 3.0, 0.03], m.window, -2.4, 2.52, -7.10);
    // Deep walnut & stone window casing + broad sill ledge
    box(g, [8.0, 0.18, 0.36], m.walnutDark, -2.4, 4.08, -6.88);
    box(g, [8.1, 0.12, 0.58], m.marbleDark, -2.4, 0.98, -6.74, true);
    for (const x of [-6.2, 1.4]) box(g, [0.18, 3.24, 0.36], m.walnutDark, x, 2.52, -6.88);
    // Mullion grid
    for (const x of [-4.3, -2.4, -0.5]) box(g, [0.08, 3.0, 0.12], m.frame, x, 2.52, -7.06);
    box(g, [7.4, 0.08, 0.12], m.frame, -2.4, 2.95, -7.06);

    // Brass curtain rod + pleated burgundy velvet drapes
    cyl(g, 0.022, 0.022, 8.8, m.brass, -2.4, 4.16, -6.56, 10, false, [0, 0, Math.PI / 2]);
    for (const sideX of [-6.52, 1.72]) {
      for (let f = 0; f < 6; f++) {
        const fx = sideX - 0.28 + f * 0.11;
        const fz = -6.58 + (f % 2) * 0.045;
        cyl(g, 0.068, 0.078, 4.08, m.curtain, fx, 2.08, fz, 10, true);
      }
      box(g, [0.72, 0.06, 0.18], m.brass, sideX, 1.55, -6.56);
    }

    // Parallax night city skyline outside the glass
    panel(g, 20, 9.5, m.skyBackdrop, -2.4, 3.8, -11.6);
    // Distant tower silhouettes
    for (let i = 0; i < 16; i++) {
      const bw = 0.65 + (i % 3) * 0.28;
      const bh = 1.4 + ((i * 5 + 3) % 6) * 0.52;
      const bx = -9.4 + i * 1.02;
      box(g, [bw, bh, 0.3], m.cityFar, bx, 0.8 + bh / 2, -10.2);
    }
    // Mid-ground illuminated buildings
    for (let i = 0; i < 13; i++) {
      const bw = 0.58 + (i % 3) * 0.24;
      const bh = 0.85 + ((i * 7) % 5) * 0.48;
      const bx = -8.2 + i * 1.08;
      box(g, [bw, bh, 0.42], m.cityNear, bx, 0.9 + bh / 2, -8.55);
      for (let r = 0; r < 5; r++) {
        if ((i + r) % 3 === 0) continue;
        const lMat = (i + r) % 4 === 0 ? m.cityLightCool : m.cityLightWarm;
        box(
          g,
          [bw * 0.26, 0.07, 0.02],
          lMat,
          bx - bw * 0.20 + (r % 2) * bw * 0.40,
          1.18 + r * 0.28,
          -8.33
        );
      }
    }
    // Moon + soft atmospheric halo
    const moon = new THREE.Mesh(new THREE.CircleGeometry(0.38, 28), m.glassLight);
    moon.position.set(0.35, 3.62, -11.3);
    g.add(moon);

    // ------------------------------- 3. Woven Medallion Rug & Desk Suite
    box(g, [7.8, 0.018, 5.2], m.rug, 0, 0.015, -0.65);

    // Monumental Inherited Partner's Desk (centered at z = -3.6)
    const dz = -3.6;
    box(g, [4.68, 0.09, 1.94], m.deskTop, 0, 0.775, dz, true);
    box(g, [4.74, 0.022, 2.00], m.brass, 0, 0.725, dz);
    box(g, [4.56, 0.05, 1.84], m.walnutDark, 0, 0.70, dz, true);

    // Twin fluted walnut pedestals + recessed modesty panel with brass trim
    for (const px of [-1.62, 1.62]) {
      box(g, [1.12, 0.66, 1.72], m.walnut, px, 0.34, dz, true);
      box(g, [1.16, 0.06, 1.76], m.walnutDark, px, 0.03, dz);
      // Front fluted architectural relief + rear drawers
      for (let f = -3; f <= 3; f++) {
        box(g, [0.04, 0.54, 0.025], m.walnutDark, px + f * 0.13, 0.35, dz + 0.87);
      }
      for (let d = 0; d < 3; d++) {
        box(g, [0.92, 0.17, 0.03], m.walnutDark, px, 0.16 + d * 0.20, dz - 0.87);
        box(g, [0.16, 0.022, 0.025], m.brass, px, 0.18 + d * 0.20, dz - 0.89);
      }
    }
    box(g, [2.16, 0.58, 0.08], m.walnutDark, 0, 0.36, dz + 0.32, true);
    box(g, [1.76, 0.38, 0.02], m.brass, 0, 0.36, dz + 0.365);

    // Oxblood leather desk blotter with brass corner guards
    box(g, [2.15, 0.018, 1.02], m.leatherDark, 0, 0.828, dz - 0.04);
    for (const [cx, cz] of [[-1.04, -0.52], [1.04, -0.52], [-1.04, 0.44], [1.04, 0.44]]) {
      box(g, [0.08, 0.022, 0.08], m.brass, cx, 0.83, dz + cz);
    }

    // === CANON PROP: The Open Club Ledger ===
    const ledgerGroup = new THREE.Group();
    ledgerGroup.position.set(-1.28, 0.835, dz + 0.14);
    ledgerGroup.rotation.y = 0.12;
    g.add(ledgerGroup);
    box(ledgerGroup, [0.68, 0.045, 0.46], m.navyDark, 0, 0.022, 0, true);
    box(ledgerGroup, [0.64, 0.024, 0.42], m.paper, 0, 0.052, 0);
    panel(ledgerGroup, 0.63, 0.41, m.ledgerPages, 0, 0.065, 0, -Math.PI / 2, 0);
    box(ledgerGroup, [0.018, 0.006, 0.48], m.red, 0.02, 0.067, 0.03); // Crimson ribbon marker

    // Stacked club contracts, brass nameplate & fountain pen stand
    for (let i = 0; i < 3; i++) {
      box(g, [0.38, 0.016, 0.28], i === 0 ? m.red : m.paper, -0.18 + i * 0.02, 0.845 + i * 0.017, dz + 0.06 + i * 0.03);
    }
    box(g, [0.16, 0.025, 0.09], m.marbleDark, 0.56, 0.848, dz + 0.08);
    cyl(g, 0.008, 0.011, 0.19, m.brass, 0.58, 0.92, dz + 0.08, 8, false, [0, 0, -0.55]);
    box(g, [0.42, 0.07, 0.06], m.walnutDark, 0, 0.855, dz + 0.68, true, [-0.25, 0, 0]);
    box(g, [0.38, 0.045, 0.015], m.brass, 0, 0.858, dz + 0.71, false, [-0.25, 0, 0]);

    // Classic Brass & Emerald Banker's Desk Lamp
    cyl(g, 0.14, 0.16, 0.035, m.brass, 1.58, 0.838, dz + 0.10, 18);
    cyl(g, 0.016, 0.020, 0.52, m.brass, 1.62, 1.10, dz + 0.10, 10);
    cyl(g, 0.014, 0.014, 0.24, m.brass, 1.51, 1.36, dz + 0.10, 10, false, [0, 0, 1.15]);
    const bankerShade = cyl(g, 0.11, 0.11, 0.30, m.lampEmerald, 1.40, 1.39, dz + 0.10, 14, true, [Math.PI / 2, 0, 0]);
    bankerShade.scale.set(1, 1, 0.65);
    box(g, [0.16, 0.015, 0.26], m.glassLight, 1.40, 1.33, dz + 0.10);
    const deskLight = new THREE.PointLight(0xffcb88, 9.5, 6.2, 2);
    deskLight.position.set(1.36, 1.26, dz + 0.10);
    g.add(deskLight);

    // ------------------------------- 4. Executive & Visitor Chairs
    // High-back tufted oxblood owner's chair at [0.6, 0, -5.15] (leaves [-0.8, -4.9] clear!)
    const ownerChair = new THREE.Group();
    ownerChair.position.set(0.62, 0, -5.15);
    ownerChair.rotation.y = 0.08;
    box(ownerChair, [0.78, 0.13, 0.74], m.leather, 0, 0.50, 0, true);
    box(ownerChair, [0.80, 0.05, 0.76], m.walnutDark, 0, 0.42, 0);
    box(ownerChair, [0.76, 1.06, 0.13], m.leather, 0, 1.06, -0.34, true, [-0.08, 0, 0]);
    box(ownerChair, [0.66, 0.22, 0.14], m.leatherDark, 0, 1.54, -0.38, true);
    for (const sx of [-0.38, 0.38]) {
      box(ownerChair, [0.08, 0.05, 0.62], m.leatherDark, sx, 0.70, -0.02, true);
      cyl(ownerChair, 0.024, 0.024, 0.22, m.brass, sx, 0.58, 0.20, 8);
      cyl(ownerChair, 0.024, 0.024, 0.22, m.brass, sx, 0.58, -0.24, 8);
    }
    cyl(ownerChair, 0.045, 0.055, 0.36, m.dark, 0, 0.24, 0, 10);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      box(ownerChair, [0.06, 0.04, 0.38], m.walnutDark, Math.sin(a) * 0.19, 0.06, Math.cos(a) * 0.19, false, [0, a, 0]);
    }
    g.add(ownerChair);

    // Two tailored walnut-and-leather visitor club armchairs
    for (const [cx, cz, rot] of [[-2.7, -1.2, Math.PI - 0.24], [2.3, -1.5, Math.PI + 0.28]]) {
      const chair = new THREE.Group();
      chair.position.set(cx, 0, cz);
      chair.rotation.y = rot;
      box(chair, [0.82, 0.14, 0.74], m.leather, 0, 0.45, 0, true);
      box(chair, [0.80, 0.78, 0.14], m.leather, 0, 0.86, -0.33, true, [-0.10, 0, 0]);
      for (const sx of [-0.38, 0.38]) {
        box(chair, [0.09, 0.26, 0.70], m.leatherDark, sx, 0.58, -0.01, true);
        box(chair, [0.095, 0.04, 0.71], m.walnut, sx, 0.72, -0.01);
      }
      for (const sx of [-0.33, 0.33]) {
        for (const sz of [-0.28, 0.28]) {
          cyl(chair, 0.032, 0.022, 0.38, m.walnutDark, sx, 0.19, sz, 8, true);
          cyl(chair, 0.023, 0.022, 0.05, m.brass, sx, 0.025, sz, 8);
        }
      }
      g.add(chair);
    }

    // Low dark-marble & brass occasional table (placed at [0, -0.78] so [0, -1.7] mark stays spacious)
    cyl(g, 0.42, 0.42, 0.04, m.marbleDark, 0, 0.48, -0.78, 28, true);
    cyl(g, 0.43, 0.43, 0.018, m.brass, 0, 0.47, -0.78, 28);
    cyl(g, 0.05, 0.07, 0.44, m.walnutDark, 0, 0.24, -0.78, 12);
    cyl(g, 0.24, 0.26, 0.03, m.brass, 0, 0.015, -0.78, 20);

    // ------------------------------- 5. Illuminated Silverware Vitrine Wall
    const sx = 8.52, sz = -4.3;
    // Full-height walnut architectural cabinetry with 3 bays
    box(g, [0.58, 4.05, 5.76], m.walnutDark, sx + 0.06, 2.025, sz, true);
    box(g, [0.06, 3.85, 5.56], m.navyDark, sx + 0.26, 2.05, sz);
    // Lower closed credenza doors (y = 0..0.82)
    box(g, [0.56, 0.82, 5.68], m.walnut, sx, 0.41, sz, true);
    for (let b = 0; b < 6; b++) {
      const bzPos = sz - 2.35 + b * 0.94;
      box(g, [0.03, 0.66, 0.84], m.walnutDark, sx - 0.27, 0.42, bzPos);
      cyl(g, 0.014, 0.014, 0.14, m.brass, sx - 0.29, 0.48, bzPos + (b % 2 ? -0.32 : 0.32), 8);
    }

    // Vertical pilasters + illuminated shelves
    for (const pz of [sz - 2.82, sz - 0.94, sz + 0.94, sz + 2.82]) {
      box(g, [0.56, 3.22, 0.10], m.walnutDark, sx, 2.43, pz, true);
      box(g, [0.02, 3.18, 0.03], m.brass, sx - 0.28, 2.43, pz);
    }
    const shelfHeights = [0.84, 1.62, 2.40, 3.18, 3.96];
    for (const sy of shelfHeights) {
      box(g, [0.54, 0.06, 5.64], m.walnut, sx, sy, sz);
      if (sy > 0.9) {
        box(g, [0.03, 0.015, 5.40], m.glassLight, sx - 0.16, sy - 0.035, sz);
      }
    }
    for (const lz of [sz - 1.88, sz, sz + 1.88]) {
      const vitrinePt = new THREE.PointLight(0xffdaa0, 3.2, 4.2, 2);
      vitrinePt.position.set(sx - 0.35, 2.45, lz);
      g.add(vitrinePt);
    }

    // Left & middle bays: curated club archives, bound ledgers, and bookends
    for (let shelf = 0; shelf < 3; shelf++) {
      const baseY = shelfHeights[shelf] + 0.03;
      for (let i = 0; i < 11; i++) {
        if ((i + shelf * 2) % 6 === 0) continue;
        const bh = 0.34 + ((i * 3 + shelf) % 4) * 0.06;
        const bzBook = sz - 2.58 + i * 0.30;
        const bMat = m.books[(i + shelf) % m.books.length];
        box(g, [0.28, bh, 0.085], bMat, sx - 0.02, baseY + bh / 2, bzBook, true);
        box(g, [0.285, 0.02, 0.088], m.brass, sx - 0.02, baseY + bh * 0.78, bzBook);
      }
    }

    // Right bay & central display: Club Silverware Collection
    trophyCup(g, m, sx - 0.02, 0.87, sz + 1.88, 1.12, m.brass);
    trophyCup(g, m, sx - 0.02, 1.65, sz + 1.52, 0.86, m.silver);
    trophyCup(g, m, sx - 0.02, 1.65, sz + 2.26, 0.82, m.brass);
    silverShield(g, m, sx - 0.02, 2.43, sz + 1.88, 1.05);
    silverShield(g, m, sx - 0.02, 2.43, sz, 0.95);
    // Golden match ball on walnut pedestal
    box(g, [0.22, 0.08, 0.22], m.walnutDark, sx - 0.02, 0.91, sz);
    const goldBall = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 2), m.brass);
    goldBall.position.set(sx - 0.02, 1.06, sz);
    g.add(goldBall);

    // ------------------------------- 6. Stadium Scale Model Plinth (Front-Right)
    // Positioned at [6.4, *, 3.2] — adds narrative richness in wide shots without blocking sightlines
    const mx = 6.4, mz = 3.2;
    box(g, [1.95, 0.84, 1.45], m.walnutDark, mx, 0.42, mz, true);
    box(g, [2.02, 0.05, 1.52], m.marbleDark, mx, 0.865, mz);
    box(g, [2.04, 0.02, 1.54], m.brass, mx, 0.84, mz);
    // Miniature Buluh FC pitch, stands, and roof inside an acrylic display vitrine
    box(g, [1.26, 0.02, 0.86], m.pitchMini, mx, 0.90, mz);
    for (const szSide of [-0.52, 0.52]) {
      box(g, [1.24, 0.14, 0.16], m.trim, mx, 0.96, mz + szSide);
      box(g, [1.28, 0.025, 0.20], m.navy, mx, 1.05, mz + szSide);
    }
    for (const sxSide of [-0.72, 0.72]) box(g, [0.14, 0.10, 0.82], m.trim, mx + sxSide, 0.94, mz);
    box(g, [1.86, 0.44, 1.36], m.vitrineGlass, mx, 1.11, mz);

    // ------------------------------- 7. Framed Jerseys, Clock, Door & Sideboard
    museumJerseyFrame(g, m, 3.7, 2.62, -6.82, '7', 1.15, 1.45);
    museumJerseyFrame(g, m, 6.7, 2.62, -6.82, '10', 1.15, 1.45);

    // Roman-numeral brass heritage wall clock
    cyl(g, 0.34, 0.36, 0.06, m.brass, 5.2, 3.48, -6.83, 32, true, [Math.PI / 2, 0, 0]);
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.30, 32), m.clockDial);
    dial.position.set(5.2, 3.48, -6.795);
    g.add(dial);
    for (const [len, width, angle] of [[0.14, 0.024, -0.55], [0.21, 0.016, 0.42]]) {
      const pivot = new THREE.Group();
      pivot.position.set(5.2, 3.48, -6.785);
      pivot.rotation.z = angle;
      box(pivot, [width, len, 0.015], m.ink, 0, len / 2, 0);
      g.add(pivot);
    }
    cyl(g, 0.022, 0.022, 0.02, m.brass, 5.2, 3.48, -6.78, 12, false, [Math.PI / 2, 0, 0]);

    // Classical walnut entrance door with pediment architrave at [-8.85, *, -1.4]
    box(g, [0.14, 2.72, 1.52], m.walnutDark, -8.84, 1.36, -1.4);
    box(g, [0.22, 0.14, 1.68], m.walnutDark, -8.81, 2.76, -1.4, true);
    box(g, [0.08, 2.52, 1.28], m.walnut, -8.79, 1.26, -1.4);
    for (const dy of [0.68, 1.88]) {
      box(g, [0.03, 0.82, 0.92], m.walnutDark, -8.745, dy, -1.4);
    }
    box(g, [0.03, 0.24, 0.06], m.brass, -8.74, 1.08, -0.92);
    cyl(g, 0.016, 0.016, 0.13, m.brass, -8.71, 1.08, -0.96, 8);

    // 4 m Fluted Walnut & Dark-Marble Sideboard Credenza at [-8.45, *, 2.4]
    box(g, [0.60, 0.88, 4.0], m.walnut, -8.45, 0.44, 2.4, true);
    box(g, [0.66, 0.05, 4.12], m.marbleDark, -8.45, 0.905, 2.4, true);
    box(g, [0.67, 0.018, 4.14], m.brass, -8.45, 0.875, 2.4);
    for (let d = 0; d < 4; d++) {
      const dzDoor = 0.9 + d * 1.0;
      box(g, [0.03, 0.68, 0.88], m.walnutDark, -8.14, 0.45, dzDoor);
      cyl(g, 0.014, 0.014, 0.16, m.brass, -8.11, 0.48, dzDoor + (d % 2 ? -0.34 : 0.34), 8);
    }
    trophyCup(g, m, -8.42, 0.93, 1.15, 0.92, m.silver);
    trophyCup(g, m, -8.42, 0.93, 3.65, 0.78, m.brass);
    // Warm accent table lamp on sideboard
    cyl(g, 0.10, 0.13, 0.28, m.brass, -8.42, 1.07, 2.4, 14, true);
    cyl(g, 0.18, 0.24, 0.22, m.paper, -8.42, 1.32, 2.4, 18, true);
    const sbLight = new THREE.PointLight(0xffcf92, 4.5, 5.2, 2);
    sbLight.position.set(-8.22, 1.32, 2.4);
    g.add(sbLight);

    // Framed Club Crest Portrait on left wall between doorway and sideboard
    const crestFrame = new THREE.Group();
    crestFrame.position.set(-8.82, 2.65, 0.35);
    crestFrame.rotation.y = Math.PI / 2;
    g.add(crestFrame);
    box(crestFrame, [1.08, 1.36, 0.07], m.walnutDark, 0, 0, 0, true);
    box(crestFrame, [1.10, 1.38, 0.03], m.brass, 0, 0, -0.015);
    panel(crestFrame, 0.92, 1.20, m.portrait, 0, 0, 0.038);

    // Architectural Ficus / Botanical Corner Planters
    architecturalPlant(g, m, -8.0, -6.05, 1.05);
    architecturalPlant(g, m, 8.05, 5.45, 0.98);

    // ------------------------------- 8. Sculptural Pendants & Studio Lighting
    // Twin brass-and-alabaster dome pendants suspended over the oversized desk
    for (const px of [-1.45, 1.45]) {
      cyl(g, 0.06, 0.06, 0.03, m.brass, px, 4.32, dz, 12);
      cyl(g, 0.010, 0.010, 0.80, m.brass, px, 3.92, dz, 8);
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
        m.dark
      );
      dome.position.set(px, 3.38, dz);
      g.add(dome);
      cyl(g, 0.322, 0.322, 0.025, m.brass, px, 3.36, dz, 24);
      const diffuser = new THREE.Mesh(new THREE.CircleGeometry(0.30, 24), m.glassLight);
      diffuser.position.set(px, 3.35, dz);
      diffuser.rotation.x = Math.PI / 2;
      g.add(diffuser);
      const pLight = new THREE.PointLight(0xffd79e, 11, 8.5, 2);
      pLight.position.set(px, 3.26, dz);
      g.add(pLight);
    }

    // Suspended brass ring chandelier over the foreground lounge/rug
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.028, 10, 40), m.brass);
    ring.position.set(0, 3.68, 1.2);
    ring.rotation.x = Math.PI / 2;
    g.add(ring);
    const ringGlow = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.016, 8, 40), m.glassLight);
    ringGlow.position.set(0, 3.65, 1.2);
    ringGlow.rotation.x = Math.PI / 2;
    g.add(ringGlow);
    for (let c = 0; c < 4; c++) {
      const a = (c / 4) * Math.PI * 2 + Math.PI / 4;
      cyl(g, 0.008, 0.008, 0.66, m.brass, Math.cos(a) * 0.95, 4.01, 1.2 + Math.sin(a) * 0.95, 6);
    }
    for (const lx of [-3.2, 3.2]) {
      const loungePt = new THREE.PointLight(0xffeed6, 7.5, 9.5, 2);
      loungePt.position.set(lx, 3.85, 1.6);
      g.add(loungePt);
    }

    // Cool-blue lunar rim + city glow coming through the recessed window
    const windowMoonGlow = new THREE.PointLight(0x9ec4f2, 22, 14, 2);
    windowMoonGlow.position.set(-2.4, 2.85, -6.45);
    g.add(windowMoonGlow);

    g.add(new THREE.AmbientLight(0xfff2e2, 0.38));
    g.add(new THREE.HemisphereLight(0xf3e7d5, 0x3b332b, 0.78));

    const key = new THREE.DirectionalLight(0xffeed4, 2.15);
    key.position.set(-5.5, 9.5, 7.5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -12;
    key.shadow.camera.right = 12;
    key.shadow.camera.top = 12;
    key.shadow.camera.bottom = -12;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 38;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.025;
    g.add(key);

    const fill = new THREE.DirectionalLight(0x9abbe8, 0.68);
    fill.position.set(-8.5, 5.2, -5.0);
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
    const textures = new Set();
    this.group.traverse((o) => {
      if (!o.isMesh && !o.isLine) return;
      if (o.geometry) geometries.add(o.geometry);
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((mm) => {
        if (!mm) return;
        materials.add(mm);
        if (mm.map) textures.add(mm.map);
        if (mm.emissiveMap) textures.add(mm.emissiveMap);
      });
    });
    textures.forEach((tt) => tt.dispose());
    geometries.forEach((gg) => gg.dispose());
    materials.forEach((mm) => mm.dispose());
    this.group.removeFromParent();
  }
}
