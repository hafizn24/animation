import * as THREE from 'three';
import { mat, box, cyl, panel, makeCanvasTexture } from './_kit.js';

// Post-match press conference room (BULUH FC x NEXUS SPORTS).
// Tension-framed step-and-repeat sponsor backdrop with arm spotlights, draped
// head table with club front banner, broadcast mics with foam windscreens &
// NEXUS/TV flags, isotonic bottles, reporter notebooks/recorders, acoustic
// timber wall slats, ENG broadcast cameras with red REC tally lights, and
// softbox studio key stands.

export class PressRoomApp {
  constructor(scene = null, opts = {}) {
    this.group = new THREE.Group();
    this.group.name = 'PressRoom';
    this._opts = opts;
    this.ambience = { background: 0x080c12, fog: null };

    this.shots = [
      { name: 'Wide — from the back', position: [0, 2.4, 6.8], target: [0, 1.25, -2.0], fov: 46 },
      { name: 'Medium — speaker', position: [0.5, 1.55, 0.6], target: [0, 1.28, -2.8], fov: 40 },
      { name: 'Close — speaker', position: [-0.4, 1.5, -0.9], target: [0, 1.3, -2.95], fov: 38 },
      { name: 'Reverse — from the stage', position: [2.2, 1.8, -2.9], target: [0, 1.2, 1.8], fov: 46 },
      { name: 'Side — across the room', position: [4.2, 1.7, 2.2], target: [0, 1.25, -2.0], fov: 44 },
    ];

    this.marks = [
      { name: 'Podium centre', position: [0, -3.0], rotationY: 0 },
      { name: 'Podium left', position: [-1.35, -3.0], rotationY: 0 },
      { name: 'Podium right', position: [1.35, -3.0], rotationY: 0 },
      { name: 'Press row', position: [0, 1.2], rotationY: Math.PI },
      { name: 'Side aisle', position: [3.6, 0.6], rotationY: -0.8 },
      { name: 'Second row', position: [-1.6, 2.6], rotationY: Math.PI },
    ];

    this._m = this._createMaterials();
    this._build();
    if (scene) this.mount(scene);
  }

