import React from 'react';
import { Composition } from 'remotion';
import { Episode15Composition, EPISODE_15_FRAMES } from './Episode15/Episode15Composition.jsx';
import { Episode14Composition, EPISODE_14_FRAMES } from './Episode14/Episode14Composition.jsx';
import { Episode13Composition, EPISODE_13_FRAMES } from './Episode13/Episode13Composition.jsx';

export const RemotionRoot = () => (
  <>
    <Composition
      id="Episode13"
      component={Episode13Composition}
      durationInFrames={EPISODE_13_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Episode14"
      component={Episode14Composition}
      durationInFrames={EPISODE_14_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Episode15"
      component={Episode15Composition}
      durationInFrames={EPISODE_15_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
  </>
);
