import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';

const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

/** The peguam's letter as an on-screen paper insert (Peguam has no rig/voice
 *  in this format — the letter IS his appearance). */
export const LetterCard = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 12, 228, 240], [0, 1, 1, 0], clampOpts);
  return (
    <div style={{
      position: 'absolute', right: 56, top: 330, width: 500, pointerEvents: 'none',
      opacity, transform: 'rotate(-2deg)',
      background: '#f6f1e4', borderRadius: 6, padding: '26px 30px 22px',
      boxShadow: '0 16px 48px rgba(0,0,0,0.65)', fontFamily: 'Georgia, serif', color: '#2a2118',
    }}>
      <div style={{ fontSize: 19, letterSpacing: 3, fontWeight: 700, color: '#8a5a2b' }}>
        NOTIS PEGUAM · PERJANJIAN PEMBIAYAAN
      </div>
      <div style={{ borderTop: '2px solid #b39b6d', margin: '14px 0 16px' }} />
      <div style={{ fontSize: 28, lineHeight: 1.45 }}>
        Baki hutang kelab: <strong>RM326,500</strong>.
      </div>
      <div style={{ fontSize: 25, lineHeight: 1.45, marginTop: 10 }}>
        Stadium hanya dilindungi <strong>sehingga tamat musim</strong>.
        Selepas itu, perlindungan tamat.
      </div>
      <div style={{
        display: 'inline-block', marginTop: 18, border: '2px solid #a33b32', color: '#a33b32',
        borderRadius: 6, padding: '4px 12px', fontSize: 20, fontWeight: 700, letterSpacing: 2,
        transform: 'rotate(-3deg)', fontFamily: 'Arial, Helvetica, sans-serif',
      }}>TAMAT MUSIM = TAMAT PERLINDUNGAN</div>
    </div>
  );
};
