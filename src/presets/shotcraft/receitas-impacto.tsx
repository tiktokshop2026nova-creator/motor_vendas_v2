import React from 'react';
import {Loop} from 'remotion';
import {
  SHOTCRAFT_ASSETS,
  SHOTCRAFT_COR,
  SHOTCRAFT_FONTE_TEXTO,
  SHOTCRAFT_H,
  SHOTCRAFT_W,
  shotcraftClamp,
  shotcraftHash,
  shotcraftInCubic,
  shotcraftMix,
  shotcraftOutCubic,
  shotcraftRampa,
  shotcraftSmooth,
} from './tokens';
import {
  ShotcraftBrackets,
  ShotcraftImagemCamada,
  ShotcraftPilula,
  ShotcraftTitulo,
  ShotcraftVinheta,
} from './componentes';

export type RenderVideoShotcraft = (
  startFrom: number,
  estilo?: React.CSSProperties,
) => React.ReactNode;

/* =========================================================================
 * 5) beat-cut-moves / paparazzi-flash — 三闪硬切 + 层层逼近裁切 + hold
 * =======================================================================*/
const FLASH_FRAMES = [30, 52, 70];
const ZOOMS = [1.0, 1.2, 1.42];
const FOCOS = ['50% 50%', '50% 46%', '50% 44%'];

