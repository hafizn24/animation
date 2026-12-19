import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';

const GOLD = '#d8b26a';
const KEYWORD = '#ffd447';
const FONT = '"Arial Black", "Arial Bold", Arial, Helvetica, sans-serif';
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeOut = (v) => 1 - Math.pow(1 - clamp01(v), 3);

/** Thick multi-direction outline + drop shadow (reference caption look). */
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

/** Highlight keywords: money/number tokens anywhere, plus the last word of
 *  the chunk (reference karaoke pop — the word just spoken lights up yellow). */
const isKeyWord = (word, i, count) => {
  const bare = word.replace(/[.,!?;:]+$/g, '');
  const money = /^(RM[\d,]+|[\d.,]+%?)$/i.test(bare);
  return money || i === count - 1;
};

const captionFontSize = (text) => {
  const words = text.split(/\s+/);
  const longest = Math.max(...words.map((w) => w.length));
  const chars = text.length;
  if (longest >= 12 || chars >= 22) return 70;
  if (longest >= 9 || chars >= 16) return 82;
  if (longest >= 7 || chars >= 11) return 92;
  return 102;
};

const Words = ({ words }) => words.map((word, i) => (
  <span key={i} style={isKeyWord(word, i, words.length) ? { color: KEYWORD } : undefined}>
    {word}{i < words.length - 1 ? ' ' : ''}
  </span>
));

/** Chunk captions (reference vertical-story style): huge bold UPPERCASE white
 *  text, thick black outline, yellow key word, no plate, centred low in the
 *  frame. Pop-in per chunk; dialogue adds an uppercase gold speaker label
 *  above the caption (outlined, no chip). */
const ChunkCaptions = ({ chunks }) => {
  const frame = useCurrentFrame();
  const { height } = useVideoConfig();
  const active = [...chunks].reverse().find((c) => frame >= c.start && frame < c.end);
  if (!active) return null;
  const local = frame - active.start;
  const opacity = Math.min(clamp01(local / 3), clamp01((active.end - frame) / 3));
  const pop = easeOut(local / 7);
  const narration = active.narration !== false;
  const words = active.text.trim().toUpperCase().split(/\s+/);
  const fontSize = captionFontSize(active.text);
  return (
    <AbsoluteFill style={{
      justifyContent: 'flex-end', alignItems: 'center', pointerEvents: 'none',
      padding: `0 40px ${Math.round(height * 0.235)}px`,
    }}>
      <div style={{
        opacity,
        transform: `translateY(${(1 - pop) * 18}px) scale(${0.74 + pop * 0.26}) rotate(${(1 - pop) * -1.6}deg)`,
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        textAlign: 'center', maxWidth: 1000,
      }}>
        {!narration && active.speakerLabel && (
          <div style={{
            color: KEYWORD, fontFamily: FONT, fontWeight: 900, fontSize: 34,
            letterSpacing: 4, lineHeight: 1, marginBottom: 12,
            textShadow: outlineShadow(5, 4),
          }}>{active.speakerLabel.toUpperCase()}</div>
        )}
        <div style={{
          color: '#ffffff', fontFamily: FONT, fontWeight: 900, fontSize,
          lineHeight: 1.04, letterSpacing: 0.5, textTransform: 'uppercase',
          textShadow: outlineShadow(Math.max(6, Math.round(fontSize * 0.085)), Math.round(fontSize * 0.11)),
        }}>
          <Words words={words} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Legacy full-line plate (kept as a fallback when format.captions.mode = 'line'). */
const highlightMoney = (text) => text.split(/(RM[\d,]+)/g).map((part, i) =>
  /^RM[\d,]+$/.test(part)
    ? <span key={i} style={{ color: KEYWORD, fontWeight: 900 }}>{part}</span>
    : <span key={i}>{part}</span>);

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
      padding: `0 80px ${Math.round(height * 0.235)}px`,
    }}>
      <div style={{
        opacity, transform: `translateY(${(1 - opacity) * 10}px)`,
        maxWidth: 1000, textAlign: 'center',
      }}>
        {!narration && active.speakerLabel && (
          <div style={{
            display: 'inline-block', marginBottom: 10, color: KEYWORD,
            fontFamily: FONT, fontWeight: 900, fontSize: 32, letterSpacing: 4,
            textShadow: outlineShadow(5, 4),
          }}>{active.speakerLabel.toUpperCase()}</div>
        )}
        <div style={{
          color: '#ffffff', fontFamily: FONT, fontSize: 62, fontWeight: 900,
          lineHeight: 1.08, textTransform: 'uppercase',
          textShadow: outlineShadow(6, 8),
        }}>{highlightMoney(active.text)}</div>
      </div>
    </AbsoluteFill>
  );
};

/** Dual caption layer. `mode = 'chunk'` renders timed word chunks; `'line'`
 *  renders the full-line fallback. Both share the bold outlined style. */
export const Subtitles = ({ lines = [], chunks = null, mode = 'line' }) => {
  if (mode === 'chunk' && Array.isArray(chunks) && chunks.length > 0) {
    return <ChunkCaptions chunks={chunks} />;
  }
  return <LineCaptions lines={lines} />;
};

export { GOLD };
