import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

const GOLD = '#d8b26a';
const INK = '#1c1a16';
const CRIMSON = '#9c1d29';
const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

/** Full-frame paper reveal beat (letter, offer, statement, table, news).
 *  Centered document card over a dimmed scene, 2-3 s max (format.revealSeconds).
 *  Keep it above the subtitle bar (paddingBottom) and below the status strip.
 *  Pass every amount from the script/ledger — never type money in a component.
 *
 *  Props: kicker, title, subtitle, rows ([{label, value}] or strings),
 *  amount, note, stamp, durationInFrames (match the insert Sequence). */
export const RevealCard = ({
  kicker = null, title = null, subtitle = null, rows = [], amount = null,
  note = null, stamp = null, durationInFrames = 75,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 200, stiffness: 180 } });
  const fadeOut = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], clampOpts);
  return (
    <AbsoluteFill style={{
      pointerEvents: 'none', alignItems: 'center', justifyContent: 'center',
      paddingBottom: 220, backgroundColor: `rgba(2, 4, 10, ${0.45 * fadeOut})`,
    }}>
      <div style={{
        position: 'relative', width: 820, opacity: enter * fadeOut,
        transform: `translateY(${(1 - enter) * 44}px) scale(${0.88 + enter * 0.12}) rotate(${(1 - enter) * -2}deg)`,
        background: '#f4eedd', border: `2px solid ${GOLD}`, borderRadius: 16,
        overflow: 'hidden',
        boxShadow: '0 24px 70px rgba(0,0,0,0.8)',
        fontFamily: 'Georgia, serif', color: INK, textAlign: 'center',
      }}>
        <div style={{
          height: 10, background: `linear-gradient(90deg, ${GOLD} 0%, ${CRIMSON} 50%, ${GOLD} 100%)`,
        }} />
        <div style={{ padding: '34px 46px 36px' }}>
          {kicker && (
            <div style={{
              fontFamily: 'Arial, Helvetica, sans-serif', fontSize: 21, fontWeight: 900,
              letterSpacing: 5, color: CRIMSON, marginBottom: 12,
            }}>{kicker}</div>
          )}
          {title && <div style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.12, letterSpacing: 0.5 }}>{title}</div>}
          {subtitle && (
            <div style={{ fontSize: 28, marginTop: 10, color: '#4a4338', fontStyle: 'italic' }}>{subtitle}</div>
          )}
          {rows.length > 0 && (
            <div style={{ marginTop: 22, borderTop: '2px solid rgba(28,26,22,0.2)', paddingTop: 16 }}>
              {rows.map((row, i) => {
                const item = typeof row === 'string' ? { label: '', value: row } : row;
                return (
                  <div key={i} style={{
                    display: 'flex', justifyContent: 'space-between', gap: 24, fontSize: 28,
                    padding: '7px 0',
                    borderBottom: i < rows.length - 1 ? '1px solid rgba(28,26,22,0.12)' : 'none',
                  }}>
                    <span style={{ color: '#4a4338', textAlign: 'left' }}>{item.label}</span>
                    <span style={{ fontWeight: 700, textAlign: 'right' }}>{item.value}</span>
                  </div>
                );
              })}
            </div>
          )}
          {amount && (
            <div style={{
              marginTop: 24, fontFamily: 'Arial, Helvetica, sans-serif',
              fontSize: 58, fontWeight: 900, letterSpacing: 1,
            }}>{amount}</div>
          )}
          {note && (
            <div style={{
              marginTop: 18, fontFamily: 'Arial, Helvetica, sans-serif', fontSize: 23,
              fontWeight: 800, letterSpacing: 2, color: CRIMSON,
            }}>{note}</div>
          )}
          {stamp && (
            <div style={{
              position: 'absolute', right: 30, top: 34, transform: 'rotate(8deg)',
              border: `3px solid ${CRIMSON}`, borderRadius: 8, color: CRIMSON,
              fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 900, fontSize: 20,
              letterSpacing: 2, padding: '6px 12px', opacity: 0.85,
            }}>{stamp}</div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};
