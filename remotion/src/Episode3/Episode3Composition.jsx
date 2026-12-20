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
    key: 'reveal-fixture',
    from: line('e3_02').fromFrame + 10,
    durationInFrames: 75,
    node: (
      <RevealCard
        kicker="MATCHDAY 1 · DIVISYEN 4"
        title="KOTA BAJA vs BULUH FC"
        subtitle="Stadium Kota Baja"
        rows={[
          { label: 'Tuan rumah', value: 'Juara Divisyen 4' },
          { label: 'Pelawat', value: 'Baru naik dari Divisyen 5' },
        ]}
        note="MULA DENGAN UJIAN"
        durationInFrames={75}
      />
    ),
  },
  {
    key: 'reveal-result',
    from: line('e3_22').fromFrame,
    durationInFrames: 85,
    node: (
      <RevealCard
        kicker="KEPUTUSAN PENUH"
        title="KOTA BAJA 3 - 1 BULUH"
        subtitle="Rahmat #9: 2 gol · Rizal #10: 1 gol"
        rows={[
          { label: 'Kedudukan', value: `#${snap.pos}` },
          { label: 'Mata', value: `${snap.pts}` },
          { label: 'Perlawanan', value: `${snap.p}` },
        ]}
        note="KENA BELAJAR CEPAT"
        durationInFrames={85}
      />
    ),
  },
];

export const Episode3Composition = () => (
  <EpisodeComposition episode={3} timings={timings} inserts={INSERTS} />
);
