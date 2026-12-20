import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { TableauScene } from './TableauScene.jsx';
import { Subtitles } from './Subtitles.jsx';
import { HookTitle } from './HookTitle.jsx';
import { EndCard } from './EndCard.jsx';
import { SafeArea } from './SafeArea.jsx';
import { Scorebug } from './Scorebug.jsx';
import { StandingsCard } from './StandingsCard.jsx';
import { DebtTicker } from './DebtTicker.jsx';
import { StatusStrip } from './StatusStrip.jsx';
import { SceneTitle } from './SceneTitle.jsx';
import { CutFlash } from './CutFlash.jsx';
import { GoalBanner } from './GoalBanner.jsx';
import { PitchOverlay } from './PitchOverlay.jsx';
import { Bed, MASTER_GAIN, VoiceLine } from './audioKit.jsx';
import seasonConfig from '../../../season.config.json';

/** One composition engine for every episode.
 *
 *  `timings` is the object returned by `buildEpisodeTimings`. `inserts` is a
 *  stable list of `{ key, from, durationInFrames, node }` episode-specific
 *  cards; full-frame reveal beats render `<RevealCard ... />` as the node. */
export const EpisodeComposition = ({ episode, timings, inserts = [] }) => {
  const frame = useCurrentFrame();
  const {
    ALL_LINES, BEDS, CAPTION_CHUNKS, CAPTIONS_MODE, CUT_FLASHES, DEBT_RM, ENDCARD_FRAMES,
    ENDCARD_FROM, HOOK_FRAMES, HOOK_TEXT, MATCHDAY, OPPONENT, SCENE_TITLES = [], SEGMENTS, SFX_CUES,
    GOALS = [], ANALYSES = [], SILENCE_WINDOWS = [],
    STANDINGS_DUR, STANDINGS_FROM, STATUS_CELLS, STATUS_STRIP, SUBTITLE_LINES, TAIL,
    debtValueAt, debtVisibleAt, scorebugAt, showScorebugAt, statusCellsAt, statusStripVisibleAt,
    statusStripOpacityAt,
  } = timings;
  const standingsRows = timings.STANDINGS_MD ?? [];
  const statusCells = statusCellsAt ? statusCellsAt(frame) : STATUS_CELLS;
  const score = scorebugAt(frame);
  const showScorebug = score
    && (!timings.showScorebugAt || timings.showScorebugAt(frame))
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

      {SCENE_TITLES.map((t) => (
        <Sequence key={`title-${t.sceneN}`} from={t.from} durationInFrames={t.durationInFrames}>
          <SceneTitle kicker={t.kicker} title={t.title} durationInFrames={t.durationInFrames} />
        </Sequence>
      ))}

      {inserts.map((insert) => (
        <Sequence key={insert.key} from={insert.from} durationInFrames={insert.durationInFrames}>
          {insert.node}
        </Sequence>
      ))}

      {GOALS.map((g, i) => (
        <Sequence key={`goal-banner-${g.sceneN}-${i}`} from={Math.max(0, g.frame - 3)} durationInFrames={46}>
          <GoalBanner goal={g} />
        </Sequence>
      ))}

      {ANALYSES.map((a) => (
        <Sequence key={a.key} from={a.fromFrame} durationInFrames={a.durationInFrames}>
          <PitchOverlay scene={a.scene} analysis={a.analysis}
            fromFrame={a.fromFrame} durationInFrames={a.durationInFrames} />
        </Sequence>
      ))}

      {STATUS_STRIP && statusCells?.length > 0 && (!statusStripVisibleAt || statusStripVisibleAt(frame)) && (
        <StatusStrip cells={statusCells} opacity={statusStripOpacityAt ? statusStripOpacityAt(frame) : 1} />
      )}

      {showScorebug && (
        <Scorebug homeName={timings.SCOREBUG_HOME ?? seasonConfig.club.toUpperCase()}
          awayName={timings.SCOREBUG_AWAY ?? OPPONENT.toUpperCase()}
          home={score.home} away={score.away} matchday={MATCHDAY} />
      )}
      {debtVisibleAt(frame) && <DebtTicker amountRm={debtValueAt(frame)} />}

      {STANDINGS_FROM >= 0 && standingsRows.length > 0 && (
        <Sequence from={STANDINGS_FROM} durationInFrames={STANDINGS_DUR}>
          <StandingsCard rows={standingsRows} matchday={MATCHDAY} />
        </Sequence>
      )}

      <SafeArea />
      <Subtitles lines={SUBTITLE_LINES} chunks={CAPTION_CHUNKS} mode={CAPTIONS_MODE} />
      <CutFlash flashes={CUT_FLASHES} />

      <Sequence from={ENDCARD_FROM} durationInFrames={ENDCARD_FRAMES}>
        <EndCard episode={episode} durationInFrames={ENDCARD_FRAMES} />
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
          from={bed.from} to={bed.to} baseVolume={bed.volume} lines={ALL_LINES}
          silences={SILENCE_WINDOWS} />
      ))}
    </AbsoluteFill>
  );
};
