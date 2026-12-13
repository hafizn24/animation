import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';

const GOLD = '#d8b26a';
const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const fmtGd = (gd) => (gd > 0 ? `+${gd}` : `${gd}`);

/** The Matchday 9 league sheet as a paper insert: the title math is the first
 *  image, not the last. Rows come from generated `standings.json` (never typed
 *  here); the stamp is the episode's promise — a win at Puncak Bumi seals it. */
export const Md9ResultsCard = ({ rows = [], matchday = 9, outAt = 96 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 10, outAt - 12, outAt], [0, 1, 1, 0], clampOpts);
  const rise = interpolate(frame, [0, 10], [26, 0], clampOpts);
  const stamp = interpolate(frame, [18, 28], [0, 1], clampOpts);
  const top = rows.slice(0, 5);
  return (
    <div style={{
      position: 'absolute', left: 56, right: 56, top: 500, pointerEvents: 'none',
      opacity, transform: `translateY(${rise}px) rotate(-1.2deg)`,
      background: '#f6f1e4', borderRadius: 6, padding: '20px 28px 18px',
      boxShadow: '0 20px 60px rgba(0,0,0,0.72)',
      fontFamily: 'Arial, Helvetica, sans-serif', color: '#2a2118',
    }}>
      <div style={{ fontSize: 15, letterSpacing: 2.6, fontWeight: 700, color: '#8a5a2b' }}>
        KEPUTUSAN LIGA · MATCHDAY {matchday}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
        <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: 0.5 }}>
          JADUAL DIVISYEN 5
        </div>
        <div style={{
          opacity: stamp, transform: `rotate(-6deg) scale(${0.9 + stamp * 0.1})`,
          border: '3px solid #a33b32', color: '#a33b32', borderRadius: 6,
          padding: '4px 12px', fontSize: 18, fontWeight: 800, letterSpacing: 1.5,
        }}>MENANG = JUARA</div>
      </div>
      <div style={{ borderTop: '2px solid #b39b6d', margin: '11px 0 8px' }} />
      <div style={{
        display: 'flex', gap: 10, padding: '2px 8px 4px', color: '#7b6a52',
        fontSize: 15, fontWeight: 700, letterSpacing: 1,
      }}>
        <span style={{ width: 30, textAlign: 'right' }}>#</span>
        <span style={{ flex: 1 }}>KELAB</span>
        <span style={{ width: 34, textAlign: 'right' }}>P</span>
        <span style={{ width: 48, textAlign: 'right' }}>GD</span>
        <span style={{ width: 46, textAlign: 'right' }}>PTS</span>
      </div>
      {top.map((r) => {
        const isMe = r.club === 'Buluh FC';
        return (
          <div key={r.club} style={{
            display: 'flex', gap: 10, alignItems: 'baseline', padding: '4px 8px', borderRadius: 5,
            background: isMe ? GOLD : 'transparent',
            color: isMe ? '#14100a' : '#2a2118',
            fontSize: 23, fontWeight: isMe ? 800 : 500,
          }}>
            <span style={{ width: 30, textAlign: 'right', opacity: 0.8 }}>{r.pos}.</span>
            <span style={{ flex: 1 }}>{r.club}</span>
            <span style={{ width: 34, textAlign: 'right', opacity: 0.8 }}>{r.p}</span>
            <span style={{ width: 48, textAlign: 'right' }}>{fmtGd(r.gd)}</span>
            <span style={{ width: 46, textAlign: 'right', fontWeight: 800 }}>{r.pts}</span>
          </div>
        );
      })}
      <div style={{
        marginTop: 10, paddingTop: 9, borderTop: '1px solid #cbb995',
        fontSize: 16, fontWeight: 700, letterSpacing: 1.4, color: '#8a5a2b',
        display: 'flex', justifyContent: 'space-between',
      }}>
        <span>MD10 · DI PUNCAK BUMI</span>
        <span>SATU LANGKAH LAGI</span>
      </div>
    </div>
  );
};
