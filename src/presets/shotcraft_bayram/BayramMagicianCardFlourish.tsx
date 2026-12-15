import React, {useId} from 'react';
import {AbsoluteFill, Easing, Loop, interpolate, useCurrentFrame} from 'remotion';
import {
  BAYRAM_EASE,
  BayramPilula,
  BayramTitulo,
  BayramVideoCamada,
  BayramVinheta,
  bayramAlpha,
  bayramMix,
  bayramRamp,
} from './bayram-helpers';
import type {BayramCenaMeta} from './bayram-timeline';

/**
 * PORTADO de `shotcraft_biblioteca/demos/opening/magician-card-flourish/MagicianCardFlourish.tsx`
 * Fórmulas intactas: TAKEOFF=9, FLASH_END=12, FLIGHT=48, LAND=57, SHEEN_START=LAND+8,
 * SHEEN_DUR=26, TURNS=13, FOCAL=900, z=14000*(1-tp), scale=FINAL*(FOCAL/(FOCAL+z)),
 * spinP/tp por partes (0.4 / 0.14), arco seno, eixo AX=CARD_W/hypot, AY=CARD_H/hypot,
 * `perspective(1300*FINAL) rotate3d(AX,AY,0,theta)`, SpawnFlash com interpolate
 * (grow [0,2.5], shrink [6,TAKEOFF,FLASH_END], flicker senos, rot 0→90).
 * Único desvio forçado: `@remotion/motion-blur` (CameraMotionBlur) NÃO está instalado
 * e instalar é proibido — substituído por blur CSS proporcional à velocidade angular
 * (mesma ideia do SpeedBlur de Polish.tsx). FINAL_SCALE 1.72→1.35 p/ caber no retrato.
 */
const CARD_W = 380;
const CARD_H = 540;
const HYP = Math.hypot(CARD_W, CARD_H);
const AX = CARD_W / HYP;
const AY = CARD_H / HYP;
const TAKEOFF = 9;
const FLASH_END = 12;
const FLIGHT = 48;
const LAND = TAKEOFF + FLIGHT;
const SHEEN_START = LAND + 8;
const SHEEN_DUR = 26;
const TURNS = 13;
const FINAL_SCALE = 1.35;
const CX = 540;
const CY = 940;

const flight = (f: number) => {
  const tEff = Math.min(1, Math.max(0, (f - TAKEOFF) / FLIGHT));
  const spinP = tEff < 0.4 ? tEff * 1.55 : 0.62 + 0.38 * (1 - Math.pow(1 - (tEff - 0.4) / 0.6, 2.4));
  const theta = TURNS * 360 * Math.min(1, spinP);
  const tp = tEff < 0.14 ? 0.06 * (tEff / 0.14) ** 2 : 0.06 + 0.94 * (1 - Math.pow(1 - (tEff - 0.14) / 0.86, 3));
  const arc = Math.sin(tp * Math.PI);
  const cx = CX + arc * 150;
  const cy = CY - arc * 180;
  const FOCAL = 900;
  const z = 14000 * (1 - tp);
  const scale = FINAL_SCALE * (FOCAL / (FOCAL + z));
  return {theta, cx, cy, scale};
};

const SpawnFlashBayram: React.FC<{f: number}> = ({f}) => {
  const id = `mcf-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  if (f > FLASH_END) return null;
  const grow = interpolate(f, [0, 2.5], [0.2, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad)});
  const shrink = interpolate(f, [6, TAKEOFF, FLASH_END], [1, 0.3, 0.05], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.quad)});
  const s = grow * shrink;
  const flicker = 0.94 + 0.06 * (0.5 + 0.5 * Math.sin(f * 1.9) * Math.sin(f * 0.83 + 1.7));
  const opacity = interpolate(f, [0, 1.5, 6, FLASH_END], [0.35, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) * flicker;
  const rot = interpolate(f, [0, FLASH_END], [0, 90], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad)});
  return (
    <div style={{position: 'absolute', left: CX, top: CY, width: 0, height: 0, transform: `scale(${s})`, opacity, pointerEvents: 'none'}}>
      <svg width={520} height={520} viewBox="-260 -260 520 520" style={{position: 'absolute', left: -260, top: -260, transform: `rotate(${(-rot * 0.6).toFixed(2)}deg)`}}>
        <defs>
          <radialGradient id={id} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
        </defs>
        {Array.from({length: 12}, (_, i) => {
          const deg = i * 30;
          const ln = 90 + ((i * 37) % 3) * 34;
          return (
            <g key={deg} transform={`rotate(${deg})`} opacity={0.85}>
              <path d={`M 0 -3 L ${ln} 0 L 0 3 Z`} fill={`url(#${id})`} transform="scale(-1,1)" />
            </g>
          );
        })}
        <circle r={26} fill="#FFFFFF" />
      </svg>
    </div>
  );
};

