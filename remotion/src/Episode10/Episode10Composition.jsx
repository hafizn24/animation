// Episode 10 — thin wrapper over the shared engine.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import { RevealCard } from '../shared/RevealCard.jsx';
import { PitchCard } from '../shared/PitchCard.jsx';
import script from '../../../episodes/episode-10/audio-script.js';

export const EPISODE_10_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);
const line = (id) => timings.ALL_LINES.find((l) => l.id === id);
const snap = script.canon['Buluh FCAfterMd5'];

const INSERTS = [
  {
    key: 'reveal-bus-plan',
    from: line('e10_06').fromFrame,
    durationInFrames: 78,
    node: (
      <RevealCard
                kicker="PLAN DALAM BAS"
                title="AKADEMI DI DEPAN"
                rows={[
                  { label: 'Aiman #11', value: 'Lari ke ruang' },
                  { label: 'Iqbal #14', value: 'Cari kaki dia' },
                ]}
                note="DUA SENJATA BULUH"
                durationInFrames={78}
              />
    ),
  },
  {
    key: 'reveal-nusa-win',
    from: line('e10_25').fromFrame,
    durationInFrames: 80,
    node: (
      <RevealCard
                kicker="KEPUTUSAN PENUH"
                title="NUSA JAYA 1 - 3 BULUH"
                rows={[
                  { label: 'Kedudukan', value: `#${snap.pos}` },
                  { label: 'Mata', value: `${snap.pts}` },
                  { label: 'Perlawanan', value: `${snap.p}` },
                ]}
                note="TANGGA KETIGA"
                durationInFrames={80}
              />
    ),
  },
  {
    key: 'pitch-academy-link',
    from: line('e10_21').fromFrame,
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
                note="LINK UP AKADEMI"
                durationInFrames={78}
              />
    ),
  },
];

export const Episode10Composition = () => (
  <EpisodeComposition episode={10} timings={timings} inserts={INSERTS} />
);
