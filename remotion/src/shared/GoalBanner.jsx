import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

const GOLD = '#ffd447';
const FONT = '"Arial Black", "Arial Bold", Arial, Helvetica, sans-serif';
const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

/** Broadcast goal graphic: slams in at the net, holds, and slides out.
 *  Pure f(frame); sits above the caption bar, clear of the HUD. */
export const GoalBanner = ({ goal }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 12, stiffness: 240, mass: 0.55 } });
  const out = interpolate(frame, [34, 44], [1, 0], clampOpts);
  const opacity = Math.min(interpolate(frame, [0, 3], [0, 1], clampOpts), out);
  const sweep = interpolate(frame, [0, 10], [-60, 0], clampOpts);
  return (
    <div style={{
      position: 'absolute', top: 520, left: 0, right: 0, display: 'flex',
      justifyContent: 'center', pointerEvents: 'none', opacity,
      transform: `translateX(${sweep}px) scale(${0.82 + pop * 0.18})`,
    }}>
      <div style={{
        position: 'relative', transform: 'skewX(-7deg)', padding: '16px 54px 18px',
        background: goal.isBuluh
          ? 'linear-gradient(100deg, #a3131d 0%, #d81f2a 48%, #8b1019 100%)'
          : 'linear-gradient(100deg, #1b2638 0%, #2c3d58 50%, #141c2b 100%)',
        borderTop: `4px solid ${GOLD}`, borderBottom: `4px solid ${GOLD}`,
        boxShadow: '0 20px 60px rgba(0,0,0,0.72), 0 0 60px rgba(255,180,60,0.22)',
        textAlign: 'center', fontFamily: FONT,
      }}>
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(115deg, rgba(255,255,255,0.26) 0%, rgba(255,255,255,0) 38%)',
        }} />
        <div style={{
          color: GOLD, fontSize: 30, fontWeight: 900, letterSpacing: 6, lineHeight: 1,
          textShadow: '0 3px 0 rgba(0,0,0,0.55)',
        }}>
          {goal.isBuluh ? 'GOL!!' : 'GOL LAWAN'}
        </div>
        <div style={{
          color: '#fff', fontSize: 46, fontWeight: 900, letterSpacing: 1, lineHeight: 1.08,
          marginTop: 4, textTransform: 'uppercase', whiteSpace: 'nowrap',
          textShadow: '0 4px 0 rgba(0,0,0,0.55)',
        }}>
          {goal.label}
        </div>
      </div>
    </div>
  );
};
