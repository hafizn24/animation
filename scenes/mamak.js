import * as THREE from 'three';
import { mat, box, cyl, panel, makeCanvasTexture } from './_kit.js';

// 24-hour Malaysian Mamak restaurant at night. Mosaic/checker floor, roadside
// monsoon drain & yellow kerb, stainless Roti Canai & Nasi Kandar bain-marie
// counter, condensed-milk tin stacks, glowing cold-drinks chiller, pillar-mounted
// live-football TV, hanging fluorescent battens, ceiling fans, and red-chair tables.

export class MamakApp {
  constructor(scene = null, opts = {}) {
    this.group = new THREE.Group();
    this.group.name = 'Mamak';
    this._opts = opts;
    this.ambience = { background: 0x0b0e14, fog: null };

    this.shots = [
      { name: 'Wide — from the street', position: [0, 2.35, 7.4], target: [0, 1.1, -1.4], fov: 46 },
      { name: 'Across the table', position: [0.2, 1.35, 2.1], target: [0, 1.15, -0.4], fov: 42 },
      { name: 'Side — table talk', position: [3.8, 1.6, 3.2], target: [-0.4, 1.15, -0.6], fov: 44 },
      { name: 'Toward the counter', position: [-1.4, 1.15, 1.5], target: [1.4, 1.2, -2.8], fov: 46 },
      { name: 'Low at the table', position: [-1.9, 0.95, 1.2], target: [0.2, 1.2, -0.2], fov: 44 },
    ];

    this.marks = [
      { name: 'Table left', position: [-1.45, 0.35], rotationY: Math.PI / 2 },
      { name: 'Table right', position: [1.45, 0.35], rotationY: -Math.PI / 2 },
      { name: 'Table front', position: [0, 1.75], rotationY: Math.PI },
      { name: 'Table back', position: [0, -1.05], rotationY: 0 },
      { name: 'Counter', position: [3.4, -2.6], rotationY: 0.4 },
      { name: 'Table 2', position: [-3.5, -1.4], rotationY: 0 },
      { name: 'Table 3', position: [3.6, 2.2], rotationY: Math.PI },
      // Banquet table chairs (setOptions banquet; table centred (0,-0.3)).
      { name: 'Banquet far head', position: [0, -2.28], rotationY: 0 },
      { name: 'Banquet near head', position: [0, 1.68], rotationY: Math.PI },
      { name: 'Banquet left far', position: [-0.81, -1.45], rotationY: Math.PI / 2 },
      { name: 'Banquet left mid', position: [-0.81, -0.3], rotationY: Math.PI / 2 },
      { name: 'Banquet left near', position: [-0.81, 0.85], rotationY: Math.PI / 2 },
      { name: 'Banquet right far', position: [0.81, -1.45], rotationY: -Math.PI / 2 },
      { name: 'Banquet right mid', position: [0.81, -0.3], rotationY: -Math.PI / 2 },
      { name: 'Banquet right near', position: [0.81, 0.85], rotationY: -Math.PI / 2 },
    ];

    this._m = this._createMaterials();
    this._build();
    if (scene) this.mount(scene);
  }

