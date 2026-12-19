import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

const GOLD = '#d8b26a';
const INK = '#1c1a16';
const CRIMSON = '#9c1d29';
const FONT = '"Arial Black", "Arial Bold", Arial, Helvetica, sans-serif';
const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

/** Full-frame paper reveal beat (letter, offer, statement, table, news).
 *  Centered document card over a dimmed scene, 2-3 s max (format.revealSeconds).
 *  Keep it above the subtitle bar (paddingBottom) and below the status strip.
 *  Pass every amount from the script/ledger — never type money in a component.
 *  Reference restyle: bold uppercase sans title, heavy gold/crimson accent,
 *  deep shadow, spring pop.
 *
 *  Props: kicker, title, subtitle, rows ([{label, value}] or strings),
 *  amount, note, stamp, titleSize, durationInFrames (match the insert Sequence). */
export const RevealCard = ({
  kicker = null, title = null, subtitle = null, rows = [], amount = null,
  note = null, stamp = null, titleSize = 58, durationInFrames = 75,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 13, stiffness: 220, mass: 0.7 } });
  const fadeOut = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], clampOpts);
  return (
    <AbsoluteFill style={{
      pointerEvents: 'none', alignItems: 'center', justifyContent: 'center',
      paddingBottom: 230, backgroundColor: `rgba(2, 4, 10, ${0.5 * fadeOut})`,
    }}>
      <div style={{
        position: 'relative', width: 840, opacity: fadeOut,
        transform: `translateY(${(1 - enter) * 54}px) scale(${0.8 + enter * 0.2}) rotate(${(1 - enter) * -2.5}deg)`,
        background: 'linear-gradient(180deg, #fbf6e8 0%, #f1e9d4 100%)',
        border: `4px solid ${GOLD}`, borderRadius: 20, overflow: 'hidden',
        boxShadow: '0 30px 90px rgba(0,0,0,0.85), 0 0 0 2px rgba(0,0,0,0.4)',
        fontFamily: FONT, color: INK, textAlign: 'center',
      }}>
        <div style={{
          height: 14, background: `linear-gradient(90deg, ${GOLD} 0%, ${CRIMSON} 50%, ${GOLD} 100%)`,
        }} />
        <div style={{ padding: '34px 46px 38px' }}>
          {kicker && (
            <div style={{
              fontSize: 24, fontWeight: 900, letterSpacing: 6, color: CRIMSON,
              marginBottom: 12, textTransform: 'uppercase',
            }}>{kicker.toUpperCase()}</div>
          )}
          {title && (
            <div style={{
              fontSize: titleSize, fontWeight: 900, lineHeight: 1.04, letterSpacing: 0.5,
              textTransform: 'uppercase',
            }}>{title}</div>
          )}
          {subtitle && (
            <div style={{
              fontSize: 28, fontWeight: 700, marginTop: 10, color: '#4a4338',
              fontFamily: 'Arial, Helvetica, sans-serif',
            }}>{subtitle}</div>
          )}
          {rows.length > 0 && (
            <div style={{ marginTop: 24, borderTop: '3px solid rgba(28,26,22,0.25)', paddingTop: 16 }}>
              {rows.map((row, i) => {
                const item = typeof row === 'string' ? { label: '', value: row } : row;
                return (
                  <div key={i} style={{
                    display: 'flex', justifyContent: 'space-between', gap: 24,
                    fontFamily: 'Arial, Helvetica, sans-serif', fontSize: 30, fontWeight: 700,
                    padding: '8px 0',
                    borderBottom: i < rows.length - 1 ? '1px solid rgba(28,26,22,0.14)' : 'none',
                  }}>
                    <span style={{ color: '#4a4338', textAlign: 'left', fontWeight: 600 }}>{item.label}</span>
                    <span style={{ fontWeight: 900, textAlign: 'right' }}>{item.value}</span>
                  </div>
                );
              })}
            </div>
          )}
          {amount && (
            <div style={{
              marginTop: 26, fontSize: 68, fontWeight: 900, letterSpacing: 1, color: CRIMSON,
            }}>{amount}</div>
          )}
          {note && (
            <div style={{
              marginTop: 18, fontSize: 25, fontWeight: 900, letterSpacing: 2,
              color: CRIMSON, textTransform: 'uppercase',
            }}>{note}</div>
          )}
          {stamp && (
            <div style={{
              position: 'absolute', right: 30, top: 40, transform: 'rotate(8deg)',
              border: `4px solid ${CRIMSON}`, borderRadius: 8, color: CRIMSON,
              fontWeight: 900, fontSize: 21, letterSpacing: 2, padding: '6px 14px',
              opacity: 0.88,
            }}>{stamp}</div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};
