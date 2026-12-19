// Episode 2 — thin wrapper over the shared engine.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import { RevealCard } from '../shared/RevealCard.jsx';
import script from '../../../episodes/episode-2/audio-script.js';

export const EPISODE_2_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);
const line = (id) => timings.ALL_LINES.find((l) => l.id === id);

const INSERTS = [
  {
    key: 'reveal-aiman',
    from: line('e2_10').fromFrame,
    durationInFrames: 78,
    node: (
      <RevealCard
                kicker="AKADEMI KE SKUAD UTAMA"
                title="AIMAN #11"
                rows={[
                  { label: 'Klub', value: 'Buluh FC' },
                  { label: 'Gaji', value: `RM${script.canon.aimanWageRm} / minggu` },
                ]}
                note="DARI AKADEMI"
                durationInFrames={78}
              />
    ),
  },
  {
    key: 'reveal-iqbal',
    from: line('e2_13').fromFrame,
    durationInFrames: 72,
    node: (
      <RevealCard
                kicker="AKADEMI KE SKUAD UTAMA"
                title="IQBAL #14"
                rows={[
                  { label: 'Posisi', value: 'Tengah' },
                  { label: 'Asal', value: 'Akademi Buluh FC' },
                ]}
                note="KAWAN BAIK AIMAN"
                durationInFrames={72}
              />
    ),
  },
];

export const Episode2Composition = () => (
  <EpisodeComposition episode={2} timings={timings} inserts={INSERTS} />
);
