import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {cicloFrame, clampOpt} from '../tokens';

export type TomLuzVivo = 'neutro' | 'alerta' | 'produto' | 'primaria';

export interface PalcoVivoProps {
  /** Valência da cena ativa (origem: CenaConfig.tomLuz). */
  tomLuz: TomLuzVivo;
  /** Valência da cena anterior, para migração suave de cor/posição. */
  tomLuzAnterior: TomLuzVivo;
  /** Frame absoluto em que a transição atual começou (overlap). */
  frameTroca: number;
  /** Frames absolutos de início de transição (camera kick amortecido). */
  kickFrames: number[];
  /** Frames resolvidos de SFX boom/whoosh (pulso de luz + micro-zoom). */
  pulsosFrames: number[];
  totalFrames: number;
  indiceCena: number;
}

/** Malha visível o bastante para sobreviver à compressão H.264 sem brigar com o card. */
const MALHA_VIVA = 'rgba(15, 23, 42, 0.10)';
const CRUZ_VIVA = 'rgba(15, 23, 42, 0.11)';

const corTomLuz = (tom: TomLuzVivo): string =>
  tom === 'alerta'
    ? '#E11D48'
    : tom === 'produto'
      ? '#00B84C'
      : '#1D4EFF';

const posTomLuz = (tom: TomLuzVivo): {x: number; y: number} =>
  tom === 'alerta'
    ? {x: 36, y: 38}
    : tom === 'produto'
      ? {x: 64, y: 46}
      : {x: 50, y: 42};

const rgb = (cor: string): [number, number, number] => {
  const h = cor.replace('#', '');
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
};

