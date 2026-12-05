import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Scene3D } from '../components/Scene3D.jsx';
import { SafeArea } from '../components/SafeArea.jsx';
import { HookTitleE5 } from '../Episode5/components/HookTitleE5.jsx';
import { Episode5Subtitles } from '../Episode5/components/Episode5Subtitles.jsx';
import { cutFlashEnvelope } from '../presets/index.js';
import { ColdOpenRecap } from './components/ColdOpenRecap.jsx';
import { StandingsHUD } from './components/StandingsHUD.jsx';
import { createLockerRoomScene } from './scenes/lockerRoomScene.js';
import {
  AFTER_MATCHDAY_3_STANDINGS,
  type StandingsData,
} from '../../data/standings.js';
import {
  LeagueTableCard,
  RecapCard,
  CrisisCard,
} from '../../components/LeagueTableCard.js';
import {
  ALL_LINES,
  AUDIO_BEDS,
  BEATS,
  COLD_OPEN_FRAMES,
  COLD_OPEN_SFX,
  END_CARD,
  EPISODE_FRAMES,
  FLASHBACK_LINES,
  FLASHBACK_WINDOWS,
  HIGHLIGHT_WORDS,
  HOOK,
  SFX_CUES,
  SUBTITLE_LINES,
  TOTAL_FRAMES,
  isTalking,
} from './timings.js';

const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const GOLD = '#d8b26a';

const CUT_FLASHES = [
  { at: BEATS.firstCut, peak: 0.12 },
  { at: BEATS.midpointDrop, peak: 0.14 },
  { at: BEATS.rizalEntry, peak: 0.12 },
  { at: BEATS.endCard, peak: 0.16 },
];

const cutFlashOpacity = (frame) => CUT_FLASHES.reduce(
  (peak, cut) => Math.max(peak, cutFlashEnvelope(frame, {
    atFrame: cut.at, attackFrames: 1, decayFrames: 5, peak: cut.peak,
  })),
  0,
);

const CutFlash = () => {
  const frame = useCurrentFrame();
  const opacity = cutFlashOpacity(frame);
  if (opacity <= 0.001) return null;
  return <AbsoluteFill style={{ backgroundColor: `rgba(255,255,255,${opacity})`, pointerEvents: 'none' }} />;
};

/** Cool desaturated wipe for Azam's internal-pressure/flashback echoes. */
const FlashbackGrade = ({ fromFrame, toFrame }) => {
  const frame = useCurrentFrame();
  const opacity = Math.min(
    interpolate(frame, [fromFrame, fromFrame + 4], [0, 1], clampOpts),
    interpolate(frame, [toFrame - 10, toFrame], [1, 0], clampOpts),
  );
  if (opacity <= 0.001) return null;
  return (
    <AbsoluteFill
      style={{
        opacity,
        pointerEvents: 'none',
        background: 'radial-gradient(ellipse 70% 55% at 50% 45%, rgba(12,22,40,0.16) 30%, rgba(6,12,26,0.62) 100%)',
        backdropFilter: 'grayscale(0.55) saturate(0.75)',
      }}
    />
  );
};

/** Dry clip with a 50ms (1.5-frame) smooth fade-out — no clipped final syllable. */
const DialogueAudio = ({ src, endFrame }) => {
  const frame = useCurrentFrame();
  return <Audio src={src} volume={interpolate(frame, [endFrame - 1.5, endFrame], [1, 0], clampOpts)} />;
};

/** Short decaying slapback so the two IMBAS KEMBALI lines read as internal. */
const EchoAudio = ({ src }) => {
  const frame = useCurrentFrame();
  return <Audio src={src} volume={interpolate(frame, [0, 22], [0.2, 0], clampOpts)} />;
};

const EndCard = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 20, 75, END_CARD.toFrame - END_CARD.fromFrame], [1, 1, 1, 0], clampOpts);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ opacity, textAlign: 'center', fontFamily: 'Georgia, serif' }}>
        <div style={{ fontSize: 64, fontWeight: 700, color: '#fff', letterSpacing: 2 }}>Buluh FC</div>
        <div style={{ width: 240, height: 3, backgroundColor: GOLD, margin: '20px auto' }} />
        <div style={{ fontSize: 34, color: GOLD, letterSpacing: 4, fontWeight: 700 }}>EPISOD 11</div>
      </div>
    </AbsoluteFill>
  );
};

const lineById = (id) => {
  const line = ALL_LINES.find((entry) => entry.id === id);
  if (!line) throw new Error(`Episode 11: unknown line ${id}`);
  return line;
};

const CLIMAX = lineById('e11_12');
const AZAM_STEP_UP = lineById('e11_14');

/**
 * The original 1,140-frame episode. Rendered inside a Sequence at +100 so
 * every `useCurrentFrame()` consumer (rig, camera keys, subtitles, SFX, the
 * end card) stays on its locked local timeline without re-timing a single line.
 */
