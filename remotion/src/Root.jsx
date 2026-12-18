import React from 'react';
import { Episode20Composition, EPISODE_20_FRAMES } from './Episode20/Episode20Composition.jsx';
import { Episode19Composition, EPISODE_19_FRAMES } from './Episode19/Episode19Composition.jsx';
import { Episode18Composition, EPISODE_18_FRAMES } from './Episode18/Episode18Composition.jsx';
import { Episode17Composition, EPISODE_17_FRAMES } from './Episode17/Episode17Composition.jsx';
import { Episode16Composition, EPISODE_16_FRAMES } from './Episode16/Episode16Composition.jsx';
import { Episode15Composition, EPISODE_15_FRAMES } from './Episode15/Episode15Composition.jsx';
import { Episode14Composition, EPISODE_14_FRAMES } from './Episode14/Episode14Composition.jsx';
import { Episode13Composition, EPISODE_13_FRAMES } from './Episode13/Episode13Composition.jsx';
import { Episode12Composition, EPISODE_12_FRAMES } from './Episode12/Episode12Composition.jsx';
import { Episode11Composition, EPISODE_11_FRAMES } from './Episode11/Episode11Composition.jsx';
import { Episode10Composition, EPISODE_10_FRAMES } from './Episode10/Episode10Composition.jsx';
import { Episode9Composition, EPISODE_9_FRAMES } from './Episode9/Episode9Composition.jsx';
import { Episode8Composition, EPISODE_8_FRAMES } from './Episode8/Episode8Composition.jsx';
import { Episode7Composition, EPISODE_7_FRAMES } from './Episode7/Episode7Composition.jsx';
import { Episode6Composition, EPISODE_6_FRAMES } from './Episode6/Episode6Composition.jsx';
import { Episode5Composition, EPISODE_5_FRAMES } from './Episode5/Episode5Composition.jsx';
import { Episode4Composition, EPISODE_4_FRAMES } from './Episode4/Episode4Composition.jsx';
import { Episode3Composition, EPISODE_3_FRAMES } from './Episode3/Episode3Composition.jsx';
import { Episode2Composition, EPISODE_2_FRAMES } from './Episode2/Episode2Composition.jsx';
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
    <Composition
      id="Episode2"
      component={Episode2Composition}
      durationInFrames={EPISODE_2_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Episode3"
      component={Episode3Composition}
      durationInFrames={EPISODE_3_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Episode4"
      component={Episode4Composition}
      durationInFrames={EPISODE_4_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Episode5"
      component={Episode5Composition}
      durationInFrames={EPISODE_5_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Episode6"
      component={Episode6Composition}
      durationInFrames={EPISODE_6_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Episode7"
      component={Episode7Composition}
      durationInFrames={EPISODE_7_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Episode8"
      component={Episode8Composition}
      durationInFrames={EPISODE_8_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Episode9"
      component={Episode9Composition}
      durationInFrames={EPISODE_9_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Episode10"
      component={Episode10Composition}
      durationInFrames={EPISODE_10_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Episode11"
      component={Episode11Composition}
      durationInFrames={EPISODE_11_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Episode12"
      component={Episode12Composition}
      durationInFrames={EPISODE_12_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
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
  </>
);
