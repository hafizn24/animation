// Episode 20 — thin wrapper over the shared engine.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import { RevealCard } from '../shared/RevealCard.jsx';
import script from '../../../episodes/episode-20/audio-script.js';

export const EPISODE_20_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);
const line = (id) => timings.ALL_LINES.find((l) => l.id === id);

const INSERTS = [
  {
    key: 'reveal-promoted-morning',
    from: line('e20_03').fromFrame,
    durationInFrames: 78,
    node: (
      <RevealCard
                kicker="PAGI SELEPAS PROMOSI"
                title="NAIB JUARA DIVISYEN 4"
                subtitle="Buluh FC · 22 mata"
                rows={[
                  { label: 'Naik ke', value: 'Divisyen 3' },
                  { label: 'Hadiah', value: 'Kek dan kopi' },
                ]}
                note="SATU MUSIM, SATU JANJI"
                durationInFrames={78}
              />
    ),
  },
  {
    key: 'reveal-div2-offer',
    from: line('e20_14').fromFrame,
    durationInFrames: 58,
    node: (
      <RevealCard
                kicker="TAWARAN EJEN"
                title="DIVISYEN 2"
                subtitle="Untuk Rizal #10"
                rows={[
                  { label: 'Gaji', value: 'Berganda' },
                  { label: 'Status', value: 'Belum dijawab' },
                ]}
                note="MAZLAN MASIH MENUNGGU"
                durationInFrames={58}
              />
    ),
  },
];

export const Episode20Composition = () => (
  <EpisodeComposition episode={20} timings={timings} inserts={INSERTS} />
);