  _createMaterials() {
    const tileTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
      const n = 8, s = w / n;
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          ctx.fillStyle = (x + y) % 2 ? '#d9d3c4' : '#586058';
          ctx.fillRect(x * s, y * s, s - 2, s - 2);
          ctx.fillStyle = (x + y) % 2 ? '#9a6842' : '#454b44';
          ctx.fillRect(x * s + s * 0.24, y * s + s * 0.24, s * 0.52, s * 0.52);
        }
      }
    }, 0xd9d3c4);
    tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping;
    tileTex.repeat.set(6, 4.5);

    const signTex = makeCanvasTexture(1024, 220, (ctx, w, h) => {
      ctx.fillStyle = '#8b1b18';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ffdf6b';
      ctx.fillRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#186b3b';
      ctx.fillRect(20, 20, w - 40, 44);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 26px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('RESTORAN PELITA BULUH  •  BUKA 24 JAM', w / 2, 51);
      ctx.fillStyle = '#8b1b18';
      ctx.font = 'bold 78px Arial, sans-serif';
      ctx.fillText('MAMAK 24 JAM', w / 2, 142);
      ctx.fillStyle = '#1c222b';
      ctx.font = 'bold 28px Arial, sans-serif';
      ctx.fillText('ROTI CANAI · TEH TARIK · NASI KANDAR · MAGGI GORENG', w / 2, 188);
    }, 0x8b1b18);

    const menuTex = makeCanvasTexture(512, 384, (ctx, w, h) => {
      ctx.fillStyle = '#16181c';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ca2428';
      ctx.fillRect(0, 0, w, 62);
      ctx.fillStyle = '#ffdf6b';
      ctx.font = 'bold 36px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SENARAI HARGA MENU', w / 2, 44);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#f4f1e8';
      ctx.font = 'bold 26px Arial, sans-serif';
      const items = [
        ['Roti Canai Kosong', 'RM 1.50'],
        ['Roti Telur / Bawang', 'RM 2.80'],
        ['Teh Tarik Kaw', 'RM 2.50'],
        ['Nasi Kandar Ayam', 'RM 7.50'],
        ['Maggi Goreng Mamak', 'RM 6.50'],
        ['Limau Ais / Sirap', 'RM 2.20'],
      ];
      items.forEach(([name, price], i) => {
        const y = 108 + i * 46;
        ctx.fillText(name, 34, y);
        ctx.fillStyle = '#ffdf6b';
        ctx.fillText(price, 368, y);
        ctx.fillStyle = '#f4f1e8';
      });
    }, 0x16181c);

    // Live late-night football broadcast on the corner mamak TV!
    const tvTex = makeCanvasTexture(512, 288, (ctx, w, h) => {
      ctx.fillStyle = '#246b35';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 8; i += 2) {
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fillRect((i * w) / 8, 0, w / 8, h);
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 4;
      ctx.strokeRect(36, 36, w - 72, h - 72);
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 48, 0, Math.PI * 2);
      ctx.stroke();
      // Scorebug top-left
      ctx.fillStyle = '#0e1624';
      ctx.fillRect(28, 22, 195, 34);
      ctx.fillStyle = '#e0242c';
      ctx.fillRect(28, 22, 52, 34);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('LIVE', 35, 45);
      ctx.fillText('1 - 1   88\'', 92, 45);
    }, 0x246b35);

    return {
      floor: new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.68 }),
      wall: mat(0xd2cab4, 0.9),
      wallTile: mat(0xb85838, 0.65), // Glazed terracotta half-wall tiles
      pillar: mat(0xc4bca6, 0.88),
      ceiling: mat(0x282b30, 0.94),
      awning: mat(0x1b5c36, 0.82),
      tableTop: mat(0xe4e0d5, 0.38, 0.08),
      tableEdge: mat(0x9ea4ab, 0.38, 0.62),
      tableLeg: mat(0x7c838b, 0.42, 0.6),
      chair: mat(0xc4262c, 0.7),
      chairBlue: mat(0x20589c, 0.72),
      counter: mat(0x9ea5ad, 0.32, 0.68),
      counterTop: mat(0xb2b8bf, 0.28, 0.72),
      glass: new THREE.MeshStandardMaterial({ color: 0xd4ebf5, roughness: 0.12, transparent: true, opacity: 0.32, depthWrite: false }),
      chillerGlow: new THREE.MeshBasicMaterial({ color: 0xdcf2ff }),
      glow: new THREE.MeshBasicMaterial({ color: 0xfff3d6 }),
      sign: new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.55, emissive: 0x281808 }),
      menu: new THREE.MeshStandardMaterial({ map: menuTex, roughness: 0.75 }),
      tvScreen: new THREE.MeshBasicMaterial({ map: tvTex }),
      steel: mat(0xa2a8b0, 0.34, 0.68),
      pot: mat(0x23262c, 0.45, 0.45),
      curryRed: mat(0xa83218, 0.6),
      curryYellow: mat(0xd49624, 0.6),
      tehTarik: mat(0xc98b4e, 0.45),
      foam: mat(0xf7f2e6, 0.85),
      roti: mat(0xdba658, 0.8),
      tinMilo: mat(0x1c6939, 0.5, 0.25),
      tinMilk: mat(0xeae5d6, 0.45, 0.3),
      canBlue: mat(0x1f5ca8, 0.4, 0.3),
      canRed: mat(0xc4242b, 0.4, 0.3),
      tissueBox: mat(0x2868a8, 0.8),
      tissue: mat(0xf7f6f0, 0.92),
      street: mat(0x161920, 0.95),
      kerbYellow: mat(0xd9a830, 0.85),
      drain: mat(0x3a3e44, 0.7, 0.4),
      towerGlow: new THREE.MeshBasicMaterial({ color: 0xffcf86 }),
    };
  }

  // One moulded red plastic mamak chair. Seat top at 0.30 m matches the
  // rig-scale seated hip (see poseSit in animations/basic-movement.js);
  // ry orients the backrest away from the table the chair serves.
  _chair(parent, x, z, ry, m) {
    const c = new THREE.Group();
    c.position.set(x, 0, z);
    c.rotation.y = ry;
    box(c, [0.44, 0.045, 0.42], m.chair, 0, 0.28, 0, true);
    box(c, [0.42, 0.38, 0.04], m.chair, 0, 0.52, -0.19, true, [-0.08, 0, 0]);
    // Classic vent slot in plastic chair backrest
    box(c, [0.22, 0.05, 0.05], m.ceiling, 0, 0.53, -0.19, false, [-0.08, 0, 0]);
    for (const [lx, lz] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]]) {
      cyl(c, 0.018, 0.015, 0.26, m.chair, lx, 0.13, lz, 6);
    }
    parent.add(c);
    return c;
  }

  // Long communal banquet table (1.05 x 3.4 m along Z, centre (0,-0.3)):
  // 3 chairs per long side + both ends, place settings per seat. Used when
  // the set is built with setOptions { banquet: true } (Ep4 squad meal);
  // the wide camera looks down its axis, owner far head facing camera.
  _banquetTable(g, m) {
    const t = new THREE.Group();
    t.position.set(0, 0, -0.3);
    box(t, [1.05, 0.045, 3.4], m.tableTop, 0, 0.75, 0, true);
    box(t, [1.09, 0.035, 3.44], m.tableEdge, 0, 0.725, 0);
    for (const lx of [-0.42, 0.42]) {
      for (const lz of [-1.5, 1.5]) cyl(t, 0.042, 0.055, 0.70, m.tableLeg, lx, 0.36, lz, 10);
    }
    for (const cz of [-1.15, 0, 1.15]) {
      this._chair(t, -0.81, cz, Math.PI / 2, m);
      this._chair(t, 0.81, cz, -Math.PI / 2, m);
    }
    this._chair(t, 0, -1.98, 0, m);
    this._chair(t, 0, 1.98, Math.PI, m);

    // Place setting per seat: frothy teh tarik + roti plate toward centre.
    const seats = [[-0.81, -1.15], [0.81, -1.15], [-0.81, 0], [0.81, 0], [-0.81, 1.15], [0.81, 1.15], [0, -1.98], [0, 1.98]];
    for (const [sx, sz] of seats) {
      const end = sx === 0;
      const gx = end ? 0.20 : sx * 0.37;
      const gz = end ? sz + (sz < 0 ? 0.30 : -0.30) : sz + 0.14;
      const px = end ? -0.18 : sx * 0.44;
      const pz = end ? sz + (sz < 0 ? 0.36 : -0.36) : sz - 0.10;
      cyl(t, 0.042, 0.034, 0.115, m.tehTarik, gx, 0.83, gz, 12, true);
      cyl(t, 0.043, 0.042, 0.022, m.foam, gx, 0.89, gz, 12);
      cyl(t, 0.13, 0.11, 0.018, m.steel, px, 0.782, pz, 14);
      cyl(t, 0.085, 0.09, 0.02, m.roti, px, 0.798, pz, 12);
    }
    for (const tz of [-0.8, 0.75]) {
      box(t, [0.15, 0.075, 0.10], m.tissueBox, 0, 0.81, tz, true);
      box(t, [0.07, 0.05, 0.02], m.tissue, 0, 0.86, tz, false, [0, 0, 0.2]);
    }
    g.add(t);
  }

  _table(g, x, z, m, hero = false) {
    const t = new THREE.Group();
    t.position.set(x, 0, z);
    // Stainless-rimmed square mamak table (0.96 x 0.96 m)
    box(t, [0.96, 0.045, 0.96], m.tableTop, 0, 0.75, 0, true);
    box(t, [0.99, 0.035, 0.99], m.tableEdge, 0, 0.725, 0);
    cyl(t, 0.042, 0.055, 0.70, m.tableLeg, 0, 0.36, 0, 10);
    for (const a of [0, Math.PI / 2]) {
      box(t, [0.58, 0.035, 0.06], m.tableLeg, 0, 0.02, 0, false, [0, a, 0]);
    }

    // Four moulded red plastic mamak chairs (see _chair for the seat/build).
    for (const [cx, cz, ry] of [[0, 0.76, Math.PI], [0, -0.76, 0], [0.76, 0, -Math.PI / 2], [-0.76, 0, Math.PI / 2]]) {
      this._chair(t, cx, cz, ry, m);
    }

    // Authentic Mamak tabletop props: frothy Teh Tarik glasses, stainless roti plate, tissue box
    cyl(t, 0.042, 0.034, 0.115, m.tehTarik, 0.22, 0.83, 0.16, 12, true);
    cyl(t, 0.043, 0.042, 0.022, m.foam, 0.22, 0.89, 0.16, 12); // Frothy pulled-tea head!
    cyl(t, 0.040, 0.033, 0.11, m.tehTarik, -0.20, 0.828, -0.18, 12, true);
    cyl(t, 0.041, 0.040, 0.02, m.foam, -0.20, 0.885, -0.18, 12);

    // Stainless steel Roti Canai plate + flaky roti + dhal ramekin
    cyl(t, 0.14, 0.12, 0.018, m.steel, 0.08, 0.782, -0.18, 16);
    cyl(t, 0.09, 0.095, 0.018, m.roti, 0.06, 0.798, -0.19, 12);
    cyl(t, 0.032, 0.028, 0.028, m.curryYellow, 0.15, 0.798, -0.12, 10);

    if (hero) {
      cyl(t, 0.13, 0.11, 0.018, m.steel, -0.16, 0.782, 0.16, 16);
      cyl(t, 0.085, 0.09, 0.02, m.roti, -0.16, 0.798, 0.16, 12);
    }
    // Plastic tissue dispenser box
    box(t, [0.15, 0.075, 0.10], m.tissueBox, -0.28, 0.81, 0.26, true);
    box(t, [0.07, 0.05, 0.02], m.tissue, -0.28, 0.86, 0.26, false, [0, 0, 0.2]);

    g.add(t);
  }

  _build() {
    const m = this._m, g = this.group;

    // Mosaic floor, walls, tiled dado & structural shophouse corner pillars
    box(g, [13, 0.12, 10], m.floor, 0, -0.06, 0);
    panel(g, 13, 3.4, m.wall, 0, 1.7, -4.6);
    panel(g, 10, 3.4, m.wall, -6.4, 1.7, 0, 0, Math.PI / 2);
    panel(g, 10, 3.4, m.wall, 6.4, 1.7, 0, 0, -Math.PI / 2);
    box(g, [13, 1.08, 0.03], m.wallTile, 0, 0.54, -4.57);
    box(g, [0.03, 1.08, 10], m.wallTile, -6.37, 0.54, 0);
    box(g, [0.03, 1.08, 10], m.wallTile, 6.37, 0.54, 0);

    // Front shophouse columns + mounted live-football TV high on right column!
    for (const px of [-5.8, 5.8]) {
      box(g, [0.46, 3.4, 0.46], m.pillar, px, 1.7, 4.1, true);
      box(g, [0.48, 1.08, 0.48], m.wallTile, px, 0.54, 4.1);
    }
    // Live Football TV on back-right pillar/wall visible in wide & counter shots
    box(g, [1.28, 0.76, 0.07], m.ceiling, 2.85, 2.52, -4.48, true, [0.16, -0.18, 0]);
    panel(g, 1.20, 0.68, m.tvScreen, 2.84, 2.51, -4.44, 0.16, -0.18);

    // Ceiling, striped green street awning, hanging fluorescent battens & fans
    panel(g, 13, 10, m.ceiling, 0, 3.4, 0, Math.PI / 2, 0);
    box(g, [13.2, 0.12, 1.2], m.awning, 0, 3.15, 4.5, false, [0.32, 0, 0]);

    for (const [fx, fz] of [[-3.2, -1.6], [3.2, -1.4], [-3.2, 2.3], [3.2, 2.5]]) {
      for (const oz of [-0.45, 0.45]) cyl(g, 0.005, 0.005, 0.68, m.steel, fx + oz, 3.06, fz, 6);
      box(g, [1.32, 0.045, 0.12], m.steel, fx, 2.72, fz);
      box(g, [1.26, 0.03, 0.07], m.glow, fx, 2.69, fz);
      const pt = new THREE.PointLight(0xffebc8, 5.4, 8.8, 2);
      pt.position.set(fx, 2.58, fz);
      g.add(pt);
    }
    for (const [fx, fz] of [[0, 0.8], [0, -2.5]]) {
      cyl(g, 0.02, 0.02, 0.34, m.steel, fx, 3.22, fz, 8);
      cyl(g, 0.11, 0.11, 0.06, m.tableTop, fx, 3.04, fz, 12);
      for (let b = 0; b < 4; b++) {
        const a = (b / 4) * Math.PI * 2 + 0.4;
        box(g, [0.13, 0.014, 0.64], m.tableTop, fx + Math.sin(a) * 0.39, 3.04, fz + Math.cos(a) * 0.39, false, [0, a, 0]);
      }
    }

    // Stainless Mamak Counter: Roti Canai Griddle + Nasi Kandar Bain-Marie + Teh Tarik Boiler
    box(g, [6.6, 0.92, 0.86], m.counter, -1.3, 0.46, -4.02, true);
    box(g, [6.7, 0.05, 0.94], m.counterTop, -1.3, 0.94, -4.02, true);
    // Curved/angled sneeze-guard glass display case for Nasi Kandar curries
    box(g, [3.2, 0.56, 0.72], m.glass, -2.6, 1.24, -3.98);
    box(g, [3.24, 0.03, 0.74], m.steel, -2.6, 1.53, -3.98);
    for (let p = 0; p < 5; p++) {
      const px = -3.85 + p * 0.62;
      cyl(g, 0.18, 0.16, 0.16, m.steel, px, 1.04, -3.98, 14, true);
      cyl(g, 0.16, 0.16, 0.02, p % 2 ? m.curryRed : m.curryYellow, px, 1.12, -3.98, 14);
    }
    // Roti Canai flat steel griddle ('kuali leper') + dough balls tray + water urn boiler
    box(g, [1.05, 0.06, 0.68], m.pot, -0.25, 0.99, -3.95, true);
    cyl(g, 0.22, 0.22, 0.52, m.steel, 1.35, 1.22, -4.05, 16, true); // Teh Tarik boiler urn

    // Iconic pyramids of Milo & condensed milk tins on back shelves
    for (const sy of [1.25, 1.68]) {
      box(g, [2.6, 0.03, 0.38], m.steel, 0.4, sy, -4.36);
      for (let i = 0; i < 9; i++) {
        const tm = i % 3 === 0 ? m.tinMilo : m.tinMilk;
        cyl(g, 0.055, 0.055, 0.16, tm, -0.72 + i * 0.28, sy + 0.095, -4.34, 10);
      }
    }

    // Glowing Two-Door Glass Drinks Chiller (right of counter, behind Counter mark [3.4, -2.6])
    box(g, [1.52, 2.08, 0.72], m.pot, 4.55, 1.04, -4.12, true);
    box(g, [1.38, 1.72, 0.04], m.chillerGlow, 4.55, 1.10, -3.77);
    for (const dx of [4.18, 4.92]) box(g, [0.68, 1.76, 0.03], m.glass, dx, 1.10, -3.74);
    for (const cy of [0.55, 0.92, 1.28, 1.64]) {
      box(g, [1.34, 0.02, 0.52], m.steel, 4.55, cy, -4.05);
      for (let c = 0; c < 8; c++) {
        cyl(g, 0.035, 0.035, 0.14, c % 2 ? m.canBlue : m.canRed, 3.98 + c * 0.16, cy + 0.08, -3.92, 8);
      }
    }
    const fridgeLight = new THREE.PointLight(0xd6f0ff, 3.2, 4.5, 2);
    fridgeLight.position.set(4.55, 1.2, -3.45);
    g.add(fridgeLight);

    // Backlit Mamak Signboard + Price Menu Board + Stainless Hand-Wash Basin on Left Wall
    box(g, [5.8, 1.08, 0.10], m.sign, -1.3, 2.78, -4.50);
    box(g, [0.05, 1.48, 1.95], m.menu, 6.34, 2.05, -1.8);

    // Stainless hand-wash sink & mirror on left wall (classic mamak detail!)
    box(g, [0.46, 0.18, 0.56], m.steel, -6.12, 0.86, -0.4, true);
    cyl(g, 0.025, 0.025, 0.84, m.steel, -6.15, 0.42, -0.4, 8);
    box(g, [0.03, 0.68, 0.52], m.glass, -6.35, 1.48, -0.4);

    // Hero foreground table (long banquet table when opts.banquet) & two background tables
    if (this._opts.banquet) this._banquetTable(g, m);
    else this._table(g, 0, 0.35, m, true);
    this._table(g, -3.5, -2.2, m, false);
    this._table(g, 3.6, 1.4, m, false);

    // Stacked spare plastic chairs near left pillar
    for (let i = 0; i < 5; i++) {
      box(g, [0.44, 0.04, 0.42], m.chairBlue, -5.65, 0.28 + i * 0.065, 2.4, true);
    }

    // Five-foot-way monsoon drain grating, yellow kerb & night street asphalt at open front
    box(g, [13, 0.03, 0.38], m.drain, 0, 0.005, 4.82);
    for (let gx = -6.0; gx <= 6.0; gx += 0.8) {
      box(g, [0.68, 0.035, 0.04], m.kerbYellow, gx, 0.01, 5.04);
    }
    box(g, [15, 0.04, 3.6], m.street, 0, -0.04, 6.6);
    for (const [sx, sh] of [[-5.4, 0.42], [-3.2, 0.30], [2.6, 0.38], [5.2, 0.34]]) {
      box(g, [0.45, 0.28, 0.04], m.towerGlow, sx, 1.35 + sh, 6.8);
    }

    g.add(new THREE.AmbientLight(0xfff0d8, 0.38));
    g.add(new THREE.HemisphereLight(0xffe6bf, 0x262019, 0.66));
    const key = new THREE.DirectionalLight(0xffe2b4, 1.32);
    key.position.set(3, 6, 5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -10;
    key.shadow.camera.right = 10;
    key.shadow.camera.top = 10;
    key.shadow.camera.bottom = -10;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 30;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.025;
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
