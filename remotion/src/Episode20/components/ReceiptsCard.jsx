import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';

const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const rm = (amount) => `RM ${Number(amount).toLocaleString('en-MY')}`;

/** Ep20 closing insert: the three receipts that clear the bill.
 *  `steps` are the scene balances from the locked script, so the deltas are
 *  computed here rather than typed in: 120,000 -> 40,000 -> 15,000 -> 0.
 *  `revealAt` pins each receipt to its narration line; the headline balance
 *  only moves when a receipt lands, so the card never spoils the next step. */
export const ReceiptsCard = ({ fromRm, steps = [], revealAt = [], outAt = 240 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 12, outAt - 14, outAt], [0, 1, 1, 0], clampOpts);
  const rise = interpolate(frame, [0, 12], [22, 0], clampOpts);
  let balance = Number(fromRm);
  const rows = steps.map((to, i) => {
    const paid = Math.max(0, balance - Number(to));
    balance = Number(to);
    return { n: i + 1, paid, balance };
  });
  const at = (i) => revealAt[i] ?? 20 + i * 26;
  const shown = rows.filter((_, i) => frame >= at(i)).length;
  const displayRm = shown ? rows[shown - 1].balance : Number(fromRm);
  const reveal = (i) => interpolate(frame, [at(i), at(i) + 12], [0, 1], clampOpts);
  return (
    <div style={{
      position: 'absolute', right: 44, top: 360, width: 500, pointerEvents: 'none',
      opacity, transform: `translateY(${rise}px) rotate(-0.8deg)`,
      background: '#f6f1e4', borderRadius: 5, padding: '20px 26px 18px',
      boxShadow: '0 18px 56px rgba(0,0,0,0.72)', fontFamily: 'Arial, Helvetica, sans-serif',
      color: '#2a2118',
    }}>
      <div style={{ fontSize: 12, letterSpacing: 1.6, fontWeight: 700, color: '#8a5a2b' }}>
        RESIT PENAJA · NEXUS SPORTS
      </div>
      <div style={{ borderTop: '2px solid #b39b6d', margin: '10px 0 12px' }} />
      {rows.map((row) => (
        <div key={row.n} style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
          opacity: reveal(row.n - 1), fontSize: 18, color: '#554637', marginTop: 7,
        }}>
          <span>Resit {row.n}</span>
          <span style={{ fontWeight: 700, color: '#2a2118' }}>− {rm(row.paid)}</span>
          <span>Baki {rm(row.balance)}</span>
        </div>
      ))}
      <div style={{ borderTop: '1px solid #cdbf9f', margin: '14px 0 8px' }} />
      <div style={{ fontSize: 14, letterSpacing: 1.6, fontWeight: 700, color: '#8a5a2b' }}>
        BAKI AKHIR
      </div>
      <div style={{ fontSize: 52, fontWeight: 800, letterSpacing: -1, marginTop: 0 }}>
        {rm(displayRm)}
      </div>
    </div>
  );
};
