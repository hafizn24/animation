import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

const GOLD = '#d8b26a';
const S = 1.5;
const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

/** 1080x1920-scale version of the series HookTitle (frames 0-45, 1.5s). */
export const HookTitleE5 = ({ title, pill, fromFrame = 0, toFrame = 45, centered = false, immediate = false, titleSize = 40, topRatio = 0.18 }) => {
  const frame = useCurrentFrame();
  const { fps, height, width } = useVideoConfig();
  const local = frame - fromFrame;
  if (local < 0 || local > toFrame) return null;

  const pop = spring({ frame: local, fps, config: { damping: 13, stiffness: 190, mass: 0.72 } });
  const scale = interpolate(pop, [0, 1], [0.74, 1], clampOpts);
  const enter = immediate ? 1 : interpolate(local, [0, 2], [0.35, 1], clampOpts);
  const exit = interpolate(local, [toFrame - 8, toFrame], [1, 0], clampOpts);
  const opacity = Math.min(enter, exit);

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          top: centered ? '50%' : Math.round(height * topRatio),
          left: centered ? '50%' : 56 * S,
          right: centered ? 'auto' : 120 * S,
          width: centered ? '86%' : 'auto',
          opacity,
          transform: centered ? `translate(-50%, -50%) scale(${scale})` : `scale(${scale})`,
          transformOrigin: centered ? 'center center' : 'left center',
          textAlign: centered ? 'center' : 'left',
        }}
      >
        {pill ? (
          <div
            style={{
              display: 'inline-block',
              color: '#0c1016',
              background: GOLD,
              fontFamily: 'Arial, Helvetica, sans-serif',
              fontSize: Math.round(13 * S),
              fontWeight: 'bold',
              letterSpacing: 2.2 * S,
              padding: `${6 * S}px ${12 * S}px`,
              borderRadius: 4 * S,
              marginBottom: 14 * S,
              boxShadow: '0 6px 24px rgba(0,0,0,0.75)',
            }}
          >
            {pill}
          </div>
        ) : null}
        <div
          style={{
            color: '#fff8e8',
            fontFamily: 'Arial Black, Arial, Helvetica, sans-serif',
            fontSize: Math.round(titleSize * S),
            lineHeight: 1.1,
            fontWeight: 'bold',
            letterSpacing: 0.4 * S,
            textTransform: 'uppercase',
            textShadow:
              '0 4px 0 #7a1c12, 0 8px 0 rgba(0,0,0,0.55), 0 0 30px rgba(0,0,0,0.95)',
            background: 'linear-gradient(90deg, rgba(120,26,16,0.75), rgba(120,26,16,0))',
            borderLeft: `${6 * S}px solid ${GOLD}`,
            padding: `${12 * S}px ${16 * S}px`,
            borderRadius: 6 * S,
            maxWidth: Math.round(width * (centered ? 0.86 : 0.72)),
          }}
        >
          {title}
        </div>
      </div>
    </AbsoluteFill>
  );
};
