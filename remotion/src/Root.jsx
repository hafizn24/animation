import React from 'react';
import { Episode1Composition, EPISODE_1_FRAMES } from './Episode1/Episode1Composition.jsx';
import { AbsoluteFill, Composition } from 'remotion';

// Season 2 starts empty. `npm run episode -- new 1 --title "..."` adds one
// <Composition> block here for each episode it scaffolds. The placeholder keeps
// `npm --prefix remotion run studio` working before the first episode exists.
const Placeholder = () => <AbsoluteFill style={{ backgroundColor: '#000' }} />;

export const RemotionRoot = () => (
  <>
    <Composition
      id="Placeholder"
      component={Placeholder}
      durationInFrames={30}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Episode1"
      component={Episode1Composition}
      durationInFrames={EPISODE_1_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
  </>
);
