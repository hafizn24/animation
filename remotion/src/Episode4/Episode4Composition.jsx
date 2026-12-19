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
                kicker="GAJI PERTAMA"
                title={`RM${script.canon.aimanWageRm} / MINGGU`}
                subtitle="Aiman #11"
                rows={[
                  { label: 'Klub', value: 'Buluh FC' },
                  { label: 'Asal', value: 'Akademi' },
                ]}
                note="CUKUP UNTUK MAIN"
                durationInFrames={78}
              />
    ),
  },
  {
    key: 'reveal-watcher',
    from: line('e4_16').fromFrame,
    durationInFrames: 78,
    node: (
      <RevealCard
                kicker="MEJA BELAKANG"
                title="ADA ORANG TENGAH AWASI"
                subtitle="Rizal #10"
                rows={[
                  { label: 'Lelaki', value: 'Berbaju kot' },
                  { label: 'Aksi', value: 'Tak makan, cuma memerhati' },
                ]}
                note="BUKAN KEBETULAN"
                durationInFrames={78}
              />
    ),
  },
];

export const Episode4Composition = () => (
  <EpisodeComposition episode={4} timings={timings} inserts={INSERTS} />
);
