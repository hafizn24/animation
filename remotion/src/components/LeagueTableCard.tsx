/**
 * Buluh FC — Reusable League Table Card Component
 * 
 * Generic component for displaying Division 5 league standings that can be
 * reused across episodes (12–22). Driven by props for flexibility.
 * 
 * Ponytail: Extracted from Episode 11's ColdOpenRecap and StandingsHUD to
 * create a shared, typed, reusable component. Future episodes can use this
 * in 1 line of code.
 * 
 * @see remotion/src/data/standings.ts for canonical data
 */

import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { type TeamRow, type StandingsData } from '../data/standings.js';

const GOLD = '#d8b26a';
const RED = '#de1326';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

export interface LeagueTableCardProps {
  /** Title in Malay and English */
  title?: { ms: string; en: string };
  /** Description above the table */
  subtitle?: string;
  /** Matchday info */
  matchday?: number;
  /** Display mode */
  variant?: 'cold_open' | 'hud' | 'full';
  /** Rows to display */
  rows: TeamRow[];
  /** Promotion banner text */
  promotionLine?: string;
  /** Stadium risk banner text */
  riskLine?: string;
  /** Position for styling */
  top?: number;
  left?: number;
  right?: number;
  /** Card background opacity */
  opacity?: number;
  /** Entrance start frame */
  enterFromFrame?: number;
  /** Exit/decay start frame */
  exitAtFrame?: number;
  /** Pulse animation speed modifier */
  pulseSpeed?: number;
  /** Warning frame for danger highlighting */
  warningFrame?: number;
  /** Current frame from Remotion context */
  frame?: number;
  /** Whether to show a divider line */
  showDivider?: boolean;
}

/**
 * Generic polychromatic grid row for league table data.
 */
const TableRow = ({
  row,
  rowIn,
  width,
  danger,
  highlight,
  pulse,
  warning,
}: {
  row: TeamRow;
  rowIn: number;
  width: string;
  danger: boolean;
  highlight: boolean;
  pulse: number;
  warning: number;
}) => {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: width,
        gap: 4,
        alignItems: 'center',
        padding: '8px 6px',
        fontSize: 'var(--table-row-font-size, 19px)',
        opacity: rowIn,
        transform: `translateX(${(1 - rowIn) * 12}px)`,
        background: danger
          ? `rgba(222,19,38,${0.2 + 0.15 * pulse * warning})`
          : highlight
            ? 'rgba(216,178,106,0.12)'
            : 'transparent',
        border: danger
          ? `2px solid ${RED}`
          : highlight
            ? `1px solid ${GOLD}`
            : '2px solid transparent',
        borderRadius: 6,
        color: danger ? '#fff8e8' : highlight ? GOLD : '#f7f4ea',
        fontWeight: danger ? 900 : highlight ? 800 : 600,
      }}
    >
      <span style={{ color: danger ? GOLD : highlight ? GOLD : 'rgba(247,244,234,0.65)' }}>
        {row.pos}
      </span>
      <span
        style={{
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {row.club}
      </span>
      <span>{row.p}</span>
      <span>{row.w}-{row.d}-{row.l}</span>
      <span>{row.gd}</span>
      <span
        style={{
          textAlign: 'right',
          color: danger ? GOLD : highlight ? GOLD : '#f7f4ea',
          fontWeight: 900,
        }}
      >
        {row.pts}
      </span>
    </div>
  );
};

/**
 * Danger banner with pulsing alert.
 */
const DangerBanner = ({
  pulse,
  warning,
  text,
  subtext,
}: {
  pulse: number;
  warning: number;
  text: string;
  subtext?: string;
}) => {
  return (
    <div
      style={{
        marginTop: 8,
        padding: '8px 10px',
        borderRadius: 6,
        opacity: warning,
        transform: `scale(${0.9 + 0.1 * warning})`,
        background: `rgba(222,19,38,${0.24 + 0.16 * pulse * warning})`,
        border: `1px solid ${RED}`,
        textAlign: 'center',
      }}
    >
      <div
        style={{
          color: '#fff',
          fontSize: 'var(--banner-font-size, 18px)',
          fontWeight: 900,
          letterSpacing: 0.8,
        }}
      >
        {text}
      </div>
      {subtext && (
        <div
          style={{
            color: '#ffd7d7',
            fontSize: 'var(--banner-sub-font-size, 14px)',
            fontWeight: 700,
            letterSpacing: 0.6,
            marginTop: 2,
          }}
        >
          {subtext}
        </div>
      )}
    </div>
  );
};

/**
 * Promotional banner.
 */
const PromoBanner = ({ text }: { text: string }) => {
  return (
    <div
      style={{
        marginTop: 10,
        padding: '8px 12px',
        borderRadius: 6,
        border: `1px solid ${GOLD}`,
        background: 'rgba(216,178,106,0.12)',
        color: GOLD,
        fontSize: 'var(--banner-font-size, 18px)',
        fontWeight: 800,
        letterSpacing: 0.8,
        textAlign: 'center',
      }}
    >
      {text}
    </div>
  );
};

