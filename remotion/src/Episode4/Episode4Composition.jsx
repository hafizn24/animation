// Episode 4 — thin wrapper over the shared engine.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import { RevealCard } from '../shared/RevealCard.jsx';
import script from '../../../episodes/episode-4/audio-script.js';

export const EPISODE_4_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);
const line = (id) => timings.ALL_LINES.find((l) => l.id === id);

const INSERTS = [
  {
    key: 'reveal-wage',
    from: line('e4_07').fromFrame,
    durationInFrames: 78,
    node: (
      <RevealCard
                kicker="GURAUAN SATU MEJA"
                title="AZAM #7"
                subtitle="Gaji aku dulu kopi pun tak dapat"
                rows={[
                  { label: 'Aiman #11', value: `RM${script.canon.aimanWageRm} / minggu` },
                  { label: 'Satu meja', value: 'Ketawa' },
                ]}
                note="GURAUAN MEJA"
                durationInFrames={78}
              />
    ),
  },
  {
    key: 'reveal-watcher',
    from: line('e4_23').fromFrame,
    durationInFrames: 72,
    node: (
      <RevealCard
                kicker="MEJA BELAKANG"
                title="ADA ORANG MENGAWASI"
                subtitle="Rizal #10"
                rows={[
                  { label: 'Lelaki', value: 'Berbaju kot' },
                  { label: 'Aksi', value: 'Tak makan, cuma memerhati' },
                ]}
                note="BUKAN KEBETULAN"
                durationInFrames={72}
              />
    ),
  },
];

export const Episode4Composition = () => (
  <EpisodeComposition episode={4} timings={timings} inserts={INSERTS} />
);
