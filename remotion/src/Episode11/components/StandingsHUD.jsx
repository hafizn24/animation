import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { revealProgress, snapProgress } from '../../presets/index.js';
import { COLD_OPEN } from '../timings.js';

const GOLD = '#d8b26a';
const RED = '#de1326';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const ROWS = COLD_OPEN.beats[1].rows;

/**
 * Climax overlay on "Tiga mata lagi hilang" → "stadium ni makin dekat kena
 * tarik". Lives in the upper-middle safe band (y 240–600), clear of the top
 * banner, both faces and the bottom-260 lower-third plate.
 */
export const StandingsHUD = ({ fromFrame, warningFrame, outFrame }) => {
  const frame = useCurrentFrame();
  if (frame < fromFrame || frame >= outFrame) return null;

  const enter = revealProgress(frame, { fromFrame, durationFrames: 10 });
  const exit = interpolate(frame, [outFrame - 12, outFrame], [1, 0], clamp);
  const opacity = Math.min(interpolate(frame, [fromFrame, fromFrame + 4], [0, 1], clamp), exit);
  const pulse = 0.5 + 0.5 * Math.sin((frame - warningFrame) * 0.62);
  const warning = frame >= warningFrame
    ? snapProgress(frame, { fromFrame: warningFrame, durationFrames: 6 })
    : 0;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div style={{
        position: 'absolute', top: 240, left: 84, right: 184,
        opacity,
        transform: `translateY(${(1 - enter) * -22}px) scale(${0.96 + 0.04 * enter})`,
        transformOrigin: 'center top',
        background: 'rgba(5, 9, 17, 0.86)',
        border: `1px solid rgba(216,178,106,${0.4 + 0.3 * enter})`,
        borderRadius: 10,
        padding: '14px 16px 12px',
        boxShadow: '0 12px 44px rgba(0,0,0,0.8)',
        backdropFilter: 'blur(3px)',
      }}>
        <div style={{
          color: GOLD, fontFamily: 'Arial, Helvetica, sans-serif',
          fontSize: 19, fontWeight: 900, letterSpacing: 2.4,
          textAlign: 'center', marginBottom: 10,
        }}>
          CARTA LIGA DIVISYEN 5 / DIVISION 5 STANDINGS
        </div>
        <div style={{
          display: 'grid', gridTemplateColumns: '40px 1fr 42px 56px 54px', gap: 4,
          padding: '4px 8px 7px', fontSize: 14, fontWeight: 800,
          color: 'rgba(216,178,106,0.85)', letterSpacing: 1,
          borderBottom: `1px solid rgba(216,178,106,0.6)`,
        }}>
          <span>#</span><span>KELAB / CLUB</span><span>P</span><span>GD</span><span style={{ textAlign: 'right' }}>PTS</span>
        </div>
        {ROWS.map((row) => {
          const danger = row.highlight && frame >= warningFrame;
          return (
            <div key={row.club} style={{
              display: 'grid', gridTemplateColumns: '40px 1fr 42px 56px 54px', gap: 4,
              alignItems: 'center', padding: '7px 8px', fontSize: 18,
              color: danger ? '#fff8e8' : '#f7f4ea',
              fontWeight: row.highlight ? 900 : 600,
              background: danger
                ? `rgba(222,19,38,${0.22 + 0.24 * pulse * warning})`
                : row.highlight ? 'rgba(216,178,106,0.12)' : 'transparent',
              border: danger ? `1px solid rgba(222,19,38,${0.6 + 0.4 * warning})` : '1px solid transparent',
              borderRadius: 5,
            }}>
              <span style={{ color: row.highlight ? GOLD : 'rgba(247,244,234,0.6)' }}>{row.pos}</span>
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{row.club}</span>
              <span>{row.p}</span>
              <span>{row.gd}</span>
              <span style={{ textAlign: 'right', color: row.highlight ? GOLD : '#f7f4ea', fontWeight: 900 }}>{row.pts}</span>
            </div>
          );
        })}
        <div style={{
          marginTop: 9,
          padding: '8px 10px',
          borderRadius: 6,
          opacity: warning,
          transform: `scale(${0.9 + 0.1 * warning})`,
          background: `rgba(222,19,38,${0.26 + 0.18 * pulse * warning})`,
          border: `1px solid ${RED}`,
          textAlign: 'center',
        }}>
          <div style={{ color: '#fff', fontSize: 22, fontWeight: 900, letterSpacing: 1 }}>
            −3 MATA · BAHAYA TARIK STADIUM
          </div>
          <div style={{ color: '#ffd7d7', fontSize: 15, fontWeight: 700, letterSpacing: 0.6, marginTop: 2 }}>
            −3 POINTS · STADIUM AT RISK
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
