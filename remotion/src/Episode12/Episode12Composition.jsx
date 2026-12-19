// Episode 12 — thin wrapper over the shared engine.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import { RevealCard } from '../shared/RevealCard.jsx';
import script from '../../../episodes/episode-12/audio-script.js';

export const EPISODE_12_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);
const line = (id) => timings.ALL_LINES.find((l) => l.id === id);
const snap = script.canon['Buluh FCAfterMd6'];

const INSERTS = [
  {
    key: 'reveal-zul-wall',
    from: line('e12_17').fromFrame,
    durationInFrames: 78,
    node: (
      <RevealCard
                kicker="JARING BERSIH"
                title="ZUL #1"
                subtitle="Tanjung Permai 0"
                rows={[
                  { label: 'Keputusan', value: 'Buluh 1 - 0' },
                  { label: 'Tiga kemenangan', value: 'Berturut-turut' },
                ]}
                note="SATU GOL CUKUP"
                durationInFrames={78}
              />
    ),
  },
  {
    key: 'reveal-md6',
    from: line('e12_24').fromFrame,
    durationInFrames: 80,
    node: (
      <RevealCard
                kicker="KEPUTUSAN PENUH"
                title="BULUH 1 - 0 TANJUNG PERMAI"
                rows={[
                  { label: 'Kedudukan', value: `#${snap.pos}` },
                  { label: 'Mata', value: `${snap.pts}` },
                  { label: 'Perlawanan', value: `${snap.p}` },
                ]}
                note="TANGGA KEEMPAT"
                durationInFrames={80}
              />
    ),
  },
];

export const Episode12Composition = () => (
  <EpisodeComposition episode={12} timings={timings} inserts={INSERTS} />
);
