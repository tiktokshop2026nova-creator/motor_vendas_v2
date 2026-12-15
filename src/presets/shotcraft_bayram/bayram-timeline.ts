import {BAYRAM_TAKE_APRESENTADOR, BAYRAM_TAKE_PROVAS} from './bayram-helpers';

/**
 * Escaleta Bayram — 10 cenas / 1042 frames (locucao.mp3, 34.716708s @30fps).
 * Fronteiras de cena herdadas do mapeamento de silêncios reais já validado em
 * `src/presets/shotcraft/timeline.ts` (1042f) — cada cena usa UM take real com
 * `startFrom` documentado (nunca fila cega de `takes/`), conforme a escaleta:
 *   T1 apresentador · T2 giro · T3 teto · T4 Bangladesh · T6 lago · T8 preguiça · T9 apps
 */
export interface BayramCenaMeta {
  readonly id: string;
  readonly inicio: number;
  readonly fim: number;
  /** Arquivo .tsx original portado de shotcraft_biblioteca/demos/… */
  readonly fonteOriginal: string;
  readonly fala: string;
  readonly takeSrc: string;
  readonly takeNome: string;
  readonly startFrom: number;
  readonly playbackRate: number;
  readonly objectPosition: string;
}

export const CENAS_BAYRAM: readonly BayramCenaMeta[] = [
  {
    id: 'cena-01-gancho',
    inicio: 0,
    fim: 72,
    fonteOriginal: 'camera/graze-face-tour/GrazeFaceTour.tsx',
    fala: 'Isso aqui é menor que uma caixa de sapato…',
    takeSrc: BAYRAM_TAKE_APRESENTADOR,
    takeNome: 'T1 (26..189 rosto+caixa; 0..25 lente escura)',
    startFrom: 26,
    playbackRate: 1,
    objectPosition: 'center 50%',
  },
  {
    id: 'cena-02-score-slam',
    inicio: 72,
    fim: 176,
    fonteOriginal: 'effects/slam-entrance-moves/ScoreSlam.tsx',
    fala: '…mas acabou de aposentar uma TV de três mil reais.',
    takeSrc: BAYRAM_TAKE_PROVAS,
    takeNome: 'T4 Bangladesh 4K (432..599)',
    startFrom: 432,
    playbackRate: 1,
    objectPosition: 'center 45%',
  },
  {
    id: 'cena-03-slider',
    inicio: 176,
    fim: 252,
    fonteOriginal: 'data/before-after-slider-scrub/BeforeAfterSliderScrub.tsx',
    fala: 'TV comum fica presa na parede.',
    takeSrc: BAYRAM_TAKE_PROVAS,
    takeNome: 'T6 lago 4K (818..910)',
    startFrom: 818,
    playbackRate: 0.9,
    objectPosition: 'center 45%',
  },
  {
    id: 'cena-04-scan',
    inicio: 252,
    fim: 340,
    fonteOriginal: 'effects/scan-bracket-sweep/ScanBracketSweep.tsx',
    fala: 'Você tenta ver deitado e trava o pescoço.',
    takeSrc: BAYRAM_TAKE_PROVAS,
    takeNome: 'T8 bicho-preguiça 4K (1080..1159)',
    startFrom: 1080,
    playbackRate: 0.9,
    objectPosition: 'center 45%',
  },
  {
    id: 'cena-05-versus-slam',
    inicio: 340,
    fim: 540,
    fonteOriginal: 'transition/transition-hidden-cut/VersusSlam.tsx',
    fala: 'Olha o choque: tela fixa de 50 polegadas contra um cinema portátil de 130.',
    takeSrc: BAYRAM_TAKE_PROVAS,
    takeNome: 'T4 Bangladesh 4K (405..585)',
    startFrom: 405,
    playbackRate: 0.9,
    objectPosition: 'center 45%',
  },
  {
    id: 'cena-06-kanada-giro',
    inicio: 540,
    fim: 620,
    fonteOriginal: 'effects/slam-entrance-moves/KanadaPerspectiveSnap.tsx',
    fala: 'No HY300, você gira 180 graus,',
    takeSrc: BAYRAM_TAKE_PROVAS,
    takeNome: 'T2 mão girando o HY300 (0..195)',
    startFrom: 0,
    playbackRate: 1,
    objectPosition: 'center 50%',
  },
  {
    id: 'cena-07-tilt-teto',
    inicio: 620,
    fim: 690,
    fonteOriginal: 'camera/overhead-camera-moves/TiltReveal.tsx',
    fala: 'joga no teto e ele corrige a imagem sozinho.',
    takeSrc: BAYRAM_TAKE_PROVAS,
    takeNome: 'T3 projeção no teto (240..360)',
    startFrom: 240,
    playbackRate: 1,
    objectPosition: 'center 45%',
  },
  {
    id: 'cena-08-carousel-apps',
    inicio: 690,
    fim: 756,
    fonteOriginal: 'ui-entrance/carousel-3d/Carousel3D.tsx',
    fala: 'Já vem com Android, Netflix e YouTube.',
    takeSrc: BAYRAM_TAKE_PROVAS,
    takeNome: 'T9 interface Android real (1260..1342)',
    startFrom: 1260,
    playbackRate: 1,
    objectPosition: 'center 48%',
  },
  {
    id: 'cena-09-paparazzi-play',
    inicio: 756,
    fim: 846,
    fonteOriginal: 'rhythm/beat-cut-moves/PaparazziFlash.tsx',
    fala: 'É ligar na tomada, conectar no Wi-Fi e dar play.',
    takeSrc: BAYRAM_TAKE_PROVAS,
    takeNome: 'T9 interface Android real (continuação 1326)',
    startFrom: 1326,
    playbackRate: 1,
    objectPosition: 'center 48%',
  },
  {
    id: 'cena-10-magician-cta',
    inicio: 846,
    fim: 1042,
    fonteOriginal: 'opening/magician-card-flourish/MagicianCardFlourish.tsx',
    fala: 'Quer um cinema no quarto? O link tá no carrinho laranja.',
    takeSrc: BAYRAM_TAKE_PROVAS,
    takeNome: 'T6 lago 4K em loop (818..910)',
    startFrom: 818,
    playbackRate: 1,
    objectPosition: 'center 45%',
  },
] as const;

export const bayramCenaPorId = (id: string): BayramCenaMeta => {
  const cena = CENAS_BAYRAM.find((c) => c.id === id);
  if (!cena) throw new Error(`Cena Bayram ausente: ${id}`);
  return cena;
};
