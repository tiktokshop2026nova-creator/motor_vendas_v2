import React from 'react';
import {OffthreadVideo, spring, staticFile} from 'remotion';

/**
 * Helpers mínimos portados de `shotcraft_biblioteca/demos/_fixtures/Polish.tsx`,
 * `_fixtures/Look.tsx` (springAt/alpha) e `_fixtures/Motion.tsx` (seg/lerp),
 * apenas renomeados com o prefixo `bayram` para não colidir com exports existentes.
 * Curvas, constantes e fórmulas são as originais — só muda o namespace.
 * Sem dependência nova, sem rede, determinístico (sem Math.random/Date.now).
 */

export const BAYRAM_W = 1080;
export const BAYRAM_H = 1920;
export const BAYRAM_FPS = 30;
export const BAYRAM_DURACAO_FRAMES = 1042;
export const BAYRAM_AUDIO = 'assets/projetor_hy300/locucao.mp3';

export const BAYRAM_TAKE_APRESENTADOR =
  'assets/projetor_hy300/takes/copy_819F1822-D5DA-496D-B4F8-DFF59D42CC8D.MOV';
export const BAYRAM_TAKE_PROVAS =
  'assets/projetor_hy300/takes/copy_AC448785-772D-4A8C-AFCD-69EAE4E1AE08.MOV';

export const BAYRAM_FONTE_TITULO = "'Anton', 'Arial Narrow', Impact, sans-serif";
export const BAYRAM_FONTE_TEXTO = "'Inter', system-ui, -apple-system, sans-serif";

/** @font-face locais — mesmo contrato de `src/presets/shotcraft/tokens.tsx`. */
export const BayramFontes: React.FC = () => (
  <style>{`
    @font-face {font-family: 'Anton'; src: url('${staticFile('fonts/Anton.ttf')}') format('truetype'); font-weight: 400;}
    @font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-Regular.ttf')}') format('truetype'); font-weight: 400;}
    @font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-SemiBold.ttf')}') format('truetype'); font-weight: 600;}
    @font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-ExtraBold.ttf')}') format('truetype'); font-weight: 800;}
  `}</style>
);

/* ---- Polish.tsx: clamp01 / bezier (Newton-Raphson + bissecção) / EASE ---- */

export const bayramClamp01 = (x: number): number => (x < 0 ? 0 : x > 1 ? 1 : x);

/** cubic-bezier(x1,y1,x2,y2) → (t)=>number, idêntico ao `bezier` de Polish.tsx. */
export const bayramBezier = (x1: number, y1: number, x2: number, y2: number) => {
  if (x1 === y1 && x2 === y2) return (t: number) => bayramClamp01(t);
  const ax = 1 - 3 * x2 + 3 * x1;
  const bx = 3 * x2 - 6 * x1;
  const cx = 3 * x1;
  const ay = 1 - 3 * y2 + 3 * y1;
  const by = 3 * y2 - 6 * y1;
  const cy = 3 * y1;
  const sx = (u: number) => ((ax * u + bx) * u + cx) * u;
  const sy = (u: number) => ((ay * u + by) * u + cy) * u;
  const dx = (u: number) => (3 * ax * u + 2 * bx) * u + cx;
  const solve = (x: number) => {
    let u = x;
    for (let i = 0; i < 8; i++) {
      const err = sx(u) - x;
      if (Math.abs(err) < 1e-7) return u;
      const d = dx(u);
      if (Math.abs(d) < 1e-6) break;
      u -= err / d;
    }
    let lo = 0;
    let hi = 1;
    u = x;
    for (let i = 0; i < 40; i++) {
      const v = sx(u);
      if (Math.abs(v - x) < 1e-7) break;
      if (v < x) lo = u;
      else hi = u;
      u = (lo + hi) / 2;
    }
    return u;
  };
  return (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : sy(solve(t)));
};

/** Tabela `EASE` de Polish.tsx — mesmos pontos de controle. */
export const BAYRAM_EASE = {
  snappy: bayramBezier(0.16, 1, 0.3, 1),
  out: bayramBezier(0.22, 1, 0.36, 1),
  smooth: bayramBezier(0.65, 0, 0.35, 1),
  swift: bayramBezier(0.4, 0, 0.2, 1),
  exit: bayramBezier(0.7, 0, 0.84, 0),
  anticip: bayramBezier(0.5, -0.32, 0.25, 1),
  overshoot: bayramBezier(0.34, 1.45, 0.64, 1),
  linear: (t: number) => bayramClamp01(t),
} as const;

/** `ramp(frame,start,dur,ease)` de Polish.tsx. */
export const bayramRamp = (
  frame: number,
  start: number,
  dur: number,
  ease: (t: number) => number = BAYRAM_EASE.snappy,
): number => ease(bayramClamp01((frame - start) / Math.max(1e-6, dur)));

/** `mix(a,b,t)` de Polish.tsx (t NÃO clampado — pares com overshoot/anticip). */
export const bayramMix = (a: number, b: number, t: number): number => a + (b - a) * t;

/** `velocity(f,frame)` de Polish.tsx — diferença central ±0.5f. */
export const bayramVelocity = (f: (frame: number) => number, frame: number): number =>
  f(frame + 0.5) - f(frame - 0.5);

/** `tracking(size,caps)` de Polish.tsx. */
export const bayramTracking = (size: number, caps = false): string => {
  const base = size >= 96 ? -0.04 : size >= 56 ? -0.03 : size >= 28 ? -0.02 : size >= 16 ? -0.008 : 0.01;
  return `${(base + (caps ? 0.03 : 0)).toFixed(3)}em`;
};

