import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { sampleScenePositions, PITCH } from './pitchSample.js';

const GOLD = '#e2bd74';
const HOME = '#ff4049';
const AWAY = '#b6cbe6';
const FONT = '"Arial Black", "Arial Bold", Arial, Helvetica, sans-serif';
const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

const W = 276, H = 178;
const mx = (x) => ((x + PITCH.halfL) / (PITCH.halfL * 2)) * W;
const my = (z) => ((z + PITCH.halfW) / (PITCH.halfW * 2)) * H;

/** Live tactical radar card: top-down pitch, cast dots sampled from the same
 *  authored paths as the 3D tableau, ball with a short motion trail. Blueprint
 *  styling, pinned top-right below the scorebug. Pure f(frame). */
export const PitchOverlay = ({ scene, analysis, durationInFrames, fromFrame = 0 }) => {
  const frame = useCurrentFrame();
  const local = fromFrame + frame - (scene.fromFrame ?? 0);
  const { cast, ball } = sampleScenePositions(scene, local);
  const fadeIn = interpolate(frame, [0, 8], [0, 1], clampOpts);
  const fadeOut = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], clampOpts);
  const opacity = Math.min(fadeIn, fadeOut);
  const pulse = 0.55 + 0.45 * Math.abs(Math.sin((frame / 30) * Math.PI * 1.6));

  // Ball trail: sample recent frames every 4 frames.
  const trail = [];
  for (let k = 18; k > 0; k -= 4) {
    const st = sampleScenePositions(scene, local - k);
    if (st.ball) trail.push([st.ball[0], st.ball[2]]);
  }

  return (
    <div style={{
      position: 'absolute', top: 322, right: 28, width: 316, opacity,
      pointerEvents: 'none',
      background: 'linear-gradient(160deg, rgba(8,18,36,0.92) 0%, rgba(4,10,22,0.9) 100%)',
      border: `1.5px solid ${GOLD}88`, borderRadius: 16,
      boxShadow: '0 14px 44px rgba(0,0,0,0.62), inset 0 0 0 1px rgba(120,180,230,0.12)',
      padding: '10px 12px 12px', fontFamily: 'Arial, Helvetica, sans-serif',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
        <div style={{ color: GOLD, fontSize: 13, fontWeight: 800, letterSpacing: 2.4 }}>
          RADAR TAKTIKAL
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#ff6b6b', fontSize: 12, fontWeight: 800, letterSpacing: 1.5 }}>
          <span style={{
            width: 8, height: 8, borderRadius: 4, background: '#ff4d4d',
            opacity: pulse, boxShadow: '0 0 10px #ff4d4d',
          }} />
          LANGSUNG
        </div>
      </div>

      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: 'block', borderRadius: 8 }}>
        <defs>
          <linearGradient id="pitchBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0d2f3d" />
            <stop offset="100%" stopColor="#071923" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width={W} height={H} rx="6" fill="url(#pitchBg)" />
        {/* subtle blueprint grid */}
        {Array.from({ length: 9 }, (_, i) => (
          <line key={`gx${i}`} x1={(i + 1) * (W / 10)} y1="0" x2={(i + 1) * (W / 10)} y2={H}
            stroke="rgba(130,190,230,0.08)" strokeWidth="1" />
        ))}
        {Array.from({ length: 6 }, (_, i) => (
          <line key={`gy${i}`} x1="0" y1={(i + 1) * (H / 7)} x2={W} y2={(i + 1) * (H / 7)}
            stroke="rgba(130,190,230,0.08)" strokeWidth="1" />
        ))}
        <g stroke="rgba(170,215,245,0.62)" strokeWidth="1.6" fill="none">
          <rect x="7" y="7" width={W - 14} height={H - 14} />
          <line x1={W / 2} y1="7" x2={W / 2} y2={H - 7} />
          <circle cx={W / 2} cy={H / 2} r="26" />
          <circle cx={W / 2} cy={H / 2} r="2.2" fill="rgba(170,215,245,0.8)" />
          {/* penalty boxes + goals */}
          <rect x="7" y={H / 2 - 48} width="40" height="96" />
          <rect x={W - 47} y={H / 2 - 48} width="40" height="96" />
          <rect x="7" y={H / 2 - 22} width="15" height="44" />
          <rect x={W - 22} y={H / 2 - 22} width="15" height="44" />
          <rect x="1" y={H / 2 - 11} width="6" height="22" />
          <rect x={W - 7} y={H / 2 - 11} width="6" height="22" />
        </g>

        {/* ball trail */}
        {trail.length > 1 && (
          <polyline
            points={trail.map(([x, z]) => `${mx(x).toFixed(1)},${my(z).toFixed(1)}`).join(' ')}
            fill="none" stroke="rgba(255,226,120,0.55)" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="4 4" />
        )}

        {/* cast dots */}
        {cast.map((a, i) => (
          <g key={i}>
            <circle cx={mx(a.x)} cy={my(a.z)} r={a.kind === 'player' ? 4.6 : 3.8}
              fill={a.club ? AWAY : HOME} stroke="rgba(4,8,16,0.85)" strokeWidth="1.4" />
            {a.number && (
              <text x={mx(a.x)} y={my(a.z) + 2.4} textAnchor="middle"
                fontSize="6.5" fontWeight="800" fill="#0a0f18" fontFamily="Arial">{a.number}</text>
            )}
          </g>
        ))}

        {/* ball */}
        {ball && (
          <g>
            <circle cx={mx(ball[0])} cy={my(ball[2])} r="7.5" fill="rgba(255,226,120,0.22)" />
            <circle cx={mx(ball[0])} cy={my(ball[2])} r="4" fill="#ffe27a" stroke="#0a0f18" strokeWidth="1.3" />
          </g>
        )}
      </svg>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
        {analysis?.shape && (
          <span style={{
            background: GOLD, color: '#11151d', fontFamily: FONT, fontSize: 13, fontWeight: 900,
            padding: '3px 8px', borderRadius: 5, letterSpacing: 0.6, whiteSpace: 'nowrap',
          }}>{analysis.shape}</span>
        )}
        <span style={{ color: '#e8edf4', fontSize: 13, fontWeight: 700, letterSpacing: 0.6, lineHeight: 1.15 }}>
          {analysis?.label ?? 'LIVE'}
        </span>
      </div>
      <div style={{ display: 'flex', gap: 12, marginTop: 5, fontSize: 10.5, color: '#9fb2c6', fontWeight: 700, letterSpacing: 0.8 }}>
        <span><span style={{ color: HOME }}>●</span> BULUH FC</span>
        <span><span style={{ color: AWAY }}>●</span> LAWAN</span>
        <span><span style={{ color: '#ffe27a' }}>●</span> BOLA</span>
      </div>
    </div>
  );
};
