// Episode 19 — thin wrapper over the shared engine + three paper inserts:
// the league letter (promotion), the final table, and the bank statement that
// carries the second instalment. Each card is tied to one line and clears
// before the dialogue, so no card sits under a punch line.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import { StandingsCard } from '../shared/StandingsCard.jsx';
import standingsData from '../data/standings.json';
import ledger from '../../../episodes/story-compliance.json';
import { LeagueLetterCard } from './components/LeagueLetterCard.jsx';
import { BankStatementCard } from './components/BankStatementCard.jsx';
import script from '../../../episodes/episode-19/audio-script.js';

export const EPISODE_19_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);
const line = (id) => timings.ALL_LINES.find((l) => l.id === id);
const previousRm = ledger.episodes.find((e) => e.episode === 18)?.debtRm ?? 0;

const LETTER_FROM = line('e19_04').fromFrame;
const TABLE_FROM = line('e19_05').fromFrame;
const STATEMENT_FROM = line('e19_18').fromFrame;

const INSERTS = [
  {
    key: 'league-letter',
    from: LETTER_FROM,
    durationInFrames: line('e19_05').fromFrame - LETTER_FROM,
    node: <LeagueLetterCard stampAt={24} outAt={line('e19_05').fromFrame - LETTER_FROM} />,
  },
  {
    key: 'final-table',
    from: TABLE_FROM,
    durationInFrames: Math.min(120, line('e19_06').fromFrame - TABLE_FROM),
    node: <StandingsCard rows={standingsData['11']} matchday={11} />,
  },
  {
    key: 'bank-statement',
    from: STATEMENT_FROM,
    durationInFrames: line('e19_19').fromFrame - STATEMENT_FROM,
    node: <BankStatementCard previousRm={previousRm} closingRm={timings.DEBT_RM}
      outAt={line('e19_19').fromFrame - STATEMENT_FROM} />,
  },
];

export const Episode19Composition = () => (
  <EpisodeComposition episode={19} timings={timings} inserts={INSERTS} />
);
