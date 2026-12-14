import React from 'react';
import {interpolate} from 'remotion';
import {AZUL_TECNICO, cicloFrame, clampOpt, pulso, VERDE_APROVADO} from '../tokens';
import {usarFrameCenaFase3 as useCurrentFrameFase3} from './contexto';

/**
 * Posição do cartão: centralizado no palco (margens simétricas de 160px),
 * dentro da safe zone (left >= 40, right <= 920, top >= 150) e sem faixa morta
 * à direita. Largura máxima compatível com a simetria: 1080 - 2*160 = 760.
 */
const CARD_LEFT = 160;
const CARD_TOP = 172;
const CARD_WIDTH = 760;
const CARD_HEIGHT = 596;

/** Alpha hexadecimal determinístico para brilho de borda (sem Math.random). */
const alphaHex = (valor: number): string =>
  Math.max(0, Math.min(255, Math.round(valor * 255)))
    .toString(16)
    .padStart(2, '0');

export interface Cartao3DProps {
  /** Cor de acento determinada pela valência da cena. */
  corAcento: string;
  /** Etiqueta curta no canto superior esquerdo. */
  rotulo: string;
  /** Etiqueta curta no canto superior direito. */
  indicador: string;
  /** Fechamento: brilho/borda pulsante + flutuação contínua determinística. */
  ehFechamento?: boolean;
}

/**
 * Card 3D tátil da Fase 3: perspectiva 1200px, micro-inclinação determinística
 * por frame, profundidade em camadas, borda superior iluminada e micro-elementos
 * de apoio (selos, ticks de medição e indicadores). Sem blur, sem aleatoriedade.
 */
