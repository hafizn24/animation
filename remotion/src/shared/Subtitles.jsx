import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';

const GOLD = '#d8b26a';
const KEYWORD = '#f7d072';
const OUTLINE = '0 3px 0 #000, 3px 3px 0 #000, -3px 3px 0 #000, 3px -3px 0 #000, -3px -3px 0 #000, 0 0 16px rgba(0,0,0,0.95)';
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeOut = (v) => 1 - Math.pow(1 - clamp01(v), 3);

/** Highlight keywords: money/number tokens anywhere, plus the last word of
 *  the chunk (reference karaoke pop — the word just spoken lights up). */
const highlightChunk = (text) => {
  const words = text.split(/\s+/);
  return words.map((word, i) => {
    const money = /^(RM[\d,]+|[\d.,]+%?)$/i.test(word.replace(/[.,!?]+$/, ''));
    const last = i === words.length - 1;
    return (
      <span key={i}>
        <span style={(money || last) ? { color: KEYWORD } : undefined}>{word}</span>
        {i < words.length - 1 ? ' ' : ''}
      </span>
    );
  });
};
const highlightMoney = (text) => text.split(/(RM[\d,]+)/g).map((part, i) =>
  /^RM[\d,]+$/.test(part)
    ? <span key={i} style={{ color: KEYWORD, fontWeight: 900 }}>{part}</span>
    : <span key={i}>{part}</span>);

/** Chunk captions (reference vertical-story style): 1-3 outlined words at a
 *  time on a dark plate, lower third, synced to the audio span. Bold white
 *  sans, key word in bright gold, uppercase gold speaker label for dialogue. */
const ChunkCaptions = ({ chunks }) => {
  const frame = useCurrentFrame();
  const { height } = useVideoConfig();
  const active = [...chunks].reverse().find((c) => frame >= c.start && frame < c.end);
  if (!active) return null;
  const local = frame - active.start;
  const opacity = Math.max(0, Math.min(clamp01(local / 3), clamp01((active.end - frame) / 4)));
  const pop = easeOut(local / 6);
  const narration = active.narration !== false;
  return (
    <AbsoluteFill style={{
      justifyContent: 'flex-end', alignItems: 'center', pointerEvents: 'none',
      padding: `0 60px ${Math.round(height * 0.22)}px`,
    }}>
      <div style={{
        opacity, transform: `translateY(${(1 - pop) * 16}px) scale(${0.86 + pop * 0.14})`,
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        textAlign: 'center', maxWidth: 960,
      }}>
        {!narration && active.speakerLabel && (
          <div style={{
            display: 'block', marginBottom: 12, padding: '6px 20px', borderRadius: 8,
            background: GOLD, color: '#0b0f17',
            fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 900,
            fontSize: 23, letterSpacing: 4,
            boxShadow: '0 4px 14px rgba(0,0,0,0.55)',
          }}>{active.speakerLabel}</div>
        )}
        <div style={{
          display: 'inline-block', padding: '12px 30px 14px', borderRadius: 18,
          background: 'rgba(5, 8, 16, 0.84)',
          border: '2px solid rgba(216, 178, 106, 0.32)',
          boxShadow: '0 12px 38px rgba(0,0,0,0.65)',
          color: '#ffffff', fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 900,
          fontSize: 68, lineHeight: 1.08, letterSpacing: 0.5, textShadow: OUTLINE,
        }}>{highlightChunk(active.text)}</div>
      </div>
    </AbsoluteFill>
  );
};

/** Legacy full-line plate (kept as a fallback when format.captions.mode = 'line'). */
const LineCaptions = ({ lines }) => {
  const frame = useCurrentFrame();
  const { height } = useVideoConfig();
  const active = [...lines].reverse().find((l) => frame >= l.start && frame < l.end);
  if (!active) return null;
  const opacity = Math.max(0, Math.min(clamp01((frame - active.start) / 8), clamp01((active.end - frame) / 8)));
  const narration = active.narration !== false;
  return (
    <AbsoluteFill style={{
      justifyContent: 'flex-end', alignItems: 'center', pointerEvents: 'none',
      padding: `0 120px ${Math.round(height * 0.24)}px`,
    }}>
      <div style={{
        opacity, transform: `translateY(${(1 - opacity) * 10}px)`,
        background: 'rgba(5, 8, 16, 0.84)',
        border: `2px solid ${GOLD}55`,
        borderRadius: 18, padding: '20px 32px', maxWidth: 900, textAlign: 'center',
        boxShadow: '0 9px 36px rgba(0,0,0,0.7)',
      }}>
        {!narration && active.speakerLabel && (
          <div style={{
            display: 'inline-block', marginBottom: 10, padding: '5px 16px', borderRadius: 8,
            background: GOLD, color: '#0b0f17',
            fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 900, fontSize: 21,
            letterSpacing: 4,
          }}>{active.speakerLabel}</div>
        )}
        <div style={{
          color: '#ffffff', fontFamily: 'Arial, Helvetica, sans-serif',
          fontSize: 42, fontWeight: 900, lineHeight: 1.22, textShadow: OUTLINE,
        }}>{highlightMoney(active.text)}</div>
      </div>
    </AbsoluteFill>
  );
};

/** Dual caption layer. `mode = 'chunk'` renders timed word chunks; `'line'`
 *  renders the classic full-line plate. Both share the bold outlined style. */
export const Subtitles = ({ lines = [], chunks = null, mode = 'line' }) => {
  if (mode === 'chunk' && Array.isArray(chunks) && chunks.length > 0) {
    return <ChunkCaptions chunks={chunks} />;
  }
  return <LineCaptions lines={lines} />;
};
