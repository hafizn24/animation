import React from 'react';

const GOLD = '#d8b26a';

/** Persistent top status strip (reference-story HUD): 2-4 cells like
 *  EPISOD | MATCHDAY | KEDUDUKAN, gold label above a white bold value.
 *  Cells come from `timings.STATUS_CELLS` (script `statusStrip.cells` or
 *  derived from the episode record + canon). Never hard-code money here. */
export const StatusStrip = ({ cells = [] }) => {
  if (!cells.length) return null;
  return (
    <div style={{
      position: 'absolute', top: 84, left: 0, right: 0,
      display: 'flex', justifyContent: 'center', pointerEvents: 'none',
    }}>
      <div style={{
        display: 'flex', alignItems: 'stretch',
        background: 'rgba(5, 8, 16, 0.92)', border: `2px solid ${GOLD}88`,
        borderRadius: 16, overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
        fontFamily: 'Arial, Helvetica, sans-serif',
      }}>
        {cells.map((cell, i) => (
          <div key={`${cell.label}-${i}`} style={{
            padding: '11px 30px 12px', textAlign: 'center', minWidth: 164,
            borderLeft: i ? `1px solid ${GOLD}44` : 'none',
          }}>
            <div style={{ color: GOLD, fontSize: 18, fontWeight: 800, letterSpacing: 2.5 }}>
              {cell.label}
            </div>
            <div style={{
              color: '#ffffff', fontSize: 31, fontWeight: 900, letterSpacing: 0.5,
              marginTop: 2, whiteSpace: 'nowrap',
            }}>{cell.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
