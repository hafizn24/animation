import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

const GOLD = '#d8b26a';
const CRIMSON = '#9c1d29';
const CHALK = '#e9eef5';
const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

/** Full-frame football tactics-board insert (reference pitch-analysis style):
 *  dark navy pitch lines, labelled player tokens and dashed pass / run paths.
 *  Fully data-driven — callers pass nodes + paths in a 720x460 board space so
 *  every episode can diagram its own move without typing geometry in a card. */
export const PitchCard = ({
  kicker = null, title = null, nodes = [], paths = [], note = null,
  durationInFrames = 78,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 200, stiffness: 180 } });
  const fadeOut = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], clampOpts);
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const strokeFor = (kind) => (kind === 'run' ? GOLD : kind === 'shot' ? '#ff6b57' : CHALK);
  const dashFor = (kind) => (kind === 'run' ? '10 9' : kind === 'shot' ? '4 8' : '12 10');

  return (
    <AbsoluteFill style={{
      pointerEvents: 'none', alignItems: 'center', justifyContent: 'center',
      paddingBottom: 220, backgroundColor: `rgba(2, 4, 10, ${0.5 * fadeOut})`,
    }}>
      <div style={{
        width: 820, opacity: enter * fadeOut,
        transform: `translateY(${(1 - enter) * 44}px) scale(${0.88 + enter * 0.12})`,
        background: '#0b1c36', border: `2px solid ${GOLD}`, borderRadius: 16,
        overflow: 'hidden', boxShadow: '0 24px 70px rgba(0,0,0,0.8)',
        fontFamily: 'Arial, Helvetica, sans-serif',
      }}>
        <div style={{ height: 10, background: `linear-gradient(90deg, ${GOLD} 0%, ${CRIMSON} 50%, ${GOLD} 100%)` }} />
        <div style={{ padding: '22px 28px 24px' }}>
          {(kicker || title) && (
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              {kicker && (
                <div style={{ color: GOLD, fontSize: 21, fontWeight: 900, letterSpacing: 4 }}>{kicker}</div>
              )}
              {title && (
                <div style={{ color: '#fff', fontSize: 40, fontWeight: 900, letterSpacing: 0.5, marginTop: 4 }}>
                  {title}
                </div>
              )}
            </div>
          )}
          <svg viewBox="0 0 720 460" width="764" height="488" style={{ display: 'block' }}>
            <defs>
              <marker id="arrow-pass" markerWidth="10" markerHeight="10" refX="8" refY="3"
                orient="auto" markerUnits="strokeWidth">
                <path d="M0,0 L0,6 L9,3 z" fill={CHALK} />
              </marker>
              <marker id="arrow-run" markerWidth="10" markerHeight="10" refX="8" refY="3"
                orient="auto" markerUnits="strokeWidth">
                <path d="M0,0 L0,6 L9,3 z" fill={GOLD} />
              </marker>
              <marker id="arrow-shot" markerWidth="10" markerHeight="10" refX="8" refY="3"
                orient="auto" markerUnits="strokeWidth">
                <path d="M0,0 L0,6 L9,3 z" fill="#ff6b57" />
              </marker>
            </defs>
            <rect x="0" y="0" width="720" height="460" rx="12" fill="#0d2342" />
            {[...Array(8)].map((_, i) => (
              <rect key={i} x="0" y={i * 57.5} width="720" height="57.5"
                fill={i % 2 ? '#0d2342' : '#10294b'} />
            ))}
            <g fill="none" stroke={CHALK} strokeOpacity="0.85" strokeWidth="3">
              <rect x="34" y="24" width="652" height="412" />
              <line x1="360" y1="24" x2="360" y2="436" />
              <circle cx="360" cy="230" r="62" />
              <circle cx="360" cy="230" r="4" fill={CHALK} />
              <rect x="34" y="130" width="96" height="200" />
              <rect x="34" y="180" width="38" height="100" />
              <rect x="590" y="130" width="96" height="200" />
              <rect x="648" y="180" width="38" height="100" />
              <rect x="2" y="196" width="34" height="68" />
              <rect x="684" y="196" width="34" height="68" />
            </g>
            {paths.map((p, i) => {
              const a = byId[p.from];
              const b = byId[p.to];
              if (!a || !b) return null;
              const mx = (a.x + b.x) / 2 + (p.bend ?? 0);
              const my = (a.y + b.y) / 2 - Math.abs(p.bend ?? 0) * 0.4;
              return (
                <path key={i} d={`M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`}
                  fill="none" stroke={strokeFor(p.kind)} strokeWidth="4"
                  strokeDasharray={dashFor(p.kind)} markerEnd={`url(#arrow-${p.kind === 'run' ? 'run' : p.kind === 'shot' ? 'shot' : 'pass'})`}
                  opacity="0.95" />
              );
            })}
            {nodes.map((n) => {
              const team = n.team === 'opp' ? '#f2f2f2' : n.team === 'ball' ? '#f7d072' : '#ff4655';
              const ink = n.team === 'opp' ? '#14100a' : '#fff';
              return (
                <g key={n.id}>
                  <circle cx={n.x} cy={n.y} r="17" fill={team} stroke="#05070d" strokeWidth="3" />
                  <text x={n.x} y={n.y + 6} textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif"
                    fontWeight="900" fontSize="15" fill={ink}>{n.label}</text>
                  {n.name && (
                    <text x={n.x} y={n.y - 27} textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif"
                      fontWeight="900" fontSize="17" fill="#ffffff" stroke="#05070d" strokeWidth="4"
                      paintOrder="stroke">{n.name}</text>
                  )}
                </g>
              );
            })}
            <g fontFamily="Arial, Helvetica, sans-serif" fontSize="15" fontWeight="800">
              <line x1="40" y1="452" x2="78" y2="452" stroke={CHALK} strokeWidth="4" strokeDasharray="12 10" />
              <text x="86" y="457" fill={CHALK}>HANTAR</text>
              <line x1="188" y1="452" x2="226" y2="452" stroke={GOLD} strokeWidth="4" strokeDasharray="10 9" />
              <text x="234" y="457" fill={GOLD}>GERAK</text>
              <line x1="322" y1="452" x2="360" y2="452" stroke="#ff6b57" strokeWidth="4" strokeDasharray="4 8" />
              <text x="368" y="457" fill="#ff6b57">REMBAT</text>
            </g>
          </svg>
          {note && (
            <div style={{
              marginTop: 14, textAlign: 'center', color: GOLD, fontSize: 23,
              fontWeight: 900, letterSpacing: 2,
            }}>{note}</div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};
