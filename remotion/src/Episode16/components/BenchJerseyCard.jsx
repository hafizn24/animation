import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';

const GOLD = '#d8b26a';
const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

/** The bench player's shirt, hung on a peg: number only.
 *
 *  Canon keeps #11 unnamed (`files/SOURCE_OF_TRUTH.md`), so the card shows his
 *  number, his role and his two goals — it identifies him on screen without
 *  giving him a name the other episodes do not share. The count comes from the
 *  script's own score events, never typed in here. */
export const BenchJerseyCard = ({ number = 11, goals = 2, outAt = 105 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 10, outAt - 12, outAt], [0, 1, 1, 0], clampOpts);
  const rise = interpolate(frame, [0, 10], [18, 0], clampOpts);
  const shine = interpolate(frame, [12, 40], [0.35, 1], clampOpts);
  return (
    <div style={{
      position: 'absolute', right: 44, top: 386, width: 420, pointerEvents: 'none',
      opacity, transform: `translateY(${rise}px)`, fontFamily: 'Arial, Helvetica, sans-serif',
    }}>
      <div style={{
        background: 'rgba(5, 8, 16, 0.9)', border: `1px solid ${GOLD}77`, borderRadius: 16,
        padding: '16px 22px 18px', boxShadow: '0 14px 44px rgba(0,0,0,0.72)',
      }}>
        <div style={{ color: GOLD, fontSize: 16, fontWeight: 800, letterSpacing: 2.4 }}>
          BANGKU BULUH FC
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 6 }}>
          <div style={{
            color: GOLD, fontSize: 76, fontWeight: 800, lineHeight: 1, letterSpacing: -2,
            opacity: shine,
          }}>
            {number}
          </div>
          <div style={{ color: '#e9e7df', fontSize: 19, lineHeight: 1.35 }}>
            <div style={{ fontWeight: 700 }}>PEMAIN BANGKU</div>
            <div style={{ opacity: 0.8 }}>Sayap kiri</div>
          </div>
        </div>
        <div style={{ borderTop: `1px solid ${GOLD}55`, margin: '12px 0 8px' }} />
        <div style={{ color: '#e9e7df', fontSize: 19 }}>
          <span style={{ color: GOLD, fontWeight: 800 }}>{goals} gol</span> malam ni
        </div>
      </div>
    </div>
  );
};
