import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { cutFlashEnvelope, overshootProgress, revealProgress, snapProgress } from '../../presets/index.js';

const GOLD = '#d8b26a';
const RED = '#de1326';
const ORANGE = '#ff8c42';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

const BEATS = {
  CARD_1_START: 0,
  CARD_1_END: 53,
  CARD_2_START: 54,
  CARD_2_END: 144,
};

const CARD_SIZES = {
  width: 956,
  padding: 24,
  borderRadius: 16,
  headerFontSize: 26,
  rowFontSize: 28,
};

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
  isDivider?: boolean;
  opponentTag?: string;
}

const STANDINGS_ROWS: TeamRow[] = [
  { pos: 1, club: 'Sungai Bunyi FC', p: 3, w: 2, d: 1, l: 0, gf: 8, ga: 4, gd: '+4', pts: 7, highlight: true, opponentTag: 'LAWAN HARI INI' },
  { pos: 2, club: 'Menara Gading FC', p: 3, w: 2, d: 0, l: 1, gf: 6, ga: 3, gd: '+3', pts: 6 },
  { pos: 3, club: 'Padang Lalang FC', p: 3, w: 1, d: 2, l: 0, gf: 5, ga: 4, gd: '+1', pts: 5 },
  { pos: 4, club: 'Harimau Lembah FC', p: 3, w: 1, d: 2, l: 0, gf: 4, ga: 4, gd: 0, pts: 5 },
  { pos: 5, club: 'Putra Pelabuhan FC', p: 3, w: 1, d: 1, l: 1, gf: 3, ga: 3, gd: 0, pts: 4 },
  { pos: 0, club: '• • •  ZON BAWAH  • • •', p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, gd: 0, pts: 0, isDivider: true },
  { pos: 10, club: 'BULUH FC', p: 3, w: 0, d: 2, l: 1, gf: 4, ga: 5, gd: -1, pts: 2, highlight: true, danger: true },
  { pos: 11, club: 'Sri Anggerik FC', p: 3, w: 0, d: 1, l: 2, gf: 2, ga: 5, gd: -3, pts: 1 },
  { pos: 12, club: 'Rimba Raya FC', p: 3, w: 0, d: 0, l: 3, gf: 0, ga: 7, gd: -7, pts: 0 },
];

