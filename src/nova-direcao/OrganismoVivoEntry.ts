import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {OrganismoVivo32s} from './OrganismoVivo32s';

const OrganismoVivoRoot: React.FC = () =>
  React.createElement(Composition, {
    id: 'OrganismoVivo32s',
    component: OrganismoVivo32s,
    durationInFrames: 900,
    fps: 30,
    width: 1080,
    height: 1920,
    defaultProps: {},
  });

registerRoot(OrganismoVivoRoot);
