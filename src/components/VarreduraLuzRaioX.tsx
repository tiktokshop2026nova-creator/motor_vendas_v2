import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';

// Padrao reutilizavel do canal: feixe de luz Raio-X suave varrendo a largura
// de um card/janela periodicamente, com rastro macio. Overlay que nao bloqueia
// leitura nem captura de ponteiro. Deterministico por frame.

const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const hexParaRgba = (hex: string, alpha: number): string => {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16) || 0;
  const g = parseInt(h.slice(2, 4), 16) || 0;
  const b = parseInt(h.slice(4, 6), 16) || 0;
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
};

export interface VarreduraLuzRaioXProps {
  /** Frame logico a usar; padrao = frame atual do Remotion. */
  frame?: number;
  /** Frame logico em que a primeira varredura comeca. */
  inicio?: number;
  /** Periodo entre varreduras, em frames. */
  periodo?: number;
  /** Duracao de cada travessia, em frames. */
  duracaoVarredura?: number;
  /** Cor principal do feixe (hex). */
  cor?: string;
  /** Opacidade de pico do nucleo do feixe (0.08 -> 0.18 -> 0.08). */
  opacidadeMaxima?: number;
  /** Raio dos cantos para acompanhar o card pai. */
  raio?: number;
  /** false = uma unica travessia e nunca mais. */
  repetir?: boolean;
}

export const VarreduraLuzRaioX: React.FC<VarreduraLuzRaioXProps> = ({
  frame: frameProp,
  inicio = 0,
  periodo = 90,
  duracaoVarredura = 36,
  cor = '#67E8F9',
  opacidadeMaxima = 0.18,
  raio = 26,
  repetir = true,
}) => {
  const frameAtual = useCurrentFrame();
  const frame = frameProp ?? frameAtual;
  const local = frame - inicio;
  const ciclo = repetir ? ((local % periodo) + periodo) % periodo : local;
  const ativa = local >= 0 && ciclo <= duracaoVarredura;
  const p = ativa
    ? interpolate(ciclo, [0, duracaoVarredura], [0, 1], {...CLAMP, easing: Easing.inOut(Easing.cubic)})
    : 0;
  const envelope = ativa ? Math.sin(p * Math.PI) : 0;
  const x = -45 + p * 190;
  const pico = Math.max(0.08, Math.min(opacidadeMaxima, 0.08 + envelope * (opacidadeMaxima - 0.08)));
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        borderRadius: raio,
        pointerEvents: 'none',
        opacity: ativa ? 1 : 0,
      }}
    >
      {/* rastro macio atras do nucleo */}
      <div
        style={{
          position: 'absolute',
          left: `${x - 18}%`,
          top: '-25%',
          width: '34%',
          height: '150%',
          transform: 'skewX(-16deg)',
          background: `linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,${pico * 0.45}) 38%, ${hexParaRgba(cor, pico * 0.8)} 62%, rgba(255,255,255,${pico * 0.35}) 82%, rgba(255,255,255,0) 100%)`,
          opacity: envelope * 0.85,
        }}
      />
      {/* nucleo luminoso fino */}
      <div
        style={{
          position: 'absolute',
          left: `${x}%`,
          top: '-25%',
          width: '16%',
          height: '150%',
          transform: 'skewX(-16deg)',
          background: `linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,${pico * 0.7}) 42%, rgba(255,255,255,${pico}) 55%, rgba(255,255,255,0) 100%)`,
        }}
      />
    </div>
  );
};
