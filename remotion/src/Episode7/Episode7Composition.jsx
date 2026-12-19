// Episode 7 — thin wrapper over the shared engine.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import { RevealCard } from '../shared/RevealCard.jsx';
import script from '../../../episodes/episode-7/audio-script.js';

export const EPISODE_7_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);
const line = (id) => timings.ALL_LINES.find((l) => l.id === id);

const INSERTS = [
  {
    key: 'reveal-presser',
    from: line('e7_08').fromFrame,
    durationInFrames: 78,
    node: (
      <RevealCard
                kicker="KONFERENSI MEDIA"
                title="SOALAN SUKAR"
                subtitle="Selepas Menara Gading 0 - 1 Buluh"
                rows={[
                  { label: 'Pemilik', value: 'Jawab terus' },
                  { label: 'Jurulatih', value: 'Disokong' },
                ]}
                note="TANPA SKRIP"
                durationInFrames={78}
              />
    ),
  },
  {
    key: 'reveal-owner-answer',
    from: line('e7_24').fromFrame,
    durationInFrames: 80,
    node: (
      <RevealCard
                kicker="JAWAPAN PEMILIK"
                title="KEPUTUSAN DI PADANG"
                subtitle="Nexus Sports tunggu hasil"
                rows={[
                  { label: 'Sasaran', value: 'Naik ke Divisyen 3' },
                  { label: 'Restu', value: 'Jurulatih dikekalkan' },
                ]}
                note="TEKANAN SEBENAR"
                durationInFrames={80}
              />
    ),
  },
];

export const Episode7Composition = () => (
  <EpisodeComposition episode={7} timings={timings} inserts={INSERTS} />
);
