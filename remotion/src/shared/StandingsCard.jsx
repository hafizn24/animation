import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import seasonConfig from '../../../season.config.json';

const GOLD = '#d8b26a';
const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const fmtGd = (gd) => (gd > 0 ? `+${gd}` : `${gd}`);

/** Compact standings card after a matchday: top five plus the club if outside.
 *  Highlight row = `seasonConfig.club`. */
export const StandingsCard = ({ rows, matchday, highlightClub = seasonConfig.club }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 14], [0, 1], clampOpts);
  const rise = interpolate(frame, [0, 14], [26, 0], clampOpts);
  const me = rows.find((r) => r.club === highlightClub);
  const top = rows.slice(0, 5);
  const shown = me && !top.some((r) => r.club === me.club) ? [...top, null, me] : top;
  const cols = { pos: 40, p: 46, gd: 62, pts: 54 };
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', alignItems: 'center', justifyContent: 'flex-start' }}>
      <div style={{
        opacity, transform: `translateY(${rise}px)`, marginTop: 232, width: 760,
        background: 'rgba(5, 8, 16, 0.9)', border: `1px solid ${GOLD}77`, borderRadius: 18,
        padding: '22px 28px 16px', fontFamily: 'Arial, Helvetica, sans-serif',
        boxShadow: '0 12px 44px rgba(0,0,0,0.75)',
      }}>
        <div style={{ color: GOLD, fontSize: 23, fontWeight: 800, letterSpacing: 3, textAlign: 'center' }}>
          SELEPAS MATCHDAY {matchday}
        </div>
        <div style={{ borderTop: `1px solid ${GOLD}55`, margin: '12px 0 6px' }} />
        <div style={{
          display: 'flex', gap: 12, padding: '2px 10px 4px', color: '#bfb9a8',
          fontSize: 18, fontWeight: 700, letterSpacing: 1,
        }}>
          <span style={{ width: cols.pos, textAlign: 'right' }}>#</span>
          <span style={{ flex: 1 }}>KELAB</span>
          <span style={{ width: cols.p, textAlign: 'right' }}>P</span>
          <span style={{ width: cols.gd, textAlign: 'right' }}>GD</span>
          <span style={{ width: cols.pts, textAlign: 'right' }}>PTS</span>
        </div>
        {shown.map((r) => {
          if (!r) return (
            <div key="gap" style={{ color: GOLD, textAlign: 'center', fontSize: 20, lineHeight: '20px' }}>···</div>
          );
          const isMe = r.club === highlightClub;
          return (
            <div key={r.club} style={{
              display: 'flex', alignItems: 'baseline', gap: 12, padding: '4px 10px', borderRadius: 7,
              background: isMe ? GOLD : 'transparent', color: isMe ? '#14100a' : '#e9e7df',
              fontSize: 24, fontWeight: isMe ? 800 : 500,
            }}>
              <span style={{ width: cols.pos, textAlign: 'right', opacity: 0.85 }}>{r.pos}.</span>
              <span style={{ flex: 1 }}>{r.club}</span>
              <span style={{ width: cols.p, textAlign: 'right', opacity: 0.85 }}>{r.p}</span>
              <span style={{ width: cols.gd, textAlign: 'right' }}>{fmtGd(r.gd)}</span>
              <span style={{ width: cols.pts, textAlign: 'right', fontWeight: 800 }}>{r.pts}</span>
            </div>
          );
        })}
        {me && (
          <div style={{ color: GOLD, fontSize: 22, fontWeight: 700, textAlign: 'center', marginTop: 10 }}>
            {highlightClub} tempat ke-{me.pos} · {me.pts} mata
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
