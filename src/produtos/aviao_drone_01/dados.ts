import type {CenaConfig, ProdutoVideoConfig} from '../../layouts/ChassiRaioX';

/**
 * Avião Drone 01 — dados completos sobre o ChassiRaioX (mesma direção do projetor_hy300).
 * 30 fps | 787 frames | 26.232608s (`locucao.mp3`: Fish s3-pro speed 1.3 puro em
 * `locucao_raw.mp3` 28.499583s + APENAS corte de silêncios longos, sem atempo/pitch) |
 * tema `claroColorido`. Frames = onset da palavra no áudio final (transcrição
 * com timestamps por palavra). Headlines/objetos/cores: `folha_de_tempo_beats.md`
 * (Folha 1 = frames 01-04, Folha 2 = 05-08, Frame 09 = CTA).
 * Cenas 01-08 são `objeto_mira` SILENCIADAS pelo wrapper (o foreground é do
 * `AviaoDrone01Overlay`, como no projetor); a cena 09 é `cta_fechamento`
 * `completo` do próprio chassi, com `seloSuperior: ''`.
 * Takes inferiores: ainda não há takes gravados — a prancha de fotos do produto
 * (`RC_fighter_jet_drone_storyboard`) fatiada em `produto_q1..q4.png` ocupa a
 * metade inferior na prévia; serão substituídos pelos takes reais no Full HD.
 * Raio-X: ativação exclusiva do overlay (353-412, "quatro motores") com a foto
 * de prova em tela cheia + grade/scanner — o chassi aceita uma `cortinaRaioX`
 * por config e ela exige vídeo; sem take de vídeo, o overlay assume a ativação.
 */
export const AVIAO_DRONE_01_ASSETS = {
  audio: 'assets/aviao_drone_01/locucao.mp3',
  cronometro: 'assets/aviao_drone_01/prancha1_q2.png',
  celularX: 'assets/aviao_drone_01/prancha1_q3.png',
  medidorNivel: 'assets/aviao_drone_01/prancha1_q4.png',
  rotores: 'assets/aviao_drone_01/prancha2_q1.png',
  botaoDecola: 'assets/aviao_drone_01/prancha2_q2.png',
  giroscopio: 'assets/aviao_drone_01/prancha2_q3.png',
  espuma: 'assets/aviao_drone_01/prancha2_q4.png',
  botaoCarrinho: 'assets/aviao_drone_01/botao_carrinho.png',
  produtoQ1: 'assets/aviao_drone_01/produto_q1.png',
  produtoQ2: 'assets/aviao_drone_01/produto_q2.png',
  produtoQ3: 'assets/aviao_drone_01/produto_q3.png',
  produtoQ4: 'assets/aviao_drone_01/produto_q4.png',
} as const;

export const AVIAO_DRONE_01_FPS = 30;
export const AVIAO_DRONE_01_DURACAO_FRAMES = 787;

export type AviaoDrone01AnimObjeto =
  | 'pulso'
  | 'carimbo'
  | 'subida'
  | 'rotores'
  | 'pressao'
  | 'giro'
  | 'flexao'
  | 'cta';

export interface AviaoDrone01Beat {
  readonly id: string;
  readonly inicio: number;
  readonly fim: number;
  readonly palco: 'escuro' | 'claro';
  readonly linha1: string;
  readonly linha1Frame: number;
  readonly linha2Prefixo: string;
  readonly linha2Frame: number;
  readonly destaque: string;
  readonly destaqueFrame: number;
  readonly destaqueNaLinha1: boolean;
  readonly sufixoLinha2?: string;
  readonly sufixoFrame?: number;
  readonly fonteLinha1: number;
  readonly fonteLinha2: number;
  readonly corDestaqueObjeto: string;
  readonly seloInferior: string;
  readonly objetoSrc?: string;
  readonly objetoFrame: number;
  readonly objetoAnim?: AviaoDrone01AnimObjeto;
  readonly seloTexto?: string;
  readonly seloFrame?: number;
}

