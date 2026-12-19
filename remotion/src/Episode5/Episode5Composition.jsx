// Episode 5 — thin wrapper over the shared engine.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import { RevealCard } from '../shared/RevealCard.jsx';
import { PitchCard } from '../shared/PitchCard.jsx';
import script from '../../../episodes/episode-5/audio-script.js';

export const EPISODE_5_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);
const line = (id) => timings.ALL_LINES.find((l) => l.id === id);
const snap = script.canon['Buluh FCAfterMd2'];

const INSERTS = [
  {
    key: 'reveal-first-goal',
    from: line('e5_13').fromFrame + 66,
    durationInFrames: 52,
    node: (
      <RevealCard
                kicker="GOL PERTAMA LIGA"
                title="AIMAN #11"
                subtitle="Divisyen 4 · Nexus Arena"
                rows={[
                  { label: 'Klub', value: 'Buluh FC' },
                  { label: 'Dari', value: 'Akademi' },
                ]}
                note="PECAH TELUR"
                durationInFrames={52}
              />
    ),
  },
  {
    key: 'reveal-win',
    from: line('e5_21').fromFrame,
    durationInFrames: 80,
    node: (
      <RevealCard
                kicker="KEPUTUSAN PENUH"
                title="BULUH 2 - 1 PUNCAK PERAK"
                rows={[
                  { label: 'Kedudukan', value: `#${snap.pos}` },
                  { label: 'Mata', value: `${snap.pts}` },
                  { label: 'Perlawanan', value: `${snap.p}` },
                ]}
                note="KEMENANGAN PERTAMA"
                durationInFrames={80}
              />
    ),
  },
  {
    key: 'pitch-winner',
    from: line('e5_16').fromFrame,
    durationInFrames: 78,
    node: (
      <PitchCard
                kicker="SERANGAN TERAKHIR"
                title="RIZAL DARI TEPI KOTAK"
                nodes={[
                  { id: 'azam', x: 250, y: 300, label: '7', name: 'AZAM' },
                  { id: 'rizal', x: 520, y: 210, label: '10', name: 'RIZAL' },
                  { id: 'aiman', x: 590, y: 350, label: '11', name: 'AIMAN' },
                  { id: 'gol', x: 678, y: 230, label: 'G', team: 'opp' },
                ]}
                paths={[
                  { from: 'azam', to: 'rizal', kind: 'pass', bend: 40 },
                  { from: 'rizal', to: 'gol', kind: 'shot', bend: -30 },
                  { from: 'aiman', to: 'rizal', kind: 'run', bend: 20 },
                ]}
                note="SATU SENTUHAN, SATU GOL"
                durationInFrames={78}
              />
    ),
  },
];

export const Episode5Composition = () => (
  <EpisodeComposition episode={5} timings={timings} inserts={INSERTS} />
);
