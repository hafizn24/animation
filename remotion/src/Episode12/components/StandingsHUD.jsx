import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate } from 'remotion';

export const StandingsHUD = ({ fromFrame, warningFrame, outFrame }) => {
  const frame = useCurrentFrame();

  const isActive = frame >= fromFrame && frame <= outFrame;
  const isWarning = frame >= warningFrame && frame <= outFrame;
  const opacity = isActive ? 1 : 0;

  // Pulsing animation for warning state
  const pulseScale = isWarning
    ? interpolate(Math.sin((frame - warningFrame) * 0.5 * Math.PI / (outFrame - warningFrame)), [-1, 1], [1, 1.02])
    : 1;

  if (!isActive) return null;

  return (
    <AbsoluteFill
      style={{
        position: 'absolute',
        top: 80,
        left: 40,
        right: 40,
        opacity: opacity,
        transform: `scale(${pulseScale})`,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          backgroundColor: isWarning ? 'rgba(239, 68, 68, 0.85)' : 'rgba(30, 40, 60, 0.85)',
          borderRadius: 12,
          padding: 16,
          border: isWarning ? '2px solid #ef4444' : '1px solid rgba(216, 178, 106, 0.3)',
          backdropFilter: 'blur(8px)',
        }}
      >
        <div
          style={{
            fontSize: 14,
            color: isWarning ? '#ff6b6b' : '#d8b26a',
            fontWeight: 600,
            marginBottom: 8,
            textTransform: 'uppercase',
            letterSpacing: 1,
          }}
        >
          {isWarning ? '⚠ KAPITENSI TERBUKA - STADIUM AT RISK' : 'LEADERSHIP STATUS'}
        </div>

        <div style={{
          fontSize: 12,
          color: '#fff',
          lineHeight: 1.8,
        }}>
          <div>
            <span style={{ color: '#888' }}>Kapten:</span>{' '}
            <span style={{ color: isWarning ? '#ef4444' : '#fff' }}>Tidak Ditetapkan</span>
          </div>
          <div>
            <span style={{ color: '#888' }}>Sarangan:</span>{' '}
            <span style={{ color: '#4ade80' }}>Azam #7 - Bahagian Kanan</span>
          </div>
          <div>
            <span style={{ color: '#888' }}>Arbana:</span>{' '}
            <span style={{ color: isWarning ? '#ef4444' : '#fbbf24' }}>Belum Diberikan</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
