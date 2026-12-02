import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Scene3D } from '../components/Scene3D.jsx';
import { SafeArea } from '../components/SafeArea.jsx';
import { Episode5Subtitles } from '../Episode5/components/Episode5Subtitles.jsx';
import { cutFlashEnvelope, revealProgress } from '../presets/index.js';
import { createStadiumOpening, createStadiumMontage } from './scenes/stadiumScene.js';
import { createDressingRoomHalftime, createDressingRoomPostMatch } from './scenes/dressingRoomScene.js';
import { ALL_LINES, BEATS, FULL_TIME, SCORES, TOTAL_FRAMES } from './timings.js';

const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const GOLD = '#d8b26a';

/* Hard-cut flash envelope. Every cut is derived from BEATS in the audio
 * script, so the flashes stay locked to the measured TTS timeline. */
const CUT_FLASHES = [
  { at: BEATS.hookCut, peak: 0.16 }, { at: BEATS.touchline, peak: 0.1 },
  { at: BEATS.sceneTwo, peak: 0.16 }, { at: BEATS.gadingCloseUp, peak: 0.09 },
  { at: BEATS.sceneThree, peak: 0.14 }, { at: BEATS.rizalSpeak, peak: 0.09 },
  { at: BEATS.azamSpeak, peak: 0.11 }, { at: BEATS.coachSnap, peak: 0.12 },
  { at: BEATS.sceneFour, peak: 0.15 },
  { at: BEATS.sceneFour + 39, peak: 0.1 }, { at: BEATS.sceneFour + 76, peak: 0.1 },
  { at: BEATS.sceneFive, peak: 0.14 }, { at: BEATS.cardReveal, peak: 0.1 },
  { at: BEATS.cliffhanger, peak: 0.1 },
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

/* QA fix #5: top HUD sits at 280px — below the top 15% Shorts UI zone. */
const ScoreHud = ({ frame, score }) => {
  if (frame < score.fromFrame || frame > score.toFrame) return null;
  const fadeIn = interpolate(frame, [score.fromFrame, score.fromFrame + 8], [0, 1], clampOpts);
  const fadeOut = score.fadeOut === false
    ? 1
    : interpolate(frame, [score.toFrame - 10, score.toFrame], [1, 0], clampOpts);
  const opacity = Math.min(fadeIn, fadeOut);
  const reveal = revealProgress(frame, { fromFrame: score.fromFrame, durationFrames: 8 });
  const slide = (1 - reveal) * -60;
  return (
    <div style={{
      position: 'absolute', top: 280, left: 90, right: 200, opacity,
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
      <div style={{ fontSize: 48, fontWeight: 900, letterSpacing: 4 }}>{score.home} — {score.away}</div>
      <div style={{ textAlign: 'right' }}>
        <div style={{ color: GOLD, fontSize: 18, fontWeight: 800, letterSpacing: 1 }}>MENARA</div>
        <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>GADING FC</div>
      </div>
    </div>
  );
};

/* Brief full-time card for 1.5s once back inside the dressing room. */
const FullTimeHud = ({ frame }) => {
  if (frame < FULL_TIME.fromFrame || frame > FULL_TIME.toFrame) return null;
  const opacity = interpolate(
    frame,
    [FULL_TIME.fromFrame, FULL_TIME.fromFrame + 8, FULL_TIME.toFrame - 8, FULL_TIME.toFrame],
    [0, 1, 1, 0], clampOpts,
  );
  return (
    <div style={{
      position: 'absolute', top: 280, left: 90, right: 200, opacity,
      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24,
      padding: '16px 22px', borderRadius: 12,
      background: 'rgba(8,12,18,0.92)', border: `2px solid ${GOLD}`,
      color: '#fff', fontFamily: 'Arial, sans-serif',
    }}>
      <div style={{ color: GOLD, fontSize: 20, fontWeight: 800, letterSpacing: 3 }}>{FULL_TIME.brand}</div>
      <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: 1 }}>
        BULUH FC 1 — 2 MENARA GADING FC
      </div>
    </div>
  );
};

export const EPISODE_9_FRAMES = TOTAL_FRAMES;

export const Episode9Composition = () => {
  const frame = useCurrentFrame();
  const bgmVolume = interpolate(
    frame, [0, 15, TOTAL_FRAMES - 31, TOTAL_FRAMES - 5], [0, 0.14, 0.14, 0], clampOpts,
  );
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {/* Pitch → halftime dressing room → pitch montage → full-time dressing room. */}
      <Sequence from={0} durationInFrames={BEATS.sceneThree}>
        <Scene3D director={createStadiumOpening} />
      </Sequence>
      <Sequence from={BEATS.sceneThree} durationInFrames={BEATS.sceneFour - BEATS.sceneThree}>
        <Scene3D director={createDressingRoomHalftime} />
      </Sequence>
      <Sequence from={BEATS.sceneFour} durationInFrames={BEATS.sceneFive - BEATS.sceneFour}>
        <Scene3D director={createStadiumMontage} />
      </Sequence>
      <Sequence from={BEATS.sceneFive} durationInFrames={TOTAL_FRAMES - BEATS.sceneFive}>
        <Scene3D director={createDressingRoomPostMatch} />
      </Sequence>
      <SafeArea />
      <CutFlash />
      {/* QA fix #4: no opening title banner — frame 0 is the mid-intercept. */}
      {SCORES.map((score, index) => (
        <ScoreHud key={`${score.fromFrame}-${index}`} frame={frame} score={score} />
      ))}
      <FullTimeHud frame={frame} />
      {/* QA fix #5: subtitles lifted to the 380-430px safe band. */}
      <Episode5Subtitles lines={ALL_LINES} bottomPx={400} compact />
      {/* QA fix #6: no black end card — the last scene holds and hard-cuts out. */}
      <Audio src={staticFile('audio/bgm/match.wav')} volume={bgmVolume} loop />
      {/* Frame-0 pattern interrupt: crisp whistle + ball-thud on the pass lane. */}
      <Sequence from={0} durationInFrames={30}>
        <Audio src={staticFile('audio/sfx/whistle.wav')} volume={0.7} />
      </Sequence>
      <Sequence from={0} durationInFrames={36}>
        <Audio src={staticFile('audio/sfx/kick.wav')} volume={0.9} />
      </Sequence>
      <Sequence from={BEATS.interception} durationInFrames={36}>
        <Audio src={staticFile('audio/sfx/kick.wav')} volume={0.75} />
      </Sequence>
      {/* Match montage: kick → net → crowd on each scored goal, tightly synced
          to the HUD flips (834 → 872 → 910). */}
      {[
        [BEATS.gadingGoalOne - 6, 'kick', 0.5],
        [BEATS.gadingGoalOne, 'net', 0.8],
        [BEATS.gadingGoalOne, 'crowd-big', 0.45],
        [BEATS.buluhGoal - 6, 'kick', 0.7],
        [BEATS.buluhGoal, 'net', 0.85],
        [BEATS.buluhGoal, 'crowd-big', 0.5],
        [BEATS.gadingGoalTwo - 6, 'kick', 0.5],
        [BEATS.gadingGoalTwo, 'net', 0.85],
        [BEATS.gadingGoalTwo, 'crowd-big', 0.55],
        [BEATS.fullTime, 'whistle', 0.6],
      ].map(([at, name, vol]) => (
        <Sequence key={`${at}-${name}`} from={at} durationInFrames={36}>
          <Audio src={staticFile(`audio/sfx/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
      {ALL_LINES.map((line) => (
        <Sequence
          key={line.id}
          from={line.fromFrame + 4}
          durationInFrames={(line.audioFrames ?? 90) + 12}
        >
          <Audio src={staticFile(`audio/tts/${line.id}.mp3`)} volume={1} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