export const AVIAO_DRONE_01_BEATS: readonly AviaoDrone01Beat[] = [
  // 01 · "Você compra esse caça pro seu filho, mas quem pilota é você." (0.00-2.70s)
  {
    id: 'frame-01-pro-filho',
    inicio: 0,
    fim: 89,
    palco: 'escuro',
    linha1: 'PRO FILHO...',
    linha1Frame: 0,
    linha2Prefixo: 'QUEM PILOTA É ',
    linha2Frame: 53,
    destaque: 'VOCÊ',
    destaqueFrame: 72,
    destaqueNaLinha1: false,
    fonteLinha1: 100,
    fonteLinha2: 80,
    corDestaqueObjeto: '#F59E0B',
    seloInferior: '',
    objetoFrame: 9999,
    seloTexto: 'FALA A VERDADE',
    seloFrame: 72,
  },
  // 02 · "Brinquedo comum quase sempre acaba igual: a criança enjoa rápido," (2.98-5.86s)
  {
    id: 'frame-02-enjoa-rapido',
    inicio: 89,
    fim: 186,
    palco: 'claro',
    linha1: 'BRINQUEDO COMUM',
    linha1Frame: 92,
    linha2Prefixo: 'ENJOA ',
    linha2Frame: 154,
    destaque: 'RÁPIDO',
    destaqueFrame: 167,
    destaqueNaLinha1: false,
    fonteLinha1: 92,
    fonteLinha2: 92,
    corDestaqueObjeto: '#EF4444',
    seloInferior: 'ENJOA RÁPIDO',
    objetoSrc: AVIAO_DRONE_01_ASSETS.cronometro,
    objetoFrame: 93,
    objetoAnim: 'pulso',
  },
  // 03 · "larga no canto e volta pra tela." (6.20-7.72s)
  {
    id: 'frame-03-volta-pra-tela',
    inicio: 186,
    fim: 237,
    palco: 'claro',
    linha1: 'LARGA NO CANTO',
    linha1Frame: 189,
    linha2Prefixo: 'VOLTA PRA ',
    linha2Frame: 211,
    destaque: 'TELA',
    destaqueFrame: 223,
    destaqueNaLinha1: false,
    fonteLinha1: 92,
    fonteLinha2: 92,
    corDestaqueObjeto: '#EF4444',
    seloInferior: 'VOLTA PRA TELA',
    objetoSrc: AVIAO_DRONE_01_ASSETS.celularX,
    objetoFrame: 190,
    objetoAnim: 'carimbo',
  },
  // 04 · "Aqui o presente muda de nível." (7.90-9.20s)
  {
    id: 'frame-04-muda-de-nivel',
    inicio: 237,
    fim: 283,
    palco: 'claro',
    linha1: 'O PRESENTE',
    linha1Frame: 240,
    linha2Prefixo: 'MUDA DE ',
    linha2Frame: 254,
    destaque: 'NÍVEL',
    destaqueFrame: 269,
    destaqueNaLinha1: false,
    fonteLinha1: 92,
    fonteLinha2: 92,
    corDestaqueObjeto: '#10B981',
    seloInferior: 'MUDA DE NÍVEL',
    objetoSrc: AVIAO_DRONE_01_ASSETS.medidorNivel,
    objetoFrame: 241,
    objetoAnim: 'subida',
  },
  // 05 · "Ele tem visual de caça, mas voa com quatro motores de drone pra facilitar o controle." (9.44-13.50s)
  {
    id: 'frame-05-quatro-motores',
    inicio: 283,
    fim: 412,
    palco: 'claro',
    linha1: 'VISUAL DE CAÇA',
    linha1Frame: 286,
    linha2Prefixo: '',
    linha2Frame: 337,
    destaque: '4 MOTORES',
    destaqueFrame: 337,
    destaqueNaLinha1: false,
    sufixoLinha2: ' DE DRONE',
    sufixoFrame: 359,
    fonteLinha1: 92,
    fonteLinha2: 92,
    corDestaqueObjeto: '#10B981',
    seloInferior: '4 MOTORES DE DRONE',
    objetoSrc: AVIAO_DRONE_01_ASSETS.rotores,
    objetoFrame: 287,
    objetoAnim: 'rotores',
  },
  // 06 · "Decola num toque," (13.72-14.54s)
  {
    id: 'frame-06-decola-num-toque',
    inicio: 412,
    fim: 442,
    palco: 'claro',
    linha1: 'DECOLA',
    linha1Frame: 414,
    linha2Prefixo: 'NUM ',
    linha2Frame: 421,
    destaque: 'TOQUE',
    destaqueFrame: 425,
    destaqueNaLinha1: false,
    fonteLinha1: 100,
    fonteLinha2: 92,
    corDestaqueObjeto: '#10B981',
    seloInferior: 'DECOLA NUM TOQUE',
    objetoSrc: AVIAO_DRONE_01_ASSETS.botaoDecola,
    objetoFrame: 415,
    objetoAnim: 'pressao',
  },
  // 07 · "faz giro trezentos e sessenta no botão" (14.72-16.52s)
  {
    id: 'frame-07-giro-360',
    inicio: 442,
    fim: 496,
    palco: 'claro',
    linha1: 'GIRO ',
    linha1Frame: 445,
    linha2Prefixo: 'NO BOTÃO',
    linha2Frame: 481,
    destaque: '360°',
    destaqueFrame: 452,
    destaqueNaLinha1: true,
    fonteLinha1: 100,
    fonteLinha2: 92,
    corDestaqueObjeto: '#2563EB',
    seloInferior: 'GIRO 360° NO BOTÃO',
    objetoSrc: AVIAO_DRONE_01_ASSETS.giroscopio,
    objetoFrame: 446,
    objetoAnim: 'giro',
  },
  // 08 · "e tem o corpo todo em espuma flexível, super leve e que ajuda a absorver impactos." (16.52-20.82s)
  {
    id: 'frame-08-espuma-flexivel',
    inicio: 496,
    fim: 628,
    palco: 'claro',
    linha1: 'ESPUMA FLEXÍVEL',
    linha1Frame: 530,
    linha2Prefixo: 'ABSORVE ',
    linha2Frame: 599,
    destaque: 'IMPACTOS',
    destaqueFrame: 609,
    destaqueNaLinha1: false,
    fonteLinha1: 88,
    fonteLinha2: 92,
    corDestaqueObjeto: '#10B981',
    seloInferior: 'ABSORVE IMPACTOS',
    objetoSrc: AVIAO_DRONE_01_ASSETS.espuma,
    objetoFrame: 499,
    objetoAnim: 'flexao',
  },
  // 09 · "Então, pra dar um presente diferente e ainda brincar junto, tô deixando ele aqui no carrinho laranja. Entra lá e confere." (20.94-26.06s)
  {
    id: 'frame-09-carrinho-laranja',
    inicio: 628,
    fim: 787,
    palco: 'escuro',
    linha1: 'PRESENTE',
    linha1Frame: 632,
    linha2Prefixo: 'DIFERENTE',
    linha2Frame: 659,
    destaque: '',
    destaqueFrame: 735,
    destaqueNaLinha1: false,
    fonteLinha1: 124,
    fonteLinha2: 124,
    corDestaqueObjeto: '#FF6B00',
    seloInferior: '',
    objetoSrc: AVIAO_DRONE_01_ASSETS.botaoCarrinho,
    objetoFrame: 717,
    objetoAnim: 'cta',
  },
];

