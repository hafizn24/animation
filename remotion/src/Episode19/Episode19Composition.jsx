// Episode 19 — thin wrapper over the shared engine.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import { RevealCard } from '../shared/RevealCard.jsx';
import script from '../../../episodes/episode-19/audio-script.js';

export const EPISODE_19_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);
const line = (id) => timings.ALL_LINES.find((l) => l.id === id);
const snap = script.canon['Buluh FCAfterMd11'];

const INSERTS = [
  {
    key: 'reveal-winner',
    from: line('e19_28').fromFrame,
    durationInFrames: 74,
    node: (
      <RevealCard
                kicker="GOL PENENTU"
                title="AIMAN #11"
                subtitle="Lewat malam"
                rows={[
                  { label: 'Keputusan', value: 'Buluh 3 - 2 Padang Emas' },
                  { label: 'Misi', value: 'Naik ke Divisyen 3' },
                ]}
                note="HARI TERAKHIR MILIK BULUH"
                durationInFrames={74}
              />
    ),
  },
  {
    key: 'reveal-promoted',
    from: line('e19_32').fromFrame,
    durationInFrames: 80,
    node: (
      <RevealCard
                kicker="KEPUTUSAN PENUH"
                title="BULUH 3 - 2 PADANG EMAS"
                subtitle="Naik ke Divisyen 3 sebagai naib juara"
                rows={[
                  { label: 'Kedudukan', value: `#${snap.pos}` },
                  { label: 'Mata', value: `${snap.pts}` },
                  { label: 'Perlawanan', value: `${snap.p}` },
                ]}
                note="SATU MUSIM, SATU JANJI"
                durationInFrames={80}
              />
    ),
  },
];

export const Episode19Composition = () => (
  <EpisodeComposition episode={19} timings={timings} inserts={INSERTS} />
);
