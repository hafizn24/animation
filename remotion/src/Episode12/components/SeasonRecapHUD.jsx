import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SEASON_RECAP } from '../timings.js';

const GOLD = '#d8b26a';
const CRIMSON = '#991B1B';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const CODE_COLOR = { W: '#22c55e', D: '#eab308', L: '#ef4444' };

/**
 * Frame-0 pattern interrupt: full-screen Matchday 5 ledger.
 * Shows all four previous results plus a mathematically valid `P: 4` table.
 */
export const SeasonRecapHUD = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 13, stiffness: 210, mass: 0.7 } });
  const scale = interpolate(pop, [0, 1], [0.86, 1], clamp);
  const fadeIn = interpolate(frame, [0, 5], [0, 1], clamp);
  const ledgerIn = interpolate(frame, [6, 16], [0, 1], clamp);
  const tableIn = interpolate(frame, [13, 25], [0, 1], clamp);
  const out = interpolate(frame, [64, 72], [1, 0], clamp);
  const opacity = Math.min(fadeIn, out);

  // Frame-48 marker-tap SFX: crisp spring highlight pulse + 1.04x focus zoom
  // onto the highlighted 5. Buluh FC row and the MD5 fixture bar.
  const pulseA = spring({ frame: Math.max(0, frame - 48), fps, config: { damping: 12, stiffness: 260, mass: 0.6 } });
  const pulseB = spring({ frame: Math.max(0, frame - 60), fps, config: { damping: 12, stiffness: 260, mass: 0.6 } });
  const highlightPulse = Math.max(0, pulseA - pulseB);
  const highlightScale = 1 + 0.04 * highlightPulse;

  const rows = SEASON_RECAP.standings.slice(0, 6);

  return (
    <AbsoluteFill style={{
      backgroundColor: '#070d1a',
      fontFamily: 'Arial, Helvetica, sans-serif',
      overflow: 'hidden',
    }}>
      <AbsoluteFill style={{
        background: 'radial-gradient(ellipse 80% 45% at 50% 22%, rgba(216,178,106,0.24) 0%, rgba(11,20,38,0) 70%)',
      }} />
      <AbsoluteFill style={{
        background: 'repeating-linear-gradient(115deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 2px, transparent 2px, transparent 96px)',
      }} />
      <AbsoluteFill style={{
        background: 'linear-gradient(180deg, rgba(6,10,22,0) 52%, rgba(3,7,15,0.92) 100%)',
      }} />

      <div style={{
        position: 'absolute',
        top: 110,
        left: 56,
        right: 56,
        bottom: 500,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        opacity,
      }}>
        <div style={{ textAlign: 'center', transform: `scale(${scale})` }}>
          <div style={{
            display: 'inline-block',
            color: '#0c1016',
            backgroundColor: GOLD,
            fontSize: 28,
            fontWeight: 900,
            letterSpacing: 5,
            padding: '9px 26px',
            borderRadius: 8,
            marginBottom: 16,
          }}>
            {SEASON_RECAP.competition}
          </div>
          <div style={{
            color: '#fff8e8',
            fontSize: 84,
            lineHeight: 1,
            fontWeight: 900,
            letterSpacing: 2,
            textTransform: 'uppercase',
            textShadow: '0 8px 0 #7a1c12, 0 14px 40px rgba(0,0,0,0.95)',
            borderLeft: `10px solid ${GOLD}`,
            padding: '8px 0 8px 26px',
          }}>
            SIAPA KETUA?
          </div>
        </div>

        <div style={{
          opacity: ledgerIn,
          transform: `translateY(${(1 - ledgerIn) * 20}px)`,
          background: 'rgba(8,14,26,0.95)',
          border: `3px solid ${GOLD}`,
          borderRadius: 18,
          padding: '16px 20px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.85)',
        }}>
          <div style={{ color: 'rgba(255,255,255,0.65)', fontSize: 22, fontWeight: 800, letterSpacing: 2, marginBottom: 6 }}>
            IMBASAN LIGA · MATCHDAY 1–4
          </div>
          {SEASON_RECAP.results.map((row) => (
            <div key={row.md} style={{
              display: 'grid',
              gridTemplateColumns: '58px 1fr 44px',
              alignItems: 'center',
              gap: 8,
              padding: '5px 4px',
              borderBottom: '1px solid rgba(216,178,106,0.18)',
            }}>
              <span style={{ color: GOLD, fontSize: 21, fontWeight: 900 }}>MD{row.md}</span>
              <span style={{ color: '#f4f1e4', fontSize: 23, fontWeight: 700, whiteSpace: 'nowrap' }}>
                {row.fixture}
              </span>
              <span style={{
                color: '#08120b',
                backgroundColor: CODE_COLOR[row.code] ?? '#94a3b8',
                borderRadius: 6,
                fontSize: 19,
                fontWeight: 900,
                textAlign: 'center',
                padding: '1px 0',
              }}>{row.code}</span>
            </div>
          ))}
        </div>

        <div style={{
          opacity: tableIn,
          transform: `translateY(${(1 - tableIn) * 22}px)`,
          background: 'rgba(8,14,26,0.95)',
          border: `3px solid ${GOLD}`,
          borderRadius: 18,
          padding: '14px 18px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.85)',
        }}>
          <div style={{
            color: GOLD,
            fontSize: 30,
            fontWeight: 900,
            letterSpacing: 2,
            textAlign: 'center',
            marginBottom: 6,
          }}>
            CARTA DIVISYEN 5 · SEBELUM MD5
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '44px 1fr 40px 88px 62px 58px',
            gap: 6,
            color: 'rgba(216,178,106,0.9)',
            fontSize: 20,
            fontWeight: 800,
            padding: '0 6px 5px',
            borderBottom: `2px solid ${GOLD}`,
          }}>
            <span>#</span><span>KELAB</span><span>P</span><span>W-D-L</span><span>GD</span>
            <span style={{ textAlign: 'right' }}>PTS</span>
          </div>
          {rows.map((row, index) => (
            <div key={row.club} style={{
              display: 'grid',
              gridTemplateColumns: '44px 1fr 40px 88px 62px 58px',
              gap: 6,
              alignItems: 'center',
              padding: '7px 6px',
              marginTop: 4,
              borderRadius: 8,
              color: row.highlight ? '#fff8e8' : '#f2f0e6',
              fontSize: 24,
              fontWeight: row.highlight ? 900 : 700,
              background: row.highlight ? 'rgba(222,19,38,0.4)' : 'rgba(255,255,255,0.04)',
              border: row.highlight ? '2px solid #ef4444' : '2px solid transparent',
              opacity: interpolate(frame, [18 + index * 3, 26 + index * 3], [0, 1], clamp),
              transform: row.highlight ? `scale(${highlightScale})` : undefined,
              transformOrigin: 'center',
            }}>
              <span style={{ color: row.highlight ? GOLD : 'rgba(247,244,234,0.6)' }}>{row.pos}</span>
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{row.club}</span>
              <span style={{ color: row.highlight ? '#fff' : 'rgba(247,244,234,0.8)' }}>{row.p}</span>
              <span>{row.w}-{row.d}-{row.l}</span>
              <span>{row.gd}</span>
              <span style={{ textAlign: 'right', color: row.highlight ? GOLD : '#fff', fontWeight: 900 }}>{row.pts}</span>
            </div>
          ))}
        </div>

        <div style={{
          textAlign: 'center',
          opacity: interpolate(frame, [26, 36], [0, 1], clamp),
          transform: `scale(${1 + 0.03 * highlightPulse})`,
          transformOrigin: 'center',
        }}>
          <div style={{ color: '#fff', fontSize: 26, fontWeight: 800, marginBottom: 6 }}>
            MD5: {SEASON_RECAP.fixture}
          </div>
          <div style={{ color: GOLD, fontSize: 22, fontWeight: 700, marginBottom: 12 }}>
            {SEASON_RECAP.target} · {SEASON_RECAP.nextFixture}
          </div>
          <div style={{
            display: 'inline-block',
            backgroundColor: CRIMSON,
            border: '3px solid #fca5a5',
            borderRadius: 999,
            padding: '10px 26px',
            color: '#FFFFFF',
            fontSize: 26,
            fontWeight: 900,
            letterSpacing: 1.2,
            textShadow: '0 2px 4px rgba(0,0,0,0.85)',
          }}>
            {SEASON_RECAP.riskLine}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
