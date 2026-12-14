import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {GanchoVisao6s} from './GanchoVisao6s';

const GanchoVisaoRoot: React.FC = () =>
  React.createElement(Composition, {
    id: 'GanchoVisao6s',
    component: GanchoVisao6s,
    durationInFrames: 180,
    fps: 30,
    width: 1080,
    height: 1920,
    defaultProps: {},
  });

registerRoot(GanchoVisaoRoot);
