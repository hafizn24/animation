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
import { LetterCard } from './components/LetterCard.jsx';
import {
  ALL_LINES, BEDS, CUT_FLASHES, DEBT_RM, ENDCARD_FRAMES, ENDCARD_FROM, EPISODE_FRAMES,
  HOOK_FRAMES, HOOK_TEXT, MATCHDAY, OPPONENT, SEGMENTS, SFX_CUES, STANDINGS_DUR,
  STANDINGS_FROM, STANDINGS_MD6, SUBTITLE_LINES, TAIL, debtVisibleAt, scorebugAt,
} from './timings.js';

const LETTER_LINE = ALL_LINES.find((l) => l.id === 'e13_02');
const LETTER_CLAUSE = ALL_LINES.find((l) => l.id === 'e13_03');
const LETTER_OUT = ALL_LINES.find((l) => l.id === 'e13_04');
const LETTER_FROM = LETTER_LINE.fromFrame;
const LETTER_FRAMES = LETTER_OUT.fromFrame - LETTER_FROM;

export const EPISODE_13_FRAMES = EPISODE_FRAMES;

export const Episode13Composition = () => {
  const frame = useCurrentFrame();
  const score = scorebugAt(frame);
  const showScorebug = score && frame < STANDINGS_FROM;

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
      <Sequence from={LETTER_FROM} durationInFrames={LETTER_FRAMES}>
        <LetterCard clauseAt={LETTER_CLAUSE.fromFrame - LETTER_FROM} outAt={LETTER_FRAMES} />
      </Sequence>

      {showScorebug && (
        <Scorebug homeName="BULUH FC" awayName={OPPONENT.toUpperCase()}
          home={score.home} away={score.away} matchday={MATCHDAY} />
      )}
      {debtVisibleAt(frame) && <DebtTicker amountRm={DEBT_RM} />}

      <Sequence from={STANDINGS_FROM} durationInFrames={STANDINGS_DUR}>
        <StandingsCard rows={STANDINGS_MD6} matchday={MATCHDAY} />
      </Sequence>

      <SafeArea />
      <Subtitles lines={SUBTITLE_LINES} />
      <CutFlash flashes={CUT_FLASHES} />

      <Sequence from={ENDCARD_FROM} durationInFrames={ENDCARD_FRAMES}>
        <EndCard episode={13} durationInFrames={ENDCARD_FRAMES} />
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
