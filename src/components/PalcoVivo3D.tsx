import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {cicloFrame, clampOpt} from '../tokens';
import type {TomLuzVivo} from '../fase3/PalcoVivo';

/** Atmosfera por cena — quebra a monotonia do palco claro/estéril. */
export type AtmosferaCinema = 'escuro' | 'claro' | 'tecnico';

/**
 * Dor/alerta/fechamento recebem palco escuro profundo; gráficos e explicações
 * recebem palco claro ou azul-escuro técnico (alta intensidade preservada).
 */
export const atmosferaPorTipo = (tipo: string): AtmosferaCinema => {
  switch (tipo) {
    case 'AlertaEditorial':
    case 'BarraQuebrada':
    case 'GradeSemanalCarimbo':
    case 'FechamentoCTA':
      return 'escuro';
    case 'OsciladorNivel':
    case 'ViradaProduto':
    case 'MicroBeatsSequencia':
      return 'claro';
    case 'CurvaBezierImpacto':
    case 'PrecisaoAnel':
    default:
      return 'tecnico';
  }
};

export interface PalcoVivo3DProps {
  atmosfera: AtmosferaCinema;
  tomLuz: TomLuzVivo;
  frameTroca: number;
  kickFrames: number[];
  pulsosFrames: number[];
  totalFrames: number;
  indiceCena: number;
  corProduto?: string;
}

/** Paleta fixa do Motor de Vendas — sem verde-água. */
const AZUL = '#1D4EFF';
const VERDE = '#00B84C';
const VERDE_REGUA = '#00E660';
const ALERTA = '#E11D48';
const NEUTRO = '#F59E0B';

const corTom = (tom: TomLuzVivo): string =>
  tom === 'alerta'
    ? ALERTA
    : tom === 'produto'
      ? VERDE
      : tom === 'primaria'
        ? AZUL
        : NEUTRO;

const rgb = (cor: string): [number, number, number] => {
  const h = cor.replace('#', '');
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
};

const mesclar = (a: string, b: string, t: number): string => {
  const ca = rgb(a);
  const cb = rgb(b);
  return `#${ca
    .map((v, i) => Math.round(v + (cb[i] - v) * t).toString(16).padStart(2, '0'))
    .join('')}`;
};

const alpha = (cor: string, a: number): string =>
  `${cor}${Math.round(Math.max(0, Math.min(1, a)) * 255)
    .toString(16)
    .padStart(2, '0')}`;

const fundoAtmosfera = (atmosfera: AtmosferaCinema): string =>
  atmosfera === 'escuro'
    ? 'linear-gradient(158deg, #0B1220 0%, #111C33 58%, #070D1B 100%)'
    : atmosfera === 'claro'
      ? 'linear-gradient(158deg, #F4F7FB 0%, #E8F0FE 60%, #DCE8FA 100%)'
      : 'linear-gradient(158deg, #071426 0%, #0D2342 55%, #061120 100%)';

/**
 * Palco Cinema 3D — camada de fundo viva, 100% determinística por frame.
 * Planos: orbes em órbita elíptica, grade em perspectiva deslizante,
 * micro-partículas em paralaxe, camera kick e vinheta atmosférica.
 */
