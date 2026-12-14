import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';

// Padrao reutilizavel do canal para perguntas-gancho: aneis concentricos
// elipticos finos expandindo em loop deterministico por frame atras do texto,
// com halo radial central suave. Adulto e cinematografico, nunca neon.

const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const hexParaRgba = (hex: string, alpha: number): string => {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16) || 0;
  const g = parseInt(h.slice(2, 4), 16) || 0;
  const b = parseInt(h.slice(4, 6), 16) || 0;
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
};

export interface PulsoRadarPerguntaProps {
  /** Frame absoluto/logico a usar; padrao = frame atual do Remotion. */
  frame?: number;
  /** Diametro maximo (px) do anel externo no elemento pai. */
  tamanho?: number;
  /** Numero de aneis concentricos (3 a 4). */
  quantidade?: number;
  corPrimaria?: string;
  corSecundaria?: string;
  /** Opacidade maxima de um anel ao nascer (fica bem abaixo disso na pratica). */
  opacidadeMaxima?: number;
  /** Duracao completa de um ciclo de expansao, em frames. */
  periodo?: number;
}

export const PulsoRadarPergunta: React.FC<PulsoRadarPerguntaProps> = ({
  frame: frameProp,
  tamanho = 880,
  quantidade = 4,
  corPrimaria = '#22C55E',
  corSecundaria = '#2563EB',
  opacidadeMaxima = 0.32,
  periodo = 72,
}) => {
  const frameAtual = useCurrentFrame();
  const frame = frameProp ?? frameAtual;
  const n = Math.max(1, Math.min(6, Math.round(quantidade)));
  const haloPulso = 0.82 + Math.sin(frame * 0.045) * 0.18;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      {/* halo radial central suave */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: tamanho * 0.72,
          height: tamanho * 0.44,
          borderRadius: '50%',
          transform: `translate(-50%, -50%) scale(${haloPulso})`,
          background: `radial-gradient(ellipse at center, ${hexParaRgba(corPrimaria, 0.19)} 0%, ${hexParaRgba(corSecundaria, 0.1)} 48%, rgba(0,0,0,0) 72%)`,
        }}
      />
      {Array.from({length: n}, (_, i) => {
        const fase = ((frame + (i * periodo) / n) % periodo) / periodo;
        const diametro = tamanho * (0.34 + fase * 0.66);
        const altura = diametro * 0.6;
        const opacidade = (1 - fase) * opacidadeMaxima * interpolate(fase, [0, 0.12, 1], [0, 1, 1], CLAMP);
        const cor = i % 2 === 0 ? corPrimaria : corSecundaria;
        return (
          <div
            key={`pulso-${i}`}
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: diametro,
              height: altura,
              borderRadius: '50%',
              transform: 'translate(-50%, -50%)',
              border: `1.5px solid ${hexParaRgba(cor, opacidade)}`,
              boxShadow: `0 0 ${10 + fase * 14}px ${hexParaRgba(cor, opacidade * 0.35)}`,
            }}
          />
        );
      })}
    </div>
  );
};
