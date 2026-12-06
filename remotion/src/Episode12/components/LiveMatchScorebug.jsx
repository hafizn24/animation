import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SCOREBUG, scorebugAt } from '../timings.js';

const GOLD = '#d8b26a';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

/** Top-safe broadcast scorebug: BUL 0 - 0 RIM · 00:00 · 1H. */
export const LiveMatchScorebug = () => {
  const frame = useCurrentFrame();
  const state = scorebugAt(frame);
  if (!state || frame < SCOREBUG.appearFrame) return null;

  const enter = interpolate(frame, [SCOREBUG.appearFrame, SCOREBUG.appearFrame + 12], [0, 1], clamp);
  const goal = SCOREBUG.goals.find(
    (event) => frame >= event.atFrame && frame < event.atFrame + event.duration,
  );

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div style={{
        position: 'absolute',
        top: 52,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        opacity: enter,
        transform: `translateY(${(1 - enter) * -16}px)`,
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          backgroundColor: 'rgba(7,13,26,0.94)',
          border: `3px solid ${GOLD}`,
          borderRadius: 16,
          padding: '12px 24px',
          boxShadow: '0 10px 34px rgba(0,0,0,0.8)',
          fontFamily: 'Arial, Helvetica, sans-serif',
        }}>
          <span style={{ color: '#f4f1e4', fontSize: 34, fontWeight: 900, letterSpacing: 1 }}>BUL</span>
          <span style={{ color: GOLD, fontSize: 40, fontWeight: 900 }}>{state.score}</span>
          <span style={{ color: '#f4f1e4', fontSize: 34, fontWeight: 900, letterSpacing: 1 }}>RIM</span>
          <span style={{ width: 2, height: 34, backgroundColor: 'rgba(216,178,106,0.5)' }} />
          <span style={{ color: '#fff', fontSize: 30, fontWeight: 800 }}>{state.clock}</span>
          {state.half ? (
            <span style={{
              color: '#0c1016',
              backgroundColor: GOLD,
              borderRadius: 6,
              padding: '2px 10px',
              fontSize: 24,
              fontWeight: 900,
            }}>{state.half}</span>
          ) : null}
        </div>
      </div>

      {goal ? <GoalBanner event={goal} frame={frame} /> : null}
    </AbsoluteFill>
  );
};

const GoalBanner = ({ event, frame }) => {
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - event.atFrame, fps, config: { damping: 12, stiffness: 200 } });
  const scale = interpolate(pop, [0, 1], [0.6, 1], clamp);
  const out = interpolate(
    frame,
    [event.atFrame + event.duration - 10, event.atFrame + event.duration],
    [1, 0],
    clamp,
  );
  return (
    <div style={{
      position: 'absolute',
      top: 560,
      left: 60,
      right: 60,
      textAlign: 'center',
      opacity: out,
      transform: `scale(${scale})`,
      fontFamily: 'Arial, Helvetica, sans-serif',
    }}>
      <div style={{
        display: 'inline-block',
        backgroundColor: GOLD,
        color: '#0c1016',
        fontSize: 92,
        fontWeight: 900,
        letterSpacing: 6,
        padding: '6px 40px',
        borderRadius: 12,
        boxShadow: '0 18px 50px rgba(0,0,0,0.7)',
      }}>GOL!</div>
      <div style={{
        marginTop: 12,
        color: '#fff',
        fontSize: 40,
        fontWeight: 900,
        textShadow: '0 4px 16px rgba(0,0,0,0.9)',
      }}>{event.team} · {event.score}</div>
    </div>
  );
};
