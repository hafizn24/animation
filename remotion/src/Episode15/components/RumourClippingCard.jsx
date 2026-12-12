import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';

const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

/** The Episode 7 foreign-striker rumour as a newspaper clipping over the
 *  office scene — same shell as Ep13's LetterCard / Ep14's HalfwayTableCard.
 *  The stamp lands when the narration says Rizal spread the story. It stays
 *  framed as rumour: nothing on the card confirms any signing. */
export const RumourClippingCard = ({ clauseAt = 0, outAt = 240 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 10, outAt - 12, outAt], [0, 1, 1, 0], clampOpts);
  const clause = interpolate(frame, [clauseAt, clauseAt + 10], [0, 1], clampOpts);
  const clauseRise = interpolate(frame, [clauseAt, clauseAt + 10], [14, 0], clampOpts);
  return (
    <div style={{
      position: 'absolute', right: 44, top: 342, width: 424, pointerEvents: 'none',
      opacity, transform: 'rotate(2deg)',
      background: '#f6f1e4', borderRadius: 6, padding: '20px 26px 18px',
      boxShadow: '0 16px 48px rgba(0,0,0,0.65)', fontFamily: 'Arial, Helvetica, sans-serif', color: '#2a2118',
    }}>
      <div style={{ fontSize: 15, letterSpacing: 2.5, fontWeight: 700, color: '#8a5a2b' }}>
        KHABAR ANGIN · SPORTS DESK
      </div>
      <div style={{ borderTop: '2px solid #b39b6d', margin: '11px 0 12px' }} />
      <div style={{ fontSize: 30, fontWeight: 800, lineHeight: 1.15 }}>
        Striker asing sertai Metro Selatan?
      </div>
      <div style={{ marginTop: 10, fontSize: 18, lineHeight: 1.35, color: '#554637' }}>
        Bisik-bisik penyokong Divisyen 5 — tiada pengesahan daripada kelab.
      </div>
      <div style={{
        opacity: clause, transform: `translateY(${clauseRise}px)`, display: 'inline-block',
        marginTop: 12, border: '2px solid #a33b32', color: '#a33b32',
        borderRadius: 6, padding: '3px 10px', fontSize: 16, fontWeight: 700, letterSpacing: 1.5,
      }}>KHABAR ANGIN · BELUM SAH</div>
    </div>
  );
};
