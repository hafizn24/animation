// Episode 19 — thin wrapper over the shared engine + two paper inserts:
// the league's official letter (opening) and the bank statement (closer).
// Post-season has no MATCHDAY drive for the shared standings window, so the
// MD11 table is shown as an insert on the trophy line (e19_06) instead.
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
const trophyLine = line('e19_06');
const previousRm = ledger.episodes.find((e) => e.episode === 18)?.debtRm ?? 0;

// The letter opens the episode after the hook and clears before the coach speaks.
const LETTER_FROM = Math.max(line('e19_01').fromFrame, timings.HOOK_FRAMES);
// The statement owns the whole closing office scene: the last image is paper.
const STATEMENT_FROM = line('e19_17').fromFrame;
const STATEMENT_FRAMES = Math.max(1, timings.SCENES.at(-1).toFrame - STATEMENT_FROM);

const INSERTS = [
  {
    key: 'league-letter',
    from: LETTER_FROM,
    durationInFrames: line('e19_03').fromFrame - LETTER_FROM,
    node: <LeagueLetterCard stampAt={26} outAt={line('e19_03').fromFrame - LETTER_FROM} />,
  },
  {
    key: 'final-table',
    from: trophyLine.fromFrame,
    durationInFrames: Math.min(150, trophyLine.toFrame - trophyLine.fromFrame),
    node: <StandingsCard rows={standingsData['11']} matchday={11} />,
  },
  {
    key: 'bank-statement',
    from: STATEMENT_FROM,
    durationInFrames: STATEMENT_FRAMES,
    node: <BankStatementCard previousRm={previousRm} closingRm={timings.DEBT_RM} outAt={STATEMENT_FRAMES} />,
  },
];

export const Episode19Composition = () => (
  <EpisodeComposition episode={19} timings={timings} inserts={INSERTS} />
);