const A = AVIAO_DRONE_01_ASSETS;
const beatPorIdAviao = (id: string): AviaoDrone01Beat =>
  AVIAO_DRONE_01_BEATS.find((b) => b.id === id) as AviaoDrone01Beat;

const cenaObjetoMiraAviao = (id: string): CenaConfig => {
  const beat = beatPorIdAviao(id);
  return {
    id: beat.id,
    tipo: 'objeto_mira',
    inicio: beat.inicio,
    fim: beat.fim,
    palco: beat.palco === 'escuro' ? 'gancho_escuro' : 'palco_claro',
    titulo: {
      linha1: beat.linha1,
      linha1Frame: beat.linha1Frame,
      linha2Prefixo: beat.linha2Prefixo,
      linha2PrefixoFrame: beat.linha2Frame,
      linha2Destaque: beat.destaque,
      linha2DestaqueFrame: beat.destaqueFrame,
      fontSize: beat.fonteLinha2,
      top: 232,
    },
    objeto: {
      src: beat.objetoSrc ?? A.rotores,
      tamanho: 460,
      tamanhoAnel: 540,
      centroX: 540,
      centroY: 640,
      frameAbertura: beat.objetoFrame,
    },
    mira: {
      frameEntrada: beat.inicio + 6,
      frameHesitacao: Math.max(beat.inicio + 4, beat.destaqueFrame - 12),
      frameAlerta: beat.destaqueFrame,
    },
  };
};