export const Cartao3D: React.FC<Cartao3DProps> = ({
  corAcento,
  rotulo,
  indicador,
  ehFechamento = false,
}) => {
  const frame = useCurrentFrameFase3();
  const cicloX = cicloFrame(frame, 168);
  const cicloY = cicloFrame(frame, 214);
  const rotX = interpolate(cicloX, [0, 0.5, 1], [2.4, -1.8, 2.4], clampOpt);
  const rotY = interpolate(cicloY, [0, 0.5, 1], [-2.8, 2.2, -2.8], clampOpt);
  const respirar = interpolate(cicloFrame(frame, 96), [0, 0.5, 1], [1, 1.008, 1], clampOpt);
  const pulsoMicrometro = interpolate(cicloFrame(frame, 22), [0, 0.5, 1], [0.35, 1, 0.35], clampOpt);

  // Fechamento com vida: pulso de destaque na borda/brilho + leve flutuação
  // contínua. Tudo derivado de cicloFrame/pulso — 100% determinístico.
  const pulsoFechamento = ehFechamento ? pulso(frame, 66, 0.16, 0.52) : 0;
  const flutuarFechamento = ehFechamento
    ? interpolate(cicloFrame(frame, 132), [0, 0.5, 1], [0, -6, 0], clampOpt)
    : 0;
  const escalaFechamento = ehFechamento
    ? interpolate(cicloFrame(frame, 96), [0, 0.5, 1], [1, 1.005, 1], clampOpt)
    : 1;

  return (
    <div
      style={{
        position: 'absolute',
        left: CARD_LEFT,
        top: CARD_TOP,
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        perspective: 1200,
        pointerEvents: 'none',
      }}
    >
      {/* Camada de espessura (profundidade 2.5D) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 36,
          transform: `translateY(16px) scale(0.975)`,
          background: 'linear-gradient(160deg, rgba(15,23,42,0.16), rgba(29,78,255,0.10))',
          border: `1.5px solid ${corAcento}44`,
        }}
      />

      {/* Superfície principal com micro-inclinação determinística */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 36,
          transformStyle: 'preserve-3d',
          transform: `translateY(${flutuarFechamento}px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${respirar * escalaFechamento})`,
          background:
            'linear-gradient(158deg, rgba(255,255,255,0.97) 0%, rgba(233,241,253,0.95) 58%, rgba(219,232,251,0.94) 100%)',
          border: `1.5px solid ${ehFechamento ? `${corAcento}${alphaHex(pulsoFechamento)}` : 'rgba(37,99,235,0.24)'}`,
          borderTop: `5px solid ${corAcento}`,
          boxShadow: [
            'inset 0 2px 0 rgba(255,255,255,0.95)',
            '0 18px 30px rgba(15,23,42,0.10)',
            '0 44px 82px rgba(29,78,255,0.13)',
            `0 0 ${26 + Math.round(pulsoFechamento * 26)}px ${corAcento}${alphaHex(ehFechamento ? 0.14 + pulsoFechamento : 0.14)}`,
          ].join(', '),
        }}
      >
        {/* Faixa de luz superior */}
        <div
          style={{
            position: 'absolute',
            left: 38,
            right: 38,
            top: 12,
            height: 3,
            borderRadius: 3,
            background: `linear-gradient(90deg, transparent, ${corAcento}CC, transparent)`,
            opacity: 0.7,
          }}
        />
        {/* Régua de medição lateral (ticks determinísticos) */}
        {Array.from({length: 9}, (_, i) => (
          <div
            key={`tick-${i}`}
            style={{
              position: 'absolute',
              right: 14,
              top: 74 + i * 52,
              width: i % 2 === 0 ? 18 : 11,
              height: 2,
              borderRadius: 2,
              backgroundColor: i % 2 === 0 ? `${AZUL_TECNICO}80` : 'rgba(100,116,139,0.35)',
            }}
          />
        ))}
      </div>

      {/* Selo superior esquerdo */}
      <div
        style={{
          position: 'absolute',
          left: 30,
          top: 20,
          display: 'flex',
          alignItems: 'center',
          gap: 9,
          padding: '7px 16px',
          borderRadius: 999,
          backgroundColor: 'rgba(255,255,255,0.92)',
          border: `1.5px solid ${corAcento}66`,
          boxShadow: `0 6px 18px ${corAcento}22`,
        }}
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
          <path
            d="M5 12.5L9.5 17L19 7.5"
            stroke={VERDE_APROVADO}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span
          style={{
            color: '#0F172A',
            fontSize: 16,
            fontWeight: 900,
            letterSpacing: 2,
            textTransform: 'uppercase',
          }}
        >
          {rotulo}
        </span>
      </div>

      {/* Selo superior direito com micro-indicador animado */}
      <div
        style={{
          position: 'absolute',
          right: 30,
          top: 20,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '7px 16px',
          borderRadius: 999,
          backgroundColor: 'rgba(15,23,42,0.90)',
          border: `1.5px solid ${corAcento}88`,
        }}
      >
        <span
          style={{
            width: 9,
            height: 9,
            borderRadius: 999,
            backgroundColor: VERDE_APROVADO,
            opacity: pulsoMicrometro,
            boxShadow: `0 0 10px ${VERDE_APROVADO}`,
          }}
        />
        <span
          style={{
            color: '#FFFFFF',
            fontSize: 15,
            fontWeight: 800,
            letterSpacing: 1.8,
            textTransform: 'uppercase',
          }}
        >
          {indicador}
        </span>
      </div>

      {/* Micro-indicadores inferiores */}
      <div
        style={{
          position: 'absolute',
          left: 32,
          bottom: 16,
          display: 'flex',
          alignItems: 'center',
          gap: 7,
        }}
      >
        {[0, 1, 2].map((i) => (
          <span
            key={`dot-${i}`}
            style={{
              width: i === 0 ? 34 : 9,
              height: 9,
              borderRadius: 999,
              backgroundColor: i === 0 ? corAcento : `${AZUL_TECNICO}${i === 1 ? 'AA' : '55'}`,
              opacity: interpolate(cicloFrame(frame, 42 + i * 9), [0, 0.5, 1], [0.45, 1, 0.45], clampOpt),
            }}
          />
        ))}
      </div>
    </div>
  );
};
