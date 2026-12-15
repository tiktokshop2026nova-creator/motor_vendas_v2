import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {
  BAYRAM_EASE,
  BayramTitulo,
  BayramVideoCamada,
  BayramVinheta,
  bayramHash,
  bayramMix,
  bayramRamp,
} from './bayram-helpers';
import type {BayramCenaMeta} from './bayram-timeline';

/**
 * PORTADO de `shotcraft_biblioteca/demos/rhythm/beat-cut-moves/PaparazziFlash.tsx`
 * Constantes intactas: FLASHES=[30,52,70], SETTLE=6, DECAY=4, BLOOM=7, AF=8,
 * settleScale a partir de ramp(out), flash=0.95*(1-ramp DECAY), jitter hash(frame*7+1)*2,
 * liveScale=mix(1.04,1.1,ramp(0,F1,smooth)), holdPush mix(1,1.015) após o 3º flash,
 * bracket de foco 6f antes de cada flash (ramp snappy, k=mix(1.3,1,p)).
 * Adaptação: os 3 flashes marcam LIGA → CONECTA → PLAY sobre o take T9 contínuo.
 */
const F1 = 30;
const F2 = 52;
const F3 = 70;
const FLASHES = [F1, F2, F3] as const;
const SETTLE = 6;
const DECAY = 4;
const BLOOM = 7;
const AF = 8;

const PASSOS = [
  {titulo: 'LIGA', linha2: 'NA TOMADA', cor: '#F59E0B'},
  {titulo: 'CONECTA', linha2: 'NO WI-FI', cor: '#38BDF8'},
  {titulo: 'E DÁ', linha2: 'PLAY', cor: '#059669'},
] as const;

const brackets = (x: number, y: number, w: number, h: number, arm: number, cor: string, op: number, escala: number) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, pointerEvents: 'none', opacity: op, transform: `scale(${escala})`, transformOrigin: `${x + w / 2}px ${y + h / 2}px`}}>
    <path
      d={`M${x} ${y + arm}V${y}H${x + arm} M${x + w - arm} ${y}H${x + w}V${y + arm} M${x + w} ${y + h - arm}V${y + h}H${x + w - arm} M${x + aSafe(x, w, arm)} ${y + h}H${x}V${y + h - arm}`}
      stroke={cor}
      strokeWidth={5}
      fill="none"
      strokeLinecap="round"
    />
  </svg>
);
const aSafe = (x: number, w: number, arm: number) => Math.min(arm, w / 3);

export const BayramPaparazziFlash: React.FC<{cena: BayramCenaMeta}> = ({cena}) => {
  const frame = useCurrentFrame();
  const duracao = cena.fim - cena.inicio;

  let seg = -1;
  for (let i = 0; i < FLASHES.length; i++) if (frame >= FLASHES[i]) seg = i;

  const settleT = seg >= 0 ? 1 - bayramRamp(frame, FLASHES[seg], SETTLE, BAYRAM_EASE.out) : 0;
  const settleScale = 1 + settleT * 0.045;
  const bloom = seg >= 0 ? 1 - bayramRamp(frame, FLASHES[seg], BLOOM, BAYRAM_EASE.out) : 0;
  let flash = 0;
  for (const f of FLASHES) if (frame >= f && frame <= f + DECAY) flash = Math.max(flash, 0.95 * (1 - bayramRamp(frame, f, DECAY, BAYRAM_EASE.out)));
  const inFlash = FLASHES.some((f) => frame >= f && frame < f + DECAY);
  const jx = inFlash ? 2 * (bayramHash(frame * 7 + 1) * 2 - 1) : 0;
  const jy = inFlash ? 2 * (bayramHash(frame * 13 + 5) * 2 - 1) : 0;

  const liveP = bayramRamp(frame, 0, F1, BAYRAM_EASE.smooth);
  const liveScale = bayramMix(1.04, 1.1, liveP);
  const holdPush = seg === 2 ? bayramMix(1, 1.015, bayramRamp(frame, F3 + SETTLE, Math.max(8, duracao - F3 - SETTLE), BAYRAM_EASE.smooth)) : 1;
  const settleY = settleT * 10;

  // foco: bracket entra AF frames antes do próximo flash e trava no flash
  const nextIdx = seg + 1;
  let focoOp = 0;
  let focoK = 1.3;
  if (nextIdx < FLASHES.length) {
    const start = nextIdx === 0 ? F1 - 9 : FLASHES[nextIdx] - AF;
    const p = bayramRamp(frame, start, 6, BAYRAM_EASE.snappy);
    const locked = frame >= FLASHES[nextIdx] - 3;
    focoOp = locked ? Math.max(0, 1 - (frame - (FLASHES[nextIdx] - 3)) / 14) : p;
    focoK = bayramMix(1.3, 1, p);
  }

  const passo = seg < 0 ? PASSOS[0] : PASSOS[seg];

  return (
    <AbsoluteFill style={{backgroundColor: '#0B0D12'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${jx.toFixed(2)}px, ${(jy + settleY).toFixed(2)}px) scale(${(settleScale * holdPush * 1.012).toFixed(5)})`}}>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${liveScale.toFixed(5)})`, transformOrigin: '50% 52%'}}>
          <BayramVideoCamada
            src={cena.takeSrc}
            startFrom={cena.startFrom}
            duracaoFrames={duracao}
            playbackRate={cena.playbackRate}
            objectPosition={cena.objectPosition}
            estilo={{transform: 'scale(1.45)'}}
            filter={bloom > 0.02 ? `brightness(${(1 + bloom * 0.55).toFixed(3)}) saturate(${(1 + bloom * 0.3).toFixed(3)})` : undefined}
          />
        </div>
      </div>
      {focoOp > 0.02 && brackets(110, 560, 840, 760, 56, '#FFFFFF', focoOp, focoK)}
      <BayramVinheta forca={0.38} />
      <BayramTitulo
        linha1={passo.titulo}
        linha2={passo.linha2}
        corDestaque={passo.cor}
        estilo={{opacity: seg < 0 ? bayramRamp(frame, 4, 14, BAYRAM_EASE.out) : 1}}
      />
      <div style={{position: 'absolute', left: 48, top: 430, display: 'flex', gap: 12}}>
        {PASSOS.map((p, i) => (
          <div
            key={p.titulo}
            style={{
              padding: '10px 22px',
              borderRadius: 999,
              background: i === seg ? p.cor : 'rgba(10,12,18,0.72)',
              border: `2px solid ${p.cor}`,
              color: '#FFFFFF',
              fontFamily: "'Inter', sans-serif",
              fontSize: 32,
              fontWeight: 800,
              letterSpacing: '0.06em',
              opacity: seg < 0 ? (i === 0 ? 1 : 0.45) : i <= seg ? 1 : 0.45,
            }}
          >
            {p.titulo === 'E DÁ' ? 'PLAY' : p.titulo}
          </div>
        ))}
      </div>
      {flash > 0 && (
        <AbsoluteFill
          style={{
            opacity: flash,
            background: 'radial-gradient(ellipse 80% 90% at 50% 45%, #ffffff 0%, #ffffff 45%, rgba(250,250,255,0.86) 100%)',
          }}
        />
      )}
    </AbsoluteFill>
  );
};