export const CENAS_AVIAO_DRONE_01: readonly CenaConfig[] = [
  cenaObjetoMiraAviao('frame-01-pro-filho'),
  cenaObjetoMiraAviao('frame-02-enjoa-rapido'),
  cenaObjetoMiraAviao('frame-03-volta-pra-tela'),
  cenaObjetoMiraAviao('frame-04-muda-de-nivel'),
  cenaObjetoMiraAviao('frame-05-quatro-motores'),
  cenaObjetoMiraAviao('frame-06-decola-num-toque'),
  cenaObjetoMiraAviao('frame-07-giro-360'),
  cenaObjetoMiraAviao('frame-08-espuma-flexivel'),
  // Cena 09 · CTA do chassi (sem objetoSrc: o botão é o do próprio chassi).
  {
    id: 'frame-09-carrinho-laranja',
    tipo: 'cta_fechamento',
    variante: 'completo',
    seloSuperior: '',
    inicio: 628,
    fim: 787,
    palco: 'cta_escuro',
    titulo: 'PRESENTE',
    tituloDestaque: 'DIFERENTE',
    textoBotao: 'CARRINHO LARANJA',
    exibirSeta: true,
  },
];

/** Janela da ativação Raio-X exclusiva (overlay): prova "4 motores" em tela cheia. */
export const RAIO_X_AVIAO_DRONE_01 = {
  inicio: 353,
  fim: 412,
  src: A.produtoQ2,
  seloSuperior: 'VISUAL DE CAÇA • 4 MOTORES',
} as const;

