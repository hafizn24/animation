import React from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';

const KEYWORD = '#ffd447';
const FONT = '"Arial Black", "Arial Bold", Arial, Helvetica, sans-serif';

const outlineShadow = (radius, drop = 10) => {
  const parts = [];
  const N = 16;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    parts.push(`${(Math.cos(a) * radius).toFixed(1)}px ${(Math.sin(a) * radius).toFixed(1)}px 0 #000`);
  }
  parts.push(`0 ${drop}px ${Math.round(drop * 1.6)}px rgba(0,0,0,0.8)`);
  return parts.join(', ');
};

/** 0-2s pattern-interrupt hook (reference title style): huge bold UPPERCASE
 *  white text with a thick black outline, last word in yellow, and a short
 *  yellow underline bar. No plate; opacity is 1 from frame 0. */
export const HookTitle = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 260, mass: 0.6 } });
  const words = (text ?? '').trim().toUpperCase().split(/\s+/).filter(Boolean);
  const chars = words.join(' ').length;
  const fontSize = chars > 26 ? 68 : chars > 18 ? 80 : 94;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', justifyContent: 'flex-start', alignItems: 'center' }}>
      <div style={{
        marginTop: Math.round(height * 0.135),
        transform: `scale(${0.72 + pop * 0.28}) rotate(${(1 - pop) * -2}deg)`,
        opacity: 1, maxWidth: 1000, padding: '0 44px', textAlign: 'center',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
      }}>
        <div style={{
          color: '#ffffff', fontFamily: FONT, fontWeight: 900, fontSize,
          letterSpacing: 1, lineHeight: 1.02, textTransform: 'uppercase',
          textShadow: outlineShadow(Math.round(fontSize * 0.095), Math.round(fontSize * 0.12)),
        }}>
          {words.map((word, i) => (
            <span key={i} style={i === words.length - 1 ? { color: KEYWORD } : undefined}>
              {word}{i < words.length - 1 ? ' ' : ''}
            </span>
          ))}
        </div>
        <div style={{
          width: Math.round(150 + pop * 130), height: 10, marginTop: 18,
          background: KEYWORD, borderRadius: 5,
          boxShadow: '0 6px 0 #000, 0 10px 24px rgba(0,0,0,0.6)',
        }} />
      </div>
    </AbsoluteFill>
  );
};
