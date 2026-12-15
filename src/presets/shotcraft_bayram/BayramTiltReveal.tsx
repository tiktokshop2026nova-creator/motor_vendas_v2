import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {
  BAYRAM_EASE,
  BayramTitulo,
  BayramVideoCamada,
  BayramVinheta,
  bayramMix,
  bayramRamp,
} from './bayram-helpers';
import type {BayramCenaMeta} from './bayram-timeline';

/**
 * PORTADO de `shotcraft_biblioteca/demos/camera/overhead-camera-moves/TiltReveal.tsx`
 * `poseAt` intacto: HOLD=20, MOVE=40, SETTLE=10, FROM=86°, CREEP=3/86,
 * OVER=1+2.2/86, S0=2.5, S1=0.84, eye=mix(BOT0-300,520,p), persp=mix(700,1500,p),
 * mais a correção de equivalência rEq/kEq e o brilho de borda `rim=flat^3*glowUp`.
 * Adaptação: página 1600x900 → "tela" 880x1200 do take T3 girando na dobradiça inferior.
 */
const HOLD = 20;
const MOVE = 40;
const SETTLE = 10;
const FROM = 86;
const CREEP = 3 / 86;
const OVER = 1 + 2.2 / 86;
const S0 = 2.5;
const S1 = 0.84;
const PAGE_W = 880;
const PAGE_H = 720; // proporção próxima à página paisagem do original (1920x1080), adaptada ao retrato
const BOT0 = 1150;
const BOT1 = 1400;

const poseAt = (f: number) => {
  const creep = bayramRamp(f, 0, HOLD, BAYRAM_EASE.smooth) * CREEP;
  const lift = bayramRamp(f, HOLD, MOVE, BAYRAM_EASE.swift);
  const q = bayramMix(creep, OVER, lift) - (OVER - 1) * bayramRamp(f, HOLD + MOVE, SETTLE, BAYRAM_EASE.smooth);
  const p = bayramMix(creep, 1, lift);
  return {
    p,
    rotX: q * FROM,
    scale: bayramMix(S0, S1, p),
    bot: bayramMix(BOT0, BOT1, p),
    eye: bayramMix(BOT0 - 300, 920, p),
    persp: bayramMix(700, 1500, p),
  };
};

export const BayramTiltReveal: React.FC<{cena: BayramCenaMeta}> = ({cena}) => {
  const frame = useCurrentFrame();
  const duracao = cena.fim - cena.inicio;
  const {p, rotX, scale: s0, bot, eye, persp} = poseAt(frame);

  const push = bayramMix(1, 1.018, bayramRamp(frame, 70, Math.max(10, duracao - 70), BAYRAM_EASE.smooth));
  const scale = s0 * push;
  const botY = 960 + (bot - 960) * push;
  const topY = botY - PAGE_H * scale; // layout box já escalado, como no original: left=960-960*scale, w=1920*scale

  const rad = (rotX * Math.PI) / 180;
  const rEq = (Math.atan2(Math.sin(rad), scale * Math.cos(rad)) * 180) / Math.PI;
  const kEq = Math.sqrt(scale * scale * Math.cos(rad) ** 2 + Math.sin(rad) ** 2) / scale;
  const flat = Math.min(1, Math.abs(rotX) / 86);
  const glowUp = bayramRamp(frame, 0, 26, BAYRAM_EASE.out);
  const rim = glowUp * Math.pow(flat, 3);

  const tituloTeto = 1 - bayramRamp(frame, 38, 12, BAYRAM_EASE.out);
  const tituloCorrige = bayramRamp(frame, 44, 14, BAYRAM_EASE.out);

  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #0d1426 0%, #090d1a 55%, #05070e 100%)'}}>
      {/* brilho de fundo que acompanha a "tela" subindo */}
      <div
        style={{
          position: 'absolute',
          left: 540 - 460,
          width: 920,
          top: bayramMix(topY - 60, topY + 30, p),
          height: PAGE_H * scale * 0.75,
          background: 'radial-gradient(ellipse 70% 60% at 50% 40%, rgba(91,140,255,0.30), rgba(91,140,255,0) 70%)',
          filter: 'blur(24px)',
          opacity: 0.9,
        }}
      />
      <div style={{position: 'absolute', left: 48, right: 48, top: 1500, height: 180, background: 'radial-gradient(ellipse 60% 100% at 50% 50%, rgba(120,170,255,0.22), rgba(120,170,255,0) 70%)', filter: 'blur(16px)', opacity: p}} />
      <div style={{position: 'absolute', inset: 0, perspective: persp, perspectiveOrigin: `50% ${(eye / 1920) * 100}%`}}>
        <div
          style={{
            position: 'absolute',
            left: 540 - (PAGE_W * scale) / 2,
            top: topY,
            width: PAGE_W * scale,
            height: PAGE_H * scale,
            borderRadius: 26 * scale,
            overflow: 'hidden',
            transformOrigin: '50% 100%',
            transform: `rotateX(${rEq.toFixed(3)}deg) scaleY(${kEq.toFixed(4)})`,
            boxShadow: '0 40px 90px rgba(0,0,0,0.55)',
          }}
        >
          {/* conteúdo em coords. da página, escalado como o `zoom: scale` do original */}
          <div style={{position: 'absolute', left: 0, top: 0, width: PAGE_W, height: PAGE_H, transform: `scale(${scale})`, transformOrigin: '0 0'}}>
            <BayramVideoCamada
              src={cena.takeSrc}
              startFrom={cena.startFrom}
              duracaoFrames={duracao}
              playbackRate={cena.playbackRate}
              objectPosition="center 32%"
              estilo={{transform: 'scale(2.4)'}}
            />
          </div>
          <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, rgba(255,255,255,${(0.10 * flat).toFixed(3)}), rgba(6,8,14,${(0.25 * flat).toFixed(3)}))`}} />
        </div>
      </div>
      {/* linha de luz da dobradiça no início do movimento */}
      <div style={{position: 'absolute', left: 90, right: 90, top: botY - 2, height: 3, background: '#BFD4FF', opacity: rim, filter: 'blur(1px)', pointerEvents: 'none'}} />
      <BayramVinheta forca={0.34} />
      <BayramTitulo linha1="JOGA NO" linha2="TETO" corDestaque="#38BDF8" estilo={{opacity: tituloTeto}} />
      <BayramTitulo linha1="CORRIGE A" linha2="IMAGEM" destaque="SOZINHO" corDestaque="#059669" estilo={{opacity: tituloCorrige}} />
    </AbsoluteFill>
  );
};
