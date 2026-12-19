// Episode 17 — thin wrapper over the shared engine.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import { RevealCard } from '../shared/RevealCard.jsx';
import script from '../../../episodes/episode-17/audio-script.js';

export const EPISODE_17_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);
const line = (id) => timings.ALL_LINES.find((l) => l.id === id);
const snap = script.canon['Buluh FCAfterMd10'];

const INSERTS = [
  {
    key: 'reveal-setback',
    from: line('e17_29').fromFrame,
    durationInFrames: 73,
    node: (
      <RevealCard
                kicker="KEPUTUSAN PENUH"
                title="SUNGAI MAS 1 - 0 BULUH"
                subtitle="Kekalahan di tempat lawan"
                rows={[
                  { label: 'Kedudukan', value: `#${snap.pos}` },
                  { label: 'Mata', value: `${snap.pts}` },
                  { label: 'Perlawanan', value: `${snap.p}` },
                ]}
                note="SEMUA KE HARI TERAKHIR"
                durationInFrames={73}
              />
    ),
  },
  {
    key: 'reveal-chase',
    from: line('e17_21').fromFrame,
    durationInFrames: 73,
    node: (
      <RevealCard
                kicker="TEKANAN AKHIR"
                title="SATU GOL TAK DATANG"
                subtitle="Buluh 0 · Sungai Mas 1"
                rows={[
                  { label: 'Rembatan', value: 'Kena badan' },
                  { label: 'Tiang gol', value: 'Menolak rezeki' },
                ]}
                note="HARI TERAKHIR MENANTI"
                durationInFrames={73}
              />
    ),
  },
];

export const Episode17Composition = () => (
  <EpisodeComposition episode={17} timings={timings} inserts={INSERTS} />
);
