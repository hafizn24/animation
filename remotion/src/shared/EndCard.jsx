import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import seasonConfig from '../../../season.config.json';

const GOLD = '#d8b26a';
const FONT = '"Arial Black", "Arial Bold", Arial, Helvetica, sans-serif';
const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

/** Clean black series end card. No CTA, no credits. */
export const EndCard = ({ episode, durationInFrames = 72 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 10, durationInFrames - 10, durationInFrames], [1, 1, 1, 0], clampOpts);
  const pop = interpolate(frame, [0, 12], [0.92, 1], clampOpts);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ opacity, transform: `scale(${pop})`, textAlign: 'center', fontFamily: FONT }}>
        <div style={{ fontSize: 74, fontWeight: 900, color: '#fff', letterSpacing: 3, textTransform: 'uppercase' }}>
          {seasonConfig.club}
        </div>
        <div style={{ width: 300, height: 7, backgroundColor: GOLD, margin: '24px auto', borderRadius: 4 }} />
        <div style={{ fontSize: 34, color: GOLD, letterSpacing: 6, fontWeight: 900 }}>EPISOD {episode}</div>
      </div>
    </AbsoluteFill>
  );
};
