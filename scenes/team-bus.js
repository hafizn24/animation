import * as THREE from 'three';
import { mat, box, cyl, panel, makeCanvasTexture } from './_kit.js';

// Buluh FC away-trip charter bus interior (2.7 m wide, 2.5 m high, 11 m long).
// Patterned coach seats with winged headrests & aisle grab handles, pleated
// maroon pillar curtains, overhead AC/reading-light pods, stowed kit duffles
// & Igloo cooler, digital front clock, illuminated dashboard binnacle, and
// night expressway headlights outside the windows and front windscreen.

export class TeamBusApp {
  constructor(scene = null, opts = {}) {
    this.group = new THREE.Group();
    this.group.name = 'TeamBus';
    this._opts = opts;
    this.ambience = { background: 0x080e16, fog: null };

    this.shots = [
      { name: 'Down the aisle', position: [0, 1.82, 5.1], target: [0, 1.15, -2.4], fov: 52 },
      { name: 'Aisle low', position: [0, 1.05, 3.6], target: [0, 1.25, -3.2], fov: 44 },
      { name: 'Seat row', position: [0.95, 1.55, 3.3], target: [-0.25, 1.2, 0.4], fov: 42 },
      { name: 'From the front', position: [0.15, 1.7, -4.4], target: [0, 1.2, 1.9], fov: 46 },
      { name: 'Wide rear', position: [-0.85, 2.02, 4.8], target: [0.3, 1.1, -2.0], fov: 48 },
    ];

    this.marks = [
      { name: 'Aisle front', position: [0, -2.4], rotationY: 0 },
      { name: 'Aisle mid', position: [0, 0.6], rotationY: 0 },
      { name: 'Aisle back', position: [0, 3.3], rotationY: 0 },
      { name: 'Seat left', position: [-0.82, 1.5], rotationY: 0 },
      { name: 'Seat right', position: [0.82, 1.5], rotationY: 0 },
      { name: 'Driver', position: [0.72, -4.7], rotationY: Math.PI },
    ];

    this._m = this._createMaterials();
    this._build();
    if (scene) this.mount(scene);
  }

  _createMaterials() {
    const windowTex = makeCanvasTexture(1024, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#060d1a');
      g.addColorStop(0.58, '#0f2036');
      g.addColorStop(1, '#090e15');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // Distant tree-line silhouette & expressway asphalt
      ctx.fillStyle = '#070d16';
      ctx.fillRect(0, h * 0.64, w, h * 0.36);

      // Sodium highway bokeh streaks & tail-lights
      for (let i = 0; i < 18; i++) {
        const x = (i * 67 + 15) % w;
        const y = h * (0.26 + ((i * 31) % 32) / 100);
        const isRed = i % 5 === 0;
        const glow = ctx.createLinearGradient(x, y, x + 82, y);
        glow.addColorStop(0, isRed ? 'rgba(255,75,65,0.85)' : 'rgba(255,202,115,0.92)');
        glow.addColorStop(1, 'rgba(255,202,115,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(x, y - 4, 85, 9);
      }
      ctx.strokeStyle = 'rgba(240,224,175,0.42)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 165, h * 0.94);
        ctx.lineTo(i * 165 + 68, h * 0.78);
        ctx.stroke();
      }
    }, 0x101d30);

