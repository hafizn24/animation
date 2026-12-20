import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import seasonConfig from '../../../season.config.json';

const GOLD = '#e2bd74';
const CRIMSON = '#c8202c';
const FONT = '"Arial Black", "Arial Bold", Arial, Helvetica, sans-serif';
const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

/** Clean black series end card. No CTA, no credits. */
export const EndCard = ({ episode, durationInFrames = 72 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 10, durationInFrames - 10, durationInFrames], [1, 1, 1, 0], clampOpts);
  const pop = interpolate(frame, [0, 12], [0.92, 1], clampOpts);
  const stripe = interpolate(frame, [0, 16], [0, 1], clampOpts);
  const division = seasonConfig.league?.division ?? null;
  return (
    <AbsoluteFill style={{
      backgroundColor: '#04070e', justifyContent: 'center', alignItems: 'center',
      backgroundImage: 'radial-gradient(ellipse 75% 45% at 50% 50%, rgba(200,32,44,0.22) 0%, rgba(4,7,14,0) 70%), repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0 2px, transparent 2px 90px)',
    }}>
      <div style={{ opacity, transform: `scale(${pop})`, textAlign: 'center', fontFamily: FONT }}>
        <div style={{
          display: 'inline-block', padding: '8px 24px', border: `2px solid ${GOLD}`,
          borderRadius: 999, color: GOLD, fontSize: 24, fontWeight: 900, letterSpacing: 6,
          marginBottom: 26,
        }}>
          {seasonConfig.season ? `MUSIM ${seasonConfig.season}` : 'MUSIM'}
          {division ? ` · DIVISYEN ${division}` : ''}
        </div>
        <div style={{
          fontSize: 96, fontWeight: 900, color: '#fff', letterSpacing: 4,
          textTransform: 'uppercase', lineHeight: 1,
          textShadow: '0 6px 0 rgba(0,0,0,0.6), 0 0 46px rgba(226,189,116,0.28)',
        }}>
          {seasonConfig.club}
        </div>
        <div style={{
          width: 520 * stripe, height: 9, margin: '28px auto 24px', borderRadius: 5,
          background: `linear-gradient(90deg, ${GOLD} 0%, ${CRIMSON} 50%, ${GOLD} 100%)`,
          boxShadow: '0 6px 20px rgba(0,0,0,0.6)',
        }} />
        <div style={{ fontSize: 40, color: GOLD, letterSpacing: 10, fontWeight: 900 }}>
          EPISOD {episode}
        </div>
      </div>
    </AbsoluteFill>
  );
};
