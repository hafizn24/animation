// Episode 3 — thin wrapper over the shared engine.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import { RevealCard } from '../shared/RevealCard.jsx';
import script from '../../../episodes/episode-3/audio-script.js';

export const EPISODE_3_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);
const line = (id) => timings.ALL_LINES.find((l) => l.id === id);
const snap = script.canon['Buluh FCAfterMd1'];

const INSERTS = [
  {
    key: 'reveal-result',
    from: line('e3_23').fromFrame,
    durationInFrames: 82,
    node: (
      <RevealCard
                kicker="KEPUTUSAN PENUH"
                title="KOTA BAJA 3 - 1 BULUH"
                rows={[
                  { label: 'Kedudukan', value: `#${snap.pos}` },
                  { label: 'Mata', value: `${snap.pts}` },
                  { label: 'Perlawanan', value: `${snap.p}` },
                ]}
                note="MULA DENGAN KEKALAHAN"
                durationInFrames={82}
              />
    ),
  },
  {
    key: 'reveal-lesson',
    from: line('e3_22').fromFrame,
    durationInFrames: 72,
    node: (
      <RevealCard
                kicker="DIVISYEN 4"
                title="KELAS BERBEZA"
                subtitle="Kota Baja 3 - 1 Buluh FC"
                rows={[
                  { label: 'Rahmat #9', value: '2 gol' },
                  { label: 'Rizal #10', value: '1 gol' },
                ]}
                note="KENA BELAJAR CEPAT"
                durationInFrames={72}
              />
    ),
  },
];

export const Episode3Composition = () => (
  <EpisodeComposition episode={3} timings={timings} inserts={INSERTS} />
);
