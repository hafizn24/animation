// Episode 13 — thin wrapper over the shared engine.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import { RevealCard } from '../shared/RevealCard.jsx';
import script from '../../../episodes/episode-13/audio-script.js';

export const EPISODE_13_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);
const line = (id) => timings.ALL_LINES.find((l) => l.id === id);
const snap = script.canon['Buluh FCAfterMd7'];

const INSERTS = [
  {
    key: 'reveal-iqbal-winner',
    from: line('e13_21').fromFrame,
    durationInFrames: 78,
    node: (
      <RevealCard
                kicker="WIRA DARI BANGKU"
                title="IQBAL #14"
                subtitle="Aiman hantar, Iqbal selesaikan"
                rows={[
                  { label: 'Keputusan', value: 'Buluh 2 - 1 Bintang Timur' },
                  { label: 'Status', value: 'Pemain tengah muda' },
                ]}
                note="ADIK KECIL BANGKIT"
                durationInFrames={78}
              />
    ),
  },
  {
    key: 'reveal-md7',
    from: line('e13_25').fromFrame,
    durationInFrames: 80,
    node: (
      <RevealCard
                kicker="KEPUTUSAN PENUH"
                title="BULUH 2 - 1 BINTANG TIMUR"
                rows={[
                  { label: 'Kedudukan', value: `#${snap.pos}` },
                  { label: 'Mata', value: `${snap.pts}` },
                  { label: 'Perlawanan', value: `${snap.p}` },
                ]}
                note="TANGGA KEEMPAT KEKAL"
                durationInFrames={80}
              />
    ),
  },
];

export const Episode13Composition = () => (
  <EpisodeComposition episode={13} timings={timings} inserts={INSERTS} />
);
