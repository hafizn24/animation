import React from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';

const GOLD = '#d8b26a';

/** 0-2s pattern-interrupt hook overlay, spring-pop inside the safe area.
 *  Opacity is 1 from frame 0 — the hook must be readable in the very first frame. */
export const HookTitle = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 200, stiffness: 260 } });
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', justifyContent: 'flex-start', alignItems: 'center' }}>
      <div style={{
        marginTop: Math.round(height * 0.185), transform: `scale(${0.86 + pop * 0.14})`, opacity: 1,
        background: 'rgba(5, 8, 16, 0.86)', border: `2px solid ${GOLD}`,
        borderRadius: 18, padding: '20px 44px', textAlign: 'center',
        boxShadow: '0 14px 50px rgba(0,0,0,0.75)',
      }}>
        <div style={{
          color: '#ffffff', fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 900,
          fontSize: 62, letterSpacing: 3, lineHeight: 1.1, textShadow: '0 3px 14px rgba(0,0,0,0.6)',
        }}>{text}</div>
      </div>
    </AbsoluteFill>
  );
};
