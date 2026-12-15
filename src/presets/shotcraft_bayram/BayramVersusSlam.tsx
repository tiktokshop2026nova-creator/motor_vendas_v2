import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {
  BAYRAM_EASE,
  BayramVideoCamada,
  BayramVinheta,
  bayramAlpha,
  bayramMix,
  bayramRamp,
  bayramSpringAt,
  bayramVelocity,
} from './bayram-helpers';
import type {BayramCenaMeta} from './bayram-timeline';

/**
 * PORTADO de `shotcraft_biblioteca/demos/transition/transition-hidden-cut/VersusSlam.tsx`
 * Constantes intactas: RUSH=18, IMPACT=28, SEAM_DEG=atan2(230,1080)≈12°,
 * leftXAt=-1240*(1-ramp(rush)^3), settle springAt(damping14,stiffness220),
 * numScale mix(1.05,1,settle), shake env=16*exp(-since/1.7) senos 3.3/4.2,
 * stamp springAt(damping12,stiffness260) scale mix(1.9,1) rotate SEAM-8*(1-stamp),
 * wave mix(130,640), flash 0.85*(1-ramp 3f), verdict ramp(IMPACT+26,18).
 * Adaptação retrato: painéis 50"/130" deslizam das bordas sobre o take T4;
 * o papel do "setup" vira o título-pergunta no topo.
 */
const RUSH = 18;
const IMPACT = 28;
const SEAM_DEG = (Math.atan2(1075 - 845, 1920) * 180) / Math.PI; // ≈6.8° no retrato (altura 1920)
const leftXAt = (f: number) => -1240 * (1 - Math.pow(bayramRamp(f, RUSH, IMPACT - RUSH, BAYRAM_EASE.linear), 3));

