import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

const GOLD = '#e2bd74';
const INK = '#1c1a16';
const CRIMSON = '#c8202c';
const FONT = '"Arial Black", "Arial Bold", Arial, Helvetica, sans-serif';
const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

/** Full-frame broadcast graphic beat (letter, offer, statement, table, news).
 *  Dark glass blueprint card with gold/crimson accents over a dimmed scene,
 *  2-3 s max (format.revealSeconds). Keep it above the subtitle bar
 *  (paddingBottom) and below the status strip.
 *  Pass every amount from the script/ledger — never type money in a component.
 *
 *  Props: kicker, title, subtitle, rows ([{label, value}] or strings),
 *  amount, note, stamp, titleSize, durationInFrames (match the insert Sequence). */
export const RevealCard = ({
  kicker = null, title = null, subtitle = null, rows = [], amount = null,
  note = null, stamp = null, titleSize = 64, durationInFrames = 75,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 13, stiffness: 220, mass: 0.7 } });
  const fadeOut = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], clampOpts);
  const sweep = interpolate(frame, [0, 18], [-120, 960], clampOpts);
  return (
    <AbsoluteFill style={{
      pointerEvents: 'none', alignItems: 'center', justifyContent: 'center',
      paddingBottom: 230, backgroundColor: `rgba(2, 4, 10, ${0.46 * fadeOut})`,
    }}>
      <div style={{
        position: 'relative', width: 860, opacity: fadeOut,
        transform: `translateY(${(1 - enter) * 60}px) scale(${0.82 + enter * 0.18}) rotate(${(1 - enter) * -2}deg)`,
        background: 'linear-gradient(160deg, #0c1930 0%, #081120 52%, #050a15 100%)',
        border: `2px solid ${GOLD}cc`, borderRadius: 24, overflow: 'hidden',
        boxShadow: '0 34px 100px rgba(0,0,0,0.9), 0 0 70px rgba(226,189,116,0.16), inset 0 0 0 1px rgba(255,255,255,0.05)',
        fontFamily: FONT, color: '#fff', textAlign: 'center',
      }}>
        {/* blueprint grid + moving sheen */}
        <div style={{
          position: 'absolute', inset: 0, opacity: 0.5,
          backgroundImage: 'repeating-linear-gradient(0deg, rgba(120,170,220,0.06) 0 1px, transparent 1px 34px), repeating-linear-gradient(90deg, rgba(120,170,220,0.06) 0 1px, transparent 1px 34px)',
        }} />
        <div style={{
          position: 'absolute', top: 0, bottom: 0, width: 180, left: sweep,
          background: 'linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.10) 50%, rgba(255,255,255,0) 100%)',
          transform: 'skewX(-18deg)',
        }} />
        <div style={{
          position: 'relative', height: 12,
          background: `linear-gradient(90deg, ${GOLD} 0%, ${CRIMSON} 50%, ${GOLD} 100%)`,
        }} />
        <div style={{ position: 'relative', padding: '34px 52px 40px' }}>
          {kicker && (
            <div style={{
              display: 'inline-block', padding: '7px 20px', borderRadius: 999,
              background: 'rgba(200,32,44,0.22)', border: `1.5px solid ${CRIMSON}`,
              fontSize: 23, fontWeight: 900, letterSpacing: 5, color: '#ffd9a0',
              marginBottom: 18, textTransform: 'uppercase',
            }}>{kicker.toUpperCase()}</div>
          )}
          {title && (
            <div style={{
              fontSize: titleSize, fontWeight: 900, lineHeight: 1.02, letterSpacing: 1,
              textTransform: 'uppercase', color: '#ffffff',
              textShadow: '0 5px 0 rgba(0,0,0,0.45), 0 0 34px rgba(226,189,116,0.25)',
            }}>{title}</div>
          )}
          {subtitle && (
            <div style={{
              fontSize: 28, fontWeight: 700, marginTop: 12, color: '#c8d2e0',
              fontFamily: 'Arial, Helvetica, sans-serif', letterSpacing: 0.5,
            }}>{subtitle}</div>
          )}
          {rows.length > 0 && (
            <div style={{ marginTop: 26, borderTop: `1.5px solid ${GOLD}55`, paddingTop: 12 }}>
              {rows.map((row, i) => {
                const item = typeof row === 'string' ? { label: '', value: row } : row;
                return (
                  <div key={i} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 24,
                    fontFamily: 'Arial, Helvetica, sans-serif', fontSize: 31, fontWeight: 700,
                    padding: '10px 6px',
                    borderBottom: i < rows.length - 1 ? '1px solid rgba(160,190,220,0.16)' : 'none',
                  }}>
                    <span style={{ color: '#93a6bd', textAlign: 'left', fontWeight: 600, letterSpacing: 0.5 }}>{item.label}</span>
                    <span style={{ fontWeight: 900, textAlign: 'right', color: GOLD, fontFamily: FONT }}>{item.value}</span>
                  </div>
                );
              })}
            </div>
          )}
          {amount && (
            <div style={{
              marginTop: 26, fontSize: 72, fontWeight: 900, letterSpacing: 1, color: GOLD,
            }}>{amount}</div>
          )}
          {note && (
            <div style={{
              marginTop: 22, display: 'inline-block', padding: '10px 26px', borderRadius: 10,
              background: `linear-gradient(90deg, ${CRIMSON} 0%, #8d1620 100%)`,
              fontSize: 27, fontWeight: 900, letterSpacing: 3,
              color: '#fff', textTransform: 'uppercase',
              boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
            }}>{note}</div>
          )}
          {stamp && (
            <div style={{
              position: 'absolute', right: 30, top: 40, transform: 'rotate(8deg)',
              border: `4px solid ${GOLD}`, borderRadius: 8, color: GOLD,
              fontWeight: 900, fontSize: 21, letterSpacing: 2, padding: '6px 14px',
              opacity: 0.9,
            }}>{stamp}</div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};
