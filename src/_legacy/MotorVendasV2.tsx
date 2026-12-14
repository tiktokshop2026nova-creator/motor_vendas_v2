import React from 'react';
import {Audio, Sequence, staticFile, useVideoConfig} from 'remotion';
import { Shell5050 } from '../shell/Shell5050';
import { WIDGET_REGISTRY } from '../registry/widgets';
import type { MotorVendasV2Config } from './schema-types';

/**
 * MotorVendasV2 — Orquestrador Dinâmico
 * Mantém o layout estruturado: Topo (widgets), Régua, Vídeo inferior.
 */
export const MotorVendasV2: React.FC<MotorVendasV2Config> = ({
  videoSrc,
  rulerLabel,
  callout,
  scenes,
}) => {
  const { fps, width, height } = useVideoConfig();

  return (
    <>
      <Audio src={staticFile('pilotos/01_balanca_audio.mp3')} />
      <Shell5050
        videoSrc={videoSrc}
        rulerLabel={rulerLabel}
        callout={callout}
        width={width}
        height={height}
      >
        {scenes.map((scene, i) => (
          <Sequence
            key={`${scene.widget}-${i}`}
            from={scene.startFrame}
            durationInFrames={scene.durationInFrames}
          >
            {React.createElement(WIDGET_REGISTRY[scene.widget as keyof typeof WIDGET_REGISTRY], {
              valence: scene.valence,
              energy: scene.energy,
              ...scene.props,
            })}
          </Sequence>
        ))}
      </Shell5050>
    </>
  );
};