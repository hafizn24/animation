import React from 'react';
import { Audio, interpolate, useCurrentFrame } from 'remotion';

export const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
/** ponytail: single -1dB-ish master trim (Ep12 measured peak 0.0dBTP). Upgrade path: bus limiter. */
export const MASTER_GAIN = 0.89;

/** One V.O. clip inside its Sequence; 60ms fade-out so the last syllable never clips. */
export const VoiceLine = ({ src, endFrame }) => {
  const frame = useCurrentFrame();
  const volume = interpolate(frame, [endFrame - 2, endFrame], [1, 0], clampOpts) * MASTER_GAIN;
  return <Audio src={src} volume={volume} />;
};

/** Looping BGM bed over [from,to) global frames, ducked while narration plays
 *  and pulled almost silent inside `silences` (pre-goal tension drop). */
export const Bed = ({ src, from, to, baseVolume, lines = [], duckTo = 0.45, silences = [] }) => {
  const frame = useCurrentFrame();
  if (frame < from || frame >= to) return null;
  const talking = lines.some((l) => frame >= l.fromFrame && frame < l.toFrame);
  const silent = silences.some((s) => frame >= s.from && frame < s.to);
  const rampIn = interpolate(frame, [from, from + 15], [0, 1], clampOpts);
  const rampOut = interpolate(frame, [to - 15, to], [1, 0], clampOpts);
  const volume = baseVolume * rampIn * rampOut * (talking ? duckTo : 1)
    * (silent ? 0.12 : 1) * MASTER_GAIN;
  return <Audio src={src} volume={volume} loop />;
};
