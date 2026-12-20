import * as THREE from 'three';
import { mat, box, cyl, makeCanvasTexture } from './_kit.js';

function grassrootsGoalNet(parent, side, material) {
  const xFront = side * HALF_L;
  const topD = 0.75, botD = 1.75;
  const halfW = GOAL_W / 2;
  const pts = [];

  const bCols = 40, bRows = 13;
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

  for (let i = 0; i <= bCols; i++) {
    const z = -halfW + (i / bCols) * GOAL_W;
    pts.push(xFront, GOAL_H, z, xFront + side * topD, GOAL_H, z);
  }
  for (let j = 1; j < 4; j++) {
    const x = xFront + side * (j / 4) * topD;
    pts.push(x, GOAL_H, -halfW, x, GOAL_H, halfW);
  }

  for (const sz of [-halfW, halfW]) {
    for (let j = 0; j <= bRows; j++) {
      const t = j / bRows;
      const y = t * GOAL_H;
      const xEnd = xFront + side * (botD + (topD - botD) * t);
      pts.push(xFront, y, sz, xEnd, y, sz);
    }
    for (let i = 1; i <= 6; i++) {
      const u = i / 6;
      pts.push(xFront + side * u * botD, 0, sz, xFront + side * u * topD, GOAL_H, sz);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const net = new THREE.LineSegments(geo, material);
  net.userData.rest = Float32Array.from(pts);
  net.userData.side = side;
  parent.add(net);
  return net;
}

// Tall ball-stop mesh netting behind the goals so balls don't fly into the trees.
function ballStopFence(parent, x, width, height, material) {
  const pts = [];
  const cols = 28, rows = 10;
  for (let i = 0; i <= cols; i++) {
    const z = -width / 2 + (i / cols) * width;
    pts.push(x, 0, z, x, height, z);
  }
  for (let j = 1; j <= rows; j++) {
    const y = (j / rows) * height;
    pts.push(x, y, -width / 2, x, y, width / 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const mesh = new THREE.LineSegments(geo, material);
  parent.add(mesh);
  return mesh;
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

// Browser-safe CanvasTexture with SSR fallback.

// Buluh FC's authentic 5th-division community ground (1 unit = 1 metre).
// Stripped of big-budget luxuries: worn goalmouth turf, white tubular pitch
// railings, a modest central corrugated-tin main stand, a 3-step concrete
// standing "cowshed" opposite, grass banks & ball-stop nets behind the goals,
// wooden-bench dugouts, manual pegboard scoreboard, local shop tin signs,
// single-storey clubhouse, and a matchday canopy stall.

const PITCH_L = 68, PITCH_W = 44;
const HALF_L = PITCH_L / 2, HALF_W = PITCH_W / 2;
const GOAL_W = 7.32, GOAL_H = 2.44;
const STAND_FRONT = 27, ROW_RISE = 0.40, ROW_DEPTH = 0.88;

export class LocalSmallStadiumApp {
  constructor(scene = null, opts = {}) {
    this.group = new THREE.Group();
    this.group.name = 'LocalSmallStadium';
    this._opts = opts;
    this.ambience = { background: 0x101827, fog: [0x18243a, 70, 210] };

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
      { name: 'Stadium gate', position: [-45.6, 0.6], rotationY: Math.PI / 2 },
      { name: 'Stadium gate — outside', position: [-47.8, 1.3], rotationY: -Math.PI / 2 },
    ];

    this._m = this._createMaterials();
    this._netMat = new THREE.LineBasicMaterial({
      color: 0xe6e6e2, transparent: true, opacity: 0.22,
    });
    this._ballStopMat = new THREE.LineBasicMaterial({
      color: 0x8a949a, transparent: true, opacity: 0.16,
    });

    this._build();
    if (scene) this.mount(scene);
  }

  _createMaterials() {
    // Hand-hung painted tin pegboard scoreboard (no digital LEDs!)
    const scoreboardTex = makeCanvasTexture(512, 256, (ctx, w, h) => {
      ctx.fillStyle = '#233b2d';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d8d2c5';
      ctx.lineWidth = 6;
      ctx.strokeRect(10, 10, w - 20, h - 20);

      ctx.fillStyle = '#e8e2d5';
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PADANG BOLA SEPAK BULUH', w / 2, 48);

      ctx.font = 'bold 28px sans-serif';
      ctx.fillStyle = '#f2c96d';
      ctx.fillText('BULUH FC', 130, 102);
      ctx.fillStyle = '#e8e2d5';
      ctx.fillText('PELAWAT', w - 130, 102);

      // White painted hang-plates on hooks (dynamic via setOptions.score)
      const score = Array.isArray(this._opts.score) ? this._opts.score : [0, 0];
      for (const [px, num] of [[90, String(score[0] ?? 0)], [w - 170, String(score[1] ?? 0)]]) {
        ctx.fillStyle = '#f4f1ea';
        ctx.fillRect(px, 120, 80, 102);
        ctx.fillStyle = '#333';
        ctx.beginPath();
        ctx.arc(px + 22, 130, 4, 0, Math.PI * 2);
        ctx.arc(px + 58, 130, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#181c22';
        ctx.font = 'bold 74px sans-serif';
        ctx.fillText(num, px + 40, 198);
      }
      ctx.fillStyle = '#e8e2d5';
      ctx.font = 'bold 54px sans-serif';
      ctx.fillText('-', w / 2, 186);
    }, 0x233b2d);

    // Weathered local business tin sponsor boards
    const adKopiTex = makeCanvasTexture(512, 128, (ctx, w, h) => {
      ctx.fillStyle = '#8b2328';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#e6dec8';
      ctx.lineWidth = 5;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#f7efe0';
      ctx.font = 'bold 44px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('WARUNG KOPI BULUH', w / 2, 78);
    }, 0x8b2328);

    const adMotorTex = makeCanvasTexture(512, 128, (ctx, w, h) => {
      ctx.fillStyle = '#e6e0d2';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#1f3552';
      ctx.fillRect(0, 0, w, 18);
      ctx.font = 'bold 42px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BENGKEL MOTOR JAYA', w / 2, 82);
    }, 0xe6e0d2);

    const adPasarTex = makeCanvasTexture(512, 128, (ctx, w, h) => {
      ctx.fillStyle = '#243c5a';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ffd25a';
      ctx.font = 'bold 42px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PASAR MINI MAKMUR', w / 2, 80);
    }, 0x243c5a);

    const clubSignTex = makeCanvasTexture(512, 128, (ctx, w, h) => {
      ctx.fillStyle = '#821d24';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#e8dfc8';
      ctx.lineWidth = 6;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#f6efe0';
      ctx.font = 'bold 40px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('KELAB BOLA SEPAK BULUH', w / 2, 78);
    }, 0x821d24);

    // Corrugated zinc sheet texture for roofs & boundary fence
    const zincTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#626970';
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 16) {
        ctx.fillStyle = x % 32 === 0 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.14)';
        ctx.fillRect(x, 0, 8, h);
      }
      // Subtle rust / weather streak
      ctx.fillStyle = 'rgba(120, 72, 42, 0.14)';
      ctx.fillRect(40, 0, 28, h);
      ctx.fillRect(170, 0, 36, h);
    }, 0x626970);
    zincTex.wrapS = zincTex.wrapT = THREE.RepeatWrapping;
    zincTex.repeat.set(8, 2);

    return {
      grassA: mat(0x3a7839, 0.94),
      grassB: mat(0x306a31, 0.95),
      grassBank: mat(0x2a5629, 0.96),
      // Radial-alpha mud decal: an irregular worn patch with soft edges, not a
      // flat brown ellipse floating on the grass.
      mud: new THREE.MeshStandardMaterial({
        map: makeCanvasTexture(256, 256, (ctx, w, h) => {
          ctx.clearRect(0, 0, w, h);
          const cx = w / 2, cy = h / 2;
          const blob = (r, alpha, ox, oy, sx, sy) => {
            const gr = ctx.createRadialGradient(cx + ox, cy + oy, r * 0.15, cx + ox, cy + oy, r);
            gr.addColorStop(0, `rgba(74,58,40,${alpha})`);
            gr.addColorStop(0.55, `rgba(86,66,45,${alpha * 0.85})`);
            gr.addColorStop(1, 'rgba(80,62,42,0)');
            ctx.save(); ctx.translate(cx + ox, cy + oy); ctx.scale(sx, sy); ctx.translate(-(cx + ox), -(cy + oy));
            ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx + ox, cy + oy, r, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          };
          blob(116, 0.92, 0, 0, 1, 0.86);
          blob(70, 0.55, -44, 22, 1.2, 0.9);
          blob(60, 0.55, 48, -28, 1.0, 1.15);
          // Scuffed straw/dry-grass flecks around the rim
          ctx.globalAlpha = 0.35;
          for (let i = 0; i < 70; i++) {
            const a = (i / 70) * Math.PI * 2 * 3.1;
            const rr = 0.35 + ((i * 37) % 60) / 100;
            const x = cx + Math.cos(a) * 118 * rr, y = cy + Math.sin(a) * 102 * rr;
            ctx.fillStyle = i % 3 === 0 ? '#6f6a3a' : '#4c3a28';
            ctx.fillRect(x, y, 3, 2);
          }
          ctx.globalAlpha = 1;
        }, 0x4f3d2a),
        transparent: true, roughness: 0.98, metalness: 0, depthWrite: false,
        polygonOffset: true, polygonOffsetFactor: -2,
      }),
      cinder: mat(0x58534a, 0.97),
      ground: mat(0x363a32, 0.98),
      line: mat(0xecebe0, 0.85),
      concrete: mat(0x828480, 0.95),
      concreteOld: mat(0x666864, 0.96),
      cinderBlock: mat(0x767874, 0.95),
      zincRoof: new THREE.MeshStandardMaterial({ map: zincTex, roughness: 0.68, metalness: 0.35 }),
      zincFence: mat(0x525a61, 0.72, 0.3),
      steel: mat(0x8e959c, 0.55, 0.45),
      steelPaint: mat(0x2b3642, 0.65, 0.3),
      whiteRail: mat(0xeaeae4, 0.55, 0.15),
      woodBench: mat(0x6e4d32, 0.88),
      woodDark: mat(0x4a3423, 0.9),
      seat: mat(0xffffff, 0.80),
      crowd: mat(0xffffff, 0.90),
      skin: mat(0xffffff, 0.92),
      boardKopi: new THREE.MeshStandardMaterial({ map: adKopiTex, roughness: 0.72 }),
      boardMotor: new THREE.MeshStandardMaterial({ map: adMotorTex, roughness: 0.72 }),
      boardPasar: new THREE.MeshStandardMaterial({ map: adPasarTex, roughness: 0.72 }),
      boardBack: mat(0x3c3f42, 0.9),
      scoreboard: new THREE.MeshStandardMaterial({ map: scoreboardTex, roughness: 0.75 }),
      clubSign: new THREE.MeshStandardMaterial({ map: clubSignTex, roughness: 0.7 }),
      goal: mat(0xf2f2ec, 0.48, 0.1),
      clubWall: mat(0xd2cab8, 0.92),
      clubPlinth: mat(0x6e4a40, 0.94),
      window: new THREE.MeshBasicMaterial({ color: 0xffd99e }),
      lamp: new THREE.MeshBasicMaterial({ color: 0xfff0cc }),
      lampWarm: new THREE.MeshBasicMaterial({ color: 0xffd596 }),
      perspex: mat(0x9cb4c2, 0.35, 0.05, { transparent: true, opacity: 0.32, depthWrite: false }),
      flagRed: mat(0xc9222b, 0.85),
      canopyBlue: mat(0x1f5694, 0.85),
      redPaint: mat(0x921e27, 0.82),
      navyPaint: mat(0x233044, 0.82),
      tunnel: mat(0x181a1f, 0.96),
      rubberMat: mat(0x282b2e, 0.95),
      ball: mat(0xf2f2ea, 0.62),
      ballDark: mat(0x1e232e, 0.7),
      cooler: mat(0xd95b26, 0.65),
      bambooStem: mat(0x4d6b38, 0.82),
      bambooLeaf: mat(0x2b4a26, 0.9),
      chain: mat(0x77808a, 0.48, 0.55),
      noticePaper: mat(0xefe7d2, 0.92),
      sitaRed: mat(0xa3222a, 0.78),
      noticeInk: mat(0x2a2c31, 0.9),
    };
  }

  _build() {
    const m = this._m, g = this.group;
    const seats = [], bodies = [], heads = [];
    const crowdColors = [0xb8202a, 0x263348, 0xd8d4c8, 0x3b5e42, 0x5c432c, 0xc99636, 0x1e2430];
    const skinColors = [0xf1e5d4, 0xdfc0a0, 0xc79a72, 0x9c6b48, 0x7a4e33];

    // ------------------------------------------- 1. Ground, Cinder Track & Turf
    box(g, [440, 0.10, 440], m.ground, 0, -0.42, 0);
    // Compacted gravel/cinder perimeter apron (classic non-league touchline surround)
    box(g, [96, 0.30, 68], m.cinder, 0, -0.21, 0);

    // Simple 10-band rough grass mow stripes (no fancy checkerboard)
    const bands = 10;
    for (let i = 0; i < bands; i++) {
      box(
        g,
        [PITCH_L / bands + 0.01, 0.06, PITCH_W + 2.2],
        i % 2 ? m.grassB : m.grassA,
        -HALF_L + (i + 0.5) * (PITCH_L / bands),
        -0.03,
        0
      );
    }

    // Worn muddy patches in both goalmouths, penalty spots, and centre circle.
    // Soft-edged decal planes (never a hard flat disc).
    const addMudPatch = (radius, x, z, sx, sz) => {
      const m2 = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), m.mud);
      m2.rotation.x = -Math.PI / 2;
      m2.scale.set(sx, sz, 1);
      m2.position.set(x, 0.004, z);
      m2.renderOrder = 2;
      g.add(m2);
    };
    for (const side of [-1, 1]) {
      addMudPatch(2.4, side * (HALF_L - 2.0), 0.2, 0.62, 1.12);
      addMudPatch(0.55, side * (HALF_L - 11), 0, 1, 1);
    }
    addMudPatch(1.15, 0, 0.1, 1.25, 0.8);

    // --------------------------------------------------- 2. Pitch Markings
    const lineY = 0.006;
    const line = (size, x, z) => box(g, size, m.line, x, lineY, z);
    for (const z of [-HALF_W, HALF_W]) line([PITCH_L + 0.12, 0.012, 0.12], 0, z);
    for (const x of [-HALF_L, 0, HALF_L]) line([0.12, 0.012, PITCH_W], x, 0);

    const circle = new THREE.Mesh(new THREE.RingGeometry(9.09, 9.21, 64), m.line);
    circle.rotation.x = -Math.PI / 2;
    circle.position.set(0, lineY, 0);
    g.add(circle);
    cyl(g, 0.12, 0.12, 0.014, m.line, 0, lineY, 0, 14);

    const dHalfAngle = Math.acos(5.5 / 9.15);
    for (const side of [-1, 1]) {
      line([0.12, 0.012, 40.32], side * (HALF_L - 16.5), 0);
      for (const z of [-20.16, 20.16]) line([16.5, 0.012, 0.12], side * (HALF_L - 8.25), z);
      line([0.12, 0.012, 18.32], side * (HALF_L - 5.5), 0);
      for (const z of [-9.16, 9.16]) line([5.5, 0.012, 0.12], side * (HALF_L - 2.75), z);
      cyl(g, 0.11, 0.11, 0.014, m.line, side * (HALF_L - 11), lineY, 0, 12);

      const thetaStart = side < 0 ? -dHalfAngle : Math.PI - dHalfAngle;
      const arc = new THREE.Mesh(
        new THREE.RingGeometry(9.09, 9.21, 36, 1, thetaStart, dHalfAngle * 2),
        m.line
      );
      arc.rotation.x = -Math.PI / 2;
      arc.position.set(side * (HALF_L - 11), lineY, 0);
      g.add(arc);
    }

    const cornerAngles = [[-1, -1, -Math.PI / 2], [1, -1, Math.PI], [1, 1, Math.PI / 2], [-1, 1, 0]];
    for (const [sx, sz, start] of cornerAngles) {
      const arc = new THREE.Mesh(new THREE.RingGeometry(0.94, 1.06, 14, 1, start, Math.PI / 2), m.line);
      arc.rotation.x = -Math.PI / 2;
      arc.position.set(sx * HALF_L, lineY, sz * HALF_W);
      g.add(arc);
    }

    // Technical area markings in front of Home & Away dugouts
    for (const dx of [-8, 8]) {
      for (let s = 0; s < 4; s++) {
        for (const sideX of [dx - 3.2, dx + 3.2]) {
          box(g, [0.08, 0.01, 0.34], m.line, sideX, -0.05, HALF_W + 1.15 + s * 0.62);
        }
      }
    }

    // --------------------------------------------------- 3. Goals & Corner Flags
    for (const side of [-1, 1]) {
      const x = side * HALF_L;
      const topBack = x + side * 0.75;
      const botBack = x + side * 1.75;
      for (const z of [-GOAL_W / 2, GOAL_W / 2]) {
        cyl(g, 0.06, 0.06, GOAL_H, m.goal, x, GOAL_H / 2, z, 10, true);
        cyl(g, 0.028, 0.028, 0.75, m.steel, x + side * 0.375, GOAL_H - 0.04, z, 8, false, [0, 0, Math.PI / 2]);
        cyl(g, 0.032, 0.032, 1.75, m.steel, x + side * 0.875, 0.04, z, 8, false, [0, 0, Math.PI / 2]);
        const dx = botBack - topBack;
        cyl(g, 0.028, 0.028, Math.hypot(dx, GOAL_H), m.steel, (topBack + botBack) / 2, GOAL_H / 2, z, 8, false, [0, 0, -Math.atan2(dx, GOAL_H)]);
      }
      cyl(g, 0.06, 0.06, GOAL_W + 0.12, m.goal, x, GOAL_H, 0, 10, true, [Math.PI / 2, 0, 0]);
      cyl(g, 0.032, 0.032, GOAL_W, m.steel, botBack, 0.04, 0, 8, false, [Math.PI / 2, 0, 0]);
      (this._nets ??= []).push(grassrootsGoalNet(g, side, this._netMat));
    }

    for (const x of [-HALF_L, HALF_L]) {
      for (const z of [-HALF_W, HALF_W]) {
        cyl(g, 0.022, 0.024, 1.5, m.line, x, 0.75, z, 6);
        box(g, [0.02, 0.32, 0.44], m.flagRed, x, 1.34, z + Math.sign(z) * 0.22);
      }
    }

    // ------------------------- 4. White Pitch-Side Tubular Perimeter Railings
    const buildRailRun = (x1, z1, x2, z2, step = 2.4) => {
      const len = Math.hypot(x2 - x1, z2 - z1);
      const ang = Math.atan2(x2 - x1, z2 - z1);
      const midX = (x1 + x2) / 2, midZ = (z1 + z2) / 2;
      cyl(g, 0.028, 0.028, len, m.whiteRail, midX, 1.02, midZ, 8, false, [Math.PI / 2, 0, -ang]);
      const count = Math.max(2, Math.round(len / step));
      for (let i = 0; i <= count; i++) {
        const t = i / count;
        cyl(g, 0.026, 0.026, 1.04, m.whiteRail, x1 + (x2 - x1) * t, 0.52, z1 + (z2 - z1) * t, 6);
      }
    };
    // North touchline rail, South outer touchline rails, and behind-goal rails
    buildRailRun(-36, -24.2, 36, -24.2, 2.5);
    buildRailRun(-36, 24.2, -12.5, 24.2, 2.5);
    buildRailRun(12.5, 24.2, 36, 24.2, 2.5);
    buildRailRun(-36.2, -24.2, -36.2, 24.2, 2.5);
    buildRailRun(36.2, -24.2, 36.2, 24.2, 2.5);

    // Helper for standing fans (along rails/terraces) & seated fans (in small main stand)
    const addStandingFan = (x, groundY, z, rotY, seed) => {
      const c = crowdColors[Math.floor(hash(seed * 3.7 + 5) * crowdColors.length)];
      const s = skinColors[Math.floor(hash(seed * 7.1 + 11) * skinColors.length)];
      const hScale = 0.94 + hash(seed * 5.3) * 0.14;
      bodies.push({
        position: [x, groundY + 0.62 * hScale, z],
        rotation: [0, rotY + (hash(seed * 9.1) - 0.5) * 0.3, 0],
        scale: [1, 1.55 * hScale, 1],
        color: c,
      });
      heads.push({
        position: [x, groundY + 1.16 * hScale, z],
        color: s,
      });
    };

    // ------------------------- 5. Modest Corrugated-Tin South Main Stand
    // Only 44 m wide (covers centre of pitch, not full touchline!) and 7 humble rows.
    const standHalfW = 22;
    for (let row = 0; row < 7; row++) {
      const top = ROW_RISE * (row + 1);
      const z = STAND_FRONT + row * ROW_DEPTH;
      if (row < 4) {
        box(g, [19.6, ROW_RISE, ROW_DEPTH], m.concrete, -12.2, top - ROW_RISE / 2, z, true);
        box(g, [19.6, ROW_RISE, ROW_DEPTH], m.concrete, 12.2, top - ROW_RISE / 2, z, true);
      } else {
        box(g, [standHalfW * 2, ROW_RISE, ROW_DEPTH], m.concrete, 0, top - ROW_RISE / 2, z, true);
      }

      for (let i = 0; i < 54; i++) {
        const x = -20.6 + i * 0.78;
        if (row < 5 && Math.abs(x) < 2.5) continue; // Small tunnel gap
        if (i === 13 || i === 40) continue; // Narrow concrete step aisles

        // Faded red & sun-bleached plastic seats (not a full house — ~48% attendance!)
        const fadedSeat = hash(i * 19 + row) > 0.72 ? 0xb54848 : (i % 2 ? 0x9c242c : 0x872027);
        seats.push({ position: [x, top + 0.05, z + 0.06], color: fadedSeat });

        if (hash(i + row * 83) > 0.52) {
          const c = crowdColors[Math.floor(hash(i * 3 + row * 31) * crowdColors.length)];
          const s = skinColors[Math.floor(hash(i * 7 + row * 13) * skinColors.length)];
          bodies.push({ position: [x, top + 0.34, z + 0.02], rotation: [0, Math.PI, 0], color: c });
          heads.push({ position: [x, top + 0.70, z + 0.02], color: s });
        }
      }
    }

    // Cinderblock back & side walls + corrugated zinc roof on painted steel poles
    const southBackZ = STAND_FRONT + 7 * ROW_DEPTH + 0.2;
    box(g, [19.6, 0.95, 0.30], m.concreteOld, -12.2, 0.475, STAND_FRONT - 0.52, true);
    box(g, [19.6, 0.95, 0.30], m.concreteOld, 12.2, 0.475, STAND_FRONT - 0.52, true);
    box(g, [44.4, 7.3, 0.32], m.cinderBlock, 0, 3.65, southBackZ, true);
    for (const sx of [-22.1, 22.1]) {
      box(g, [0.25, 3.6, 6.8], m.cinderBlock, sx, 1.8, STAND_FRONT + 2.9, true);
      box(g, [0.08, 3.6, 6.6], m.zincFence, sx, 5.4, STAND_FRONT + 3.0);
    }

    // Simple pitched corrugated zinc roof (y = 7.55 keeps 'Main stand — high' [12, 6.6, 30] unobstructed!)
    box(g, [45.6, 0.14, 8.4], m.zincRoof, 0, 7.55, STAND_FRONT + 3.1, true, [-0.04, 0, 0]);
    box(g, [45.6, 0.28, 0.10], m.redPaint, 0, 7.42, STAND_FRONT - 1.05);
    // Front roof poles placed at [-21, -7, 7, 21] so sightlines stay clean, with PA horn speakers!
    for (const px of [-21, -7, 7, 21]) {
      cyl(g, 0.09, 0.11, 7.35, m.steelPaint, px, 3.68, STAND_FRONT - 0.35, 8, true);
      box(g, [0.12, 0.18, 7.8], m.steelPaint, px, 7.32, STAND_FRONT + 3.2);
      if (Math.abs(px) === 7) {
        // Classic white community PA megaphone horn
        cyl(g, 0.18, 0.05, 0.32, m.whiteRail, px, 6.65, STAND_FRONT - 0.52, 10, false, [1.25, 0, 0]);
      }
    }
    // Single homemade cloth banner tied to the main stand wall
    box(g, [6.4, 0.58, 0.03], m.redPaint, -11.5, 0.55, STAND_FRONT - 0.69);

    for (const x of [-13, 0, 13]) {
      box(g, [1.3, 0.05, 0.12], m.lampWarm, x, 7.32, STAND_FRONT + 1.2);
      const light = new THREE.PointLight(0xffd699, 45, 18, 2);
      light.position.set(x, 7.0, STAND_FRONT + 1.2);
      g.add(light);
    }

    // ---------------- 6. North "Cowshed" Standing Terrace (3 Concrete Steps)
    const cowW = 30;
    for (let step = 0; step < 3; step++) {
      const top = 0.28 * (step + 1);
      const z = -26.2 - step * 0.95;
      box(g, [cowW, 0.28, 0.95], m.concreteOld, 0, top - 0.14, z, true);

      // Standing fans scattered casually on the concrete steps
      for (let i = 0; i < 26; i++) {
        const fx = -13.5 + i * 1.08;
        if (hash(i * 17 + step * 43) > 0.64) {
          addStandingFan(fx, top, z + 0.1, 0, i + step * 59 + 200);
        }
      }
    }
    // Corrugated zinc cowshed back wall & low tin roof
    box(g, [cowW + 0.4, 3.6, 0.14], m.zincFence, 0, 1.8, -29.0, true);
    box(g, [cowW + 0.8, 0.12, 3.8], m.zincRoof, 0, 3.72, -27.3, true, [0.06, 0, 0]);
    for (const px of [-14.5, -4.8, 4.8, 14.5]) {
      cyl(g, 0.06, 0.07, 3.6, m.steelPaint, px, 1.8, -25.7, 8, true);
    }
    for (const lx of [-8, 8]) {
      box(g, [1.1, 0.05, 0.10], m.lampWarm, lx, 3.58, -26.6);
      const pt = new THREE.PointLight(0xffd699, 24, 12, 2);
      pt.position.set(lx, 3.4, -26.6);
      g.add(pt);
    }

    // One lone faded plastic seat bolted down at the terrace rail — the old
    // fan's place. Set dressing only: no actor ever sits on it, so the seat
    // reads as empty in every shot (Ep18's payoff shot).
    {
      const sx = 2.0, sz = -24.7;
      box(g, [0.44, 0.06, 0.40], m.redPaint, sx, 0.44, sz, true);
      box(g, [0.44, 0.40, 0.05], m.redPaint, sx, 0.66, sz + 0.18, true, [0.12, 0, 0]);
      for (const [ox, oz] of [[-0.18, -0.16], [0.18, -0.16], [-0.18, 0.16], [0.18, 0.16]]) {
        cyl(g, 0.017, 0.017, 0.42, m.steelPaint, sx + ox, 0.21, sz + oz, 6);
      }
      box(g, [0.50, 0.03, 0.46], m.steelPaint, sx, 0.02, sz);
    }

    // Casual fans leaning along the pitch-side white rails (North & South wings)
    for (let i = 0; i < 34; i++) {
      const fx = -31 + i * 1.85;
      if (Math.abs(fx) > 15 && hash(i * 23) > 0.66) {
        addStandingFan(fx, -0.05, -24.65, 0, i + 500);
      }
      if (Math.abs(fx) > 23.5 && hash(i * 31) > 0.68) {
        addStandingFan(fx, -0.05, 24.65, Math.PI, i + 650);
      }
    }

    // --------- 7. Behind-Goal Grass Banks, Ball-Stop Nets & Zinc Boundary Fence
    for (const side of [-1, 1]) {
      // Low sloped grass berm behind the goal rail instead of concrete stadium stands
      box(g, [4.2, 0.85, 36], m.grassBank, side * 39.4, 0.22, 0, true, [0, 0, side * 0.16]);
      for (let i = 0; i < 14; i++) {
        const fz = -14 + i * 2.15;
        if (hash(i * 19 + side * 7) > 0.72) {
          addStandingFan(side * 36.75, -0.04, fz, side > 0 ? -Math.PI / 2 : Math.PI / 2, i + side * 40 + 800);
        }
      }

      // Tall 7 m ball-stop mesh net at x = +-42.8 (safely behind 'Goal end — low' at x = 41!)
      const netX = side * 42.8;
      for (const pz of [-13, -4.3, 4.3, 13]) {
        cyl(g, 0.055, 0.07, 7.2, m.steelPaint, netX, 3.6, pz, 8, true);
      }
      ballStopFence(g, netX, 26, 7.0, this._ballStopMat);

      // Outer corrugated metal compound boundary fence
      box(g, [0.12, 2.3, 66], m.zincFence, side * 46.5, 1.15, 0, true);
    }

    // Instanced plastic seats + spectators
    instanced(g, new THREE.BoxGeometry(0.42, 0.08, 0.40), m.seat, seats);
    const crowdBodies = instanced(g, new THREE.BoxGeometry(0.35, 0.50, 0.27), m.crowd, bodies, true);
    const crowdHeads = instanced(g, new THREE.SphereGeometry(0.13, 8, 6), m.skin, heads);
    this._crowd = [
      { mesh: crowdBodies, base: crowdBodies ? Float32Array.from(crowdBodies.instanceMatrix.array) : null },
      { mesh: crowdHeads, base: crowdHeads ? Float32Array.from(crowdHeads.instanceMatrix.array) : null },
    ].filter((c) => c.mesh && c.base);

    // -------------------- 8. Spaced-Out Local Tin Sponsor Boards (Not Full LED)
    const adMats = [m.boardKopi, m.boardMotor, m.boardPasar];
    for (let i = 0; i < 11; i++) {
      const x = -27.5 + i * 5.5; // Gaps between tin boards!
      box(g, [3.2, 0.85, 0.05], adMats[i % 3], x, 0.45, -23.5);
      box(g, [3.22, 0.86, 0.04], m.boardBack, x, 0.45, -23.54);
      for (const ox of [-1.3, 1.3]) cyl(g, 0.025, 0.025, 0.92, m.steelPaint, x + ox, 0.46, -23.58, 6);
    }
    // Just a few boards behind the goals either side of the net
    for (const side of [-1, 1]) {
      for (const [z, mi] of [[-9.5, 0], [9.5, 2]]) {
        box(g, [0.05, 0.85, 3.2], adMats[mi], side * 35.6, 0.45, z, false, [0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]);
        box(g, [0.04, 0.86, 3.22], m.boardBack, side * 35.64, 0.45, z);
      }
    }

    // -------------------- 9. Humble DIY Dugouts (Brick/Tin + Wooden Plank Bench)
    for (const [dx, paintMat] of [[8, m.redPaint], [-8, m.navyPaint]]) {
      const dz = 25.2;
      // Concrete slab + cinderblock half-back + corrugated zinc lean-to roof
      box(g, [4.9, 0.10, 1.85], m.concreteOld, dx, 0.01, dz);
      box(g, [4.7, 1.15, 0.14], m.cinderBlock, dx, 0.58, dz + 0.82, true);
      box(g, [4.7, 1.15, 0.04], m.perspex, dx, 1.72, dz + 0.82);
      // Clear/low side screens so 'Dugout — bench' [13.2, 1.7, 24.4] sees straight in!
      for (const sx of [dx - 2.32, dx + 2.32]) {
        box(g, [0.12, 0.95, 1.65], m.cinderBlock, sx, 0.48, dz, true);
        box(g, [0.03, 1.35, 1.60], m.perspex, sx, 1.62, dz);
        cyl(g, 0.035, 0.035, 2.35, m.steelPaint, sx, 1.18, dz - 0.78, 6);
      }
      box(g, [5.0, 0.10, 2.05], m.zincRoof, dx, 2.38, dz, true, [0.09, 0, 0]);
      box(g, [5.02, 0.12, 0.06], paintMat, dx, 2.30, dz - 0.98);

      // Simple painted wooden plank bench (no racing seats!)
      box(g, [4.2, 0.07, 0.42], m.woodBench, dx, 0.48, dz + 0.22, true);
      box(g, [4.2, 0.28, 0.05], m.woodBench, dx, 0.78, dz + 0.72);
      for (const lx of [dx - 1.7, dx - 0.55, dx + 0.55, dx + 1.7]) {
        box(g, [0.08, 0.44, 0.36], m.steelPaint, lx, 0.24, dz + 0.22);
      }

      // Orange Igloo-style cooler box & plastic bottle crate
      box(g, [0.48, 0.38, 0.34], m.cooler, dx + Math.sign(dx) * 1.85, 0.22, dz - 0.48, true);
      box(g, [0.50, 0.05, 0.36], m.whiteRail, dx + Math.sign(dx) * 1.85, 0.43, dz - 0.48);
    }
    // Simple folding plastic table for the 4th official
    box(g, [1.05, 0.05, 0.52], m.whiteRail, 2.8, 0.72, 24.9, true);
    for (const [tx, tz] of [[2.35, 24.7], [3.25, 24.7], [2.35, 25.1], [3.25, 25.1]]) {
      cyl(g, 0.018, 0.018, 0.72, m.steel, tx, 0.36, tz, 6);
    }

    // -------------------- 10. Manual Pegboard Scoreboard (NW Corner)
    const sbX = -39.5, sbZ = -18.5;
    for (const oz of [-1.6, 1.6]) {
      cyl(g, 0.07, 0.08, 4.4, m.steelPaint, sbX, 2.2, sbZ + oz, 8, true);
    }
    box(g, [0.12, 2.1, 3.8], m.woodDark, sbX, 3.35, sbZ, true, [0, 0.35, 0]);
    box(g, [0.14, 1.96, 3.64], m.scoreboard, sbX + 0.02, 3.35, sbZ, false, [0, Math.PI / 2 + 0.35, 0]);

    // -------------------- 11. Simple Tubular Pole Floodlights (4-Lamp Racks)
    for (const x of [-40, 40]) {
      for (const z of [-29, 29]) {
        box(g, [0.9, 0.5, 0.9], m.concreteOld, x, 0.25, z, true);
        cyl(g, 0.13, 0.22, 19.5, m.steel, x, 9.75, z, 10, true);

        const yaw = Math.atan2(-x, -z);
        const head = new THREE.Group();
        head.position.set(x, 19.6, z);
        head.rotation.y = yaw;
        g.add(head);

        // Simple T-bar crossbar with 4 industrial halogen boxes
        box(head, [2.2, 0.10, 0.10], m.steelPaint, 0, 0, 0, true);
        for (let i = 0; i < 4; i++) {
          const lx = -0.82 + i * 0.55;
          box(head, [0.42, 0.32, 0.22], m.steelPaint, lx, 0.22, 0.04, true, [0.42, 0, 0]);
          box(head, [0.36, 0.26, 0.04], m.lamp, lx, 0.19, 0.15, false, [0.42, 0, 0]);
        }

        const spot = new THREE.SpotLight(0xffe8be, 2200, 115, Math.PI / 2.9, 0.58, 2);
        spot.position.set(x, 19.4, z);
        spot.target.position.set(x * 0.18, 0, z * 0.18);
        g.add(spot);
        g.add(spot.target);
      }
    }

    // Floodlight bloom halos + faint haze cones (atmospheric depth at night).
    {
      const glowTex = makeCanvasTexture(128, 128, (ctx, w, h) => {
        const gr = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
        gr.addColorStop(0, 'rgba(255,244,220,1)');
        gr.addColorStop(0.18, 'rgba(255,228,176,0.75)');
        gr.addColorStop(0.45, 'rgba(255,206,140,0.22)');
        gr.addColorStop(1, 'rgba(255,200,130,0)');
        ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
      }, 0xffe6bf);
      const beamMat = new THREE.MeshBasicMaterial({
        color: 0xffe6c0, transparent: true, opacity: 0.035, blending: THREE.AdditiveBlending,
        depthWrite: false, side: THREE.DoubleSide, fog: false,
      });
      for (const x of [-40, 40]) {
        for (const z of [-29, 29]) {
          const halo = new THREE.Sprite(new THREE.SpriteMaterial({
            map: glowTex, color: 0xfff0d6, transparent: true, opacity: 0.9,
            blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
          }));
          halo.position.set(x, 19.8, z);
          halo.scale.set(10, 10, 1);
          g.add(halo);

          const tx = x * 0.18, tz = z * 0.18;
          const from = new THREE.Vector3(x, 19.2, z);
          const to = new THREE.Vector3(tx, 0, tz);
          const len = from.distanceTo(to);
          const cone = new THREE.Mesh(new THREE.ConeGeometry(6.5, len, 20, 1, true), beamMat);
          cone.position.copy(from).lerp(to, 0.5);
          cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), from.clone().sub(to).normalize());
          cone.renderOrder = 1;
          g.add(cone);
        }
      }
    }

    // --------- 12. Single-Storey Community Clubhouse, Burger Tent & Ticket Hut
    const clubZ = -36.8;
    box(g, [20, 1.1, 7.6], m.clubPlinth, 0, 0.55, clubZ, true);
    box(g, [20, 2.7, 7.5], m.clubWall, 0, 2.45, clubZ, true);
    // Pitched corrugated zinc roof + front lean-to veranda
    box(g, [21.2, 0.18, 8.8], m.zincRoof, 0, 4.05, clubZ, true);
    box(g, [20.8, 0.12, 2.4], m.zincRoof, 0, 2.95, clubZ + 4.7, true, [0.12, 0, 0]);
    for (const vx of [-9.2, -3.2, 3.2, 9.2]) {
      cyl(g, 0.05, 0.05, 2.85, m.steelPaint, vx, 1.42, clubZ + 5.7, 8);
    }
    box(g, [6.8, 0.95, 0.10], m.clubSign, 0, 3.55, clubZ + 3.82);
    box(g, [1.8, 2.2, 0.12], m.woodDark, 0, 1.1, clubZ + 3.80);
    for (const wx of [-6.8, -3.4, 3.4, 6.8]) {
      box(g, [1.8, 1.15, 0.08], m.window, wx, 2.0, clubZ + 3.78);
      box(g, [1.95, 1.28, 0.06], m.woodDark, wx, 2.0, clubZ + 3.75);
    }

    // Blue matchday food/drink canopy tent ("khemah pasar malam") beside clubhouse
    const kx = 15.5, kz = -33.2;
    for (const [ox, oz] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) {
      cyl(g, 0.025, 0.025, 2.2, m.steel, kx + ox, 1.1, kz + oz, 6);
    }
    const canopyRoof = new THREE.Mesh(new THREE.ConeGeometry(2.25, 0.85, 4), m.canopyBlue);
    canopyRoof.position.set(kx, 2.62, kz);
    canopyRoof.rotation.y = Math.PI / 4;
    canopyRoof.castShadow = true;
    g.add(canopyRoof);
    box(g, [2.2, 0.78, 0.85], m.redPaint, kx, 0.39, kz + 0.8, true);

    // Tiny corrugated zinc ticket shed ("Pondok Tiket") at NW gate
    box(g, [2.4, 2.3, 2.2], m.zincFence, -28, 1.15, -32.5, true);
    box(g, [2.8, 0.12, 2.6], m.zincRoof, -28, 2.38, -32.5, true, [0.08, 0, 0]);
    box(g, [0.9, 0.75, 0.08], m.window, -28, 1.45, -31.38);

    // -------------------- 13. Modest Players' Tunnel Mouth
    box(g, [3.8, 2.65, 0.45], m.cinderBlock, 0, 1.325, STAND_FRONT - 0.55, true);
    box(g, [3.85, 0.24, 0.50], m.redPaint, 0, 2.55, STAND_FRONT - 0.55);
    box(g, [2.9, 2.35, 1.6], m.tunnel, 0, 1.175, STAND_FRONT - 0.10);
    box(g, [3.9, 0.12, 1.5], m.zincRoof, 0, 2.72, STAND_FRONT - 0.25, true);
    // Simple black rubber mat over the gravel track
    box(g, [2.4, 0.02, 2.8], m.rubberMat, 0, -0.05, STAND_FRONT - 1.9);
    const tunnelBulb = new THREE.PointLight(0xffd28e, 6, 8, 2);
    tunnelBulb.position.set(0, 2.2, STAND_FRONT - 0.7);
    g.add(tunnelBulb);

    // -------------------- 14. Exterior Bamboo ("Buluh") Perimeter Clumps
    const bambooStems = [], bambooLeaves = [];
    const clumpCoords = [
      [-48, -38], [-35, -42], [24, -42], [45, -38],
      [-50, -18], [50, -18], [-50, 18], [50, 18], [-32, 35], [32, 35],
    ];
    clumpCoords.forEach(([cx, cz], ci) => {
      for (let b = 0; b < 9; b++) {
        const ang = (b / 9) * Math.PI * 2 + ci;
        const rad = 0.5 + hash(ci * 19 + b) * 1.5;
        const h = 6.2 + hash(ci * 31 + b * 7) * 4.0;
        const leanX = (hash(b * 13 + ci) - 0.5) * 0.14;
        const leanZ = (hash(b * 29 + ci) - 0.5) * 0.14;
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

    // Match balls on pitch & touchline (hidden when a scene plays its own ball)
    if (!this._opts.hideStaticBalls) {
      for (const [x, z] of [[4.2, 5.4], [-6.8, -4.2], [10.4, 23.2]]) {
        putBall(g, m, x, z);
      }
    }

    // -------------------- 14b. Seizure Gate (club entrance, west boundary)
    // A freestanding double gate at the open end of the perimeter fence: the one
    // exterior beat the stadium could not previously play. Chain, padlock and a
    // paper notice are props on the existing set — not a new set.
    const GATE_X = -46.5, GATE_Z = 35.2;
    const gateOpen = Boolean(this._opts.gateOpen);
    for (const px of [-48.9, -44.1]) {
      box(g, [0.22, 3.05, 0.22], m.steelPaint, px, 1.52, GATE_Z, true);
    }
    box(g, [5.0, 0.10, 0.10], m.steelPaint, GATE_X, 2.96, GATE_Z, true);
    // Two leaves on post pivots so `setOptions.gateOpen` can swing them inward
    // for the episode that finally gets the seizure lifted.
    for (const [pivot, dir] of [[-48.9, 1], [-44.1, -1]]) {
      const leaf = new THREE.Group();
      leaf.position.set(pivot, 0, GATE_Z);
      g.add(leaf);
      for (let i = 0; i < 9; i++) {
        box(leaf, [0.045, 2.50, 0.045], m.steelPaint, dir * (0.15 + i * 0.30), 1.45, 0.02);
      }
      box(leaf, [2.40, 0.08, 0.08], m.steelPaint, dir * 1.20, 1.45, 0.02);
      box(leaf, [2.40, 0.08, 0.08], m.steelPaint, dir * 1.20, 2.70, 0.02);
      if (gateOpen) leaf.rotation.y = dir * 1.15;
    }
    if (gateOpen) {
      // The chain that held the gate now lies slack on the concrete outside it.
      for (let i = 0; i < 14; i++) {
        const t = i / 13;
        const link = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.016, 5, 9), m.chain);
        link.position.set(-47.45 + t * 1.55, 0.03, GATE_Z + 0.62 + Math.sin(Math.PI * t) * 0.32);
        link.rotation.x = Math.PI / 2;
        link.rotation.z = i % 2 ? Math.PI / 2 : 0;
        link.castShadow = true;
        g.add(link);
      }
      box(g, [0.15, 0.09, 0.17], m.chain, -45.9, 0.045, GATE_Z + 0.72, true);
    }
    if (!gateOpen) {
      // Chain sagging across the shut leaves, with the padlock at the low point.
      for (let i = 0; i < 13; i++) {
        const t = i / 12;
        const link = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.016, 5, 9), m.chain);
        link.position.set(-47.12 + t * 1.24, 1.26 - Math.sin(Math.PI * t) * 0.17, GATE_Z + 0.07);
        link.rotation.y = Math.PI / 2;
        link.rotation.z = i % 2 ? Math.PI / 2 : 0;
        link.castShadow = true;
        g.add(link);
      }
      box(g, [0.15, 0.17, 0.07], m.chain, GATE_X, 1.00, GATE_Z + 0.08, true);
      const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.014, 5, 10, Math.PI), m.chain);
      shackle.position.set(GATE_X, 1.10, GATE_Z + 0.08);
      g.add(shackle);
      // Seizure notice taped to the right leaf: paper, red band, printed lines.
      box(g, [0.72, 0.92, 0.02], m.noticePaper, -45.75, 1.70, GATE_Z + 0.06);
      box(g, [0.74, 0.16, 0.024], m.sitaRed, -45.75, 2.04, GATE_Z + 0.062);
      for (let i = 0; i < 5; i++) {
        box(g, [0.50 - (i % 2) * 0.10, 0.028, 0.026], m.noticeInk,
          -45.75, 1.78 - i * 0.11, GATE_Z + 0.065);
      }
    }

    // Division 4 banner above the tunnel: only when the episode opts in, so the
    // Division 5 run keeps its old signage.
    if (this._opts.divisionSign) {
      const signTex = makeCanvasTexture(512, 128, (ctx, w, h) => {
        ctx.fillStyle = '#8f1d24';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#f0e8d6';
        ctx.lineWidth = 6;
        ctx.strokeRect(6, 6, w - 12, h - 12);
        ctx.fillStyle = '#f6f0e0';
        ctx.textAlign = 'center';
        ctx.font = 'bold 62px sans-serif';
        ctx.fillText('DIVISYEN 4', w / 2, 84);
      }, 0x8f1d24);
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(3.6, 0.72),
        new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.62, side: THREE.DoubleSide }),
      );
      sign.position.set(0, 3.18, STAND_FRONT - 0.52);
      sign.rotation.y = Math.PI;
      g.add(sign);
    }

    // -------------------- 15. Evening Floodlit Ambience
    // Dusk sky dome: deep navy zenith, warm sodium haze on the horizon, stars.
    {
      const skyTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
        const gr = ctx.createLinearGradient(0, 0, 0, h);
        gr.addColorStop(0, '#050a16');
        gr.addColorStop(0.34, '#0c1830');
        gr.addColorStop(0.50, '#1b2c48');
        gr.addColorStop(0.60, '#3a3c50');
        gr.addColorStop(0.68, '#5a4636');
        gr.addColorStop(0.76, '#1b1c22');
        gr.addColorStop(1, '#0a0d12');
        ctx.fillStyle = gr;
        ctx.fillRect(0, 0, w, h);
        // Deterministic stars in the upper sky band
        for (let i = 0; i < 220; i++) {
          const sx = ((i * 197.3) % 1) * w;
          const sy = (((i * 91.7) % 1) ** 1.6) * h * 0.46;
          const r = 0.5 + ((i * 13) % 10) / 10;
          ctx.fillStyle = `rgba(220,232,255,${0.25 + ((i * 7) % 10) / 16})`;
          ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
        }
        // Soft floodlight wash behind the stands
        const glow = ctx.createRadialGradient(w * 0.5, h * 0.6, 10, w * 0.5, h * 0.6, w * 0.42);
        glow.addColorStop(0, 'rgba(255,205,140,0.20)');
        glow.addColorStop(1, 'rgba(255,205,140,0)');
        ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
      }, 0x0b1424);
      const sky = new THREE.Mesh(
        new THREE.SphereGeometry(228, 32, 18),
        new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, depthWrite: false }),
      );
      sky.renderOrder = -10;
      g.add(sky);
    }

    g.add(new THREE.HemisphereLight(0x8ba7cc, 0x263022, 0.70));

    const key = new THREE.DirectionalLight(0xffe0b5, 1.95);
    key.position.set(30, 38, 22);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -56;
    key.shadow.camera.right = 56;
    key.shadow.camera.top = 46;
    key.shadow.camera.bottom = -46;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 145;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.03;
    g.add(key);

    const fill = new THREE.DirectionalLight(0x7c9ec9, 0.85);
    fill.position.set(-30, 18, -24);
    g.add(fill);
  }

  /** Pure net ripple: f(impactPos, dtSinceContact). dt < 0 resets to rest. */
  setNetImpact(impactPos, dtSinceContact, dir) {
    if (!this._nets?.length || !impactPos) return;
    const dt = Number(dtSinceContact);
    for (const net of this._nets) {
      const attr = net.geometry.getAttribute('position');
      const rest = net.userData.rest;
      if (!attr || !rest) continue;
      if (!(dt >= 0) || dt > 2.5) {
        attr.array.set(rest); attr.needsUpdate = true; continue;
      }
      let dx = dir?.[0] ?? net.userData.side, dy = dir?.[1] ?? 0, dz = dir?.[2] ?? 0;
      const dl = Math.hypot(dx, dy, dz) || 1; dx /= dl; dy /= dl; dz /= dl;
      const amp = Math.exp(-dt * 4.5) * Math.sin(dt * 28) * 0.35;
      const [ix, iy, iz] = impactPos;
      for (let v = 0; v < attr.array.length; v += 3) {
        const rx = rest[v], ry = rest[v + 1], rz = rest[v + 2];
        const d2 = (rx - ix) ** 2 + (ry - iy) ** 2 + (rz - iz) ** 2;
        const fall = Math.exp(-d2 / (2 * 0.9 * 0.9)) * amp;
        attr.array[v] = rx + dx * fall; attr.array[v + 1] = ry + dy * fall; attr.array[v + 2] = rz + dz * fall;
      }
      attr.needsUpdate = true;
    }
  }

  /** Pure crowd pop: deterministic staggered jumps after a goal. */
  setCrowdExcitement(dtSinceGoal, team) {
    if (!this._crowd?.length) return;
    const dt = Number(dtSinceGoal);
    const active = dt >= 0 && dt <= 3;
    const amp = active ? (team === 'away' ? 0.25 : 1) * Math.exp(-dt * 2.2) : 0;
    const m = new THREE.Matrix4();
    for (const { mesh, base } of this._crowd) {
      const n = Math.floor(base.length / 16);
      for (let i = 0; i < n; i++) {
        m.fromArray(base.subarray(i * 16, i * 16 + 16));
        if (active) {
          const jump = Math.abs(Math.sin(dt * 10 + hash(i * 3.1) * 1.7)) * 0.22 * amp * (0.4 + hash(i * 7.7) * 0.6);
          m.elements[13] += jump;
        }
        mesh.setMatrixAt(i, m);
      }
      mesh.instanceMatrix.needsUpdate = true;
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