export const BayramVersusSlam: React.FC<{cena: BayramCenaMeta}> = ({cena}) => {
  const frame = useCurrentFrame();
  const duracao = cena.fim - cena.inicio;
  const leftX = leftXAt(frame);
  const v = bayramVelocity(leftXAt, frame);
  const preGrow = bayramRamp(frame, 2, 14, BAYRAM_EASE.snappy);
  const preW = bayramMix(2, 6, bayramRamp(frame, RUSH, IMPACT - RUSH, BAYRAM_EASE.exit));

  const impacted = frame >= IMPACT;
  const since = frame - IMPACT;
  const env = since >= 0 ? 16 * Math.exp(-since / 1.7) : 0;
  const shakeX = env * Math.sin(since * 3.3);
  const shakeY = env * 0.55 * Math.sin(since * 4.2 + 0.8);
  const push = 1 + 0.015 * bayramRamp(frame, IMPACT + 10, Math.max(10, duracao - IMPACT - 10), BAYRAM_EASE.smooth);
  const flash = impacted ? 0.85 * (1 - bayramRamp(frame, IMPACT, 3, BAYRAM_EASE.linear)) : 0;
  const stamp = bayramSpringAt(frame, IMPACT, {damping: 12, stiffness: 260});
  const wave = bayramRamp(frame, IMPACT, 16, BAYRAM_EASE.out);
  const lines = bayramRamp(frame, IMPACT, 7, BAYRAM_EASE.out);
  const verdict = bayramRamp(frame, IMPACT + 26, 18, BAYRAM_EASE.snappy);
  const settle = bayramSpringAt(frame, IMPACT + 2, {damping: 14, stiffness: 220});
  const numScale = frame < IMPACT ? 1 : bayramMix(1.05, 1, settle);
  const capL = bayramRamp(frame, IMPACT + 8, 18, BAYRAM_EASE.snappy);
  const capR = bayramRamp(frame, IMPACT + 12, 18, BAYRAM_EASE.snappy);
  const seamOp = frame < IMPACT ? preGrow : 1;

  const painel = (lado: 'L' | 'R') => {
    const left = lado === 'L';
    const cap = left ? capL : capR;
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translateX(${(left ? leftX : -leftX).toFixed(2)}px)`,
          clipPath: left
            ? 'polygon(0 0, 60.6% 0, 39.4% 100%, 0 100%)'
            : 'polygon(60.6% 0, 100% 0, 100% 100%, 39.4% 100%)',
          background: left ? 'rgba(20,16,14,0.88)' : 'rgba(245,244,240,0.94)',
          padding: left ? '300px 0 0 56px' : '300px 140px 0 0',
          boxSizing: 'border-box',
        }}
      >
        <div style={{transform: `scale(${numScale.toFixed(4)})`, transformOrigin: left ? 'left bottom' : 'right bottom', marginLeft: left ? 0 : 'auto', width: left ? undefined : 330, textAlign: left ? 'left' : 'right'}}>
          <div style={{fontFamily: "'Anton', sans-serif", fontSize: left ? 190 : 165, lineHeight: 0.95, color: left ? '#F8F4EC' : '#17130F', letterSpacing: '-0.02em'}}>
            {left ? '50″' : '130″'}
          </div>
          <div style={{fontFamily: "'Inter', sans-serif", fontSize: 40, fontWeight: 700, color: left ? 'rgba(248,244,236,0.75)' : 'rgba(23,19,15,0.8)', opacity: cap, transform: `translateY(${((1 - cap) * 26).toFixed(1)}px)`, marginTop: 18, maxWidth: 360}}>
            {left ? 'tela fixa na parede' : 'cinema que vai com você'}
          </div>
          <div style={{marginTop: 26, display: 'flex', gap: 12, flexDirection: 'column', maxWidth: 380, alignItems: left ? 'flex-start' : 'flex-end', marginLeft: left ? 0 : 'auto'}}>
            {(left ? ['presa na parede', 'só de frente'] : ['gira no teto', 'imagem em 4K']).map((item, i) => (
              <div
                key={item}
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: 36,
                  fontWeight: 800,
                  padding: '10px 20px',
                  borderRadius: 999,
                  width: 'fit-content',
                  background: left ? 'rgba(248,244,236,0.12)' : '#17130F',
                  color: left ? '#F8F4EC' : '#F8F4EC',
                  opacity: cap,
                  transform: `translateY(${((1 - cap) * (20 + i * 6)).toFixed(1)}px)`,
                }}
              >
                {item}
              </div>
            ))}
          </div>
        </div>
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
        estilo={{opacity: 0.34}}
      />
      {/* pergunta de setup enquanto os painéis se preparam */}
      <div style={{position: 'absolute', left: 48, top: 150, width: 850, fontFamily: "'Anton', sans-serif", fontSize: 80, lineHeight: 0.98, color: '#FFFFFF', textShadow: '0 6px 0 rgba(0,0,0,0.35), 0 18px 46px rgba(0,0,0,0.6)', opacity: frame < IMPACT ? preGrow : 0}}>
        OLHA O CHOQUE:
      </div>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${shakeX.toFixed(2)}px, ${shakeY.toFixed(2)}px) scale(${push.toFixed(5)})`}}>
        {painel('L')}
        {painel('R')}
        {/* costura diagonal */}
        <div
          style={{
            position: 'absolute',
            left: 540 - 3,
            top: -260,
            width: Math.max(2, preW),
            height: 2440,
            background: '#F8F4EC',
            transform: `rotate(${SEAM_DEG}deg) scaleY(${frame < IMPACT ? preGrow.toFixed(4) : 1})`,
            transformOrigin: '50% 50%',
            opacity: seamOp,
            boxShadow: '0 0 24px rgba(0,0,0,0.45)',
          }}
        />
        {/* anel de impacto + linhas radiais */}
        {impacted && (
          <>
            <div
              style={{
                position: 'absolute',
                left: 540 - bayramMix(130, 640, wave),
                top: 830 - bayramMix(130, 640, wave),
                width: bayramMix(260, 1280, wave),
                height: bayramMix(260, 1280, wave),
                borderRadius: '50%',
                border: `${bayramMix(14, 1, wave).toFixed(2)}px solid ${bayramAlpha('#F8F4EC', 0.85 * (1 - wave))}`,
              }}
            />
            <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
              {Array.from({length: 12}, (_, i) => {
                const a = (i / 12) * Math.PI * 2 + 0.26;
                const r0 = bayramMix(170, 420, lines);
                const r1 = bayramMix(260, 720, lines);
                return (
                  <line
                    key={i}
                    x1={540 + Math.cos(a) * r0}
                    y1={830 + Math.sin(a) * r0}
                    x2={540 + Math.cos(a) * r1}
                    y2={830 + Math.sin(a) * r1}
                    stroke="#F8F4EC"
                    strokeWidth={bayramMix(8, 2, lines)}
                    strokeLinecap="round"
                    opacity={1 - lines}
                  />
                );
              })}
            </svg>
            {/* selo VS */}
            <div
              style={{
                position: 'absolute',
                left: 540 - 92,
                top: 830 - 92,
                width: 184,
                height: 184,
                borderRadius: '50%',
                background: '#E5432D',
                boxShadow: '0 22px 50px rgba(0,0,0,0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: "'Anton', sans-serif",
                fontSize: 84,
                color: '#FFFFFF',
                transform: `rotate(${(SEAM_DEG - 8 * (1 - stamp)).toFixed(3)}deg) scale(${bayramMix(1.9, 1, stamp).toFixed(4)})`,
                opacity: Math.min(1, stamp * 4),
              }}
            >
              VS
            </div>
          </>
        )}
        {/* veredito */}
        <div
          style={{
            position: 'absolute',
            left: 48,
            top: 1360,
            width: 850,
            padding: '22px 34px',
            borderRadius: 24,
            background: '#E5432D',
            color: '#FFFFFF',
            fontFamily: "'Anton', sans-serif",
            fontSize: 58,
            letterSpacing: '0.01em',
            textAlign: 'center',
            boxShadow: '0 24px 54px rgba(0,0,0,0.45)',
            transform: `translateY(${((1 - verdict) * 40).toFixed(2)}px)`,
            opacity: verdict,
          }}
        >
          130″ PORTÁTIL VENCE
          <span style={{display: 'none'}}>{`v=${v.toFixed(1)}`}</span>
        </div>
      </div>
      <BayramVinheta forca={0.3} />
      {flash > 0 && <AbsoluteFill style={{background: '#F8F4EC', opacity: flash, pointerEvents: 'none'}} />}
    </AbsoluteFill>
  );
};
