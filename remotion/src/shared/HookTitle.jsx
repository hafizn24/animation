import React from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';

const GOLD = '#d8b26a';
const KEYWORD = '#f7d072';
const OUTLINE = '0 3px 0 #000, 3px 3px 0 #000, -3px 3px 0 #000, 3px -3px 0 #000, -3px -3px 0 #000';

/** 0-2s pattern-interrupt hook overlay, spring-pop inside the safe area.
 *  Bold white sans with the last word in bright gold (reference headline
 *  style). Opacity is 1 from frame 0 — readable in the very first frame. */
export const HookTitle = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 200, stiffness: 260 } });
  const words = (text ?? '').split(/\s+/);
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', justifyContent: 'flex-start', alignItems: 'center' }}>
      <div style={{
        marginTop: Math.round(height * 0.165), transform: `scale(${0.86 + pop * 0.14})`, opacity: 1,
        maxWidth: 940, background: 'rgba(5, 8, 16, 0.9)', border: `3px solid ${GOLD}`,
        borderRadius: 18, padding: '22px 44px', textAlign: 'center',
        boxShadow: '0 14px 50px rgba(0,0,0,0.75)',
      }}>
        <div style={{
          color: '#ffffff', fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 900,
          fontSize: 64, letterSpacing: 1.5, lineHeight: 1.12, textShadow: OUTLINE,
        }}>
          {words.map((word, i) => (
            <span key={i} style={i === words.length - 1 ? { color: KEYWORD } : undefined}>
              {word}{i < words.length - 1 ? ' ' : ''}
            </span>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