export const PalcoVivo3D: React.FC<PalcoVivo3DProps> = ({
  atmosfera,
  tomLuz,
  frameTroca,
  kickFrames,
  pulsosFrames,
  totalFrames,
  indiceCena,
  corProduto,
}) => {
  const frame = useCurrentFrame();
  const escuro = atmosfera !== 'claro';

  // Valência migra suavemente entre cenas.
  const mistura = interpolate(frame, [frameTroca, frameTroca + 8], [0, 1], clampOpt);
  const corLuz = mesclar(tomLuz === 'alerta' ? ALERTA : AZUL, corTom(tomLuz), mistura);
  const corSecundaria = atmosfera === 'escuro' ? AZUL : VERDE_REGUA;
  const corProd = corProduto && /^#[0-9a-fA-F]{6}$/.test(corProduto) ? corProduto : VERDE;

  let pulso = 0;
  for (const f of pulsosFrames) {
    if (frame >= f && frame <= f + 5) {
      pulso = Math.max(pulso, interpolate(frame, [f, f + 2, f + 5], [0, 1, 0], clampOpt));
    }
  }
  const zoom = 1 + pulso * 0.018;

  // Camera kick suave nas trocas de cena (direção alternada).
  let ultimoKick = -1000;
  for (const k of kickFrames) {
    if (k <= frame) ultimoKick = k;
  }
  const idade = frame - ultimoKick;
  const amortecido =
    idade >= 0 && idade <= 9
      ? interpolate(idade, [0, 9], [1, 0], {
          ...clampOpt,
          easing: Easing.out(Easing.cubic),
        })
      : 0;
  const kickX = amortecido * (indiceCena % 2 === 0 ? 18 : -18);
  const kickY = amortecido * 24;

  const orbita = (i: number): {x: number; y: number} => {
    const p = cicloFrame(frame, 236 + i * 41);
    const angulo = p * Math.PI * 2 + i * 2.1;
    return {
      x: 50 + Math.cos(angulo) * (16 + i * 5),
      y: 42 + Math.sin(angulo) * (11 + i * 4),
    };
  };

  const orbes = [0, 1, 2].map((i) => {
    const pos = orbita(i);
    const cor = i === 0 ? corLuz : i === 1 ? corSecundaria : corProd;
    const tamanho = 460 - i * 78;
    return (
      <div
        key={`orbe-${i}`}
        style={{
          position: 'absolute',
          left: `${pos.x}%`,
          top: `${pos.y}%`,
          width: tamanho,
          height: tamanho,
          borderRadius: '50%',
          transform: `translate(-50%, -50%) scale(${zoom})`,
          background: `radial-gradient(circle, ${alpha(cor, escuro ? 0.34 : 0.2)} 0%, ${alpha(cor, escuro ? 0.12 : 0.07)} 42%, transparent 72%)`,
          boxShadow: `0 0 ${70 + i * 18}px ${alpha(cor, escuro ? 0.18 : 0.09)}`,
          opacity: 0.72 + pulso * 0.22,
        }}
      />
    );
  });

  // Grade técnica em perspectiva deslizando continuamente.
  const deslocGrade = (frame * 2.2) % 58;
  const corGrade = escuro ? 'rgba(150,185,255,0.17)' : 'rgba(29,78,255,0.15)';

  // Micro-partículas: posição/velocidade derivadas do índice (não aleatórias).
  const particulas = Array.from({length: 22}, (_, i) => {
    const x = 40 + ((i * 173) % 1000);
    const baseY = 18 + ((i * 97) % 760);
    const vel = 0.32 + (i % 5) * 0.13;
    const y = (baseY + frame * vel) % 800;
    const cor = i % 3 === 0 ? AZUL : i % 3 === 1 ? corProd : VERDE_REGUA;
    const op = 0.12 + 0.2 * (0.5 + 0.5 * Math.sin(frame * 0.06 + i * 1.7));
    return (
      <div
        key={`particula-${i}`}
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width: 3 + (i % 3),
          height: 3 + (i % 3),
          borderRadius: '50%',
          backgroundColor: cor,
          boxShadow: `0 0 8px ${alpha(cor, 0.7)}`,
          opacity: escuro ? op : op * 0.65,
        }}
      />
    );
  });

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        background: fundoAtmosfera(atmosfera),
        transform: `translate(${kickX}px, ${kickY}px)`,
      }}
    >
      {orbes}

      {/* Plano de grade 3D em perspectiva, deslizando sem parar. */}
      <div
        style={{
          position: 'absolute',
          left: -220,
          right: -220,
          top: 392,
          height: 560,
          perspective: 760,
          perspectiveOrigin: '50% 0%',
          overflow: 'hidden',
          opacity: escuro ? 0.85 : 0.9,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `rotateX(64deg) translateY(${deslocGrade}px)`,
            transformOrigin: '50% 100%',
            backgroundImage: `linear-gradient(${corGrade} 2px, transparent 2px), linear-gradient(90deg, ${corGrade} 2px, transparent 2px)`,
            backgroundSize: '58px 58px',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(180deg, ${alpha(atmosfera === 'escuro' ? '#0B1220' : '#F4F7FB', 0.92)} 0%, transparent 42%)`,
          }}
        />
      </div>

      {particulas}

      {/* Halo de impacto casado com os SFX de boom/whoosh. */}
      {pulso > 0 ? (
        <div
          style={{
            position: 'absolute',
            inset: -30,
            background: `radial-gradient(circle at 50% 42%, ${alpha(corLuz, pulso * 0.2)} 0%, transparent 66%)`,
          }}
        />
      ) : null}

      {/* Vinheta cinematográfica e respiro de profundidade. */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'radial-gradient(ellipse at 50% 44%, transparent 46%, rgba(3,8,20,0.42) 100%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(180deg, ${alpha('#0B1220', escuro ? 0.12 : 0.02)} 0%, transparent 26%, transparent 74%, ${alpha('#0B1220', 0.18)} 100%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.16,
          backgroundImage: `repeating-linear-gradient(0deg, ${alpha(corSecundaria, 0.1)} 0 1px, transparent 1px 5px)`,
          transform: `translateY(${(frame * 0.6) % 5}px)`,
        }}
      />
    </div>
  );
};
