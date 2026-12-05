/**
 * Buluh FC — Reusable Recap Card Component
 * 
 * Generic component for recap/recap cards in the cold open. Can be reused
 * across episodes for similar "Last Match" style cards.
 * 
 * Ponytail: Extracted from Episode 11's ColdOpenRecap components to create
 * a shared, typed, reusable component. Future episodes can use this in 1 line.
 */

import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { cutFlashEnvelope, overshootProgress } from '../presets/index.js';

const GOLD = '#d8b26a';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

export interface RecapCardProps {
  /** Badge title in Malay and English */
  badge?: { ms: string; en: string };
  /** Main headline */
  headline: string;
  /** Subheadline or scoreline */
  subheadline?: string;
  /** Caption in Malay and English */
  caption?: { ms: string; en: string };
  /** Matchday number */
  matchday?: number;
  /** Width of the card */
  width?: number;
  /** Shake intensity (0-1) */
  shakeIntensity?: number;
  /** Pop effect intensity */
  popIntensity?: number;
  /** Frame start */
  fromFrame?: number;
  /** Fade-out start frame */
  fadeOutFromFrame?: number;
  /** Current frame from Remotion context */
  frame?: number;
  /** Background gradient colors */
  gradient?: [string, string];
  /** Border color */
  borderColor?: string;
  /** Box shadow color */
  boxShadowColor?: string;
}

/**
 * Bilingual text display.
 */
const Bilingual = ({
  ms,
  en,
  color = '#f7f4ea',
  msSize = 22,
  enSize = 19,
}: {
  ms: string;
  en: string;
  color?: string;
  msSize?: number;
  enSize?: number;
}) => (
  <div style={{ textAlign: 'center', lineHeight: 1.25 }}>
    <div style={{ color, fontSize: msSize, fontWeight: 900, letterSpacing: 1.2 }}>{ms}</div>
    <div
      style={{
        color: 'rgba(247,244,234,0.72)',
        fontSize: enSize,
        fontWeight: 600,
        letterSpacing: 0.7,
        marginTop: 3,
      }}
    >
      {en}
    </div>
  </div>
);

/**
 * Recap card with shake/pop effects and gradient background.
 */
export const RecapCard = ({
  badge,
  headline,
  subheadline,
  caption,
  matchday,
  width = 840,
  shakeIntensity = 0.5,
  popIntensity = 0.14,
  fromFrame = 0,
  fadeOutFromFrame = 0,
  frame = 0,
  gradient = ['rgba(90,14,18,0.96)', 'rgba(8,12,20,0.94)'],
  borderColor = GOLD,
  boxShadowColor = 'rgba(0,0,0,0.85)',
}: RecapCardProps) => {
  const local = frame - fromFrame;
  const pop = overshootProgress(frame, { fromFrame, durationFrames: 11 });
  const exit = fadeOutFromFrame > 0
    ? interpolate(local, [fadeOutFromFrame - fadeOutFromFrame - 6, fadeOutFromFrame - fadeOutFromFrame], [1, 0], clamp)
    : 1;

  const shake = shakeIntensity > 0
    ? Math.sin(local * 2.6) * (1 - local / (fadeOutFromFrame - fromFrame || 100)) * shakeIntensity * 7
    : 0;

  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', pointerEvents: 'none' }}>
      <div
        style={{
          width,
          transform: `translateX(${shake}px) scale(${0.86 + 0.14 * pop})`,
          opacity: exit,
          background: `linear-gradient(135deg, ${gradient[0]}, ${gradient[1]})`,
          border: `3px solid ${borderColor}`,
          borderRadius: 16,
          padding: '26px 30px 30px',
          boxShadow: `0 18px 70px ${boxShadowColor}, 0 0 44px rgba(222,19,38,0.35)`,
        }}
      >
        {/* Badge */}
        {badge && (
          <div
            style={{
              display: 'inline-block',
              background: GOLD,
              color: '#0c1016',
              fontSize: 22,
              fontWeight: 900,
              letterSpacing: 3,
              padding: '8px 18px',
              borderRadius: 5,
              marginBottom: 22,
            }}
          >
            {badge.ms} / {badge.en}
          </div>
        )}

        {/* Main headline */}
        <div
          style={{
            color: '#fff8e8',
            fontFamily: "Arial Black, Arial, sans-serif",
            fontSize: 62,
            fontWeight: 900,
            lineHeight: 1.05,
            letterSpacing: 1,
            textShadow: '0 5px 0 rgba(0,0,0,0.6)',
          }}
        >
          {headline}
        </div>

        {/* Divider */}
        {subheadline && (
          <div style={{ height: 2, background: GOLD, margin: '22px 0 18px', opacity: 0.6 }} />
        )}

        {/* Subheadline / Scoreline */}
        {subheadline && typeof subheadline === 'string' && (
          <Bilingual ms={subheadline} en="" />
        )}

        {/* Caption */}
        {caption && (
          <div style={{ marginTop: 16, color: 'rgba(247,244,234,0.55)', fontSize: 18, letterSpacing: 2, textAlign: 'center' }}>
            MATCHDAY {matchday || ''} / 11
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/**
 * Crisis/stakes card with more aggressive styling.
 */
export const CrisisCard = ({
  badge,
  headline,
  subheadline,
  matchday,
  width = 840,
  fromFrame = 0,
  fadeOutFromFrame = 0,
  frame = 0,
}: RecapCardProps) => {
  const local = frame - fromFrame;
  const pop = overshootProgress(frame, { fromFrame, durationFrames: 9 });
  const smash = frame >= fadeOutFromFrame - 2
    ? 1
    : 0;
  const flash = cutFlashEnvelope(frame, {
    atFrame: fadeOutFromFrame - 2,
    attackFrames: 1,
    decayFrames: 3,
    peak: 0.5,
  });

  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', pointerEvents: 'none' }}>
      <div
        style={{
          width,
          transform: `rotate(-3deg) scale(${0.7 + 0.3 * pop}) translateX(${smash * -140}px)`,
          opacity: 1 - smash,
          background: 'linear-gradient(135deg, rgba(8,12,20,0.96), rgba(96,12,18,0.96))',
          border: '4px solid #de1326',
          borderRadius: 10,
          padding: '30px 26px 34px',
          boxShadow: '0 20px 80px rgba(0,0,0,0.9), 0 0 60px rgba(222,19,38,0.45)',
        }}
      >
        {badge && <Bilingual ms={badge.ms} en={badge.en} color="#ff6b6b" msSize={52} enSize={28} />}
        <div style={{ margin: '26px 0', height: 3, background: GOLD, opacity: 0.7 }} />
        <div
          style={{
            color: GOLD,
            fontFamily: "Arial Black, Arial, sans-serif",
            fontSize: 66,
            fontWeight: 900,
            lineHeight: 1.1,
            textAlign: 'center',
          }}
        >
          {headline}
        </div>
        {subheadline && <Bilingual ms={subheadline.ms} en={subheadline.en} />}
      </div>
      {flash > 0.001 ? (
        <AbsoluteFill style={{ backgroundColor: `rgba(255,255,255,${flash})` }} />
      ) : null}
    </AbsoluteFill>
  );
};