const mesclarHex = (a: string, b: string, t: number): string => {
  const ca = rgb(a);
  const cb = rgb(b);
  const canais = ca.map((v, i) => Math.round(v + (cb[i] - v) * t));
  return `#${canais.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
};

const comAlpha = (cor: string, alpha: number): string =>
  `${cor}${Math.round(Math.max(0, Math.min(1, alpha)) * 255)
    .toString(16)
    .padStart(2, '0')}`;

/**
 * Palco Vivo — camada de fundo reativa do palco superior (somente Fase 3/4).
 * Três planos determinísticos: grade + cruzes (1x), marcas técnicas laterais
 * (1,5x) e o card 3D (conteúdo). Sem blur, sem aleatoriedade e sem
 * simulação de transmissão — a régua permanece "ANÁLISE REAL".
 */
export const PalcoVivo: React.FC<PalcoVivoProps> = ({
  tomLuz,
  tomLuzAnterior,
  frameTroca,
  kickFrames,
  pulsosFrames,
  totalFrames,
  indiceCena,
}) => {
  const frame = useCurrentFrame();

  // 2) Luz ambiente: cor e posição migram suavemente entre valências.
  const mistura = interpolate(frame, [frameTroca, frameTroca + 8], [0, 1], clampOpt);
  const corLuz = mesclarHex(corTomLuz(tomLuzAnterior), corTomLuz(tomLuz), mistura);
  const posA = posTomLuz(tomLuzAnterior);
  const posB = posTomLuz(tomLuz);
  const deriva = interpolate(cicloFrame(frame, 240), [0, 0.5, 1], [-3, 3, -3], clampOpt);
  const luzX = posA.x + (posB.x - posA.x) * mistura + deriva;
  const luzY = posA.y + (posB.y - posA.y) * mistura - deriva * 0.6;

  // 3) Pulso nos impactos de SFX (boom/whoosh): 4–6 frames + micro-zoom.
  let intensidadePulso = 0;
  for (const f of pulsosFrames) {
    if (frame >= f && frame <= f + 5) {
      intensidadePulso = Math.max(
        intensidadePulso,
        interpolate(frame, [f, f + 2, f + 5], [0, 1, 0], clampOpt),
      );
    }
  }
  const zoomLuz = 1 + intensidadePulso * 0.015;

  // 1) Camera kick: 28–36px amortecidos com Easing.out, opostos à entrada do card.
  let ultimoKick = -1000;
  for (const k of kickFrames) {
    if (k <= frame) ultimoKick = k;
  }
  const idadeKick = frame - ultimoKick;
  const amortecido =
    idadeKick >= 0 && idadeKick <= 8
      ? interpolate(idadeKick, [0, 8], [1, 0], {
          ...clampOpt,
          easing: Easing.out(Easing.cubic),
        })
      : 0;
  const kickY = amortecido * 28;
  const kickX = amortecido * (indiceCena % 2 === 0 ? 16 : -16);

  // Paralaxe: grade a 1x, marcas laterais a 1,5x, card 3D por cima.
  const deslocGrid = interpolate(
    frame,
    [0, Math.max(1, totalFrames)],
    [0, -18],
    clampOpt,
  );
  const deslocBordas = deslocGrid * 1.5;

  const cruzes: React.ReactNode[] = [];
  for (let y = 58; y < 800; y += 196) {
    for (let x = 66; x < 1080; x += 196) {
      cruzes.push(
        <span
          key={`cruz-viva-${x}-${y}`}
          style={{
            position: 'absolute',
            left: x,
            top: y,
            color: CRUZ_VIVA,
            fontSize: 16,
            fontWeight: 700,
            lineHeight: 1,
            transform: 'translate(-50%, -50%)',
          }}
        >
          +
        </span>,
      );
    }
  }

  const marcas: React.ReactNode[] = [];
  for (let y = 36; y < 820; y += 64) {
    const longa = y % 128 === 36;
    marcas.push(
      <div
        key={`marca-esq-${y}`}
        style={{
          position: 'absolute',
          left: 14,
          top: y,
          width: longa ? 26 : 14,
          height: 2,
          borderRadius: 2,
          backgroundColor: comAlpha('#1D4EFF', longa ? 0.18 : 0.10),
        }}
      />,
      <div
        key={`marca-dir-${y}`}
        style={{
          position: 'absolute',
          right: 14,
          top: y,
          width: longa ? 26 : 14,
          height: 2,
          borderRadius: 2,
          backgroundColor: comAlpha('#1D4EFF', longa ? 0.18 : 0.10),
        }}
      />,
    );
  }

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        transform: `translate(${kickX}px, ${kickY}px)`,
      }}
    >
      {/* Plano 1 — grade nítida (~10%) com micro-cruzes nos cruzamentos. */}
      <div
        style={{
          position: 'absolute',
          inset: -32,
          backgroundImage: `linear-gradient(${MALHA_VIVA} 1px, transparent 1px), linear-gradient(90deg, ${MALHA_VIVA} 1px, transparent 1px)`,
          backgroundSize: '44px 44px',
          transform: `translate(${deslocGrid}px, ${deslocGrid * -0.6}px)`,
        }}
      />
      <div style={{position: 'absolute', inset: 0}}>{cruzes}</div>

      {/* Luz radial atmosférica reativa ao tomLuz + pulso de impacto. */}
      <div
        style={{
          position: 'absolute',
          inset: -24,
          backgroundImage: `radial-gradient(circle at ${luzX}% ${luzY}%, ${comAlpha(corLuz, 0.11 + intensidadePulso * 0.16)} 0%, ${comAlpha(corLuz, 0.045)} 38%, transparent 72%)`,
          transform: `scale(${zoomLuz})`,
        }}
      />
      {intensidadePulso > 0 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `radial-gradient(circle at ${luzX}% ${luzY}%, ${comAlpha(corLuz, intensidadePulso * 0.13)} 0%, transparent 60%)`,
          }}
        />
      ) : null}

      {/* Plano 2 — marcas técnicas laterais a 1,5x da velocidade da grade. */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translateY(${deslocBordas}px)`,
        }}
      >
        {marcas}
      </div>

      {/* Vinheta discreta para dar profundidade sem escurecer o dialeto claro. */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'radial-gradient(ellipse at 50% 45%, transparent 48%, rgba(15,23,42,0.09) 100%)',
        }}
      />
    </div>
  );
};
