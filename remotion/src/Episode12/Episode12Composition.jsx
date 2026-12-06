import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Scene3D } from '../components/Scene3D.jsx';
import { SafeArea } from '../components/SafeArea.jsx';
import { Episode5Subtitles } from '../Episode5/components/Episode5Subtitles.jsx';
import { cutFlashEnvelope } from '../presets/index.js';
import { ColdOpenRecap } from './components/ColdOpenRecap.jsx';
import { StandingsHUD } from './components/StandingsHUD.jsx';
import { createLockerRoomScene } from './scenes/lockerRoomScene.js';
import { createPitchScene } from './scenes/pitchScene.js';
import {
  ALL_LINES,
  AUDIO_BEDS,
  BEATS,
  COLD_OPEN_SFX,
  END_FADE_FRAMES,
  EPISODE_FRAMES,
  HIGHLIGHT_WORDS,
  SFX_CUES,
  SUBTITLE_LINES,
} from './timings.js';

const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const GOLD = '#d8b26a';

const CUT_FLASHES = [
  { at: BEATS.firstCut, peak: 0.10 },
  { at: BEATS.smashCut, peak: 0.18 },
  { at: BEATS.breather, peak: 0.08 },
];

const CutFlash = () => {
  const frame = useCurrentFrame();
  const opacity = CUT_FLASHES.reduce(
    (peak, cut) => Math.max(peak, cutFlashEnvelope(frame, {
      atFrame: cut.at, attackFrames: 1, decayFrames: 5, peak: cut.peak,
    })),
    0,
  );
  if (opacity <= 0.001) return null;
  return <AbsoluteFill style={{ backgroundColor: `rgba(255,255,255,${opacity})`, pointerEvents: 'none' }} />;
};

/** Dry clip with a 50ms fade at the sequence edge — no clipped final syllable. */
const DialogueAudio = ({ src, endFrame }) => {
  const frame = useCurrentFrame();
  return <Audio src={src} volume={interpolate(frame, [endFrame - 1.5, endFrame], [1, 0], clampOpts)} />;
};

const EndCard = () => {
  const frame = useCurrentFrame();
  const duration = EPISODE_FRAMES - BEATS.endCard;
  const opacity = interpolate(frame, [0, 16, duration - 16, duration], [1, 1, 1, 0], clampOpts);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ opacity, textAlign: 'center', fontFamily: 'Georgia, serif' }}>
        <div style={{ fontSize: 72, fontWeight: 700, color: '#fff', letterSpacing: 2 }}>Buluh FC</div>
        <div style={{ width: 280, height: 3, backgroundColor: GOLD, margin: '22px auto' }} />
        <div style={{ fontSize: 36, color: GOLD, letterSpacing: 5, fontWeight: 700 }}>EPISOD 12</div>
      </div>
    </AbsoluteFill>
  );
};

export const EPISODE_12_FRAMES = EPISODE_FRAMES;

export const Episode12Composition = () => {
  const room = AUDIO_BEDS.roomTone;
  const tension = AUDIO_BEDS.tension;
  const stadium = AUDIO_BEDS.stadium;
  const fadeFrom = BEATS.endCard + (EPISODE_FRAMES - BEATS.endCard - END_FADE_FRAMES);

  const endFade = (frame) => interpolate(frame, [fadeFrom, EPISODE_FRAMES], [1, 0], clampOpts);
  const activeLine = (frame) => ALL_LINES.find(
    (entry) => frame >= entry.fromFrame && frame <= entry.toFrame + entry.tailBufferFrames,
  );
  const duck = (frame) => (activeLine(frame) ? 0.42 : 1);

  const roomVolume = (frame) => (
    frame < BEATS.smashCut ? room.volume * duck(frame) * endFade(frame) : 0
  );
  const tensionVolume = (frame) => {
    if (frame < BEATS.lockerRoom || frame >= BEATS.smashCut) return 0;
    const ramp = interpolate(frame, [tension.enterFrame, tension.enterFrame + 20], [0.055, tension.volume], clampOpts);
    const swell = interpolate(frame, [tension.swellFrame, tension.swellFrame + 24], [1, 1.3], clampOpts);
    return ramp * swell * duck(frame) * endFade(frame);
  };
  const stadiumVolume = (frame) => {
    if (frame < BEATS.pitch || frame >= BEATS.endCard) return 0;
    const ramp = interpolate(frame, [stadium.enterFrame, stadium.enterFrame + 18], [0, stadium.volume], clampOpts);
    return ramp * duck(frame) * endFade(frame);
  };

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {/* Beat 1 — 2.5s full-screen, large, centered standings/scoreline hook. */}
      <Sequence from={0} durationInFrames={75}>
        <ColdOpenRecap />
      </Sequence>

      {/* Act 1 — locker room. Scene-local frames start at 75. */}
      <Sequence from={BEATS.lockerRoom} durationInFrames={BEATS.smashCut - BEATS.lockerRoom}>
        <Scene3D director={createLockerRoomScene} />
      </Sequence>

      {/* Act 2 — floodlit right-flank pitch. Scene-local frames start at 472. */}
      <Sequence from={BEATS.smashCut} durationInFrames={BEATS.endCard - BEATS.smashCut}>
        <Scene3D director={createPitchScene} />
      </Sequence>

      <SafeArea />

      {/* Live high-contrast captaincy/stadium warning, never red-on-salmon. */}
      <StandingsHUD windows={[[BEATS.lockerRoom, BEATS.smashCut], [BEATS.breather, BEATS.coachNod]]} />

      <Episode5Subtitles
        lines={SUBTITLE_LINES}
        bottomPx={250}
        compact
        highlightWords={HIGHLIGHT_WORDS}
      />

      <CutFlash />

      <Sequence from={BEATS.endCard} durationInFrames={EPISODE_FRAMES - BEATS.endCard}>
        <EndCard />
      </Sequence>

      {/* Cold-open transients: frame-0 hit, two marker taps, whoosh into Act 1. */}
      {COLD_OPEN_SFX.map((cue, index) => (
        <Sequence key={`recap-${cue.frame}-${cue.file}-${index}`} from={cue.frame} durationInFrames={45}>
          <Audio src={staticFile(`audio/sfx/${cue.file}.wav`)} volume={cue.volume} />
        </Sequence>
      ))}

      {/* Whistle, footsteps, slide + block, kick and the final impact hit. */}
      {SFX_CUES.map((cue, index) => (
        <Sequence key={`${cue.frame}-${cue.file}-${index}`} from={cue.frame} durationInFrames={45}>
          <Audio src={staticFile(`audio/sfx/${cue.file}.wav`)} volume={cue.volume} />
        </Sequence>
      ))}

      {/* Measured clips + 10-frame (333ms) tail, decayed over the last 50ms. */}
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

      {/* Beds: locker-room tension in Act 1, stadium/scrimmage in Act 2,
          ducked under dialogue and faded over the final 1.0s. */}
      <Audio src={staticFile(`audio/${room.directory}/${room.file}`)} volume={roomVolume} loop />
      <Audio src={staticFile(`audio/${tension.directory}/${tension.file}`)} volume={tensionVolume} loop />
      <Audio src={staticFile(`audio/${stadium.directory}/${stadium.file}`)} volume={stadiumVolume} loop />
    </AbsoluteFill>
  );
};
