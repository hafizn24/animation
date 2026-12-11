import * as THREE from 'three';

// Buluh FC — The Young Owner's Inherited 5th-Division Office (18 x 14 m, 4.4 m ceiling).
// An oversized old 1980s community-clubhouse upstairs room: worn vinyl floor tiles,
// painted plaster dado walls, fluorescent tube battens, vertical window blinds looking
// onto local two-storey shophouses, an inherited heavy timber desk with the club ledger,
// lever-arch binder shelves, steel filing cabinets, cardboard kit boxes, and district cups.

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

// Single-sided inward-facing plane: solid from inside, invisible from outside.
function panel(parent, w, h, material, x, y, z, rx = 0, ry = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, 0);
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function makeCanvasTexture(w, h, drawFn, fallbackHex = 0x5c584f) {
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

function districtTrophy(parent, m, x, y, z, s = 1, cupMat = null) {
  const metal = cupMat || m.brassOld;
  const t = new THREE.Group();
  t.position.set(x, y, z);
  t.scale.setScalar(s);
  // Humble plastic/wood square base + small foil plate
  box(t, [0.18, 0.07, 0.18], m.woodDark, 0, 0.035, 0, true);
  box(t, [0.11, 0.03, 0.01], m.brassOld, 0, 0.035, 0.092);
  cyl(t, 0.025, 0.045, 0.13, metal, 0, 0.13, 0, 10);
  cyl(t, 0.10, 0.045, 0.18, metal, 0, 0.28, 0, 14, true);
  for (const sx of [-0.095, 0.095]) {
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.01, 6, 12, Math.PI), metal);
    handle.position.set(sx, 0.29, 0);
    handle.rotation.z = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
    t.add(handle);
  }
  parent.add(t);
}

function pottedOfficePlant(parent, m, x, z, s = 1) {
  const pg = new THREE.Group();
  pg.position.set(x, 0, z);
  pg.scale.setScalar(s);
  // Cheap terracotta-plastic pot with saucer
  cyl(pg, 0.30, 0.29, 0.04, m.potDark, 0, 0.02, 0, 14);
  cyl(pg, 0.31, 0.23, 0.46, m.pot, 0, 0.25, 0, 14, true);
  for (let i = 0; i < 9; i++) {
    const a = i * 1.9;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), m.plant);
    leaf.position.set(Math.cos(a) * 0.22, 0.68 + (i % 3) * 0.22, Math.sin(a) * 0.22);
    leaf.scale.set(0.45, 1.35, 0.45);
    leaf.rotation.z = Math.sin(i) * 0.5;
    leaf.castShadow = true;
    pg.add(leaf);
  }
  parent.add(pg);
}

function simpleFramedShirt(parent, m, x, y, z, w = 1.05, h = 1.30) {
  const fg = new THREE.Group();
  fg.position.set(x, y, z);
  // Simple painted wooden frame (no museum lights or brass trim)
  box(fg, [w + 0.12, h + 0.12, 0.06], m.woodDark, 0, 0, 0, true);
  box(fg, [w, h, 0.04], m.boardBack, 0, 0, 0.02);
  const jw = w * 0.56, jh = h * 0.56;
  const stripes = 7, sw = jw / stripes;
  for (let i = 0; i < stripes; i++) {
    box(fg, [sw, jh, 0.025], i % 2 ? m.jerseyWhite : m.jersey, -jw / 2 + sw * (i + 0.5), 0.04, 0.045);
  }
  for (const [sx, rot] of [[-jw * 0.58, 0.35], [jw * 0.58, -0.35]]) {
    box(fg, [jw * 0.28, jh * 0.44, 0.024], m.jersey, sx, 0.14, 0.044, false, [0, 0, rot]);
  }
  box(fg, [jw * 0.34, 0.05, 0.03], m.jerseyWhite, 0, 0.04 + jh / 2, 0.048);
  // Paper label taped at bottom
  box(fg, [w * 0.48, 0.08, 0.02], m.paper, 0, -h * 0.38, 0.045);
  parent.add(fg);
}

