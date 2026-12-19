// Episode 15 — thin wrapper over the shared engine.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import { RevealCard } from '../shared/RevealCard.jsx';
import script from '../../../episodes/episode-15/audio-script.js';

export const EPISODE_15_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);
const line = (id) => timings.ALL_LINES.find((l) => l.id === id);

const INSERTS = [
  {
    key: 'reveal-scoring-chart',
    from: line('e15_08').fromFrame,
    durationInFrames: 75,
    node: (
      <RevealCard
                kicker="CARTA PENJARING"
                title="PEMBURU GOL"
                subtitle="Divisyen 4"
                rows={[
                  { label: 'Pendahulu', value: 'Rahmat #9 · Kota Baja' },
                  { label: 'Memburu', value: 'Aiman #11 · Buluh FC' },
                ]}
                note="TIGA PERLAWANAN LAGI"
                durationInFrames={75}
              />
    ),
  },
  {
    key: 'reveal-aiman-mission',
    from: line('e15_20').fromFrame,
    durationInFrames: 58,
    node: (
      <RevealCard
                kicker="MISI AIMAN"
                title="KEJAR PENJARING TERBANYAK"
                subtitle="Satu musim, satu misi"
                rows={[
                  { label: 'Sasaran', value: 'Rahmat #9' },
                  { label: 'Cara', value: 'Gol setiap minggu' },
                ]}
                note="BUKTIKAN ATAS PADANG"
                durationInFrames={58}
              />
    ),
  },
];

export const Episode15Composition = () => (
  <EpisodeComposition episode={15} timings={timings} inserts={INSERTS} />
);
