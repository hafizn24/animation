/**
 * Buluh FC — Canonical Standings Data
 * 
 * After Matchday 3 / Entering Matchday 4 for Episode 11.
 * This is the ONLY source of truth for the Division 5 league table.
 * 
 * Ponytail: This module is centralized so ColdOpenRecap, StandingsHUD,
 * and any future HUD overlays use identical data. No divergence possible.
 * 
 * @see remotion/story/episode-6-to-22-roadmap.md for division format rules
 * @see remotion/story/division-5-fixtures.md for fixture schedule
 * @see PRODUCTION_RULES.md Section 9 for canon snapshot
 */

export interface TeamRow {
  pos: number;
  club: string;
  p: number;           // Played
  w: number;           // Wins
  d: number;           // Draws
  l: number;           // Losses
  gf: number;          // Goals For
  ga: number;          // Goals Against
  gd: number;          // Goal Difference
  pts: number;         // Points
  highlight?: boolean;
  danger?: boolean;
}

export interface StandingsData {
  matchday: number;
  totalTeams: number;
  promotionPosition: number;
  rows: TeamRow[];
  sortedBy: ('pos' | 'pts' | 'gd' | 'gf')[];
}

/**
 * Canonical 12-team Division 5 standings AFTER Matchday 3 (before Matchday 4).
 * All teams have played exactly 3 matches. Mathematically consistent:
 * - P (played) = W + D + L = 3 for ALL teams
 * - PTS = W * 3 + D
 * - GD = GF - GA
 * 
 * Sorting: Points → Goal Difference → Goals For → Positions
 */
export const AFTER_MATCHDAY_3_STANDINGS: StandingsData = {
  matchday: 4, // Entering Matchday 4
  totalTeams: 12,
  promotionPosition: 1,
  sortedBy: ['pts', 'gd', 'gf', 'pos'],
  rows: [
    // Top performers - Sungai Bunyi FC (today's opponent) undefeated
    {
      pos: 1,
      club: "Sungai Bunyi FC",
      p: 3,
      w: 2,
      d: 1,
      l: 0,
      gf: 8,
      ga: 4,
      gd: +4,
      pts: 7,
      // Highlight today's opponent - viewer needs to understand stakes
      highlight: true,
    },
    // Other top teams with solid performances
    {
      pos: 2,
      club: "Menara Gading FC",
      p: 3,
      w: 2,
      d: 0,
      l: 1,
      gf: 6,
      ga: 3,
      gd: +3,
      pts: 6,
    },
    // Mid-table teams
    {
      pos: 3,
      club: "Padang Lalang FC",
      p: 3,
      w: 1,
      d: 2,
      l: 0,
      gf: 5,
      ga: 4,
      gd: +1,
      pts: 5,
    },
    // Harimau Lembah FC (vs Buluh FC Matchday 1)
    {
      pos: 4,
      club: "Harimau Lembah FC",
      p: 3,
      w: 1,
      d: 2,
      l: 0,
      gf: 4,
      ga: 4,
      gd: 0,
      pts: 5,
    },
    // Mid-table - other early performers
    {
      pos: 5,
      club: "Putra Pelabuhan FC",
      p: 3,
      w: 1,
      d: 1,
      l: 1,
      gf: 3,
      ga: 3,
      gd: 0,
      pts: 4,
    },
    {
      pos: 6,
      club: "Metro Selatan FC",
      p: 3,
      w: 1,
      d: 0,
      l: 2,
      gf: 4,
      ga: 6,
      gd: -2,
      pts: 3,
    },
    {
      pos: 7,
      club: "Kota Tua FC",
      p: 3,
      w: 0,
      d: 2,
      l: 1,
      gf: 2,
      ga: 3,
      gd: -1,
      pts: 2,
    },
    // Buluh FC crisis zone - must be highlighted as danger
    {
      pos: 10,
      club: "Buluh FC",
      p: 3,
      w: 0,
      d: 2,
      l: 1,
      gf: 4,
      ga: 5,
      gd: -1,
      pts: 2,
      highlight: true,   // Show Buluh as danger zone
      danger: true,      // Pulsing red warning for the crisis
    },
    {
      pos: 11,
      club: "Sri Anggerik FC",
      p: 3,
      w: 0,
      d: 1,
      l: 2,
      gf: 2,
      ga: 5,
      gd: -3,
      pts: 1,
    },
    {
      pos: 12,
      club: "Rimba Raya FC",
      p: 3,
      w: 0,
      d: 0,
      l: 3,
      gf: 0,
      ga: 7,
      gd: -7,
      pts: 0,
    },
    // Remaining teams - also 3 matches completed
    {
      pos: 8,
      club: "Puncak Bumi FC",
      p: 3,
      w: 0,
      d: 1,
      l: 2,
      gf: 2,
      ga: 6,
      gd: -4,
      pts: 1,
    },
    {
      pos: 9,
      club: "Bintang Timur FC",
      p: 3,
      w: 0,
      d: 1,
      l: 2,
      gf: 1,
      ga: 5,
      gd: -4,
      pts: 1,
    },
  ],
};

/**
 * Expanded row display for the cold-open "full" view.
 * Shows surrounding danger-zone rows with Buluh FC highlighted.
 */
export const COLD_OPEN_ROWS = AFTER_MATCHDAY_3_STANDINGS.rows
  // Filter to show: promotion benchmark + Sungai Bunyi + highlighter + surrounding danger zone with Buluh
  .filter((row) => 
    row.pos === 1 ||           // Promotion benchmark
    row.club === "Sungai Bunyi FC" ||    // Today's opponent - clearly visible
    row.danger ||               // Danger-zone rows including Buluh
    row.highlight               // Highlighted rows
  )
  // Re-assign positions after filtering
  .slice(0, 5).map((row, idx) => ({ ...row, pos: idx + 1 }));

/**
 * Compact mini-HUD view for the live soundtrack overlay.
 * Shows only essential rows: Sungai Bunyi + Buluh + nearby danger zone.
 */
export const HUD_ROWS = [
  // Sungai Bunyi FC - today's opponent, clearly visible as top threat
  { ...AFTER_MATCHDAY_3_STANDINGS.rows.find((r) => r.club === "Sungai Bunyi FC"), highlight: true },
  // Divider
  null,
  // Danger zone with Buluh FC highlighted
  { ...AFTER_MATCHDAY_3_STANDINGS.rows.find((r) => r.club === "Buluh FC"), highlight: true, danger: true },
  // Nearby struggling teams
  { ...AFTER_MATCHDAY_3_STANDINGS.rows.find((r) => r.pos === 11), highlight: false },
  { ...AFTER_MATCHDAY_3_STANDINGS.rows.find((r) => r.pos === 12), highlight: false },
];

/**
 * Period marker for broadcasted table
 */
export const PERIOD_LABELS = {
  matchday: "MINGGU KE-{matchday} / MATCHDAY {matchday} OF 11",
  subtitle: "DIVISION 5 STANDINGS",
};

/**
 * Banner texts for the table
 */
export const BANNERS = {
  promotion: "SASARAN: NAIK DIVISYEN 4 / TARGET: PROMOTION",
  danger: "RISIKO STADIUM / STADIUM AT RISK",
  warning: "KALAH LAGI = RISIKO STADIUM DITARIK / STADIUM SEIZURE RISK",
};
