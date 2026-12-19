import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';

const KEYWORD = '#ffd447';
const FONT = '"Arial Black", "Arial Bold", Arial, Helvetica, sans-serif';
const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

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

/** Scene location card (reference title style): uppercase yellow kicker above
 *  a huge bold white outlined title with a yellow underline bar. No plate. */
export const SceneTitle = ({ kicker = null, title, durationInFrames = 42 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame,
    [0, 5, durationInFrames - 7, durationInFrames], [0, 1, 1, 0], clampOpts);
  const rise = interpolate(frame, [0, 8], [30, 0], clampOpts);
  const scale = interpolate(frame, [0, 8], [1.14, 1], clampOpts);
  const text = (title ?? '').toUpperCase();
  const fontSize = text.length > 22 ? 58 : text.length > 15 ? 68 : 78;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', alignItems: 'center', justifyContent: 'flex-start' }}>
      <div style={{
        marginTop: 172, opacity, transform: `translateY(${rise}px) scale(${scale})`,
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        fontFamily: FONT, textAlign: 'center', padding: '0 44px',
      }}>
        {kicker && (
          <div style={{
            color: KEYWORD, fontSize: 30, fontWeight: 900, letterSpacing: 4,
            lineHeight: 1.1, marginBottom: 8, textTransform: 'uppercase',
            textShadow: outlineShadow(5, 4),
          }}>{kicker.toUpperCase()}</div>
        )}
        <div style={{
          color: '#ffffff', fontSize, fontWeight: 900, letterSpacing: 1.5,
          lineHeight: 1.0, textTransform: 'uppercase',
          textShadow: outlineShadow(Math.round(fontSize * 0.09), Math.round(fontSize * 0.11)),
        }}>{text}</div>
        <div style={{
          width: 280, height: 9, backgroundColor: KEYWORD, marginTop: 16,
          borderRadius: 5, boxShadow: '0 5px 0 #000',
        }} />
      </div>
    </AbsoluteFill>
  );
};
