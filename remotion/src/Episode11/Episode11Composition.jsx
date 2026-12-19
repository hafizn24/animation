// Episode 11 — thin wrapper over the shared engine.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import { RevealCard } from '../shared/RevealCard.jsx';
import script from '../../../episodes/episode-11/audio-script.js';

export const EPISODE_11_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);
const line = (id) => timings.ALL_LINES.find((l) => l.id === id);

const INSERTS = [
  {
    key: 'reveal-halfway',
    from: line('e11_04').fromFrame,
    durationInFrames: 78,
    node: (
      <RevealCard
                kicker="SEPARUH MUSIM"
                title="TANGGA KETIGA"
                subtitle="Lima perlawanan"
                rows={[
                  { label: 'Mata', value: '9' },
                  { label: 'Menang', value: '3' },
                  { label: 'Kalah', value: '2' },
                ]}
                note="LAPORAN RINGKAS"
                durationInFrames={78}
              />
    ),
  },
  {
    key: 'reveal-warning',
    from: line('e11_09').fromFrame,
    durationInFrames: 80,
    node: (
      <RevealCard
                kicker="AMARAN NEXUS SPORTS"
                title="GO UP ATAU TERMA BERUBAH"
                subtitle="Daniel Tan"
                rows={[
                  { label: 'Naik', value: 'Terma kekal' },
                  { label: 'Gagal', value: 'Terma berubah' },
                ]}
                note="ENAM PERLAWANAN LAGI"
                durationInFrames={80}
              />
    ),
  },
];

export const Episode11Composition = () => (
  <EpisodeComposition episode={11} timings={timings} inserts={INSERTS} />
);
