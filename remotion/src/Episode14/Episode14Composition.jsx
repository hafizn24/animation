// Episode 14 — thin wrapper: shared engine + the halfway-table paper insert.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { HalfwayTableCard } from './components/HalfwayTableCard.jsx';
import * as timings from './timings.js';

export const EPISODE_14_FRAMES = timings.EPISODE_FRAMES;

const lineFrom = (id) => timings.ALL_LINES.find((l) => l.id === id).fromFrame;
// Start the paper insert after the hook: both sit at the top of the frame.
const TABLE_FROM = Math.max(lineFrom('e14_01'), timings.HOOK_FRAMES);
const TABLE_FRAMES = lineFrom('e14_03') - TABLE_FROM;

const INSERTS = [{
  key: 'halfway-table',
  from: TABLE_FROM,
  durationInFrames: TABLE_FRAMES,
  node: <HalfwayTableCard rows={timings.HALFWAY_MD6} clauseAt={lineFrom('e14_02') - TABLE_FROM} outAt={TABLE_FRAMES} />,
}];

export const Episode14Composition = () => (
  <EpisodeComposition episode={14} timings={timings} inserts={INSERTS} />
);
