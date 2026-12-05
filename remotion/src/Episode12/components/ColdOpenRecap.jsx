import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

const GOLD = '#d8b26a';
const CRIMSON = '#991B1B';
const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

/**
 * 75-frame (2.5s) full-screen recap / standings hook.
 * Scaled ~2.7x from the old tiny table: the card stack fills ~75% of the
 * 1080x1920 safe area, centred, with the Buluh row highlighted and a
 * WCAG-AAA alert pill (pure white on deep crimson).
 */
export const ColdOpenRecap = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 190, mass: 0.72 } });
  const scale = interpolate(pop, [0, 1], [0.82, 1], clampOpts);
  const fadeIn = interpolate(frame, [0, 6], [0, 1], clampOpts);
  const cardIn = interpolate(frame, [8, 18], [0, 1], clampOpts);
  const tableIn = interpolate(frame, [16, 28], [0, 1], clampOpts);
  const bottomIn = interpolate(frame, [26, 38], [0, 1], clampOpts);
  const fadeOut = interpolate(frame, [68, 75], [1, 0], clampOpts);
  const opacity = Math.min(fadeIn, fadeOut);

  const rows = [
    { pos: 1, club: 'Menara Gading FC', p: 1, wdl: '1-0-0', gd: '+1', pts: 3 },
    { pos: 2, club: 'Buluh FC', p: 3, wdl: '0-2-1', gd: '−1', pts: 2, highlight: true },
    { pos: 3, club: 'Padang Lalang FC', p: 1, wdl: '0-1-0', gd: '0', pts: 1 },
    { pos: 4, club: 'Harimau Lembah FC', p: 1, wdl: '0-1-0', gd: '0', pts: 1 },
  ];

  return (
    <AbsoluteFill style={{
      backgroundColor: '#070d1a',
      fontFamily: 'Arial, Helvetica, sans-serif',
      overflow: 'hidden',
    }}>
      {/* Depth instead of an empty black void: soft pitch glow + faint stripes. */}
      <AbsoluteFill style={{
        background: 'radial-gradient(ellipse 80% 45% at 50% 24%, rgba(216,178,106,0.22) 0%, rgba(11,20,38,0) 70%)',
      }} />
      <AbsoluteFill style={{
        background: 'repeating-linear-gradient(115deg, rgba(255,255,255,0.018) 0px, rgba(255,255,255,0.018) 2px, transparent 2px, transparent 96px)',
        opacity: 0.8,
      }} />
      <AbsoluteFill style={{
        background: 'linear-gradient(180deg, rgba(6,10,22,0) 55%, rgba(3,7,15,0.9) 100%)',
      }} />

      <div style={{
        position: 'absolute',
        top: 190,
        left: 72,
        right: 72,
        bottom: 300,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        opacity,
      }}>
        {/* Hook title — big, gold, spring-popped, clear of the safe-area edges. */}
        <div style={{
          textAlign: 'center',
          transform: `scale(${scale})`,
          opacity: fadeIn,
        }}>
          <div style={{
            display: 'inline-block',
            color: '#0c1016',
            backgroundColor: GOLD,
            fontSize: 30,
            fontWeight: 900,
            letterSpacing: 6,
            padding: '10px 28px',
            borderRadius: 8,
            marginBottom: 22,
          }}>
            DIVISYEN 5 · MATCHDAY 5
          </div>
          <div style={{
            color: '#fff8e8',
            fontSize: 92,
            lineHeight: 1,
            fontWeight: 900,
            letterSpacing: 2,
            textTransform: 'uppercase',
            textShadow: '0 8px 0 #7a1c12, 0 14px 40px rgba(0,0,0,0.95)',
            borderLeft: `10px solid ${GOLD}`,
            padding: '10px 0 10px 30px',
          }}>
            SIAPA KETUA?
          </div>
        </div>

        {/* Last recorded result + Division 5 standings. */}
        <div style={{
          opacity: cardIn,
          transform: `translateY(${(1 - cardIn) * 24}px)`,
          background: 'rgba(8,14,26,0.94)',
          border: `3px solid ${GOLD}`,
          borderRadius: 22,
          padding: '26px 28px',
          boxShadow: '0 22px 70px rgba(0,0,0,0.85)',
        }}>
          <div style={{ color: 'rgba(255,255,255,0.72)', fontSize: 28, fontWeight: 700, letterSpacing: 3 }}>
            IMBASAN · MATCHDAY 3 / LAST RECORDED RESULT
          </div>
          <div style={{ color: GOLD, fontSize: 60, fontWeight: 900, margin: '8px 0 6px' }}>
            BULUH FC 2–2 PADANG LALANG FC
          </div>
          <div style={{ color: '#e6e3d8', fontSize: 30, fontWeight: 600 }}>
            AZAM #7: SEKATAN &amp; HANTARAN / BLOCK &amp; OUTLET PASS
          </div>
        </div>

        <div style={{
          opacity: tableIn,
          transform: `translateY(${(1 - tableIn) * 26}px)`,
          background: 'rgba(8,14,26,0.94)',
          border: `3px solid ${GOLD}`,
          borderRadius: 22,
          padding: '24px 26px',
          boxShadow: '0 22px 70px rgba(0,0,0,0.85)',
        }}>
          <div style={{
            color: GOLD,
            fontSize: 38,
            fontWeight: 900,
            letterSpacing: 2,
            textAlign: 'center',
            marginBottom: 14,
          }}>
            CARTA LIGA DIVISYEN 5
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '70px 1fr 60px 120px 70px 80px',
            gap: 6,
            color: 'rgba(216,178,106,0.9)',
            fontSize: 27,
            fontWeight: 800,
            padding: '0 8px 10px',
            borderBottom: `3px solid ${GOLD}`,
          }}>
            <span>#</span><span>KELAB</span><span>P</span><span>W-D-L</span><span>GD</span><span style={{ textAlign: 'right' }}>PTS</span>
          </div>
          {rows.map((row, index) => (
            <div key={row.club} style={{
              display: 'grid',
              gridTemplateColumns: '70px 1fr 60px 120px 70px 80px',
              gap: 6,
              alignItems: 'center',
              padding: '12px 8px',
              marginTop: 8,
              minHeight: 74,
              borderRadius: 10,
              color: row.highlight ? '#fff8e8' : '#f2f0e6',
              fontSize: 35,
              fontWeight: row.highlight ? 900 : 700,
              background: row.highlight ? 'rgba(222,19,38,0.36)' : 'rgba(255,255,255,0.035)',
              border: row.highlight ? '3px solid #ef4444' : '2px solid transparent',
              opacity: interpolate(frame, [20 + index * 4, 30 + index * 4], [0, 1], clampOpts),
            }}>
              <span style={{ color: row.highlight ? GOLD : 'rgba(247,244,234,0.65)' }}>{row.pos}</span>
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{row.club}</span>
              <span>{row.p}</span>
              <span>{row.wdl}</span>
              <span>{row.gd}</span>
              <span style={{ textAlign: 'right', color: row.highlight ? GOLD : '#fff', fontWeight: 900 }}>{row.pts}</span>
            </div>
          ))}
        </div>

        {/* Matchday strip + WCAG-AAA crimson alert pill. */}
        <div style={{
          opacity: bottomIn,
          transform: `scale(${0.94 + 0.06 * bottomIn})`,
          textAlign: 'center',
        }}>
          <div style={{ color: '#fff', fontSize: 34, fontWeight: 800, marginBottom: 8 }}>
            MATCHDAY 5: BULUH FC vs RIMBA RAYA FC
          </div>
          <div style={{ color: GOLD, fontSize: 29, fontWeight: 700, marginBottom: 18 }}>
            SASARAN: NAIK DIVISYEN 4 · NEXT MD6: BINTANG TIMUR FC
          </div>
          <div style={{
            display: 'inline-block',
            backgroundColor: CRIMSON,
            border: '3px solid #fca5a5',
            borderRadius: 999,
            padding: '14px 34px',
            color: '#FFFFFF',
            fontSize: 36,
            fontWeight: 900,
            letterSpacing: 1.5,
            textShadow: '0 2px 4px rgba(0,0,0,0.85)',
            boxShadow: '0 10px 34px rgba(0,0,0,0.8)',
          }}>
            KAPTENSI TERBUKA · STADIUM AT RISK
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
