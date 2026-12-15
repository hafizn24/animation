// Episode 20 — the finale. Two paper inserts carry the two invisible things:
// the unsigned naming-rights offer, and the three receipts that clear the bill.
// The debt ticker counts down per scene (40,000 -> 15,000 -> 0) from the script.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import ledger from '../../../episodes/story-compliance.json';
import { DealContractCard } from './components/DealContractCard.jsx';
import { ReceiptsCard } from './components/ReceiptsCard.jsx';
import script from '../../../episodes/episode-20/audio-script.js';

export const EPISODE_20_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);
const line = (id) => timings.ALL_LINES.find((l) => l.id === id);
const previousRm = ledger.episodes.find((e) => e.episode === 19)?.debtRm ?? 0;
const receiptSteps = timings.DEBT_WINDOWS
  .map((w) => w.rm)
  .filter((rm) => rm !== null)
  .filter((rm, i, all) => i === 0 || rm !== all[i - 1]);

const CONTRACT_FROM = line('e20_02').fromFrame;
const RECEIPTS_FROM = line('e20_18').fromFrame;
const RECEIPTS_OUT = line('e20_21').fromFrame - RECEIPTS_FROM;
// Receipt 1 recaps the payment already on screen; receipts 2 and 3 land on the
// line that reports them, so the card and the ticker move on the same frame.
const RECEIPT_REVEAL = [
  20,
  line('e20_19').toFrame - RECEIPTS_FROM,
  line('e20_20').fromFrame - RECEIPTS_FROM,
];

const INSERTS = [
  {
    key: 'deal-contract',
    from: CONTRACT_FROM,
    durationInFrames: line('e20_05').fromFrame - CONTRACT_FROM,
    node: <DealContractCard stampAt={line('e20_03').fromFrame - CONTRACT_FROM}
      outAt={line('e20_05').fromFrame - CONTRACT_FROM} />,
  },
  {
    key: 'receipts',
    from: RECEIPTS_FROM,
    durationInFrames: RECEIPTS_OUT,
    node: <ReceiptsCard fromRm={previousRm} steps={receiptSteps}
      revealAt={RECEIPT_REVEAL} outAt={RECEIPTS_OUT} />,
  },
];

export const Episode20Composition = () => (
  <EpisodeComposition episode={20} timings={timings} inserts={INSERTS} />
);
