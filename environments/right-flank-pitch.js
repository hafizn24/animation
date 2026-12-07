import * as THREE from 'three';
import { StadiumApp } from './stadium.js';

/**
 * Floodlit right-flank pitch & touchline for Episode 12 Act 2.
 *
 * Reuses the repo's locked procedural stadium (turf stripes, chalk lines,
 * penalty areas, goals, pylons) and re-lights it for a night scrimmage:
 * daylight is dimmed, cold floodlight beams hit the right flank and a small
 * technical area is dressed just outside the x = +32 touchline.
 *
 * Coordinate convention (inherited from stadium.js): X = pitch width,
 * Z = pitch length; the right touchline used in Ep 12 is x = +32, with the
 * technical area at x ≈ 33 and the rail at x = 34.5.
 */
export class RightFlankPitchApp extends StadiumApp {
  constructor(container, options = {}) {
    super(container, options);
    this.envId = 'rightFlankPitch';
  }

  setupScene() {
    super.setupScene();
    this.scene.background = new THREE.Color(0x070c18);
    this.scene.fog = new THREE.Fog(0x070c18, 45, 170);
  }

  addLights() {
    super.addLights();
    // Turn the daytime ground into a floodlit night ground. Keep a low ambient
    // floor so faceless rigs never read as black cut-outs.
    this.scene.traverse((child) => {
      if (!child.isLight) return;
      if (child.isAmbientLight) child.intensity = 1.35;
      else if (child.isHemisphereLight) child.intensity = 0.7;
      else child.intensity = 0.55;
    });

    const rig = new THREE.Group();
    rig.name = 'E12FloodlightBeams';
    const beam = (x, z, color, intensity) => {
      const spot = new THREE.SpotLight(color, intensity, 150, 0.75, 0.6, 1);
      spot.position.set(x, 21, z);
      spot.target.position.set(29, 0, 5);
      rig.add(spot, spot.target);
    };
    beam(48, -30, 0xeaf2ff, 7.5);   // near-right pylon
    beam(48, 40, 0xeaf2ff, 7.0);    // far-right pylon
    beam(-40, 20, 0xcfe0ff, 4.5);   // cold rim from the opposite stand
    const rim = new THREE.DirectionalLight(0xa8c8ff, 1.6);
    rim.position.set(38, 11, -18);
    rig.add(rim);
    this.scene.add(rig);
    this.floodRig = rig;
  }

  /** Runs at the end of the inherited createProceduralCharacter(). */
  applyDressing() {
    if (!this.scene) return;

    // The inherited pylons aim the head's +Z at the pitch (head.lookAt), but
    // park the lamp/hood arrays at local -Z — every match camera sees the dark
    // backing instead of glowing lamps. Flip just those arrays to the pitch
    // face; shared material/emissive is already bright. Scoped to E12's stage
    // so other episodes' stadium renders stay untouched.
    this.scene.getObjectByName('Floodlights')?.traverse((mesh) => {
      const w = mesh.geometry?.parameters?.width;
      if (w === 0.86 || w === 0.98) mesh.position.z = -mesh.position.z;
    });

    const technical = new THREE.Group();
    technical.name = 'E12TechnicalArea';
    const paint = (color, opts = {}) => this.createStdMaterial(color, opts);

    // Two dugout benches and a small tactics board behind the right touchline.
    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.12, 3.4), paint(0x2a3546, { roughness: 0.8 }));
    bench.position.set(33.6, 0.42, -4);
    technical.add(bench);
    [-5.4, -2.6].forEach((z) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.42, 0.1), paint(0x151b25));
      leg.position.set(33.6, 0.21, z);
      technical.add(leg);
    });
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 1.6), paint(0x123a22, { roughness: 0.6 }));
    board.position.set(33.9, 1.0, -7.4);
    technical.add(board);
    const boardFace = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 0.82),
      paint(0xf2f4ea, { roughness: 0.5, side: THREE.DoubleSide }),
    );
    boardFace.rotation.y = Math.PI / 2;
    boardFace.position.set(33.84, 1.0, -7.4);
    technical.add(boardFace);

    // Spare balls in the technical area — a small, bright detail near Coach.
    const ballMat = paint(0xf7f7f2, { roughness: 0.55 });
    [-8.4, -9.1].forEach((z) => {
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), ballMat);
      ball.position.set(33.3, 0.13, z);
      technical.add(ball);
    });

    this.scene.add(technical);
    this.technicalArea = technical;

    // Sparse night crowd on the far terrace. The match bed and the "whole
    // stadium heard you" line need spectators, not empty concrete steps.
    // ponytail: instanced boxes/spheres with deterministic jitter — no per-fan rigs.
    const SEATS = 4 * 44;
    const crowd = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.34, 0.62, 0.3),
      paint(0xffffff, { roughness: 0.9, emissive: 0x0f1420, emissiveIntensity: 0.5 }),
      SEATS,
    );
    const heads = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.16, 6, 5),
      paint(0xd9b79a, { roughness: 1 }),
      SEATS,
    );
    const dummy = new THREE.Object3D();
    const shirtColors = [0x1e3a5f, 0x7f1d1d, 0x14532d, 0x334155, 0x9a3412, 0x1f2937];
    let index = 0;
    for (let row = 0; row < 4; row++) {
      for (let seat = 0; seat < 44; seat++) {
        const jitter = Math.sin((row + 1) * 17.3 + seat * 2.7) * 0.18;
        const x = -17 + seat * 0.79 + jitter;
        const z = 54 + row * 0.8;
        const y = 3.35 + row * 0.25;
        dummy.position.set(x, y, z);
        dummy.rotation.set(0, Math.sin(seat * 1.7) * 0.2, 0);
        dummy.updateMatrix();
        crowd.setMatrixAt(index, dummy.matrix);
        crowd.setColorAt(index, new THREE.Color(shirtColors[(seat * 3 + row * 5) % shirtColors.length]));
        dummy.position.set(x, y + 0.52, z);
        dummy.updateMatrix();
        heads.setMatrixAt(index, dummy.matrix);
        index++;
      }
    }
    crowd.instanceMatrix.needsUpdate = true;
    heads.instanceMatrix.needsUpdate = true;
    this.scene.add(crowd, heads);
    this.crowd = crowd;
  }
}
