import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FULL_TIME, FULL_TIME_HUD_FRAMES } from '../timings.js';

const GOLD = '#d8b26a';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const EXIT_START = FULL_TIME_HUD_FRAMES - 12;

/** Full-time result + the P:5 points jump and next fixture. */
export const FullTimeStandingsHUD = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame >= FULL_TIME_HUD_FRAMES) return null;
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 190, mass: 0.75 } });
  const scale = interpolate(pop, [0, 1], [0.88, 1], clamp);
  const fade = interpolate(frame, [0, 8], [0, 1], clamp);
  const exit = interpolate(frame, [EXIT_START, FULL_TIME_HUD_FRAMES], [0, 1], clamp);
  const opacity = fade * (1 - exit);
  const exitY = exit * 18;
  const points = Math.round(interpolate(frame, [0, 12], [FULL_TIME.before.pts, FULL_TIME.after.pts], clamp));

  return (
    <AbsoluteFill style={{
      justifyContent: 'center',
      alignItems: 'center',
      pointerEvents: 'none',
      fontFamily: 'Arial, Helvetica, sans-serif',
    }}>
      <div style={{
        width: 940,
        opacity,
        transform: `translateY(${exitY}px) scale(${scale * (1 - exit * 0.04)})`,
        background: 'rgba(5,10,22,0.98)',
        border: `4px solid ${GOLD}`,
        borderRadius: 24,
        padding: '30px 34px',
        boxShadow: '0 26px 80px rgba(0,0,0,0.9)',
        textAlign: 'center',
      }}>
        <div style={{ color: 'rgba(255,255,255,0.65)', fontSize: 26, fontWeight: 800, letterSpacing: 5 }}>
          {FULL_TIME.label}
        </div>
        <div style={{ color: '#fff', fontSize: 40, fontWeight: 900, margin: '10px 0 4px', lineHeight: 1.12, whiteSpace: 'nowrap' }}>
          {FULL_TIME.scoreline}
        </div>
        <div style={{ width: 220, height: 3, backgroundColor: GOLD, margin: '16px auto' }} />

        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 16 }}>
          <span style={{ color: '#c7c3b8', fontSize: 40, fontWeight: 700 }}>{FULL_TIME.before.pts} pts</span>
          <span style={{ color: GOLD, fontSize: 42, fontWeight: 900 }}>→</span>
          <span style={{ color: GOLD, fontSize: 78, fontWeight: 900 }}>{points} pts</span>
        </div>

        <div style={{
          display: 'inline-flex',
          gap: 10,
          marginTop: 14,
          padding: '10px 20px',
          borderRadius: 12,
          backgroundColor: 'rgba(222,19,38,0.32)',
          border: '2px solid #ef4444',
          color: '#fff',
          fontSize: 28,
          fontWeight: 800,
        }}>
          <span>P {FULL_TIME.after.p}</span>
          <span>·</span>
          <span>{FULL_TIME.after.w}W {FULL_TIME.after.d}D {FULL_TIME.after.l}L</span>
          <span>·</span>
          <span>GD {FULL_TIME.after.gd}</span>
        </div>

        <div style={{ color: '#fff', fontSize: 28, fontWeight: 800, marginTop: 20, letterSpacing: 1 }}>
          {FULL_TIME.nextFixture}
        </div>
      </div>
    </AbsoluteFill>
  );
};
