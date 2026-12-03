import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';

const GOLD = '#d8b26a';
const ACCENTS = {
  JURULATIH: '#8fc0ff',
  COACH: '#8fc0ff',
  AZAM: '#ff8a75',
  RIZAL: '#f4cf6a',
};

// Active keywords get a speaker-tinted highlight so a phone viewer can track
// the stakes even with the sound off. Display text still mirrors audio-script.
const KEYWORDS = /\b(lima ringgit|kanan|stadium|nombor tujuh|aim)\b/gi;

const highlight = (text, accent) => {
  const parts = [];
  let last = 0;
  let match;
  KEYWORDS.lastIndex = 0;
  while ((match = KEYWORDS.exec(text)) !== null) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    parts.push(
      <span key={`${match.index}-${match[0]}`} style={{ color: accent, fontWeight: 900 }}>
        {match[0]}
      </span>,
    );
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
};

/**
 * Episode 11 dual subtitles: narration stays gold italic serif, dialogue stays
 * white sans with a gold label (PRODUCTION_RULES.md §4), but the plate is lifted
 * to bottom: 280px so it clears Shorts/Reels UI and never covers a face.
 */
export const Episode11Subtitles = ({
  text,
  en,
  speaker,
  isNarration = false,
  fromFrame = 0,
  toFrame = 0,
  bottomPx = 280,
}) => {
  const frame = useCurrentFrame();
  const accent = isNarration ? GOLD : (ACCENTS[speaker] || GOLD);
  const opacity = Math.min(
    interpolate(frame, [fromFrame, fromFrame + 7], [0, 1], {
      extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    }),
    interpolate(frame, [toFrame - 7, toFrame + 6], [1, 0], {
      extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    }),
  );
  if (opacity <= 0.001) return null;

  const stroke = '-2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000, 0 4px 12px #000';
  return (
    <AbsoluteFill
      style={{
        justifyContent: 'flex-end',
        alignItems: 'center',
        padding: `0 132px ${bottomPx}px`,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          width: '100%',
          textAlign: 'center',
          opacity,
          transform: `translateY(${(1 - opacity) * 14}px)`,
          background: 'rgba(4, 7, 13, 0.84)',
          border: `2px solid ${accent}55`,
          borderRadius: 22,
          padding: '22px 28px 24px',
          boxShadow: '0 10px 40px rgba(0,0,0,0.8)',
        }}
      >
        {speaker && !isNarration ? (
          <div
            style={{
              color: accent,
              fontFamily: 'Arial, Helvetica, sans-serif',
              fontSize: 30,
              fontWeight: 900,
              letterSpacing: 8,
              textTransform: 'uppercase',
              marginBottom: 12,
              textShadow: stroke,
            }}
          >
            {speaker}
          </div>
        ) : null}
        <div
          style={{
            color: isNarration ? GOLD : '#fffdf5',
            fontFamily: isNarration ? 'Georgia, serif' : 'Arial, Helvetica, sans-serif',
            fontStyle: isNarration ? 'italic' : 'normal',
            fontSize: isNarration ? 48 : 54,
            fontWeight: 900,
            lineHeight: 1.18,
            letterSpacing: 0.5,
            textShadow: stroke,
            WebkitTextStroke: '3px #000',
          }}
        >
          {isNarration ? text : highlight(text, accent)}
        </div>
        {en ? (
          <div
            style={{
              color: isNarration ? '#c9b38a' : '#d7d3c8',
              fontFamily: 'Arial, Helvetica, sans-serif',
              fontStyle: isNarration ? 'italic' : 'normal',
              fontSize: 28,
              lineHeight: 1.2,
              marginTop: 12,
              textShadow: stroke,
            }}
          >
            {en}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