  _createMaterials() {
    // True step-and-repeat media backdrop so every close/medium crop reads authentically
    const backdropTex = makeCanvasTexture(1024, 512, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#0f2347');
      g.addColorStop(1, '#09162e');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#d8b26a';
      ctx.fillRect(0, 0, w, 14);
      ctx.fillRect(0, 68, w, 4);
      ctx.fillRect(0, h - 16, w, 16);

      ctx.fillStyle = '#9c1d29';
      ctx.fillRect(0, 14, w, 54);
      ctx.fillStyle = '#f6f2e8';
      ctx.font = 'bold 26px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SIDANG MEDIA RASMI  •  BULUH FC  ×  NEXUS SPORTS  •  POST-MATCH PRESS', w / 2, 50);

      // Step-and-repeat sponsor logo grid
      const cols = 4, rows = 4;
      const cw = w / cols, ch = (h - 104) / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cx = (c + 0.5) * cw;
          const cy = 96 + (r + 0.5) * ch;
          const isClub = (r + c) % 2 === 0;
          ctx.fillStyle = isClub ? '#9c1d29' : '#183668';
          ctx.fillRect(cx - 98, cy - 28, 196, 54);
          ctx.strokeStyle = '#d8b26a';
          ctx.lineWidth = 2.5;
          ctx.strokeRect(cx - 98, cy - 28, 196, 54);
          ctx.fillStyle = isClub ? '#ffffff' : '#ebd086';
          ctx.font = 'bold 24px Arial, sans-serif';
          ctx.fillText(isClub ? 'BULUH FC' : 'NEXUS SPORTS', cx, cy + 8);
        }
      }
    }, 0x0f2347);

    const tableBannerTex = makeCanvasTexture(512, 128, (ctx, w, h) => {
      ctx.fillStyle = '#0e1f3d';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d8b26a';
      ctx.lineWidth = 6;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#f4efe4';
      ctx.font = 'bold 40px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BULUH FC  •  SIDANG MEDIA', w / 2, 76);
    }, 0x0e1f3d);

    const wallTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#161b23';
      ctx.fillRect(0, 0, w, h);
      // Acoustic vertical slat pattern on upper wall
      ctx.fillStyle = '#242933';
      for (let x = 0; x < w; x += 24) {
        ctx.fillRect(x, 0, 14, h * 0.68);
      }
      ctx.fillStyle = '#11151c';
      ctx.fillRect(0, h * 0.68, w, h * 0.32);
    }, 0x161b23);
    wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping;
    wallTex.repeat.set(3, 1);

    return {
      floor: mat(0x181d26, 0.94),
      stageRug: mat(0x6e1a22, 0.95),
      wall: new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.88 }),
      ceiling: mat(0x101319, 0.94),
      backdrop: new THREE.MeshStandardMaterial({ map: backdropTex, roughness: 0.65 }),
      tableBanner: new THREE.MeshStandardMaterial({ map: tableBannerTex, roughness: 0.75 }),
      cloth: mat(0x112244, 0.90),
      clothTrim: mat(0xd8b26a, 0.55, 0.25),
      mic: mat(0x191b20, 0.55, 0.2),
      micFoamRed: mat(0xa82028, 0.92),
      micFoamBlue: mat(0x1e4d94, 0.92),
      micCubeGold: mat(0xd8b26a, 0.5),
      chair: mat(0x21252e, 0.78),
      chairPad: mat(0x2a3140, 0.82),
      chairLeg: mat(0x7c838c, 0.45, 0.6),
      bottle: new THREE.MeshStandardMaterial({ color: 0xcfe8f5, roughness: 0.2, transparent: true, opacity: 0.72 }),
      bottleLabel: mat(0x1d4d8c, 0.6),
      nameplate: mat(0xf4f0e6, 0.4),
      desk: mat(0x323740, 0.7),
      tri: mat(0x22262e, 0.5, 0.4),
      camera: mat(0x15181e, 0.55, 0.2),
      lensGlass: mat(0x0b1628, 0.15, 0.8),
      recLed: new THREE.MeshBasicMaterial({ color: 0xff2a2a }),
      lcdGlow: new THREE.MeshBasicMaterial({ color: 0x56b4e9 }),
      lamp: mat(0xfff6dd, 0.35, 0.1, { emissive: 0xfff0c8, emissiveIntensity: 0.95 }),
      tube: new THREE.MeshBasicMaterial({ color: 0xfff4da }),
      truss: mat(0x787e87, 0.4, 0.6),
    };
  }

  _pressChair(parent, x, z, rotY, m, withTablet = false) {
    const c = new THREE.Group();
    c.position.set(x, 0, z);
    c.rotation.y = rotY;
    box(c, [0.50, 0.06, 0.46], m.chairPad, 0, 0.45, 0, true);
    box(c, [0.48, 0.40, 0.05], m.chairPad, 0, 0.70, -0.21, true);
    for (const [lx, lz] of [[-0.21, -0.19], [0.21, -0.19], [-0.21, 0.19], [0.21, 0.19]]) {
      cyl(c, 0.014, 0.014, 0.45, m.chairLeg, lx, 0.225, lz, 6);
    }
    if (withTablet) {
      // Folding writing arm + journalist notepad
      box(c, [0.24, 0.02, 0.34], m.desk, 0.22, 0.64, 0.08);
      box(c, [0.16, 0.01, 0.22], m.nameplate, 0.22, 0.655, 0.09, false, [0, 0.08, 0]);
    }
    parent.add(c);
  }

  _tripodCam(parent, x, z, rotY, m) {
    const c = new THREE.Group();
    c.position.set(x, 0, z);
    c.rotation.y = rotY;
    cyl(c, 0.032, 0.038, 1.30, m.tri, 0, 1.22, 0, 8);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const leg = box(c, [0.035, 1.38, 0.035], m.tri, Math.sin(a) * 0.24, 0.62, Math.cos(a) * 0.24, true);
      leg.rotation.set(Math.cos(a) * 0.34, 0, -Math.sin(a) * 0.34);
    }
    // Broadcast ENG body, top carry handle, shotgun mic, matte box, LCD monitor & red REC tally
    box(c, [0.28, 0.24, 0.48], m.camera, 0, 1.98, 0, true);
    box(c, [0.06, 0.06, 0.28], m.camera, 0, 2.13, -0.02);
    cyl(c, 0.018, 0.018, 0.26, m.mic, 0.11, 2.13, 0.14, 8, false, [Math.PI / 2, 0, 0]);
    cyl(c, 0.10, 0.11, 0.18, m.camera, 0, 1.98, 0.31, 14, false, [Math.PI / 2, 0, 0]);
    box(c, [0.24, 0.18, 0.06], m.camera, 0, 1.98, 0.42); // Matte box hood
    cyl(c, 0.075, 0.075, 0.02, m.lensGlass, 0, 1.98, 0.43, 14, false, [Math.PI / 2, 0, 0]);
    box(c, [0.14, 0.09, 0.015], m.lcdGlow, -0.22, 2.02, -0.08, false, [0, -0.35, 0]); // Flip-out LCD
    box(c, [0.035, 0.02, 0.02], m.recLed, 0, 2.09, 0.43); // Tally light
    parent.add(c);
  }

  _build() {
    const m = this._m, g = this.group;

    // Room shell + red stage carpet runner (thin so character feet stay grounded at y=0)
    box(g, [12, 0.12, 8.5], m.floor, 0, -0.06, 0);
    box(g, [7.8, 0.012, 2.3], m.stageRug, 0, 0.006, -2.55);

    panel(g, 12, 3.4, m.wall, 0, 1.7, -3.6);
    panel(g, 12, 3.4, m.wall, 0, 1.7, 4.8, 0, Math.PI);
    panel(g, 8.5, 3.4, m.wall, -6, 1.7, 0, 0, Math.PI / 2);
    panel(g, 8.5, 3.4, m.wall, 6, 1.7, 0, 0, -Math.PI / 2);
    panel(g, 12, 8.5, m.ceiling, 0, 3.4, 0, Math.PI / 2, 0);

    // Tension-framed Sponsor Backdrop + Overhead Arm Spotlights + PA Speakers
    box(g, [8.8, 2.95, 0.08], m.truss, 0, 1.56, -3.53);
    panel(g, 8.64, 2.82, m.backdrop, 0, 1.56, -3.48);
    for (const ax of [-3.0, -1.0, 1.0, 3.0]) {
      box(g, [0.04, 0.04, 0.42], m.truss, ax, 3.04, -3.32);
      box(g, [0.18, 0.06, 0.12], m.lamp, ax, 3.01, -3.14, false, [0.45, 0, 0]);
    }
    // PA speaker columns flanking the stage
    for (const sx of [-4.9, 4.9]) {
      cyl(g, 0.022, 0.026, 1.45, m.tri, sx, 0.725, -3.1, 8);
      box(g, [0.36, 0.58, 0.30], m.camera, sx, 1.68, -3.1, true, [0, sx < 0 ? 0.25 : -0.25, 0]);
    }

    // Draped Head Table with Tailored Pleats & Printed Club Front Banner
    box(g, [4.5, 0.06, 0.92], m.desk, 0, 0.78, -1.95, true);
    box(g, [4.54, 0.78, 0.04], m.cloth, 0, 0.39, -1.49, true);
    panel(g, 2.35, 0.56, m.tableBanner, 0, 0.44, -1.465);
    for (const px of [-2.25, 2.25]) {
      box(g, [0.04, 0.78, 0.92], m.cloth, px, 0.39, -1.95);
    }
    box(g, [4.56, 0.025, 0.94], m.clothTrim, 0, 0.805, -1.95);

    // Three Podium Speaker Chairs (positioned at z=-2.58 so Podium marks at z=-3.0 stand clearly behind/beside)
    for (const cx of [-1.35, 0, 1.35]) {
      const c = new THREE.Group();
      c.position.set(cx, 0, -2.55);
      box(c, [0.56, 0.09, 0.52], m.chairPad, 0, 0.47, 0, true);
      box(c, [0.54, 0.68, 0.08], m.chairPad, 0, 0.86, -0.24, true);
      for (const sx of [-0.25, 0.25]) {
        for (const sz of [-0.22, 0.22]) cyl(c, 0.016, 0.016, 0.45, m.chairLeg, sx, 0.225, sz, 6);
      }
      g.add(c);
    }

    // Cluster of Broadcast Microphones (with NEXUS/TV cubes & foam windscreens), Bottles & Digital Recorders
    const micConfigs = [
      [-1.25, 0.18, m.micFoamRed, m.micCubeGold],
      [-0.32, -0.12, m.micFoamBlue, m.nameplate],
      [0.12, 0.08, m.micFoamRed, m.micCubeGold],
      [0.42, -0.15, m.mic, m.micFoamBlue],
      [1.22, -0.16, m.micFoamBlue, m.micCubeGold],
    ];
    for (const [mx, rot, foamMat, cubeMat] of micConfigs) {
      const mic = new THREE.Group();
      mic.position.set(mx, 0.81, -1.82);
      mic.rotation.y = rot;
      cyl(mic, 0.07, 0.08, 0.022, m.mic, 0, 0.011, 0, 12); // Weighted desk base
      cyl(mic, 0.009, 0.011, 0.28, m.mic, 0, 0.15, 0.04, 8, false, [-0.32, 0, 0]);
      box(mic, [0.058, 0.052, 0.058], cubeMat, 0, 0.27, 0.085, true, [-0.32, 0, 0]); // TV mic flag cube
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), foamMat);
      head.scale.y = 1.25;
      head.position.set(0, 0.325, 0.105);
      mic.add(head);
      g.add(mic);
    }

    // Journalists' handheld voice recorders & water bottles + tented nameplates
    for (const rx of [-0.12, 0.26]) {
      box(g, [0.045, 0.018, 0.11], m.camera, rx, 0.82, -1.64, false, [0, 0.2, 0]);
    }
    for (const bx of [-1.78, -0.68, 0.78, 1.78]) {
      cyl(g, 0.032, 0.035, 0.19, m.bottle, bx, 0.905, -1.72, 10, true);
      cyl(g, 0.0355, 0.0355, 0.055, m.bottleLabel, bx, 0.89, -1.72, 10);
      cyl(g, 0.018, 0.018, 0.026, m.bottleLabel, bx, 1.01, -1.72, 8);
    }
    for (const nx of [-1.35, 0, 1.35]) {
      box(g, [0.38, 0.08, 0.08], m.nameplate, nx, 0.85, -1.60, true, [0.28, 0, 0]);
    }

    // Press Seating Rows (leaving Press row [0, 1.2] & Second row [-1.6, 2.6] open for characters!)
    const pressSeats = [
      [-2.1, 1.15], [-0.95, 1.15], [0.95, 1.15], [2.1, 1.15],
      [-2.4, 2.35], [-0.65, 2.35], [0.65, 2.35], [1.95, 2.35],
      [-1.8, 3.50], [-0.5, 3.50], [0.8, 3.50], [2.1, 3.50],
    ];
    pressSeats.forEach(([px, pz], idx) => {
      this._pressChair(g, px, pz, Math.PI, m, idx % 2 === 0);
    });

    this._tripodCam(g, -3.65, 2.65, 0.36, m);
    this._tripodCam(g, 3.65, 2.85, -0.36, m);

    // Softbox Studio Key Stands + Ceiling Tube Grid
    for (const [lx, lz, yaw] of [[-4.4, -0.9, -0.55], [4.4, -0.9, 0.55]]) {
      cyl(g, 0.026, 0.03, 2.65, m.truss, lx, 1.325, lz, 8);
      const softbox = new THREE.Group();
      softbox.position.set(lx, 2.68, lz);
      softbox.rotation.set(0.35, yaw, 0);
      box(softbox, [0.68, 0.48, 0.22], m.camera, 0, 0, 0, true);
      box(softbox, [0.62, 0.42, 0.02], m.lamp, 0, 0, -0.115);
      g.add(softbox);
    }

    for (const lz of [-2.4, -0.2, 2.1]) {
      for (const lx of [-2.8, 2.8]) {
        box(g, [1.5, 0.04, 0.16], m.tube, lx, 3.36, lz);
      }
      const pt = new THREE.PointLight(0xfff1dc, 5.2, 10.5, 2);
      pt.position.set(0, 3.2, lz);
      g.add(pt);
    }

    const stageKey = new THREE.SpotLight(0xfffaf0, 16, 12, 0.65, 0.52, 1.4);
    stageKey.position.set(0, 3.3, 0.4);
    stageKey.target.position.set(0, 1.15, -2.2);
    stageKey.castShadow = true;
    stageKey.shadow.mapSize.set(1024, 1024);
    g.add(stageKey, stageKey.target);

    g.add(new THREE.AmbientLight(0xe4ebf5, 0.44));
    g.add(new THREE.HemisphereLight(0xd2e0f5, 0x1e242e, 0.78));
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
