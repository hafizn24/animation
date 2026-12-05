import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { staticFile } from 'remotion';

// Episode 12 cold open recap structure mirrors Episode 11's approach
export const ColdOpenRecap = () => {
  const frame = useCurrentFrame();

  // Helper function for clip progress
  const clipProgress = (fromFrame, toFrame) => {
    if (frame < fromFrame || frame > toFrame) return 0;
    if (frame >= toFrame) return 1;
    return (frame - fromFrame) / (toFrame - fromFrame);
  };

  // Beat 1: Last match fallout (0-54)
  const beat1Progress = clipProgress(0, 54);

  // Beat 2: Standings snapshot (54-144)
  const beat2Progress = clipProgress(54, 144);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#0a0a12',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: 'Arial, sans-serif',
      }}
    >
      {/* Hook Title - only visible at start */}
      {frame < 45 && (
        <div style={{
          position: 'absolute',
          top: 80,
          left: 40,
          right: 40,
          textAlign: 'center',
          opacity: clipProgress(0, 45),
          transform: `scale(${clipProgress(0, 45)})`,
          animation: 'spring-pop 1.2s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards',
        }}>
          <div style={{
            fontSize: 32,
            fontWeight: 700,
            color: '#d8b26a',
            textShadow: '0 4px 12px rgba(0,0,0,0.5)',
            textTransform: 'uppercase',
            letterSpacing: 2,
          }}>
            SIAPA KETUA?
          </div>
        </div>
      )}

      {/* Beat 1: Last Match Recap */}
      <div style={{
        position: 'absolute',
        top: 120,
        left: 40,
        right: 40,
        opacity: beat1Progress,
        transform: `scale(${beat1Progress})`,
      }}>
        <div style={{
          fontSize: 20,
          color: '#fff',
          marginBottom: 8,
          textShadow: '0 2px 8px rgba(0,0,0,0.8)',
        }}>
          IMBASAN EPISOD LEPAS / LAST MATCH
        </div>
        <div style={{
          fontSize: 28,
          fontWeight: 700,
          color: '#d8b26a',
          marginBottom: 12,
          textShadow: '0 2px 8px rgba(0,0,0,0.8)',
        }}>
          BULUH FC 2–2 PADANG LALANG FC
        </div>
        <div style={{
          fontSize: 16,
          color: '#ccc',
        }}>
          AZAM #7: DEFENSIVE BLOCK & EQUALISER
        </div>
      </div>

      {/* Matchday indicator */}
      <div style={{
        position: 'absolute',
        bottom: 200,
        left: 40,
        right: 40,
        textAlign: 'center',
        opacity: beat1Progress + beat2Progress * 0.5,
        transform: `scale(${beat1Progress + beat2Progress * 0.5})`,
      }}>
        <div style={{
          fontSize: 14,
          color: '#888',
          textTransform: 'uppercase',
          letterSpacing: 1,
        }}>
          MATCHDAY 3 / NEXT: MATCHDAY 5
        </div>
      </div>

      {/* Beat 2: League Standings */}
      <div style={{
        position: 'absolute',
        top: 140,
        left: 40,
        right: 40,
        opacity: beat2Progress,
        transform: `scale(${beat2Progress})`,
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
      }}>
        <div style={{
          fontSize: 16,
          color: '#d8b26a',
          marginBottom: 6,
          fontWeight: 600,
        }}>
          CARTA LIGA DIVISYEN 5 / DIVISION 5 STANDINGS
        </div>
        
        {/* Standings table */}
        <div style={{
          backgroundColor: 'rgba(20, 30, 50, 0.9)',
          borderRadius: 8,
          padding: 12,
          border: '1px solid rgba(216, 178, 106, 0.3)',
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'min-content repeat(4, min-content) min-content',
            gap: 8,
            fontSize: 12,
            color: '#ccc',
          }}>
            <div style={{ color: '#888', fontWeight: 600 }}>POS</div>
            <div style={{ fontWeight: 600 }}>KELAB</div>
            <div>PWDL</div>
            <div>GD</div>
            <div>PTS</div>
            <div></div> {/* Column separator */}
            <div style={{ color: '#888', fontWeight: 600 }}>POS</div>
            <div style={{ fontWeight: 600 }}>KELAB</div>
            <div>PWDL</div>
            <div>GD</div>
            <div>PTS</div>
          </div>
          {/* Standings rows */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'min-content repeat(4, min-content) min-content',
            gap: 8,
            fontSize: 12,
            color: '#fff',
            marginTop: 4,
          }}>
            <div style={{ color: '#4ade80' }}>1</div>
            <div>Sungai Bunyi</div>
            <div>3-1-0</div>
            <div>+5</div>
            <div style={{ color: '#4ade80' }}>10</div>
            <div style={{ color: '#ef4444' }}>5</div>
            <div>Buluh FC</div>
            <div>0-2-3</div>
            <div>-1</div>
            <div style={{ color: '#ef4444' }}>2</div>
          </div>
        </div>
      </div>

      {/* Promotion & Risk lines */}
      <div style={{
        position: 'absolute',
        bottom: 160,
        left: 40,
        right: 40,
        textAlign: 'center',
        opacity: beat2Progress,
        transform: `scale(${beat2Progress})`,
      }}>
        <div style={{
          fontSize: 14,
          color: '#4ade80',
          marginBottom: 4,
        }}>
          SASARAN: NAIK DIVISYEN 4 / TARGET: PROMOTION
        </div>
        <div style={{
          fontSize: 14,
          color: '#ef4444',
        }}>
          KALAH LAGI = RISIKO STADIUM DITARIK / STADIUM AT RISK
        </div>
      </div>

      {/* Whoosh transition at frame 144 */}
      {frame >= 144 && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.8) 100%)',
          opacity: clipProgress(144, 155),
        }}>
          {/* Optional whoosh sound visual cue */}
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            width: frame > 144 ? Math.min((frame - 144) * 30, 400) : 0,
            height: 4,
            background: 'linear-gradient(90deg, rgba(216, 178, 106, 0.8), transparent)',
            transform: 'translate(-50%, -50%)',
            opacity: clipProgress(144, 155),
          }} />
        </div>
      )}

      {/* Style for spring animation */}
      <style>{`
        @keyframes spring-pop {
          0% { transform: scale(0.5); opacity: 0; }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </AbsoluteFill>
  );
};