    // Patterned Malaysian express-coach moquette seat fabric
    const seatTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#1b355c';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(217, 164, 65, 0.24)';
      ctx.lineWidth = 3;
      for (let y = 16; y < h; y += 32) {
        for (let x = 16; x < w; x += 32) {
          ctx.strokeRect(x - 6, y - 6, 12, 12);
        }
      }
      ctx.fillStyle = 'rgba(175, 34, 44, 0.35)';
      ctx.fillRect(22, 0, 10, h);
      ctx.fillRect(w - 32, 0, 10, h);
    }, 0x1b355c);

    const signTex = makeCanvasTexture(512, 128, (ctx, w, h) => {
      ctx.fillStyle = '#101f36';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d8b26a';
      ctx.lineWidth = 5;
      ctx.strokeRect(6, 6, w - 12, h - 12);
      ctx.fillStyle = '#f4efe4';
      ctx.font = 'bold 38px Arial, sans-serif';
      ctx.fillText('BULUH FC · BAS PERSIARAN', 26, 56);
      ctx.fillStyle = '#ff5252';
      ctx.font = 'bold 28px monospace';
      ctx.fillText('22:48   •   KEUTAMAAN KESELAMATAN', 28, 98);
    }, 0x101f36);

    const dashTex = makeCanvasTexture(512, 128, (ctx, w, h) => {
      ctx.fillStyle = '#0d131a';
      ctx.fillRect(0, 0, w, h);
      for (const cx of [110, 220, 340]) {
        ctx.strokeStyle = '#4ad2f5';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(cx, 68, 38, Math.PI * 0.8, Math.PI * 2.2);
        ctx.stroke();
        ctx.strokeStyle = '#ff5c4d';
        ctx.beginPath();
        ctx.moveTo(cx, 68);
        ctx.lineTo(cx + 22, 46);
        ctx.stroke();
      }
      ctx.fillStyle = '#38d996';
      ctx.fillRect(410, 38, 72, 48);
    }, 0x0d131a);

    return {
      floor: mat(0x181b20, 0.92),
      aisle: mat(0x272b33, 0.88),
      aisleStrip: new THREE.MeshBasicMaterial({ color: 0xffb85c }),
      wall: mat(0xcbc5b6, 0.88),
      wallLow: mat(0x243347, 0.86),
      ceiling: mat(0xd8d3c6, 0.92),
      rack: mat(0x3f454e, 0.65, 0.35),
      rackLip: mat(0x8e959e, 0.4, 0.6),
      seat: new THREE.MeshStandardMaterial({ map: seatTex, roughness: 0.85 }),
      seatEdge: mat(0x142542, 0.82),
      antimacassar: mat(0xf2efe6, 0.9),
      seatFrame: mat(0x202329, 0.55, 0.45),
      curtain: mat(0x7c1b24, 0.92),
      curtainTie: mat(0xd8b26a, 0.75),
      windowView: new THREE.MeshBasicMaterial({ map: windowTex }),
      sign: new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.7 }),
      dashCluster: new THREE.MeshBasicMaterial({ map: dashTex }),
      trim: mat(0x90979f, 0.42, 0.58),
      lamp: new THREE.MeshBasicMaterial({ color: 0xffefd2 }),
      readingSpot: new THREE.MeshBasicMaterial({ color: 0xffe0a6 }),
      wheel: mat(0x16181c, 0.72),
      bagRed: mat(0x9c1e28, 0.88),
      bagNavy: mat(0x25354d, 0.9),
      cooler: mat(0xd95824, 0.68),
    };
  }

  _build() {
    const m = this._m, g = this.group;
    const W = 2.7, H = 2.5, LEN = 11;

    // Floor, ribbed central aisle with recessed amber edge strips, ceiling & walls
    box(g, [W, 0.1, LEN], m.floor, 0, -0.05, 0);
    box(g, [0.76, 0.018, LEN - 0.5], m.aisle, 0, 0.014, 0.2);
    for (const ax of [-0.39, 0.39]) {
      box(g, [0.015, 0.02, LEN - 1.4], m.aisleStrip, ax, 0.016, 0.3);
    }
    panel(g, W, LEN, m.ceiling, 0, H, 0, Math.PI / 2, 0);

    for (const sx of [-1, 1]) {
      box(g, [0.06, 0.94, LEN], m.wallLow, sx * (W / 2), 0.47, 0);
      panel(g, LEN, 1.06, m.windowView, sx * (W / 2 - 0.01), 1.47, 0, 0, sx < 0 ? Math.PI / 2 : -Math.PI / 2);
      box(g, [0.06, 0.50, LEN], m.wall, sx * (W / 2), 2.25, 0);

      // Window pillars + pleated maroon curtains gathered at every bay!
      for (let z = -4.8; z <= 4.9; z += 1.38) {
        box(g, [0.07, 1.08, 0.08], m.trim, sx * (W / 2 - 0.02), 1.47, z);
        box(g, [0.05, 1.02, 0.18], m.curtain, sx * (W / 2 - 0.04), 1.47, z + 0.08, true);
        box(g, [0.06, 0.03, 0.19], m.curtainTie, sx * (W / 2 - 0.04), 1.32, z + 0.08);
      }

      // Overhead parcel rack with brushed-aluminium safety lip & AC/reading-light pods
      box(g, [0.46, 0.04, LEN - 1.1], m.rack, sx * (W / 2 - 0.23), 2.00, 0.2, true);
      cyl(g, 0.016, 0.016, LEN - 1.1, m.rackLip, sx * (W / 2 - 0.46), 2.06, 0.2, 8, false, [Math.PI / 2, 0, 0]);
      for (let z = -4.2; z <= 4.6; z += 1.2) {
        box(g, [0.035, 0.36, 0.035], m.trim, sx * (W / 2 - 0.44), 2.22, z);
        // Individual passenger AC nozzle & warm reading light pod under rack
        box(g, [0.22, 0.02, 0.14], m.seatFrame, sx * (W / 2 - 0.24), 1.975, z);
        cyl(g, 0.02, 0.02, 0.01, m.readingSpot, sx * (W / 2 - 0.20), 1.965, z, 8);
      }
    }

    // Rear bulkhead wall with back bench & tinted rear window
    box(g, [W, H, 0.08], m.wall, 0, H / 2, 5.48);
    box(g, [1.8, 0.68, 0.05], m.seatFrame, 0, 1.62, 5.43);

    // Coach Seat Rows: sculpted cushions, winged headrests, white antimacassar cloths & grab handles
    for (const sz of [-3.4, -2.2, -1.0, 0.2, 1.4, 2.6, 3.8]) {
      for (const sx of [-1, 1]) {
        const pair = new THREE.Group();
        pair.position.set(sx * 0.86, 0, sz);

        // Shared steel under-frame
        for (const lx of [-0.24, 0.22]) {
          box(pair, [0.04, 0.38, 0.05], m.seatFrame, lx, 0.19, 0.02);
        }
        // Dual individual coach seats side-by-side in each pair
        for (const ox of [-0.21, 0.21]) {
          box(pair, [0.40, 0.12, 0.50], m.seat, ox, 0.44, 0.02, true);
          box(pair, [0.39, 0.72, 0.10], m.seat, ox, 0.86, -0.22, true, [0.10, 0, 0]);
          // White headrest cover cloth + side wings
          box(pair, [0.34, 0.18, 0.11], m.antimacassar, ox, 1.18, -0.25, false, [0.10, 0, 0]);
          for (const wx of [-0.17, 0.17]) {
            box(pair, [0.05, 0.20, 0.12], m.seatEdge, ox + wx, 1.16, -0.22, false, [0.10, 0, 0]);
          }
          // Mesh pocket on seat back
          box(pair, [0.32, 0.24, 0.015], m.seatFrame, ox, 0.66, -0.28, false, [0.10, 0, 0]);
        }
        // Folding aisle armrest + top corner grab handle
        const aisleSide = -sx * 0.42;
        box(pair, [0.045, 0.05, 0.36], m.seatFrame, aisleSide, 0.62, 0.02);
        box(pair, [0.09, 0.03, 0.03], m.trim, aisleSide * 0.92, 1.26, -0.26);
        g.add(pair);
      }
    }

    // Stowed Buluh FC away-day gear in the overhead parcel racks
    box(g, [0.38, 0.26, 0.64], m.bagRed, -1.06, 2.16, 1.2, true);
    box(g, [0.38, 0.25, 0.58], m.bagNavy, 1.06, 2.15, 2.8, true);
    box(g, [0.36, 0.24, 0.56], m.bagRed, 1.06, 2.15, -1.4, true);
    box(g, [0.36, 0.28, 0.42], m.cooler, -1.06, 2.17, -2.6, true);

    // Driver Cab & Front Windscreen at z = -5.4
    // Half-height modesty partition behind driver + aisle modesty rail
    box(g, [0.95, 1.05, 0.06], m.wallLow, 0.85, 0.525, -4.15);
    cyl(g, 0.018, 0.018, 0.95, m.trim, 0.85, 1.12, -4.15, 8, false, [0, 0, Math.PI / 2]);
    box(g, [0.85, 1.05, 0.06], m.wallLow, -0.90, 0.525, -4.15);

    // Front windscreen looking onto dark highway + header board with digital clock
    panel(g, W - 0.16, 1.25, m.windowView, 0, 1.48, -5.46);
    box(g, [W, 0.92, 0.12], m.seatFrame, 0, 0.46, -5.44);
    box(g, [W, 0.44, 0.14], m.wall, 0, 2.28, -5.42);
    box(g, [1.45, 0.32, 0.04], m.sign, 0, 2.22, -5.33);
    // Interior wide rearview mirror + sun visors
    box(g, [0.42, 0.10, 0.03], m.seatFrame, 0.15, 1.96, -5.18, false, [0, 0.2, 0]);

    // Sculpted dashboard binnacle, illuminated gauges, gear lever & steering wheel
    box(g, [W - 0.16, 0.14, 0.56], m.seatFrame, 0, 0.92, -5.16, true);
    box(g, [0.76, 0.22, 0.28], m.seatFrame, 0.72, 1.04, -5.20);
    panel(g, 0.68, 0.17, m.dashCluster, 0.72, 1.05, -5.055, -0.25, 0);
    // Steering column & tilted wheel aligned to Driver mark [0.72, -4.7]
    cyl(g, 0.035, 0.045, 0.42, m.seatFrame, 0.72, 0.88, -4.96, 10, false, [0.55, 0, 0]);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.028, 10, 22), m.wheel);
    wheel.position.set(0.72, 1.06, -4.84);
    wheel.rotation.x = 0.98;
    g.add(wheel);
    cyl(g, 0.012, 0.016, 0.36, m.seatFrame, 0.36, 0.78, -4.88, 8, false, [0.2, 0, -0.15]); // Gear stick
    // Driver bucket seat (positioned at -4.55? Wait: Driver mark is [0.72, -4.7] facing Math.PI (-z)! Keep -4.7 clear or seat back at -4.42? Wait: 'From the front' camera is [0.15, 1.7, -4.4] looking +z, so put driver seat base low at [0.72, *, -4.68]!)
    box(g, [0.54, 0.10, 0.48], m.seatEdge, 0.72, 0.44, -4.68, true);

    // Warm recessed ceiling light diffusers + cool cyan dashboard glow
    for (const lz of [-3.4, -0.8, 1.8, 4.2]) {
      box(g, [0.22, 0.025, 0.95], m.lamp, 0, H - 0.02, lz);
      const light = new THREE.PointLight(0xffe4b8, 2.2, 5.2, 2);
      light.position.set(0, H - 0.18, lz);
      g.add(light);
    }
    const dashLight = new THREE.PointLight(0x52c4eb, 2.8, 4.0, 2);
    dashLight.position.set(0.55, 1.18, -4.92);
    g.add(dashLight);

    g.add(new THREE.AmbientLight(0xeadcc8, 0.32));
    g.add(new THREE.HemisphereLight(0xcfe0f5, 0x22252c, 0.52));
    const key = new THREE.DirectionalLight(0xffeed6, 0.95);
    key.position.set(1.8, 4.5, 3.8);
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
