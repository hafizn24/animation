import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

/** Brief white flash on hard cuts / goal moments. flashes: [{at, peak}] global frames. */
export const CutFlash = ({ flashes = [] }) => {
  const frame = useCurrentFrame();
  let opacity = 0;
  for (const f of flashes) {
    const d = frame - f.at;
    if (d >= 0 && d <= 6) opacity = Math.max(opacity, f.peak * (1 - d / 6));
  }
  if (opacity <= 0.001) return null;
  return <AbsoluteFill style={{ backgroundColor: '#fff', opacity, pointerEvents: 'none' }} />;
};
