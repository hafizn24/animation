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
      position: 'absolute', top: 88, left: 0, right: 0,
      display: 'flex', justifyContent: 'center', pointerEvents: 'none',
    }}>
      <div style={{
        display: 'flex', alignItems: 'stretch',
        background: 'rgba(5, 8, 16, 0.88)', border: `1px solid ${GOLD}66`,
        borderRadius: 14, overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.55)',
        fontFamily: 'Arial, Helvetica, sans-serif',
      }}>
        {cells.map((cell, i) => (
          <div key={`${cell.label}-${i}`} style={{
            padding: '10px 26px', textAlign: 'center', minWidth: 150,
            borderLeft: i ? `1px solid ${GOLD}33` : 'none',
          }}>
            <div style={{ color: GOLD, fontSize: 16, fontWeight: 700, letterSpacing: 2.5 }}>
              {cell.label}
            </div>
            <div style={{
              color: '#ffffff', fontSize: 27, fontWeight: 900, letterSpacing: 0.5,
              marginTop: 2, whiteSpace: 'nowrap',
            }}>{cell.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
