import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';

const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const rm = (amount) => `RM ${Number(amount).toLocaleString('en-MY')}`;

/** Ep19 closing image: the bank statement that carries the second instalment.
 *  Every figure is passed in from the locked script (`debtRm`) and the ledger
 *  (previous episode's balance) — nothing is typed into this component. */
export const BankStatementCard = ({ previousRm, closingRm, outAt = 240 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 14, outAt - 14, outAt], [0, 1, 1, 0], clampOpts);
  const rise = interpolate(frame, [0, 14], [24, 0], clampOpts);
  const paid = Math.max(0, Number(previousRm) - Number(closingRm));
  return (
    <div style={{
      position: 'absolute', left: 0, right: 0, top: 342, margin: '0 auto', width: 700,
      pointerEvents: 'none', opacity, transform: `translateY(${rise}px)`,
      background: '#f6f1e4', borderRadius: 6, padding: '26px 34px 22px',
      boxShadow: '0 20px 64px rgba(0,0,0,0.78)', fontFamily: 'Arial, Helvetica, sans-serif',
      color: '#2a2118',
    }}>
      <div style={{ fontSize: 13, letterSpacing: 1.8, fontWeight: 700, color: '#8a5a2b' }}>
        PENYATA BANK · AKAUN KELAB BOLA SEPAK BULUH
      </div>
      <div style={{ borderTop: '2px solid #b39b6d', margin: '12px 0 14px' }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 19, color: '#554637' }}>
        <span>Baki sebelum</span><span>{rm(previousRm)}</span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 19, color: '#554637', marginTop: 8 }}>
        <span>Ansuran penaja kedua</span><span>− {rm(paid)}</span>
      </div>
      <div style={{ borderTop: '1px solid #cdbf9f', margin: '14px 0 10px' }} />
      <div style={{ fontSize: 15, letterSpacing: 1.6, fontWeight: 700, color: '#8a5a2b' }}>
        BAKI SEMASA
      </div>
      <div style={{ fontSize: 52, fontWeight: 800, letterSpacing: -1, marginTop: 2 }}>
        {rm(closingRm)}
      </div>
      <div style={{ marginTop: 6, fontSize: 16, color: '#554637' }}>
        Duit masuk, bukan janji.
      </div>
    </div>
  );
};
