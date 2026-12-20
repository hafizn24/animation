// Episode 5 — thin wrapper over the shared engine.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import { RevealCard } from '../shared/RevealCard.jsx';
import script from '../../../episodes/episode-5/audio-script.js';

export const EPISODE_5_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);
const line = (id) => timings.ALL_LINES.find((l) => l.id === id);
const snap = script.canon['Buluh FCAfterMd2'];

const INSERTS = [
  {
    key: 'reveal-first-goal',
    // Start the card after the goal banner clears (banner runs from net-3 for 46f).
    from: line('e5_13').fromFrame + 84,
    durationInFrames: 52,
    node: (
      <RevealCard
                kicker="GOL PERTAMA LIGA"
                title="AIMAN #11"
                subtitle="Divisyen 4 · Nexus Arena"
                rows={[
                  { label: 'Klub', value: 'Buluh FC' },
                  { label: 'Dari', value: 'Akademi' },
                ]}
                note="MULA MENJARING"
                durationInFrames={52}
              />
    ),
  },
  {
    key: 'reveal-win',
    from: line('e5_21').fromFrame,
    durationInFrames: 80,
    node: (
      <RevealCard
                kicker="KEPUTUSAN PENUH"
                title="BULUH 2 - 1 PUNCAK PERAK"
                rows={[
                  { label: 'Kedudukan', value: `#${snap.pos}` },
                  { label: 'Mata', value: `${snap.pts}` },
                  { label: 'Perlawanan', value: `${snap.p}` },
                ]}
                note="KEMENANGAN PERTAMA"
                durationInFrames={80}
              />
    ),
  },
];

export const Episode5Composition = () => (
  <EpisodeComposition episode={5} timings={timings} inserts={INSERTS} />
);
