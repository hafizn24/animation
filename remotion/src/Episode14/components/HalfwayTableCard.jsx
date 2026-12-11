import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';

const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

/** The halfway (after-MD6) table as a paper insert over the office scene —
 *  same shell as Ep13's LetterCard. The Buluh line is stamped in when the
 *  narration actually states the numbers. */
export const HalfwayTableCard = ({ rows = [], clauseAt = 0, outAt = 240 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 10, outAt - 12, outAt], [0, 1, 1, 0], clampOpts);
  const clause = interpolate(frame, [clauseAt, clauseAt + 10], [0, 1], clampOpts);
  const clauseRise = interpolate(frame, [clauseAt, clauseAt + 10], [14, 0], clampOpts);
  return (
    <div style={{
      position: 'absolute', right: 44, top: 342, width: 424, pointerEvents: 'none',
      opacity, transform: 'rotate(-2deg)',
      background: '#f6f1e4', borderRadius: 6, padding: '20px 26px 18px',
      boxShadow: '0 16px 48px rgba(0,0,0,0.65)', fontFamily: 'Arial, Helvetica, sans-serif', color: '#2a2118',
    }}>
      <div style={{ fontSize: 15, letterSpacing: 2.5, fontWeight: 700, color: '#8a5a2b' }}>
        JADUAL LIGA · SELEPAS MATCHDAY 6
      </div>
      <div style={{ borderTop: '2px solid #b39b6d', margin: '11px 0 12px' }} />
      {rows.map((r) => {
        const isMe = r.club === 'Buluh FC';
        return (
          <div key={r.club} style={{
            display: 'flex', gap: 12, alignItems: 'baseline', padding: '5px 8px', borderRadius: 5,
            background: isMe ? '#d8b26a' : 'transparent',
            fontSize: 21, fontWeight: isMe ? 800 : 500, color: isMe ? '#14100a' : '#2a2118',
          }}>
            <span style={{ width: 30, textAlign: 'right' }}>{r.pos}.</span>
            <span style={{ flex: 1 }}>{r.club}</span>
            <span style={{ fontWeight: 800 }}>{r.pts}</span>
          </div>
        );
      })}
      <div style={{
        opacity: clause, transform: `translateY(${clauseRise}px)`, display: 'inline-block',
        marginTop: 12, border: '2px solid #a33b32', color: '#a33b32',
        borderRadius: 6, padding: '3px 10px', fontSize: 16, fontWeight: 700, letterSpacing: 1.5,
      }}>BULUH TEMPAT KE-3 · 11 MATA</div>
    </div>
  );
};
