import React from 'react';
import {Loop, OffthreadVideo, Img, staticFile} from 'remotion';
import {
  SHOTCRAFT_COR,
  SHOTCRAFT_FONTE_TEXTO,
  SHOTCRAFT_FONTE_TITULO,
  SHOTCRAFT_H,
  SHOTCRAFT_W,
} from './tokens';

/** Camada de vídeo real reaproveitada por todas as receitas.
 *  `transform`/`filter` são injetados pela receita ativa (movimento de câmera). */
export const ShotcraftVideoCamada: React.FC<{
  src: string;
  startFrom: number;
  duracaoRealSeg: number;
  objectPosition?: string;
  playbackRate?: number;
  loopFrames?: number;
  estilo?: React.CSSProperties;
  filter?: string;
}> = ({
  src,
  startFrom,
  duracaoRealSeg,
  objectPosition = 'center 45%',
  playbackRate = 1,
  loopFrames,
  estilo,
  filter,
}) => {
  const video = (
    <OffthreadVideo
      src={staticFile(src)}
      startFrom={startFrom}
      endAt={Math.min(
        Math.round(duracaoRealSeg * 30) - 1,
        startFrom + Math.max(2, Math.round((loopFrames ?? 400) / Math.max(0.5, playbackRate))),
      )}
      playbackRate={playbackRate}
      muted
      volume={0}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        objectPosition,
        ...(filter ? {filter} : {}),
      }}
    />
  );
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', ...estilo}}>
      {loopFrames ? <Loop durationInFrames={loopFrames}>{video}</Loop> : video}
    </div>
  );
};

/** Imagem (prancha) com o mesmo contrato de camada do vídeo. */
export const ShotcraftImagemCamada: React.FC<{
  src: string;
  estilo?: React.CSSProperties;
  objectPosition?: string;
  fit?: 'cover' | 'contain';
}> = ({src, estilo, objectPosition = 'center center', fit = 'cover'}) => (
  <div style={{position: 'absolute', inset: 0, overflow: 'hidden', ...estilo}}>
    <Img
      src={staticFile(src)}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        objectFit: fit,
        objectPosition,
      }}
    />
  </div>
);

/** Título Anton dentro da safe zone (x 48..900, y 230..900). */
export const ShotcraftTitulo: React.FC<{
  linha1: string;
  linha2?: string;
  destaque?: string;
  corDestaque?: string;
  top?: number;
  tamanho?: number;
  estilo?: React.CSSProperties;
}> = ({
  linha1,
  linha2,
  destaque,
  corDestaque = SHOTCRAFT_COR.ambar,
  top = 268,
  tamanho = 86,
  estilo,
}) => (
  <div
    style={{
      position: 'absolute',
      left: 48,
      width: 850,
      top,
      fontFamily: SHOTCRAFT_FONTE_TITULO,
      fontSize: tamanho,
      lineHeight: 0.98,
      letterSpacing: -1,
      color: SHOTCRAFT_COR.branco,
      textShadow: '0 6px 0 rgba(0,0,0,0.32), 0 18px 46px rgba(0,0,0,0.55)',
      ...estilo,
    }}
  >
    <div>{linha1}</div>
    {linha2 ? (
      <div>
        {linha2}{' '}
        {destaque ? <span style={{color: corDestaque}}>{destaque}</span> : null}
      </div>
    ) : destaque ? (
      <span style={{color: corDestaque}}>{destaque}</span>
    ) : null}
  </div>
);

/** Pílula curta, legível e fora da margem direita. */
export const ShotcraftPilula: React.FC<{
  texto: string;
  cor?: string;
  fundo?: string;
  top?: number;
  left?: number;
  estilo?: React.CSSProperties;
}> = ({
  texto,
  cor = SHOTCRAFT_COR.branco,
  fundo = 'rgba(10,12,18,0.78)',
  top = 700,
  left = 48,
  estilo,
}) => (
  <div
    style={{
      position: 'absolute',
      left,
      top,
      padding: '12px 24px',
      borderRadius: 999,
      background: fundo,
      border: `2px solid ${cor}`,
      color: cor,
      fontFamily: SHOTCRAFT_FONTE_TEXTO,
      fontSize: 34,
      fontWeight: 800,
      letterSpacing: 1.5,
      whiteSpace: 'nowrap',
      ...estilo,
    }}
  >
    {texto}
  </div>
);

/** Cantos de取景框 em SVG — usado por paparazzi / freeze / scan. */
export const ShotcraftBrackets: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  cor?: string;
  espessura?: number;
  braco?: number;
  opacidade?: number;
}> = ({x, y, w, h, cor = '#FFFFFF', espessura = 4, braco = 56, opacidade = 1}) => {
  const a = Math.min(braco, w / 3, h / 3);
  const d = `M${x} ${y + a}V${y}H${x + a} M${x + w - a} ${y}H${x + w}V${y + a} M${x + w} ${y + h - a}V${y + h}H${x + w - a} M${x + a} ${y + h}H${x}V${y + h - a}`;
  return (
    <svg
      width={SHOTCRAFT_W}
      height={SHOTCRAFT_H}
      viewBox={`0 0 ${SHOTCRAFT_W} ${SHOTCRAFT_H}`}
      style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
    >
      <path d={d} stroke={cor} strokeWidth={espessura} fill="none" opacity={opacidade} />
    </svg>
  );
};

/** Vinheta leve (sem dependência externa). */
export const ShotcraftVinheta: React.FC<{forca?: number}> = ({forca = 0.5}) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      background: `radial-gradient(ellipse 78% 70% at 50% 46%, rgba(0,0,0,0) 40%, rgba(4,6,12,${forca}) 100%)`,
    }}
  />
);

/** Barra de progresso vertical discreta, fora da safe zone de texto. */
export const ShotcraftProgresso: React.FC<{progresso: number}> = ({progresso}) => (
  <div
    style={{
      position: 'absolute',
      left: 48,
      bottom: 372,
      width: 360,
      height: 5,
      borderRadius: 3,
      background: 'rgba(255,255,255,0.22)',
      overflow: 'hidden',
    }}
  >
    <div
      style={{
        width: `${Math.max(0, Math.min(1, progresso)) * 100}%`,
        height: '100%',
        background: SHOTCRAFT_COR.ambar,
      }}
    />
  </div>
);