const FrenteCartao: React.FC<{theta: number}> = ({theta}) => {
  const holo = (theta * 0.9) % 360;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        borderRadius: 24 * FINAL_SCALE,
        overflow: 'hidden',
        background: 'linear-gradient(160deg, #232429 0%, #121317 70%)',
        border: '2px solid rgba(255,255,255,0.16)',
        boxShadow: '0 34px 80px rgba(0,0,0,0.55)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        padding: 36,
        boxSizing: 'border-box',
      }}
    >
      <div style={{fontFamily: "'Anton', sans-serif", fontSize: 64, color: '#FFFFFF', lineHeight: 0.98, textAlign: 'center'}}>
        CINEMA
        <br />
        <span style={{color: '#F59E0B'}}>NO QUARTO</span>
      </div>
      <div style={{fontFamily: "'Inter', sans-serif", fontSize: 34, fontWeight: 700, color: 'rgba(255,255,255,0.78)', textAlign: 'center'}}>
        projetor HY300 portátil
      </div>
      <div style={{marginTop: 12, padding: '12px 30px', borderRadius: 999, background: '#F59E0B', color: '#14161C', fontFamily: "'Inter', sans-serif", fontSize: 36, fontWeight: 800}}>
        130″ • TETO • 180°
      </div>
      <div style={{display: 'flex', gap: 12, marginTop: 26}}>
        {['ANDROID', 'WI-FI', '▶ PLAY'].map((chip) => (
          <span key={chip} style={{padding: '10px 22px', borderRadius: 999, border: '2px solid rgba(255,255,255,0.35)', color: '#FFFFFF', fontFamily: "'Inter', sans-serif", fontSize: 30, fontWeight: 800, letterSpacing: '0.05em'}}>
            {chip}
          </span>
        ))}
      </div>
      {/* holograma que gira com o theta, como no CardFace original */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          mixBlendMode: 'screen',
          opacity: 0.18,
          background: `linear-gradient(${holo.toFixed(1)}deg, rgba(56,189,248,0.5), rgba(245,158,11,0.4))`,
        }}
      />
    </div>
  );
};

const VersoCartao: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      borderRadius: 24 * FINAL_SCALE,
      background: 'radial-gradient(circle at 50% 42%, #2A2D36 0%, #14161C 72%)',
      border: '2px solid rgba(245,158,11,0.55)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 34px 80px rgba(0,0,0,0.55)',
    }}
  >
    <svg width={180} height={180} viewBox="0 0 128 128">
      <path d="M16 16h96v26H42v44h70v26H16V16Z" fill="#F5F3EE" />
      <path d="M92 48h28L84 84H56l36-36Z" fill="#F59E0B" />
    </svg>
  </div>
);

