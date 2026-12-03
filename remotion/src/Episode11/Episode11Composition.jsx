import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Scene3D } from '../components/Scene3D.jsx';
import { SafeArea } from '../components/SafeArea.jsx';
import { HookTitleE5 } from '../Episode5/components/HookTitleE5.jsx';
import { Episode11Subtitles } from './components/Episode11Subtitles.jsx';
import { cutFlashEnvelope } from '../presets/index.js';
import { createLockerRoomScene } from './scenes/lockerRoomScene.js';
import {
  ALL_LINES,
  AUDIO_BEDS,
  BEATS,
  END_CARD,
  HOOK,
  SFX_CUES,
  TOTAL_FRAMES,
  activeLineAt,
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

export const EPISODE_11_FRAMES = TOTAL_FRAMES;

export const Episode11Composition = () => {
  const frame = useCurrentFrame();
  const talkingCoach = isTalking(frame, 'coach');
  const talkingAzam = isTalking(frame, 'azam');
  const talkingRizal = isTalking(frame, 'rizal');
  const activeLine = activeLineAt(frame);

  const room = AUDIO_BEDS.roomTone;
  const tension = AUDIO_BEDS.tension;
  const roomVolume = (f) => interpolate(f, [BEATS.endCard - 12, BEATS.endCard], [room.volume, 0], clampOpts);
  const tensionVolume = (f) => {
    if (f < tension.enterFrame || f >= BEATS.endCard) return 0;
    const enter = interpolate(f, [tension.enterFrame, tension.enterFrame + 20], [0, tension.volume], clampOpts);
    const swell = interpolate(f, [tension.swellFrame, tension.swellFrame + 24], [1, 1.35], clampOpts);
    // Duck under every dialogue line; breathe on the narration/silent beats.
    const duck = activeLineAt(f) && !activeLineAt(f).isNarration ? 0.42 : 1;
    return enter * swell * duck;
  };

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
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

      {activeLine && (
        <Episode11Subtitles
          text={activeLine.text}
          en={activeLine.en}
          speaker={activeLine.isNarration ? null : activeLine.speakerLabel}
          isNarration={activeLine.isNarration}
          fromFrame={activeLine.fromFrame}
          toFrame={activeLine.toFrame}
        />
      )}

      <CutFlash />

      <Sequence from={END_CARD.fromFrame} durationInFrames={END_CARD.toFrame - END_CARD.fromFrame}>
        <EndCard />
      </Sequence>

      {/* Room tone at 0.08 + tension bed at 0.14 (ducked under dialogue, swelling
          on the stadium line, cut as the card snaps to black). */}
      <Audio src={staticFile(`audio/${room.directory}/${room.file}`)} volume={roomVolume} loop />
      <Audio src={staticFile(`audio/${tension.directory}/${tension.file}`)} volume={tensionVolume} loop />

      {/* Frame-0 transient, marker taps, cloth foley, bench shift and the
          percussive resolution — all timed from audio-script.json. */}
      {SFX_CUES.map((cue, index) => (
        <Sequence key={`${cue.frame}-${cue.file}-${index}`} from={cue.frame} durationInFrames={45}>
          <Audio src={staticFile(`audio/sfx/${cue.file}.wav`)} volume={cue.volume} />
        </Sequence>
      ))}

      {/* Real measured clip lengths + a mandatory 6-frame (0.2s) tail. No
          overlap tricks: the 'bola tu' -> 'Itu sekali' hand-off uses the
          natural decay baked into the generated clips. */}
      {ALL_LINES.map((line) => (
        <Sequence
          key={line.id}
          from={line.fromFrame}
          durationInFrames={line.audioFrames + line.tailBufferFrames}
        >
          <Audio src={staticFile(`audio/tts/${line.id}.mp3`)} volume={1.0} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
