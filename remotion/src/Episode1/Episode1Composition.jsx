// Episode 1 — thin wrapper over the shared engine.
// Two full-frame reveal beats: the naming-rights reveal (Nexus Arena) and the
// season target Daniel sets (promotion to Division 3).
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import { RevealCard } from '../shared/RevealCard.jsx';
import script from '../../../episodes/episode-1/audio-script.js';

export const EPISODE_1_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);
const line = (id) => timings.ALL_LINES.find((l) => l.id === id);

const CARD_NAMING_FROM = line('e1_07').fromFrame;
const CARD_NAMING_FRAMES = 78;
const CARD_TARGET_FROM = line('e1_11').fromFrame;
const CARD_TARGET_FRAMES = 84;

const INSERTS = [
  {
    key: 'reveal-stadium-name',
    from: CARD_NAMING_FROM,
    durationInFrames: CARD_NAMING_FRAMES,
    node: (
      <RevealCard
        kicker="HAK NAMA STADIUM"
        title="NEXUS ARENA"
        subtitle="Nama baharu stadium Buluh FC"
        rows={[{ label: 'Penaja', value: 'Nexus Sports' }]}
        note="MULAI MUSIM INI"
        durationInFrames={CARD_NAMING_FRAMES}
      />
    ),
  },
  {
    key: 'reveal-season-target',
    from: CARD_TARGET_FROM,
    durationInFrames: CARD_TARGET_FRAMES,
    node: (
      <RevealCard
        kicker="SASARAN MUSIM"
        title="NAIK KE DIVISYEN 3"
        rows={[
          { label: 'Liga', value: 'Divisyen 4' },
          { label: 'Perlawanan', value: '11 perlawanan' },
          { label: 'Naik', value: '2 pasukan teratas' },
        ]}
        durationInFrames={CARD_TARGET_FRAMES}
      />
    ),
  },
];

export const Episode1Composition = () => (
  <EpisodeComposition episode={1} timings={timings} inserts={INSERTS} />
);
