import React, { useMemo } from 'react';
import { Scene3D } from './Scene3D.jsx';
import { createTableau } from './TableauDirector.js';

/** Stable director wrapper: Scene3D rebuilds its engine if the director
 *  function identity changes, so memoize per scene spec. */
export const TableauScene = ({ spec, durationFrames }) => {
  const director = useMemo(
    () => (renderer, { width, height }) => createTableau(renderer, { width, height, ...spec, durationFrames }),
    [spec, durationFrames],
  );
  return <Scene3D director={director} />;
};