/** `softShadow(elevation)` de Polish.tsx — dois layers (contato + ambiente). */
export const bayramSoftShadow = (
  elevation: number,
  opts: {color?: string; strength?: number} = {},
): string => {
  const rgb = (hex: string) => {
    const h = hex.replace('#', '');
    const f = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.slice(0, 6);
    const n = parseInt(f, 16);
    return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
  };
  const r1 = (x: number) => Math.round(x * 10) / 10;
  const e = Math.max(0, elevation);
  const c = rgb(opts.color ?? '#10121a');
  const s = opts.strength ?? 1;
  const contactA = (0.12 * s) / (1 + e / 24);
  const ambientA = (0.08 + (Math.min(e, 64) / 64) * 0.22) * s;
  return `0 ${r1(0.5 + e * 0.06)}px ${r1(1 + e * 0.18)}px rgba(${c},${contactA.toFixed(3)}), ` +
    `0 ${r1(e * 0.55)}px ${r1(e * 1.3)}px ${r1(-e * 0.22)}px rgba(${c},${ambientA.toFixed(3)})`;
};

/** `springAt(frame,start,opts)` de Look.tsx — spring físico Remotion @30fps. */
export const bayramSpringAt = (
  frame: number,
  start: number,
  opts: {damping?: number; stiffness?: number; mass?: number} = {},
): number => {
  // import tardio evitado: spring vem de remotion via re-export abaixo
  return bayramSpringImpl(frame - start, opts);
};

const bayramSpringImpl = (
  f: number,
  opts: {damping?: number; stiffness?: number; mass?: number},
): number =>
  spring({
    frame: f,
    fps: 30,
    config: {damping: opts.damping ?? 18, stiffness: opts.stiffness ?? 170, mass: opts.mass ?? 1},
  });

/** `alpha(hex,a)` de Look.tsx. */
export const bayramAlpha = (hex: string, a: number): string => {
  const h = hex.replace('#', '');
  const f = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.slice(0, 6);
  const n = parseInt(f, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

/** `seg(t,t0,t1,ease)` + `lerp` de Motion.tsx. */
export const bayramSeg = (
  t: number,
  t0: number,
  t1: number,
  ease: (x: number) => number = (x) => x,
): number => ease(Math.min(1, Math.max(0, (t - t0) / (t1 - t0))));
export const bayramLerp = (t: number, a: number, b: number): number => a + (b - a) * t;

/** `hash(i)` determinístico de Polish/Paparazzi (sem Math.random). */
export const bayramHash = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ---------------- Camadas de take real + texto (safe zone TikTok) ---------------- */

/** Safe zone Bayram: x 48..920 (< 940), textos-chave y < 1640. */
export const BAYRAM_SAFE = {x: 48, maxX: 920, topTitulo: 150} as const;

/** Take real mudo, `endAt` amarrado à duração da cena (nunca congela em loop silencioso). */
export const BayramVideoCamada: React.FC<{
  src: string;
  startFrom: number;
  duracaoFrames: number;
  playbackRate?: number;
  objectPosition?: string;
  estilo?: React.CSSProperties;
  filter?: string;
}> = ({src, startFrom, duracaoFrames, playbackRate = 1, objectPosition = 'center 45%', estilo, filter}) => (
  <div style={{position: 'absolute', inset: 0, overflow: 'hidden', ...estilo}}>
    <OffthreadVideo
      src={staticFile(src)}
      startFrom={startFrom}
      endAt={startFrom + Math.max(2, Math.round(duracaoFrames / Math.max(0.5, playbackRate)))}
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
  </div>
);

/** Título curto (≤7 palavras), Anton, dentro da safe zone. */
export const BayramTitulo: React.FC<{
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
  corDestaque = '#F59E0B',
  top = BAYRAM_SAFE.topTitulo,
  tamanho = 84,
  estilo,
}) => (
  <div
    style={{
      position: 'absolute',
      left: BAYRAM_SAFE.x,
      width: 850,
      top,
      fontFamily: BAYRAM_FONTE_TITULO,
      fontSize: tamanho,
      lineHeight: 0.98,
      letterSpacing: bayramTracking(tamanho),
      color: '#FFFFFF',
      textShadow: '0 6px 0 rgba(0,0,0,0.35), 0 18px 46px rgba(0,0,0,0.6)',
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

/** Pílula curta sob o título / sobre o take. */
export const BayramPilula: React.FC<{
  texto: string;
  cor?: string;
  top?: number;
  left?: number;
  estilo?: React.CSSProperties;
}> = ({texto, cor = '#F59E0B', top = 700, left = BAYRAM_SAFE.x, estilo}) => (
  <div
    style={{
      position: 'absolute',
      left,
      top,
      padding: '12px 24px',
      borderRadius: 999,
      background: 'rgba(10,12,18,0.82)',
      border: `2px solid ${cor}`,
      color: cor,
      fontFamily: BAYRAM_FONTE_TEXTO,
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

/** Vinheta + escurecimento superior para legibilidade (sem dependência). */
export const BayramVinheta: React.FC<{forca?: number}> = ({forca = 0.42}) => (
  <>
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        background:
          'linear-gradient(180deg, rgba(6,8,14,0.62) 0%, rgba(6,8,14,0.10) 34%, rgba(6,8,14,0.06) 62%, rgba(6,8,14,0.48) 100%)',
      }}
    />
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        background: `radial-gradient(ellipse 82% 72% at 50% 46%, rgba(0,0,0,0) 42%, rgba(4,6,12,${forca}) 100%)`,
      }}
    />
  </>
);
