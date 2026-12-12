import React from 'react';
import { Composition } from 'remotion';
import { Episode22Composition, EPISODE_22_FRAMES } from './Episode22/Episode22Composition.jsx';
import { Episode21Composition, EPISODE_21_FRAMES } from './Episode21/Episode21Composition.jsx';
import { Episode20Composition, EPISODE_20_FRAMES } from './Episode20/Episode20Composition.jsx';
import { Episode19Composition, EPISODE_19_FRAMES } from './Episode19/Episode19Composition.jsx';
import { Episode18Composition, EPISODE_18_FRAMES } from './Episode18/Episode18Composition.jsx';
import { Episode17Composition, EPISODE_17_FRAMES } from './Episode17/Episode17Composition.jsx';
import { Episode16Composition, EPISODE_16_FRAMES } from './Episode16/Episode16Composition.jsx';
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
    <Composition
      id="Episode16"
      component={Episode16Composition}
      durationInFrames={EPISODE_16_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Episode17"
      component={Episode17Composition}
      durationInFrames={EPISODE_17_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Episode18"
      component={Episode18Composition}
      durationInFrames={EPISODE_18_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Episode19"
      component={Episode19Composition}
      durationInFrames={EPISODE_19_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Episode20"
      component={Episode20Composition}
      durationInFrames={EPISODE_20_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Episode21"
      component={Episode21Composition}
      durationInFrames={EPISODE_21_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Episode22"
      component={Episode22Composition}
      durationInFrames={EPISODE_22_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
  </>
);
