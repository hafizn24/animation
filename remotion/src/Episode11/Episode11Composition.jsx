import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Scene3D } from '../components/Scene3D.jsx';
import { SafeArea } from '../components/SafeArea.jsx';
import { Episode5Subtitles } from '../Episode5/components/Episode5Subtitles.jsx';
import { HookTitleE5 } from '../Episode5/components/HookTitleE5.jsx';
import { cutFlashEnvelope } from '../presets/index.js';
import { createLockerRoomScene } from './scenes/lockerRoomScene.js';
import {
  ALL_LINES,
  BEATS,
  END_CARD,
  HOOK,
  TOTAL_FRAMES,
  DEFAULT_TAIL_BUFFER,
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

  const activeLine = ALL_LINES.find((line) => frame >= line.fromFrame && frame <= line.toFrame);
  const bgmVolume = (f) => {
    // Drop music bed during the 0.5s midpoint reaction beat (379-394) and end card.
    if (f >= BEATS.reactionBeatOne && f < BEATS.midpointDrop) return 0.01;
    if (f >= BEATS.endCard) return 0.0;
    return 0.12;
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

      <Sequence from={0} durationInFrames={HOOK.toFrame}>
        <SafeArea>
          <HookTitleE5 title={HOOK.title} fromFrame={HOOK.fromFrame} toFrame={HOOK.toFrame} />
        </SafeArea>
      </Sequence>

      {activeLine && (
        <SafeArea>
          <Episode5Subtitles
            text={activeLine.text}
            en={activeLine.en}
            speaker={activeLine.isNarration ? null : activeLine.speakerLabel}
            isNarration={activeLine.isNarration}
          />
        </SafeArea>
      )}

      <CutFlash />

      <Sequence from={END_CARD.fromFrame} durationInFrames={END_CARD.toFrame - END_CARD.fromFrame}>
        <EndCard />
      </Sequence>

      <Audio src={staticFile('audio/bgm/locker-room.wav')} volume={bgmVolume} loop />

      {ALL_LINES.map((line) => (
        <Sequence
          key={line.id}
          from={line.fromFrame}
          durationInFrames={line.audioFrames + (line.tailBufferFrames ?? DEFAULT_TAIL_BUFFER)}
        >
          <Audio src={staticFile(`audio/tts/${line.id}.mp3`)} volume={1.0} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