export const BayramMagicianCardFlourish: React.FC<{cena: BayramCenaMeta}> = ({cena}) => {
  const frame = useCurrentFrame();
  const {theta, cx, cy, scale} = flight(frame);
  const facingBack = Math.cos((theta * Math.PI) / 180) < 0;
  const sheenP = bayramRamp(frame, SHEEN_START, SHEEN_DUR, BAYRAM_EASE.smooth);
  const sheenOn = frame >= SHEEN_START && frame <= SHEEN_START + SHEEN_DUR;
  const W = CARD_W * FINAL_SCALE;
  const H = CARD_H * FINAL_SCALE;
  const landed = frame >= LAND;
  const sin = Math.sin((theta * Math.PI) / 180);
  // blur de movimento substituto do CameraMotionBlur: ∝ |Δtheta| por frame
  const dTheta = Math.abs(flight(frame).theta - flight(Math.max(0, frame - 1)).theta);
  const motionBlur = Math.min(9, Math.max(0, (dTheta - 6) * 0.045));

  const pulse = bayramRamp(frame, LAND, 22, BAYRAM_EASE.out);
  const lit = bayramRamp(frame, LAND - 6, 30, BAYRAM_EASE.out);
  const backGlow = lit * (1 + 0.06 * Math.sin((frame - LAND) / 16));
  const copyIn = bayramRamp(frame, LAND + 16, 22, BAYRAM_EASE.snappy);
  const ctaIn = bayramRamp(frame, LAND + 34, 20, BAYRAM_EASE.snappy);

  return (
    <AbsoluteFill style={{backgroundColor: '#07070D'}}>
      <Loop durationInFrames={92}>
        <BayramVideoCamada
          src={cena.takeSrc}
          startFrom={cena.startFrom}
          duracaoFrames={92}
          playbackRate={1}
          objectPosition={cena.objectPosition}
          estilo={{opacity: 0.5, filter: 'brightness(0.75)', transform: 'scale(1.45)'}}
        />
      </Loop>
      <BayramVinheta forca={0.34} />
      <BayramTitulo linha1="QUER UM CINEMA" linha2="NO QUARTO?" corDestaque="#F59E0B" estilo={{opacity: 1 - copyIn * 0.22}} />
      {/* halo de pouso */}
      <div
        style={{
          position: 'absolute',
          left: CX - 620,
          top: CY - 560,
          width: 1240,
          height: 1120,
          opacity: backGlow * 0.5,
          background: 'radial-gradient(circle, rgba(245,158,11,0.4) 0%, rgba(245,158,11,0) 65%)',
          pointerEvents: 'none',
        }}
      />
      <SpawnFlashBayram f={frame} />
      {/* anel de pouso */}
      {frame >= LAND && frame <= LAND + 22 && (
        <div
          style={{
            position: 'absolute',
            left: CX - (W / 2) * (1 + pulse * 0.14),
            top: CY - (H / 2) * (1 + pulse * 0.14),
            width: W * (1 + pulse * 0.14),
            height: H * (1 + pulse * 0.14),
            borderRadius: 24 * FINAL_SCALE,
            border: `3px solid ${bayramAlpha('#F59E0B', (1 - pulse) * 0.9)}`,
            transform: `scale(${1 + pulse * 0.06})`,
            opacity: (1 - pulse) * 0.9,
            pointerEvents: 'none',
          }}
        />
      )}
      {/* o cartão */}
      <div
        style={{
          position: 'absolute',
          left: cx - W / 2,
          top: cy - H / 2,
          width: W,
          height: H,
          transform: `scale(${scale / FINAL_SCALE})`,
          transformOrigin: '50% 50%',
          opacity: frame >= TAKEOFF ? 1 : 0,
          filter: motionBlur > 0.3 ? `blur(${motionBlur.toFixed(1)}px)` : undefined,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `perspective(${1300 * FINAL_SCALE}px) rotate3d(${AX.toFixed(4)}, ${AY.toFixed(4)}, 0, ${theta.toFixed(2)}deg)`,
            transformOrigin: '50% 50%',
            transformStyle: 'preserve-3d',
          }}
        >
          <div style={{opacity: facingBack ? 0 : 1, position: 'absolute', inset: 0, backfaceVisibility: 'hidden'}}>
            <FrenteCartao theta={theta} />
          </div>
          <div style={{opacity: facingBack ? 1 : 0, position: 'absolute', inset: 0, transform: 'rotateY(180deg)', backfaceVisibility: 'hidden'}}>
            <VersoCartao />
          </div>
          {sheenOn && (
            <div style={{position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 24 * FINAL_SCALE, pointerEvents: 'none'}}>
              <div
                style={{
                  position: 'absolute',
                  top: '-45%',
                  bottom: '-45%',
                  left: `${(-70 + sheenP * 215).toFixed(1)}%`,
                  width: '34%',
                  transform: 'rotate(16deg)',
                  background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.55), rgba(255,255,255,0))',
                  mixBlendMode: 'screen',
                }}
              />
            </div>
          )}
        </div>
        {void sin}
      </div>
      {/* selo + CTA final (único) */}
      <BayramPilula texto="LINK NO CARRINHO LARANJA" cor="#F59E0B" top={CY + H / 2 + 46} estilo={{opacity: copyIn, transform: `translateY(${bayramMix(26, 0, copyIn).toFixed(1)}px)`}} />
      <div
        style={{
          position: 'absolute',
          left: 140,
          top: 1440,
          width: 800,
          height: 96,
          borderRadius: 999,
          background: 'linear-gradient(180deg, #FF8A3D, #F96D1B)',
          boxShadow: '0 22px 50px rgba(249,109,27,0.45), inset 0 2px 0 rgba(255,255,255,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: "'Inter', sans-serif",
          fontSize: 44,
          fontWeight: 800,
          letterSpacing: '0.04em',
          color: '#FFFFFF',
          opacity: ctaIn,
          transform: `translateY(${bayramMix(30, 0, ctaIn).toFixed(1)}px) scale(${bayramMix(0.94, 1, ctaIn).toFixed(3)})`,
        }}
      >
        VER NO CARRINHO ↓
      </div>
    </AbsoluteFill>
  );
};
