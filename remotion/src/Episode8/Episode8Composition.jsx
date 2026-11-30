import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Scene3D } from '../components/Scene3D.jsx';
import { SafeArea } from '../components/SafeArea.jsx';
import { Episode5Subtitles } from '../Episode5/components/Episode5Subtitles.jsx';
import { HookTitleE5 } from '../Episode5/components/HookTitleE5.jsx';
import { revealProgress } from '../presets/index.js';
import { createMatchdayScene, cutFlashOpacity } from './scenes/matchScene.js';
import { ALL_LINES, FIRST_SCORE, FINAL_SCORE, HOOK, OUTRO, TOTAL_FRAMES } from './timings.js';

const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const GOLD = '#d8b26a';

const CutFlash = () => {
  const frame = useCurrentFrame();
  const opacity = cutFlashOpacity(frame);
  if (opacity <= 0.001) return null;
  return <AbsoluteFill style={{ backgroundColor: `rgba(255,255,255,${opacity})`, pointerEvents: 'none' }} />;
};

const ScoreHud = ({ frame, score }) => {
  if (frame < score.fromFrame || frame > score.toFrame) return null;
  // Fades in on the goal beat. The first score never fades out — it is
  // replaced outright by the next one so the board never blinks mid-goal.
  const fadeIn = interpolate(frame, [score.fromFrame, score.fromFrame + 8], [0, 1], clampOpts);
  const fadeOut = score.fadeOut === false
    ? 1
    : interpolate(frame, [score.toFrame - 10, score.toFrame], [1, 0], clampOpts);
  const opacity = Math.min(fadeIn, fadeOut);
  // Snaps in on the goal beat rather than dissolving.
  const reveal = revealProgress(frame, { fromFrame: score.fromFrame, durationFrames: 8 });
  const slide = (1 - reveal) * -60;
  return (
    <div style={{
      position: 'absolute', top: 74, left: 54, right: 180, opacity,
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
        <div style={{ color: GOLD, fontSize: 18, fontWeight: 800, letterSpacing: 1 }}>HARIMAU</div>
        <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>LEMBAH FC</div>
      </div>
    </div>
  );
};

const EndCard = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 30, 66, 72], [1, 1, 1, 0], clampOpts);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ opacity, textAlign: 'center', fontFamily: 'Georgia, serif' }}>
        <div style={{ fontSize: 64, fontWeight: 700, color: '#fff', letterSpacing: 2 }}>Buluh FC</div>
        <div style={{ width: 240, height: 3, backgroundColor: GOLD, margin: '20px auto' }} />
        <div style={{ fontSize: 34, color: GOLD, letterSpacing: 4, fontWeight: 700 }}>EPISOD 8</div>
      </div>
    </AbsoluteFill>
  );
};

export const EPISODE_8_FRAMES = TOTAL_FRAMES;

export const Episode8Composition = () => {
  const frame = useCurrentFrame();
  const bgmVolume = frame < OUTRO.fromFrame
    ? Math.min(interpolate(frame, [0, 15], [0, 1], clampOpts), 0.14)
    : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <Sequence from={0} durationInFrames={OUTRO.fromFrame}>
        <Scene3D director={createMatchdayScene} />
      </Sequence>
      <SafeArea />
      <CutFlash />
      <HookTitleE5 title={HOOK.title} pill={HOOK.pill} fromFrame={HOOK.fromFrame} toFrame={HOOK.toFrame} centered immediate titleSize={54} />
      <ScoreHud frame={frame} score={FIRST_SCORE} />
      <ScoreHud frame={frame} score={FINAL_SCORE} />
      <Episode5Subtitles lines={ALL_LINES} bottomPx={158} compact />
      <Sequence from={OUTRO.fromFrame} durationInFrames={OUTRO.durationFrames}>
        <EndCard />
      </Sequence>
      <Audio src={staticFile('audio/bgm/match.wav')} volume={bgmVolume} loop />
      {/* Frame-0 transient for the pattern interrupt. */}
      <Sequence from={0} durationInFrames={36}>
        <Audio src={staticFile('audio/sfx/whistle.wav')} volume={0.9} />
      </Sequence>
      {/* One whoosh per hard scene cut; kicks/net land on the goal beats.
          Goal SFX sit under the narration tail, never on a dialogue onset.
          Whooshes land ~8 frames BEFORE the cut so the transient never masks
          the first syllable, and are mixed low (<=0.12) so they texture the
          cut instead of stamping on it. */}
      {[
        [45, 'whoosh', 0.12],
        [202, 'whoosh', 0.12],
        [347, 'whoosh', 0.1],
        [450, 'whoosh', 0.12],
        [512, 'whoosh', 0.1],
        [590, 'kick', 0.62],
        [612, 'net', 0.8],
        [612, 'crowd-big', 0.42],
        [620, 'whoosh', 0.12],
        [748, 'whoosh', 0.12],
        [808, 'kick', 0.35],
        [840, 'kick', 0.75],
        [854, 'net', 0.85],
        [854, 'crowd-big', 0.5],
        [892, 'whoosh', 0.1],
        [1033, 'whoosh', 0.1],
        [1131, 'whoosh', 0.1],
        [1243, 'whistle', 0.5],
      ].map(([at, name, vol]) => (
        <Sequence key={`${at}-${name}`} from={at} durationInFrames={36}>
          <Audio src={staticFile(`audio/sfx/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
      <Sequence from={OUTRO.fromFrame} durationInFrames={30}>
        <Audio src={staticFile('audio/sfx/bass-hit.wav')} volume={0.5} />
      </Sequence>
      {ALL_LINES.map((line) => (
        <Sequence
          key={line.id}
          from={line.fromFrame}
          durationInFrames={(line.audioFrames ?? 90) + 12}
        >
          <Audio src={staticFile(`audio/tts/${line.id}.mp3`)} volume={1} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
