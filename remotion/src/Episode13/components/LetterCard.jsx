import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';

const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

/** The peguam's letter as an on-screen paper insert (Peguam has no rig/voice
 *  in this format — the letter IS his appearance). The protection clause is
 *  revealed on the narration line that actually says it. */
export const LetterCard = ({ clauseAt = 0, outAt = 240 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 10, outAt - 12, outAt], [0, 1, 1, 0], clampOpts);
  const clause = interpolate(frame, [clauseAt, clauseAt + 10], [0, 1], clampOpts);
  const clauseRise = interpolate(frame, [clauseAt, clauseAt + 10], [14, 0], clampOpts);
  return (
    <div style={{
      position: 'absolute', right: 44, top: 342, width: 424, pointerEvents: 'none',
      opacity, transform: 'rotate(-2deg)',
      background: '#f6f1e4', borderRadius: 6, padding: '20px 26px 18px',
      boxShadow: '0 16px 48px rgba(0,0,0,0.65)', fontFamily: 'Georgia, serif', color: '#2a2118',
    }}>
      <div style={{ fontSize: 15, letterSpacing: 2.5, fontWeight: 700, color: '#8a5a2b' }}>
        NOTIS PEGUAM · PERJANJIAN PEMBIAYAAN
      </div>
      <div style={{ borderTop: '2px solid #b39b6d', margin: '11px 0 12px' }} />
      <div style={{ fontSize: 24, lineHeight: 1.4 }}>
        Baki hutang kelab: <strong>RM326,500</strong>.
      </div>
      <div style={{ opacity: clause, transform: `translateY(${clauseRise}px)`, fontSize: 21, lineHeight: 1.4, marginTop: 8 }}>
        Stadium hanya dilindungi <strong>sehingga tamat musim</strong>.
        Selepas itu, perlindungan tamat.
      </div>
      <div style={{
        opacity: clause, display: 'inline-block', marginTop: 14, border: '2px solid #a33b32', color: '#a33b32',
        borderRadius: 6, padding: '3px 10px', fontSize: 16, fontWeight: 700, letterSpacing: 1.5,
        transform: 'rotate(-3deg)', fontFamily: 'Arial, Helvetica, sans-serif',
      }}>TAMAT MUSIM = TAMAT PERLINDUNGAN</div>
    </div>
  );
};
