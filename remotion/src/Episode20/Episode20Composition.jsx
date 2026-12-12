// Episode 20 — thin wrapper over the shared engine.
// TODO: add episode-specific inserts and tune shots/SFX after authoring.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import script from '../../../episodes/episode-20/audio-script.js';

export const EPISODE_20_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);

// Episode-specific inserts, e.g. a letter/table/newspaper card:
// { key: 'insert', from: timings.ALL_LINES[1].fromFrame, durationInFrames: 120, node: <Card /> }
const INSERTS = [];

export const Episode20Composition = () => (
  <EpisodeComposition episode={20} timings={timings} inserts={INSERTS} />
);
