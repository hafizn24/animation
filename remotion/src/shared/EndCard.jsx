import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import seasonConfig from '../../../season.config.json';

const GOLD = '#d8b26a';
const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

/** Clean black series end card. No CTA, no credits. */
export const EndCard = ({ episode, durationInFrames = 72 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 10, durationInFrames - 10, durationInFrames], [1, 1, 1, 0], clampOpts);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ opacity, textAlign: 'center', fontFamily: 'Georgia, serif' }}>
        <div style={{ fontSize: 72, fontWeight: 700, color: '#fff', letterSpacing: 2 }}>{seasonConfig.club}</div>
        <div style={{ width: 280, height: 3, backgroundColor: GOLD, margin: '22px auto' }} />
        <div style={{ fontSize: 36, color: GOLD, letterSpacing: 5, fontWeight: 700 }}>EPISOD {episode}</div>
      </div>
    </AbsoluteFill>
  );
};
