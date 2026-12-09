import * as THREE from 'three';

// Buluh FC's redesigned dressing room (14 x 9 m, 1 unit = 1 metre).
// Aesthetic: Modern-heritage boutique football sanctuary — smoked-oak parquet,
// dark fluted teak, deep bamboo green, crimson leather, and brushed brass.
// Preserves all camera shots, character marks, and canon props: Azam's open #7,
// Rizal's #10 brass plaque, and the unused gold captain's armband on the bench.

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

// Single-sided inward-facing wall/ceiling plane so outside cameras see straight in.
function panel(parent, w, h, material, x, y, z, rx = 0, ry = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, 0);
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

// Browser-safe procedural CanvasTexture with SSR DataTexture fallback.
function makeCanvasTexture(w, h, drawFn, fallbackHex = 0x1e2824) {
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

// 3D seven-segment relief numbers (#7, #10) so plaques catch real specular light.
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
  constructor(scene = null) {
    this.group = new THREE.Group();
    this.group.name = 'DressingRoom';
    this.ambience = { background: 0x0b0e10, fog: null };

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
    // Parquet herringbone floor texture
    const parquetTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#58412e';
      ctx.fillRect(0, 0, w, h);
      const tones = ['#634a35', '#553e2c', '#6c513a', '#4e3827'];
      const pw = 64, ph = 32;
      for (let y = 0; y < h; y += ph) {
        for (let x = 0; x < w; x += pw) {
          ctx.fillStyle = tones[((x / pw) + (y / ph)) % tones.length];
          ctx.fillRect(x + 1, y + 1, pw - 2, ph - 2);
          ctx.strokeStyle = 'rgba(25,16,10,0.35)';
          ctx.strokeRect(x + 0.5, y + 0.5, pw - 1, ph - 1);
        }
      }
    }, 0x58412e);
    parquetTex.wrapS = parquetTex.wrapT = THREE.RepeatWrapping;
    parquetTex.repeat.set(5, 3.5);

    // Woven Buluh FC centerpiece rug texture
    const rugTex = makeCanvasTexture(1024, 512, (ctx, w, h) => {
      ctx.fillStyle = '#142922';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#c89b3c';
      ctx.lineWidth = 14;
      ctx.strokeRect(26, 26, w - 52, h - 52);
      ctx.strokeStyle = '#8f1d28';
      ctx.lineWidth = 8;
      ctx.strokeRect(48, 48, w - 96, h - 96);

      // Subtle pitch markings woven into central rug
      ctx.strokeStyle = 'rgba(217, 198, 160, 0.22)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(w / 2, 56);
      ctx.lineTo(w / 2, h - 56);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 95, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(200, 155, 60, 0.28)';
      ctx.font = 'bold 42px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BULUH FC  •  EST. 1988', w / 2, h - 78);
    }, 0x142922);

    // Backlit club crest header sign
    const crestSignTex = makeCanvasTexture(1024, 256, (ctx, w, h) => {
      ctx.fillStyle = '#12241e';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 10;
      ctx.strokeRect(14, 14, w - 28, h - 28);

      // Crimson accent bars
      ctx.fillStyle = '#9c1d29';
      ctx.fillRect(28, 28, 18, h - 56);
      ctx.fillRect(w - 46, 28, 18, h - 56);

      ctx.fillStyle = '#f6f1e6';
      ctx.font = 'bold 88px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BULUH FC', w / 2, 128);

      ctx.fillStyle = '#d9a441';
      ctx.font = 'bold 30px sans-serif';
      ctx.fillText('AKAR KUKUH  •  SATU PASUKAN', w / 2, 192);
    }, 0x12241e);

    // Magnetic tactics board with formation & chalk play lines
    const tacticsTex = makeCanvasTexture(1024, 640, (ctx, w, h) => {
      ctx.fillStyle = '#1b4932';
      ctx.fillRect(0, 0, w, h);
      // Mow stripes
      ctx.fillStyle = 'rgba(255,255,255,0.035)';
      for (let i = 0; i < 10; i += 2) ctx.fillRect((i * w) / 10, 0, w / 10, h);

      ctx.strokeStyle = '#f2efe6';
      ctx.lineWidth = 6;
      const pad = 48;
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      ctx.beginPath();
      ctx.moveTo(w / 2, pad);
      ctx.lineTo(w / 2, h - pad);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 78, 0, Math.PI * 2);
      ctx.stroke();

      // Penalty boxes
      for (const side of [0, 1]) {
        const x = side === 0 ? pad : w - pad - 150;
        ctx.strokeRect(x, h / 2 - 145, 150, 290);
        const sx = side === 0 ? pad : w - pad - 58;
        ctx.strokeRect(sx, h / 2 - 72, 58, 144);
      }

      // Dashed tactical pressing/passing arrows in gold & coral
      ctx.setLineDash([14, 10]);
      ctx.strokeStyle = '#ffd66b';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(390, 210);
      ctx.quadraticCurveTo(560, 130, 760, 215);
      ctx.moveTo(420, 430);
      ctx.quadraticCurveTo(600, 490, 770, 395);
      ctx.stroke();
      ctx.setLineDash([]);
    }, 0x1b4932);

    // Match analysis screen texture
    const analysisTex = makeCanvasTexture(512, 320, (ctx, w, h) => {
      ctx.fillStyle = '#0f171e';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#9c1d29';
      ctx.fillRect(20, 20, w - 40, 42);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('ANALISIS TAKTIKAL  •  4-3-3', 36, 48);

      // Heatmap / pitch mini-view
      ctx.fillStyle = '#1f4d36';
      ctx.fillRect(24, 80, 280, 210);
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 2;
      ctx.strokeRect(34, 90, 260, 190);
      ctx.fillStyle = 'rgba(235, 75, 60, 0.55)';
      ctx.beginPath();
      ctx.arc(215, 155, 42, 0, Math.PI * 2);
      ctx.fill();

      // Metrics bars
      ctx.fillStyle = '#b9c6d2';
      ctx.font = '18px monospace';
      ctx.fillText('PRESSING', 324, 108);
      ctx.fillText('TRANSISI', 324, 178);
      ctx.fillText('SET PIECE', 324, 248);
      const bars = [[0.84, '#d9a441', 120], [0.76, '#48c78e', 190], [0.91, '#e04f5f', 260]];
      for (const [val, col, by] of bars) {
        ctx.fillStyle = '#22303d';
        ctx.fillRect(324, by, 160, 18);
        ctx.fillStyle = col;
        ctx.fillRect(324, by, 160 * val, 18);
      }
    }, 0x101820);

    // Wall motto plaque texture
    const mottoTex = makeCanvasTexture(512, 256, (ctx, w, h) => {
      ctx.fillStyle = '#162b24';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#c89b3c';
      ctx.lineWidth = 8;
      ctx.strokeRect(14, 14, w - 28, h - 28);
      ctx.fillStyle = '#f4efe4';
      ctx.font = 'bold 54px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ONE TEAM', w / 2, 118);
      ctx.fillStyle = '#d9a441';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText('DEMI LENCANA DI DADA', w / 2, 178);
    }, 0x162b24);

    // Doorway "HOME" header badge
    const homeSignTex = makeCanvasTexture(256, 96, (ctx, w, h) => {
      ctx.fillStyle = '#9c1d29';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 6;
      ctx.strokeRect(6, 6, w - 12, h - 12);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 42px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HOME XI', w / 2, 62);
    }, 0x9c1d29);

    return {
      slateApron: mat(0x232728, 0.9),
      parquet: new THREE.MeshStandardMaterial({ map: parquetTex, roughness: 0.62, metalness: 0.04 }),
      wallUpper: mat(0xded7c8, 0.9),
      wallGreen: mat(0x162c25, 0.85),
      wallGreenDark: mat(0x0e1d18, 0.9),
      ceiling: mat(0x161a1b, 0.92),
      cofferWood: mat(0x3a281c, 0.78),
      walnut: mat(0x4a3121, 0.68, 0.04),
      walnutDark: mat(0x2c1d13, 0.75, 0.05),
      teakSlat: mat(0x69462d, 0.72, 0.04),
      lockerLacquer: mat(0x1b382f, 0.52, 0.08),
      lockerCavity: mat(0x121917, 0.9),
      leatherRed: mat(0x8e1b26, 0.58, 0.05),
      leatherDark: mat(0x1f2224, 0.62, 0.05),
      rug: new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.95 }),
      crestSign: new THREE.MeshStandardMaterial({ map: crestSignTex, roughness: 0.45 }),
      tacticsPitch: new THREE.MeshStandardMaterial({ map: tacticsTex, roughness: 0.5 }),
      analysisScreen: new THREE.MeshBasicMaterial({ map: analysisTex }),
      mottoSign: new THREE.MeshStandardMaterial({ map: mottoTex, roughness: 0.5 }),
      homeSign: new THREE.MeshStandardMaterial({ map: homeSignTex, roughness: 0.45 }),
      brass: mat(0xd4a243, 0.32, 0.72),
      gold: mat(0xe3b341, 0.28, 0.65),
      steel: mat(0x9ca3aa, 0.35, 0.68),
      anthracite: mat(0x1d2124, 0.48, 0.45),
      jerseyRed: mat(0xa81c28, 0.82),
      jerseyWhite: mat(0xf4f1e8, 0.82),
      towelCream: mat(0xeae4d7, 0.92),
      towelCrimson: mat(0x9c1d29, 0.9),
      towelGreen: mat(0x1f4237, 0.9),
      bottleBlue: mat(0x2d749e, 0.35, 0.05),
      bottleGold: mat(0xd99b26, 0.35, 0.05),
      medicalGreen: mat(0x2a7b4c, 0.5),
      warmGlow: new THREE.MeshBasicMaterial({ color: 0xfff0d2 }),
      amberGlow: new THREE.MeshBasicMaterial({ color: 0xffd38a }),
      coolGlow: new THREE.MeshBasicMaterial({ color: 0xd8f0ff }),
      frostedGlass: new THREE.MeshStandardMaterial({
        color: 0xcfe0e6, roughness: 0.22, metalness: 0.08, transparent: true, opacity: 0.46,
      }),
      magnetRed: mat(0xc4202e, 0.4, 0.2),
      magnetGreen: mat(0x235c46, 0.4, 0.2),
      magnetGold: mat(0xe0ad3e, 0.3, 0.5),
    };
  }

  _build() {
    const m = this._m, g = this.group;

    // --------------------------------------------------- 1. Floor & Shell
    // Dark slate perimeter border + inset warm herringbone parquet court
    box(g, [14, 0.10, 9], m.slateApron, 0, -0.05, 0);
    box(g, [12.4, 0.014, 7.6], m.parquet, 0, 0.007, 0.1);
    // Thin brushed-brass inlay dividing slate border from parquet
    for (const z of [-3.72, 3.92]) box(g, [12.44, 0.016, 0.03], m.brass, 0, 0.008, z);
    for (const x of [-6.22, 6.22]) box(g, [0.03, 0.016, 7.66], m.brass, x, 0.008, 0.1);

    // Single-sided inward walls & ceiling (preserves all exterior camera angles!)
    panel(g, 14, 3.95, m.wallUpper, 0, 1.975, -4.38);
    panel(g, 9, 3.95, m.wallUpper, -6.88, 1.975, 0, 0, Math.PI / 2);
    panel(g, 9, 3.95, m.wallUpper, 6.88, 1.975, 0, 0, -Math.PI / 2);
    panel(g, 14, 9, m.ceiling, 0, 3.88, 0, Math.PI / 2, 0);

    // Deep bamboo-green architectural wainscoting with walnut dado & brass trim
    panel(g, 9, 1.32, m.wallGreen, -6.85, 0.66, 0, 0, Math.PI / 2);
    panel(g, 9, 1.32, m.wallGreen, 6.85, 0.66, 0, 0, -Math.PI / 2);
    for (const x of [-6.83, 6.83]) {
      box(g, [0.08, 0.06, 9], m.walnutDark, x, 1.34, 0);
      box(g, [0.085, 0.018, 9], m.brass, x, 1.38, 0);
      box(g, [0.07, 0.10, 9], m.walnutDark, x, 0.05, 0);
      for (let z = -3.8; z <= 3.8; z += 0.95) {
        box(g, [0.04, 1.24, 0.06], m.wallGreenDark, x, 0.66, z);
      }
    }

    // ----------------------------------- 2. Coffered Ceiling & Halo Chandelier
    // Perimeter architectural soffit + warm LED cove wash
    box(g, [14, 0.14, 0.36], m.walnutDark, 0, 3.80, -4.22);
    for (const x of [-6.70, 6.70]) {
      box(g, [0.36, 0.14, 9], m.walnutDark, x, 3.80, 0);
      box(g, [0.03, 0.02, 8.2], m.amberGlow, x - Math.sign(x) * 0.19, 3.74, 0);
    }
    // Cross timber ceiling coffers
    for (const z of [-2.8, -0.9, 1.0, 2.9]) {
      box(g, [13.1, 0.12, 0.16], m.cofferWood, 0, 3.81, z);
    }
    for (const x of [-4.2, 0, 4.2]) {
      box(g, [0.16, 0.10, 8.6], m.cofferWood, x, 3.82, 0);
    }

    // Suspended Stadium-Halo Chandelier centered over the island bench/rug
    const halo = new THREE.Group();
    halo.position.set(0, 3.38, -1.15);
    g.add(halo);
    for (const [hx, hz] of [[-2.1, -0.85], [2.1, -0.85], [-2.1, 0.85], [2.1, 0.85]]) {
      cyl(halo, 0.012, 0.012, 0.48, m.brass, hx, 0.24, hz, 8);
    }
    for (const hz of [-0.88, 0.88]) {
      box(halo, [4.8, 0.075, 0.09], m.anthracite, 0, 0, hz, true);
      box(halo, [4.72, 0.02, 0.06], m.warmGlow, 0, -0.04, hz);
      box(halo, [4.82, 0.02, 0.095], m.brass, 0, 0.042, hz);
    }
    for (const hx of [-2.36, 2.36]) {
      box(halo, [0.09, 0.075, 1.68], m.anthracite, hx, 0, 0, true);
      box(halo, [0.06, 0.02, 1.64], m.warmGlow, hx, -0.04, 0);
      box(halo, [0.095, 0.02, 1.69], m.brass, hx, 0.042, 0);
    }
    // Secondary linear downlight over front half of room
    box(g, [4.8, 0.06, 0.16], m.anthracite, 0, 3.79, 2.05);
    box(g, [4.6, 0.02, 0.10], m.warmGlow, 0, 3.755, 2.05);

    // ------------------------------- 3. Fluted Feature Wall & Backlit Crest
    box(g, [13.2, 1.48, 0.05], m.walnutDark, 0, 3.12, -4.34);
    for (let x = -6.36; x <= 6.36; x += 0.12) {
      box(g, [0.065, 1.36, 0.04], m.teakSlat, x, 3.12, -4.31);
    }
    // Backlit Buluh FC feature sign
    const signGroup = new THREE.Group();
    signGroup.position.set(0, 3.13, -4.24);
    g.add(signGroup);
    box(signGroup, [4.68, 1.04, 0.04], m.amberGlow, 0, 0, -0.02);
    box(signGroup, [4.60, 0.96, 0.06], m.walnutDark, 0, 0, 0.01, true);
    box(signGroup, [4.46, 0.84, 0.02], m.crestSign, 0, 0, 0.045);

    // ------------------------------- 4. Boutique Player Locker Alcoves (x8)
    const LOCKER_W = 1.36, STEP = 1.46;
    // Continuous dark-walnut plinth & top architectural valence
    box(g, [12.4, 0.12, 0.66], m.walnutDark, 0, 0.06, -3.99);
    box(g, [12.42, 0.02, 0.68], m.brass, 0, 0.125, -3.99);
    box(g, [12.5, 0.10, 0.72], m.walnut, 0, 2.38, -3.97, true);
    box(g, [12.52, 0.024, 0.73], m.brass, 0, 2.435, -3.97);
    box(g, [12.1, 0.02, 0.04], m.amberGlow, 0, 2.325, -3.66);

    // 9 vertical walnut pilasters framing the 8 player stalls
    for (let p = 0; p <= 8; p++) {
      const px = -5.11 - STEP / 2 + p * STEP;
      box(g, [0.09, 2.22, 0.64], m.walnut, px, 1.23, -3.99, true);
      box(g, [0.03, 2.20, 0.02], m.brass, px, 1.23, -3.665);
    }

    for (let i = 0; i < 8; i++) {
      const x = -5.11 + i * STEP;
      // Back panel & lower boot cubby shared across stalls
      box(g, [LOCKER_W, 2.20, 0.04], m.lockerCavity, x, 1.23, -4.28);
      box(g, [LOCKER_W, 0.05, 0.58], m.walnut, x, 0.46, -3.99);

      if (i === 2) {
        // === CANON PROP 1: Azam's #7 Stall (Open & Illuminated) ===
        box(g, [LOCKER_W - 0.06, 0.02, 0.04], m.amberGlow, x, 2.28, -3.86);
        box(g, [LOCKER_W, 0.04, 0.54], m.walnut, x, 1.02, -3.99);
        // Crimson leather cubby seat pad inside stall #7
        box(g, [LOCKER_W - 0.08, 0.055, 0.48], m.leatherRed, x, 0.51, -3.97);

        // Brass rail + contoured wooden hanger + Azam's #7 Home Jersey
        cyl(g, 0.014, 0.014, LOCKER_W - 0.08, m.brass, x, 2.06, -3.98, 8, false, [0, 0, Math.PI / 2]);
        box(g, [0.025, 0.10, 0.02], m.brass, x, 2.00, -3.98);
        for (const [sx, rot] of [[-0.16, 0.44], [0.16, -0.44]]) {
          box(g, [0.36, 0.03, 0.025], m.walnut, x + sx, 1.93, -3.98, false, [0, 0, rot]);
        }
        // Jersey torso, collar, sleeves, white-and-gold cuffs, and 3D #7
        box(g, [0.50, 0.64, 0.055], m.jerseyRed, x, 1.58, -3.98, true);
        box(g, [0.18, 0.045, 0.062], m.jerseyWhite, x, 1.88, -3.978);
        box(g, [0.505, 0.03, 0.058], m.gold, x, 1.28, -3.978);
        for (const [sx, rot] of [[-0.32, 0.34], [0.32, -0.34]]) {
          box(g, [0.19, 0.33, 0.052], m.jerseyRed, x + sx, 1.70, -3.98, true, [0, 0, rot]);
          box(g, [0.195, 0.035, 0.056], m.jerseyWhite, x + sx * 1.12, 1.56, -3.978, false, [0, 0, rot]);
        }
        plaque(g, 7, m.jerseyWhite, x, 1.60, -3.942, 0.165);

        // Folded match shorts, socks, and shin guards on mid-shelf
        box(g, [0.42, 0.08, 0.30], m.jerseyWhite, x - 0.22, 1.08, -3.96, true);
        box(g, [0.40, 0.04, 0.28], m.jerseyRed, x - 0.22, 1.14, -3.96);
        box(g, [0.22, 0.09, 0.24], m.anthracite, x + 0.28, 1.08, -3.96);

        // Pair of studded boots in lower cubby
        for (const sx of [-0.16, 0.16]) {
          box(g, [0.15, 0.10, 0.31], m.anthracite, x + sx, 0.20, -3.92, true);
          box(g, [0.13, 0.03, 0.18], m.jerseyRed, x + sx, 0.24, -3.88);
          box(g, [0.155, 0.025, 0.32], m.gold, x + sx, 0.14, -3.92);
        }

        const stallGlow = new THREE.PointLight(0xffd599, 1.8, 2.6, 2);
        stallGlow.position.set(x, 2.15, -3.80);
        g.add(stallGlow);

        // Open louvered green lacquer door swung outward on left hinge
        const openDoor = new THREE.Group();
        openDoor.position.set(x - 0.64, 1.42, -3.69);
        box(openDoor, [1.26, 1.78, 0.04], m.lockerLacquer, 0.63, 0, 0, true);
        box(openDoor, [1.10, 1.60, 0.015], m.wallGreenDark, 0.63, 0, 0.022);
        box(openDoor, [0.035, 0.26, 0.045], m.brass, 1.14, -0.08, 0.04);
        plaque(openDoor, 7, m.brass, 0.63, 0.42, 0.032, 0.14);
        openDoor.rotation.y = -1.26; // Clears mark [-2.8, -3.2] cleanly
        g.add(openDoor);
      } else {
        // Closed boutique locker upper door + open lower boot niche
        box(g, [1.28, 1.78, 0.045], m.lockerLacquer, x, 1.42, -3.70, true);
        // Recessed architectural door moulding
        box(g, [1.08, 1.56, 0.016], m.wallGreen, x, 1.42, -3.674);
        for (let v = 0; v < 4; v++) {
          box(g, [0.56, 0.02, 0.02], m.lockerCavity, x, 1.98 + v * 0.06, -3.665);
        }
        // Vertical knurled brass handle
        box(g, [0.035, 0.26, 0.045], m.brass, x + 0.46, 1.24, -3.66);

        // === CANON PROP 2: Rizal's #10 Brass Plaque at i === 5 ===
        if (i === 5) {
          box(g, [0.54, 0.34, 0.022], m.walnutDark, x, 1.66, -3.664);
          box(g, [0.50, 0.30, 0.026], m.wallGreenDark, x, 1.66, -3.660);
          for (const dy of [-0.14, 0.14]) box(g, [0.50, 0.016, 0.03], m.brass, x, 1.66 + dy, -3.656);
          plaque(g, 10, m.gold, x, 1.66, -3.648, 0.175);
        } else {
          const squadNums = [1, 4, 7, 6, 8, 10, 9, 11];
          box(g, [0.38, 0.11, 0.02], m.brass, x, 1.68, -3.664);
          box(g, [0.32, 0.07, 0.024], m.towelCream, x, 1.68, -3.660);
          plaque(g, squadNums[i], m.walnutDark, x, 1.52, -3.662, 0.09);
        }

        // Occasional training boots tucked neatly in lower open cubbies
        if (i % 2 === 1) {
          for (const sx of [-0.14, 0.14]) {
            box(g, [0.13, 0.08, 0.27], m.leatherDark, x + sx, 0.18, -3.90);
          }
        }
      }
    }

    // Top shelf kit bags, folded towels, and trophy/ball accents
    for (let i = 0; i < 8; i++) {
      const sx = -5.11 + i * STEP;
      if (i % 2 === 0) {
        box(g, [0.50, 0.11, 0.40], m.towelCream, sx, 2.49, -3.96);
        box(g, [0.48, 0.09, 0.38], m.towelCrimson, sx, 2.59, -3.96);
      } else if (i === 1 || i === 7) {
        // Club holdall bags
        box(g, [0.62, 0.28, 0.34], i === 1 ? m.leatherRed : m.wallGreen, sx, 2.58, -3.96, true);
        box(g, [0.63, 0.04, 0.35], m.brass, sx, 2.58, -3.96);
      }
    }

    // --------------------- 5. Central Tufted Island Bench & Captain's Armband
    // Woven heritage centerpiece rug
    box(g, [8.8, 0.014, 2.25], m.rug, 0, 0.016, -1.95);

    // Walnut & brushed-brass island bench with crimson button-tufted leather cushion
    const bz = -1.95;
    for (const lx of [-2.85, -0.95, 0.95, 2.85]) {
      box(g, [0.10, 0.36, 0.62], m.anthracite, lx, 0.19, bz, true);
      box(g, [0.11, 0.04, 0.64], m.brass, lx, 0.03, bz);
    }
    // Slatted walnut under-shelf for boots & kit
    for (const sz of [bz - 0.18, bz, bz + 0.18]) {
      box(g, [6.1, 0.03, 0.08], m.walnut, 0, 0.15, sz);
    }
    // Walnut plinth frame + crimson tufted leather top
    box(g, [6.45, 0.09, 0.72], m.walnutDark, 0, 0.40, bz, true);
    box(g, [6.48, 0.02, 0.74], m.brass, 0, 0.445, bz);
    box(g, [6.36, 0.12, 0.68], m.leatherRed, 0, 0.51, bz, true);
    // Subtle tufting channels & brass buttons
    for (let tx = -2.7; tx <= 2.7; tx += 0.6) {
      box(g, [0.02, 0.125, 0.685], m.walnutDark, tx, 0.51, bz);
      cyl(g, 0.018, 0.018, 0.015, m.brass, tx + 0.3, 0.572, bz, 8);
    }

    // === CANON PROP 3: Unused Gold Captain's Armband on crisp white towel ===
    box(g, [0.54, 0.045, 0.40], m.towelCream, 0, 0.59, bz, true);
    box(g, [0.545, 0.012, 0.04], m.towelCrimson, 0, 0.614, bz + 0.14);
    const armband = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.095, 0.068, 28, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0xe6b43c, roughness: 0.26, metalness: 0.68, side: THREE.DoubleSide,
      })
    );
    armband.position.set(0, 0.648, bz);
    armband.castShadow = true;
    g.add(armband);
    // Crimson & white captain stripe accent on the gold armband
    const bandStripe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.097, 0.097, 0.018, 28, 1, true),
      new THREE.MeshStandardMaterial({ color: 0x9c1d29, roughness: 0.5, side: THREE.DoubleSide })
    );
    bandStripe.position.set(0, 0.648, bz);
    g.add(bandStripe);

    // Matchday props on & under bench: folded crimson towel, water carrier, boots, match balls
    box(g, [0.48, 0.05, 0.36], m.towelCrimson, 2.15, 0.59, bz, true);
    box(g, [0.44, 0.04, 0.34], m.towelCream, 2.15, 0.635, bz);
    for (const [bx, rot] of [[-2.35, 0.28], [-1.75, -0.18], [1.95, 0.32]]) {
      const boot = new THREE.Group();
      boot.position.set(bx, 0.165, bz);
      boot.rotation.y = rot;
      box(boot, [0.14, 0.09, 0.29], m.anthracite, 0, 0.045, 0, true);
      box(boot, [0.145, 0.02, 0.30], m.brass, 0, 0.01, 0);
      g.add(boot);
    }
    // Two match balls on a low brass wire cradle beside bench end
    box(g, [0.32, 0.03, 0.62], m.brass, -3.55, 0.04, bz);
    for (const oz of [-0.15, 0.15]) {
      const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 2), m.jerseyWhite);
      ball.position.set(-3.55, 0.14, bz + oz);
      ball.castShadow = true;
      g.add(ball);
    }

    // --------------------- 6. Pro Tactics Wall & Video Screen (Right Wall)
    const tbx = 6.80, tbz = -0.6, tby = 1.98;
    // Walnut architectural surround + backlit LED halo
    box(g, [0.03, 1.88, 2.96], m.amberGlow, 6.84, tby, tbz);
    box(g, [0.09, 1.80, 2.88], m.walnutDark, 6.81, tby, tbz, true);
    box(g, [0.095, 1.82, 2.90], m.brass, 6.82, tby, tbz);
    // Procedural tactical pitch surface
    panel(g, 2.70, 1.62, m.tacticsPitch, 6.755, tby, tbz, 0, -Math.PI / 2);

    // 3D Cylindrical tactical player magnets (Home 4-3-3 vs Opposition)
    const magnets = [
      [1.98, -1.72, m.magnetGold], // GK
      [2.42, -1.28, m.magnetRed], [2.12, -1.32, m.magnetRed],
      [1.82, -1.32, m.magnetRed], [1.52, -1.28, m.magnetRed],
      [2.28, -0.72, m.magnetRed], [1.98, -0.82, m.magnetRed], [1.68, -0.72, m.magnetRed],
      [2.38, -0.12, m.magnetRed], [1.98, -0.02, m.magnetRed], [1.58, -0.12, m.magnetRed],
      // Opposition markers
      [2.22, 0.22, m.magnetGreen], [1.76, 0.18, m.magnetGreen],
      [2.05, -0.35, m.magnetGreen], [1.98, 0.56, m.magnetGold],
    ];
    for (const [my, mz, mm] of magnets) {
      cyl(g, 0.034, 0.034, 0.022, mm, 6.742, my, mz, 14, false, [0, 0, Math.PI / 2]);
    }

    // Walnut & brass marker ledge
    box(g, [0.16, 0.05, 2.76], m.walnut, 6.74, 1.05, tbz, true);
    for (const [mz, mc] of [[-1.1, m.magnetRed], [-0.85, m.magnetGold], [-0.6, m.jerseyWhite]]) {
      cyl(g, 0.014, 0.014, 0.16, mc, 6.70, 1.09, mz, 8, false, [Math.PI / 2, 0, 0]);
    }
    box(g, [0.08, 0.04, 0.16], m.anthracite, 6.70, 1.09, 0.35);

    // Mounted Match-Analysis Screen beside tactics board (towards back-right)
    box(g, [0.06, 0.86, 1.34], m.anthracite, 6.81, 2.04, -2.85, true);
    panel(g, 1.24, 0.76, m.analysisScreen, 6.775, 2.04, -2.85, 0, -Math.PI / 2);

    // --------------------- 7. Hydration Bar & Fluted-Glass Wet Room (Right-Front)
    // Built-in walnut hydration counter + glowing glass mini-cooler
    box(g, [0.52, 0.92, 1.24], m.walnutDark, 6.58, 0.46, 1.62, true);
    box(g, [0.56, 0.04, 1.28], m.slateApron, 6.57, 0.94, 1.62);
    // Glass-front drink chiller
    box(g, [0.04, 0.70, 0.64], m.coolGlow, 6.33, 0.46, 1.45);
    box(g, [0.05, 0.74, 0.68], m.frostedGlass, 6.31, 0.46, 1.45);
    // Sports bottles arranged on counter + upper towel cubby
    for (const bzPos of [1.22, 1.42, 1.62, 1.82, 2.02]) {
      const bm = bzPos > 1.7 ? m.bottleGold : m.bottleBlue;
      cyl(g, 0.042, 0.042, 0.23, bm, 6.52, 1.075, bzPos, 10, true);
      cyl(g, 0.024, 0.028, 0.04, m.jerseyWhite, 6.52, 1.20, bzPos, 8);
    }
    box(g, [0.32, 0.34, 1.20], m.walnut, 6.68, 1.98, 1.62, true);
    for (const tz of [1.32, 1.92]) {
      box(g, [0.26, 0.10, 0.44], m.towelCream, 6.66, 1.90, tz);
      box(g, [0.25, 0.08, 0.42], m.towelGreen, 6.66, 2.00, tz);
    }

    // Architectural anthracite & frosted-glass shower/wet-room portal
    box(g, [0.12, 2.65, 1.42], m.anthracite, 6.83, 1.325, 3.12);
    box(g, [0.04, 2.50, 1.24], m.frostedGlass, 6.79, 1.25, 3.12);
    for (let fz = 2.62; fz <= 3.62; fz += 0.20) {
      box(g, [0.05, 2.48, 0.02], m.anthracite, 6.79, 1.25, fz);
    }
    cyl(g, 0.016, 0.016, 0.48, m.brass, 6.73, 1.18, 2.64, 8);
    const wetRoomGlow = new THREE.PointLight(0xfff0d8, 3.5, 4.5, 2);
    wetRoomGlow.position.set(6.95, 2.15, 3.12);
    g.add(wetRoomGlow);
    // Slatted teak bath duckboard + woven laundry hamper
    box(g, [0.76, 0.025, 0.92], m.teakSlat, 6.32, 0.02, 3.12);
    cyl(g, 0.28, 0.24, 0.68, m.walnut, 5.75, 0.34, 2.38, 16, true);
    cyl(g, 0.25, 0.25, 0.06, m.towelCream, 5.75, 0.69, 2.38, 16);

    // --------------------- 8. Sports Science & Physio Bay (Left Wall)
    // Rubberized treatment zone mat
    box(g, [1.32, 0.014, 2.60], m.slateApron, -6.08, 0.015, 0.80);
    // Articulated upholstered treatment table with inclined backrest
    for (const [px, pz] of [[-6.34, -0.12], [-5.70, -0.12], [-6.34, 1.66], [-5.70, 1.66]]) {
      cyl(g, 0.036, 0.036, 0.72, m.anthracite, px, 0.36, pz, 10, true);
    }
    box(g, [0.68, 0.04, 1.78], m.steel, -6.02, 0.24, 0.77);
    box(g, [0.84, 0.06, 1.92], m.walnutDark, -6.02, 0.74, 0.78, true);
    // Flat lower cushion + inclined upper backrest
    box(g, [0.82, 0.09, 1.34], m.leatherDark, -6.02, 0.81, 0.48, true);
    box(g, [0.82, 0.09, 0.62], m.leatherDark, -6.02, 0.94, 1.42, true, [0.38, 0, 0]);
    cyl(g, 0.09, 0.09, 0.62, m.towelCrimson, -6.02, 0.90, 0.02, 14, true, [0, 0, Math.PI / 2]);

    // Rolling stainless medical trolley beside physio head
    const tx = -6.12, tz = -0.58;
    for (const [cx, cz] of [[-0.20, -0.18], [0.20, -0.18], [-0.20, 0.18], [0.20, 0.18]]) {
      cyl(g, 0.014, 0.014, 0.74, m.steel, tx + cx, 0.38, tz + cz, 8);
    }
    for (const sy of [0.24, 0.74]) box(g, [0.46, 0.03, 0.42], m.steel, tx, sy, tz, true);
    box(g, [0.24, 0.14, 0.18], m.jerseyRed, tx - 0.06, 0.82, tz - 0.04, true);
    cyl(g, 0.04, 0.04, 0.12, m.towelCream, tx + 0.12, 0.81, tz + 0.08, 10);

    // Wall-mounted medical cabinet with illuminated green cross
    box(g, [0.28, 0.84, 1.16], m.walnutDark, -6.70, 2.22, 0.80, true);
    for (const cz of [0.52, 1.08]) {
      box(g, [0.025, 0.74, 0.50], m.frostedGlass, -6.55, 2.22, cz);
      box(g, [0.03, 0.16, 0.02], m.brass, -6.53, 2.22, cz + (cz < 0.8 ? 0.18 : -0.18));
    }
    box(g, [0.03, 0.22, 0.07], m.medicalGreen, -6.53, 2.22, 0.80);
    box(g, [0.03, 0.07, 0.22], m.medicalGreen, -6.53, 2.22, 0.80);

    // Framed "ONE TEAM" heritage motto on left wall
    const mottoGroup = new THREE.Group();
    mottoGroup.position.set(-6.82, 2.28, -1.65);
    mottoGroup.rotation.y = Math.PI / 2;
    g.add(mottoGroup);
    box(mottoGroup, [2.16, 1.02, 0.05], m.walnutDark, 0, 0, 0, true);
    box(mottoGroup, [2.18, 1.04, 0.02], m.brass, 0, 0, -0.01);
    panel(mottoGroup, 2.02, 0.88, m.mottoSign, 0, 0, 0.028);

    // --------------------- 9. Main Tunnel Doorway (Left-Front)
    box(g, [0.12, 2.68, 1.48], m.walnutDark, -6.84, 1.34, 3.20);
    box(g, [0.13, 2.70, 1.50], m.brass, -6.85, 1.35, 3.20);
    box(g, [0.07, 2.52, 1.28], m.walnut, -6.79, 1.26, 3.20);
    // Vision panel + brass push plate & handle
    box(g, [0.035, 0.78, 0.42], m.frostedGlass, -6.75, 1.88, 3.20);
    box(g, [0.04, 0.32, 0.08], m.brass, -6.745, 1.12, 3.56);
    cyl(g, 0.018, 0.018, 0.24, m.brass, -6.72, 1.12, 3.56, 8, false, [Math.PI / 2, 0, 0]);

    const doorSpill = new THREE.PointLight(0xffdba4, 4.5, 6.5, 2);
    doorSpill.position.set(-6.25, 2.0, 3.20);
    g.add(doorSpill);

    // "HOME XI" header plaque above doorway
    const homeBadge = new THREE.Group();
    homeBadge.position.set(-6.82, 3.06, 3.20);
    homeBadge.rotation.y = Math.PI / 2;
    g.add(homeBadge);
    box(homeBadge, [1.14, 0.40, 0.04], m.walnutDark, 0, 0, 0);
    panel(homeBadge, 1.06, 0.34, m.homeSign, 0, 0, 0.024);

    // --------------------- 10. Atmospheric Studio Lighting
    g.add(new THREE.AmbientLight(0xfff6ea, 0.24));
    g.add(new THREE.HemisphereLight(0xf3e7d3, 0x2b241d, 0.68));

    const key = new THREE.DirectionalLight(0xffeed6, 2.15);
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

    const coolFill = new THREE.DirectionalLight(0x9ab8d8, 0.45);
    coolFill.position.set(-8, 5, -4);
    g.add(coolFill);

    // Warm overhead pools aligned to the halo chandelier & front zone
    for (const [lx, lz, intensity] of [
      [-2.2, -1.4, 6.5],
      [2.2, -1.4, 6.5],
      [0, -2.0, 4.5],
      [-2.8, 2.1, 5.2],
      [2.8, 2.1, 5.2],
    ]) {
      const pt = new THREE.PointLight(0xffebd0, intensity, 8.5, 2);
      pt.position.set(lx, 3.32, lz);
      g.add(pt);
    }

    // Subtle rim glow washing the fluted teak wall & locker valence
    for (const lx of [-3.2, 0, 3.2]) {
      const wash = new THREE.PointLight(0xffd296, 1.4, 3.6, 2);
      wash.position.set(lx, 2.30, -3.52);
      g.add(wash);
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
