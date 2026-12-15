import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {
  BAYRAM_EASE,
  BayramTitulo,
  bayramBezier,
  BayramVideoCamada,
  BayramVinheta,
  bayramAlpha,
  bayramHash,
  bayramMix,
  bayramRamp,
  bayramSoftShadow,
  bayramSpringAt,
} from './bayram-helpers';
import type {BayramCenaMeta} from './bayram-timeline';

/**
 * PORTADO de `shotcraft_biblioteca/demos/effects/slam-entrance-moves/ScoreSlam.tsx`
 * Constantes/fórmulas intactas: IMPACT=15, SLAM0=9, EASE_IN_QUAD=bezier(0.55,0.085,0.68,0.53),
 * preScale mix(2.75,2.6,hover) → drop a 0.965 → settle springAt(damping14,stiffness260),
 * rot mix(5,0,drop), dy mix(-40-30*hover,0,drop), cardOp, height01→dof=height01*10,
 * flash [0.22,0.12,0.04], ring mix(120,1500)/ringW mix(9,1.5), sparks/shards/shake
 * amp=18*exp(-t*0.85), digitPop springAt(damping13,stiffness300).
 * Adaptação: placar 1240x400 (1920x1080) → cartão 840x360 no retrato; "3 × MIL" no lugar do placar.
 */
const IMPACT = 15;
const SLAM0 = 9;
const GOLD = '#E4C58A';
const EASE_IN_QUAD = bayramBezier(0.55, 0.085, 0.68, 0.53);

const SHARDS = Array.from({length: 14}, (_, i) => {
  const ang = (i / 14) * Math.PI * 2 + (bayramHash(i + 3) - 0.5) * 0.5;
  return {ang, dist: 190 + bayramHash(i * 3 + 1) * 260, size: 7 + bayramHash(i * 5 + 2) * 15, spin: (bayramHash(i * 7 + 4) - 0.5) * 320};
});
const SPARKS = Array.from({length: 16}, (_, i) => ({
  ang: (i / 16) * Math.PI * 2 + 0.2,
  dist: 120 + bayramHash(i * 11 + 5) * 200,
  len: 60 + bayramHash(i * 13 + 6) * 90,
}));

