// Episode 15 — thin wrapper: shared engine + the rumour-clipping paper insert.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import script from '../../../episodes/episode-15/audio-script.js';
import { RumourClippingCard } from './components/RumourClippingCard.jsx';

export const EPISODE_15_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);

const lineFrom = (id) => timings.ALL_LINES.find((l) => l.id === id).fromFrame;
// Start the paper insert after the hook: both sit at the top of the frame.
const CLIP_FROM = Math.max(lineFrom('e15_01'), timings.HOOK_FRAMES);
const CLIP_FRAMES = lineFrom('e15_03') - CLIP_FROM;

const INSERTS = [{
  key: 'rumour-clipping',
  from: CLIP_FROM,
  durationInFrames: CLIP_FRAMES,
  node: <RumourClippingCard clauseAt={lineFrom('e15_02') - CLIP_FROM} outAt={CLIP_FRAMES} />,
}];

export const Episode15Composition = () => (
  <EpisodeComposition episode={15} timings={timings} inserts={INSERTS} />
);
