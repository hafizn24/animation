// Episode 17 — shared engine + the MD9 results sheet that opens the episode.
// Shape: results sheet → away dressing room → five goals → whistle → band close.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import { Md9ResultsCard } from './components/Md9ResultsCard.jsx';
import standingsData from '../data/standings.json';
import script from '../../../episodes/episode-17/audio-script.js';

export const EPISODE_17_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);

// The sheet is the cold open: the title math before the touchline. Rows are
// generated data for the previous matchday, never hand-copied.
const MD9_ROWS = standingsData[String(script.matchday - 1)] ?? [];
const SHEET_FRAMES = 96;

const INSERTS = [{
  key: 'md9-results',
  from: 0,
  durationInFrames: SHEET_FRAMES,
  node: <Md9ResultsCard rows={MD9_ROWS} matchday={script.matchday - 1} outAt={SHEET_FRAMES} />,
}];

export const Episode17Composition = () => (
  <EpisodeComposition episode={17} timings={timings} inserts={INSERTS} />
);
