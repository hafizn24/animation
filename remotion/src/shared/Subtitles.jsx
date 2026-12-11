import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';

const GOLD = '#d8b26a';
const highlight = (text) => text.split(/(RM[\d,]+)/g).map((part, i) =>
  /^RM[\d,]+$/.test(part)
    ? <span key={i} style={{ color: '#ffffff', fontWeight: 800 }}>{part}</span>
    : <span key={i}>{part}</span>);

/** Narration-only subtitle plate (owner-POV pure V.O. format).
 *  Gold italic serif for narration, lifted above the Shorts bottom zone. */
export const Subtitles = ({ lines = [] }) => {
  const frame = useCurrentFrame();
  const { height } = useVideoConfig();
  const active = [...lines].reverse().find((l) => frame >= l.start && frame < l.end);
  if (!active) return null;
  const opacity = Math.max(0, Math.min(
    Math.min(1, (frame - active.start) / 8), Math.min(1, (active.end - frame) / 8)));
  return (
    <AbsoluteFill style={{
      justifyContent: 'flex-end', alignItems: 'center', pointerEvents: 'none',
      padding: `0 110px ${Math.round(height * 0.27)}px`,
    }}>
      <div style={{
        opacity, transform: `translateY(${(1 - opacity) * 10}px)`,
        background: 'rgba(5, 8, 16, 0.82)', border: `1px solid ${GOLD}55`,
        borderRadius: 16, padding: '18px 28px', maxWidth: 860, textAlign: 'center',
        boxShadow: '0 9px 36px rgba(0,0,0,0.7)',
      }}>
        <div style={{
          color: GOLD, fontFamily: 'Georgia, serif', fontStyle: 'italic',
          fontSize: 37, lineHeight: 1.25,
        }}>{highlight(active.text)}</div>
      </div>
    </AbsoluteFill>
  );
};
