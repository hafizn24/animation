import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';

const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

/** Ep20 opening insert: the naming-rights offer on the desk. No figures — the
 *  deal terms are not canon, only the ask (the stadium name) and the fact that
 *  the pen has not moved. The stamp lands while the owner says "Tunjuk duit dulu". */
export const DealContractCard = ({ stampAt = 90, outAt = 240 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 12, outAt - 14, outAt], [0, 1, 1, 0], clampOpts);
  const rise = interpolate(frame, [0, 12], [22, 0], clampOpts);
  const stamp = interpolate(frame, [stampAt, stampAt + 12], [0, 1], clampOpts);
  return (
    <div style={{
      position: 'absolute', right: 44, top: 342, width: 470, pointerEvents: 'none',
      opacity, transform: `translateY(${rise}px) rotate(1.2deg)`,
      background: '#f6f1e4', borderRadius: 5, padding: '20px 26px 18px',
      boxShadow: '0 18px 56px rgba(0,0,0,0.72)', fontFamily: 'Arial, Helvetica, sans-serif',
      color: '#2a2118',
    }}>
      <div style={{ fontSize: 12, letterSpacing: 1.6, fontWeight: 700, color: '#8a5a2b' }}>
        PERJANJIAN HAK NAMA STADIUM
      </div>
      <div style={{ borderTop: '2px solid #b39b6d', margin: '10px 0 12px' }} />
      <div style={{ fontSize: 30, fontWeight: 800, lineHeight: 1.12, letterSpacing: -0.4 }}>
        Nexus Sports
      </div>
      <div style={{ marginTop: 10, fontSize: 18, lineHeight: 1.45, color: '#554637' }}>
        Nama stadium Buluh FC<br />
        Tempoh: lima musim<br />
        Bayaran: ikut jadual
      </div>
      <div style={{
        marginTop: 16, borderTop: '1px dashed #9b8a6a', paddingTop: 10,
        fontSize: 13, letterSpacing: 1.2, color: '#8a5a2b',
      }}>TANDATANGAN PEMILIK</div>
      <div style={{ height: 22 }} />
      <div style={{
        opacity: stamp, display: 'inline-block',
        border: '2px solid #a33b32', color: '#a33b32', borderRadius: 5,
        padding: '3px 10px', fontSize: 14, fontWeight: 700, letterSpacing: 1.6,
      }}>BELUM DITANDATANGANI</div>
    </div>
  );
};
