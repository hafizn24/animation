import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';

const CRIMSON = '#991B1B';
const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

/**
 * Live top alert pill. Pure white bold text on deep crimson (#991B1B) with a
 * light border and dark text-shadow — WCAG AAA on mobile. No red-on-salmon.
 */
export const StandingsHUD = ({ windows = [], text = 'KAPTENSI TERBUKA · STADIUM AT RISK' }) => {
  const frame = useCurrentFrame();
  const active = windows.some(([from, to]) => frame >= from && frame < to);
  if (!active) return null;

  const opacity = Math.min(
    interpolate(frame, [windows[0][0], windows[0][0] + 8], [0, 1], clampOpts),
    1,
  );

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div style={{
        position: 'absolute',
        top: 46,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        opacity,
      }}>
        <div style={{
          backgroundColor: CRIMSON,
          border: '3px solid #FCA5A5',
          borderRadius: 999,
          padding: '12px 30px',
          color: '#FFFFFF',
          fontFamily: 'Arial, Helvetica, sans-serif',
          fontSize: 34,
          fontWeight: 900,
          letterSpacing: 1.4,
          textShadow: '0 2px 5px rgba(0,0,0,0.9)',
          boxShadow: '0 8px 28px rgba(0,0,0,0.75)',
          whiteSpace: 'nowrap',
        }}>
          {text}
        </div>
      </div>
    </AbsoluteFill>
  );
};
