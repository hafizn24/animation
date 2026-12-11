import React from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';

const GOLD = '#d8b26a';

/** 0-2s pattern-interrupt hook overlay, spring-pop inside the safe area. */
export const HookTitle = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();
  const scale = spring({ frame, fps, config: { damping: 200, stiffness: 260 } });
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', justifyContent: 'flex-start', alignItems: 'center' }}>
      <div style={{
        marginTop: Math.round(height * 0.185), transform: `scale(${0.6 + scale * 0.4})`, opacity: scale,
        background: 'rgba(5, 8, 16, 0.78)', border: `2px solid ${GOLD}`,
        borderRadius: 18, padding: '20px 44px', textAlign: 'center',
      }}>
        <div style={{
          color: '#ffffff', fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 900,
          fontSize: 62, letterSpacing: 3, lineHeight: 1.1,
        }}>{text}</div>
      </div>
    </AbsoluteFill>
  );
};