export const LeagueTableCard = ({
  title,
  subtitle,
  matchday,
  variant = 'cold_open',
  rows,
  promotionLine = 'SASARAN: NAIK DIVISYEN 4 / TARGET: PROMOTION',
  riskLine = 'RISIKO STADIUM / STADIUM AT RISK',
  top = 250,
  left = 70,
  right = 170,
  opacity = 1,
  enterFromFrame = 0,
  exitAtFrame = 0,
  pulseSpeed = 0.85,
  warningFrame = 0,
  frame = 0,
  showDivider = true,
}: LeagueTableCardProps) => {
  // Calculate entrance/exit animations
  const localFrame = frame - enterFromFrame;
  const span = Math.max(0, exitAtFrame - enterFromFrame);
  const enter = span > 0
    ? 1
    : localFrame >= 0
      ? localFrame / 10
      : 0;
  const exit = exitAtFrame > 0
    ? interpolate(localFrame, [exitAtFrame - 12, exitAtFrame], [1, 0], clamp)
    : 0;
  const combinedOpacity = Math.min(opacity, enter, exit);
  const pulse = 0.55 + 0.45 * Math.sin(localFrame * pulseSpeed);
  const warning = warningFrame > 0
    ? frame >= warningFrame
      ? 1
      : 0
    : 0;

  // Calculate width based on variant
  const widths = {
    cold_open: '54px 1fr 46px 108px 62px 66px',
    hud: '40px 1fr 42px 56px 54px',
    full: '52px 1fr 44px 116px 60px 66px',
  };

  const fontStyle = {
    cold_open: { header: '22px', row: '19px' },
    hud: { header: '15px', row: '13px' },
    full: { header: '28px', row: '19px' },
  };

  const rowFontSize = fontStyle[variant].row;
  const headerFontSize = fontStyle[variant].header;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          top,
          left,
          right,
          opacity: combinedOpacity,
          transform: `translateX(${(1 - enter) * -52}px) scale(${0.94 + 0.06 * enter})`,
          transformOrigin: 'left top',
          background: 'rgba(6,10,18,0.94)',
          border: `2px solid rgba(216,178,106,0.75)`,
          borderRadius: 12,
          padding: '18px 20px 16px',
          boxShadow: '0 16px 60px rgba(0,0,0,0.85)',
        }}
        style={{
          '--table-row-font-size': rowFontSize,
          '--banner-font-size': headerFontSize + 'px',
          '--banner-sub-font-size': Math.max(12, parseFloat(headerFontSize) * 0.75) + 'px',
        }}
      >
        {/* Title */}
        {title && (
          <div
            style={{
              color: GOLD,
              fontFamily: 'Arial, Helvetica, sans-serif',
              fontSize: 'var(--header-font-size, 22px)',
              fontWeight: 900,
              letterSpacing: 2,
              textAlign: 'center',
              marginBottom: 10,
            }}
          >
            {title.ms} / {title.en}
          </div>
        )}

        {/* Subtitle */}
        {subtitle && (
          <div
            style={{
              margin: '8px 0 8px',
              color: 'rgba(247,244,234,0.7)',
              fontSize: 'var(--subtitle-font-size, 15px)',
              letterSpacing: 1.5,
              textAlign: 'center',
            }}
          >
            {subtitle}
          </div>
        )}

        {/* Header row */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: widths[variant],
            gap: 4,
            padding: '8px 10px',
            color: 'rgba(216,178,106,0.85)',
            fontSize: headerFontSize,
            fontWeight: 800,
            letterSpacing: 1,
            borderBottom: showDivider ? `2px solid ${GOLD}` : 'none',
          }}
        >
          <span>#</span>
          <span style={{ fontSize: 'var(--club-col-font-size, 1fr)' }}>KELAB / CLUB</span>
          <span>P</span>
          <span>W-D-L</span>
          <span>GD</span>
          <span style={{ textAlign: 'right' }}>PTS</span>
        </div>

        {/* Data rows */}
        {rows.map((row, index) => {
          const rowIn = revealProgress(frame, {
            fromFrame: enterFromFrame + 3 + index * 4,
            durationFrames: 6,
          });
          const rowDanger = row.danger && warning > 0;
          const rowHighlight = row.highlight;

          return (
            <TableRow
              key={row.club}
              row={row}
              rowIn={rowIn}
              width={widths[variant]}
              danger={rowDanger}
              highlight={rowHighlight}
              pulse={pulse}
              warning={warning}
            />
          );
        })}

        {/* Promotional banner */}
        {promotionLine && <PromoBanner text={promotionLine} />}

        {/* Danger banner */}
        {riskLine && (
          <DangerBanner
            pulse={pulse}
            warning={warning}
            text={riskLine}
            subtext={variant === 'hud' ? undefined : recursiveSubtext(riskLine)}
          />
        )}
      </div>
    </AbsoluteFill>
  );
};

/**
 * Helper to parse subtext from risk line.
 * Simple split at "/" to get the English equivalent.
 */
function recursiveSubtext(text: string): string | undefined {
  const parts = text.split('/');
  if (parts.length >= 2) {
    return parts[1].trim();
  }
  return undefined;
}

/**
 * Reveals content with a smooth ease-in animation.
 */
export const revealProgress = (frame: number, { fromFrame, durationFrames }: {
  fromFrame: number;
  durationFrames: number;
}): number => {
  const local = frame - fromFrame;
  if (local < 0) return 0;
  if (local > durationFrames) return 1;
  return local / durationFrames;
};