export const ShotcraftPaparazziFlash: React.FC<{
  frame: number;
  duracao: number;
  video: React.ReactNode;
}> = ({frame, duracao, video}) => {
  let seg = -1;
  for (let i = 0; i < FLASH_FRAMES.length; i++) if (frame >= FLASH_FRAMES[i]) seg = i;

  const flash = FLASH_FRAMES.reduce((m, f) => {
    if (frame < f || frame > f + 4) return m;
    return Math.max(m, 0.95 * (1 - shotcraftRampa(frame, f, 4, shotcraftOutCubic)));
  }, 0);
  const desdeFlash = seg >= 0 ? frame - FLASH_FRAMES[seg] : 0;
  const settle = seg >= 0 ? 1 - shotcraftRampa(desdeFlash, 0, 6, shotcraftOutCubic) : 0;
  const bloom = seg >= 0 ? 1 - shotcraftRampa(desdeFlash, 0, 7, shotcraftOutCubic) : 0;
  const zoom = seg < 0
    ? shotcraftMix(1.03, 1.09, shotcraftRampa(frame, 0, 30, shotcraftSmooth))
    : ZOOMS[seg] * (1 + 0.03 * settle);
  const jitter = flash > 0.01 ? (shotcraftHash(frame * 7) - 0.5) * 5 : 0;
  const holdPush = seg === 2 ? 1 + 0.014 * shotcraftRampa(frame - 76, 0, duracao - 76, shotcraftSmooth) : 1;

  return (
    <>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${jitter.toFixed(2)}px, ${(settle * -12).toFixed(2)}px) scale(${(zoom * holdPush).toFixed(5)})`,
          transformOrigin: seg < 0 ? '50% 50%' : FOCOS[seg],
          filter: seg >= 0
            ? `brightness(${(1 + 0.2 * bloom).toFixed(3)}) contrast(${(1.06 - 0.12 * bloom).toFixed(3)}) saturate(${(0.84 - 0.16 * bloom).toFixed(3)})`
            : undefined,
        }}
      >
        {video}
      </div>
      <ShotcraftVinheta forca={0.56} />
      <ShotcraftBrackets x={56} y={210} w={SHOTCRAFT_W - 196} h={1180} cor="#FFFFFF" espessura={3} opacidade={0.42} />
      <ShotcraftTitulo
        linha1="APOSENTOU UMA"
        linha2="TV DE"
        destaque="TRÊS MIL"
        corDestaque={SHOTCRAFT_COR.vermelho}
        tamanho={88}
      />
      <ShotcraftPilula
        texto={`TAKE ${String(Math.max(1, seg + 1)).padStart(2, '0')}`}
        cor={SHOTCRAFT_COR.ambar}
        top={884}
      />
      {flash > 0.004 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: flash,
            background: 'radial-gradient(ellipse 84% 86% at 50% 44%, #ffffff 0%, #ffffff 48%, rgba(250,250,255,0.82) 100%)',
          }}
        />
      )}
    </>
  );
};

/* =========================================================================
 * 6) speed-ramp-freeze / freeze-annotate — 流动 → 定格圈注 → 解冻
 *    Congelamento real feito com Loop durationInFrames={1} (determinístico).
 * =======================================================================*/
const FREEZE = 45;
const THAW = 112;

export const ShotcraftFreezeAnnotate: React.FC<{
  frame: number;
  duracao: number;
  startFrom: number;
  renderVideo: RenderVideoShotcraft;
}> = ({frame, duracao, startFrom, renderVideo}) => {
  const congelado = frame >= FREEZE && frame < THAW;
  const deslocCongelado = frame <= FREEZE ? frame : FREEZE;
  const quadroVideo = frame >= THAW
    ? Math.min(startFrom + FREEZE + Math.round((frame - THAW) * 1.6), 590)
    : startFrom + deslocCongelado;

  const foco = shotcraftRampa(frame, FREEZE, 10, shotcraftOutCubic) *
    (1 - shotcraftRampa(frame, THAW - 8, 10, shotcraftOutCubic));
  const flash = frame >= FREEZE ? 1 - shotcraftRampa(frame - FREEZE, 0, 4, shotcraftOutCubic) : 0;
  const descricao = shotcraftRampa(frame, FREEZE + 10, 10, shotcraftOutCubic);
  const seta = shotcraftRampa(frame, FREEZE + 22, 8, shotcraftOutCubic);
  const tintaVisivel = congelado || (frame >= THAW - 8 && frame < THAW + 4);
  const opacidadeTinta = tintaVisivel
    ? shotcraftClamp((THAW + 4 - frame) / 8) * shotcraftClamp((frame - FREEZE) / 6)
    : 0;

  const raioX = 310;
  const raioY = 200;
  const cx = 540;
  const cy = 900;
  const N = 96;
  const pts: string[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const ang = -2.3 + u * Math.PI * 2 * 1.06;
    const k = 1 - 0.04 * u;
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    const px = Math.sign(c) * Math.pow(Math.abs(c), 2 / 3) * raioX * k;
    const py = Math.sign(s) * Math.pow(Math.abs(s), 2 / 3) * raioY * k;
    pts.push(`${(cx + px).toFixed(1)} ${(cy + py).toFixed(1)}`);
  }
  const circulo = `M ${pts.join(' L ')}`;
  const codigoTempo = congelado
    ? '00:00:00:45'
    : `00:00:01:${String(Math.min(59, Math.floor(quadroVideo / 30))).padStart(2, '0')}`;

  return (
    <>
      {congelado ? (
        <Loop durationInFrames={1}>{renderVideo(startFrom + FREEZE)}</Loop>
      ) : (
        renderVideo(quadroVideo)
      )}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(180deg, rgba(8,10,16,0.55) 0%, rgba(8,10,16,0.05) 44%, rgba(8,10,16,0.72) 100%)`,
        }}
      />
      {/*目标被"拾起": 轻微放大 + 其余退暗 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `rgba(4,6,12,${(0.32 * foco).toFixed(3)})`,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 48,
          top: 96,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          fontFamily: SHOTCRAFT_FONTE_TEXTO,
          fontSize: 28,
          fontWeight: 800,
          letterSpacing: 2,
          color: SHOTCRAFT_COR.branco,
        }}
      >
        <div
          style={{
            padding: '8px 16px',
            borderRadius: 10,
            background: congelado ? SHOTCRAFT_COR.azul : 'rgba(255,255,255,0.14)',
          }}
        >
          {congelado ? '❚❚ PAUSED' : '● REC'}
        </div>
        <span style={{fontVariantNumeric: 'tabular-nums'}}>{codigoTempo}</span>
      </div>
      <ShotcraftBrackets
        x={56}
        y={210}
        w={SHOTCRAFT_W - 196}
        h={1180}
        cor={SHOTCRAFT_COR.azul}
        espessura={5}
        opacidade={foco}
      />
      {opacidadeTinta > 0.002 && (
        <svg
          width={SHOTCRAFT_W}
          height={SHOTCRAFT_H}
          viewBox={`0 0 ${SHOTCRAFT_W} ${SHOTCRAFT_H}`}
          style={{position: 'absolute', inset: 0, pointerEvents: 'none', opacity: opacidadeTinta}}
        >
          <path
            d={circulo}
            fill="none"
            stroke={SHOTCRAFT_COR.azul}
            strokeWidth={11}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - descricao}
          />
          <path
            d={`M 840 690 Q 800 680 ${cx + raioX * 0.72} ${cy - raioY * 0.78}`}
            fill="none"
            stroke={SHOTCRAFT_COR.azul}
            strokeWidth={8}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - seta}
          />
        </svg>
      )}
      <ShotcraftTitulo
        linha1="CHOQUE DE"
        linha2="TELAS:"
        destaque="50 × 130"
        corDestaque={SHOTCRAFT_COR.azul}
        tamanho={88}
      />
      {/* prancha real do comparativo na zona baixa (fora do rodapé) */}
      <div
        style={{
          position: 'absolute',
          left: 48,
          top: 1280,
          width: 300,
          height: 224,
          borderRadius: 16,
          overflow: 'hidden',
          opacity: opacidadeTinta,
          boxShadow: '0 18px 44px -12px rgba(0,0,0,0.8)',
        }}
      >
        <ShotcraftImagemCamada src={SHOTCRAFT_ASSETS.prancha50vs130} />
      </div>
      <ShotcraftPilula
        texto="CINEMA PORTÁTIL DE 130"
        left={392}
        top={1430}
        cor={SHOTCRAFT_COR.azul}
        estilo={{opacity: opacidadeTinta}}
      />
      {flash > 0.004 && <div style={{position: 'absolute', inset: 0, background: '#ffffff', opacity: 0.7 * flash}} />}
    </>
  );
};

