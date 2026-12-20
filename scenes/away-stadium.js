import * as THREE from 'three';
import { mat, box, cyl, panel, makeCanvasTexture } from './_kit.js';

// Kota Baja FC — Stadium Kota Baja (Division 4 away ground).
// 68 x 44 m mown pitch with accurate FIFA penalty boxes, D-arcs & corner flags,
// shared +x/-x goal geometry, covered Main Stand (+z) with cantilevered roof
// trusses & press box, open North Stand (-z) with "KBFC" seat blocks, Home &
// Away technical dugouts, LED perimeter hoardings, angled corner floodlight
// towers, and roof-mounted digital scoreboard.

const PITCH_L = 68, PITCH_W = 44;
const HALF_L = PITCH_L / 2, HALF_W = PITCH_W / 2;
const GOAL_W = 7.32, GOAL_H = 2.44;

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

function goalNet(parent, xFront, side, material) {
  const topD = 0.75, botD = 1.75, halfW = GOAL_W / 2;
  const pts = [];
  const bCols = 24, bRows = 10;
  for (let i = 0; i <= bCols; i++) {
    const z = -halfW + (i / bCols) * GOAL_W;
    pts.push(xFront + side * botD, 0, z, xFront + side * topD, GOAL_H, z);
    pts.push(xFront, GOAL_H, z, xFront + side * topD, GOAL_H, z);
  }
  for (let j = 0; j <= bRows; j++) {
    const t = j / bRows, y = t * GOAL_H;
    const x = xFront + side * (botD + (topD - botD) * t);
    pts.push(x, y, -halfW, x, y, halfW);
  }
  for (let j = 1; j < 4; j++) {
    const x = xFront + side * (j / 4) * topD;
    pts.push(x, GOAL_H, -halfW, x, GOAL_H, halfW);
  }
  for (const sz of [-halfW, halfW]) {
    for (let j = 0; j <= bRows; j++) {
      const t = j / bRows, y = t * GOAL_H;
      const xEnd = xFront + side * (botD + (topD - botD) * t);
      pts.push(xFront, y, sz, xEnd, y, sz);
    }
    for (let k = 1; k <= 6; k++) {
      const u = k / 6;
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

const hash = (i) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

export class AwayStadiumApp {
  constructor(scene = null, opts = {}) {
    this.group = new THREE.Group();
    this.group.name = 'AwayStadium';
    this._opts = opts;
    this.ambience = { background: 0x09101a, fog: [0x0d1726, 90, 255] };

    this.shots = [
      { name: 'Away wide', position: [-11, 4.2, 8.5], target: [8, 1.3, 20.5], fov: 50 },
      { name: 'Touchline — away bench', position: [4.2, 1.75, 18.6], target: [9.4, 1.3, 22.6], fov: 46 },
      { name: 'Goal end — low', position: [41, 3.2, 0], target: [32, 1.2, 0], fov: 42 },
      { name: 'Far stand — high', position: [12, 8.5, -30], target: [4, 1, 12], fov: 48 },
      { name: 'Pitch level', position: [15, 1.05, 6], target: [7, 1.15, 10], fov: 42 },
      { name: 'Tunnel side', position: [-9, 2.2, 19], target: [-1.5, 1.3, 25], fov: 46 },
      { name: 'Press box — high', position: [-18, 14, 30], target: [0, 0, 6], fov: 48 },
    ];

    this.marks = [
      { name: 'Centre circle', position: [0, 0], rotationY: 0 },
      { name: 'Away touchline', position: [9.5, 21.5], rotationY: 0 },
      { name: 'Away bench', position: [5.5, 22.5], rotationY: 0.35 },
      { name: 'Goal end', position: [29, 1.5], rotationY: -Math.PI / 2 },
      { name: 'Tunnel', position: [-3, 23], rotationY: 0 },
      { name: 'Left wing', position: [-14, 12], rotationY: 0.8 },
    ];

    this._m = this._createMaterials();
    this._build();
    if (scene) this.mount(scene);
  }

  _createMaterials() {
    const pitchTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
      for (let i = 0; i < 12; i++) {
        ctx.fillStyle = i % 2 ? '#35873c' : '#40a047';
        ctx.fillRect((i / 12) * w, 0, w / 12, h);
      }
      ctx.fillStyle = 'rgba(255,255,255,0.025)';
      for (let j = 0; j < 8; j += 2) ctx.fillRect(0, (j / 8) * h, w, h / 8);
    }, 0x2c7532);
    pitchTex.wrapS = pitchTex.wrapT = THREE.RepeatWrapping;
    pitchTex.repeat.set(2, 1);

    const boardTex = makeCanvasTexture(1024, 128, (ctx, w, h) => {
      ctx.fillStyle = '#102a52';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#d9a441';
      ctx.fillRect(0, 0, w, 10);
      ctx.font = 'bold 64px Arial, sans-serif';
      ctx.fillText('KOTA BAJA FC', 52, 86);
      ctx.fillStyle = '#f2efe6';
      ctx.font = 'bold 44px Arial, sans-serif';
      ctx.fillText('•   BAJA STEEL INDUSTRIES', 560, 82);
    }, 0x102a52);

    const boardTex2 = makeCanvasTexture(1024, 128, (ctx, w, h) => {
      ctx.fillStyle = '#0e1b2e';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#d9a441';
      ctx.font = 'bold 58px Arial, sans-serif';
      ctx.fillText('LIGA DIVISYEN 4', 52, 84);
      ctx.fillStyle = '#f2efe6';
      ctx.font = 'bold 42px Arial, sans-serif';
      ctx.fillText('STADIUM KOTA BAJA', 590, 82);
    }, 0x0e1b2e);

    const boardTex3 = makeCanvasTexture(1024, 128, (ctx, w, h) => {
      ctx.fillStyle = '#7a1414';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#f2efe6';
      ctx.font = 'bold 56px Arial, sans-serif';
      ctx.fillText('BULUH FC × NEXUS SPORTS', 48, 84);
      ctx.fillStyle = '#d8b26a';
      ctx.font = 'bold 42px Arial, sans-serif';
      ctx.fillText('DIV 4', 820, 84);
    }, 0x7a1414);

    const scoreTex = makeCanvasTexture(512, 256, (ctx, w, h) => {
      ctx.fillStyle = '#090e16';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 6;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#143366';
      ctx.fillRect(18, 18, w - 36, 46);
      ctx.fillStyle = '#f4f1e8';
      ctx.font = 'bold 24px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('STADIUM KOTA BAJA  •  LIGA DIVISYEN 4', w / 2, 49);

      ctx.fillStyle = '#68a8ff';
      ctx.font = 'bold 30px Arial, sans-serif';
      ctx.fillText('KOTA BAJA', 124, 118);
      ctx.fillStyle = '#ff7575';
      ctx.fillText('BULUH FC', w - 124, 118);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 74px monospace';
      const sc = Array.isArray(this._opts.score) ? this._opts.score : [0, 0];
      ctx.fillText(`${sc[0] ?? 0} - ${sc[1] ?? 0}`, w / 2, 168);

      ctx.fillStyle = '#4ef088';
      ctx.font = 'bold 28px monospace';
      ctx.fillText('00:00', w / 2, 224);
    }, 0x090e16);

    return {
      pitch: new THREE.MeshStandardMaterial({ map: pitchTex, roughness: 0.92 }),
      surround: mat(0x1b3622, 0.96),
      track: mat(0x282e36, 0.92),
      line: mat(0xf0f2ea, 0.85),
      post: mat(0xf4f4ee, 0.4, 0.18),
      net: new THREE.LineBasicMaterial({ color: 0xe8e8e2, transparent: true, opacity: 0.36 }),
      concrete: mat(0x767c85, 0.92),
      concreteDark: mat(0x464b54, 0.92),
      aisleYellow: mat(0xd9a441, 0.8),
      steel: mat(0x626b77, 0.45, 0.6),
      steelDark: mat(0x262c35, 0.52, 0.5),
      roof: mat(0x18253a, 0.72, 0.2),
      fasciaGold: mat(0xd9a441, 0.5, 0.3),
      seatBlue: mat(0x1d3b66, 0.78),
      seatAwayRed: mat(0xa82028, 0.78),
      dugoutGlass: mat(0x9ac0de, 0.18, 0.1, { transparent: true, opacity: 0.28, depthWrite: false }),
      lampBox: mat(0xfff5d8, 0.25, 0, { emissive: 0xfff2cc, emissiveIntensity: 1.5 }),
      boardA: new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.65 }),
      boardB: new THREE.MeshStandardMaterial({ map: boardTex2, roughness: 0.65 }),
      boardC: new THREE.MeshStandardMaterial({ map: boardTex3, roughness: 0.65 }),
      score: new THREE.MeshStandardMaterial({ map: scoreTex, roughness: 0.5, emissive: 0x1c222c }),
      tunnel: mat(0x090c12, 0.96),
      skyGlow: new THREE.MeshBasicMaterial({ color: 0x132036 }),
    };
  }

  _stand(g, zFront, dir, m, withRoof) {
    const rows = 12, rowD = 0.95, rise = 0.5, width = 64;
    // Parapet front wall (notched at x = -2.8..+2.8 on +z stand for tunnel!)
    if (dir > 0) {
      box(g, [29.2, 1.15, 0.35], m.concreteDark, -17.4, 0.575, zFront - 0.15, true);
      box(g, [29.2, 1.15, 0.35], m.concreteDark, 17.4, 0.575, zFront - 0.15, true);
    } else {
      box(g, [width, 1.15, 0.35], m.concreteDark, 0, 0.575, zFront + 0.15, true);
    }

    const seats = [], bodies = [], heads = [];
    const homeColours = [0x1d3b66, 0xd9a441, 0xf2efe6, 0x28528a, 0x132847];
    const awayColours = [0xb81e28, 0xf2efe6, 0xd9a441, 0x8f1820];

    for (let r = 0; r < rows; r++) {
      const z = zFront + dir * (r * rowD + 0.45);
      const y = 1.2 + r * rise;
      if (dir > 0 && r < 4) {
        box(g, [29.2, rise, rowD], r % 2 ? m.concrete : m.concreteDark, -17.4, y - rise / 2, z);
        box(g, [29.2, rise, rowD], r % 2 ? m.concrete : m.concreteDark, 17.4, y - rise / 2, z);
      } else {
        box(g, [width, rise, rowD], r % 2 ? m.concrete : m.concreteDark, 0, y - rise / 2, z);
      }

      for (let i = 0; i < 68; i++) {
        const x = -width / 2 + 0.9 + i * 0.92;
        if (dir > 0 && r < 5 && Math.abs(x) < 2.9) continue; // Tunnel opening
        if (i % 14 === 0) {
          box(g, [0.55, 0.03, rowD * 0.88], m.aisleYellow, x, y + 0.015, z);
          continue;
        }
        // Gold border row trim; travelling Buluh FC away supporters block in +x end of -z stand!
        const isAwayBlock = dir < 0 && x > 18;
        const seatCol = (r === 0 || r === 11) ? 0xd9a441 : (i % 2 ? 0x1d3b66 : 0x244678);
        seats.push({ position: [x, y + 0.05, z - dir * 0.16], color: seatCol });

        if (hash(r * 91 + i * 13 + dir * 7) > 0.36) {
          const palette = isAwayBlock ? awayColours : homeColours;
          const c = palette[Math.floor(hash(r * 53 + i * 17) * palette.length)];
          bodies.push({ position: [x, y + 0.36, z - dir * 0.12], scale: [0.42, 0.54, 0.30], color: c });
          heads.push({ position: [x, y + 0.72, z - dir * 0.12], scale: [0.24, 0.24, 0.24], color: 0xc9a17f });
        }
      }
    }

    instanced(g, new THREE.BoxGeometry(0.46, 0.10, 0.40), mat(0xffffff, 0.8), seats);
    const cb = instanced(g, new THREE.BoxGeometry(1, 1, 1), mat(0xffffff, 0.9), bodies, true);
    const ch = instanced(g, new THREE.SphereGeometry(0.5, 8, 6), mat(0xffffff, 0.9), heads);
    for (const mesh of [cb, ch]) {
      if (mesh) (this._crowd ??= []).push({ mesh, base: Float32Array.from(mesh.instanceMatrix.array) });
    }

    const backZ = zFront + dir * (rows * rowD + 1.1);
    box(g, [width + 0.6, 4.2, 0.5], m.concreteDark, 0, 8.1, backZ, true);

    if (withRoof) {
      const roofZ = zFront + dir * ((rows * rowD) / 2 + 0.5);
      box(g, [width + 2.4, 0.34, rows * rowD + 3.6], m.roof, 0, 12.6, roofZ, true);
      box(g, [width + 2.5, 0.48, 0.18], m.fasciaGold, 0, 12.52, zFront - dir * 1.25);
      for (let i = -4; i <= 4; i++) {
        cyl(g, 0.20, 0.25, 11.8, m.steel, i * 7.6, 5.9, backZ - dir * 0.35, 10, true);
        box(g, [0.22, 0.32, rows * rowD + 3.0], m.steel, i * 7.6, 12.15, roofZ);
      }
      // Elevated glazed Press Box under main roof (backstory for 'Press box — high')
      box(g, [10.5, 2.1, 2.2], m.steelDark, 0, 9.8, backZ - 1.2, true);
      box(g, [10.1, 1.2, 0.08], m.dugoutGlass, 0, 10.0, backZ - 2.32);
    }
  }

  _dugout(g, dx, dz, accentMat, m) {
    // Positioned at z = 24.4 facing -z so 'Away bench' [5.5, 22.5] & 'Away touchline' [9.5, 21.5] stay clear!
    const dg = new THREE.Group();
    dg.position.set(dx, 0, dz);
    box(dg, [5.4, 0.10, 1.8], m.concreteDark, 0, 0.05, 0);
    box(dg, [5.2, 0.12, 1.9], m.roof, 0, 2.42, 0, true, [-0.08, 0, 0]);
    box(dg, [5.24, 0.14, 0.06], accentMat, 0, 2.38, -0.94);
    box(dg, [5.0, 2.15, 0.04], m.dugoutGlass, 0, 1.18, 0.82);
    for (const sx of [-2.5, 2.5]) {
      box(dg, [0.04, 2.18, 1.64], m.dugoutGlass, sx, 1.20, 0);
      cyl(dg, 0.035, 0.035, 2.32, m.steelDark, sx, 1.20, -0.80, 8);
    }
    for (let s = 0; s < 6; s++) {
      const sx = -2.05 + s * 0.82;
      box(dg, [0.44, 0.10, 0.42], accentMat, sx, 0.48, 0.18, true);
      box(dg, [0.42, 0.56, 0.09], accentMat, sx, 0.78, 0.36, true, [-0.1, 0, 0]);
      cyl(dg, 0.03, 0.04, 0.38, m.steelDark, sx, 0.24, 0.22, 6);
    }
    g.add(dg);
  }

  _build() {
    const m = this._m, g = this.group;

    // Surrounding ground, dark asphalt technical track & mown pitch
    box(g, [160, 0.2, 140], m.surround, 0, -0.11, 0);
    // Track top must sit below the pitch panel or the slab buries the turf.
    box(g, [84, 0.04, 58], m.track, 0, -0.018, 0);
    panel(g, PITCH_L + 2.4, PITCH_W + 2.4, m.pitch, 0, 0.02, 0, -Math.PI / 2, 0);

    // Accurate FIFA Pitch Lines, Penalty Boxes, 6-Yard Boxes, Spots, D-Arcs & Corner Flags
    const lineY = 0.032;
    for (const [w, d, x, z] of [
      [PITCH_L, 0.13, 0, -HALF_W], [PITCH_L, 0.13, 0, HALF_W],
      [0.13, PITCH_W, -HALF_L, 0], [0.13, PITCH_W, HALF_L, 0],
      [0.13, PITCH_W, 0, 0],
    ]) box(g, [w, 0.012, d], m.line, x, lineY, z);

    const dAngle = Math.acos(5.5 / 9.15);
    for (const sx of [-1, 1]) {
      // 18-yard penalty area (16.5 m x 40.32 m)
      box(g, [0.13, 0.012, 40.32], m.line, sx * (HALF_L - 16.5), lineY, 0);
      for (const pz of [-20.16, 20.16]) box(g, [16.5, 0.012, 0.13], m.line, sx * (HALF_L - 8.25), lineY, pz);
      // 6-yard box (5.5 m x 18.32 m)
      box(g, [0.13, 0.012, 18.32], m.line, sx * (HALF_L - 5.5), lineY, 0);
      for (const gz of [-9.16, 9.16]) box(g, [5.5, 0.012, 0.13], m.line, sx * (HALF_L - 2.75), lineY, gz);
      // Penalty spot & D-arc
      const pSpot = new THREE.Mesh(new THREE.CircleGeometry(0.14, 14), m.line);
      pSpot.rotation.x = -Math.PI / 2;
      pSpot.position.set(sx * (HALF_L - 11), lineY + 0.002, 0);
      g.add(pSpot);

      const dArc = new THREE.Mesh(
        new THREE.RingGeometry(9.08, 9.21, 36, 1, sx < 0 ? -dAngle : Math.PI - dAngle, dAngle * 2),
        m.line
      );
      dArc.rotation.x = -Math.PI / 2;
      dArc.position.set(sx * (HALF_L - 11), lineY + 0.001, 0);
      g.add(dArc);
    }

    const centre = new THREE.Mesh(new THREE.RingGeometry(9.08, 9.21, 64), m.line);
    centre.rotation.x = -Math.PI / 2;
    centre.position.set(0, lineY + 0.001, 0);
    g.add(centre);
    const spot = new THREE.Mesh(new THREE.CircleGeometry(0.22, 16), m.line);
    spot.rotation.x = -Math.PI / 2;
    spot.position.set(0, lineY + 0.002, 0);
    g.add(spot);

    // Corner flags
    for (const cx of [-HALF_L, HALF_L]) {
      for (const cz of [-HALF_W, HALF_W]) {
        cyl(g, 0.022, 0.022, 1.5, m.line, cx, 0.75, cz, 6);
        box(g, [0.02, 0.30, 0.42], m.fasciaGold, cx, 1.34, cz + Math.sign(cz) * 0.21);
      }
    }

    // Goals at both ends (+x goal strictly preserves director's shared geometry!)
    for (const side of [1, -1]) {
      const xFront = side * HALF_L;
      for (const gz of [-GOAL_W / 2, GOAL_W / 2]) {
        cyl(g, 0.06, 0.06, GOAL_H, m.post, xFront, GOAL_H / 2, gz, 10, true);
        cyl(g, 0.03, 0.03, 0.75, m.steel, xFront + side * 0.375, GOAL_H - 0.04, gz, 8, false, [0, 0, Math.PI / 2]);
        cyl(g, 0.032, 0.032, 1.75, m.steel, xFront + side * 0.875, 0.04, gz, 8, false, [0, 0, Math.PI / 2]);
      }
      box(g, [0.12, 0.12, GOAL_W + 0.12], m.post, xFront, GOAL_H, 0, true);
      (this._nets ??= []).push(goalNet(g, xFront, side, m.net));
    }

    // Covered South Main Stand (+27) & Open North Stand (-27)
    this._stand(g, 27, 1, m, true);
    this._stand(g, -27, -1, m, false);

    // Home (-9.5) & Away (+8.2) Technical Dugouts + Players' Tunnel Mouth at z = 26.8
    this._dugout(g, 8.2, 24.5, m.seatAwayRed, m);
    this._dugout(g, -9.5, 24.5, m.seatBlue, m);

    box(g, [4.8, 2.85, 0.9], m.tunnel, 0, 1.425, 26.9);
    box(g, [5.4, 0.38, 0.85], m.steelDark, 0, 2.98, 26.75);
    box(g, [5.42, 0.10, 0.88], m.fasciaGold, 0, 2.80, 26.75);
    for (const tx of [-2.55, 2.55]) box(g, [0.30, 3.0, 0.8], m.steelDark, tx, 1.5, 26.75);

    // Perimeter LED Ad Boards (parted around tunnel & technical areas on +z side!)
    const boardsN = [m.boardC, m.boardB, m.boardA];
    const boardsS = [m.boardA, m.boardB, m.boardA];
    for (let i = 0; i < 9; i++) {
      const bx = -28 + i * 7.0;
      box(g, [6.8, 0.95, 0.10], boardsN[i % 3], bx, 0.48, -23.4, true);
      if (Math.abs(bx) > 13) {
        box(g, [6.8, 0.95, 0.10], boardsS[i % 3], bx, 0.48, 23.4, true);
      }
    }
    for (const gx of [HALF_L + 3.2, -HALF_L - 3.2]) {
      for (const gz of [-12, 12]) {
        box(g, [0.10, 0.95, 9.5], m.boardB, gx, 0.48, gz, true);
      }
    }

    // Four Corner Floodlight Pylons Aimed Inward Toward Pitch Centre
    for (const [px, pz] of [[-40, 36], [40, 36], [-40, -36], [40, -36]]) {
      box(g, [1.6, 1.0, 1.6], m.concreteDark, px, 0.5, pz, true);
      cyl(g, 0.28, 0.46, 22.5, m.steel, px, 11.5, pz, 12, true);

      const head = new THREE.Group();
      head.position.set(px, 22.8, pz);
      head.rotation.y = Math.atan2(-px, -pz);
      g.add(head);

      box(head, [4.8, 0.16, 1.2], m.steelDark, 0, -0.35, 0.2);
      const rack = new THREE.Group();
      rack.rotation.x = 0.42;
      head.add(rack);
      box(rack, [4.6, 1.9, 0.24], m.steelDark, 0, 0.55, 0, true);
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 3; j++) {
          box(rack, [0.92, 0.48, 0.10], m.lampBox, -1.5 + i * 1.0, -0.05 + j * 0.58, 0.15);
        }
      }

      const spot = new THREE.SpotLight(0xfff2d8, 2600, 125, Math.PI / 3, 0.5, 2);
      spot.position.set(px, 22.4, pz);
      spot.target.position.set(px * 0.2, 0, pz * 0.2);
      g.add(spot, spot.target);
    }

    // Roof-Mounted Digital Scoreboard
    box(g, [9.6, 4.6, 0.45], m.steelDark, -16, 15.6, 34.2, true);
    box(g, [9.1, 4.2, 0.12], m.score, -16, 15.6, 33.94, false, [0, Math.PI, 0]);
    for (const sx of [-3.6, 3.6]) cyl(g, 0.14, 0.14, 2.6, m.steel, -16 + sx, 13.4, 34.2, 8);

    // Night sky backdrop planes
    panel(g, 165, 48, m.skyGlow, 0, 20, 48, 0, Math.PI);
    panel(g, 165, 48, m.skyGlow, 0, 20, -48);

    const pitchKey = new THREE.DirectionalLight(0xfff4e0, 2.25);
    pitchKey.position.set(-18, 28, 22);
    pitchKey.castShadow = true;
    pitchKey.shadow.mapSize.set(2048, 2048);
    pitchKey.shadow.camera.left = -44;
    pitchKey.shadow.camera.right = 44;
    pitchKey.shadow.camera.top = 32;
    pitchKey.shadow.camera.bottom = -32;
    pitchKey.shadow.camera.near = 1;
    pitchKey.shadow.camera.far = 115;
    pitchKey.shadow.bias = -0.0005;
    pitchKey.shadow.normalBias = 0.04;
    g.add(pitchKey);

    const fill = new THREE.DirectionalLight(0x94b4e0, 0.72);
    fill.position.set(22, 16, -24);
    g.add(fill);
    g.add(new THREE.AmbientLight(0xcfd8e6, 0.34));
    g.add(new THREE.HemisphereLight(0xb6cae6, 0x222e1d, 0.62));
  }

  setNetImpact(impactPos, dtSinceContact, dir) {
    if (!this._nets?.length || !impactPos) return;
    const dt = Number(dtSinceContact);
    for (const net of this._nets) {
      const attr = net.geometry.getAttribute('position');
      const rest = net.userData.rest;
      if (!attr || !rest) continue;
      if (!(dt >= 0) || dt > 2.5) { attr.array.set(rest); attr.needsUpdate = true; continue; }
      let dx = dir?.[0] ?? net.userData.side, dy = dir?.[1] ?? 0, dz = dir?.[2] ?? 0;
      const dl = Math.hypot(dx, dy, dz) || 1; dx /= dl; dy /= dl; dz /= dl;
      const amp = Math.exp(-dt * 4.5) * Math.sin(dt * 28) * 0.35;
      const [ix, iy, iz] = impactPos;
      for (let v = 0; v < attr.array.length; v += 3) {
        const rx = rest[v], ry = rest[v + 1], rz = rest[v + 2];
        const d2 = (rx - ix) ** 2 + (ry - iy) ** 2 + (rz - iz) ** 2;
        const fall = Math.exp(-d2 / 1.62) * amp;
        attr.array[v] = rx + dx * fall; attr.array[v + 1] = ry + dy * fall; attr.array[v + 2] = rz + dz * fall;
      }
      attr.needsUpdate = true;
    }
  }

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
        if (active) m.elements[13] += Math.abs(Math.sin(dt * 10 + hash(i * 3.1) * 1.7)) * 0.22 * amp * (0.4 + hash(i * 7.7) * 0.6);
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
      });
    });
    textures.forEach((t) => t.dispose());
    geometries.forEach((gg) => gg.dispose());
    materials.forEach((mm) => mm.dispose());
    this.group.removeFromParent();
  }
}
