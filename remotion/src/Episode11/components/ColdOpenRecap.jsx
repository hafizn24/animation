import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { cutFlashEnvelope, overshootProgress, revealProgress, snapProgress } from '../../presets/index.js';
import { COLD_OPEN } from '../timings.js';

const GOLD = '#d8b26a';
const RED = '#de1326';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const [BEAT_1, BEAT_2, BEAT_3] = COLD_OPEN.beats;
const CARD = { left: 70, right: 170, top: 250 };

const Bilingual = ({ ms, en, color = '#f7f4ea', msSize = 22, enSize = 19 }) => (
  <div style={{ textAlign: 'center', lineHeight: 1.25 }}>
    <div style={{ color, fontSize: msSize, fontWeight: 900, letterSpacing: 1.2 }}>{ms}</div>
    <div style={{ color: 'rgba(247,244,234,0.72)', fontSize: enSize, fontWeight: 600, letterSpacing: 0.7, marginTop: 3 }}>{en}</div>
  </div>
);

/** Beat 1 — last-match fallout: bright, snappy HUD flash, never a fade-in. */
const LastMatch = ({ frame }) => {
  const local = frame - BEAT_1.fromFrame;
  const pop = overshootProgress(frame, { fromFrame: BEAT_1.fromFrame, durationFrames: 11 });
  const exit = interpolate(local, [BEAT_1.toFrame - BEAT_1.fromFrame - 6, BEAT_1.toFrame - BEAT_1.fromFrame], [1, 0], clamp);
  const shake = Math.sin(local * 2.6) * (1 - snapProgress(frame, { fromFrame: BEAT_1.fromFrame, durationFrames: 12 })) * 7;
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', pointerEvents: 'none' }}>
      <div style={{
        width: 840,
        transform: `translateX(${shake}px) scale(${0.86 + 0.14 * pop})`,
        opacity: exit,
        background: `linear-gradient(135deg, rgba(90,14,18,0.96), rgba(8,12,20,0.94))`,
        border: `3px solid ${GOLD}`,
        borderRadius: 16,
        padding: '26px 30px 30px',
        boxShadow: `0 18px 70px rgba(0,0,0,0.85), 0 0 44px rgba(222,19,38,0.35)`,
      }}>
        <div style={{
          display: 'inline-block', background: GOLD, color: '#0c1016',
          fontSize: 22, fontWeight: 900, letterSpacing: 3, padding: '8px 18px',
          borderRadius: 5, marginBottom: 22,
        }}>
          {BEAT_1.labelMs} / {BEAT_1.labelEn}
        </div>
        <div style={{
          color: '#fff8e8', fontFamily: 'Arial Black, Arial, sans-serif',
          fontSize: 62, fontWeight: 900, lineHeight: 1.05, letterSpacing: 1,
          textShadow: '0 5px 0 rgba(0,0,0,0.6)',
        }}>
          BULUH FC <span style={{ color: GOLD }}>2 – 2</span> PADANG LALANG FC
        </div>
        <div style={{ height: 2, background: GOLD, margin: '22px 0 18px', opacity: 0.6 }} />
        <Bilingual ms={BEAT_1.captionMs} en={BEAT_1.captionEn} msSize={26} enSize={22} />
        <div style={{ marginTop: 16, color: 'rgba(247,244,234,0.55)', fontSize: 18, letterSpacing: 2, textAlign: 'center' }}>
          MATCHDAY {BEAT_1.matchday} / 11
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Beat 2 — canon standings: rows around Buluh, promotion target + stadium risk. */
const Standings = ({ frame }) => {
  const local = frame - BEAT_2.fromFrame;
  const span = BEAT_2.toFrame - BEAT_2.fromFrame;
  const enter = snapProgress(frame, { fromFrame: BEAT_2.fromFrame, durationFrames: 7 });
  const exit = interpolate(local, [span - 5, span], [1, 0], clamp);
  const bullet = 0.55 + 0.45 * Math.sin(local * 0.85);
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div style={{
        position: 'absolute', top: CARD.top, left: CARD.left, right: CARD.right,
        opacity: exit,
        transform: `translateX(${(1 - enter) * -52}px) scale(${0.94 + 0.06 * enter})`,
        transformOrigin: 'left top',
        background: 'rgba(6,10,18,0.94)',
        border: `2px solid rgba(216,178,106,0.75)`,
        borderRadius: 12,
        padding: '18px 20px 16px',
        boxShadow: '0 16px 60px rgba(0,0,0,0.85)',
      }}>
        <Bilingual ms={BEAT_2.labelMs} en={BEAT_2.labelEn} msSize={28} enSize={21} color={GOLD} />
        <div style={{
          margin: '14px 0 8px', color: 'rgba(247,244,234,0.7)', fontSize: 17,
          letterSpacing: 2, textAlign: 'center',
        }}>
          MINGGU KE-{BEAT_2.matchday} / MATCHDAY {BEAT_2.matchday} OF 11
        </div>
        <div style={{
          display: 'grid', gridTemplateColumns: '54px 1fr 46px 108px 62px 66px', gap: 4,
          padding: '8px 10px', color: 'rgba(216,178,106,0.85)', fontSize: 17,
          fontWeight: 800, letterSpacing: 1, borderBottom: `2px solid ${GOLD}`,
        }}>
          <span>#</span><span>KELAB / CLUB</span><span>P</span><span>W-D-L</span><span>GD</span><span style={{ textAlign: 'right' }}>PTS</span>
        </div>
        {BEAT_2.rows.map((row, index) => {
          const rowIn = revealProgress(frame, { fromFrame: BEAT_2.fromFrame + 3 + index * 3, durationFrames: 6 });
          return (
            <div key={row.club} style={{
              display: 'grid', gridTemplateColumns: '54px 1fr 46px 108px 62px 66px', gap: 4,
              alignItems: 'center', padding: '11px 10px', fontSize: 20,
              opacity: rowIn,
              transform: `translateX(${(1 - rowIn) * 18}px)`,
              background: row.highlight ? `rgba(222,19,38,${0.20 + 0.16 * bullet})` : (index % 2 ? 'rgba(255,255,255,0.04)' : 'transparent'),
              border: row.highlight ? `2px solid ${RED}` : '2px solid transparent',
              borderRadius: 7,
              color: row.highlight ? '#fff8e8' : '#f7f4ea',
              fontWeight: row.highlight ? 900 : 600,
            }}>
              <span style={{ color: row.highlight ? GOLD : 'rgba(247,244,234,0.65)' }}>{row.pos}</span>
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{row.club}</span>
              <span>{row.p}</span>
              <span>{row.w}-{row.d}-{row.l}</span>
              <span>{row.gd}</span>
              <span style={{ textAlign: 'right', color: row.highlight ? GOLD : '#f7f4ea', fontWeight: 900 }}>{row.pts}</span>
            </div>
          );
        })}
        <div style={{
          marginTop: 10, padding: '9px 12px', borderRadius: 7,
          border: `1px solid ${GOLD}`, background: 'rgba(216,178,106,0.12)',
          color: GOLD, fontSize: 18, fontWeight: 800, letterSpacing: 0.8, textAlign: 'center',
        }}>
          {BEAT_2.promotionLine}
        </div>
        <div style={{
          marginTop: 8, padding: '9px 12px', borderRadius: 7,
          border: `1px solid ${RED}`, background: `rgba(222,19,38,${0.14 + 0.12 * bullet})`,
          color: '#ffd7d7', fontSize: 18, fontWeight: 800, letterSpacing: 0.8, textAlign: 'center',
        }}>
          {BEAT_2.riskLine}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Beat 3 — crisis stamp, then a whoosh smash-cut into the locker room. */
const Stakes = ({ frame }) => {
  const local = frame - BEAT_3.fromFrame;
  const pop = overshootProgress(frame, { fromFrame: BEAT_3.fromFrame, durationFrames: 9 });
  const smash = snapProgress(frame, { fromFrame: BEAT_3.toFrame - 2, durationFrames: 2 });
  const flash = cutFlashEnvelope(frame, { atFrame: BEAT_3.toFrame - 2, attackFrames: 1, decayFrames: 3, peak: 0.5 });
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', pointerEvents: 'none' }}>
      <div style={{
        width: 840,
        transform: `rotate(-3deg) scale(${0.7 + 0.3 * pop}) translateX(${smash * -140}px)`,
        opacity: 1 - smash,
        background: `linear-gradient(135deg, rgba(8,12,20,0.96), rgba(96,12,18,0.96))`,
        border: `4px solid ${RED}`,
        borderRadius: 10,
        padding: '30px 26px 34px',
        boxShadow: `0 20px 80px rgba(0,0,0,0.9), 0 0 60px rgba(222,19,38,0.45)`,
      }}>
        <Bilingual ms={BEAT_3.labelMs} en={BEAT_3.labelEn} msSize={52} enSize={28} color="#ff6b6b" />
        <div style={{
          margin: '26px 0', height: 3, background: GOLD, opacity: 0.7,
        }} />
        <div style={{
          color: GOLD, fontFamily: 'Arial Black, Arial, sans-serif',
          fontSize: 66, fontWeight: 900, lineHeight: 1.1, textAlign: 'center',
        }}>
          −3 MATA
        </div>
        <Bilingual ms={BEAT_3.captionMs} en={BEAT_3.captionEn} msSize={26} enSize={21} />
      </div>
      {flash > 0.001 ? (
        <AbsoluteFill style={{ backgroundColor: `rgba(255,255,255,${flash})` }} />
      ) : null}
    </AbsoluteFill>
  );
};

/** 100-frame visual-only recap. Rendered inside its own Sequence at frame 0. */
export const ColdOpenRecap = () => {
  const frame = useCurrentFrame();
  const cut = cutFlashEnvelope(frame, { atFrame: 0, attackFrames: 1, decayFrames: 5, peak: 0.22 });
  return (
    <AbsoluteFill style={{
      background: 'radial-gradient(ellipse at 50% 40%, #161d2b 0%, #05070d 78%)',
      pointerEvents: 'none',
    }}>
      {frame < BEAT_2.fromFrame ? <LastMatch frame={frame} /> : null}
      {frame >= BEAT_2.fromFrame && frame < BEAT_3.fromFrame ? <Standings frame={frame} /> : null}
      {frame >= BEAT_3.fromFrame ? <Stakes frame={frame} /> : null}
      {cut > 0.001 ? <AbsoluteFill style={{ backgroundColor: `rgba(255,255,255,${cut})` }} /> : null}
    </AbsoluteFill>
  );
};
