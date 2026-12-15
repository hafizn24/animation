import React from 'react';

const GOLD = '#d8b26a';

/** Debt ticker plate, top-right. Amount comes from the episode script (`canon.debtRm` / `hud.debt`). */
export const DebtTicker = ({ amountRm = 0 }) => (
  <div style={{
    position: 'absolute', top: 210, right: 44, pointerEvents: 'none', textAlign: 'right',
    background: 'rgba(5, 8, 16, 0.85)', border: '1px solid #e0525244',
    borderRadius: 14, padding: '12px 20px', fontFamily: 'Arial, Helvetica, sans-serif',
  }}>
    <div style={{ color: '#e58a7d', fontSize: 18, fontWeight: 700, letterSpacing: 3 }}>HUTANG KELAB</div>
    <div style={{ color: GOLD, fontSize: 36, fontWeight: 800, marginTop: 4 }}>
      RM{amountRm.toLocaleString('en-US')}
    </div>
  </div>
);
