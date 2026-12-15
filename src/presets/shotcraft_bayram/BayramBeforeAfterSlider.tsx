import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {
  BAYRAM_EASE,
  BayramTitulo,
  BayramVideoCamada,
  BayramVinheta,
  bayramMix,
  bayramRamp,
  bayramVelocity,
} from './bayram-helpers';
import type {BayramCenaMeta} from './bayram-timeline';

/**
 * PORTADO de `shotcraft_biblioteca/demos/data/before-after-slider-scrub/BeforeAfterSliderScrub.tsx`
 * Timing intacto: PRE=10 (recua 8→6.5%), T0=14, FLING=26 (→76%), BOUNCE=38 (→70%),
 * HOLD=56, SCRUB=104 (→40%); squish = 1+min(|vx|/110,1)*0.18; press=1-0.06*sin(π*ramp).
 * Adaptação: W 1920→área útil 880px no retrato; "antes" = mesmo take dessaturado,
 * "depois" = take nítido revelado à esquerda da haste.
 */
const PRE = 10;
const T0 = 14;
const FLING = 26;
const BOUNCE = 38;
const HOLD = 56;
const SCRUB = 104;

const posAt = (f: number): number => {
  if (f < T0) return bayramMix(8, 6.5, bayramRamp(f, PRE, T0 - PRE, BAYRAM_EASE.smooth));
  if (f < FLING) return bayramMix(6.5, 76, bayramRamp(f, T0, FLING - T0, BAYRAM_EASE.out));
  if (f < BOUNCE) return bayramMix(76, 70, bayramRamp(f, FLING, BOUNCE - FLING, BAYRAM_EASE.smooth));
  if (f < HOLD) return 70;
  return bayramMix(70, 40, bayramRamp(f, HOLD, SCRUB - HOLD, BAYRAM_EASE.smooth));
};

const BOX = {left: 100, top: 520, width: 880, height: 980} as const;

export const BayramBeforeAfterSlider: React.FC<{cena: BayramCenaMeta}> = ({cena}) => {
  const frame = useCurrentFrame();
  const duracao = cena.fim - cena.inicio;
  const p = posAt(frame); // % da haste
  const x = BOX.left + (p / 100) * BOX.width;
  const vx = bayramVelocity((f) => (posAt(f) / 100) * BOX.width, frame);
  const speed = Math.abs(vx);
  const squish = 1 + Math.min(speed / 110, 1) * 0.18;
  const press = 1 - 0.06 * Math.sin(Math.PI * bayramRamp(frame, PRE, FLING - PRE, BAYRAM_EASE.linear));

  const camada = (filter: string, clipRight?: string) => (
    <div
      style={{
        position: 'absolute',
        left: BOX.left,
        top: BOX.top,
        width: BOX.width,
        height: BOX.height,
        borderRadius: 28,
        overflow: 'hidden',
        clipPath: clipRight ? `inset(0 ${clipRight} 0 0)` : undefined,
      }}
    >
      <BayramVideoCamada
        src={cena.takeSrc}
        startFrom={cena.startFrom}
        duracaoFrames={duracao}
        playbackRate={cena.playbackRate}
        objectPosition={cena.objectPosition}
        filter={filter}
        estilo={{transform: 'scale(1.65)'}}
      />
    </div>
  );

  return (
    <AbsoluteFill style={{backgroundColor: '#0B0D12'}}>
      <BayramVinheta forca={0.3} />
      <BayramTitulo linha1="TV COMUM FICA" linha2="PRESA NA" destaque="PAREDE" corDestaque="#EF4444" />
      {/* antes: dessaturado/desfocado sob névoa quente */}
      {camada('saturate(0.45) brightness(0.78) contrast(0.9) blur(1.5px)')}
      {/* depois: nítido, revelado à esquerda da haste */}
      {camada('none', `${(((BOX.width - (x - BOX.left)) / BOX.width) * 100).toFixed(2)}%`)}
      {/* sombra de contato na borda de revelação */}
      <div
        style={{
          position: 'absolute',
          left: x - 36,
          top: BOX.top,
          width: 36,
          height: BOX.height,
          background: 'linear-gradient(90deg, rgba(0,0,0,0), rgba(0,0,0,0.28))',
          pointerEvents: 'none',
        }}
      />
      {/* haste + manopla */}
      <div style={{position: 'absolute', left: x - 2, top: BOX.top, width: 4, height: BOX.height, background: '#FFFFFF', boxShadow: '0 0 18px rgba(255,255,255,0.7)', borderRadius: 2}} />
      <div
        style={{
          position: 'absolute',
          left: x - 52,
          top: BOX.top + BOX.height / 2 - 52,
          width: 104,
          height: 104,
          borderRadius: 999,
          background: '#FFFFFF',
          boxShadow: '0 18px 44px rgba(0,0,0,0.45), inset 0 -6px 0 rgba(0,0,0,0.12)',
          transform: `scale(${press * squish}, ${press})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: "'Anton', sans-serif",
          fontSize: 44,
          color: '#14161C',
        }}
      >
        {'<>'}
      </div>
      <div style={{position: 'absolute', left: BOX.left + 26, top: BOX.top + 24, padding: '10px 22px', borderRadius: 999, background: 'rgba(10,12,18,0.78)', color: '#FFFFFF', fontFamily: "'Inter', sans-serif", fontSize: 32, fontWeight: 800, letterSpacing: '0.08em'}}>
        FIXA NA PAREDE
      </div>
      <div style={{position: 'absolute', left: x - 196, top: BOX.top + BOX.height - 78, padding: '10px 22px', borderRadius: 999, background: '#059669', color: '#FFFFFF', fontFamily: "'Inter', sans-serif", fontSize: 32, fontWeight: 800, letterSpacing: '0.08em'}}>
        PORTÁTIL
      </div>
      <div style={{position: 'absolute', left: BOX.left, top: BOX.top + BOX.height + 26, width: BOX.width, fontFamily: "'Inter', sans-serif", fontSize: 34, fontWeight: 600, color: 'rgba(255,255,255,0.85)'}}>
        Arraste o olhar: fixa × livre
      </div>
    </AbsoluteFill>
  );
};
