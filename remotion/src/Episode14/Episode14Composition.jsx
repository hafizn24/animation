// Episode 14 — thin wrapper over the shared engine.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import { RevealCard } from '../shared/RevealCard.jsx';
import { PitchCard } from '../shared/PitchCard.jsx';
import script from '../../../episodes/episode-14/audio-script.js';

export const EPISODE_14_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);
const line = (id) => timings.ALL_LINES.find((l) => l.id === id);
const snap = script.canon['Buluh FCAfterMd8'];

const INSERTS = [
  {
    key: 'reveal-dropped',
    from: line('e14_22').fromFrame,
    durationInFrames: 61,
    node: (
      <RevealCard
                kicker="KEPUTUSAN PENUH"
                title="LEMBAH UTARA 2 - 2 BULUH"
                subtitle="Dua kali di depan, dua kali di pegang balik"
                rows={[
                  { label: 'Kedudukan', value: `#${snap.pos}` },
                  { label: 'Mata', value: `${snap.pts}` },
                  { label: 'Perlawanan', value: `${snap.p}` },
                ]}
                note="DUA MATA DIBUANG"
                durationInFrames={61}
              />
    ),
  },
  {
    key: 'pitch-setback',
    from: line('e14_16').fromFrame,
    durationInFrames: 78,
    node: (
      <PitchCard
                kicker="GOL KEDUA BULUH"
                title="IQBAL HANTAR, AIMAN TOLAK"
                nodes={[
                  { id: 'iqbal', x: 360, y: 290, label: '14', name: 'IQBAL' },
                  { id: 'aiman', x: 540, y: 190, label: '11', name: 'AIMAN' },
                  { id: 'gol', x: 678, y: 230, label: 'G', team: 'opp' },
                ]}
                paths={[
                  { from: 'iqbal', to: 'aiman', kind: 'pass', bend: 35 },
                  { from: 'aiman', to: 'gol', kind: 'shot', bend: -20 },
                ]}
                note="TAPI TIDAK DIKEKALKAN"
                durationInFrames={78}
              />
    ),
  },
];

export const Episode14Composition = () => (
  <EpisodeComposition episode={14} timings={timings} inserts={INSERTS} />
);
