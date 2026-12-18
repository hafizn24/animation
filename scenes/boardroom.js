import * as THREE from 'three';
import { mat, box, cyl, panel, makeCanvasTexture } from './_kit.js';

// Nexus Arena Division 4 Executive Boardroom (14 x 9 m, 3.6 m ceiling).
// Acoustic walnut slat & dark-slate corporate architecture overlooking the
// floodlit stadium pitch: suspended linear pendant, boat-shaped walnut-and-chrome
// conference table with recessed power/mic pods, executive chairs, NEXUS SPORTS
// brand wall, framed Divisyen 5 champions honours, Season 2 target screen, and
// an espresso hospitality credenza.

export class BoardroomApp {
  constructor(scene = null, opts = {}) {
    this.group = new THREE.Group();
    this.group.name = 'Boardroom';
    this._opts = opts;
    // `setOptions: { night: true }` dims the room for after-hours beats:
    // pendants drop to a warm glow and the floodlit window becomes the key light.
    this._night = Boolean(opts?.night);
    this.ambience = { background: 0x0a0f16, fog: null };

    this.shots = [
      { name: 'Wide — from the door', position: [0, 2.7, 8.4], target: [0, 1.2, -1.4], fov: 48 },
      { name: 'Over the table — head end', position: [0, 2.25, -3.9], target: [0, 1.15, 0.4], fov: 46 },
      { name: 'Side — across the table', position: [-4.7, 1.75, 3.3], target: [0.5, 1.2, -1.0], fov: 42 },
      { name: 'Head of table — close', position: [0.95, 1.55, -1.5], target: [0, 1.27, -3.5], fov: 38 },
      { name: 'Window side', position: [4.5, 1.9, 3.1], target: [-0.7, 1.2, -2.2], fov: 46 },
      { name: 'Low over the table', position: [1.5, 1.12, 2.7], target: [-0.5, 1.3, -2.8], fov: 44 },
    ];

    this.marks = [
      { name: 'Head of table', position: [0, -3.55], rotationY: 0 },
      { name: 'Left side', position: [-1.45, -1.1], rotationY: Math.PI / 2 },
      { name: 'Right side', position: [1.45, -1.1], rotationY: -Math.PI / 2 },
      { name: 'Left side low', position: [-1.45, 0.6], rotationY: Math.PI / 2 },
      { name: 'Right side low', position: [1.45, 0.6], rotationY: -Math.PI / 2 },
      { name: 'By the window', position: [4.7, -3.0], rotationY: -0.5 },
      { name: 'By the door', position: [5.2, 3.2], rotationY: -2.3 },
    ];

    this._m = this._createMaterials();
    this._build();
    if (scene) this.mount(scene);
  }

