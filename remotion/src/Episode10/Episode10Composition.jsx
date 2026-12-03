import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Scene3D } from '../components/Scene3D.jsx';
import { SafeArea } from '../components/SafeArea.jsx';
import { Episode5Subtitles } from '../Episode5/components/Episode5Subtitles.jsx';
import { HookTitleE5 } from '../Episode5/components/HookTitleE5.jsx';
import { cutFlashEnvelope, revealProgress } from '../presets/index.js';
import {
  createSceneOne,
  createSceneTwo,
  createSceneThree,
  createSceneFour,
} from './scenes/stadiumScene.js';
import { createSceneFive } from './scenes/lockerRoomScene.js';
import {
  ALL_LINES,
  BEATS,
  END_CARD,
  FULL_TIME,
  HOOK,
  SCENES,
  SCORES,
  TOTAL_FRAMES,
  DEFAULT_TAIL_BUFFER,
  isTalking,
} from './timings.js';

const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const GOLD = '#d8b26a';

const CUT_FLASHES = [
  { at: BEATS.firstCut, peak: 0.16 },
  { at: BEATS.sceneTwo, peak: 0.14 },
  { at: BEATS.sceneThree, peak: 0.14 },
  { at: BEATS.sceneFour, peak: 0.14 },
  { at: BEATS.padangGoalTwo, peak: 0.07 },
  { at: BEATS.buluhEqualiserLate, peak: 0.09 },
  { at: BEATS.fullTime, peak: 0.1 },
  { at: BEATS.sceneFive, peak: 0.13 },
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

/* Score HUD sits at 300px — below the top 15% Shorts UI zone and well above
 * the subtitle plate at the bottom. Each flip is exclusive and holds at FULL
 * opacity: no ghosting over the stadium fascia during internal camera cuts,
 * and a hard switch from 1-2 to 2-2 on the score beat. */
const ScoreHud = ({ frame, score }) => {
  if (frame < score.fromFrame || frame > score.toFrame) return null;
  const opacity = 1;
  const reveal = revealProgress(frame, { fromFrame: score.fromFrame, durationFrames: 8 });
  const slide = (1 - reveal) * -54;
  return (
    <div style={{
      position: 'absolute', top: 300, left: 90, right: 200, opacity,
      transform: `translateX(${slide}px)`,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '16px 22px', borderRadius: 12,
      background: 'rgba(8,12,18,0.9)', border: `2px solid ${GOLD}`,
      color: '#fff', fontFamily: 'Arial, sans-serif',
    }}>
      <div>
        <div style={{ color: GOLD, fontSize: 18, fontWeight: 800, letterSpacing: 2 }}>{score.matchday}</div>
        <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>BULUH FC</div>
      </div>
      <div style={{ fontSize: 46, fontWeight: 900, letterSpacing: 4 }}>{score.home} — {score.away}</div>
      <div style={{ textAlign: 'right' }}>
        <div style={{ color: GOLD, fontSize: 18, fontWeight: 800, letterSpacing: 1 }}>PADANG</div>
        <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>LALANG FC</div>
      </div>
    </div>
  );
};

/* Brief full-time card on the PITCH, cleared before e10_14 in the locker room. */
const FullTimeHud = ({ frame }) => {
  if (frame < FULL_TIME.fromFrame || frame > FULL_TIME.toFrame) return null;
  const opacity = interpolate(
    frame,
    [FULL_TIME.fromFrame, FULL_TIME.fromFrame + 7, FULL_TIME.toFrame - 8, FULL_TIME.toFrame],
    [0, 1, 1, 0], clampOpts,
  );
  return (
    <div style={{
      position: 'absolute', top: 300, left: 90, right: 150, opacity,
      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22,
      padding: '16px 20px', borderRadius: 12,
      background: 'rgba(8,12,18,0.92)', border: `2px solid ${GOLD}`,
      color: '#fff', fontFamily: 'Arial, sans-serif',
    }}>
      <div style={{ color: GOLD, fontSize: 19, fontWeight: 800, letterSpacing: 3 }}>{FULL_TIME.brand}</div>
      <div style={{ fontSize: 26, fontWeight: 900, letterSpacing: 1 }}>
        {FULL_TIME.home} - {FULL_TIME.away}
      </div>
    </div>
  );
};

const EndCard = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 26, 58, END_CARD.toFrame - END_CARD.fromFrame], [1, 1, 1, 0], clampOpts);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ opacity, textAlign: 'center', fontFamily: 'Georgia, serif' }}>
        <div style={{ fontSize: 64, fontWeight: 700, color: '#fff', letterSpacing: 2 }}>Buluh FC</div>
        <div style={{ width: 240, height: 3, backgroundColor: GOLD, margin: '20px auto' }} />
        <div style={{ fontSize: 34, color: GOLD, letterSpacing: 4, fontWeight: 700 }}>EPISOD 10</div>
      </div>
    </AbsoluteFill>
  );
};

export const EPISODE_10_FRAMES = TOTAL_FRAMES;

