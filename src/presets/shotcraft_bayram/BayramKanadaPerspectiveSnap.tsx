import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {
  BAYRAM_EASE,
  BayramTitulo,
  BayramVideoCamada,
  BayramVinheta,
  bayramBezier,
  bayramHash,
  bayramMix,
  bayramRamp,
  bayramSoftShadow,
  bayramSpringAt,
} from './bayram-helpers';
import type {BayramCenaMeta} from './bayram-timeline';

/**
 * PORTADO de `shotcraft_biblioteca/demos/effects/slam-entrance-moves/KanadaPerspectiveSnap.tsx`
 * Fórmulas intactas: T0=2, SNAP=20, TWIST=bezier(0.62,0,0.3,1),
 * persp=mix(260,1800,twist), angle3d=mix(62,0,twist) em rotate3d(0.5,1,0.1,θ),
 * scale=mix(1.8,1,mix(p,twist,0.5)), tx=mix(-1350,0,p), ty=120*sin((1-p)π/2)*(1-p),
 * rotY pós-snap = 6*(1-springAt(damping16,stiffness260)), skew=mix(-10,0,follow),
 * streaks por velocidade |vx|.
 * Adaptação: cartão 1000x580 (1920x1080) → vitrine 860x640 com o take T2 dentro;
 * tx reduzido à largura útil do retrato (-900).
 */
const T0 = 2;
const SNAP = 20;
const TWIST = bayramBezier(0.62, 0, 0.3, 1);
const progAt = (f: number) => bayramRamp(f, T0, SNAP - T0, BAYRAM_EASE.snappy);
const twistAt = (f: number) => bayramRamp(f, T0, SNAP - T0 - 2, TWIST);
const txAt = (f: number) => bayramMix(-900, 0, progAt(f));
const tyAt = (f: number) => 120 * Math.sin((1 - progAt(f)) * Math.PI * 0.5) * (1 - progAt(f));
const STREAKS = [-250, -170, -90, -20, 60, 140, 230].map((y, i) => ({
  y,
  len: 0.7 + bayramHash(i + 3) * 0.6,
  w: 2 + bayramHash(i + 11) * 3,
}));

const CARD = {left: 110, top: 470, width: 860, height: 640} as const;

export const BayramKanadaPerspectiveSnap: React.FC<{cena: BayramCenaMeta}> = ({cena}) => {
  const frame = useCurrentFrame();
  const duracao = cena.fim - cena.inicio;
  const p = progAt(frame);
  const tw = twistAt(frame);
  const persp = bayramMix(260, 1800, tw);
  const angle3d = bayramMix(62, 0, tw);
  const scale = bayramMix(1.8, 1, bayramMix(p, tw, 0.5));
  const tx = txAt(frame);
  const ty = tyAt(frame);
  const vx = frame < SNAP + 2 ? txAt(frame + 0.5) - txAt(frame - 0.5) : 0;
  const rotY = frame < SNAP ? 6 * bayramRamp(frame, 15, 5, BAYRAM_EASE.swift) : 6 * (1 - bayramSpringAt(frame, SNAP, {damping: 16, stiffness: 260}));
  const shakeAmp = frame >= SNAP && frame < SNAP + 3 ? 8 * (1 - (frame - SNAP) / 3) : 0;
  const shakeX = shakeAmp * (bayramHash(frame * 7 + 1) * 2 - 1);
  const shakeY = shakeAmp * (bayramHash(frame * 13 + 2) * 2 - 1);
  const streakA = bayramRamp(Math.abs(vx), 5, 40, BAYRAM_EASE.linear);
  const follow = bayramRamp(frame, SNAP + 3, 13, BAYRAM_EASE.snappy);
  const skew = bayramMix(-10, 0, follow);
  const push = 1 + 0.025 * bayramRamp(frame, SNAP, Math.max(10, duracao - SNAP), BAYRAM_EASE.swift);
  const cardShadow = bayramSoftShadow(6 + (1 - p) * 42, {strength: 1.7, color: '#000000'});

  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #140d24 0%, #0b0816 55%, #06040c 100%)'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${shakeX.toFixed(2)}px, ${shakeY.toFixed(2)}px) scale(${push.toFixed(5)})`}}>
        {/* rastros de velocidade */}
        {STREAKS.map((s, i) => {
          const len = Math.min(900, Math.abs(vx) * 9 * s.len);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: CARD.left + CARD.width / 2 + tx + 80 - len,
                top: CARD.top + CARD.height / 2 + ty + s.y * 0.8 * bayramMix(1.5, 1, p),
                width: len,
                height: s.w,
                borderRadius: s.w,
                background: 'linear-gradient(90deg, rgba(167,139,250,0), #F472B6)',
                opacity: streakA * 0.85,
              }}
            />
          );
        })}
        <div
          style={{
            position: 'absolute',
            left: CARD.left,
            top: CARD.top,
            width: CARD.width,
            height: CARD.height,
            perspective: `${persp.toFixed(1)}px`,
            perspectiveOrigin: '30% 50%',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 36,
              overflow: 'hidden',
              boxShadow: cardShadow,
              transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${scale.toFixed(4)}) rotate3d(0.5, 1, 0.1, ${angle3d.toFixed(3)}deg) rotateY(${rotY.toFixed(3)}deg)`,
              transformStyle: 'preserve-3d',
            }}
          >
            <BayramVideoCamada
              src={cena.takeSrc}
              startFrom={cena.startFrom}
              duracaoFrames={duracao}
              playbackRate={cena.playbackRate}
              objectPosition={cena.objectPosition}
            />
            <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(6,8,14,0.28), rgba(6,8,14,0) 40%, rgba(6,8,14,0.35))'}} />
          </div>
        </div>
        <div
          style={{
            position: 'absolute',
            left: CARD.left + 8,
            top: CARD.top + CARD.height + 64,
            width: 850,
            opacity: bayramMix(0.4, 1, follow),
            transform: `translateX(${bayramMix(-36, 0, follow).toFixed(2)}px)`,
          }}
        >
          <div
            style={{
              fontFamily: "'Anton', sans-serif",
              fontSize: 92,
              lineHeight: 0.92,
              letterSpacing: '-0.03em',
              color: '#FFFFFF',
              transform: `skewX(${skew.toFixed(2)}deg)`,
              transformOrigin: '0 100%',
            }}
          >
            GIRA <span style={{color: '#38BDF8'}}>180°</span>
          </div>
          <div style={{fontFamily: "'Inter', sans-serif", fontSize: 38, fontWeight: 700, color: 'rgba(255,255,255,0.78)', marginTop: 14}}>
            a mão gira o projetor na mesa
          </div>
        </div>
      </div>
      <BayramVinheta forca={0.42} />
      <BayramTitulo linha1="NO HY300," linha2="VOCÊ GIRA" destaque="180 GRAUS" corDestaque="#38BDF8" />
    </AbsoluteFill>
  );
};
