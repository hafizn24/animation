// Episode 15 — thin wrapper: shared engine + the rumour clipping and the
// closing debt bill on the office desk.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import script from '../../../episodes/episode-15/audio-script.js';
import { RumourClippingCard } from './components/RumourClippingCard.jsx';
import { DebtBillCard } from './components/DebtBillCard.jsx';

export const EPISODE_15_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);

const lineFrom = (id) => timings.ALL_LINES.find((l) => l.id === id).fromFrame;
// Start the paper insert after the hook: both sit at the top of the frame.
const CLIP_FROM = Math.max(lineFrom('e15_01'), timings.HOOK_FRAMES);
const CLIP_FRAMES = lineFrom('e15_03') - CLIP_FROM;

// The bill owns the whole closing office scene (both narration lines).
const BILL_FROM = lineFrom('e15_14');
const BILL_FRAMES = Math.max(1, timings.SCENES[timings.SCENES.length - 1].toFrame - BILL_FROM);

const INSERTS = [
  {
    key: 'rumour-clipping',
    from: CLIP_FROM,
    durationInFrames: CLIP_FRAMES,
    node: <RumourClippingCard clauseAt={Math.round(CLIP_FRAMES * 0.45)} outAt={CLIP_FRAMES} />,
  },
  {
    key: 'debt-bill',
    from: BILL_FROM,
    durationInFrames: BILL_FRAMES,
    node: <DebtBillCard amountRm={timings.DEBT_RM} outAt={BILL_FRAMES} />,
  },
];

export const Episode15Composition = () => (
  <EpisodeComposition episode={15} timings={timings} inserts={INSERTS} />
);