export const Episode10Composition = () => {
  const frame = useCurrentFrame();
  const matchBed = frame < BEATS.sceneFive;
  const ducked = isTalking(frame);

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {/* Five scene directors, locked to the measured audio-script frames. */}
      <Sequence from={SCENES[0].fromFrame} durationInFrames={SCENES[0].durationFrames}>
        <Scene3D director={createSceneOne} />
      </Sequence>
      <Sequence from={SCENES[1].fromFrame} durationInFrames={SCENES[1].durationFrames}>
        <Scene3D director={createSceneTwo} />
      </Sequence>
      <Sequence from={SCENES[2].fromFrame} durationInFrames={SCENES[2].durationFrames}>
        <Scene3D director={createSceneThree} />
      </Sequence>
      <Sequence from={SCENES[3].fromFrame} durationInFrames={SCENES[3].durationFrames}>
        <Scene3D director={createSceneFour} />
      </Sequence>
      <Sequence from={SCENES[4].fromFrame} durationInFrames={SCENES[4].durationFrames}>
        <Scene3D director={createSceneFive} />
      </Sequence>

      <SafeArea />
      <CutFlash />
      <HookTitleE5
        title={HOOK.title}
        fromFrame={HOOK.fromFrame}
        toFrame={HOOK.toFrame}
        immediate
        titleSize={40}
        topRatio={0.12}
      />
      {SCORES.map((score, index) => (
        <ScoreHud key={`${score.fromFrame}-${index}`} frame={frame} score={score} />
      ))}
      <FullTimeHud frame={frame} />
      <Episode5Subtitles lines={ALL_LINES} bottomPx={400} compact />

      {/* Black end card — exactly the standard card, zero CTAs. */}
      <Sequence from={END_CARD.fromFrame} durationInFrames={END_CARD.toFrame - END_CARD.fromFrame}>
        <EndCard />
      </Sequence>

      {/* Audio beds. Match beds duck under voice; the dressing-room tone ducks
          under e10_14 and fades into the silent black card. */}
      {matchBed ? (
        <>
          <Audio src={staticFile('audio/bgm/match.wav')} volume={() => (ducked ? 0.055 : 0.12)} loop />
          <Audio src={staticFile('audio/sfx/footsteps.wav')} volume={() => (ducked ? 0.035 : 0.07)} loop />
        </>
      ) : null}
      <Sequence from={BEATS.sceneFive} durationInFrames={BEATS.endCard - BEATS.sceneFive}>
        <Audio
          src={staticFile('audio/bgm/locker-room.wav')}
          volume={(f) => {
            const local = f + BEATS.sceneFive;
            if (local < BEATS.sceneFive + 8) return interpolate(local, [BEATS.sceneFive, BEATS.sceneFive + 8], [0, 0.09], clampOpts);
            if (local < 1167) return 0.035;
            return interpolate(local, [1167, BEATS.endCard], [0.035, 0], clampOpts);
          }}
          loop
        />
      </Sequence>

      {/* Frame-0 pattern-interrupt transient: boot-on-grass slide + whistle. */}
      <Sequence from={0} durationInFrames={30}>
        <Audio src={staticFile('audio/sfx/slide.wav')} volume={0.95} />
      </Sequence>
      <Sequence from={0} durationInFrames={30}>
        <Audio src={staticFile('audio/sfx/whistle.wav')} volume={0.55} />
      </Sequence>
      <Sequence from={0} durationInFrames={24}>
        <Audio src={staticFile('audio/sfx/kick.wav')} volume={0.7} />
      </Sequence>

      {/* Four goal beats: kick → net ripple → grassroots crowd, all synced to
          the measured HUD flips. Plus the grounded Azam block and full time. */}
      {[
        [BEATS.padangGoalOne, 'padang'],
        [BEATS.buluhEqualiser, 'buluh'],
        [BEATS.padangGoalTwo, 'padang'],
        [BEATS.buluhEqualiserLate, 'buluh'],
      ].flatMap(([at, side]) => [
        [at - 6, 'kick', side === 'buluh' ? 0.7 : 0.55],
        [at, 'net', 0.8],
        [at, 'crowd-medium', side === 'buluh' ? 0.42 : 0.36],
      ]).concat([
        [BEATS.azamInterception, 'block', 0.85],
        [BEATS.fullTime, 'whistle', 0.7],
      ]).map(([at, name, volume], index) => (
        <Sequence key={`${at}-${name}-${index}`} from={at} durationInFrames={36}>
          <Audio src={staticFile(`audio/sfx/${name}.wav`)} volume={volume} />
        </Sequence>
      ))}

      {/* Every line's real measured clip, +12 frames so no final consonant is
          cut. Audio enters 4 frames after the subtitle/hard cut. */}
      {ALL_LINES.map((line) => (
        <Sequence
          key={line.id}
          from={line.fromFrame + 4}
          durationInFrames={(line.audioFrames ?? 90) + (line.tailBufferFrames ?? DEFAULT_TAIL_BUFFER)}
        >
          <Audio src={staticFile(`audio/tts/${line.id}.mp3`)} volume={1} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
