import React from 'react';
import {staticFile} from 'remotion';

/** Tokens isolados do teste A/B `ProjetorHy300Shotcraft`.
 *  Nada aqui é importado pelo chassi ativo nem pelos produtos Balanca01 / ProjetorHy300. */
export const SHOTCRAFT_W = 1080;
export const SHOTCRAFT_H = 1920;
export const SHOTCRAFT_FPS = 30;

/** ceil(34.716708s * 30) — duração exata da locucao.mp3 oficial. */
export const SHOTCRAFT_DURACAO_FRAMES = 1042;

export const SHOTCRAFT_AUDIO = 'assets/projetor_hy300/locucao.mp3';

export const SHOTCRAFT_ASSETS = {
  takeApresentador:
    'assets/projetor_hy300/takes/copy_819F1822-D5DA-496D-B4F8-DFF59D42CC8D.MOV',
  takeProvas:
    'assets/projetor_hy300/takes/copy_AC448785-772D-4A8C-AFCD-69EAE4E1AE08.MOV',
  pranchaTvPresa: 'assets/projetor_hy300/prancha1_q3.png',
  pranchaPescoco: 'assets/projetor_hy300/prancha1_q4.png',
  prancha50vs130: 'assets/projetor_hy300/prancha2_q1.png',
  pranchaTeto: 'assets/projetor_hy300/prancha2_q2.png',
  framePlay: 'assets/projetor_hy300/frame_10.png',
} as const;

export const SHOTCRAFT_COR = {
  fundoEscuro: '#0B0D12',
  fundoClaro: '#F5F4F0',
  branco: '#FFFFFF',
  ambar: '#F59E0B',
  vermelho: '#EF4444',
  azul: '#2563EB',
  ciano: '#38BDF8',
  verde: '#059669',
  tinta: '#14161C',
  tintaSuave: '#5B606B',
} as const;

export const SHOTCRAFT_FONTE_TITULO = "'Anton', 'Arial Narrow', Impact, sans-serif";
export const SHOTCRAFT_FONTE_TEXTO = "'Inter', system-ui, -apple-system, sans-serif";

/** @font-face locais — sem rede, sem dependência nova (GitHub Actions safe). */
export const ShotcraftFontes: React.FC = () => (
  <style>{`
    @font-face {font-family: 'Anton'; src: url('${staticFile('fonts/Anton.ttf')}') format('truetype'); font-weight: 400;}
    @font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-Regular.ttf')}') format('truetype'); font-weight: 400;}
    @font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-SemiBold.ttf')}') format('truetype'); font-weight: 600;}
    @font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-ExtraBold.ttf')}') format('truetype'); font-weight: 800;}
  `}</style>
);

export const shotcraftClamp = (v: number, min = 0, max = 1): number =>
  v < min ? min : v > max ? max : v;

export const shotcraftMix = (a: number, b: number, t: number): number =>
  a + (b - a) * shotcraftClamp(t);

/** progresso 0..1 com início e duração em frames. */
export const shotcraftRampa = (
  frame: number,
  inicio: number,
  duracao: number,
  easing: (t: number) => number = (t) => t,
): number => easing(shotcraftClamp((frame - inicio) / Math.max(1, duracao)));

export const shotcraftOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3);
export const shotcraftInCubic = (t: number): number => t * t * t;
export const shotcraftInOutSine = (t: number): number =>
  0.5 - Math.cos(Math.PI * shotcraftClamp(t)) / 2;
export const shotcraftSmooth = (t: number): number => {
  const x = shotcraftClamp(t);
  return x * x * (3 - 2 * x);
};

/** hash determinístico (sem Math.random / Date.now). */
export const shotcraftHash = (i: number): number => {
  const s = Math.sin(i * 127.3 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};
