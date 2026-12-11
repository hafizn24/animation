import React from 'react';

const GOLD = '#d8b26a';

/** Live match scorebug, top-left inside the safe area. */
export const Scorebug = ({ homeName, awayName, home, away, matchday }) => (
  <div style={{
    position: 'absolute', top: 210, left: 44, pointerEvents: 'none',
    background: 'rgba(5, 8, 16, 0.85)', border: `1px solid ${GOLD}66`,
    borderRadius: 14, padding: '14px 22px', fontFamily: 'Arial, Helvetica, sans-serif',
  }}>
    <div style={{ color: GOLD, fontSize: 19, fontWeight: 700, letterSpacing: 3 }}>
      DIVISYEN 5 · MATCHDAY {matchday}
    </div>
    <div style={{ color: '#fff', fontSize: 34, fontWeight: 800, marginTop: 6, letterSpacing: 1 }}>
      {homeName} <span style={{ color: GOLD }}>{home}–{away}</span> {awayName}
    </div>
  </div>
);
