import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';

const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const rm = (amount) => `RM ${Number(amount).toLocaleString('en-MY')}`;

/** The club's debt bill, lying on the owner's desk, as the Episode 15 closing
 *  image. It sits over the desk in the lower right so the owner stays visible
 *  behind it. The balance comes from the script canon (`debtRm`) — never typed
 *  in here. */
export const DebtBillCard = ({ amountRm, outAt = 240 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 12, outAt - 14, outAt], [0, 1, 1, 0], clampOpts);
  const rise = interpolate(frame, [0, 12], [22, 0], clampOpts);
  const stamp = interpolate(frame, [18, 30], [0, 1], clampOpts);
  return (
    <div style={{
      position: 'absolute', right: 44, top: 356, width: 580, pointerEvents: 'none',
      opacity, transform: `translateY(${rise}px) rotate(1.6deg)`,
      background: '#f6f1e4', borderRadius: 5, padding: '20px 26px 17px',
      boxShadow: '0 18px 56px rgba(0,0,0,0.72)', fontFamily: 'Arial, Helvetica, sans-serif',
      color: '#2a2118',
    }}>
      <div style={{ fontSize: 12, letterSpacing: 1.8, fontWeight: 700, color: '#8a5a2b' }}>
        PENYATA HUTANG · KELAB BOLA SEPAK BULUH
      </div>
      <div style={{ borderTop: '2px solid #b39b6d', margin: '9px 0 11px' }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, color: '#554637' }}>
        <span>Baki pinjaman</span>
        <span>Pemegang saham lama</span>
      </div>
      <div style={{ fontSize: 42, fontWeight: 800, letterSpacing: -0.5, margin: '4px 0 0' }}>
        {rm(amountRm)}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
        <span style={{ fontSize: 14, color: '#554637' }}>Belum dijelaskan.</span>
        <span style={{
          opacity: stamp, border: '2px solid #a33b32', color: '#a33b32', borderRadius: 5,
          padding: '2px 7px', fontSize: 11, fontWeight: 700, letterSpacing: 1.2,
          transform: 'rotate(-4deg)',
        }}>BELUM SELESAI</span>
      </div>
    </div>
  );
};
