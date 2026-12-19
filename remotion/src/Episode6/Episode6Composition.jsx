// Episode 6 — thin wrapper over the shared engine.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import { RevealCard } from '../shared/RevealCard.jsx';
import { PitchCard } from '../shared/PitchCard.jsx';
import script from '../../../episodes/episode-6/audio-script.js';

export const EPISODE_6_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);
const line = (id) => timings.ALL_LINES.find((l) => l.id === id);
const snap = script.canon['Buluh FCAfterMd3'];

const INSERTS = [
  {
    key: 'reveal-rival',
    from: line('e6_02').fromFrame,
    durationInFrames: 78,
    node: (
      <RevealCard
                kicker="SAINGAN LAMA"
                title="MENARA GADING FC"
                subtitle="Dulu saingan Divisyen 5"
                rows={[
                  { label: 'Sekarang', value: 'Skuad lebih matang' },
                  { label: 'Status', value: 'Standard Divisyen 4' },
                ]}
                note="BUKAN PASUKAN SAMA"
                durationInFrames={78}
              />
    ),
  },
  {
    key: 'pitch-menara',
    from: line('e6_06').fromFrame,
    durationInFrames: 78,
    node: (
      <PitchCard
                kicker="CARA MENARA GADING MEMBUKA SKOR"
                title="SATU-DUA BELAH PERTAHANAN"
                nodes={[
                  { id: 'm8', x: 300, y: 180, label: '8', name: 'MENARA', team: 'opp' },
                  { id: 'm10', x: 560, y: 250, label: '10', name: 'MENARA', team: 'opp' },
                  { id: 'az', x: 360, y: 320, label: '7', name: 'AZAM' },
                  { id: 'gol', x: 678, y: 230, label: 'G', team: 'opp' },
                ]}
                paths={[
                  { from: 'm8', to: 'm10', kind: 'pass', bend: 30 },
                  { from: 'm10', to: 'gol', kind: 'shot', bend: -25 },
                  { from: 'az', to: 'm10', kind: 'run', bend: 15 },
                ]}
                note="BENTENG BULUH TERBUKA"
                durationInFrames={78}
              />
    ),
  },
  {
    key: 'reveal-loss',
    from: line('e6_23').fromFrame,
    durationInFrames: 78,
    node: (
      <RevealCard
                kicker="KEPUTUSAN PENUH"
                title="BULUH 0 - 1 MENARA GADING"
                titleSize={40}
                rows={[
                  { label: 'Kedudukan', value: `#${snap.pos}` },
                  { label: 'Mata', value: `${snap.pts}` },
                  { label: 'Main', value: `${snap.p}` },
                ]}
                note="DUA KEKALAHAN TIGA LAGA"
                durationInFrames={78}
              />
    ),
  },
];

export const Episode6Composition = () => (
  <EpisodeComposition episode={6} timings={timings} inserts={INSERTS} />
);
