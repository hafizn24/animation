import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';

const GOLD = '#d8b26a';
const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const fmtGd = (gd) => (gd > 0 ? `+${gd}` : `${gd}`);

/** Full standings card after a matchday. Highlight row = Buluh FC. */
export const StandingsCard = ({ rows, matchday, highlightClub = 'Buluh FC' }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 14], [0, 1], clampOpts);
  const rise = interpolate(frame, [0, 14], [26, 0], clampOpts);
  const me = rows.find((r) => r.club === highlightClub);
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', alignItems: 'center', justifyContent: 'flex-start' }}>
      <div style={{
        opacity, transform: `translateY(${rise}px)`, marginTop: 250, width: 800,
        background: 'rgba(5, 8, 16, 0.9)', border: `1px solid ${GOLD}77`, borderRadius: 18,
        padding: '24px 30px 18px', fontFamily: 'Arial, Helvetica, sans-serif',
        boxShadow: '0 12px 44px rgba(0,0,0,0.75)',
      }}>
        <div style={{ color: GOLD, fontSize: 24, fontWeight: 800, letterSpacing: 3, textAlign: 'center' }}>
          SELEPAS MATCHDAY {matchday}
        </div>
        <div style={{ borderTop: `1px solid ${GOLD}55`, margin: '14px 0 8px' }} />
        {rows.map((r) => {
          const isMe = r.club === highlightClub;
          return (
            <div key={r.club} style={{
              display: 'flex', alignItems: 'baseline', gap: 14, padding: '5px 10px', borderRadius: 8,
              background: isMe ? GOLD : 'transparent', color: isMe ? '#14100a' : '#e9e7df',
              fontSize: 27, fontWeight: isMe ? 800 : 500,
            }}>
              <span style={{ width: 44, textAlign: 'right', opacity: 0.85 }}>{r.pos}.</span>
              <span style={{ flex: 1 }}>{r.club}</span>
              <span style={{ opacity: 0.85, fontSize: 23 }}>{r.p}P</span>
              <span style={{ width: 64, textAlign: 'right' }}>{fmtGd(r.gd)}</span>
              <span style={{ width: 56, textAlign: 'right', fontWeight: 800 }}>{r.pts}</span>
            </div>
          );
        })}
        {me && (
          <div style={{ color: GOLD, fontSize: 24, fontWeight: 700, textAlign: 'center', marginTop: 12 }}>
            Buluh FC tempat ke-{me.pos} · {me.pts} mata
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
