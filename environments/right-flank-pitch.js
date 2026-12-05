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
      if (child.isAmbientLight) child.intensity = 0.5;
      else if (child.isHemisphereLight) child.intensity = 0.28;
      else child.intensity = 0.16;
    });

    const rig = new THREE.Group();
    rig.name = 'E12FloodlightBeams';
    const beam = (x, z, color, intensity) => {
      const spot = new THREE.SpotLight(color, intensity, 150, 0.75, 0.6, 1);
      spot.position.set(x, 21, z);
      spot.target.position.set(29, 0, 5);
      rig.add(spot, spot.target);
    };
    beam(48, -30, 0xeaf2ff, 4.4);   // near-right pylon
    beam(48, 40, 0xeaf2ff, 4.0);    // far-right pylon
    beam(-40, 20, 0xcfe0ff, 2.2);   // cold rim from the opposite stand
    const rim = new THREE.DirectionalLight(0xa8c8ff, 0.85);
    rim.position.set(38, 11, -18);
    rig.add(rim);
    this.scene.add(rig);
    this.floodRig = rig;
  }

  /** Runs at the end of the inherited createProceduralCharacter(). */
  applyDressing() {
    if (!this.scene) return;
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
  }
}
