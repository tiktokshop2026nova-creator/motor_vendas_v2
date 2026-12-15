/** Timeline do teste A/B `ProjetorHy300Shotcraft`.
 * frames mapeados dos silêncios reais de `locucao.mp3` (34.716708 s / 1042 f @30fps).
 *  Cada cena usa UM take real com startFrom documentado — nunca fila cega. */
export interface ShotcraftCenaMeta {
  readonly id: string;
  readonly inicio: number;
  readonly fim: number;
  readonly receita: string;
  readonly ritmo: 'suave' | 'impacto' | 'motion';
  readonly fala: string;
  readonly take: 'apresentador' | 'provas';
  readonly startFrom: number;
  readonly playbackRate: number;
  readonly objectPosition: string;
  readonly segmentoTake?: string;
}

export const CENAS_SHOTCRAFT: readonly ShotcraftCenaMeta[] = [
  {
    id: 'gancho-rosto',
    inicio: 0,
    fim: 72,
    receita: 'graze-face-tour',
    ritmo: 'suave',
    fala: 'Isso aqui é menor que uma caixa de sapato…',
    take: 'apresentador',
    startFrom: 26, // T1: 26..189 = rosto + caixa de sapato (0..25 é lente escura)
    playbackRate: 1,
    objectPosition: 'center 50%',
  },
  {
    id: 'tv-aposentada',
    inicio: 72,
    fim: 176,
    receita: 'beat-cut-moves · paparazzi-flash',
    ritmo: 'impacto',
    fala: '…mas acabou de aposentar uma TV de três mil reais.',
    take: 'provas',
    startFrom: 432, // T4: documentário 4K (432..599) — três crops ficam em 462/484/502
    playbackRate: 1,
    objectPosition: 'center 45%',
    segmentoTake: 't4Bangladesh4k',
  },
  {
    id: 'tv-parede-slider',
    inicio: 176,
    fim: 252,
    receita: 'before-after-slider-scrub',
    ritmo: 'suave',
    fala: 'TV comum fica presa na parede.',
    take: 'provas',
    startFrom: 818, // T6: lago 4K (818..910); 76f × 0.9 = 68f → termina em 886
    playbackRate: 0.9,
    objectPosition: 'center 45%',
    segmentoTake: 't6Lago4k',
  },
  {
    id: 'pescoco-scan',
    inicio: 252,
    fim: 340,
    receita: 'scan-bracket-sweep',
    ritmo: 'suave',
    fala: 'Você tenta ver deitado e trava o pescoço.',
    take: 'provas',
    startFrom: 1080, // T8: bicho-preguiça 4K (1080..1159); 88f × 0.9 = 79f
    playbackRate: 0.9,
    objectPosition: 'center 45%',
    segmentoTake: 't8Preguica4k',
  },
  {
    id: 'choque-telas-freeze',
    inicio: 340,
    fim: 540,
    receita: 'speed-ramp-freeze · freeze-annotate',
    ritmo: 'impacto',
    fala: 'Olha o choque: tela fixa de 50 polegadas contra um cinema portátil de 130.',
    take: 'provas',
    startFrom: 405, // T4: 405..585 — congelamento real em 450 (Loop de 1 frame)
    playbackRate: 0.9,
    objectPosition: 'center 45%',
    segmentoTake: 't4Bangladesh4k',
  },
  {
    id: 'giro-180-motion',
    inicio: 540,
    fim: 620,
    receita: 'motion puro (sem cartão de catálogo)',
    ritmo: 'motion',
    fala: 'No HY300, você gira 180 graus,',
    take: 'provas',
    startFrom: 0, // T2: mão girando o HY300 (0..195)
    playbackRate: 1,
    objectPosition: 'center 50%',
    segmentoTake: 't2Giro180',
  },
  {
    id: 'teto-correcao-motion',
    inicio: 620,
    fim: 690,
    receita: 'motion puro (sem cartão de catálogo)',
    ritmo: 'motion',
    fala: 'joga no teto e ele corrige a imagem sozinho.',
    take: 'provas',
    startFrom: 240, // T3: projeção no teto (240..360)
    playbackRate: 1,
    objectPosition: 'center 45%',
    segmentoTake: 't3PraiaTeto',
  },
  {
    id: 'apps-marker',
    inicio: 690,
    fim: 756,
    receita: 'marker-underline-title',
    ritmo: 'suave',
    fala: 'Já vem com Android, Netflix e YouTube.',
    take: 'provas',
    startFrom: 1260, // T9: interface Android real (1260..1342), loop de 66f
    playbackRate: 1,
    objectPosition: 'center 48%',
    segmentoTake: 't9AppsAndroid',
  },
  {
    id: 'play-titulo',
    inicio: 756,
    fim: 846,
    receita: 'motion puro (sem cartão de catálogo)',
    ritmo: 'motion',
    fala: 'É ligar na tomada, conectar no Wi-Fi e dar play.',
    take: 'provas',
    startFrom: 1260, // retoma o mesmo trecho sem reiniciar do zero (continuidade)
    playbackRate: 1,
    objectPosition: 'center 48%',
    segmentoTake: 't9AppsAndroid',
  },
  {
    id: 'cta-anime-impact',
    inicio: 846,
    fim: 1042,
    receita: 'impact-feedback · anime-impact',
    ritmo: 'impacto',
    fala: 'Quer um cinema no quarto? O link tá no carrinho laranja.',
    take: 'provas',
    startFrom: 818, // T6: lago 4K em loop (818..910) — 92f
    playbackRate: 1,
    objectPosition: 'center 45%',
    segmentoTake: 't6Lago4k',
  },
] as const;

export const SHOTCRAFT_RECEITAS_ESCOLHIDAS = [
  {nome: 'graze-face-tour', categoria: 'camera', entradaSegundo: 0, ritmo: 'suave'},
  {nome: 'beat-cut-moves · paparazzi-flash', categoria: 'rhythm', entradaSegundo: 2.4, ritmo: 'impacto'},
  {nome: 'before-after-slider-scrub', categoria: 'data', entradaSegundo: 5.87, ritmo: 'suave'},
  {nome: 'scan-bracket-sweep', categoria: 'effects', entradaSegundo: 8.4, ritmo: 'suave'},
  {nome: 'speed-ramp-freeze · freeze-annotate', categoria: 'rhythm', entradaSegundo: 11.33, ritmo: 'impacto'},
  {nome: 'marker-underline-title', categoria: 'typography', entradaSegundo: 23, ritmo: 'suave'},
  {nome: 'impact-feedback · anime-impact', categoria: 'effects', entradaSegundo: 28.2, ritmo: 'impacto'},
] as const;
