// Episode 9 — thin wrapper over the shared engine.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import { RevealCard } from '../shared/RevealCard.jsx';
import script from '../../../episodes/episode-9/audio-script.js';

export const EPISODE_9_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);
const line = (id) => timings.ALL_LINES.find((l) => l.id === id);

const INSERTS = [
  {
    key: 'reveal-agent',
    from: line('e9_07').fromFrame,
    durationInFrames: 78,
    node: (
      <RevealCard
                kicker="EJEN PEMAIN"
                title="MAZLAN"
                subtitle="Ejen pemain"
                rows={[
                  { label: 'Tawaran', value: 'Divisyen 2' },
                  { label: 'Sasaran', value: 'Rizal #10' },
                ]}
                note="Gaji lebih besar"
                durationInFrames={78}
              />
    ),
  },
  {
    key: 'reveal-belum',
    from: line('e9_12').fromFrame,
    durationInFrames: 78,
    node: (
      <RevealCard
                kicker="JAWAPAN RIZAL"
                title="BELUM"
                subtitle="Tawaran belum ditolak, belum diterima"
                rows={[
                  { label: 'Klub', value: 'Buluh FC' },
                  { label: 'Status', value: 'Masih berfikir' },
                ]}
                note="TAWARAN MASIH HIDUP"
                durationInFrames={78}
              />
    ),
  },
];

export const Episode9Composition = () => (
  <EpisodeComposition episode={9} timings={timings} inserts={INSERTS} />
);