const LockerRoomEpisode = () => {
  const frame = useCurrentFrame();
  const talkingCoach = isTalking(frame, 'coach');
  const talkingAzam = isTalking(frame, 'azam');
  const talkingRizal = isTalking(frame, 'rizal');

  return (
    <>
      <Sequence from={0} durationInFrames={END_CARD.fromFrame}>
        <Scene3D
          director={createLockerRoomScene}
          talkingCoach={talkingCoach}
          talkingAzam={talkingAzam}
          talkingRizal={talkingRizal}
        />
      </Sequence>
      {/* SafeArea draws the vignette/gradients but ignores children — overlays
          must be siblings, not nested inside it. */}
      <SafeArea />

      <Sequence from={0} durationInFrames={HOOK.toFrame}>
        <HookTitleE5 title={HOOK.title} fromFrame={HOOK.fromFrame} toFrame={HOOK.toFrame} />
      </Sequence>

      {/* Cool grade starts on the exact audio/subtitle frame of each IMBAS
          KEMBALI line — the camera cuts in lockerRoomScene.js use the same key. */}
      {FLASHBACK_WINDOWS.map(({ id, fromFrame, toFrame }) => (
        <FlashbackGrade key={id} fromFrame={fromFrame} toFrame={toFrame} />
      ))}

      {/* Live mini-table on the climax line; pulses red through the stadium
          warning, then clears before Azam's "Bagi saya nombor tujuh tu". */}
      <StandingsHUD
        fromFrame={CLIMAX.fromFrame}
        warningFrame={CLIMAX.fromFrame + 28}
        outFrame={AZAM_STEP_UP.fromFrame - 8}
      />

      {/* Canonical dual-subtitle system, lifted to the lower third (Eps 8-10). */}
      <Episode5Subtitles lines={SUBTITLE_LINES} bottomPx={260} compact highlightWords={HIGHLIGHT_WORDS} />

      <CutFlash />

      <Sequence from={END_CARD.fromFrame} durationInFrames={END_CARD.toFrame - END_CARD.fromFrame}>
        <EndCard />
      </Sequence>

      {/* Marker taps, cloth foley, bench shift and the percussive resolution —
          all timed from audio-script.json. */}
      {SFX_CUES.map((cue, index) => (
        <Sequence key={`${cue.frame}-${cue.file}-${index}`} from={cue.frame} durationInFrames={45}>
          <Audio src={staticFile(`audio/sfx/${cue.file}.wav`)} volume={cue.volume} />
        </Sequence>
      ))}

      {/* Measured clip lengths + tail (6f, 8f on "bola tu"), each decayed over
          the final 50ms so no hard sample edge clicks at the sequence boundary. */}
      {ALL_LINES.map((line) => (
        <Sequence
          key={line.id}
          from={line.fromFrame}
          durationInFrames={line.audioFrames + line.tailBufferFrames}
        >
          <DialogueAudio
            src={staticFile(`audio/tts/${line.id}.mp3`)}
            endFrame={line.audioFrames + line.tailBufferFrames}
          />
        </Sequence>
      ))}

      {/* The two internal-pressure echoes get one faint delayed slapback so
          their voice reads as an echo in Azam's head, not a second answer. */}
      {ALL_LINES.filter((line) => FLASHBACK_LINES.includes(line.id)).map((line) => (
        <Sequence key={`${line.id}-echo`} from={line.fromFrame + 7} durationInFrames={22}>
          <EchoAudio src={staticFile(`audio/tts/${line.id}.mp3`)} />
        </Sequence>
      ))}
    </>
  );
};

export const EPISODE_11_FRAMES = EPISODE_FRAMES;

export const Episode11Composition = () => {
  const room = AUDIO_BEDS.roomTone;
  const tension = AUDIO_BEDS.tension;
  const endGlobal = BEATS.endCard + COLD_OPEN_FRAMES;

  const roomVolume = (f) => interpolate(f, [endGlobal - 12, endGlobal], [room.volume, 0], clampOpts);
  const tensionVolume = (f) => {
    if (f < 0 || f >= endGlobal) return 0;
    const localFrame = f - COLD_OPEN_FRAMES;
    const base = interpolate(f, [0, 6], [0.06, 0.08], clampOpts);
    const ramp = localFrame < tension.enterFrame
      ? base
      : interpolate(localFrame, [tension.enterFrame, tension.enterFrame + 20], [base, tension.volume], clampOpts);
    const swell = interpolate(localFrame, [tension.swellFrame, tension.swellFrame + 24], [1, 1.35], clampOpts);
    // Duck under every dialogue line; breathe on the narration/silent beats.
    const line = localFrame >= 0
      ? ALL_LINES.find((entry) => localFrame >= entry.fromFrame && localFrame <= entry.toFrame)
      : null;
    const duck = line && !line.isNarration ? 0.42 : 1;
    return ramp * swell * duck;
  };

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <Sequence from={0} durationInFrames={COLD_OPEN_FRAMES}>
        <ColdOpenRecap />
      </Sequence>

      <Sequence from={COLD_OPEN_FRAMES} durationInFrames={TOTAL_FRAMES}>
        <LockerRoomEpisode />
      </Sequence>

      {/* Canonical bed: room tone 0.035 + low tension 0.08→0.12 (ducked,
          swelling on the stadium line), running from cold open to the end-card
          impact hit. */}
      <Audio src={staticFile(`audio/${room.directory}/${room.file}`)} volume={roomVolume} loop />
      <Audio src={staticFile(`audio/${tension.directory}/${tension.file}`)} volume={tensionVolume} loop />

      {/* Cold-open hits: frame-0 transient, marker taps, crisis stamp and the
          frame-98 whoosh smash-cut into the locker room. */}
      {COLD_OPEN_SFX.map((cue, index) => (
        <Sequence key={`recap-${cue.frame}-${cue.file}-${index}`} from={cue.frame} durationInFrames={45}>
          <Audio src={staticFile(`audio/sfx/${cue.file}.wav`)} volume={cue.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
