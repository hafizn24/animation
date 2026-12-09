import * as THREE from 'three';

// Buluh FC's upgraded home ground (1 unit = 1 metre).
// Features a 68 x 44 m dual-mowed pitch, continental sloped goals, cantilevered
// truss main stand with press gantry, North stand with "BFC" seat mosaic, open
// end terraces, twin polycarbonate dugouts, angled lattice floodlights, digital
// scoreboard, two-storey clubhouse, and bamboo perimeter clusters.

const PITCH_L = 68, PITCH_W = 44;
const HALF_L = PITCH_L / 2, HALF_W = PITCH_W / 2;
const GOAL_W = 7.32, GOAL_H = 2.44;
const STAND_FRONT = 27, ROW_RISE = 0.42, ROW_DEPTH = 0.92;

const mat = (hex, roughness = 0.85, metalness = 0, extra = {}) =>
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

function cyl(parent, rt, rb, h, material, x = 0, y = 0, z = 0, seg = 10, cast = false, rot = null) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material);
  m.position.set(x, y, z);
  if (rot) m.rotation.set(...rot);
  m.castShadow = cast;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

// Single-draw-call sloped goal net (trapezoidal sides + sloped back + top).
function slopedGoalNet(parent, side, material) {
  const xFront = side * HALF_L;
  const topD = 0.95, botD = 2.05;
  const halfW = GOAL_W / 2;
  const pts = [];

  // Back sloped grid
  const bCols = 24, bRows = 10;
  for (let i = 0; i <= bCols; i++) {
    const z = -halfW + (i / bCols) * GOAL_W;
    pts.push(xFront + side * botD, 0, z, xFront + side * topD, GOAL_H, z);
  }
  for (let j = 0; j <= bRows; j++) {
    const t = j / bRows;
    const y = t * GOAL_H;
    const x = xFront + side * (botD + (topD - botD) * t);
    pts.push(x, y, -halfW, x, y, halfW);
  }

  // Top grid
  const tRows = 5;
  for (let i = 0; i <= bCols; i++) {
    const z = -halfW + (i / bCols) * GOAL_W;
    pts.push(xFront, GOAL_H, z, xFront + side * topD, GOAL_H, z);
  }
  for (let j = 1; j < tRows; j++) {
    const x = xFront + side * (j / tRows) * topD;
    pts.push(x, GOAL_H, -halfW, x, GOAL_H, halfW);
  }

  // Trapezoidal left & right side grids
  const sCols = 8;
  for (const sz of [-halfW, halfW]) {
    for (let j = 0; j <= bRows; j++) {
      const t = j / bRows;
      const y = t * GOAL_H;
      const xEnd = xFront + side * (botD + (topD - botD) * t);
      pts.push(xFront, y, sz, xEnd, y, sz);
    }
    for (let i = 1; i <= sCols; i++) {
      const u = i / sCols;
      const xBot = xFront + side * u * botD;
      const xTop = xFront + side * u * topD;
      pts.push(xBot, 0, sz, xTop, GOAL_H, sz);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const net = new THREE.LineSegments(geo, material);
  parent.add(net);
  return net;
}

function instanced(parent, geometry, material, items, cast = false) {
  if (!items.length) return null;
  const mesh = new THREE.InstancedMesh(geometry, material, items.length);
  const dummy = new THREE.Object3D();
  items.forEach((item, i) => {
    dummy.position.set(...item.position);
    dummy.rotation.set(...(item.rotation || [0, 0, 0]));
    dummy.scale.set(...(item.scale || [1, 1, 1]));
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    if (item.color !== undefined) mesh.setColorAt(i, new THREE.Color(item.color));
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

const hash = (i) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

// Browser-safe procedural CanvasTexture with SSR DataTexture fallback.
function makeCanvasTexture(w, h, drawFn, fallbackHex = 0x1b2434) {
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

// 5x5 pixel font for "BFC" seat mosaic on the North stand.
const BFC_GLYPHS = {
  B: ['1110', '1001', '1110', '1001', '1110'],
  F: ['1111', '1000', '1110', '1000', '1000'],
  C: ['0111', '1000', '1000', '1000', '0111'],
};

function isMosaicSeat(col, row) {
  // Center "B F C" across rows 2..6 and columns 31..46
  const r = 6 - row;
  if (r < 0 || r > 4) return false;
  if (col >= 31 && col <= 34) return BFC_GLYPHS.B[r][col - 31] === '1';
  if (col >= 37 && col <= 40) return BFC_GLYPHS.F[r][col - 37] === '1';
  if (col >= 43 && col <= 46) return BFC_GLYPHS.C[r][col - 43] === '1';
  return false;
}

export class LocalSmallStadiumApp {
  constructor(scene = null) {
    this.group = new THREE.Group();
    this.group.name = 'LocalSmallStadium';
    this.ambience = { background: 0x121b28, fog: [0x121b28, 90, 245] };

    this.shots = [
      { name: 'Touchline — eye level', position: [0, 1.75, 6.4], target: [0, 1.05, 0], fov: 40 },
      { name: 'Sideline — two-shot', position: [9.2, 1.9, 7.6], target: [2.4, 1.1, 2.4], fov: 48 },
      { name: 'Wide — floodlit pitch', position: [0, 24, -36], target: [0, 0, 8], fov: 52 },
      { name: 'Technical area — coach', position: [12.5, 1.85, 21.5], target: [6.5, 1.1, 25.2], fov: 42 },
      { name: 'Goal end — low', position: [41, 3.2, 0], target: [32, 1.2, 0], fov: 40 },
      { name: 'Main stand — high', position: [12, 6.6, 30], target: [0, 0.9, -12], fov: 44 },
      { name: 'Dugout — bench', position: [13.2, 1.7, 24.4], target: [8, 1.0, 25.4], fov: 42 },
    ];

    this.marks = [
      { name: 'Centre circle', position: [0, 0], rotationY: 0 },
      { name: 'Technical area', position: [6, 25], rotationY: Math.PI },
      { name: 'Right wing', position: [20, -6], rotationY: -Math.PI / 2 },
      { name: 'Left wing', position: [-20, 6], rotationY: Math.PI / 2 },
      { name: 'Goalmouth', position: [-31, 0], rotationY: Math.PI / 2 },
      { name: 'Tunnel mouth', position: [0, 24.8], rotationY: Math.PI },
    ];

    this._m = this._createMaterials();
    this._netMat = new THREE.LineBasicMaterial({
      color: 0xf0f2f5, transparent: true, opacity: 0.34,
    });

    this._build();
    if (scene) this.mount(scene);
  }

  _createMaterials() {
    const scoreboardTex = makeCanvasTexture(512, 256, (ctx, w, h) => {
      ctx.fillStyle = '#0d131d';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 8;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#a3202b';
      ctx.fillRect(22, 22, w - 44, 48);
      ctx.fillStyle = '#f6f2e8';
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('STADIUM KOMUNITI BULUH', w / 2, 55);

      ctx.font = 'bold 34px sans-serif';
      ctx.fillStyle = '#ffd97d';
      ctx.fillText('BULUH FC', 135, 130);
      ctx.fillStyle = '#b9c7db';
      ctx.fillText('PELAWAT', w - 135, 130);

      ctx.font = 'bold 72px monospace';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('2  -  1', w / 2, 152);

      ctx.fillStyle = '#1b2738';
      ctx.fillRect(180, 182, 152, 46);
      ctx.font = 'bold 30px monospace';
      ctx.fillStyle = '#5ef28a';
      ctx.fillText('78:42', w / 2, 215);
    }, 0x101824);

    const adRedTex = makeCanvasTexture(512, 128, (ctx, w, h) => {
      ctx.fillStyle = '#9c1d29';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#d9a441';
      ctx.fillRect(0, 0, w, 14);
      ctx.fillRect(0, h - 14, w, 14);
      ctx.fillStyle = '#f8f4ec';
      ctx.font = 'bold 54px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BULUH FC  •  EST. 1988', w / 2, 82);
    }, 0x9c1d29);

    const adNavyTex = makeCanvasTexture(512, 128, (ctx, w, h) => {
      ctx.fillStyle = '#1d2940';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#47b8e0';
      ctx.fillRect(18, 20, 14, h - 40);
      ctx.fillRect(w - 32, 20, 14, h - 40);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 50px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(' LIGA KOMUNITI ', w / 2, 81);
    }, 0x1d2940);

    const adGoldTex = makeCanvasTexture(512, 128, (ctx, w, h) => {
      ctx.fillStyle = '#ede8dc';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#1d2940';
      ctx.font = 'bold 50px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TEGUH BERSAMA', w / 2, 81);
    }, 0xede8dc);

    const clubSignTex = makeCanvasTexture(512, 128, (ctx, w, h) => {
      ctx.fillStyle = '#8f1b26';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 8;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#fff5dd';
      ctx.font = 'bold 46px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('KELAB BOLA SEPAK BULUH', w / 2, 79);
    }, 0x8f1b26);

    return {
      grassA: mat(0x31763b, 0.88),
      grassB: mat(0x2a6833, 0.90),
      grassC: mat(0x357d3f, 0.87),
      grassD: mat(0x2d6e36, 0.89),
      line: mat(0xf4f4ea, 0.72),
      ground: mat(0x3b3e3a, 0.95),
      track: mat(0x2b3036, 0.92),
      drain: mat(0x4b5158, 0.65, 0.35),
      concrete: mat(0x7c8086, 0.94),
      concreteDark: mat(0x555a61, 0.95),
      aisleStep: mat(0xd9a441, 0.8),
      seat: mat(0xffffff, 0.65, 0.05),
      crowd: mat(0xffffff, 0.88),
      skin: mat(0xffffff, 0.92),
      roof: mat(0x262d38, 0.62, 0.28),
      roofUnderside: mat(0x363f4d, 0.7, 0.2),
      fasciaRed: mat(0x9c1d29, 0.65, 0.1),
      gold: mat(0xd9a441, 0.55, 0.25),
      steel: mat(0x9aa2ab, 0.42, 0.65),
      steelDark: mat(0x3b424c, 0.5, 0.55),
      boardRed: new THREE.MeshStandardMaterial({ map: adRedTex, roughness: 0.55 }),
      boardWhite: new THREE.MeshStandardMaterial({ map: adGoldTex, roughness: 0.55 }),
      boardNavy: new THREE.MeshStandardMaterial({ map: adNavyTex, roughness: 0.55 }),
      boardBack: mat(0x2f353d, 0.85, 0.2),
      scoreboard: new THREE.MeshBasicMaterial({ map: scoreboardTex }),
      clubSign: new THREE.MeshStandardMaterial({ map: clubSignTex, roughness: 0.5 }),
      goal: mat(0xf6f6f2, 0.32, 0.15),
      club: mat(0xc7bfb0, 0.88),
      clubBrick: mat(0x7d4b42, 0.92),
      clubDark: mat(0x48463f, 0.9),
      window: new THREE.MeshBasicMaterial({ color: 0xffdea6 }),
      lamp: new THREE.MeshBasicMaterial({ color: 0xfff4d4 }),
      lampWarm: new THREE.MeshBasicMaterial({ color: 0xffd79a }),
      flag: mat(0xd91f2e, 0.75),
      flagGold: mat(0xe3ad3b, 0.75),
      glass: mat(0x88b4d8, 0.15, 0.1, { transparent: true, opacity: 0.28, depthWrite: false }),
      gantryGlass: mat(0x203245, 0.2, 0.2, { transparent: true, opacity: 0.55 }),
      tunnel: mat(0x14171d, 0.96),
      tunnelMat: mat(0x255935, 0.92),
      red: mat(0xa3202b, 0.75),
      navy: mat(0x1f2b40, 0.75),
      ball: mat(0xf4f4ee, 0.55),
      ballDark: mat(0x1c2230, 0.65),
      cooler: mat(0x2670b8, 0.5),
      bambooStem: mat(0x4f6d3a, 0.78),
      bambooLeaf: mat(0x2e4f29, 0.88),
    };
  }

  _build() {
    const m = this._m, g = this.group;
    const seatPans = [], seatBacks = [], bodies = [], heads = [], scarves = [];
    const crowdColors = [0xc81e2b, 0xa3202b, 0x22304a, 0xd9a441, 0xeae6de, 0x2f5e41, 0x1c2331];
    const skinColors = [0xf1e5d4, 0xdfc0a0, 0xc79a72, 0x9c6b48, 0x7a4e33];

    // --------------------------------------------------------- ground & apron
    box(g, [440, 0.10, 440], m.ground, 0, -0.42, 0);
    // Dark asphalt technical apron around pitch
    box(g, [84, 0.30, 62], m.track, 0, -0.21, 0);
    // Concrete stadium concourse slab
    box(g, [112, 0.24, 96], m.concreteDark, 0, -0.26, 0);

    // Perimeter drainage channel around pitch
    for (const z of [-HALF_W - 1.3, HALF_W + 1.3]) box(g, [PITCH_L + 3.0, 0.03, 0.28], m.drain, 0, -0.045, z);
    for (const x of [-HALF_L - 1.3, HALF_L + 1.3]) box(g, [0.28, 0.03, PITCH_W + 2.3], m.drain, x, -0.045, 0);

    // Bi-directional checkerboard mowed turf (12 x 8 subtle ground tiles)
    const cols = 12, rows = 8;
    const tileW = PITCH_L / cols, tileD = PITCH_W / rows;
    for (let ix = 0; ix < cols; ix++) {
      for (let iz = 0; iz < rows; iz++) {
        const grassMat = ix % 2 === 0
          ? (iz % 2 === 0 ? m.grassA : m.grassC)
          : (iz % 2 === 0 ? m.grassB : m.grassD);
        box(
          g,
          [tileW + 0.01, 0.06, tileD + 0.01],
          grassMat,
          -HALF_L + (ix + 0.5) * tileW,
          -0.03,
          -HALF_W + (iz + 0.5) * tileD
        );
      }
    }
    // Turf verge border (1.15 m grass collar outside touchlines)
    for (const z of [-HALF_W - 0.575, HALF_W + 0.575]) box(g, [PITCH_L + 2.3, 0.055, 1.15], m.grassB, 0, -0.03, z);
    for (const x of [-HALF_L - 0.575, HALF_L + 0.575]) box(g, [1.15, 0.055, PITCH_W], m.grassB, x, -0.03, 0);

    // -------------------------------------------------------- pitch markings
    const lineY = 0.006;
    const line = (size, x, z) => box(g, size, m.line, x, lineY, z);
    for (const z of [-HALF_W, HALF_W]) line([PITCH_L + 0.12, 0.012, 0.12], 0, z);
    for (const x of [-HALF_L, 0, HALF_L]) line([0.12, 0.012, PITCH_W], x, 0);

    // Centre circle & spot
    const circle = new THREE.Mesh(new THREE.RingGeometry(9.09, 9.21, 72), m.line);
    circle.rotation.x = -Math.PI / 2;
    circle.position.set(0, lineY, 0);
    g.add(circle);
    cyl(g, 0.12, 0.12, 0.014, m.line, 0, lineY, 0, 16);

    // Penalty areas, six-yard boxes, spots, and mathematically exact "D" arcs
    const dHalfAngle = Math.acos(5.5 / 9.15);
    for (const side of [-1, 1]) {
      line([0.12, 0.012, 40.32], side * (HALF_L - 16.5), 0);
      for (const z of [-20.16, 20.16]) line([16.5, 0.012, 0.12], side * (HALF_L - 8.25), z);

      line([0.12, 0.012, 18.32], side * (HALF_L - 5.5), 0);
      for (const z of [-9.16, 9.16]) line([5.5, 0.012, 0.12], side * (HALF_L - 2.75), z);

      cyl(g, 0.11, 0.11, 0.014, m.line, side * (HALF_L - 11), lineY, 0, 14);

      const thetaStart = side < 0 ? -dHalfAngle : Math.PI - dHalfAngle;
      const arc = new THREE.Mesh(
        new THREE.RingGeometry(9.09, 9.21, 40, 1, thetaStart, dHalfAngle * 2),
        m.line
      );
      arc.rotation.x = -Math.PI / 2;
      arc.position.set(side * (HALF_L - 11), lineY, 0);
      g.add(arc);
    }

    // Properly oriented interior corner arcs
    const cornerAngles = [
      [-1, -1, -Math.PI / 2],
      [1, -1, Math.PI],
      [1, 1, Math.PI / 2],
      [-1, 1, 0],
    ];
    for (const [sx, sz, start] of cornerAngles) {
      const arc = new THREE.Mesh(
        new THREE.RingGeometry(0.94, 1.06, 16, 1, start, Math.PI / 2),
        m.line
      );
      arc.rotation.x = -Math.PI / 2;
      arc.position.set(sx * HALF_L, lineY, sz * HALF_W);
      g.add(arc);
    }

    // Technical area dashed white boxes in front of Home (+8) & Away (-8) dugouts
    for (const dx of [-8, 8]) {
      for (let s = 0; s < 5; s++) {
        for (const sideX of [dx - 3.6, dx + 3.6]) {
          box(g, [0.08, 0.01, 0.36], m.line, sideX, -0.04, HALF_W + 1.1 + s * 0.58);
        }
      }
      for (let s = -3; s <= 3; s++) {
        box(g, [0.55, 0.01, 0.08], m.line, dx + s * 1.0, -0.04, HALF_W + 1.0);
      }
    }

    // --------------------------------------------------------------- goals
    for (const side of [-1, 1]) {
      const x = side * HALF_L;
      const topBack = x + side * 0.95;
      const botBack = x + side * 2.05;
      for (const z of [-GOAL_W / 2, GOAL_W / 2]) {
        // Main posts
        cyl(g, 0.06, 0.06, GOAL_H, m.goal, x, GOAL_H / 2, z, 12, true);
        // Top D-bracket horizontal extensions
        cyl(g, 0.03, 0.03, 0.95, m.steel, x + side * 0.475, GOAL_H - 0.04, z, 8, false, [0, 0, Math.PI / 2]);
        // Bottom ground extensions
        cyl(g, 0.035, 0.035, 2.05, m.steel, x + side * 1.025, 0.04, z, 8, false, [0, 0, Math.PI / 2]);
        // Sloped back stanchions
        const dx = botBack - topBack;
        const len = Math.hypot(dx, GOAL_H);
        const tilt = Math.atan2(dx, GOAL_H);
        cyl(
          g, 0.03, 0.03, len, m.steel,
          (topBack + botBack) / 2, GOAL_H / 2, z, 8, false,
          [0, 0, -tilt]
        );
      }
      // Crossbar + rear top/bottom bars
      cyl(g, 0.06, 0.06, GOAL_W + 0.12, m.goal, x, GOAL_H, 0, 12, true, [Math.PI / 2, 0, 0]);
      cyl(g, 0.03, 0.03, GOAL_W, m.steel, topBack, GOAL_H - 0.04, 0, 8, false, [Math.PI / 2, 0, 0]);
      cyl(g, 0.035, 0.035, GOAL_W, m.steel, botBack, 0.04, 0, 8, false, [Math.PI / 2, 0, 0]);
      slopedGoalNet(g, side, this._netMat);
    }

    // -------------------------------------------------------- corner flags
    for (const x of [-HALF_L, HALF_L]) {
      for (const z of [-HALF_W, HALF_W]) {
        cyl(g, 0.022, 0.026, 1.55, m.line, x, 0.775, z, 8);
        box(g, [0.02, 0.18, 0.46], m.flag, x, 1.44, z + Math.sign(z) * 0.23, false, [0, 0.12, 0]);
        box(g, [0.02, 0.16, 0.46], m.flagGold, x, 1.27, z + Math.sign(z) * 0.23, false, [0, 0.12, 0]);
      }
    }

    // Helper to populate seats + spectators with proper facing direction
    const addSeatedSpectator = (sx, top, sz, rotY, dirX, dirZ, seatHex, seed, fillThreshold) => {
      seatPans.push({
        position: [sx, top + 0.05, sz],
        rotation: [0, rotY, 0],
        color: seatHex,
      });
      seatBacks.push({
        position: [sx - dirX * 0.17, top + 0.23, sz - dirZ * 0.17],
        rotation: [0, rotY, 0],
        color: seatHex,
      });

      if (hash(seed) > fillThreshold) {
        const c = crowdColors[Math.floor(hash(seed * 3.1 + 7) * crowdColors.length)];
        const s = skinColors[Math.floor(hash(seed * 7.3 + 13) * skinColors.length)];
        const hScale = 0.92 + hash(seed * 5.7) * 0.18;
        const yawJitter = (hash(seed * 11.3) - 0.5) * 0.22;
        const bx = sx + dirX * 0.03;
        const bz = sz + dirZ * 0.03;
        bodies.push({
          position: [bx, top + 0.34 * hScale, bz],
          rotation: [0, rotY + yawJitter, 0],
          scale: [1, hScale, 1],
          color: c,
        });
        heads.push({
          position: [bx, top + 0.69 * hScale, bz],
          color: s,
        });
        if (hash(seed * 17.9) > 0.68) {
          scarves.push({
            position: [bx + dirX * 0.05, top + 0.53 * hScale, bz + dirZ * 0.05],
            rotation: [0, rotY + yawJitter, 0],
            color: hash(seed * 2.3) > 0.5 ? 0xd9a441 : 0xd91f2e,
          });
        }
      }
    };

    // --------------------------------------------------- South Main Stand
    for (let row = 0; row < 10; row++) {
      const top = ROW_RISE * (row + 1);
      const z = STAND_FRONT + row * ROW_DEPTH;
      // Leave central tunnel notch on rows 0..4
      if (row < 5) {
        box(g, [29.4, ROW_RISE, ROW_DEPTH], m.concrete, -17.3, top - ROW_RISE / 2, z, true);
        box(g, [29.4, ROW_RISE, ROW_DEPTH], m.concrete, 17.3, top - ROW_RISE / 2, z, true);
      } else {
        box(g, [64, ROW_RISE, ROW_DEPTH], m.concrete, 0, top - ROW_RISE / 2, z, true);
      }

      for (let i = 0; i < 82; i++) {
        const x = -30.375 + i * 0.75;
        if (row < 6 && Math.abs(x) < 2.75) continue; // Tunnel portal clearance
        if (i % 14 === 0) {
          box(g, [0.58, 0.03, ROW_DEPTH * 0.9], m.aisleStep, x, top + 0.015, z);
          continue;
        }
        const isGoldTrim = row === 0 || row === 9;
        const seatColor = isGoldTrim ? 0xd9a441 : (i % 2 ? 0x9c1d29 : 0x841722);
        addSeatedSpectator(x, top, z - 0.05, Math.PI, 0, -1, seatColor, i + row * 97, 0.24);
      }
    }

    // Main stand front walls (split for tunnel), side windbreaks, and rear wall
    box(g, [29.4, 1.15, 0.35], m.concreteDark, -17.3, 0.575, STAND_FRONT - 0.55, true);
    box(g, [29.4, 1.15, 0.35], m.concreteDark, 17.3, 0.575, STAND_FRONT - 0.55, true);
    // Supporter banners on main stand parapet
    box(g, [8.5, 0.65, 0.04], m.red, -15, 0.68, STAND_FRONT - 0.74);
    box(g, [8.5, 0.14, 0.05], m.gold, -15, 0.68, STAND_FRONT - 0.75);
    box(g, [8.5, 0.65, 0.04], m.navy, 15, 0.68, STAND_FRONT - 0.74);
    box(g, [8.5, 0.14, 0.05], m.gold, 15, 0.68, STAND_FRONT - 0.75);

    const southBackZ = STAND_FRONT + 10 * ROW_DEPTH + 0.2;
    box(g, [64.6, 8.8, 0.45], m.concreteDark, 0, 4.4, southBackZ, true);
    for (const sx of [-32.1, 32.1]) {
      box(g, [0.35, 5.2, 10.2], m.concreteDark, sx, 2.6, STAND_FRONT + 4.5, true);
      box(g, [0.12, 3.4, 9.6], m.glass, sx, 6.9, STAND_FRONT + 4.7);
    }

    // Stepped aisle handrails on South stand
    for (const i of [14, 28, 56, 70]) {
      const ax = -30.375 + i * 0.75 + 0.32;
      const railLen = Math.hypot(9 * ROW_DEPTH, 9 * ROW_RISE);
      const slope = Math.atan2(ROW_RISE, ROW_DEPTH);
      cyl(g, 0.025, 0.025, railLen, m.steel, ax, 2.9, STAND_FRONT + 4.1, 6, false, [Math.PI / 2 - slope, 0, 0]);
    }

    // Cantilevered Main Stand Roof + Space-Frame Trusses + Fascia
    box(g, [66.4, 0.28, 14.2], m.roof, 0, 9.05, STAND_FRONT + 4.9, true);
    box(g, [66.0, 0.08, 13.8], m.roofUnderside, 0, 8.88, STAND_FRONT + 4.9);
    box(g, [66.6, 0.62, 0.22], m.fasciaRed, 0, 8.88, STAND_FRONT - 2.15, true);
    box(g, [66.7, 0.12, 0.25], m.gold, 0, 8.62, STAND_FRONT - 2.16);

    for (const x of [-30, -18, -6, 6, 18, 30]) {
      // Rear main columns + angled cantilever struts (keeps pitch sightline clear!)
      cyl(g, 0.16, 0.20, 8.8, m.steelDark, x, 4.4, southBackZ - 0.35, 10, true);
      cyl(g, 0.11, 0.14, 8.7, m.steel, x, 4.35, STAND_FRONT + 5.8, 8, true);
      // Horizontal truss chord + diagonal web strut
      box(g, [0.16, 0.34, 13.6], m.steel, x, 8.68, STAND_FRONT + 4.9, true);
      cyl(g, 0.07, 0.07, 4.6, m.steel, x, 7.55, STAND_FRONT + 7.4, 6, false, [1.08, 0, 0]);
    }
    for (const z of [STAND_FRONT - 1.2, STAND_FRONT + 3.2, STAND_FRONT + 8.4]) {
      box(g, [65.2, 0.16, 0.16], m.steel, 0, 8.72, z);
    }

    // Suspended Broadcast / Press Gantry centered high under main roof
    box(g, [9.2, 0.22, 2.4], m.steelDark, 0, 6.85, STAND_FRONT + 6.8, true);
    box(g, [9.2, 0.95, 0.12], m.clubDark, 0, 7.42, STAND_FRONT + 5.65, true);
    box(g, [8.8, 0.85, 0.08], m.gantryGlass, 0, 8.32, STAND_FRONT + 5.65);
    for (const gx of [-4.4, 4.4]) cyl(g, 0.06, 0.06, 2.0, m.steel, gx, 7.9, STAND_FRONT + 5.8, 6);

    // Warm roof practicals
    for (const x of [-22, -8, 8, 22]) {
      box(g, [1.8, 0.07, 0.18], m.lampWarm, x, 8.80, STAND_FRONT + 0.8);
      const light = new THREE.PointLight(0xffd9a0, 75, 24, 2);
      light.position.set(x, 8.4, STAND_FRONT + 0.8);
      g.add(light);
    }

    // --------------------------------------------------- North Stand ("BFC" Mosaic)
    for (let row = 0; row < 8; row++) {
      const top = ROW_RISE * (row + 1);
      const z = -STAND_FRONT - row * ROW_DEPTH;
      box(g, [60, ROW_RISE, ROW_DEPTH], m.concrete, 0, top - ROW_RISE / 2, z, true);
      for (let i = 0; i < 78; i++) {
        const x = -28.875 + i * 0.75;
        if (i % 15 === 0) {
          box(g, [0.56, 0.03, ROW_DEPTH * 0.9], m.aisleStep, x, top + 0.015, z);
          continue;
        }
        const mosaic = isMosaicSeat(i, row);
        const seatColor = mosaic ? 0xf4efe4 : (i % 2 ? 0x22304a : 0x2b3b59);
        addSeatedSpectator(x, top, z + 0.05, 0, 0, 1, seatColor, i + row * 57 + 300, 0.30);
      }
    }
    box(g, [60, 1.15, 0.35], m.concreteDark, 0, 0.575, -STAND_FRONT + 0.55, true);
    box(g, [12, 0.68, 0.04], m.red, 0, 0.68, -STAND_FRONT + 0.74);
    box(g, [11.6, 0.16, 0.05], m.gold, 0, 0.68, -STAND_FRONT + 0.75);
    box(g, [60.4, 6.9, 0.4], m.concreteDark, 0, 3.45, -STAND_FRONT - 8 * ROW_DEPTH - 0.2, true);
    box(g, [62, 0.24, 9.6], m.roof, 0, 7.25, -STAND_FRONT - 3.5, true);
    box(g, [62.2, 0.42, 0.20], m.fasciaRed, 0, 7.12, -STAND_FRONT + 1.25, true);
    for (const x of [-27, -9, 9, 27]) {
      cyl(g, 0.12, 0.15, 7.1, m.steelDark, x, 3.55, -STAND_FRONT - 4.8, 8, true);
      box(g, [0.14, 0.26, 9.2], m.steel, x, 6.98, -STAND_FRONT - 3.5);
    }
    for (const x of [-22, 0, 22]) {
      box(g, [1.5, 0.06, 0.15], m.lampWarm, x, 7.05, -STAND_FRONT - 0.8);
      const light = new THREE.PointLight(0xffd9a0, 48, 18, 2);
      light.position.set(x, 6.75, -STAND_FRONT - 0.8);
      g.add(light);
    }

    // --------------------------------------------------- Open End Terraces
    for (const side of [-1, 1]) {
      for (let row = 0; row < 6; row++) {
        const top = ROW_RISE * (row + 1);
        const x = side * (38 + row * ROW_DEPTH);
        box(g, [ROW_DEPTH, ROW_RISE, 40], m.concrete, x, top - ROW_RISE / 2, 0, true);
        // Terrace crush barriers on rows 2 and 4
        if (row === 2 || row === 4) {
          for (const bz of [-13, -4.5, 4.5, 13]) {
            box(g, [0.06, 0.06, 3.2], m.steel, x - side * 0.28, top + 0.82, bz);
            for (const oz of [-1.4, 1.4]) cyl(g, 0.03, 0.03, 0.82, m.steel, x - side * 0.28, top + 0.41, bz + oz, 6);
          }
        }
        for (let i = 0; i < 52; i++) {
          const z = -19.125 + i * 0.75;
          if (i % 13 === 0) {
            box(g, [ROW_DEPTH * 0.9, 0.03, 0.56], m.aisleStep, x, top + 0.015, z);
            continue;
          }
          const seatColor = i % 2 ? 0x22304a : 0x2d3c59;
          const rotY = side > 0 ? -Math.PI / 2 : Math.PI / 2;
          addSeatedSpectator(x - side * 0.05, top, z, rotY, -side, 0, seatColor, i + row * 41 + side * 17 + 700, 0.34);
        }
      }
      box(g, [0.35, 1.05, 40], m.concreteDark, side * 37.35, 0.525, 0, true);
      box(g, [0.42, 3.3, 40.4], m.concreteDark, side * (38 + 6 * ROW_DEPTH + 0.2), 1.65, 0, true);
    }

    // Instanced seats & spectators across all four stands
    instanced(g, new THREE.BoxGeometry(0.44, 0.08, 0.40), m.seat, seatPans);
    instanced(g, new THREE.BoxGeometry(0.44, 0.34, 0.07), m.seat, seatBacks);
    instanced(g, new THREE.BoxGeometry(0.35, 0.50, 0.28), m.crowd, bodies, true);
    instanced(g, new THREE.SphereGeometry(0.13, 10, 8), m.skin, heads);
    instanced(g, new THREE.BoxGeometry(0.38, 0.08, 0.18), m.crowd, scarves);

    // --------------------------------------------------- Perimeter Ad Boards
    const boardMats = [m.boardRed, m.boardWhite, m.boardNavy];
    // North touchline: continuous LED/hoarding run
    for (let i = 0; i < 21; i++) {
      const x = -30 + i * 3.0;
      box(g, [2.92, 0.92, 0.08], boardMats[i % 3], x, 0.46, -23.6);
      box(g, [2.94, 0.94, 0.06], m.boardBack, x, 0.46, -23.66);
    }
    box(g, [63.2, 0.06, 0.14], m.steel, 0, 0.94, -23.63);

    // South touchline: split cleanly for the players' tunnel & both dugouts!
    for (let i = 0; i < 21; i++) {
      const x = -30 + i * 3.0;
      if (Math.abs(x) < 13.0) continue; // Keep technical areas & tunnel mouth clear
      box(g, [2.92, 0.92, 0.08], boardMats[(i + 1) % 3], x, 0.46, 23.6);
      box(g, [2.94, 0.94, 0.06], m.boardBack, x, 0.46, 23.66);
    }

    // Goal-end ad boards
    for (const side of [-1, 1]) {
      for (let i = 0; i < 13; i++) {
        const z = -18 + i * 3.0;
        if (Math.abs(z) < 4.2) continue; // Leave behind-goal photographer/ball gap
        box(g, [0.08, 0.92, 2.92], boardMats[(i + 2) % 3], side * 36.4, 0.46, z, false, [0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]);
        box(g, [0.06, 0.94, 2.94], m.boardBack, side * 36.46, 0.46, z);
      }
    }

    // -------------------------------------------- Twin Dugouts (Home & Away)
    for (const [dx, badgeMat] of [[8, m.red], [-8, m.navy]]) {
      const dz = 25.2;
      // Concrete plinth + curved/sloped canopy roof
      box(g, [5.8, 0.12, 2.1], m.concreteDark, dx, 0.02, dz);
      box(g, [5.6, 0.14, 2.05], m.roof, dx, 2.66, dz, true, [0.08, 0, 0]);
      box(g, [5.64, 0.18, 0.08], badgeMat, dx, 2.60, dz - 1.0);

      // Steel frame uprights
      for (const sx of [dx - 2.65, dx, dx + 2.65]) {
        cyl(g, 0.04, 0.04, 2.55, m.steelDark, sx, 1.32, dz + 0.88, 8);
      }
      for (const sx of [dx - 2.65, dx + 2.65]) {
        cyl(g, 0.04, 0.04, 2.65, m.steelDark, sx, 1.36, dz - 0.88, 8);
      }

      // Clear polycarbonate rear & side windshields (preserves 'Dugout — bench' camera shot!)
      box(g, [5.3, 2.25, 0.04], m.glass, dx, 1.25, dz + 0.88);
      for (const sx of [dx - 2.65, dx + 2.65]) {
        box(g, [0.04, 2.30, 1.72], m.glass, sx, 1.28, dz);
      }

      // 6 contoured racing-style dugout bucket seats
      box(g, [4.9, 0.08, 0.12], m.steelDark, dx, 0.42, dz + 0.25);
      for (let s = 0; s < 6; s++) {
        const sx = dx - 2.15 + s * 0.86;
        box(g, [0.48, 0.10, 0.46], badgeMat, sx, 0.50, dz + 0.20, true);
        box(g, [0.46, 0.62, 0.10], badgeMat, sx, 0.82, dz + 0.40, true, [-0.12, 0, 0]);
        box(g, [0.28, 0.16, 0.09], m.gold, sx, 1.16, dz + 0.44);
        cyl(g, 0.035, 0.045, 0.44, m.steelDark, sx, 0.24, dz + 0.24, 6);
      }

      // Sideline props: hydration cooler & tactical clipboard
      box(g, [0.52, 0.42, 0.36], m.cooler, dx + Math.sign(dx) * 2.15, 0.26, dz - 0.55, true);
      box(g, [0.54, 0.06, 0.38], m.line, dx + Math.sign(dx) * 2.15, 0.49, dz - 0.55);
    }

    // Fourth-official desk & substitution LED board beside tunnel
    box(g, [1.2, 0.76, 0.55], m.navy, 3.1, 0.38, 24.9, true);
    box(g, [0.62, 0.36, 0.05], m.boardBack, 3.1, 0.82, 24.85, false, [-0.3, 0, 0]);

    // --------------------------------------------------- Digital Scoreboard
    const sbX = -43.2, sbZ = 0;
    for (const sz of [-3.4, 3.4]) {
      cyl(g, 0.16, 0.20, 8.8, m.steelDark, sbX, 4.4, sz, 10, true);
    }
    box(g, [0.45, 4.1, 8.2], m.roof, sbX, 7.2, sbZ, true);
    box(g, [0.06, 3.7, 7.6], m.scoreboard, sbX + 0.25, 7.2, sbZ, false, [0, Math.PI / 2, 0]);
    box(g, [0.60, 0.18, 8.5], m.fasciaRed, sbX + 0.05, 9.32, sbZ);

    // --------------------------------------------------- Lattice Floodlights
    for (const x of [-42, 42]) {
      for (const z of [-33, 33]) {
        // Concrete foundation plinth
        box(g, [1.8, 1.2, 1.8], m.concreteDark, x, 0.6, z, true);
        // Main tapered steel pylon + auxiliary spine
        cyl(g, 0.20, 0.36, 24.5, m.steel, x, 12.6, z, 12, true);
        for (let ring = 1; ring <= 5; ring++) {
          cyl(g, 0.42 - ring * 0.03, 0.42 - ring * 0.03, 0.12, m.steelDark, x, ring * 4.2, z, 8);
        }

        // Aim headframe directly toward pitch centre
        const yaw = Math.atan2(-x, -z);
        const headGroup = new THREE.Group();
        headGroup.position.set(x, 24.8, z);
        headGroup.rotation.y = yaw;
        g.add(headGroup);

        // Catwalk platform + tilted 12-lamp matrix
        box(headGroup, [3.4, 0.10, 1.1], m.steelDark, 0, -0.85, 0.2, true);
        box(headGroup, [3.4, 0.65, 0.05], m.steel, 0, -0.50, -0.32);
        const rack = new THREE.Group();
        rack.rotation.x = 0.46; // Tilted downward onto pitch
        headGroup.add(rack);

        box(rack, [3.2, 2.0, 0.22], m.roof, 0, 0.2, 0, true);
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 4; c++) {
            box(rack, [0.62, 0.44, 0.08], m.lamp, -1.08 + c * 0.72, -0.48 + r * 0.66, 0.14);
          }
        }

        // Targeted floodlight SpotLight aimed at opposite-inner pitch quadrant
        const spot = new THREE.SpotLight(0xfff0d2, 2900, 125, Math.PI / 3.1, 0.52, 2);
        spot.position.set(x, 24.6, z);
        spot.target.position.set(x * 0.22, 0, z * 0.22);
        g.add(spot);
        g.add(spot.target);
      }
    }

    // --------------------------------------------------- Two-Storey Clubhouse
    const clubZ = -44.2;
    box(g, [26, 3.6, 9.4], m.clubBrick, 0, 1.8, clubZ, true);
    box(g, [26, 4.6, 9.2], m.club, 0, 5.9, clubZ, true);
    box(g, [27.2, 0.42, 10.4], m.roof, 0, 8.4, clubZ, true);
    box(g, [27.4, 0.24, 0.20], m.fasciaRed, 0, 8.32, clubZ + 5.15);

    // Upper viewing balcony facing pitch
    box(g, [18, 0.24, 2.2], m.concreteDark, 0, 3.7, clubZ + 5.6, true);
    box(g, [18, 1.0, 0.08], m.glass, 0, 4.32, clubZ + 6.62);
    box(g, [18.1, 0.07, 0.10], m.steel, 0, 4.84, clubZ + 6.62);

    // Illuminated signage & windows with mullions
    box(g, [9.2, 1.35, 0.16], m.clubSign, 0, 7.15, clubZ + 4.66);
    for (let i = 0; i < 5; i++) {
      const wx = -8.8 + i * 4.4;
      box(g, [2.5, 1.65, 0.12], m.clubDark, wx, 5.2, clubZ + 4.62);
      box(g, [2.25, 1.42, 0.08], m.window, wx, 5.2, clubZ + 4.66);
      box(g, [0.07, 1.44, 0.10], m.clubDark, wx, 5.2, clubZ + 4.68);
      if (i !== 2) {
        box(g, [2.2, 1.5, 0.10], m.clubDark, wx, 2.0, clubZ + 4.72);
        box(g, [1.95, 1.28, 0.08], m.window, wx, 2.0, clubZ + 4.76);
      }
    }
    // Double entrance doors + awning
    box(g, [2.6, 2.5, 0.18], m.clubDark, 0, 1.25, clubZ + 4.72);
    box(g, [3.6, 0.18, 1.5], m.fasciaRed, 0, 2.68, clubZ + 5.3, true);

    // Turnstile gatehouse at NW corner
    box(g, [7.2, 3.0, 3.8], m.clubBrick, -36, 1.5, -33, true);
    box(g, [7.8, 0.26, 4.4], m.roof, -36, 3.12, -33, true);
    for (const tx of [-38, -36, -34]) box(g, [0.9, 2.2, 0.2], m.steelDark, tx, 1.1, -31.1);

    // --------------------------------------------------- Players' Tunnel Mouth
    box(g, [5.1, 3.45, 0.65], m.red, 0, 1.725, STAND_FRONT - 0.62, true);
    box(g, [5.2, 0.28, 0.72], m.gold, 0, 3.32, STAND_FRONT - 0.62);
    box(g, [4.1, 2.95, 1.8], m.tunnel, 0, 1.475, STAND_FRONT - 0.15);
    box(g, [4.9, 0.22, 1.9], m.roof, 0, 3.55, STAND_FRONT - 0.15, true);
    // Green walkout turf mat leading from tunnel toward touchline
    box(g, [3.4, 0.02, 3.6], m.tunnelMat, 0, -0.045, STAND_FRONT - 2.3);
    for (const tx of [-1.85, 1.85]) {
      box(g, [0.06, 0.92, 2.2], m.steel, tx, 0.46, STAND_FRONT - 1.8);
    }
    const tunnelLight = new THREE.PointLight(0xffd9a0, 14, 11, 2);
    tunnelLight.position.set(0, 2.6, STAND_FRONT - 0.8);
    g.add(tunnelLight);

    // --------------------------------------------------- Exterior Bamboo Clusters
    const bambooStems = [], bambooLeaves = [];
    const clumpCoords = [
      [-48, -42], [-34, -46], [22, -46], [42, -42],
      [-50, -24], [50, -24], [-50, 24], [50, 24],
    ];
    clumpCoords.forEach(([cx, cz], ci) => {
      for (let b = 0; b < 9; b++) {
        const ang = (b / 9) * Math.PI * 2 + ci;
        const rad = 0.5 + hash(ci * 19 + b) * 1.4;
        const h = 6.5 + hash(ci * 31 + b * 7) * 4.2;
        const leanX = (hash(b * 13 + ci) - 0.5) * 0.12;
        const leanZ = (hash(b * 29 + ci) - 0.5) * 0.12;
        const bx = cx + Math.cos(ang) * rad;
        const bz = cz + Math.sin(ang) * rad;
        bambooStems.push({
          position: [bx, h / 2 - 0.3, bz],
          rotation: [leanX, 0, leanZ],
          scale: [1, h / 8, 1],
        });
        bambooLeaves.push({
          position: [bx + leanZ * -2, h - 0.6, bz + leanX * 2],
          scale: [1.1 + hash(b + ci) * 0.5, 0.85, 1.1 + hash(b * 3) * 0.5],
        });
      }
    });
    instanced(g, new THREE.CylinderGeometry(0.055, 0.08, 8, 6), m.bambooStem, bambooStems, true);
    instanced(g, new THREE.DodecahedronGeometry(1.05, 0), m.bambooLeaf, bambooLeaves, true);

    // --------------------------------------------------- Match Balls & Cones
    for (const [x, z] of [[4.2, 5.4], [-6.8, -4.2], [0, 0], [10.8, 22.8]]) {
      putBall(g, m, x, z);
    }

    // --------------------------------------------------- Scene Lighting
    const hemi = new THREE.HemisphereLight(0x8fb0d8, 0x243324, 0.72);
    g.add(hemi);

    const key = new THREE.DirectionalLight(0xffe5bf, 2.1);
    key.position.set(32, 42, 24);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -58;
    key.shadow.camera.right = 58;
    key.shadow.camera.top = 48;
    key.shadow.camera.bottom = -48;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 150;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.03;
    g.add(key);

    const fill = new THREE.DirectionalLight(0x7ea6dc, 0.95);
    fill.position.set(-32, 20, -26);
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

function putBall(parent, m, x, z) {
  const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 2), m.ball);
  ball.position.set(x, 0.11, z);
  ball.castShadow = true;
  parent.add(ball);
  for (let i = 0; i < 5; i++) {
    const patch = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.015, 5), m.ballDark);
    const a = (i / 5) * Math.PI * 2;
    patch.position.set(x + Math.cos(a) * 0.072, 0.178, z + Math.sin(a) * 0.072);
    patch.rotation.set(0.55 * Math.sin(a), -a, -0.55 * Math.cos(a));
    parent.add(patch);
  }
}
