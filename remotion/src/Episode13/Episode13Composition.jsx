// Episode 13 — thin wrapper: shared engine + the lawyer-letter paper insert.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { LetterCard } from './components/LetterCard.jsx';
import * as timings from './timings.js';

export const EPISODE_13_FRAMES = timings.EPISODE_FRAMES;

const letterLine = (id) => timings.ALL_LINES.find((l) => l.id === id);
const LETTER_FROM = letterLine('e13_02').fromFrame;
const LETTER_FRAMES = letterLine('e13_04').fromFrame - LETTER_FROM;

const INSERTS = [{
  key: 'letter',
  from: LETTER_FROM,
  durationInFrames: LETTER_FRAMES,
  node: <LetterCard clauseAt={letterLine('e13_03').fromFrame - LETTER_FROM} outAt={LETTER_FRAMES} />,
}];

export const Episode13Composition = () => (
  <EpisodeComposition episode={13} timings={timings} inserts={INSERTS} />
);
