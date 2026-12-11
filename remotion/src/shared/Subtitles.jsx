import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';

const GOLD = '#d8b26a';
const highlight = (text, narration) => text.split(/(RM[\d,]+)/g).map((part, i) =>
  /^RM[\d,]+$/.test(part)
    ? <span key={i} style={{ color: narration ? '#ffffff' : GOLD, fontWeight: 800 }}>{part}</span>
    : <span key={i}>{part}</span>);

/** Dual subtitle plate: narration = gold italic serif, no label;
 *  character dialogue = white sans with uppercase gold speaker label. */
export const Subtitles = ({ lines = [] }) => {
  const frame = useCurrentFrame();
  const { height } = useVideoConfig();
  const active = [...lines].reverse().find((l) => frame >= l.start && frame < l.end);
  if (!active) return null;
  const opacity = Math.max(0, Math.min(
    Math.min(1, (frame - active.start) / 8), Math.min(1, (active.end - frame) / 8)));
  const narration = active.narration !== false;
  return (
    <AbsoluteFill style={{
      justifyContent: 'flex-end', alignItems: 'center', pointerEvents: 'none',
      padding: `0 200px ${Math.round(height * 0.27)}px 100px`,
    }}>
      <div style={{
        opacity, transform: `translateY(${(1 - opacity) * 10}px)`,
        background: 'rgba(5, 8, 16, 0.82)',
        border: `1px solid ${narration ? GOLD + '55' : GOLD + '88'}`,
        borderRadius: 16, padding: '18px 28px', maxWidth: 860, textAlign: 'center',
        boxShadow: '0 9px 36px rgba(0,0,0,0.7)',
      }}>
        {!narration && active.speakerLabel && (
          <div style={{
            color: GOLD, fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 700,
            fontSize: 21, letterSpacing: 4, marginBottom: 8,
          }}>{active.speakerLabel}</div>
        )}
        <div style={narration ? {
          color: GOLD, fontFamily: 'Georgia, serif', fontStyle: 'italic',
          fontSize: 37, lineHeight: 1.25,
        } : {
          color: '#f7f4ea', fontFamily: 'Arial, Helvetica, sans-serif',
          fontSize: 35, fontWeight: 500, lineHeight: 1.25,
        }}>{highlight(active.text, narration)}</div>
      </div>
    </AbsoluteFill>
  );
};