export const BayramScoreSlam: React.FC<{cena: BayramCenaMeta}> = ({cena}) => {
  const frame = useCurrentFrame();
  const duracao = cena.fim - cena.inicio;

  const hover = bayramRamp(frame, 0, SLAM0, BAYRAM_EASE.smooth);
  const drop = bayramRamp(frame, SLAM0, IMPACT - SLAM0, EASE_IN_QUAD);
  const preScale = bayramMix(2.75, 2.6, hover);
  const settle = bayramSpringAt(frame, IMPACT, {damping: 14, stiffness: 260});
  const scale = frame < IMPACT ? bayramMix(preScale, 0.965, drop) : bayramMix(0.965, 1, settle);
  const rot = bayramMix(5, 0, drop);
  const dy = frame < IMPACT ? bayramMix(-40 - 30 * hover, 0, drop) : 0;
  const cardOp = bayramRamp(frame, 0, 6, BAYRAM_EASE.out) * bayramMix(0.6, 1, drop);
  const height01 = Math.min(1, Math.max(0, (scale - 1) / 1.75));
  const dof = height01 * 10;
  const cardShadow = `${bayramSoftShadow(10 + height01 * 40, {strength: 1.6, color: '#000000'})}, 0 0 ${Math.round(dof * 4)}px rgba(228,197,138,0.35)`;

  const t = frame - IMPACT;
  const amp = t >= 0 ? 18 * Math.exp(-t * 0.85) : 0;
  const shakeX = t >= 0 ? amp * Math.sin(t * 2.7) : 0;
  const shakeY = t >= 0 ? amp * 0.6 * Math.sin(t * 3.4 + 0.7) : 0;

  const flash = frame >= IMPACT && frame < IMPACT + 3 ? [0.22, 0.12, 0.04][frame - IMPACT] : 0;
  const ringT = bayramRamp(frame, IMPACT, 16, BAYRAM_EASE.snappy);
  const ringLin = bayramRamp(frame, IMPACT, 16, BAYRAM_EASE.linear);
  const ringOn = frame >= IMPACT && frame < IMPACT + 16;
  const ringD = bayramMix(120, 1500, ringT);
  const ringOp = ringLin < 0.6 ? bayramMix(1, 0.65, ringLin / 0.6) : bayramMix(0.65, 0, (ringLin - 0.6) / 0.4);
  const ringW = bayramMix(9, 1.5, ringT);

  const shT = bayramRamp(frame, IMPACT, 20, BAYRAM_EASE.out);
  const shLin = bayramRamp(frame, IMPACT, 20, BAYRAM_EASE.linear);
  const shOn = frame >= IMPACT && frame < IMPACT + 20;
  const spT = bayramRamp(frame, IMPACT, 10, bayramBezier(0.1, 0.9, 0.2, 1));
  const spLin = bayramRamp(frame, IMPACT, 10, BAYRAM_EASE.linear);
  const spOn = frame >= IMPACT && frame < IMPACT + 10;

  const digitPop = (start: number) => (frame < start ? 0 : bayramSpringAt(frame, start, {damping: 13, stiffness: 300}));
  const d1 = digitPop(IMPACT + 3);
  const d2 = digitPop(IMPACT + 6);
  const tag = bayramRamp(frame, IMPACT + 9, 12, BAYRAM_EASE.snappy);
  const underline = bayramRamp(frame, IMPACT + 13, 14, BAYRAM_EASE.snappy);
  const push = 1 + 0.02 * bayramRamp(frame, IMPACT, 120, BAYRAM_EASE.swift);

  const CX = 540;
  const CY = 820;
  const CW = 840;
  const CH = 360;

  return (
    <AbsoluteFill style={{backgroundColor: '#0B0D12'}}>
      <BayramVideoCamada
        src={cena.takeSrc}
        startFrom={cena.startFrom}
        duracaoFrames={duracao}
        playbackRate={cena.playbackRate}
        objectPosition={cena.objectPosition}
        estilo={{opacity: 0.8, transform: 'scale(1.5)'}}
      />
      <div style={{position: 'absolute', inset: -40, transform: `translate(${shakeX.toFixed(2)}px, ${shakeY.toFixed(2)}px)`}}>
        <div style={{position: 'absolute', inset: 40, transform: `scale(${push.toFixed(5)})`}}>
          {ringOn && (
            <>
              <div style={{position: 'absolute', left: CX - ringD / 2, top: CY - ringD / 2, width: ringD, height: ringD, borderRadius: '50%', border: `${ringW.toFixed(2)}px solid ${bayramAlpha(GOLD, 0.85 * ringOp)}`, opacity: ringOp}} />
              <div style={{position: 'absolute', left: CX - ringD / 2, top: CY - ringD / 2, width: ringD, height: ringD, borderRadius: '50%', border: `${Math.max(1, ringW * 0.4).toFixed(2)}px solid rgba(255,255,255,${(0.9 * ringOp).toFixed(3)})`, opacity: ringOp}} />
            </>
          )}
          {spOn &&
            SPARKS.map((s, i) => {
              const r = 160 + s.dist * spT;
              const len = s.len * (1 - spLin) + 6;
              return (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: CX + Math.cos(s.ang) * r,
                    top: CY + Math.sin(s.ang) * r,
                    width: len,
                    height: 3,
                    borderRadius: 2,
                    background: `linear-gradient(90deg, ${bayramAlpha('#fff3d6', 0)}, #fffaf0)`,
                    transform: `rotate(${((s.ang * 180) / Math.PI).toFixed(1)}deg)`,
                    opacity: 1 - spLin,
                    boxShadow: `0 0 10px ${bayramAlpha(GOLD, 0.8)}`,
                  }}
                />
              );
            })}
          {/* Cartão-placar */}
          <div
            style={{
              position: 'absolute',
              left: CX - CW / 2,
              top: CY - CH / 2,
              width: CW,
              height: CH,
              borderRadius: 36,
              background: 'linear-gradient(180deg, #232429 0%, #16171a 100%)',
              boxShadow: cardShadow,
              opacity: cardOp,
              transform: `translateY(${dy.toFixed(2)}px) rotate(${rot.toFixed(3)}deg) scale(${scale.toFixed(4)})`,
              filter: dof > 0.4 ? `blur(${dof.toFixed(1)}px)` : undefined,
              padding: '44px 52px',
              boxSizing: 'border-box',
            }}
          >
            <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 3, borderRadius: 3, background: GOLD, opacity: 0.9}} />
            <div
              style={{
                position: 'absolute',
                left: 52,
                top: -26,
                padding: '8px 22px',
                borderRadius: 999,
                background: GOLD,
                color: '#14161C',
                fontFamily: "'Inter', sans-serif",
                fontSize: 30,
                fontWeight: 800,
                letterSpacing: '0.12em',
                transform: `translateY(${bayramMix(64, 0, tag).toFixed(2)}px)`,
                opacity: tag,
              }}
            >
              TV TRADICIONAL
            </div>
            <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 36, marginTop: 34}}>
              <div style={{position: 'relative', transform: `scale(${bayramMix(1.16, 1, d1).toFixed(4)})`}}>
                <span style={{fontFamily: "'Anton', sans-serif", fontSize: 150, color: '#F4F4F2', lineHeight: 1}}>3</span>
                <div style={{position: 'absolute', left: 6, right: 6, bottom: -6, height: 8, borderRadius: 4, background: GOLD, transformOrigin: '0 50%', transform: `scaleX(${underline.toFixed(4)})`, boxShadow: `0 0 18px ${bayramAlpha(GOLD, 0.6)}`}} />
              </div>
              <span style={{fontFamily: "'Anton', sans-serif", fontSize: 96, color: '#FFFFFF'}}>×</span>
              <div style={{transform: `scale(${bayramMix(1.16, 1, d2).toFixed(4)})`}}>
                <span style={{fontFamily: "'Anton', sans-serif", fontSize: 118, color: '#A3A5AB', lineHeight: 1}}>MIL</span>
              </div>
            </div>
            <div style={{marginTop: 30, textAlign: 'center', fontFamily: "'Inter', sans-serif", fontSize: 36, fontWeight: 600, color: '#A3A5AB', letterSpacing: '0.04em'}}>
              REAIS NA PAREDE — APOSENTADOS
            </div>
          </div>
          {shOn &&
            SHARDS.map((d, i) => {
              const dx = Math.cos(d.ang) * d.dist * shT;
              const dyy = Math.sin(d.ang) * d.dist * 0.75 * shT + 260 * shLin * shLin;
              const s = d.size * (1 - 0.55 * shLin);
              const flip = Math.abs(Math.cos(shLin * Math.PI * 1.6 + i));
              return (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: CX + dx,
                    top: CY + dyy,
                    width: s,
                    height: s * 0.6,
                    background: GOLD,
                    opacity: shLin < 0.7 ? 1 : 1 - (shLin - 0.7) / 0.3,
                    transform: `rotate(${(d.spin * shT).toFixed(1)}deg) scaleY(${Math.max(0.15, flip).toFixed(3)})`,
                  }}
                />
              );
            })}
        </div>
      </div>
      <BayramVinheta forca={0.38} />
      <BayramTitulo linha1="APOSENTOU UMA" linha2="TV DE" destaque="TRÊS MIL" corDestaque="#EF4444" />
      {flash > 0 && <div style={{position: 'absolute', inset: 0, background: '#fffaf0', opacity: flash, mixBlendMode: 'screen'}} />}
    </AbsoluteFill>
  );
};
