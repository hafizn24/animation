import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { revealProgress, snapProgress } from '../../presets/index.js';

const GOLD = '#d8b26a';
const RED = '#de1326';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

/**
 * Ponytail: IMPROVED HUD TABLE for Coach's dialogue line.
 * 
 * CHANGES:
 * 1. Wider width: ~920px for 1080x1920
 * 2. Font size increased by ~35% (28px for points)
 * 3. NO row stagger delays - zero delay so #10 Buluh FC visible from frame 1
 * 4. Thin ••• separator between #1 Sungai Bunyi FC and #10 Buluh FC
 * 5. Card stays visible across BOTH of Coach's lines
 */

interface TeamRow {
  pos: number;
  club: string;
  p: number;
  w: number;
  d: number;
  l: number;
  gf: number;
  ga: number;
  gd: string | number;
  pts: number;
  highlight?: boolean;
  danger?: boolean;
}

const HUD_ROWS: TeamRow[] = [
  // Sungai Bunyi FC - today's opponent, with separator indicator
  { pos: 1, club: 'Sungai Bunyi FC', p: 3, w: 2, d: 1, l: 0, gf: 8, ga: 4, gd: '+4', pts: 7, highlight: true },
  { pos: 2, club: 'Menara Gading FC', p: 3, w: 2, d: 0, l: 1, gf: 6, ga: 3, gd: '+3', pts: 6 },
  { pos: 3, club: 'Padang Lalang FC', p: 3, w: 1, d: 2, l: 0, gf: 5, ga: 4, gd: '+1', pts: 5 },
  { pos: 4, club: 'Harimau Lembah FC', p: 3, w: 1, d: 2, l: 0, gf: 4, ga: 4, gd: 0, pts: 5 },
  { pos: 5, club: 'Putra Pelabuhan FC', p: 3, w: 1, d: 1, l: 1, gf: 3, ga: 3, gd: 0, pts: 4 },
  // Thin separator row
  { pos: 0, club: '• • •', p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, gd: 0, pts: 0, highlight: false, danger: false },
  // Danger zone with Buluh FC highlighted
  { pos: 10, club: 'Buluh FC', p: 3, w: 0, d: 2, l: 1, gf: 4, ga: 5, gd: -1, pts: 2, highlight: true, danger: true },
  { pos: 11, club: 'Sri Anggerik FC', p: 3, w: 0, d: 1, l: 2, gf: 2, ga: 5, gd: -3, pts: 1 },
  { pos: 12, club: 'Rimba Raya FC', p: 3, w: 0, d: 0, l: 3, gf: 0, ga: 7, gd: -7, pts: 0 },
];

