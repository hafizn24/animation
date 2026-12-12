// Episode 19 — thin wrapper over the shared engine + final-table insert.
// Post-season has no MATCHDAY drive for the shared standings window, so the
// MD11 table is shown as an insert on the trophy line (e19_06) instead.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import { StandingsCard } from '../shared/StandingsCard.jsx';
import standingsData from '../data/standings.json';
import script from '../../../episodes/episode-19/audio-script.js';

export const EPISODE_19_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);
const trophyLine = timings.ALL_LINES.find((l) => l.id === 'e19_06');
const INSERTS = [{
  key: 'final-table',
  from: trophyLine.fromFrame,
  durationInFrames: Math.min(150, trophyLine.toFrame - trophyLine.fromFrame),
  node: <StandingsCard rows={standingsData['11']} matchday={11} />,
}];

export const Episode19Composition = () => (
  <EpisodeComposition episode={19} timings={timings} inserts={INSERTS} />
);