/* =========================================================================
 * 7) impact-feedback / anime-impact — 急推撞停 3f 负片 + 集中线, 然后 CTA
 * =======================================================================*/
const IMPACTO_INICIO = 6;
const IMPACTO_FIM = 9;

const SpeedLinesShotcraft: React.FC<{phase: number}> = ({phase}) => {
  const cx = 540;
  const cy = 780;
  const rnd = (i: number) => shotcraftHash(i * 13 + phase * 101);
  const polygon = (i: number, n: number, larga: boolean) => {
    const ang = ((i + 0.5) / n) * Math.PI * 2 + (rnd(i * 3) - 0.5) * 0.2;
    const r0 = (larga ? 250 : 360) + rnd(i * 3 + 1) * 180;
    const halfW = (larga ? 15 : 4) / 1200;
    const ax = cx + Math.cos(ang) * r0 * 1.1;
    const ay = cy + Math.sin(ang) * r0;
    const p1 = `${cx + Math.cos(ang - halfW) * 1200},${cy + Math.sin(ang - halfW) * 1200}`;
    const p2 = `${cx + Math.cos(ang + halfW) * 1200},${cy + Math.sin(ang + halfW) * 1200}`;
    return `${ax.toFixed(1)},${ay.toFixed(1)} ${p1} ${p2}`;
  };
  return (
    <svg width={SHOTCRAFT_W} height={SHOTCRAFT_H} viewBox={`0 0 ${SHOTCRAFT_W} ${SHOTCRAFT_H}`} style={{position: 'absolute', inset: 0}}>
      {Array.from({length: 30}, (_, i) => (
        <polygon key={`g${i}`} points={polygon(i, 30, true)} fill={i % 5 === 0 ? '#0B0D12' : '#F5F4F0'} opacity={0.9} />
      ))}
      {Array.from({length: 20}, (_, i) => (
        <polygon key={`f${i}`} points={polygon(i + 0.4, 20, false)} fill="#F5F4F0" opacity={0.8} />
      ))}
    </svg>
  );
};

