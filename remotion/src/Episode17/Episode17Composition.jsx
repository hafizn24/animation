// Episode 17 — thin wrapper over the shared engine.
// TODO: add episode-specific inserts and tune shots/SFX after authoring.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import script from '../../../episodes/episode-17/audio-script.js';

export const EPISODE_17_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);

// Episode-specific inserts, e.g. a letter/table/newspaper card:
// { key: 'insert', from: timings.ALL_LINES[1].fromFrame, durationInFrames: 120, node: <Card /> }
const INSERTS = [];

export const Episode17Composition = () => (
  <EpisodeComposition episode={17} timings={timings} inserts={INSERTS} />
);
