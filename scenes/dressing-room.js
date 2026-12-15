import * as THREE from 'three';

// Buluh FC's 5th-Division Dressing Room (14 x 9 m, 1 unit = 1 metre).
// Grounded grassroots aesthetic: scuffed grey concrete screed floor with black
// rubber duckboard mats, half-green gloss-painted cinderblock walls, exposed PVC
// conduits & caged fluorescent tubes, 8 sheet-metal/plywood lockers, slatted
// timber bench, dry-erase whiteboard + cork noticeboard, orange Igloo water jug,
// basic vinyl physio plinth, and PVC-curtain communal shower entrance.
// Canon props preserved: Azam's open #7, Rizal's #10 brass plaque, and the unused
// gold captain's armband on a folded towel at the centre of the bench.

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

// Single-sided inward-facing plane so outside cameras film straight into the room.
function panel(parent, w, h, material, x, y, z, rx = 0, ry = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, 0);
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function makeCanvasTexture(w, h, drawFn, fallbackHex = 0x5c605e) {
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

// 3D seven-segment numbers for Azam's #7 jersey and Rizal's #10 brass plaque.
const SEG = {
  a: [0, 0.5], b: [0.5, 0.25], c: [0.5, -0.25],
  d: [0, -0.5], e: [-0.5, -0.25], f: [-0.5, 0.25], g: [0, 0],
};
const DIGITS = {
  0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc',
  5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abfgcd',
};

function plaque(parent, value, material, x, y, z, height) {
  const digits = String(value).split('');
  const w = height * 0.56, gap = w * 0.40, t = height * 0.14;
  let cx = x - (digits.length * w + (digits.length - 1) * gap) / 2 + w / 2;
  for (const d of digits) {
    for (const key of DIGITS[d] || '') {
      const [sx, sy] = SEG[key];
      const horizontal = key === 'a' || key === 'd' || key === 'g';
      box(
        parent,
        horizontal ? [w, t, 0.014] : [t, height / 2, 0.014],
        material,
        cx + sx * w,
        y + sy * height,
        z
      );
    }
    cx += w + gap;
  }
}

export class DressingRoomApp {
  /** `options` is the away-room palette (Ep16/17): same set, opponent board
   *  and kit colours. Defaults are Buluh's room, so every other episode is
   *  byte-identical. */
  constructor(scene = null, options = {}) {
    this.options = options ?? {};
    this.group = new THREE.Group();
    this.group.name = 'DressingRoom';
    this.ambience = { background: 0x0d1011, fog: null };

    this.shots = [
      { name: 'Wide — from the front', position: [0, 2.9, 8.6], target: [0, 1.2, -1], fov: 55 },
      { name: 'Doorway — across the room', position: [-5.8, 1.9, 3.6], target: [3.2, 1.3, -3.4], fov: 55 },
      { name: 'Tactics board', position: [3.4, 1.8, 1.2], target: [6.8, 1.9, -0.6], fov: 42 },
      { name: 'Bench — low', position: [-3.4, 1.4, 1.8], target: [0, 0.7, -1.9], fov: 48 },
      { name: 'Locker row', position: [0, 1.7, 0.4], target: [0, 1.5, -4.3], fov: 55 },
      { name: 'Room — high wide', position: [0, 3.5, 8.2], target: [0, 1.0, -1.5], fov: 52 },
    ];

    this.marks = [
      { name: 'In front of the bench', position: [0, -0.4], rotationY: Math.PI },
      { name: 'At the tactics board', position: [5.4, -0.6], rotationY: Math.PI / 2 },
      { name: 'By the lockers', position: [-2.8, -3.2], rotationY: Math.PI },
      { name: 'Centre of the room', position: [0, 0], rotationY: 0 },
      { name: 'Doorway', position: [-6.0, 3.0], rotationY: Math.PI / 2 },
      { name: 'At the physio table', position: [-4.7, 0.8], rotationY: -Math.PI / 2 },
    ];

    this._m = this._createMaterials();
    this._build();
    if (scene) this.mount(scene);
  }

  _createMaterials() {
    const club = this.options.club ?? 'BULUH FC';
    const clubSub = this.options.sub ?? 'KELAB KOMUNITI  •  EST. 1988';
    const boardColor = this.options.boardColor ?? 0x8e1d26;
    const boardHex = `#${boardColor.toString(16).padStart(6, '0')}`;
    const kitMain = this.options.kitMain ?? 0xb01e28;
    const kitTrim = this.options.kitTrim ?? 0xf2efe6;

    // Scuffed grey painted concrete screed floor with expansion joints
    const concreteTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#6d706c';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 140; i++) {
        ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.03)' : 'rgba(20,22,20,0.05)';
        ctx.fillRect((i * 73) % w, (i * 137) % h, 28, 18);
      }
      ctx.strokeStyle = 'rgba(35,38,36,0.35)';
      ctx.lineWidth = 3;
      ctx.strokeRect(2, 2, w - 4, h - 4);
      ctx.beginPath();
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w / 2, h);
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();
    }, 0x6d706c);
    concreteTex.wrapS = concreteTex.wrapT = THREE.RepeatWrapping;
    concreteTex.repeat.set(3, 2);

    // Painted cinderblock upper wall texture
    const blockWallTex = makeCanvasTexture(512, 256, (ctx, w, h) => {
      ctx.fillStyle = '#dcd7c9';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(95, 90, 80, 0.22)';
      ctx.lineWidth = 2;
      const bh = 32, bw = 64;
      for (let r = 0; r < h / bh; r++) {
        const y = r * bh;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
        const offset = (r % 2) * (bw / 2);
        for (let x = offset; x < w; x += bw) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + bh);
          ctx.stroke();
        }
      }
    }, 0xdcd7c9);
    blockWallTex.wrapS = blockWallTex.wrapT = THREE.RepeatWrapping;
    blockWallTex.repeat.set(4, 2);

    // Hand-painted plywood club sign above lockers (not backlit!)
    const clubBoardTex = makeCanvasTexture(1024, 256, (ctx, w, h) => {
      ctx.fillStyle = boardHex;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#e8dfc8';
      ctx.lineWidth = 8;
      ctx.strokeRect(14, 14, w - 28, h - 28);
      ctx.fillStyle = '#f4efe2';
      ctx.font = 'bold 82px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(club, w / 2, 126);
      ctx.fillStyle = '#ebd086';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText(clubSub, w / 2, 190);
    }, boardColor);

    // Slightly smudged dry-erase magnetic whiteboard with hand-drawn pitch & arrows
    const whiteboardTex = makeCanvasTexture(1024, 640, (ctx, w, h) => {
      ctx.fillStyle = '#f1f2ee';
      ctx.fillRect(0, 0, w, h);
      // Faint old erased marker smudges
      ctx.fillStyle = 'rgba(90, 110, 120, 0.06)';
      ctx.beginPath();
      ctx.ellipse(540, 300, 240, 130, 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Green taped/printed pitch lines on whiteboard
      const pad = 48;
      ctx.strokeStyle = '#2d6640';
      ctx.lineWidth = 5;
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      ctx.beginPath();
      ctx.moveTo(w / 2, pad);
      ctx.lineTo(w / 2, h - pad);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 76, 0, Math.PI * 2);
      ctx.stroke();
      for (const side of [0, 1]) {
        const x = side === 0 ? pad : w - pad - 145;
        ctx.strokeRect(x, h / 2 - 140, 145, 280);
      }

      // Hand-drawn dry-erase marker arrows & notes
      ctx.strokeStyle = '#c4242d';
      ctx.lineWidth = 6;
      ctx.setLineDash([16, 10]);
      ctx.beginPath();
      ctx.moveTo(380, 210);
      ctx.quadraticCurveTo(560, 140, 750, 220);
      ctx.moveTo(410, 430);
      ctx.quadraticCurveTo(580, 480, 760, 395);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#1e242b';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText('JAGA JARAK! COMPACT!', 72, 92);
    }, 0xf1f2ee);

    // Cork noticeboard with pinned team sheet & training schedule (replaces analytics TV!)
    const corkTex = makeCanvasTexture(512, 320, (ctx, w, h) => {
      ctx.fillStyle = '#9c7448';
      ctx.fillRect(0, 0, w, h);
      const sheets = [
        [28, 26, 195, 260, '#f7f4ec', 'KESEBELASAN UTAMA'],
        [252, 30, 225, 130, '#fff7cf', 'JADUAL LATIHAN'],
        [260, 178, 205, 112, '#eaf2f6', 'YURAN PADANG'],
      ];
      for (const [x, y, sw, sh, col, title] of sheets) {
        ctx.fillStyle = col;
        ctx.fillRect(x, y, sw, sh);
        ctx.fillStyle = '#c4222b';
        ctx.beginPath();
        ctx.arc(x + sw / 2, y + 10, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#222';
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText(title, x + 14, y + 32);
        for (let ly = y + 48; ly < y + sh - 14; ly += 16) {
          ctx.fillRect(x + 14, ly, sw - 32, 3);
        }
      }
    }, 0x9c7448);

    // Painted wooden motto stencil board
    const mottoTex = makeCanvasTexture(512, 220, (ctx, w, h) => {
      ctx.fillStyle = '#1f4234';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#e5dcc8';
      ctx.lineWidth = 6;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#f4efe2';
      ctx.font = 'bold 54px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ONE TEAM', w / 2, 112);
      ctx.fillStyle = '#e8c468';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(`SATU HATI  •  ${club}`, w / 2, 166);
    }, 0x1f4234);

    const homeSignTex = makeCanvasTexture(256, 96, (ctx, w, h) => {
      ctx.fillStyle = '#8e1d26';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#f0ebe0';
      ctx.lineWidth = 5;
      ctx.strokeRect(6, 6, w - 12, h - 12);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 42px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HOME', w / 2, 62);
    }, 0x8e1d26);

    return {
      concreteFloor: new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.92 }),
      rubberMat: mat(0x232628, 0.96),
      wallBlock: new THREE.MeshStandardMaterial({ map: blockWallTex, roughness: 0.92 }),
      dadoGreen: mat(0x234739, 0.72), // Classic semi-gloss institutional green oil paint
      dadoStripe: mat(0xd9a441, 0.75),
      ceiling: mat(0x3a3e40, 0.94),
      conduit: mat(0x8c9296, 0.55, 0.4),
      plywood: mat(0x6e4e33, 0.85),
      woodDark: mat(0x463120, 0.88),
      benchWood: mat(0x7c5636, 0.82),
      steelLocker: mat(0x2d4f43, 0.62, 0.32),
      steelLockerAlt: mat(0x28473c, 0.65, 0.32),
      lockerInside: mat(0x1b2622, 0.88),
      steelFrame: mat(0x2c3136, 0.6, 0.45),
      aluFrame: mat(0xa2a8ae, 0.45, 0.6),
      brass: mat(0xcfa044, 0.34, 0.68), // Reserved for Rizal's #10 memorial plaque!
      goldBand: new THREE.MeshStandardMaterial({
        color: 0xe6b43c, roughness: 0.32, metalness: 0.55, side: THREE.DoubleSide,
      }),
      clubBoard: new THREE.MeshStandardMaterial({ map: clubBoardTex, roughness: 0.72 }),
      whiteboard: new THREE.MeshStandardMaterial({ map: whiteboardTex, roughness: 0.35 }),
      corkboard: new THREE.MeshStandardMaterial({ map: corkTex, roughness: 0.92 }),
      mottoBoard: new THREE.MeshStandardMaterial({ map: mottoTex, roughness: 0.75 }),
      homeSign: new THREE.MeshStandardMaterial({ map: homeSignTex, roughness: 0.7 }),
      jerseyRed: mat(kitMain, 0.85),
      jerseyWhite: mat(kitTrim, 0.86),
      towelWhite: mat(0xe8e3d6, 0.92),
      towelRed: mat(0x9c1f28, 0.92),
      vinylPlinth: mat(0x1f364d, 0.68),
      coolerOrange: mat(0xd95824, 0.65),
      crateBlue: mat(0x23588f, 0.75),
      bottleClear: mat(0x5694b8, 0.45),
      showerCurtain: mat(0xc8d4d8, 0.65, 0, { transparent: true, opacity: 0.78 }),
      tileWhite: mat(0xdadcd6, 0.65),
      medicalGreen: mat(0x267347, 0.6),
      fluoroTube: new THREE.MeshBasicMaterial({ color: 0xf6f3e6 }),
      warmLamp: new THREE.MeshBasicMaterial({ color: 0xffda9e }),
      magnetRed: mat(0xc9222c, 0.5),
      magnetBlue: mat(0x224c8c, 0.5),
      magnetYellow: mat(0xe3b434, 0.5),
    };
  }

  _build() {
    const m = this._m, g = this.group;

    // ----------------------------- 1. Concrete Screed Floor & Block Walls
    box(g, [14, 0.10, 9], m.rubberMat, 0, -0.05, 0);
    box(g, [13.9, 0.012, 8.9], m.concreteFloor, 0, 0.006, 0);

    // Cutaway single-sided walls & exposed grey concrete ceiling
    panel(g, 14, 3.95, m.wallBlock, 0, 1.975, -4.38);
    panel(g, 9, 3.95, m.wallBlock, -6.88, 1.975, 0, 0, Math.PI / 2);
    panel(g, 9, 3.95, m.wallBlock, 6.88, 1.975, 0, 0, -Math.PI / 2);
    panel(g, 14, 9, m.ceiling, 0, 3.88, 0, Math.PI / 2, 0);

    // Classic institutional half-height green gloss paint + yellow tape stripe
    panel(g, 14, 1.30, m.dadoGreen, 0, 0.65, -4.355);
    panel(g, 9, 1.30, m.dadoGreen, -6.855, 0.65, 0, 0, Math.PI / 2);
    panel(g, 9, 1.30, m.dadoGreen, 6.855, 0.65, 0, 0, -Math.PI / 2);
    box(g, [14, 0.035, 0.01], m.dadoStripe, 0, 1.31, -4.35);
    for (const x of [-6.85, 6.85]) box(g, [0.01, 0.035, 9], m.dadoStripe, x, 1.31, 0);

    // Exposed concrete ceiling beams, metal ventilation duct & PVC electrical conduit pipes
    for (const z of [-1.8, 1.8]) box(g, [13.9, 0.18, 0.22], m.ceiling, 0, 3.79, z);
    cyl(g, 0.018, 0.018, 13.6, m.conduit, 0, 3.62, -4.28, 8, false, [0, 0, Math.PI / 2]);
    // Wall-mounted oscillating fan in back-left corner
    cyl(g, 0.18, 0.18, 0.07, m.aluFrame, -6.58, 2.95, -3.5, 14, false, [0.3, 0, Math.PI / 2]);

    // Caged twin-tube industrial fluorescent batten lights (replaces fancy halo chandelier!)
    for (const [fx, fz] of [[-3.1, -1.5], [3.1, -1.5], [-3.1, 2.0], [3.1, 2.0]]) {
      box(g, [1.52, 0.06, 0.22], m.aluFrame, fx, 3.82, fz);
      for (const oz of [-0.055, 0.055]) {
        box(g, [1.46, 0.025, 0.03], m.fluoroTube, fx, 3.78, fz + oz);
      }
    }

    // ----------------------------- 2. Painted Plywood Sign & Sheet-Metal Lockers
    // Painted plywood Buluh FC board bolted onto the block wall above lockers
    const signGroup = new THREE.Group();
    signGroup.position.set(0, 3.12, -4.30);
    g.add(signGroup);
    box(signGroup, [4.2, 0.88, 0.04], m.woodDark, 0, 0, 0, true);
    panel(signGroup, 4.1, 0.80, m.clubBoard, 0, 0, 0.022);

    // 8 Grassroots Sheet-Metal & Plywood Stalls (x = -5.075 + i * 1.45)
    const LOCKER_W = 1.34, STEP = 1.45;
    // Simple concrete/timber kerb base under lockers
    box(g, [12.2, 0.10, 0.60], m.steelFrame, 0, 0.05, -4.00);

    for (let i = 0; i < 8; i++) {
      const x = -5.075 + i * STEP;
      const bodyMat = i % 2 === 0 ? m.steelLocker : m.steelLockerAlt;

      if (i === 2) {
        // === CANON PROP 1: Azam's Open #7 Metal Locker ===
        box(g, [LOCKER_W, 2.18, 0.04], m.lockerInside, x, 1.19, -4.26);
        for (const sx of [-0.65, 0.65]) box(g, [0.04, 2.18, 0.56], bodyMat, x + sx, 1.19, -3.98, true);
        box(g, [LOCKER_W, 0.04, 0.56], bodyMat, x, 2.26, -3.98);
        box(g, [LOCKER_W, 0.04, 0.56], bodyMat, x, 0.12, -3.98);
        box(g, [LOCKER_W - 0.06, 0.03, 0.50], m.plywood, x, 0.96, -3.98);

        // Wire coat hanger + Azam's #7 red home shirt
        cyl(g, 0.008, 0.008, LOCKER_W - 0.08, m.aluFrame, x, 2.02, -3.98, 6, false, [0, 0, Math.PI / 2]);
        for (const [sx, rot] of [[-0.15, 0.45], [0.15, -0.45]]) {
          box(g, [0.34, 0.02, 0.015], m.aluFrame, x + sx, 1.92, -3.98, false, [0, 0, rot]);
        }
        box(g, [0.48, 0.62, 0.05], m.jerseyRed, x, 1.56, -3.98, true);
        box(g, [0.17, 0.045, 0.056], m.jerseyWhite, x, 1.85, -3.978);
        for (const [sx, rot] of [[-0.31, 0.34], [0.31, -0.34]]) {
          box(g, [0.18, 0.32, 0.048], m.jerseyRed, x + sx, 1.67, -3.98, true, [0, 0, rot]);
          box(g, [0.185, 0.03, 0.052], m.jerseyWhite, x + sx * 1.1, 1.54, -3.978, false, [0, 0, rot]);
        }
        plaque(g, 7, m.jerseyWhite, x, 1.58, -3.945, 0.16);

        // Folded shorts & muddy/scuffed boots on bottom metal tray
        box(g, [0.42, 0.08, 0.28], m.jerseyWhite, x - 0.18, 1.02, -3.96, true);
        box(g, [0.38, 0.04, 0.26], m.jerseyRed, x - 0.18, 1.08, -3.96);
        for (const sx of [-0.16, 0.16]) {
          box(g, [0.15, 0.10, 0.31], m.steelFrame, x + sx, 0.19, -3.92, true);
          box(g, [0.155, 0.025, 0.32], m.aluFrame, x + sx, 0.145, -3.92);
        }

        // Subtle overhead light spill into open locker #7
        const stallLight = new THREE.PointLight(0xffe0ad, 1.3, 2.4, 2);
        stallLight.position.set(x, 2.12, -3.76);
        g.add(stallLight);

        // Thin sheet-metal locker door swung open on left hinge
        const door = new THREE.Group();
        door.position.set(x - 0.64, 1.19, -3.70);
        box(door, [1.26, 2.12, 0.028], bodyMat, 0.63, 0, 0, true);
        box(door, [0.22, 0.09, 0.01], m.towelWhite, 0.63, 0.56, 0.018); // Masking-tape name label
        box(door, [0.04, 0.14, 0.035], m.aluFrame, 1.14, -0.06, 0.025); // Padlock latch
        door.rotation.y = -1.26;
        g.add(door);
      } else {
        // Closed industrial sheet-metal locker with stamped air vents & padlock hasp
        box(g, [LOCKER_W, 2.18, 0.56], bodyMat, x, 1.19, -3.98, true);
        box(g, [1.26, 2.10, 0.025], bodyMat, x, 1.19, -3.69, true);
        for (let v = 0; v < 4; v++) {
          box(g, [0.46, 0.02, 0.015], m.lockerInside, x, 1.92 + v * 0.06, -3.672);
          box(g, [0.46, 0.02, 0.015], m.lockerInside, x, 0.36 + v * 0.06, -3.672);
        }
        // Padlock latch handle
        box(g, [0.04, 0.15, 0.035], m.aluFrame, x + 0.48, 1.14, -3.665);

        // === CANON PROP 2: Rizal's #10 Brass Plaque at i === 5 ===
        // Stands out poignantly because it's a real engraved brass plate on a humble metal locker!
        if (i === 5) {
          box(g, [0.48, 0.30, 0.018], m.woodDark, x, 1.66, -3.67);
          box(g, [0.44, 0.26, 0.022], m.brass, x, 1.66, -3.665);
          box(g, [0.40, 0.22, 0.024], m.lockerInside, x, 1.66, -3.662);
          plaque(g, 10, m.brass, x, 1.66, -3.65, 0.165);
        } else {
          const squadNums = [1, 4, 7, 6, 8, 10, 9, 11];
          // White tape / stencil card holder
          box(g, [0.28, 0.08, 0.012], m.towelWhite, x, 1.72, -3.672);
          plaque(g, squadNums[i], m.jerseyWhite, x, 1.54, -3.672, 0.095);
        }
      }
    }

    // Clutter on top of lockers: plastic kit crates, spare training cones, duffle bags, towels
    box(g, [0.54, 0.26, 0.42], m.crateBlue, -4.9, 2.41, -3.96, true);
    box(g, [0.54, 0.26, 0.42], m.crateBlue, 3.6, 2.41, -3.96, true);
    box(g, [0.64, 0.28, 0.34], m.towelRed, -0.7, 2.42, -3.96, true); // Nylon kit holdall
    cyl(g, 0.04, 0.13, 0.28, m.coolerOrange, 1.8, 2.42, -3.96, 10, true); // Stack of cones
    for (const tx of [-3.4, 0.7, 5.0]) {
      box(g, [0.44, 0.10, 0.36], m.towelWhite, tx, 2.33, -3.96);
    }

    // ----------------------------- 3. Slatted Timber Changing Bench & Armband
    const bz = -1.95;
    // Heavy black anti-slip rubber runner mat (replaces luxury woven Persian/club rug!)
    box(g, [7.6, 0.014, 1.85], m.rubberMat, 0, 0.014, bz);
    for (let s = -3.5; s <= 3.5; s += 0.35) {
      box(g, [0.02, 0.016, 1.75], m.concreteFloor, s, 0.015, bz);
    }

    // Welded black box-section steel legs + 3 thick varnished timber bench planks
    for (const lx of [-2.8, -1.4, 0, 1.4, 2.8]) {
      box(g, [0.06, 0.42, 0.52], m.steelFrame, lx, 0.21, bz, true);
    }
    box(g, [5.8, 0.03, 0.34], m.steelFrame, 0, 0.14, bz); // Under-bench boot bar
    for (const sz of [bz - 0.18, bz, bz + 0.18]) {
      box(g, [6.3, 0.045, 0.15], m.benchWood, 0, 0.44, sz, true);
    }

    // === CANON PROP 3: Unused Gold Captain's Armband on a Folded White Towel ===
    // Ep20 hands the band over: `setOptions.armbandTaken` clears it from the
    // bench for the handover scene while the towel stays behind.
    box(g, [0.50, 0.045, 0.36], m.towelWhite, 0, 0.485, bz, true);
    if (!this.options.armbandTaken) {
      const armband = new THREE.Mesh(
        new THREE.CylinderGeometry(0.092, 0.092, 0.065, 24, 1, true),
        m.goldBand
      );
      armband.position.set(0, 0.54, bz);
      armband.castShadow = true;
      g.add(armband);
      const bandStripe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.094, 0.094, 0.016, 24, 1, true),
        new THREE.MeshStandardMaterial({ color: 0x9c1d29, roughness: 0.6, side: THREE.DoubleSide })
      );
      bandStripe.position.set(0, 0.54, bz);
      g.add(bandStripe);
    }

    // Grassroots matchday clutter: roll of white sock tape, tossed red towel, muddy boots, mesh ball sack
    cyl(g, 0.045, 0.045, 0.03, m.towelWhite, -0.52, 0.48, bz + 0.08, 14); // Sock tape roll
    box(g, [0.46, 0.05, 0.34], m.towelRed, 2.05, 0.485, bz, true, [0, 0.14, 0]);
    for (const [bx, rot] of [[-2.35, 0.32], [-1.70, -0.22], [2.25, 0.38]]) {
      const boot = new THREE.Group();
      boot.position.set(bx, 0.16, bz);
      boot.rotation.y = rot;
      box(boot, [0.14, 0.09, 0.29], m.steelFrame, 0, 0.045, 0, true);
      box(boot, [0.145, 0.02, 0.30], m.towelWhite, 0, 0.01, 0);
      g.add(boot);
    }
    // Plastic milk crate holding 3 scuffed training balls at bench end
    box(g, [0.42, 0.26, 0.42], m.crateBlue, -3.55, 0.13, bz, true);
    for (const [ox, oz] of [[-0.08, -0.08], [0.09, 0.07], [-0.02, 0.08]]) {
      const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.105, 2), m.towelWhite);
      ball.position.set(-3.55 + ox, 0.31, bz + oz);
      ball.castShadow = true;
      g.add(ball);
    }

    // ----------------------------- 4. Dry-Erase Whiteboard & Cork Roster Board
    const tbx = 6.82, tbz = -0.6, tby = 1.95;
    // Standard anodised-aluminium school/office whiteboard (no walnut surround or LED halo!)
    box(g, [0.04, 1.66, 2.74], m.aluFrame, tbx, tby, tbz, true);
    panel(g, 2.66, 1.58, m.whiteboard, 6.795, tby, tbz, 0, -Math.PI / 2);

    // Cheap plastic button magnets stuck on whiteboard
    const magnets = [
      [1.95, -1.68, m.magnetYellow],
      [2.38, -1.25, m.magnetRed], [2.10, -1.30, m.magnetRed],
      [1.80, -1.30, m.magnetRed], [1.52, -1.25, m.magnetRed],
      [2.24, -0.72, m.magnetRed], [1.95, -0.82, m.magnetRed], [1.66, -0.72, m.magnetRed],
      [2.34, -0.15, m.magnetRed], [1.95, -0.04, m.magnetRed], [1.56, -0.15, m.magnetRed],
      [2.18, 0.22, m.magnetBlue], [1.74, 0.18, m.magnetBlue], [2.02, -0.34, m.magnetBlue],
    ];
    for (const [my, mz, mm] of magnets) {
      cyl(g, 0.032, 0.032, 0.018, mm, 6.785, my, mz, 10, false, [0, 0, Math.PI / 2]);
    }
    // Thin aluminium marker tray with red/black markers & felt eraser block
    box(g, [0.10, 0.03, 1.80], m.aluFrame, 6.77, 1.11, tbz);
    box(g, [0.06, 0.04, 0.14], m.steelFrame, 6.76, 1.14, tbz + 0.45);
    for (const [mz, mc] of [[-0.95, m.magnetRed], [-0.72, m.steelFrame]]) {
      cyl(g, 0.012, 0.012, 0.14, mc, 6.76, 1.135, mz, 6, false, [Math.PI / 2, 0, 0]);
    }

    // Pinned Cork Noticeboard beside whiteboard (replaces the pro analytics TV screen!)
    box(g, [0.04, 0.88, 1.32], m.woodDark, 6.82, 2.02, -2.85, true);
    panel(g, 1.24, 0.80, m.corkboard, 6.795, 2.02, -2.85, 0, -Math.PI / 2);

    // ------------- 5. Folding Table Hydration Station & Communal Shower Entrance
    // Plastic folding trestle table with an orange Igloo water dispenser & bottle crate
    box(g, [0.58, 0.045, 1.26], m.towelWhite, 6.48, 0.76, 1.62, true);
    for (const [lx, lz] of [[6.24, 1.08], [6.72, 1.08], [6.24, 2.16], [6.72, 2.16]]) {
      cyl(g, 0.018, 0.018, 0.75, m.steelFrame, lx, 0.375, lz, 6);
    }
    // Big round orange Igloo cooler jug with white lid & spigot
    cyl(g, 0.21, 0.19, 0.48, m.coolerOrange, 6.48, 1.02, 1.32, 16, true);
    cyl(g, 0.22, 0.22, 0.05, m.towelWhite, 6.48, 1.28, 1.32, 16);
    // Blue plastic carrier holding squeeze water bottles + stack of paper cups
    box(g, [0.34, 0.16, 0.44], m.crateBlue, 6.48, 0.86, 1.92, true);
    for (const [ox, oz] of [[-0.08, -0.10], [0.08, -0.10], [-0.08, 0.10], [0.08, 0.10]]) {
      cyl(g, 0.038, 0.038, 0.22, m.bottleClear, 6.48 + ox, 0.96, 1.92 + oz, 8);
    }

    // Tiled wet-room doorway with a rod & translucent PVC shower curtain + plastic laundry bin
    box(g, [0.12, 2.45, 1.32], m.tileWhite, 6.83, 1.225, 3.12);
    cyl(g, 0.014, 0.014, 1.22, m.aluFrame, 6.78, 2.28, 3.12, 8, false, [Math.PI / 2, 0, 0]);
    box(g, [0.03, 2.12, 0.92], m.showerCurtain, 6.78, 1.18, 3.24);
    const showerBulb = new THREE.PointLight(0xfff2dc, 2.8, 4.0, 2);
    showerBulb.position.set(6.95, 2.1, 3.12);
    g.add(showerBulb);
    box(g, [0.68, 0.02, 0.82], m.rubberMat, 6.32, 0.015, 3.12);
    // Plastic ventilated laundry hamper overflowing with a red kit towel
    cyl(g, 0.26, 0.21, 0.62, m.towelWhite, 5.75, 0.31, 2.42, 14, true);
    box(g, [0.28, 0.10, 0.24], m.towelRed, 5.72, 0.62, 2.42, false, [0.2, 0.3, -0.2]);
    // Wall peg rail with hanging towels
    box(g, [0.03, 0.08, 0.72], m.plywood, 6.84, 1.72, 2.38);
    for (const [tz, tm] of [[2.20, m.towelWhite], [2.52, m.towelRed]]) {
      box(g, [0.05, 0.46, 0.22], tm, 6.80, 1.46, tz);
    }

    // ------------- 6. Basic Vinyl Physio Plinth & Magic-Sponge Bucket (Left Wall)
    box(g, [1.24, 0.014, 2.45], m.rubberMat, -6.06, 0.015, 0.80);
    // Simple tubular-steel treatment couch with flat blue vinyl pad & paper-roll bar
    for (const [px, pz] of [[-6.32, -0.08], [-5.72, -0.08], [-6.32, 1.68], [-5.72, 1.68]]) {
      cyl(g, 0.028, 0.028, 0.74, m.aluFrame, px, 0.37, pz, 8, true);
    }
    box(g, [0.58, 0.03, 1.74], m.aluFrame, -6.02, 0.24, 0.80);
    box(g, [0.76, 0.09, 1.92], m.vinylPlinth, -6.02, 0.78, 0.80, true);
    box(g, [0.52, 0.07, 0.32], m.vinylPlinth, -6.02, 0.86, 1.52, true, [0.18, 0, 0]);
    // White hygiene paper roll mounted at end of plinth + strapping tape rolls
    cyl(g, 0.055, 0.055, 0.62, m.towelWhite, -6.02, 0.78, -0.22, 12, false, [0, 0, Math.PI / 2]);
    // Blue plastic "magic sponge" water bucket & portable red med-bag under plinth
    cyl(g, 0.15, 0.12, 0.28, m.crateBlue, -6.02, 0.14, 0.25, 12, true);
    box(g, [0.36, 0.22, 0.24], m.jerseyRed, -6.02, 0.36, 1.15, true);

    // Metal wall first-aid box with green cross
    box(g, [0.22, 0.56, 0.48], m.towelWhite, -6.74, 1.95, 0.80, true);
    box(g, [0.02, 0.18, 0.06], m.medicalGreen, -6.62, 1.95, 0.80);
    box(g, [0.02, 0.06, 0.18], m.medicalGreen, -6.62, 1.95, 0.80);

    // Painted wooden "ONE TEAM" board on left wall + plastic rubbish bin
    const motto = new THREE.Group();
    motto.position.set(-6.83, 2.22, -1.60);
    motto.rotation.y = Math.PI / 2;
    g.add(motto);
    box(motto, [2.05, 0.86, 0.035], m.woodDark, 0, 0, 0, true);
    panel(motto, 1.96, 0.78, m.mottoBoard, 0, 0, 0.02);

    cyl(g, 0.18, 0.15, 0.48, m.steelFrame, -6.05, 0.24, -2.65, 12, true);

    // ------------- 7. Heavy Painted Timber Tunnel Door (Left-Front)
    box(g, [0.10, 2.58, 1.42], m.steelFrame, -6.84, 1.29, 3.20);
    box(g, [0.06, 2.44, 1.24], m.plywood, -6.79, 1.22, 3.20);
    box(g, [0.07, 0.48, 0.36], m.showerCurtain, -6.78, 1.84, 3.20); // Wire-reinforced vision pane
    box(g, [0.02, 0.28, 1.22], m.aluFrame, -6.755, 0.16, 3.20); // Aluminium kick-plate!
    box(g, [0.03, 0.22, 0.07], m.aluFrame, -6.75, 1.08, 3.55);

    const doorSpill = new THREE.PointLight(0xffdca2, 4.2, 6.2, 2);
    doorSpill.position.set(-6.25, 1.95, 3.20);
    g.add(doorSpill);

    // Painted "HOME" sign above doorway
    const home = new THREE.Group();
    home.position.set(-6.83, 2.98, 3.20);
    home.rotation.y = Math.PI / 2;
    g.add(home);
    box(home, [1.02, 0.36, 0.03], m.woodDark, 0, 0, 0);
    panel(home, 0.96, 0.30, m.homeSign, 0, 0, 0.018);

    // ------------- 8. Honest Fluorescent Dressing-Room Lighting
    g.add(new THREE.AmbientLight(0xf6f3ea, 0.28));
    g.add(new THREE.HemisphereLight(0xede8dc, 0x3b3d39, 0.72));

    const key = new THREE.DirectionalLight(0xfff2de, 1.95);
    key.position.set(7.5, 9.8, 7.2);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -9.5;
    key.shadow.camera.right = 9.5;
    key.shadow.camera.top = 9.5;
    key.shadow.camera.bottom = -9.5;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 30;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.025;
    g.add(key);

    const coolFill = new THREE.DirectionalLight(0xa4bed8, 0.45);
    coolFill.position.set(-8, 5, -4);
    g.add(coolFill);

    // Point lights matched to the 4 ceiling fluorescent battens (slightly cooler/warmer tube mix!)
    for (const [lx, lz, col, intensity] of [
      [-3.1, -1.5, 0xf7f2e4, 6.8],
      [3.1, -1.5, 0xfff0d6, 6.8],
      [-3.1, 2.0, 0xfff0d6, 6.0],
      [3.1, 2.0, 0xf4f0e6, 6.0],
    ]) {
      const pt = new THREE.PointLight(col, intensity, 8.8, 2);
      pt.position.set(lx, 3.62, lz);
      g.add(pt);
    }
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
