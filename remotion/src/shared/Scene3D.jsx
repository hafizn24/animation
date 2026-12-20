import React, { useEffect, useRef, useState } from 'react';
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import * as THREE from 'three';

// Deterministic film-grain tile (seeded SVG turbulence, no external asset).
const GRAIN_SVG = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180">`
  + `<filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/>`
  + `<feColorMatrix type="saturate" values="0"/></filter>`
  + `<rect width="100%" height="100%" filter="url(#n)" opacity="0.55"/></svg>`,
);

export const Scene3D = ({ director }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const [bootHandle] = useState(() => delayRender('Building 3D scene'));

  useEffect(() => {
    if (!canvasRef.current) return undefined;

    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(1);
    renderer.setSize(width, height, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    // Filmic grade: richer contrast and highlight roll-off on every set.
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.98;

    engineRef.current = director(renderer, { width, height });
    continueRender(bootHandle);

    return () => {
      const engine = engineRef.current;
      if (engine && engine.dispose) engine.dispose();
      engineRef.current = null;
      renderer.dispose();
    };
  }, [width, height, director, bootHandle]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;

    const handle = delayRender(`draw frame ${frame}`);
    engine.render(frame);
    continueRender(handle);
  }, [frame]);

  // Deterministic grain offset: pure f(frame), so out-of-order render matches.
  const gx = (frame * 37) % 180;
  const gy = (frame * 53) % 180;
  return (
    <AbsoluteFill style={{ backgroundColor: '#05070d' }}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{
          width, height, display: 'block',
          filter: 'contrast(1.07) saturate(1.12) brightness(1.02)',
        }}
      />
      {/* Broadcast grade: cool top / warm bottom wash */}
      <AbsoluteFill style={{
        pointerEvents: 'none', mixBlendMode: 'soft-light',
        background: 'linear-gradient(180deg, rgba(38,70,130,0.28) 0%, rgba(255,170,96,0.12) 55%, rgba(10,22,48,0.30) 100%)',
      }} />
      {/* Vignette */}
      <AbsoluteFill style={{
        pointerEvents: 'none',
        background: 'radial-gradient(ellipse 78% 62% at 50% 44%, rgba(0,0,0,0) 46%, rgba(0,0,0,0.24) 78%, rgba(0,0,0,0.62) 100%)',
      }} />
      {/* Film grain */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.07,
        mixBlendMode: 'overlay',
        backgroundImage: `url("data:image/svg+xml;utf8,${GRAIN_SVG}")`,
        backgroundSize: '180px 180px',
        backgroundPosition: `${gx}px ${gy}px`,
      }} />
    </AbsoluteFill>
  );
};
