// Episode 8 — thin wrapper over the shared engine.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import { RevealCard } from '../shared/RevealCard.jsx';
import { PitchCard } from '../shared/PitchCard.jsx';
import script from '../../../episodes/episode-8/audio-script.js';

export const EPISODE_8_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);
const line = (id) => timings.ALL_LINES.find((l) => l.id === id);
const snap = script.canon['Buluh FCAfterMd4'];

const INSERTS = [
  {
    key: 'reveal-clean-sheet',
    from: line('e8_17').fromFrame,
    durationInFrames: 78,
    node: (
      <RevealCard
                kicker="JARING BERSIH"
                title="ZUL #1"
                subtitle="Kunci kemenangan di tempat orang"
                rows={[
                  { label: 'Jaringan bolos', value: '0' },
                  { label: 'Keputusan', value: 'Gemilang 0 - 2 Buluh' },
                ]}
                note="BENTENG RAPAT"
                durationInFrames={78}
              />
    ),
  },
  {
    key: 'pitch-away-win',
    from: line('e8_12').fromFrame,
    durationInFrames: 78,
    node: (
      <PitchCard
                kicker="GOL KEDUA BULUH"
                title="IQBAL HANTAR, AIMAN SELESAI"
                nodes={[
                  { id: 'iqbal', x: 360, y: 290, label: '14', name: 'IQBAL' },
                  { id: 'aiman', x: 540, y: 190, label: '11', name: 'AIMAN' },
                  { id: 'gol', x: 678, y: 230, label: 'G', team: 'opp' },
                ]}
                paths={[
                  { from: 'iqbal', to: 'aiman', kind: 'pass', bend: 35 },
                  { from: 'aiman', to: 'gol', kind: 'shot', bend: -20 },
                ]}
                note="SERANGAN SATU SENTUHAN"
                durationInFrames={78}
              />
    ),
  },
  {
    key: 'reveal-away-win',
    from: line('e8_22').fromFrame,
    durationInFrames: 80,
    node: (
      <RevealCard
                kicker="KEPUTUSAN PENUH"
                title="GEMILANG 0 - 2 BULUH"
                rows={[
                  { label: 'Kedudukan', value: `#${snap.pos}` },
                  { label: 'Mata', value: `${snap.pts}` },
                  { label: 'Perlawanan', value: `${snap.p}` },
                ]}
                note="KEMENANGAN LUAR RUMAH PERTAMA"
                durationInFrames={80}
              />
    ),
  },
];

export const Episode8Composition = () => (
  <EpisodeComposition episode={8} timings={timings} inserts={INSERTS} />
);