export const PRODUTO_AVIAO_DRONE_01: ProdutoVideoConfig = {
  id: 'aviao_drone_01',
  nomeProduto: 'Avião Drone RC 4 Motores',
  palcoTema: 'claroColorido',
  efeitoAbertura: 'nenhum',
  audio: A.audio,
  audioVolume: 1,
  duracaoTotalFrames: AVIAO_DRONE_01_DURACAO_FRAMES,
  fps: AVIAO_DRONE_01_FPS,
  picosTremor: [72, 167, 223, 269, 337, 425, 452, 609, 735],
  cortinaTransicao: {
    inicio: 84,
    duracao: 5,
  },
  semanticaTimeline: [
    {frame: 0, valencia: 'atencao'},
    {frame: 89, valencia: 'erro'},
    {frame: 186, valencia: 'erro'},
    {frame: 237, valencia: 'erro'},
    {frame: 283, valencia: 'atencao'},
    {frame: 412, valencia: 'controle'},
    {frame: 442, valencia: 'controle'},
    {frame: 496, valencia: 'controle'},
    {frame: 628, valencia: 'atencao'},
    {frame: 787, valencia: 'atencao'},
  ],
  glowYKeyframes: {
    frames: [0, 89, 186, 237, 283, 412, 442, 496, 628, 787],
    valores: [640, 640, 640, 640, 640, 640, 640, 640, 600, 600],
  },
  cenas: CENAS_AVIAO_DRONE_01,
  // Metade inferior (prévia): fotos do produto fatiadas da prancha RC, cover sem push-in.
  // Sem lacunas 0..787; troca sincronizada com a virada do topo a cada cena.
  takesInferiores: [
    {inicio: 0, fim: 89, tipo: 'imagem', src: A.produtoQ1, objectPosition: 'center 48%', pushInMax: 0},
    {inicio: 89, fim: 186, tipo: 'imagem', src: A.produtoQ2, objectPosition: 'center 48%', pushInMax: 0},
    {inicio: 186, fim: 237, tipo: 'imagem', src: A.produtoQ3, objectPosition: 'center 48%', pushInMax: 0},
    {inicio: 237, fim: 283, tipo: 'imagem', src: A.produtoQ4, objectPosition: 'center 46%', pushInMax: 0},
    {inicio: 283, fim: 412, tipo: 'imagem', src: A.produtoQ1, objectPosition: 'center 48%', pushInMax: 0},
    {inicio: 412, fim: 442, tipo: 'imagem', src: A.produtoQ3, objectPosition: 'center 48%', pushInMax: 0},
    {inicio: 442, fim: 496, tipo: 'imagem', src: A.produtoQ4, objectPosition: 'center 46%', pushInMax: 0},
    {inicio: 496, fim: 628, tipo: 'imagem', src: A.produtoQ1, objectPosition: 'center 48%', pushInMax: 0},
    {inicio: 628, fim: 787, tipo: 'imagem', src: A.produtoQ2, objectPosition: 'center 48%', pushInMax: 0},
  ],
  flashes: [
    {inicio: 0, fim: 2, pico: 0.36, cor: 'branco'},
    {inicio: 167, fim: 169, pico: 0.22, cor: 'vermelho'},
    {inicio: 337, fim: 339, pico: 0.25, cor: 'branco'},
    {inicio: 425, fim: 427, pico: 0.2, cor: 'branco'},
    {inicio: 735, fim: 737, pico: 0.3, cor: 'branco'},
  ],
  sfx: [
    {frame: 0, duracao: 14, arquivo: 'sfx_banco/01_impacto_grave.mp3', volume: 0.45},
    {frame: 72, duracao: 6, arquivo: 'sfx_banco/09_trava_numero.mp3', volume: 0.3},
    {frame: 84, duracao: 14, arquivo: 'sfx_banco/03_ar_corte_curto.mp3', volume: 0.3},
    {frame: 167, duracao: 15, arquivo: 'sfx_banco/11_carimbo_seco.mp3', volume: 0.4},
    {frame: 223, duracao: 15, arquivo: 'sfx_banco/11_carimbo_seco.mp3', volume: 0.38},
    {frame: 269, duracao: 6, arquivo: 'sfx_banco/09_trava_numero.mp3', volume: 0.34},
    {frame: 337, duracao: 6, arquivo: 'sfx_banco/06_clique_micro.mp3', volume: 0.3},
    {frame: 353, duracao: 14, arquivo: 'sfx_banco/10_scanner_raiox.mp3', volume: 0.32},
    {frame: 425, duracao: 7, arquivo: 'sfx_banco/07_clique_botao.mp3', volume: 0.32},
    {frame: 452, duracao: 14, arquivo: 'sfx_banco/03_ar_corte_curto.mp3', volume: 0.28},
    {frame: 530, duracao: 6, arquivo: 'sfx_banco/14_check_trava.mp3', volume: 0.3},
    {frame: 609, duracao: 8, arquivo: 'sfx_banco/15_alivio_suave.mp3', volume: 0.3},
    {frame: 735, duracao: 6, arquivo: 'sfx_banco/16_fechamento_cta.mp3', volume: 0.38},
  ],
};
