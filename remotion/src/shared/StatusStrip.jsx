import React from 'react';

const GOLD = '#d8b26a';

/** Compact top status strip (match/league scenes only): 2-4 cells like
 *  EPISOD | MATCHDAY | KEDUDUKAN, gold label above a white bold value.
 *  Cells come from `timings.STATUS_CELLS`; visibility windows and fade come
 *  from `timings` (shown only on scenes flagged `hud.scorebug` or
 *  `hud.standings`). Never hard-code money here. */
export const StatusStrip = ({ cells = [], opacity = 1 }) => {
  if (!cells.length || opacity <= 0) return null;
  return (
    <div style={{
      position: 'absolute', top: 66, left: 0, right: 0,
      display: 'flex', justifyContent: 'center', pointerEvents: 'none', opacity,
    }}>
      <div style={{
        display: 'flex', alignItems: 'stretch',
        background: 'rgba(5, 8, 16, 0.86)', border: `2px solid ${GOLD}77`,
        borderRadius: 12, overflow: 'hidden', boxShadow: '0 8px 24px rgba(0,0,0,0.55)',
        fontFamily: 'Arial, Helvetica, sans-serif',
      }}>
        {cells.map((cell, i) => (
          <div key={`${cell.label}-${i}`} style={{
            padding: '7px 22px 8px', textAlign: 'center', minWidth: 124,
            borderLeft: i ? `1px solid ${GOLD}33` : 'none',
          }}>
            <div style={{ color: GOLD, fontSize: 14, fontWeight: 800, letterSpacing: 2, lineHeight: 1.1 }}>
              {cell.label}
            </div>
            <div style={{
              color: '#ffffff', fontSize: 25, fontWeight: 900, letterSpacing: 0.4,
              marginTop: 1, whiteSpace: 'nowrap',
            }}>{cell.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
