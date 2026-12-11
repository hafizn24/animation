// Episode 14 — scaffolded from Episode 13 v4 (approved format), adapted:
// halfway-table paper insert in the office, scorebug gated off the standings card.
import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { TableauScene } from '../shared/TableauScene.jsx';
import { Subtitles } from '../shared/Subtitles.jsx';
import { HookTitle } from '../shared/HookTitle.jsx';
import { EndCard } from '../shared/EndCard.jsx';
import { SafeArea } from '../shared/SafeArea.jsx';
import { Scorebug } from '../shared/Scorebug.jsx';
import { StandingsCard } from '../shared/StandingsCard.jsx';
import { DebtTicker } from '../shared/DebtTicker.jsx';
import { CutFlash } from '../shared/CutFlash.jsx';
import { Bed, MASTER_GAIN, VoiceLine } from '../shared/audioKit.jsx';
import { HalfwayTableCard } from './components/HalfwayTableCard.jsx';
import {
  ALL_LINES, BEDS, CUT_FLASHES, DEBT_RM, ENDCARD_FRAMES, ENDCARD_FROM, EPISODE_FRAMES,
  HALFWAY_MD6, HOOK_FRAMES, HOOK_TEXT, MATCHDAY, OPPONENT, SEGMENTS, SFX_CUES, STANDINGS_DUR,
  STANDINGS_FROM, STANDINGS_MD, SUBTITLE_LINES, TAIL, debtVisibleAt, scorebugAt,
  showScorebugAt,
} from './timings.js';

const TABLE_CLAUSE = ALL_LINES.find((l) => l.id === 'e14_02');
const TABLE_OUT = ALL_LINES.find((l) => l.id === 'e14_03');
// Start the paper insert after the hook: both sit at the top of the frame.
const TABLE_FROM = Math.max(ALL_LINES.find((l) => l.id === 'e14_01').fromFrame, HOOK_FRAMES);
const TABLE_FRAMES = TABLE_OUT.fromFrame - TABLE_FROM;

export const EPISODE_14_FRAMES = EPISODE_FRAMES;

export const Episode14Composition = () => {
  const frame = useCurrentFrame();
  const score = scorebugAt(frame);
  const showScorebug = score && showScorebugAt(frame)
    && (STANDINGS_FROM < 0 || frame < STANDINGS_FROM);

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {SEGMENTS.map((seg) => (
        <Sequence key={seg.key} from={seg.fromFrame} durationInFrames={seg.toFrame - seg.fromFrame}>
          <TableauScene spec={seg} durationFrames={seg.toFrame - seg.fromFrame} />
        </Sequence>
      ))}

      <Sequence from={0} durationInFrames={HOOK_FRAMES}>
        <HookTitle text={HOOK_TEXT} />
      </Sequence>

      <Sequence from={TABLE_FROM} durationInFrames={TABLE_FRAMES}>
        <HalfwayTableCard rows={HALFWAY_MD6} clauseAt={TABLE_CLAUSE.fromFrame - TABLE_FROM} outAt={TABLE_FRAMES} />
      </Sequence>

      {showScorebug && (
        <Scorebug homeName="BULUH FC" awayName={OPPONENT.toUpperCase()}
          home={score.home} away={score.away} matchday={MATCHDAY} />
      )}
      {debtVisibleAt(frame) && <DebtTicker amountRm={DEBT_RM} />}

      {STANDINGS_FROM >= 0 && STANDINGS_MD.length > 0 && (
        <Sequence from={STANDINGS_FROM} durationInFrames={STANDINGS_DUR}>
          <StandingsCard rows={STANDINGS_MD} matchday={MATCHDAY} />
        </Sequence>
      )}

      <SafeArea />
      <Subtitles lines={SUBTITLE_LINES} />
      <CutFlash flashes={CUT_FLASHES} />

      <Sequence from={ENDCARD_FROM} durationInFrames={ENDCARD_FRAMES}>
        <EndCard episode={14} durationInFrames={ENDCARD_FRAMES} />
      </Sequence>

      {SFX_CUES.map((cue, i) => (
        <Sequence key={`${cue.frame}-${cue.file}-${i}`} from={cue.frame} durationInFrames={45}>
          <Audio src={staticFile(`audio/sfx/${cue.file}.wav`)} volume={cue.volume * MASTER_GAIN} />
        </Sequence>
      ))}

      {ALL_LINES.map((line) => (
        <Sequence key={line.id} from={line.fromFrame} durationInFrames={line.audioFrames + TAIL}>
          <VoiceLine src={staticFile(`audio/tts/${line.id}.mp3`)} endFrame={line.audioFrames + TAIL} />
        </Sequence>
      ))}

      {Object.values(BEDS).map((bed) => (
        <Bed key={bed.file + bed.from} src={staticFile(`audio/bgm/${bed.file}.wav`)}
          from={bed.from} to={bed.to} baseVolume={bed.volume} lines={ALL_LINES} />
      ))}
    </AbsoluteFill>
  );
};
