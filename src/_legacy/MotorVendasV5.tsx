import React from 'react';
import { AbsoluteFill, Sequence, useVideoConfig, useCurrentFrame, interpolate, OffthreadVideo, staticFile, Loop } from 'remotion';
import { WIDGET_REGISTRY } from '../registry/widgets';
import type { MotorVendasV2Config } from './schema-types';

export const MotorVendasV5: React.FC<MotorVendasV2Config> = ({ videoSrc, rulerLabel, callout, scenes }) => {
  const { fps, width, height } = useVideoConfig();
  const frame = useCurrentFrame();
  const barW = interpolate(frame, [0, 360], [0, 1008], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ width, height, backgroundColor: '#F3F6FA', fontFamily: "'Segoe UI', sans-serif" }}>
      <div style={{ position: 'relative', height: 800, padding: '220px 48px 24px', display: 'flex', flexDirection: 'column', zIndex: 2 }}>
        {scenes.map((scene, i) => (
          <Sequence key={`${scene.widget}-${i}`} from={scene.startFrame} durationInFrames={scene.durationInFrames}>
            {React.createElement(WIDGET_REGISTRY[scene.widget as keyof typeof WIDGET_REGISTRY], { valence: scene.valence, energy: scene.energy, ...scene.props })}
          </Sequence>
        ))}
      </div>
      <div style={{ position: 'absolute', top: 800, width: 1080, height: 100, background: '#F3F6FA', zIndex: 30, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ position: 'absolute', left: 36, width: 1008, height: 16, borderRadius: 8, background: 'rgba(0,0,0,0.1)' }} />
        <div style={{ position: 'absolute', left: 36, width: barW, height: 16, borderRadius: 8, background: 'linear-gradient(90deg, #1D4EFF, #00E660)', boxShadow: '0 0 22px #00E660' }} />
        <div style={{ position: 'absolute', bottom: -22, backgroundColor: '#0F172A', border: '2px solid #00E660', borderRadius: 999, padding: '8px 28px', color: '#FFF', fontWeight: 800, fontSize: 24 }}>
          {rulerLabel}
        </div>
      </div>
      <div style={{ position: 'absolute', top: 900, width: 1080, height: 1020, overflow: 'hidden' }}>
        <Loop durationInFrames={360}>
          <OffthreadVideo src={staticFile('v5_bottom.mp4')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 35%' }} muted />
        </Loop>
      </div>
    </AbsoluteFill>
  );
};