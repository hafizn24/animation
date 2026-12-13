// Episode 16 — thin wrapper over the shared engine.
// Inserts: the bench player's shirt (he is still unnamed in canon) on the
// winning goal, and nothing else — the debt ticker carries the closing number.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import { BenchJerseyCard } from './components/BenchJerseyCard.jsx';
import script from '../../../episodes/episode-16/audio-script.js';

export const EPISODE_16_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);

const lineFrom = (id) => timings.ALL_LINES.find((l) => l.id === id).fromFrame;
const lineSpan = (id) => {
  const line = timings.ALL_LINES.find((l) => l.id === id);
  return line.toFrame - line.fromFrame + timings.TAIL;
};

// #11's second goal (e16_13) is the first frame where "2 gol" is true.
const JERSEY_FROM = lineFrom('e16_13');
const JERSEY_FRAMES = Math.min(105, lineSpan('e16_13'));

const INSERTS = [{
  key: 'bench-jersey',
  from: JERSEY_FROM,
  durationInFrames: JERSEY_FRAMES,
  node: <BenchJerseyCard number={11} goals={2} outAt={JERSEY_FRAMES} />,
}];

export const Episode16Composition = () => (
  <EpisodeComposition episode={16} timings={timings} inserts={INSERTS} />
);
