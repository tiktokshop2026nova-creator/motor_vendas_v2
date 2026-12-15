import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {
  BAYRAM_EASE,
  BayramTitulo,
  BayramVideoCamada,
  BayramVinheta,
  bayramAlpha,
  bayramClamp01,
  bayramSoftShadow,
} from './bayram-helpers';
import type {BayramCenaMeta} from './bayram-timeline';

/**
 * PORTADO de `shotcraft_biblioteca/demos/ui-entrance/carousel-3d/Carousel3D.tsx`
 * Fórmulas intactas: N=8, CW=340, CH=460, BEAT=21, DWELL=8,
 * stepPart(k + smooth((local-DWELL)/(BEAT-DWELL)))/N, turnAt=0.5*(f/(N*BEAT))+0.5*stepPart,
 * azimuth/depthOf=(1-cos)/2/hlOf=smooth(1-|az|/26), cartas rotateY(i*45°) translateZ(RADIUS+44*hl),
 * palco perspective:2200px + rotateX(-9deg), reflexo scaleY(-1) sob o anel.
 * Adaptação: RADIUS 700→560 p/ caber no retrato; faces viram apps (Android/Netflix/YouTube);
 * o take T9 fica embaçado atrás do carrossel.
 */
const N = 8;
const RADIUS = 370;
const CW = 310;
const CH = 440;
const BEAT = 21;
const DWELL = 8;
const RING_Y = 980;

const APPS = [
  {nome: 'ANDROID', sub: 'sistema nativo', cor: '#3DDC84', glifo: '▣'},
  {nome: 'NETFLIX', sub: 'filmes e séries', cor: '#E50914', glifo: 'N'},
  {nome: 'YOUTUBE', sub: 'vídeos sem cabo', cor: '#FF0000', glifo: '▶'},
  {nome: 'ANDROID', sub: 'sistema nativo', cor: '#3DDC84', glifo: '▣'},
  {nome: 'NETFLIX', sub: 'filmes e séries', cor: '#E50914', glifo: 'N'},
  {nome: 'YOUTUBE', sub: 'vídeos sem cabo', cor: '#FF0000', glifo: '▶'},
  {nome: 'ANDROID', sub: 'sistema nativo', cor: '#3DDC84', glifo: '▣'},
  {nome: 'NETFLIX', sub: 'filmes e séries', cor: '#E50914', glifo: 'N'},
] as const;

const stepPart = (f: number) => {
  const k = Math.floor(f / BEAT);
  const local = f - k * BEAT;
  return (k + BAYRAM_EASE.smooth(bayramClamp01((local - DWELL) / (BEAT - DWELL)))) / N;
};
const turnAt = (f: number) => 0.5 * (f / (N * BEAT)) + 0.5 * stepPart(f);

export const BayramCarousel3D: React.FC<{cena: BayramCenaMeta}> = ({cena}) => {
  const frame = useCurrentFrame();
  const duracao = cena.fim - cena.inicio;
  const spin = turnAt(frame) * 360;
  const azimuth = (i: number) => ((((i * 360) / N - spin) % 360) + 540) % 360 - 180;
  const depthOf = (i: number) => (1 - Math.cos((azimuth(i) * Math.PI) / 180)) / 2;
  const hlOf = (i: number) => BAYRAM_EASE.smooth(bayramClamp01(1 - Math.abs(azimuth(i)) / 26));

  const renderCard = (i: number, reflect: boolean) => {
    const d = depthOf(i);
    const hl = reflect ? 0 : hlOf(i);
    const app = APPS[i % APPS.length];
    const body = (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 26,
          background: 'linear-gradient(160deg, #1B1D22 0%, #101218 70%)',
          border: `2px solid ${bayramAlpha(app.cor, 0.35 + hl * 0.65)}`,
          boxShadow: `${bayramSoftShadow(4 + hl * 26, {strength: 1.3, color: '#000000'})}, 0 0 ${Math.round(hl * 34)}px ${bayramAlpha(app.cor, 0.55)}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 18,
          backfaceVisibility: 'hidden',
        }}
      >
        <div style={{fontSize: 120, lineHeight: 1, color: app.cor, fontFamily: "'Inter', sans-serif", fontWeight: 800}}>{app.glifo}</div>
        <div style={{fontFamily: "'Anton', sans-serif", fontSize: 52, color: '#FFFFFF', letterSpacing: '0.02em'}}>{app.nome}</div>
        <div style={{fontFamily: "'Inter', sans-serif", fontSize: 32, fontWeight: 600, color: 'rgba(255,255,255,0.72)'}}>{app.sub}</div>
        <div style={{position: 'absolute', inset: 0, background: '#05070E', opacity: (0.7 * d).toFixed(3), borderRadius: 26}} />
      </div>
    );
    return (
      <div
        key={`${i}-${reflect ? 'r' : 'f'}`}
        style={{
          position: 'absolute',
          left: -CW / 2,
          top: -CH / 2,
          width: CW,
          height: CH,
          transformStyle: 'preserve-3d',
          transform: `rotateY(${(i * 360) / N}deg) translateZ(${(RADIUS + 44 * hl).toFixed(2)}px) ${reflect ? 'rotateY(180deg)' : ''}`,
        }}
      >
        {body}
      </div>
    );
  };

  return (
    <AbsoluteFill style={{backgroundColor: '#0B0D12'}}>
      <BayramVideoCamada
        src={cena.takeSrc}
        startFrom={cena.startFrom}
        duracaoFrames={duracao}
        playbackRate={cena.playbackRate}
        objectPosition={cena.objectPosition}
        estilo={{opacity: 0.3, filter: 'blur(6px) brightness(0.55)'}}
      />
      <BayramVinheta forca={0.4} />
      <BayramTitulo linha1="JÁ VEM COM" linha2="APPS" destaque="NATIVOS" corDestaque="#F59E0B" />
      <div style={{position: 'absolute', inset: 0, perspective: '2200px', perspectiveOrigin: `50% ${RING_Y - 60}px`}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: RING_Y, height: 0}}>
          <div style={{position: 'absolute', left: 540, top: 0, transform: `translateZ(${-RADIUS}px) rotateX(${-9}deg)`, transformStyle: 'preserve-3d'}}>
            {/* reflexo sob o anel */}
            <div
              style={{
                position: 'absolute',
                transformStyle: 'preserve-3d',
                transform: `translateY(${CH + 20}px) scaleY(-1) rotateY(${-spin}deg)`,
                opacity: 0.28,
              }}
            >
              {APPS.map((_, i) => renderCard(i, true))}
            </div>
            <div style={{position: 'absolute', transformStyle: 'preserve-3d', transform: `rotateY(${-spin}deg)`}}>
              {APPS.map((_, i) => renderCard(i, false))}
            </div>
          </div>
        </div>
      </div>
      {/* chão do anel */}
      <div
        style={{
          position: 'absolute',
          left: 90,
          right: 90,
          top: RING_Y + CH / 2 + 46,
          height: 120,
          background: 'radial-gradient(ellipse 55% 100% at 50% 50%, rgba(197,244,50,0.16), rgba(197,244,50,0) 70%)',
          filter: 'blur(10px)',
        }}
      />
    </AbsoluteFill>
  );
};
