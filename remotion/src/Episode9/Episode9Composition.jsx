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

/* Hard-cut flash envelope for every cut, including the four sequence
 * boundaries (410 pitch→dressing room, 782 dressing room→pitch,
 * 873 pitch→dressing room) and the interior shot-reverse-shot cuts. */
const CUT_FLASHES = [
  { at: 45, peak: 0.16 }, { at: 119, peak: 0.1 }, { at: 208, peak: 0.16 },
  { at: 315, peak: 0.09 }, { at: 410, peak: 0.14 }, { at: 507, peak: 0.09 },
  { at: 625, peak: 0.11 }, { at: 694, peak: 0.12 }, { at: 782, peak: 0.15 },
  { at: 806, peak: 0.1 }, { at: 826, peak: 0.1 }, { at: 873, peak: 0.14 },
  { at: 957, peak: 0.1 }, { at: 1038, peak: 0.1 },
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
  const bgmVolume = interpolate(frame, [0, 15, 1100, 1126], [0, 0.14, 0.14, 0], clampOpts);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {/* QA fix #2: pitch → dressing room → pitch montage → dressing room. */}
      <Sequence from={0} durationInFrames={410}>
        <Scene3D director={createStadiumOpening} />
      </Sequence>
      <Sequence from={410} durationInFrames={372}>
        <Scene3D director={createDressingRoomHalftime} />
      </Sequence>
      <Sequence from={782} durationInFrames={91}>
        <Scene3D director={createStadiumMontage} />
      </Sequence>
      <Sequence from={873} durationInFrames={TOTAL_FRAMES - 873}>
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
      <Sequence from={12} durationInFrames={36}>
        <Audio src={staticFile('audio/sfx/kick.wav')} volume={0.75} />
      </Sequence>
      {/* Match montage: kick → net → crowd on each scored goal, tightly synced
          to the HUD flips (792 → 818 → 850). */}
      {[
        [786, 'kick', 0.5],
        [792, 'net', 0.8],
        [792, 'crowd-big', 0.45],
        [812, 'kick', 0.7],
        [818, 'net', 0.85],
        [818, 'crowd-big', 0.5],
        [844, 'kick', 0.5],
        [850, 'net', 0.85],
        [850, 'crowd-big', 0.55],
        [BEATS.finalWhistle, 'whistle', 0.6],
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
