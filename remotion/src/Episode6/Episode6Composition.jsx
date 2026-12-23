// Episode 6 — thin wrapper over the shared engine.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import { RevealCard } from '../shared/RevealCard.jsx';
import script from '../../../episodes/episode-6/audio-script.js';

export const EPISODE_6_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);
const line = (id) => timings.ALL_LINES.find((l) => l.id === id);

const INSERTS = [
  {
    key: 'reveal-rival',
    from: line('e6_02').fromFrame,
    durationInFrames: 78,
    node: (
      <RevealCard
                kicker="SAINGAN LAMA"
                title="MENARA GADING FC"
                subtitle="Dulu saingan Divisyen 5"
                rows={[
                  { label: 'Sekarang', value: 'Skuad lebih matang' },
                  { label: 'Status', value: 'Standard Divisyen 4' },
                ]}
                note="BUKAN PASUKAN SAMA"
                durationInFrames={78}
              />
    ),
  },
];

export const Episode6Composition = () => (
  <EpisodeComposition episode={6} timings={timings} inserts={INSERTS} />
);
