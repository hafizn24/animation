// Episode 16 — thin wrapper over the shared engine.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import { RevealCard } from '../shared/RevealCard.jsx';
import script from '../../../episodes/episode-16/audio-script.js';

export const EPISODE_16_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);
const line = (id) => timings.ALL_LINES.find((l) => l.id === id);
const snap = script.canon['Buluh FCAfterMd9'];

const INSERTS = [
  {
    key: 'reveal-hat-trick',
    from: line('e16_21').fromFrame,
    durationInFrames: 78,
    node: (
      <RevealCard
                kicker="HAT-TRICK"
                title="AIMAN #11"
                subtitle="Tiga gol dalam satu malam"
                rows={[
                  { label: 'Klub', value: 'Buluh FC' },
                  { label: 'Malam', value: 'Nexus Arena' },
                ]}
                note="MALAM AIMAN"
                durationInFrames={78}
              />
    ),
  },
  {
    key: 'reveal-md9',
    from: line('e16_29').fromFrame,
    durationInFrames: 80,
    node: (
      <RevealCard
                kicker="KEPUTUSAN PENUH"
                title="BULUH 4 - 1 SRI MUTIARA"
                rows={[
                  { label: 'Kedudukan', value: `#${snap.pos}` },
                  { label: 'Mata', value: `${snap.pts}` },
                  { label: 'Perlawanan', value: `${snap.p}` },
                ]}
                note="TANGGA KEDUA"
                durationInFrames={80}
              />
    ),
  },
];

export const Episode16Composition = () => (
  <EpisodeComposition episode={16} timings={timings} inserts={INSERTS} />
);