export const ShotcraftAnimeImpact: React.FC<{
  frame: number;
  duracao: number;
  video: React.ReactNode;
}> = ({frame, duracao, video}) => {
  const impacto = frame >= IMPACTO_INICIO && frame < IMPACTO_FIM;
  const fase = impacto ? frame - IMPACTO_INICIO : 0;
  const antes = shotcraftRampa(frame, 0, IMPACTO_INICIO, shotcraftSmooth);
  const escala = impacto ? 1.85 : frame >= IMPACTO_FIM
    ? shotcraftMix(1.85, 1.06, shotcraftRampa(frame - IMPACTO_FIM, 0, 12, shotcraftOutCubic))
    : shotcraftMix(1.02, 0.985, antes);
  const tremor = frame >= IMPACTO_FIM
    ? 7 * Math.exp(-(frame - IMPACTO_FIM) / 2.4)
    : 0;
  const dx = tremor > 0.12 ? tremor * 0.7 * Math.sin((frame - IMPACTO_FIM) * 2.5) : 0;
  const dy = tremor > 0.12 ? tremor * Math.cos((frame - IMPACTO_FIM) * 2.9) : 0;
  const cta = shotcraftRampa(frame, 78, 18, shotcraftOutCubic);
  const seta = shotcraftRampa(frame, 104, 12, shotcraftOutCubic);

  return (
    <>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(${escala.toFixed(4)})`,
          transformOrigin: '50% 42%',
          filter: impacto ? 'invert(1) grayscale(1) contrast(1.4)' : 'saturate(0.9) brightness(0.72)',
        }}
      >
        {video}
      </div>
      {impacto && <SpeedLinesShotcraft phase={fase} />}
      {impacto && (
        <>
          <div style={{position: 'absolute', inset: 0, transform: 'translate(-8px, 4px)', mixBlendMode: 'screen', opacity: 0.42, background: '#ff2a4a'}} />
          <div style={{position: 'absolute', inset: 0, transform: 'translate(8px, -4px)', mixBlendMode: 'screen', opacity: 0.42, background: '#16e0ff'}} />
        </>
      )}
      {!impacto && <ShotcraftVinheta forca={0.62} />}
      {/* scrim do título: no negativo o céu fica branco e o branco sumiria */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 214,
          width: SHOTCRAFT_W,
          height: 320,
          opacity: impacto ? 0.8 : 0.45 * (1 - cta),
          background: 'linear-gradient(180deg, rgba(8,10,16,0.72) 0%, rgba(8,10,16,0) 100%)',
          WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 38%, rgba(0,0,0,1) 72%, rgba(0,0,0,0) 100%)',
          maskImage: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 38%, rgba(0,0,0,1) 72%, rgba(0,0,0,0) 100%)',
        }}
      />
      <ShotcraftTitulo
        linha1="QUER UM CINEMA"
        linha2="NO"
        destaque="QUARTO?"
        corDestaque={SHOTCRAFT_COR.ambar}
        tamanho={86}
        estilo={{opacity: 1 - cta}}
      />
      {/* CTA: botão + seta apontando para baixo, integralmente acima do rodapé (1640) */}
      <div
        style={{
          position: 'absolute',
          left: 48,
          top: 1230,
          width: 780,
          padding: '28px 34px',
          borderRadius: 22,
          background: SHOTCRAFT_COR.ambar,
          boxShadow: '0 26px 70px -24px rgba(245,158,11,0.9)',
          opacity: cta,
          transform: `translateY(${((1 - cta) * 40).toFixed(2)}px)`,
        }}
      >
        <div style={{fontFamily: SHOTCRAFT_FONTE_TEXTO, fontSize: 30, fontWeight: 800, letterSpacing: 3, color: SHOTCRAFT_COR.tinta}}>
          LINK AQUI EMBAIXO
        </div>
        <div style={{fontFamily: '"Anton", Impact, sans-serif', fontSize: 68, color: '#FFFFFF', lineHeight: 1.08, marginTop: 8}}>
          CARRINHO LARANJA
        </div>
      </div>
      <svg
        width={160}
        height={180}
        viewBox="0 0 160 180"
        style={{position: 'absolute', left: 430, top: 1452, opacity: seta, transform: `translateY(${((1 - seta) * -26).toFixed(2)}px)`}}
      >
        <path
          d="M 80 12 L 80 132 M 36 96 L 80 146 L 124 96"
          fill="none"
          stroke={SHOTCRAFT_COR.ambar}
          strokeWidth={18}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <ShotcraftPilula texto="HY300 • CINEMA PORTÁTIL" top={740} estilo={{opacity: 1 - cta}} />
    </>
  );
};
