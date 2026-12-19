// Episode 18 — thin wrapper over the shared engine.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import { RevealCard } from '../shared/RevealCard.jsx';
import script from '../../../episodes/episode-18/audio-script.js';

export const EPISODE_18_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);
const line = (id) => timings.ALL_LINES.find((l) => l.id === id);

const INSERTS = [
  {
    key: 'reveal-final-day',
    from: line('e18_04').fromFrame,
    durationInFrames: 78,
    node: (
      <RevealCard
                kicker="SEBELUM HARI TERAKHIR"
                title="SAMA MATA"
                subtitle="Buluh FC & Menara Gading FC"
                rows={[
                  { label: 'Buluh', value: '19 mata · #2' },
                  { label: 'Menara Gading', value: '19 mata' },
                  { label: 'Laga terakhir', value: 'Padang Emas · di rumah' },
                ]}
                note="MENANG, DAN KITA NAIK"
                durationInFrames={78}
              />
    ),
  },
  {
    key: 'reveal-win-and-up',
    from: line('e18_23').fromFrame,
    durationInFrames: 59,
    node: (
      <RevealCard
                kicker="JANJI PEMILIK"
                title="MENANG, DAN KITA NAIK"
                subtitle="Nexus Arena · hari terakhir"
                rows={[
                  { label: 'Perlawanan', value: 'Buluh FC vs Padang Emas' },
                  { label: 'Masa', value: '90 minit' },
                ]}
                note="SATU PERLAWANAN SAJA"
                durationInFrames={59}
              />
    ),
  },
];

export const Episode18Composition = () => (
  <EpisodeComposition episode={18} timings={timings} inserts={INSERTS} />
);
