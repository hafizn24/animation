import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Scene3D } from '../components/Scene3D.jsx';
import { SafeArea } from '../components/SafeArea.jsx';
import { Episode5Subtitles } from '../Episode5/components/Episode5Subtitles.jsx';
import { HookTitleE5 } from '../Episode5/components/HookTitleE5.jsx';
import { createMatchdayScene } from './scenes/matchScene.js';
import { ALL_LINES, FIRST_SCORE, FINAL_SCORE, HOOK, OUTRO, TOTAL_FRAMES } from './timings.js';

const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const GOLD = '#d8b26a';

const CUT_FRAMES = [45, 220, 435, 640, 850];

const CutFlash = () => {
  const frame = useCurrentFrame();
  const cut = CUT_FRAMES.find((at) => frame >= at && frame < at + 2);
  if (cut === undefined) return null;
  const opacity = 0.16 * (1 - (frame - cut) / 2);
  return <AbsoluteFill style={{ backgroundColor: `rgba(255,255,255,${opacity})`, pointerEvents: 'none' }} />;
};

const ScoreHud = ({ frame, score }) => {
  if (frame < score.fromFrame || frame > score.toFrame) return null;
  const opacity = interpolate(
    frame,
    [score.fromFrame, score.fromFrame + 12, score.toFrame - 12, score.toFrame],
    [0, 1, 1, 0],
    clampOpts,
  );
  return (
    <div style={{
      position: 'absolute', top: 74, left: 54, right: 180, opacity,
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
      <HookTitleE5 title={HOOK.title} pill={HOOK.pill} fromFrame={HOOK.fromFrame} toFrame={HOOK.toFrame} />
      <ScoreHud frame={frame} score={FIRST_SCORE} />
      <ScoreHud frame={frame} score={FINAL_SCORE} />
      <Episode5Subtitles lines={ALL_LINES} />
      <Sequence from={OUTRO.fromFrame} durationInFrames={OUTRO.durationFrames}>
        <EndCard />
      </Sequence>
      <Audio src={staticFile('audio/bgm/match.wav')} volume={bgmVolume} loop />
      <Sequence from={0} durationInFrames={36}>
        <Audio src={staticFile('audio/sfx/whistle.wav')} volume={0.9} />
      </Sequence>
      <Sequence from={220} durationInFrames={24}>
        <Audio src={staticFile('audio/sfx/whoosh.wav')} volume={0.55} />
      </Sequence>
      <Sequence from={435} durationInFrames={24}>
        <Audio src={staticFile('audio/sfx/kick.wav')} volume={0.8} />
      </Sequence>
      <Sequence from={600} durationInFrames={30}>
        <Audio src={staticFile('audio/sfx/net.wav')} volume={0.85} />
      </Sequence>
      <Sequence from={640} durationInFrames={24}>
        <Audio src={staticFile('audio/sfx/whoosh.wav')} volume={0.55} />
      </Sequence>
      <Sequence from={790} durationInFrames={30}>
        <Audio src={staticFile('audio/sfx/net.wav')} volume={0.85} />
      </Sequence>
      <Sequence from={850} durationInFrames={24}>
        <Audio src={staticFile('audio/sfx/whistle.wav')} volume={0.65} />
      </Sequence>
      <Sequence from={OUTRO.fromFrame} durationInFrames={30}>
        <Audio src={staticFile('audio/sfx/bass-hit.wav')} volume={0.55} />
      </Sequence>
      {ALL_LINES.map((line) => (
        <Sequence key={line.id} from={line.fromFrame} durationInFrames={line.toFrame - line.fromFrame + 6}>
          <Audio src={staticFile(`audio/tts/${line.id}.mp3`)} volume={1} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