export class YoungOwnerOfficeApp {
  constructor(scene = null) {
    this.group = new THREE.Group();
    this.group.name = 'YoungOwnerOffice';
    this.ambience = { background: 0x11151b, fog: null };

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
    // 1980s beige-grey municipal vinyl/linoleum square floor tiles
    const vinylFloorTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#8b8374';
      ctx.fillRect(0, 0, w, h);
      const tones = ['#8f8778', '#857d6e', '#938b7c', '#80786a'];
      const ts = 64;
      for (let y = 0; y < h; y += ts) {
        for (let x = 0; x < w; x += ts) {
          ctx.fillStyle = tones[((x / ts) + (y / ts)) % tones.length];
          ctx.fillRect(x + 1, y + 1, ts - 2, ts - 2);
          // Subtle scuff speckling
          ctx.fillStyle = 'rgba(50,45,38,0.12)';
          ctx.fillRect(x + 14, y + 22, 10, 4);
        }
      }
    }, 0x8b8374);
    vinylFloorTex.wrapS = vinylFloorTex.wrapT = THREE.RepeatWrapping;
    vinylFloorTex.repeat.set(6, 4.5);

    // Faded, practical flat-weave office carpet mat
    const rugTex = makeCanvasTexture(512, 384, (ctx, w, h) => {
      ctx.fillStyle = '#5e3836';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#3d2524';
      ctx.lineWidth = 18;
      ctx.strokeRect(12, 12, w - 24, h - 24);
      ctx.strokeStyle = '#a88c5a';
      ctx.lineWidth = 4;
      ctx.strokeRect(30, 30, w - 60, h - 60);
    }, 0x5e3836);

    // Hand-ruled cashbook ledger with red/black ink columns
    const ledgerTex = makeCanvasTexture(512, 384, (ctx, w, h) => {
      ctx.fillStyle = '#efe7d4';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(40,30,20,0.22)';
      ctx.fillRect(w / 2 - 8, 0, 16, h);
      for (const px of [20, w / 2 + 16]) {
        const pw = w / 2 - 36;
        ctx.strokeStyle = '#bf5a5a';
        ctx.lineWidth = 2;
        ctx.strokeRect(px, 24, pw, h - 48);
        ctx.strokeStyle = 'rgba(70,95,130,0.35)';
        ctx.lineWidth = 1;
        for (let y = 48; y < h - 30; y += 18) {
          ctx.beginPath();
          ctx.moveTo(px, y);
          ctx.lineTo(px + pw, y);
          ctx.stroke();
          if (y < 260 && y % 36 === 0) {
            ctx.fillStyle = '#2b303a';
            ctx.fillRect(px + 8, y - 8, 84, 4);
            ctx.fillStyle = y === 156 ? '#a82028' : '#2b303a';
            ctx.fillRect(px + pw - 44, y - 8, 32, 4);
          }
        }
      }
    }, 0xefe7d4);

    // Cheap plastic Arabic-numeral quartz office wall clock
    const clockTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#f5f3ec';
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 120, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1e2229';
      ctx.font = 'bold 22px sans-serif';
      ctx.textAlign = 'center';
      for (let i = 1; i <= 12; i++) {
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        ctx.fillText(String(i), w / 2 + Math.cos(a) * 92, h / 2 + Math.sin(a) * 92 + 8);
      }
    }, 0xf5f3ec);

    // Pinned noticeboard & fixture calendar on left wall
    const noticeTex = makeCanvasTexture(512, 384, (ctx, w, h) => {
      ctx.fillStyle = '#9e7649';
      ctx.fillRect(0, 0, w, h);
      // Pinned A4 fixture lists, league table & receipts
      const papers = [
        [34, 32, 130, 175, '#f6f3ea'],
        [185, 28, 145, 160, '#fff9d6'],
        [350, 42, 125, 170, '#f2efe6'],
        [52, 222, 165, 125, '#e8f1f5'],
        [250, 210, 195, 138, '#f6f3ea'],
      ];
      for (const [x, y, pw, ph, col] of papers) {
        ctx.fillStyle = col;
        ctx.fillRect(x, y, pw, ph);
        ctx.fillStyle = '#b8252e';
        ctx.fillRect(x + pw / 2 - 5, y + 6, 10, 10);
        ctx.fillStyle = '#444';
        for (let ly = y + 30; ly < y + ph - 16; ly += 16) {
          ctx.fillRect(x + 12, ly, pw - 28, 3);
        }
      }
    }, 0x9e7649);

    return {
      vinylFloor: new THREE.MeshStandardMaterial({ map: vinylFloorTex, roughness: 0.82 }),
      concreteSub: mat(0x52504a, 0.95),
      wallUpper: mat(0xe4dfd2, 0.92),
      wallDado: mat(0x33473f, 0.86), // Faded municipal green-slate dado paint
      skirting: mat(0x4a3828, 0.85),
      ceiling: mat(0xebe7dc, 0.94),
      beam: mat(0xd8d3c6, 0.9),
      woodOld: mat(0x593d28, 0.78),
      woodDark: mat(0x3d291a, 0.82),
      laminateTop: mat(0x6b4c32, 0.72),
      vinylChair: mat(0x2b2d30, 0.68),
      vinylVisitor: mat(0x5c2c28, 0.72),
      steelCabinet: mat(0x7c8285, 0.62, 0.35),
      steelDark: mat(0x32373d, 0.58, 0.45),
      cardboard: mat(0xa68154, 0.92),
      tape: mat(0xc9b07a, 0.75),
      rug: new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.96 }),
      ledgerPages: new THREE.MeshStandardMaterial({ map: ledgerTex, roughness: 0.9 }),
      clockDial: new THREE.MeshStandardMaterial({ map: clockTex, roughness: 0.6 }),
      corkboard: new THREE.MeshStandardMaterial({ map: noticeTex, roughness: 0.92 }),
      paper: mat(0xf2ede0, 0.94),
      ink: mat(0x20232a, 0.6),
      windowGlass: new THREE.MeshStandardMaterial({
        color: 0x182636, roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.26, depthWrite: false,
      }),
      aluFrame: mat(0x9aa0a6, 0.48, 0.55),
      blinds: mat(0xd8d2c5, 0.88),
      fluoroTube: new THREE.MeshBasicMaterial({ color: 0xf7f4e8 }),
      warmBulb: new THREE.MeshBasicMaterial({ color: 0xffd89c }),
      red: mat(0x9e2028, 0.82),
      navy: mat(0x233044, 0.85),
      boardBack: mat(0x1f2630, 0.9),
      brassOld: mat(0xb89246, 0.45, 0.55),
      silverOld: mat(0xc4c9cf, 0.38, 0.62),
      plant: mat(0x38613e, 0.86),
      pot: mat(0x7d492a, 0.85),
      potDark: mat(0x4f2e1a, 0.9),
      townWall: mat(0x18202c, 0.95),
      townRoof: mat(0x282322, 0.95),
      skyNight: new THREE.MeshBasicMaterial({ color: 0x0d1522 }),
      streetGlow: new THREE.MeshBasicMaterial({ color: 0xffcf86 }),
      jersey: mat(0xc2202a, 0.86),
      jerseyWhite: mat(0xf0eee6, 0.86),
      binders: [
        mat(0x223654, 0.82),
        mat(0x962128, 0.82),
        mat(0x28523a, 0.82),
        mat(0x33363b, 0.82),
        mat(0xb88a32, 0.82),
      ],
    };
  }

  _build() {
    const m = this._m, g = this.group;

    // ----------------------------------------- 1. Worn Vinyl Tile Floor & Shell
    box(g, [18, 0.12, 14], m.concreteSub, 0, -0.06, 0);
    box(g, [17.9, 0.012, 13.9], m.vinylFloor, 0, 0.006, 0);

    // Cutaway single-sided walls around the 7.4 x 3.0 m window opening
    panel(g, 2.9, 4.4, m.wallUpper, -7.55, 2.2, -6.875);
    panel(g, 7.7, 4.4, m.wallUpper, 5.15, 2.2, -6.875);
    panel(g, 7.4, 1.02, m.wallUpper, -2.4, 0.51, -6.875);
    panel(g, 7.4, 0.38, m.wallUpper, -2.4, 4.21, -6.875);
    panel(g, 14, 4.4, m.wallUpper, -8.875, 2.2, 0, 0, Math.PI / 2);
    panel(g, 14, 4.4, m.wallUpper, 8.875, 2.2, 0, 0, -Math.PI / 2);
    panel(g, 18, 14, m.ceiling, 0, 4.34, 0, Math.PI / 2, 0);

    // Plain painted concrete structural ceiling beams (no luxury walnut coffers!)
    for (const z of [-2.4, 2.4]) box(g, [17.9, 0.22, 0.28], m.beam, 0, 4.24, z);
    box(g, [18.0, 0.20, 0.24], m.beam, 0, 4.25, 6.88);

    // Simple half-height painted dado wall + plain timber dado strip & skirting
    const dadoH = 1.12;
    box(g, [2.9, dadoH, 0.025], m.wallDado, -7.55, dadoH / 2, -6.86);
    box(g, [7.7, dadoH, 0.025], m.wallDado, 5.15, dadoH / 2, -6.86);
    box(g, [7.4, 0.96, 0.025], m.wallDado, -2.4, 0.48, -6.86);
    box(g, [0.025, dadoH, 14], m.wallDado, -8.86, dadoH / 2, 0);
    box(g, [0.025, dadoH, 14], m.wallDado, 8.86, dadoH / 2, 0);

    box(g, [18, 0.045, 0.05], m.skirting, 0, dadoH, -6.84);
    box(g, [18, 0.09, 0.04], m.skirting, 0, 0.045, -6.85);
    for (const x of [-8.84, 8.84]) {
      box(g, [0.05, 0.045, 14], m.skirting, x, dadoH, 0);
      box(g, [0.04, 0.09, 14], m.skirting, x, 0.045, 0);
    }

    // Wall-mounted AC split unit high on left wall (classic Malaysian clubhouse office!)
    box(g, [0.26, 0.30, 1.08], m.paper, -8.72, 3.65, -4.2, true);
    box(g, [0.27, 0.04, 1.02], m.steelDark, -8.71, 3.53, -4.2);

    // --------------------- 2. Aluminium Window, Vertical Blinds & Local Town
    box(g, [7.4, 3.0, 0.03], m.windowGlass, -2.4, 2.52, -7.08);
    box(g, [7.8, 0.12, 0.24], m.aluFrame, -2.4, 4.06, -6.88);
    box(g, [7.9, 0.08, 0.42], m.woodOld, -2.4, 0.98, -6.78, true); // Plain timber sill
    for (const x of [-6.15, -4.3, -2.4, -0.5, 1.35]) {
      box(g, [0.07, 3.04, 0.12], m.aluFrame, x, 2.52, -6.96);
    }
    box(g, [7.4, 0.06, 0.10], m.aluFrame, -2.4, 2.52, -6.96);

    // Office vertical blinds bunched at both ends + pelmet track
    box(g, [7.7, 0.07, 0.12], m.aluFrame, -2.4, 4.12, -6.68);
    for (const sideX of [-5.85, 1.05]) {
      for (let b = 0; b < 7; b++) {
        box(g, [0.11, 3.02, 0.02], m.blinds, sideX - 0.24 + b * 0.08, 2.56, -6.68, true, [0, 0.35, 0]);
      }
    }

    // Humble small-town backdrop outside: low 2-storey shophouses & streetlamp (no skyscrapers!)
    panel(g, 20, 9, m.skyNight, -2.4, 3.6, -11.5);
    for (let i = 0; i < 8; i++) {
      const sw = 1.65;
      const sh = 1.6 + (i % 2) * 0.35; // Low 2-storey shophouse row
      const sx = -8.2 + i * 1.75;
      box(g, [sw, sh, 0.5], m.townWall, sx, 0.9 + sh / 2, -9.2);
      box(g, [sw + 0.1, 0.18, 0.6], m.townRoof, sx, 0.9 + sh + 0.09, -9.2);
      if (i % 2 === 0) {
        box(g, [0.38, 0.28, 0.03], m.streetGlow, sx - 0.3, 1.95, -8.93);
      }
    }
    // Warm sodium streetlamp outside window + small moon
    cyl(g, 0.03, 0.04, 2.6, m.steelDark, -1.2, 2.0, -8.2, 6);
    box(g, [0.22, 0.06, 0.12], m.streetGlow, -1.05, 3.28, -8.2);
    const moon = new THREE.Mesh(new THREE.CircleGeometry(0.28, 20), m.warmBulb);
    moon.position.set(0.4, 3.65, -11.2);
    g.add(moon);

    // --------------------- 3. Inherited Oversized Timber Desk & Ledger
    // Simple faded flat-weave carpet in the middle of the big room
    box(g, [6.8, 0.015, 4.4], m.rug, 0, 0.012, -1.0);

    const dz = -3.6;
    // Heavy old 1980s inherited timber desk — sturdy, boxy, slightly worn, zero brass trim
    box(g, [4.4, 0.08, 1.82], m.laminateTop, 0, 0.77, dz, true);
    box(g, [4.28, 0.05, 1.72], m.woodDark, 0, 0.71, dz);
    for (const px of [-1.58, 1.58]) {
      box(g, [0.96, 0.68, 1.62], m.woodOld, px, 0.34, dz, true);
      for (let d = 0; d < 3; d++) {
        box(g, [0.82, 0.18, 0.025], m.woodDark, px, 0.16 + d * 0.21, dz - 0.82);
        box(g, [0.14, 0.025, 0.03], m.aluFrame, px, 0.18 + d * 0.21, dz - 0.84);
      }
    }
    box(g, [2.15, 0.58, 0.05], m.woodOld, 0, 0.38, dz + 0.35, true);

    // Green PVC cutting/writing mat instead of luxury stitched oxblood leather
    box(g, [1.65, 0.012, 0.82], m.wallDado, 0, 0.816, dz - 0.04);

    // === CANON PROP: The Open Club Financial Ledger ===
    const ledgerGroup = new THREE.Group();
    ledgerGroup.position.set(-1.18, 0.82, dz + 0.12);
    ledgerGroup.rotation.y = 0.10;
    g.add(ledgerGroup);
    box(ledgerGroup, [0.64, 0.04, 0.44], m.navy, 0, 0.02, 0, true);
    box(ledgerGroup, [0.60, 0.02, 0.40], m.paper, 0, 0.045, 0);
    panel(ledgerGroup, 0.59, 0.39, m.ledgerPages, 0, 0.056, 0, -Math.PI / 2, 0);

    // Practical 5th-div admin clutter: desktop calculator, plastic in-tray, receipt spike, mug
    box(g, [0.18, 0.025, 0.22], m.steelDark, -0.62, 0.83, dz + 0.08, true, [0, -0.18, 0]); // Calculator
    box(g, [0.34, 0.07, 0.42], m.steelCabinet, -1.78, 0.845, dz - 0.35, true); // Wire/plastic in-tray
    box(g, [0.28, 0.03, 0.36], m.paper, -1.78, 0.845, dz - 0.35);
    for (let i = 0; i < 3; i++) {
      box(g, [0.34, 0.015, 0.25], m.paper, -0.12 + i * 0.02, 0.83 + i * 0.016, dz + 0.05 + i * 0.03);
    }
    // Receipt spike with impaled chits + ceramic coffee mug + bic pen pot
    cyl(g, 0.05, 0.06, 0.015, m.steelCabinet, 0.52, 0.825, dz + 0.22, 10);
    cyl(g, 0.004, 0.004, 0.14, m.aluFrame, 0.52, 0.89, dz + 0.22, 6);
    box(g, [0.09, 0.02, 0.09], m.paper, 0.52, 0.86, dz + 0.22, false, [0.1, 0.4, 0]);
    cyl(g, 0.045, 0.042, 0.10, m.jerseyWhite, 0.78, 0.865, dz - 0.18, 12, true);

    // Simple painted metal gooseneck desk lamp
    cyl(g, 0.12, 0.13, 0.025, m.steelDark, 1.48, 0.825, dz + 0.08, 14);
    cyl(g, 0.012, 0.012, 0.48, m.steelDark, 1.50, 1.06, dz + 0.08, 8, false, [0, 0, 0.24]);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.18, 14, 1, true), m.steelDark);
    shade.position.set(1.34, 1.30, dz + 0.08);
    shade.rotation.z = -0.45;
    g.add(shade);
    const deskBulb = new THREE.PointLight(0xffcf8c, 7.5, 5.5, 2);
    deskBulb.position.set(1.32, 1.22, dz + 0.08);
    g.add(deskBulb);

    // --------------------- 4. Modest Office Swivel Chair & Visitor Chairs
    // Plain black vinyl swivel chair at [0.6, 0, -5.15] (keeps [-0.8, -4.9] mark clear)
    const ownerChair = new THREE.Group();
    ownerChair.position.set(0.62, 0, -5.15);
    ownerChair.rotation.y = 0.06;
    box(ownerChair, [0.64, 0.10, 0.62], m.vinylChair, 0, 0.48, 0, true);
    box(ownerChair, [0.60, 0.76, 0.09], m.vinylChair, 0, 0.90, -0.28, true);
    for (const sx of [-0.31, 0.31]) {
      box(ownerChair, [0.05, 0.03, 0.44], m.steelDark, sx, 0.66, -0.02);
      cyl(ownerChair, 0.018, 0.018, 0.18, m.steelDark, sx, 0.57, 0.12, 6);
    }
    cyl(ownerChair, 0.035, 0.035, 0.36, m.steelDark, 0, 0.24, 0, 8);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      box(ownerChair, [0.045, 0.035, 0.32], m.steelDark, Math.sin(a) * 0.16, 0.05, Math.cos(a) * 0.16, false, [0, a, 0]);
    }
    g.add(ownerChair);

    // Two tubular-steel & vinyl visitor chairs + plain laminate coffee table
    for (const [cx, cz, rot] of [[-2.4, -1.25, Math.PI - 0.22], [2.1, -1.45, Math.PI + 0.25]]) {
      const chair = new THREE.Group();
      chair.position.set(cx, 0, cz);
      chair.rotation.y = rot;
      box(chair, [0.58, 0.08, 0.54], m.vinylVisitor, 0, 0.44, 0, true);
      box(chair, [0.56, 0.42, 0.07], m.vinylVisitor, 0, 0.74, -0.24, true);
      for (const sx of [-0.26, 0.26]) {
        for (const sz of [-0.23, 0.23]) {
          cyl(chair, 0.016, 0.016, 0.44, m.steelDark, sx, 0.22, sz, 6);
        }
      }
      g.add(chair);
    }
    box(g, [0.95, 0.04, 0.55], m.laminateTop, 0, 0.44, -0.75, true);
    for (const [lx, lz] of [[-0.42, -0.98], [0.42, -0.98], [-0.42, -0.52], [0.42, -0.52]]) {
      cyl(g, 0.02, 0.02, 0.42, m.steelDark, lx, 0.21, lz, 6);
    }

    // ------------- 5. Open Utility Shelving, Lever-Arch Binders & Silverware
    const sx = 8.52, sz = -4.3;
    // Open steel-upright & timber-plank utility shelves (no backlit glass vitrines!)
    for (const pz of [sz - 2.6, sz - 0.85, sz + 0.85, sz + 2.6]) {
      for (const px of [sx - 0.22, sx + 0.22]) {
        box(g, [0.04, 3.45, 0.04], m.steelDark, px, 1.725, pz, true);
      }
    }
    const shelfY = [0.42, 1.15, 1.88, 2.61, 3.34];
    for (const sy of shelfY) {
      box(g, [0.50, 0.04, 5.3], m.woodOld, sx, sy, sz, true);
    }

    // Lever-arch ring binders with white spine labels + cardboard archive boxes
    for (let s = 0; s < 3; s++) {
      const yBase = shelfY[s] + 0.02;
      for (let i = 0; i < 10; i++) {
        if ((i + s) % 5 === 0) continue;
        const bzPos = sz - 2.35 + i * 0.28;
        const bMat = m.binders[(i + s) % m.binders.length];
        box(g, [0.28, 0.32, 0.075], bMat, sx - 0.02, yBase + 0.16, bzPos, true);
        box(g, [0.01, 0.18, 0.055], m.paper, sx - 0.162, yBase + 0.18, bzPos);
      }
    }
    // Stacked cardboard storage boxes on bottom & top shelves
    for (const [by, bzBox] of [[0.44, sz + 0.2], [0.44, sz + 1.4], [3.36, sz - 1.5], [3.36, sz + 0.3]]) {
      box(g, [0.38, 0.28, 0.46], m.cardboard, sx - 0.02, by + 0.14, bzBox, true);
      box(g, [0.39, 0.04, 0.47], m.cardboard, sx - 0.02, by + 0.27, bzBox);
    }

    // Modest local League & District Cups proudly grouped on the right shelf bay
    districtTrophy(g, m, sx - 0.02, 1.17, sz + 1.75, 1.05, m.brassOld);
    districtTrophy(g, m, sx - 0.02, 1.90, sz + 1.45, 0.82, m.silverOld);
    districtTrophy(g, m, sx - 0.02, 1.90, sz + 2.05, 0.76, m.brassOld);
    // Scuffed old match ball on a plastic ring stand
    cyl(g, 0.07, 0.08, 0.03, m.steelDark, sx - 0.02, 1.185, sz + 0.35, 12);
    const oldBall = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 2), m.paper);
    oldBall.position.set(sx - 0.02, 1.29, sz + 0.35);
    g.add(oldBall);

    // ------------- 6. Grey Steel Filing Cabinets & Kit Boxes (Against Right Wall)
    for (const fz of [1.8, 2.55]) {
      box(g, [0.62, 1.34, 0.48], m.steelCabinet, 8.48, 0.67, fz, true);
      for (let d = 0; d < 4; d++) {
        box(g, [0.02, 0.28, 0.42], m.steelDark, 8.165, 0.19 + d * 0.32, fz);
        box(g, [0.03, 0.03, 0.12], m.aluFrame, 8.155, 0.22 + d * 0.32, fz);
      }
    }
    // Stacked cardboard spare-kit boxes & plastic cone stack beside filing cabinets
    box(g, [0.52, 0.36, 0.56], m.cardboard, 8.45, 0.18, 3.45, true);
    box(g, [0.525, 0.02, 0.565], m.tape, 8.45, 0.36, 3.45);
    box(g, [0.46, 0.32, 0.48], m.cardboard, 8.46, 0.52, 3.42, true, [0, 0.08, 0]);
    cyl(g, 0.04, 0.14, 0.32, m.red, 8.42, 0.16, 4.15, 10, true); // Stack of training cones

    // ------------- 7. Framed Shirts, Plastic Clock, Door & Tea/Coffee Sideboard
    simpleFramedShirt(g, m, 3.7, 2.58, -6.84, 1.05, 1.32);
    simpleFramedShirt(g, m, 6.7, 2.58, -6.84, 1.05, 1.32);

    // Standard black-rimmed plastic office wall clock
    cyl(g, 0.28, 0.28, 0.045, m.steelDark, 5.2, 3.42, -6.84, 24, true, [Math.PI / 2, 0, 0]);
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.25, 24), m.clockDial);
    dial.position.set(5.2, 3.42, -6.812);
    g.add(dial);
    for (const [len, width, angle] of [[0.12, 0.02, -0.55], [0.18, 0.014, 0.42]]) {
      const pivot = new THREE.Group();
      pivot.position.set(5.2, 3.42, -6.805);
      pivot.rotation.z = angle;
      box(pivot, [width, len, 0.01], m.ink, 0, len / 2, 0);
      g.add(pivot);
    }

    // Plain hollow-core timber office door with frosted louver glass at [-8.85, *, -1.4]
    box(g, [0.10, 2.45, 1.28], m.skirting, -8.84, 1.225, -1.4);
    box(g, [0.06, 2.35, 1.14], m.woodOld, -8.79, 1.175, -1.4);
    box(g, [0.07, 0.65, 0.62], m.windowGlass, -8.78, 1.72, -1.4);
    cyl(g, 0.028, 0.028, 0.09, m.aluFrame, -8.73, 1.04, -0.94, 8, false, [0, 0, Math.PI / 2]);

    // Pinned cork noticeboard between door & sideboard
    const notice = new THREE.Group();
    notice.position.set(-8.83, 2.25, 0.25);
    notice.rotation.y = Math.PI / 2;
    g.add(notice);
    box(notice, [1.56, 1.08, 0.04], m.aluFrame, 0, 0, 0);
    panel(notice, 1.48, 1.00, m.corkboard, 0, 0, 0.022);

    // Humble laminate pantry/trophy sideboard at [-8.45, *, 2.4] with kettle & biscuit tin!
    box(g, [0.54, 0.86, 3.6], m.woodOld, -8.48, 0.43, 2.4, true);
    box(g, [0.58, 0.04, 3.68], m.laminateTop, -8.48, 0.88, 2.4);
    districtTrophy(g, m, -8.46, 0.90, 1.05, 0.88, m.brassOld);
    // Electric kettle, green beverage tin, and upside-down mugs on a plastic tray
    box(g, [0.36, 0.02, 0.56], m.steelCabinet, -8.46, 0.91, 2.55);
    cyl(g, 0.08, 0.095, 0.22, m.paper, -8.46, 1.02, 2.42, 12, true); // Kettle
    cyl(g, 0.065, 0.065, 0.18, m.plant, -8.46, 1.00, 2.72, 12, true); // Milo/drink tin
    cyl(g, 0.04, 0.04, 0.09, m.red, -8.40, 0.955, 3.15, 10);

    // Standing floor fan near window corner + two modest potted plants
    cyl(g, 0.20, 0.22, 0.04, m.steelDark, -5.8, 0.02, -5.6, 14);
    cyl(g, 0.018, 0.018, 1.25, m.aluFrame, -5.8, 0.64, -5.6, 8);
    cyl(g, 0.22, 0.22, 0.08, m.aluFrame, -5.8, 1.32, -5.6, 16, true, [0, 0.6, Math.PI / 2]);

    pottedOfficePlant(g, m, -8.05, -6.1, 0.95);
    pottedOfficePlant(g, m, 8.15, 5.4, 0.90);

    // --------------------- 8. Fluorescent Battens, Ceiling Fan & Practical Lighting
    // Central 4-blade white ceiling fan
    cyl(g, 0.02, 0.02, 0.45, m.paper, 0, 4.12, 0.2, 8);
    cyl(g, 0.11, 0.11, 0.07, m.paper, 0, 3.88, 0.2, 14);
    for (let b = 0; b < 4; b++) {
      const a = (b / 4) * Math.PI * 2 + 0.3;
      box(g, [0.14, 0.015, 0.68], m.paper, Math.sin(a) * 0.42, 3.88, 0.2 + Math.cos(a) * 0.42, false, [0, a, 0]);
    }

    // Surface-mounted twin fluorescent tube fixtures across the ceiling
    for (const [fx, fz] of [[-3.4, -3.6], [3.4, -3.6], [-3.4, 1.8], [3.4, 1.8]]) {
      box(g, [1.55, 0.06, 0.24], m.steelCabinet, fx, 4.30, fz);
      for (const oz of [-0.06, 0.06]) {
        box(g, [1.48, 0.025, 0.035], m.fluoroTube, fx, 4.26, fz + oz);
      }
      const flLight = new THREE.PointLight(0xf5efe2, 7.5, 9.5, 2);
      flLight.position.set(fx, 4.05, fz);
      g.add(flLight);
    }
    // Two simple enamelled metal shade pendants hung over the big desk
    for (const px of [-1.35, 1.35]) {
      cyl(g, 0.008, 0.008, 0.82, m.steelDark, px, 3.92, dz, 6);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.20, 16, 1, true), m.wallDado);
      cone.position.set(px, 3.44, dz);
      g.add(cone);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), m.warmBulb);
      bulb.position.set(px, 3.38, dz);
      g.add(bulb);
      const pt = new THREE.PointLight(0xffd89e, 8.5, 7.5, 2);
      pt.position.set(px, 3.32, dz);
      g.add(pt);
    }

    // Sodium streetlamp / evening sky spill through window
    const windowSpill = new THREE.PointLight(0xffd296, 16, 12, 2);
    windowSpill.position.set(-2.4, 2.7, -6.5);
    g.add(windowSpill);

    g.add(new THREE.AmbientLight(0xf6f0e4, 0.42));
    g.add(new THREE.HemisphereLight(0xeee7d8, 0x4a453d, 0.78));

    const key = new THREE.DirectionalLight(0xfff0d8, 1.95);
    key.position.set(-5, 9, 7);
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

    const fill = new THREE.DirectionalLight(0x9cb8d9, 0.62);
    fill.position.set(-8.5, 5, -4.5);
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