export const StandingsHUD = ({ fromFrame, warningFrame, outFrame }: {
  fromFrame: number;
  warningFrame: number;
  outFrame: number;
}) => {
  const frame = useCurrentFrame();
  if (frame < fromFrame || frame >= outFrame) return null;

  // All rows visible within first 10 frames - ZERO stagger delays!
  const enter = revealProgress(frame, { fromFrame, durationFrames: 10 });
  const exit = interpolate(frame, [outFrame - 12, outFrame], [1, 0], clamp);
  const opacity = Math.min(interpolate(frame, [fromFrame, fromFrame + 4], [0, 1], clamp), exit);
  
  // Pulse effect for danger highlighting
  const pulse = 0.55 + 0.45 * Math.sin((frame - warningFrame) * 0.62);
  const warning = frame >= warningFrame
    ? snapProgress(frame, { fromFrame: warningFrame, durationFrames: 6 })
    : 0;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div style={{
        position: 'absolute',
        top: 90,
        left: 84,
        width: 920,
        opacity,
        transform: `translateY(${(1 - enter) * -22}px) scale(${0.96 + 0.04 * enter})`,
        transformOrigin: 'center top',
        background: 'rgba(5, 9, 17, 0.92)',
        border: `1px solid rgba(216,178,106,${0.5 + 0.3 * enter})`,
        borderRadius: 10,
        padding: '14px 16px 12px',
        boxShadow: '0 12px 44px rgba(0,0,0,0.85), inset 0 0 40px rgba(218,170,102,0.03)',
        backdropFilter: 'blur(3px)',
      }}>
        {/* Title */}
        <div style={{
          color: GOLD,
          fontFamily: 'Arial, Helvetica, sans-serif',
          fontSize: 18,
          fontWeight: 900,
          letterSpacing: 3,
          textAlign: 'center',
          marginBottom: 10,
        }}>
          CARTA LIGA DIVISYEN 5 / DIVISION 5 STANDINGS
        </div>
        
        {/* Header row */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '40px 1fr 38px 52px 50px',
          gap: 6,
          padding: '4px 6px 6px',
          fontSize: 15,
          fontWeight: 800,
          color: 'rgba(216,178,106,0.9)',
          letterSpacing: 0.8,
          borderBottom: `1px solid rgba(216,178,106,0.5)`,
        }}>
          <span>#</span>
          <span>KELAB / CLUB</span>
          <span>P</span>
          <span>GD</span>
          <span style={{ textAlign: 'right' }}>PTS</span>
        </div>
        
        {/* Data rows - NO stagger delays */}
        {HUD_ROWS.map((row, index) => {
          const danger = row.danger && frame >= warningFrame;
          const highlight = row.highlight;
          
          // Separator row - very subtle
          if (row.pos === 0) {
            return (
              <div key={row.club} style={{
                gridTemplateColumns: '1fr',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '6px 0',
                color: 'rgba(247,244,234,0.3)',
                fontSize: 14,
                fontWeight: 600,
                letterSpacing: 3,
                textAlign: 'center',
              }}>
                {row.club}
              </div>
            );
          }

          return (
            <div key={row.club} style={{
              display: 'grid',
              gridTemplateColumns: '40px 1fr 38px 52px 50px',
              gap: 6,
              alignItems: 'center',
              padding: '6px 6px',
              fontSize: 26,  // Much larger for readability
              fontWeight: danger ? 900 : (highlight ? 800 : 600),
              color: danger ? '#fff8e8' : '#f7f4ea',
              background: danger
                ? `rgba(222,19,38,${0.3 + 0.2 * pulse * warning})`
                : highlight ? 'rgba(216,178,106,0.15)' : 'transparent',
              border: danger
                ? `2px solid rgba(222,19,38,${0.7 + 0.3 * warning})`
                : (highlight ? `1px solid rgba(216,178,106,0.5)` : '1px solid transparent'),
              borderRadius: 5,
              transform: `scale(${danger ? 1.02 + 0.01 * pulse * warning : 1})`,
            }}>
              {/* Position */}
              <span style={{ color: danger ? GOLD : (highlight ? GOLD : 'rgba(247,244,234,0.6)' ) }}>{row.pos}</span>
              
              {/* Club name */}
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: 24 }}>{row.club}</span>
              
              {/* P */}
              <span>{row.p}</span>
              
              {/* GD */}
              <span>{row.gd}</span>
              
              {/* PTS */}
              <span style={{ textAlign: 'right', color: danger ? GOLD : '#f7f4ea', fontWeight: 900, fontSize: 26 }}>{row.pts}</span>
            </div>
          );
        })}
        
        {/* Footer banner */}
        <div style={{
          marginTop: 10,
          padding: '8px 12px',
          borderRadius: 6,
          opacity: warning,
          transform: `scale(${0.9 + 0.1 * warning})`,
          background: `rgba(222,19,38,${0.3 + 0.2 * pulse * warning})`,
          border: `2px solid ${RED}`,
          textAlign: 'center',
        }}>
          <div style={{ color: '#fff', fontSize: 20, fontWeight: 900, letterSpacing: 1.5 }}>
            −2 MATA · BAHAYA TARIK STADIUM
          </div>
          <div style={{ color: '#ffd7d7', fontSize: 15, fontWeight: 700, letterSpacing: 0.6, marginTop: 2 }}>
            STADIUM AT RISK
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
