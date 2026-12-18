import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';

const GOLD = '#f7d072';
const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const OUTLINE = '0 3px 0 #000, 3px 3px 0 #000, -3px 3px 0 #000, 3px -3px 0 #000, -3px -3px 0 #000, 0 0 18px rgba(0,0,0,0.9)';

/** Scene location card (reference vertical-story style): uppercase gold
 *  kicker above a bold white title with a gold underline bar, no plate.
 *  Sits below the status strip; hidden on the hook / HUD scenes by timings. */
export const SceneTitle = ({ kicker = null, title, durationInFrames = 42 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame,
    [0, 6, durationInFrames - 8, durationInFrames], [0, 1, 1, 0], clampOpts);
  const rise = interpolate(frame, [0, 8], [14, 0], clampOpts);
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', alignItems: 'center', justifyContent: 'flex-start' }}>
      <div style={{
        marginTop: 196, opacity, transform: `translateY(${rise}px)`,
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        fontFamily: 'Arial, Helvetica, sans-serif', textAlign: 'center',
        textShadow: OUTLINE,
      }}>
        {kicker && (
          <div style={{
            color: GOLD, fontSize: 25, fontWeight: 900, letterSpacing: 3,
            lineHeight: 1.1, marginBottom: 4,
          }}>{kicker}</div>
        )}
        <div style={{
          color: '#ffffff', fontSize: 52, fontWeight: 900, letterSpacing: 1.5,
          lineHeight: 1.05, padding: '0 40px',
        }}>{title}</div>
        <div style={{ width: 230, height: 6, backgroundColor: GOLD, marginTop: 10, borderRadius: 3 }} />
      </div>
    </AbsoluteFill>
  );
};