  _createMaterials() {
    const sponsorTex = makeCanvasTexture(1024, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, '#0a182e');
      g.addColorStop(0.5, '#122647');
      g.addColorStop(1, '#0a182e');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#d8b26a';
      ctx.fillRect(0, 0, w, 10);
      ctx.fillRect(0, h - 12, w, 12);
      ctx.fillStyle = '#9c1d29';
      ctx.fillRect(42, 42, 16, h - 84);
      ctx.fillStyle = '#f4f1e8';
      ctx.font = 'bold 88px Arial, sans-serif';
      ctx.fillText('NEXUS SPORTS', 82, 128);
      ctx.fillStyle = '#d8b26a';
      ctx.font = 'bold 32px Arial, sans-serif';
      ctx.fillText('RAKAN UTAMA BULUH FC  •  LIGA DIVISYEN 4', 84, 188);
    }, 0x0d1c33);

    const windowTex = makeCanvasTexture(1024, 512, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#12263f');
      g.addColorStop(0.55, '#1d3b5e');
      g.addColorStop(1, '#172c44');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // Opposite covered stand & floodlight glare
      ctx.fillStyle = '#090f18';
      ctx.fillRect(0, h * 0.50, w, h * 0.22);
      for (const fx of [140, 380, 640, 880]) {
        const flare = ctx.createRadialGradient(fx, h * 0.16, 6, fx, h * 0.16, 110);
        flare.addColorStop(0, 'rgba(255,246,214,0.95)');
        flare.addColorStop(1, 'rgba(255,246,214,0)');
        ctx.fillStyle = flare;
        ctx.fillRect(fx - 110, 0, 220, h * 0.42);
        ctx.fillStyle = '#263240';
        ctx.fillRect(fx - 4, h * 0.18, 8, h * 0.34);
        ctx.fillStyle = '#fff6de';
        ctx.fillRect(fx - 42, h * 0.13, 84, 28);
      }

      // Striped floodlit pitch perspective below window
      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = i % 2 ? '#2b8a45' : '#35a154';
        ctx.fillRect((i * w) / 10, h * 0.68, w / 10, h * 0.32);
      }
      ctx.strokeStyle = 'rgba(244,244,236,0.68)';
      ctx.lineWidth = 4;
      ctx.strokeRect(64, h * 0.72, w - 128, h * 0.26);
      ctx.beginPath();
      ctx.moveTo(w / 2, h * 0.72);
      ctx.lineTo(w / 2, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.86, 180, 42, 0, 0, Math.PI * 2);
      ctx.stroke();
    }, 0x0b1424);

    const artTex = makeCanvasTexture(512, 384, (ctx, w, h) => {
      ctx.fillStyle = '#10223a';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d8b26a';
      ctx.lineWidth = 10;
      ctx.strokeRect(22, 22, w - 44, h - 44);
      ctx.fillStyle = '#9c1d29';
      ctx.fillRect(38, 38, w - 76, 54);
      ctx.fillStyle = '#f4f1e8';
      ctx.font = 'bold 26px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('REKOD KEJUARAAN KELAB', w / 2, 74);
      ctx.font = 'bold 54px Georgia, serif';
      ctx.fillText('BULUH FC', w / 2, 168);
      ctx.fillStyle = '#d8b26a';
      ctx.font = 'bold 30px Georgia, serif';
      ctx.fillText('JUARA DIVISYEN 5', w / 2, 228);
      ctx.fillText('MUSIM 2026', w / 2, 276);
    }, 0x10223a);

    // Printed target sheet that rests on the blue dossier: a portrait page with
    // the season target in big type so the close-up close on the paper reads.
    const targetTex = makeCanvasTexture(512, 384, (ctx, w, h) => {
      ctx.fillStyle = '#f4f0e4';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#0d1c33';
      ctx.fillRect(0, 0, w, 64);
      ctx.fillStyle = '#f4f1e8';
      ctx.font = 'bold 28px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SASARAN MUSIM 2026', w / 2, 44);
      ctx.fillStyle = '#9c1d29';
      ctx.font = 'bold 86px Georgia, serif';
      ctx.fillText('DIVISYEN 3', w / 2, 182);
      ctx.fillStyle = '#d8b26a';
      ctx.fillRect(56, 212, w - 112, 6);
      ctx.fillStyle = '#1c1a16';
      ctx.font = 'bold 34px Arial, sans-serif';
      ctx.fillText('2 PASUKAN TERATAS NAIK', w / 2, 272);
      ctx.fillStyle = '#4a4338';
      ctx.font = '24px Arial, sans-serif';
      ctx.fillText('11 PERLAWANAN  •  BULUH FC', w / 2, 326);
    }, 0xf4f0e4);

    const wallSlatTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#221b15';
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 20) {
        ctx.fillStyle = x % 40 === 0 ? '#403124' : '#382a1e';
        ctx.fillRect(x, 0, 13, h);
      }
    }, 0x382a1e);
    wallSlatTex.wrapS = wallSlatTex.wrapT = THREE.RepeatWrapping;
          wallSlatTex.repeat.set(4, 1);

    return {
      floor: mat(0x272c37, 0.92),
      carpet: mat(0x32415a, 0.95),
      carpetBorder: mat(0xd8b26a, 0.65, 0.25),
      wall: new THREE.MeshStandardMaterial({ map: wallSlatTex, roughness: 0.82 }),
      wallLower: mat(0x181c24, 0.85),
      ceiling: mat(0xe6e1d5, 0.92),
      ceilingRecess: mat(0x22262e, 0.9),
      tableTop: mat(0x4a2e1c, 0.42, 0.06),
      tableInlay: mat(0x1c2026, 0.45, 0.4),
      tableLeg: mat(0x241810, 0.68),
      leather: mat(0x1b1e24, 0.52),
      leatherTrim: mat(0x4a3322, 0.65),
      chrome: mat(0xc2c8cf, 0.25, 0.8),
      paper: mat(0xf4f0e4, 0.92),
      folder: mat(0x1b365c, 0.75),
      folderRed: mat(0x941e28, 0.78),
      glass: mat(0xa8cde6, 0.15, 0.2, { transparent: true, opacity: 0.36, depthWrite: false }),
      alu: mat(0x8e959d, 0.4, 0.65),
      plant: mat(0x335e3a, 0.84),
      pot: mat(0x1b1f26, 0.7),
      gold: mat(0xd8b26a, 0.35, 0.55),
      sponsor: new THREE.MeshStandardMaterial({ map: sponsorTex, roughness: 0.6 }),
      windowView: new THREE.MeshBasicMaterial({ map: windowTex }),
      art: new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.65 }),
      target: new THREE.MeshStandardMaterial({ map: targetTex, roughness: 0.85 }),
      tube: new THREE.MeshBasicMaterial({ color: 0xfff2d6 }),
      amberGlow: new THREE.MeshBasicMaterial({ color: 0xffd591 }),
    };
  }

  _chair(parent, x, z, rotY, isHead = false) {
    const m = this._m;
    const c = new THREE.Group();
    c.position.set(x, 0, z);
    c.rotation.y = rotY;
    const backH = isHead ? 0.88 : 0.76;
    box(c, [0.62, 0.10, 0.58], m.leather, 0, 0.48, 0, true);
    box(c, [0.60, backH, 0.09], m.leather, 0, 0.52 + backH / 2, -0.27, true, [-0.06, 0, 0]);
    for (const sx of [-0.305, 0.305]) {
      box(c, [0.022, backH - 0.04, 0.10], m.chrome, sx, 0.52 + backH / 2, -0.27, false, [-0.06, 0, 0]);
      box(c, [0.055, 0.035, 0.42], m.leatherTrim, sx, 0.66, 0.01);
      cyl(c, 0.015, 0.015, 0.18, m.chrome, sx, 0.57, 0.14, 8);
      cyl(c, 0.015, 0.015, 0.18, m.chrome, sx, 0.57, -0.14, 8);
    }
    cyl(c, 0.035, 0.035, 0.38, m.chrome, 0, 0.24, 0, 10);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      box(c, [0.045, 0.032, 0.32], m.chrome, Math.sin(a) * 0.16, 0.05, Math.cos(a) * 0.16, false, [0, a, 0]);
    }
    parent.add(c);
  }

  _build() {
    const m = this._m, g = this.group;

    // Dark slate floor + tailored navy/gold inset boardroom carpet
    box(g, [14, 0.12, 9], m.floor, 0, -0.06, 0);
    box(g, [6.4, 0.016, 6.8], m.carpet, 0, 0.01, -0.8);
    for (const cx of [-3.22, 3.22]) box(g, [0.03, 0.018, 6.84], m.carpetBorder, cx, 0.011, -0.8);
    for (const cz of [-4.22, 2.62]) box(g, [6.46, 0.018, 0.03], m.carpetBorder, 0, 0.011, cz);

    // Cutaway single-sided walls & ceiling
    panel(g, 14, 3.6, m.wall, 0, 1.8, -4.5);
    panel(g, 14, 3.6, m.wall, 0, 1.8, 4.5, 0, Math.PI);
    panel(g, 9, 3.6, m.wall, -7, 1.8, 0, 0, Math.PI / 2);
    panel(g, 9, 3.6, m.wall, 7, 1.8, 0, 0, -Math.PI / 2);
    panel(g, 14, 9, m.ceiling, 0, 3.62, 0, Math.PI / 2, 0);

    box(g, [14, 1.02, 0.03], m.wallLower, 0, 0.51, -4.46);
    box(g, [0.03, 1.02, 9], m.wallLower, -6.96, 0.51, 0);
    box(g, [0.03, 1.02, 9], m.wallLower, 6.96, 0.51, 0);
    for (const x of [-6.95, 6.95]) box(g, [0.04, 0.025, 9], m.gold, x, 1.03, 0);

    // Panoramic Night Window Overlooking the Floodlit Stadium Bowl
    panel(g, 6.6, 2.24, m.windowView, -2.6, 2.06, -4.46);
    box(g, [6.6, 2.24, 0.02], m.glass, -2.6, 2.06, -4.43);
    box(g, [6.95, 0.12, 0.22], m.alu, -2.6, 3.22, -4.40);
    box(g, [6.95, 0.08, 0.28], m.alu, -2.6, 0.92, -4.38, true);
    for (const wx of [-5.92, -4.26, -2.6, -0.94, 0.72]) {
      box(g, [0.07, 2.30, 0.14], m.alu, wx, 2.06, -4.40);
    }

    // Backlit NEXUS SPORTS Sponsor Feature Wall (x = -6.92) & Framed Club Honours (x = +6.92)
    box(g, [0.03, 1.66, 5.72], m.amberGlow, -6.95, 2.25, -0.4);
    box(g, [0.06, 1.56, 5.60], m.sponsor, -6.91, 2.25, -0.4, true);

    for (const az of [-2.2, -0.2, 1.8]) {
      box(g, [0.06, 1.22, 1.58], m.gold, 6.93, 2.25, az);
      box(g, [0.05, 1.14, 1.50], m.art, 6.91, 2.25, az, true);
    }

    // Double Entrance Doors in Back-Right Corner (near 'By the door' mark [5.2, 3.2])
    box(g, [1.68, 2.48, 0.08], m.alu, 5.6, 1.24, 4.45);
    for (const dx of [5.20, 6.00]) {
      box(g, [0.76, 2.38, 0.05], m.tableTop, dx, 1.19, 4.43);
      cyl(g, 0.014, 0.014, 0.36, m.chrome, dx + (dx < 5.6 ? 0.28 : -0.28), 1.12, 4.39, 8);
    }

    // Executive Conference Table with Center Chrome/Slate Power & Mic Console Strip
    box(g, [1.78, 0.075, 4.86], m.tableTop, 0, 0.78, -0.9, true);
    box(g, [1.80, 0.02, 4.88], m.chrome, 0, 0.74, -0.9);
    box(g, [0.24, 0.015, 3.40], m.tableInlay, 0, 0.82, -0.9); // Center AV cable hatch
    for (const pz of [-2.55, 0.75]) {
      box(g, [0.58, 0.68, 0.32], m.tableLeg, 0, 0.36, pz, true);
      box(g, [0.96, 0.04, 0.54], m.chrome, 0, 0.02, pz);
    }

    // Tabletop Props: Contract Dossiers, Printed Target Sheet, Chairman Nameplate, Carafe, Glasses & Conference Mic Pods
    box(g, [0.34, 0.026, 0.25], m.folder, -0.44, 0.83, -2.55, true, [0, 0.10, 0]);
    box(g, [0.29, 0.008, 0.22], m.paper, -0.42, 0.848, -2.52, false, [0, 0.10, 0]);
    box(g, [0.27, 0.006, 0.205], m.target, -0.42, 0.855, -2.52, false, [0, 0.10, 0]);
    box(g, [0.32, 0.026, 0.24], m.folderRed, 0.46, 0.83, -1.75, true, [0, -0.08, 0]);
    box(g, [0.30, 0.022, 0.22], m.paper, -0.42, 0.83, -0.25, false, [0, 0.06, 0]);
    box(g, [0.42, 0.075, 0.09], m.gold, 0, 0.85, -3.12, true, [0.2, 0, 0]);
    for (const mz of [-2.0, -0.9, 0.2]) {
      cyl(g, 0.055, 0.065, 0.02, m.chrome, 0, 0.83, mz, 6); // Starfish conference speakerphone pods
    }
    for (const [bx, bz] of [[-0.54, -1.05], [0.56, 0.05], [-0.52, 0.55], [0.52, -2.85]]) {
      cyl(g, 0.034, 0.032, 0.11, m.glass, bx, 0.875, bz, 12, true);
    }
    cyl(g, 0.05, 0.08, 0.25, m.glass, 0.58, 0.945, -1.15, 14, true); // Glass water carafe

    // Chairs: Head Chair + Side Chairs (carefully spaced around Left/Right marks at z = -1.1 & z = 0.6!)
    this._chair(g, 0, -3.72, 0, true);
    for (const cz of [-2.35, -1.22, -0.15, 0.95]) {
      this._chair(g, -1.45, cz, Math.PI / 2);
      this._chair(g, 1.45, cz, -Math.PI / 2);
    }

    // Hospitality Credenza (Espresso Machine, Cups, Divisyen 5 Trophy) + Planters
    box(g, [0.56, 0.86, 2.65], m.tableLeg, 5.85, 0.43, -3.1, true);
    box(g, [0.60, 0.04, 2.72], m.tableTop, 5.85, 0.88, -3.1);
    box(g, [0.34, 0.32, 0.36], m.tableInlay, 5.82, 1.06, -3.85, true); // Espresso machine
    cyl(g, 0.08, 0.09, 0.24, m.chrome, 5.82, 1.02, -3.35, 12, true);
    for (let i = 0; i < 4; i++) {
      cyl(g, 0.038, 0.034, 0.08, m.paper, 5.78, 0.94, -2.95 + i * 0.18, 10);
    }
    // Divisyen 5 Champions Silverware on credenza end
    cyl(g, 0.09, 0.11, 0.05, m.tableLeg, 5.82, 0.925, -2.05, 14);
    cyl(g, 0.10, 0.045, 0.22, m.gold, 5.82, 1.08, -2.05, 16, true);

    for (const [px, pz] of [[-6.25, -3.85], [6.35, -1.1]]) {
      cyl(g, 0.24, 0.19, 0.46, m.pot, px, 0.23, pz, 16, true);
      cyl(g, 0.25, 0.25, 0.03, m.gold, px, 0.45, pz, 16);
      for (let i = 0; i < 9; i++) {
        const a = i * 1.8;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), m.plant);
        leaf.position.set(px + Math.cos(a) * 0.18, 0.68 + (i % 3) * 0.22, pz + Math.sin(a) * 0.18);
        leaf.scale.set(0.45, 1.38, 0.45);
        leaf.rotation.z = Math.sin(i) * 0.48;
        leaf.castShadow = true;
        g.add(leaf);
      }
    }

    // Suspended Architectural Linear Pendant over Conference Table + Recessed Perimeter Downlights
    for (const sz of [-2.4, 0.6]) cyl(g, 0.008, 0.008, 0.56, m.chrome, 0, 3.34, sz, 6);
    box(g, [0.22, 0.07, 3.9], m.tableInlay, 0, 3.04, -0.9, true);
    box(g, [0.16, 0.02, 3.8], m.tube, 0, 3.00, -0.9);
    box(g, [0.23, 0.015, 3.92], m.gold, 0, 3.08, -0.9);

    for (const lz of [-2.6, -0.9, 0.8, 3.0]) {
      const light = new THREE.PointLight(0xffe7c2, this._night ? 3.4 : 6.6, 11, 2);
      light.position.set(0, 2.92, lz);
      g.add(light);
    }
    for (const [lx, lz] of [[-4.2, -1.2], [4.2, -1.2], [-4.2, 2.2], [4.2, 2.2]]) {
      box(g, [0.18, 0.02, 1.4], m.tube, lx, 3.59, lz);
    }

    g.add(new THREE.AmbientLight(0xf2e9d8, this._night ? 0.24 : 0.52));
    g.add(new THREE.HemisphereLight(0xdce6f2, 0x4a4034, this._night ? 0.36 : 0.82));
    const key = new THREE.DirectionalLight(0xfff0d8, this._night ? 0.8 : 1.75);
    key.position.set(4, 8, 7);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -10;
    key.shadow.camera.right = 10;
    key.shadow.camera.top = 10;
    key.shadow.camera.bottom = -10;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 32;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.025;
    g.add(key);

    const windowSpill = new THREE.PointLight(0x9ec4ff, this._night ? 17 : 12, 11, 2);
    windowSpill.position.set(-2.6, 2.2, -3.85);
    g.add(windowSpill);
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
