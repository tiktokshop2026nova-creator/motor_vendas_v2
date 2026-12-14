import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {cicloFrame, clampOpt, pulso, SPRING_CARD} from '../tokens';
import {Fase3Context, usarFrameCenaFase3} from '../fase3/contexto';
import type {AtmosferaCinema} from './PalcoVivo3D';

export interface Janela3DProps {
  corAcento: string;
  rotulo: string;
  indicador: string;
  atmosfera: AtmosferaCinema;
  ehFechamento?: boolean;
  /** Chips satélites em profundidade (máximo 2). */
  satelites?: string[];
}

const alphaHex = (valor: number): string =>
  Math.max(0, Math.min(255, Math.round(valor * 255)))
    .toString(16)
    .padStart(2, '0');

/**
 * Janela 3D translúcida (glassmorphism sem backdropFilter): perspectiva 1200px,
 * rotação lateral alternada, borda especular, sombra profunda, entrada com
 * spring e janelas satélites deslocadas em Z com delay de 6–10 frames.
 */
export const Janela3D: React.FC<Janela3DProps> = ({
  corAcento,
  rotulo,
  indicador,
  atmosfera,
  ehFechamento = false,
  satelites = [],
}) => {
  const cenaFrame = usarFrameCenaFase3();
  const ctx = React.useContext(Fase3Context);
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const entradaFrame = Math.max(0, cenaFrame + ctx.overlapIn);
  const entrada = spring({frame: entradaFrame, fps, config: SPRING_CARD});
  const translacao = (1 - entrada) * 34;
  const escala = 0.94 + entrada * 0.06;

  const rotY = interpolate(cicloFrame(cenaFrame, 176), [0, 0.5, 1], [-5, 5, -5], clampOpt);
  const rotX = interpolate(cicloFrame(cenaFrame, 218), [0, 0.5, 1], [1.6, -1.2, 1.6], clampOpt);
  const respirar = interpolate(cicloFrame(cenaFrame, 96), [0, 0.5, 1], [1, 1.006, 1], clampOpt);
  const pulsoBorda = ehFechamento ? pulso(frame, 66, 0.16, 0.72) : 0.22;
  const flutuar = ehFechamento
    ? interpolate(cicloFrame(cenaFrame, 132), [0, 0.5, 1], [0, -6, 0], clampOpt)
    : 0;

  const vidro =
    atmosfera === 'claro'
      ? 'linear-gradient(158deg, rgba(255,255,255,0.92) 0%, rgba(232,241,255,0.86) 58%, rgba(215,231,252,0.84) 100%)'
      : 'linear-gradient(158deg, rgba(250,252,255,0.90) 0%, rgba(226,237,255,0.82) 58%, rgba(207,225,250,0.80) 100%)';

  const chips = satelites.slice(0, 2).map((texto, i) => {
    const saida = spring({
      frame: Math.max(0, entradaFrame - (6 + i * 4)),
      fps,
      config: SPRING_CARD,
    });
    const desloc = (1 - saida) * (i === 0 ? -12 : 12);
    return (
      <div
        key={`sat-${i}`}
        style={{
          position: 'absolute',
          left: i === 0 ? 24 : undefined,
          right: i === 1 ? 24 : undefined,
          top: i === 0 ? 118 : 462,
          padding: '9px 16px',
          borderRadius: 14,
          backgroundColor: 'rgba(9,17,34,0.88)',
          border: `1.5px solid ${corAcento}AA`,
          color: '#FFFFFF',
          fontFamily: "'Inter', 'Montserrat', 'Segoe UI', Arial, sans-serif",
          fontSize: 15,
          fontWeight: 900,
          letterSpacing: 1.2,
          whiteSpace: 'nowrap',
          boxShadow: `0 14px 30px rgba(3,10,24,0.45), 0 0 18px ${corAcento}55`,
          opacity: saida,
          transform: `translate3d(${desloc}px, ${(1 - saida) * 12}px, ${44 + i * 26}px) rotateY(${i === 0 ? 8 : -8}deg)`,
        }}
      >
        {texto}
      </div>
    );
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: 160,
        top: 172,
        width: 760,
        height: 596,
        perspective: 1200,
        pointerEvents: 'none',
      }}
    >
      {/* Espessura da janela (camada de profundidade 2.5D). */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 34,
          transform: 'translateY(18px) scale(0.972)',
          background: 'linear-gradient(160deg, rgba(3,10,24,0.5), rgba(29,78,255,0.24))',
          border: `1.5px solid ${corAcento}55`,
        }}
      />

      {/* Superfície de vidro com micro-inclinação determinística. */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 34,
          transformStyle: 'preserve-3d',
          transform: `translateY(${translacao + flutuar}px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${escala * respirar})`,
          background: vidro,
          border: `1.5px solid ${corAcento}${alphaHex(0.35 + pulsoBorda * 0.5)}`,
          borderTop: `5px solid ${corAcento}`,
          boxShadow: [
            'inset 0 2px 0 rgba(255,255,255,0.96)',
            'inset 0 -18px 40px rgba(29,78,255,0.08)',
            '0 26px 58px rgba(3,10,24,0.42)',
            `0 0 ${24 + Math.round(pulsoBorda * 30)}px ${corAcento}${alphaHex(0.16 + pulsoBorda * 0.4)}`,
          ].join(', '),
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 40,
            right: 40,
            top: 12,
            height: 3,
            borderRadius: 3,
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.98), transparent)',
            opacity: 0.85,
          }}
        />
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
              backgroundColor: i % 2 === 0 ? '#1D4EFFAA' : 'rgba(100,116,139,0.35)',
            }}
          />
        ))}
      </div>

      {/* Janelas satélites acima do vidro (contraste preservado). */}
      {chips}

      {/* Selo superior esquerdo. */}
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
          backgroundColor: 'rgba(255,255,255,0.9)',
          border: `1.5px solid ${corAcento}66`,
          boxShadow: `0 6px 18px ${corAcento}22`,
        }}
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
          <path
            d="M5 12.5L9.5 17L19 7.5"
            stroke="#00B84C"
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

      {/* Selo superior direito (PASSO FINAL no fechamento). */}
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
          backgroundColor: 'rgba(10,18,36,0.92)',
          border: `1.5px solid ${corAcento}88`,
        }}
      >
        <span
          style={{
            width: 9,
            height: 9,
            borderRadius: 999,
            backgroundColor: '#00E660',
            opacity: 0.5 + pulsoBorda * 0.5,
            boxShadow: '0 0 10px #00E660',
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

      <div style={{position: 'absolute', left: 32, bottom: 16, display: 'flex', gap: 7}}>
        {[0, 1, 2].map((i) => (
          <span
            key={`dot-${i}`}
            style={{
              width: i === 0 ? 34 : 9,
              height: 9,
              borderRadius: 999,
              backgroundColor: i === 0 ? corAcento : i === 1 ? '#1D4EFFAA' : '#1D4EFF55',
              opacity: interpolate(
                cicloFrame(frame, 42 + i * 9),
                [0, 0.5, 1],
                [0.45, 1, 0.45],
                clampOpt,
              ),
            }}
          />
        ))}
      </div>
    </div>
  );
};
