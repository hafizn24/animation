import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';

const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

/** Ep19 opening insert: the league's official letter on the owner's desk.
 *  It carries the decision the episode is named after — Buluh are champions
 *  and go up — so the title is shown, not just narrated. The stamp lands as the
 *  narration names the table. */
export const LeagueLetterCard = ({ stampAt = 40, outAt = 240 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 12, outAt - 14, outAt], [0, 1, 1, 0], clampOpts);
  const rise = interpolate(frame, [0, 12], [20, 0], clampOpts);
  const stamp = interpolate(frame, [stampAt, stampAt + 12], [0, 1], clampOpts);
  return (
    <div style={{
      position: 'absolute', right: 44, top: 342, width: 470, pointerEvents: 'none',
      opacity, transform: `translateY(${rise}px) rotate(-1.4deg)`,
      background: '#f6f1e4', borderRadius: 5, padding: '20px 26px 18px',
      boxShadow: '0 18px 56px rgba(0,0,0,0.72)', fontFamily: 'Arial, Helvetica, sans-serif',
      color: '#2a2118',
    }}>
      <div style={{ fontSize: 12, letterSpacing: 1.6, fontWeight: 700, color: '#8a5a2b' }}>
        PERSATUAN BOLA SEPAK · DIVISYEN LIMA
      </div>
      <div style={{ borderTop: '2px solid #b39b6d', margin: '10px 0 12px' }} />
      <div style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.1, letterSpacing: -0.4 }}>
        Keputusan Rasmi
      </div>
      <div style={{ marginTop: 12, fontSize: 19, lineHeight: 1.45, color: '#554637' }}>
        1. <b style={{ color: '#2a2118' }}>Buluh FC</b> · 26 mata<br />
        Juara Divisyen Lima<br />
        Naik ke Divisyen Empat
      </div>
      <div style={{
        opacity: stamp, display: 'inline-block', marginTop: 14,
        border: '2px solid #a33b32', color: '#a33b32', borderRadius: 5,
        padding: '3px 10px', fontSize: 15, fontWeight: 700, letterSpacing: 2,
      }}>SAH</div>
    </div>
  );
};
