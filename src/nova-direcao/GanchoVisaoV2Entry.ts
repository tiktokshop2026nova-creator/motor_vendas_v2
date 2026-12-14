import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {GanchoVisao6sV2} from './GanchoVisao6sV2';

const GanchoVisaoV2Root: React.FC = () =>
  React.createElement(Composition, {
    id: 'GanchoVisao6sV2',
    component: GanchoVisao6sV2,
    durationInFrames: 180,
    fps: 30,
    width: 1080,
    height: 1920,
    defaultProps: {},
  });

registerRoot(GanchoVisaoV2Root);