const Card1LastMatch = ({ frame }: { frame: number }) => {
  const local = frame - BEATS.CARD_1_START;
  const pop = overshootProgress(frame, { fromFrame: BEATS.CARD_1_START, durationFrames: 8 });
  const exit = interpolate(local, [BEATS.CARD_1_END - BEATS.CARD_1_START - 6, BEATS.CARD_1_END - BEATS.CARD_1_START], [1, 0], clamp);
  const shake = Math.sin(local * 2.6) * (1 - local / 15) * 6;

  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', pointerEvents: 'none' }}>
      <div style={{
        width: CARD_SIZES.width,
        transform: `translateX(${shake}px) scale(${0.94 + 0.06 * pop})`,
        opacity: exit,
        background: 'linear-gradient(135deg, rgba(90,14,18,0.96), rgba(8,12,20,0.94))',
        border: `3px solid ${GOLD}`,
        borderRadius: CARD_SIZES.borderRadius,
        padding: CARD_SIZES.padding,
        boxShadow: '0 18px 70px rgba(0,0,0,0.85), 0 0 44px rgba(222,19,38,0.35)',
      }}>
        <div style={{
          display: 'inline-block',
          background: GOLD, color: '#0c1016',
          fontSize: CARD_SIZES.headerFontSize,
          fontWeight: 900, letterSpacing: 3, padding: '8px 18px',
          borderRadius: 5, marginBottom: 20,
        }}>
          IMBASAN EPISOD LEPAS / LAST MATCH
        </div>
        <div style={{
          color: '#fff8e8', fontFamily: "Arial Black, Arial, sans-serif",
          fontSize: 58, fontWeight: 900, lineHeight: 1.05, letterSpacing: 1,
          textShadow: '0 5px 0 rgba(0,0,0,0.6)',
        }}>
          BULUH FC <span style={{ color: GOLD }}>2 – 2</span> PADANG LALANG FC
        </div>
        <div style={{ height: 2, background: GOLD, margin: '18px 0 14px', opacity: 0.6 }} />
        <div style={{ textAlign: 'center', color: 'rgba(247,244,234,0.72)', fontSize: 18, fontWeight: 600, letterSpacing: 0.7, marginTop: 3 }}>
          AZAM #7: SEKATAN & HANTARAN<br />AZAM #7: BLOCK & OUTLET PASS
        </div>
        <div style={{ marginTop: 14, color: 'rgba(247,244,234,0.55)', fontSize: 16, letterSpacing: 2, textAlign: 'center' }}>
          MATCHDAY 3 / 11
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Card2Standings = ({ frame }: { frame: number }) => {
  const local = frame - BEATS.CARD_2_START;
  const cardDuration = BEATS.CARD_2_END - BEATS.CARD_2_START;
  const span = cardDuration;
  const enter = snapProgress(frame, { fromFrame: BEATS.CARD_2_START, durationFrames: 10 });
  const exit = interpolate(local, [span - 6, span], [1, 0], clamp);
  const opacity = Math.min(interpolate(frame, [BEATS.CARD_2_START, BEATS.CARD_2_START + 4], [0, 1], clamp), exit);
  const pulse = 0.55 + 0.45 * Math.sin(local * 0.85);
  const dangerPulse = pulse * (frame >= 140 ? snapProgress(frame, { fromFrame: 140, durationFrames: 4 }) : 0);

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div style={{
        position: 'absolute', top: 60, left: 62, right: 62,
        opacity, transform: `translateY(${(1 - enter) * -24}px) scale(${0.94 + 0.06 * enter})`,
        transformOrigin: 'center top',
        background: 'rgba(6,10,18,0.96)',
        border: `3px solid rgba(216,178,106,0.85)`,
        borderRadius: CARD_SIZES.borderRadius,
        padding: CARD_SIZES.padding,
        boxShadow: '0 16px 60px rgba(0,0,0,0.85), inset 0 0 60px rgba(218,170,102,0.05)',
      }}>
        <div style={{
          color: GOLD, fontFamily: 'Arial, Helvetica, sans-serif',
          fontSize: CARD_SIZES.headerFontSize, fontWeight: 900, letterSpacing: 2,
          textAlign: 'center', marginBottom: 8,
        }}>
          CARTA LIGA DIVISYEN 5 / DIVISION 5 STANDINGS
        </div>
        <div style={{
          display: 'grid', gridTemplateColumns: '44px 1fr 42px 120px 80px 72px', gap: 6,
          padding: '10px 0', color: 'rgba(216,178,106,0.85)', fontSize: 16,
          fontWeight: 800, letterSpacing: 1, borderBottom: `2px solid rgba(216,178,106,0.6)`,
        }}>
          <span>#</span><span>KELAB / CLUB</span><span>P</span><span>W-D-L</span><span>GD</span><span style={{ textAlign: 'right' }}>PTS</span>
        </div>
        {STANDINGS_ROWS.map((row, index) => {
          const rowIn = snapProgress(frame, { fromFrame: BEATS.CARD_2_START + index * 0.5, durationFrames: 3 });
          const rowDanger = row.danger && dangerPulse > 0;
          const rowHighlight = row.highlight;

          if (row.isDivider) {
            return (
              <div key={row.club} style={{
                gridTemplateColumns: '1fr', alignItems: 'center', justifyContent: 'center',
                padding: 12, color: 'rgba(247,244,234,0.45)', fontSize: CARD_SIZES.rowFontSize,
                fontWeight: 600, letterSpacing: 4, textAlign: 'center', fontStyle: 'italic',
                borderBottom: '1px dashed rgba(247,244,234,0.3)',
              }}>
                {row.club}
              </div>
            );
          }

          return (
            <div key={row.club} style={{
              display: 'grid', gridTemplateColumns: '44px 1fr 42px 120px 80px 72px', gap: 6,
              alignItems: 'center', padding: '10px 0', fontSize: CARD_SIZES.rowFontSize,
              fontWeight: rowDanger ? 900 : (rowHighlight ? 800 : 600),
              color: rowDanger ? '#fff8e8' : (rowHighlight ? GOLD : '#f7f4ea'),
              borderBottom: `1px solid ${rowDanger ? 'rgba(222,19,38,0.6)' : (rowHighlight ? 'rgba(216,178,106,0.4)' : 'transparent')}`,
              background: rowDanger ? `rgba(222,19,38,${0.18 + 0.22 * dangerPulse})` : (rowHighlight ? 'rgba(216,178,106,0.08)' : 'transparent'),
              transform: `scale(${rowDanger ? 1.01 + 0.01 * dangerPulse : 1})`,
              opacity: rowIn,
            }}>
              <span style={{ color: rowDanger ? GOLD : (rowHighlight ? GOLD : 'rgba(247,244,234,0.65)'), fontWeight: rowDanger ? 900 : (rowHighlight ? 800 : 600) }}>{row.pos}</span>
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: rowDanger ? 900 : (row.highlight ? 800 : 600) }}>
                {row.club}
                {row.opponentTag && (
                  <span style={{ display: 'inline-block', marginLeft: 6, background: ORANGE, color: '#0c1016',
                    fontSize: 18, fontWeight: 900, padding: '2px 8px', borderRadius: 4, marginLeft: 8 }}>
                    {row.opponentTag}
                  </span>
                )}
              </span>
              <span>{row.p}</span>
              <span>{row.w}-{row.d}-{row.l}</span>
              <span>{row.gd}</span>
              <span style={{ textAlign: 'right', color: rowDanger ? GOLD : '#f7f4ea', fontWeight: 900 }}>{row.pts}</span>
            </div>
          );
        })}
        <div style={{
          marginTop: 12, padding: '10px 14px', borderRadius: 8,
          opacity: dangerPulse, transform: `scale(${0.95 + 0.05 * dangerPulse})`,
          background: `rgba(222,19,38,${0.28 + 0.12 * dangerPulse})`,
          border: `2px solid ${RED}`, textAlign: 'center',
        }}>
          <div style={{ color: '#fff', fontSize: 18, fontWeight: 900, letterSpacing: 1.2 }}>
            KALAH LAGI = RISIKO STADIUM DITARIK / STADIUM AT RISK
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const ColdOpenRecap = () => {
  const frame = useCurrentFrame();
  const cut = cutFlashEnvelope(frame, { atFrame: 0, attackFrames: 1, decayFrames: 5, peak: 0.22 });

  return (
    <AbsoluteFill style={{ background: '#000', pointerEvents: 'none' }}>
      {/* Broadcast visual depth layer */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
        background: 'radial-gradient(ellipse 80% 50% at 50% 30%, rgba(30,35,50,0.3) 0%, rgba(8,12,20,0.8) 60%, rgba(4,6,12,1) 100%)',
        pointerEvents: 'none',
      }} />
      
      {/* Subtle tactical pitch grid lines */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
        backgroundImage: `linear-gradient(rgba(40,50,70,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(40,50,70,0.06) 1px, transparent 1px)`,
        backgroundSize: `${1920 / 4}px ${1080 / 4}px`,
        pointerEvents: 'none',
      }} />
      
      {/* Cards - Card 1 for frames 0-53, Card 2 for frames 54-144 */}
      {frame < BEATS.CARD_2_START && <Card1LastMatch frame={frame} />}
      {frame >= BEATS.CARD_2_START && frame < BEATS.CARD_2_END && <Card2Standings frame={frame} />}
      
      {/* Cut flash transition */}
      {cut > 0.001 && <AbsoluteFill style={{ backgroundColor: `rgba(255,255,255,${cut})` }} />}
    </AbsoluteFill>
  );
};
