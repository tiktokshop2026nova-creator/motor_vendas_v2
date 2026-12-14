import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {clampOpt} from '../tokens';
import {converterPalavrasParaFrames, type TimestampWord, type WordFrame} from '../audio/sync';

export interface OndinhaVozProps {
  /** Palavras reais do timestamps (origem: pilotos/01_balanca_timestamps.json). */
  words: TimestampWord[];
  fps: number;
  cor?: string;
  /** Largura em px dentro da safe zone (168..912 por padrão). */
  largura?: number;
}

const passos = 48;
const altura = 26;
const meio = altura / 2;

/**
 * Ondinha Reativa à Voz — onda vetorial SVG na base do palco superior.
 * Amplitude e brilho crescem dentro de palavras faladas e relaxam nas pausas.
 * Nenhuma decodificação de áudio: apenas interpolate/Math.sin sobre frames.
 */
export const OndinhaVoz: React.FC<OndinhaVozProps> = ({
  words,
  fps,
  cor = '#00E660',
  largura = 744,
}) => {
  const frame = useCurrentFrame();
  const frames = React.useMemo(
    () => converterPalavrasParaFrames(words, fps),
    [words, fps],
  );

  let ativa: WordFrame | undefined;
  for (const w of frames) {
    if (frame >= w.startFrame && frame < w.endFrame) {
      ativa = w;
      break;
    }
  }

  let alvo = 0.3;
  if (ativa) {
    const ataque = interpolate(
      frame,
      [ativa.startFrame, ativa.startFrame + 3],
      [0.45, 1],
      clampOpt,
    );
    const soltura = interpolate(
      frame,
      [ativa.endFrame - 3, ativa.endFrame],
      [1, 0.55],
      clampOpt,
    );
    alvo = Math.min(ataque, soltura);
  } else {
    for (const w of frames) {
      if (w.startFrame > frame) {
        alvo = interpolate(
          frame,
          [w.startFrame - 4, w.startFrame],
          [0.3, 0.9],
          clampOpt,
        );
        break;
      }
    }
  }

  const amplitude = 0.32 + alvo * 0.68;
  const brilho = 0.4 + alvo * 0.6;
  let caminho = `M 0 ${meio}`;
  for (let i = 0; i <= passos; i++) {
    const x = (i / passos) * largura;
    const fase = frame * 0.2 + i * 0.42;
    const borda = i === 0 || i === passos ? 0.18 : 1;
    const amp = amplitude * 9.2 * borda;
    const y = meio + Math.sin(fase) * amp + Math.sin(fase * 0.53) * amp * 0.32;
    caminho += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
  }

  return (
    <div
      style={{
        position: 'absolute',
        left: 168,
        top: 770,
        width: largura,
        height: altura,
        pointerEvents: 'none',
      }}
    >
      <svg width={largura} height={altura} viewBox={`0 0 ${largura} ${altura}`}>
        <line
          x1={0}
          y1={meio}
          x2={largura}
          y2={meio}
          stroke={cor}
          strokeOpacity={0.18}
          strokeWidth={1}
        />
        <path
          d={caminho}
          fill="none"
          stroke={cor}
          strokeOpacity={0.22 * brilho}
          strokeWidth={7}
          strokeLinecap="round"
        />
        <path
          d={caminho}
          fill="none"
          stroke={cor}
          strokeOpacity={brilho}
          strokeWidth={2.4}
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};
