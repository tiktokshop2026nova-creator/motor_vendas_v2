import type {CenaConfig, ProdutoVideoConfig} from '../../layouts/ChassiRaioX';

/**
 * Projetor HY300 — dados completos do produto sobre o ChassiRaioX v1.1.
 * 30 fps | 930 frames | 30.982336 s (`locucao_sem_pausa.wav`, com +167 ms / +5f de respiro inicial) | tema `claroColorido`.
 * Sanduíche visual: Cenas 01 e 10 em palco escuro (#121417) | Cenas 02 a 09 em palco claro (#F5F4F0).
 * Assets em `public/assets/projetor_hy300/` (paths relativos a `public/`).
 */
export const PROJETOR_HY300_ASSETS = {
  audio: 'assets/projetor_hy300/locucao_sem_pausa.wav',
  // Takes reais (1080x1920 @ 30fps) — renderizados 100% MUTADOS pelo chassi.
  // T1 = apresentador segurando o HY300 + caixa de sapato (190f / 6.338s).
  take01ApresentadorCaixa: 'assets/projetor_hy300/takes/copy_819F1822-D5DA-496D-B4F8-DFF59D42CC8D.MOV',
  // T2..T5 = giro 180°, praia no teto, Bangladesh 4K e gol do Messi (1571f / 52.367s).
  take02ProvasReais: 'assets/projetor_hy300/takes/copy_AC448785-772D-4A8C-AFCD-69EAE4E1AE08.MOV',
  cena01CaixaSapato: 'assets/projetor_hy300/prancha1_q1.png',
  cena02AposentouTv: 'assets/projetor_hy300/prancha1_q2.png',
  cena03TvPresa: 'assets/projetor_hy300/prancha1_q3.png',
  cena04TravaPescoco: 'assets/projetor_hy300/prancha1_q4.png',
  cena05Tela50vs130: 'assets/projetor_hy300/prancha2_q1.png',
  cena06Gira180Teto: 'assets/projetor_hy300/prancha2_q2.png',
  cena07CorrigeSozinho: 'assets/projetor_hy300/prancha2_q3.png',
  cena08AppsNativos: 'assets/projetor_hy300/prancha2_q4.png',
  cena09TomadaWifi: 'assets/projetor_hy300/frame_09.png',
  cena10CtaPlay: 'assets/projetor_hy300/frame_10.png',
} as const;

const A = PROJETOR_HY300_ASSETS;

/**
 * MAPEAMENTO SEMÂNTICO DOS TAKES (obrigatório antes de editar esta timeline).
 * Frames medidos por inventário (`out/takes_inventario.txt`) e prancha visual (`out/takes_mapa_visual.jpg`).
 *
 *  T1 (take curto, 190f): 0..25 lente escura/borrada | 26..189 apresentador + caixa de sapato (exclusivo Cena 01).
 *  T2 (take longo, 1571f):
 *    - 0..195   : mão girando o HY300 180° na mesa
 *    - 240..360 : projeção no teto (pôr do sol → praia azul)
 *    - 420..599 : documentário "BANGLADESH" em 4K
 *    - 600..800 : gol de falta do Messi + comemoração
 *    - 817..915 : paisagem 4K lago com montanha (imagem mais definida sem letreiro; cobra inicia ~920)
 *    - 960..1020: cobra verde 4K em fundo preto
 *    - 1080..1200: bicho-preguiça 4K
 *    - 1260..1570: interface real Android / Netflix / YouTube
 */
export const MAPEAMENTO_TAKES_HY300 = {
  t1ApresentadorCaixa: {src: A.take01ApresentadorCaixa, duracaoRealSeg: 6.338, frames: [26, 189]},
  t2Giro180: {src: A.take02ProvasReais, duracaoRealSeg: 52.367, frames: [0, 195]},
  t3PraiaTeto: {src: A.take02ProvasReais, duracaoRealSeg: 52.367, frames: [240, 360]},
  t4Bangladesh4k: {src: A.take02ProvasReais, duracaoRealSeg: 52.367, frames: [432, 599]},
  t5GolMessi: {src: A.take02ProvasReais, duracaoRealSeg: 52.367, frames: [600, 780]},
  t6Lago4k: {src: A.take02ProvasReais, duracaoRealSeg: 52.367, frames: [818, 910]},
  t7Cobra4k: {src: A.take02ProvasReais, duracaoRealSeg: 52.367, frames: [960, 1020]},
  t8Preguica4k: {src: A.take02ProvasReais, duracaoRealSeg: 52.367, frames: [1080, 1159]},
  t9AppsAndroid: {src: A.take02ProvasReais, duracaoRealSeg: 52.367, frames: [1260, 1342]},
} as const;

/**
 * CONTINUIDADE EXATA — FONTE ÚNICA DE VERDADE dos `startFrom` (frames do take bruto T2).
 * Nenhum valor é digitado à mão: cada startFrom é derivado do trecho 50/50 que o antecede,
 * portanto o vídeo em tela cheia nunca salta nem repete em relação à metade inferior.
 *
 *  Raio-X #1 (Bangladesh 4K): 405 + (385 - 303) = 487  → termina em 571 (= Cena 05)
 *  Raio-X #2 (gol do Messi):  600 + (785 - 750) = 635  → termina em 692
 *  Cena 10 (continuação):     600 + (843 - 750) = 693  → retoma exatamente onde o Raio-X #2 parou
 */
const FRAMES_ANCORA_HY300 = {
  cena05Inicio: 303,
  cena09Inicio: 750,
  cena09Fim: 843, // === cena10Inicio
  raioX1Inicio: 385,
  raioX2Inicio: 785,
} as const;

const START_ANCORA_HY300 = {
  cena05: 405,
  cena09: 600,
} as const;

export const START_FROM_HY300 = {
  cena05: START_ANCORA_HY300.cena05,
  cena09: START_ANCORA_HY300.cena09,
  raioX1:
    START_ANCORA_HY300.cena05 +
    (FRAMES_ANCORA_HY300.raioX1Inicio - FRAMES_ANCORA_HY300.cena05Inicio), // 487
  raioX2:
    START_ANCORA_HY300.cena09 +
    (FRAMES_ANCORA_HY300.raioX2Inicio - FRAMES_ANCORA_HY300.cena09Inicio), // 635
  cena10:
    START_ANCORA_HY300.cena09 +
    (FRAMES_ANCORA_HY300.cena09Fim - FRAMES_ANCORA_HY300.cena09Inicio), // 693
} as const;

export type ModoAnimacaoCenaHy300 =
  | 'gancho_caixa'
  | 'alerta_tv_x'
  | 'bloqueio_parede'
  | 'alerta_pescoco'
  | 'choque_telas'
  | 'inclinacao_teto_sem_giro'
  | 'autocorrecao'
  | 'apps_streaming'
  | 'plug_wifi';

export interface CenaHy300VisualMeta {
  readonly id: string;
  readonly modo: ModoAnimacaoCenaHy300;
  readonly seloTexto: string;
  readonly seloCor: string;
  readonly seloFundo?: string;
  readonly seloCorTexto?: string;
  readonly destaqueCorCaixa?: 'vermelho' | 'azul' | 'verde' | 'ambar';
  readonly marcoSecundarioFrame?: number;
}

export const METADADOS_CENAS_HY300: Readonly<Record<string, CenaHy300VisualMeta>> = {
  'cena-01-caixa-sapato': {
    id: 'cena-01-caixa-sapato',
    modo: 'gancho_caixa',
    seloTexto: 'ULTRA COMPACTO',
    seloCor: '#F59E0B',
    destaqueCorCaixa: 'vermelho',
    marcoSecundarioFrame: 45,
  },
  'cena-02-aposentou-tv': {
    id: 'cena-02-aposentou-tv',
    modo: 'alerta_tv_x',
    seloTexto: 'FIM DA TV TRADICIONAL',
    seloCor: '#EF4444',
    destaqueCorCaixa: 'vermelho',
    marcoSecundarioFrame: 136,
  },
  'cena-03-presa-parede': {
    id: 'cena-03-presa-parede',
    modo: 'bloqueio_parede',
    seloTexto: 'ZERO MOBILIDADE',
    seloCor: '#EF4444',
    destaqueCorCaixa: 'vermelho',
    marcoSecundarioFrame: 197,
  },
  'cena-04-trava-pescoco': {
    id: 'cena-04-trava-pescoco',
    modo: 'alerta_pescoco',
    seloTexto: 'DESCONFORTO NA CAMA',
    seloCor: '#EF4444',
    destaqueCorCaixa: 'vermelho',
    marcoSecundarioFrame: 273,
  },
  'cena-05-50-vs-130': {
    id: 'cena-05-50-vs-130',
    modo: 'choque_telas',
    seloTexto: '50" FIXA × 130" PORTÁTIL',
    seloCor: '#2563EB',
    destaqueCorCaixa: 'azul',
    marcoSecundarioFrame: 427,
  },
  'cena-06-gira-180': {
    id: 'cena-06-gira-180',
    modo: 'inclinacao_teto_sem_giro',
    seloTexto: 'INCLINAÇÃO VERTICAL NO TETO',
    seloCor: '#0284C7',
    destaqueCorCaixa: 'azul',
    marcoSecundarioFrame: 578,
  },
  'cena-07-corrige-sozinho': {
    id: 'cena-07-corrige-sozinho',
    modo: 'autocorrecao',
    seloTexto: 'AUTO KEYSTONE • FOCO',
    seloCor: '#059669',
    destaqueCorCaixa: 'verde',
    marcoSecundarioFrame: 649,
  },
  'cena-08-apps-nativos': {
    id: 'cena-08-apps-nativos',
    modo: 'apps_streaming',
    seloTexto: 'ANDROID • NETFLIX • YOUTUBE',
    seloCor: '#2563EB',
    destaqueCorCaixa: 'azul',
    marcoSecundarioFrame: 706,
  },
  'cena-09-tomada-wifi': {
    id: 'cena-09-tomada-wifi',
    modo: 'plug_wifi',
    seloTexto: 'LIGOU, CONECTOU, DEU PLAY',
    seloCor: '#059669',
    destaqueCorCaixa: 'verde',
    marcoSecundarioFrame: 823,
  },
};

export const CENAS_PROJETOR_HY300: readonly CenaConfig[] = [
  // Cena 01 (0–73 · 0.00s–2.43s) · palco gancho_escuro (#121417) · "Isso aqui é menor que uma caixa de sapato…" (respiro +0.167s no início, pausa até 2.47s)
  {
    id: 'cena-01-caixa-sapato',
    tipo: 'objeto_mira',
    inicio: 0,
    fim: 73,
    palco: 'gancho_escuro',
    titulo: {
      linha1: 'MENOR QUE UMA',
      linha1Frame: 0,
      linha2Prefixo: 'CAIXA DE',
      linha2PrefixoFrame: 4,
      linha2Destaque: 'SAPATO',
      linha2DestaqueFrame: 7,
      fontSize: 82,
      top: 222,
    },
    objeto: {
      src: A.cena01CaixaSapato,
      tamanho: 440,
      tamanhoAnel: 500,
      centroX: 540,
      centroY: 640,
      frameAbertura: 0,
    },
    mira: {
      frameEntrada: 17,
      frameHesitacao: 37,
      frameAlerta: 53,
    },
  },
  // Cena 02 (73–165 · 2.43s–5.50s) · palco_claro (#F5F4F0) · "…mas acabou de aposentar uma TV de três mil reais."
  {
    id: 'cena-02-aposentou-tv',
    tipo: 'objeto_mira',
    inicio: 73,
    fim: 165,
    palco: 'palco_claro',
    titulo: {
      linha1: 'APOSENTOU UMA',
      linha1Frame: 73,
      linha2Prefixo: 'TV DE',
      linha2PrefixoFrame: 77,
      linha2Destaque: 'TRÊS MIL',
      linha2DestaqueFrame: 80,
      fontSize: 82,
      top: 222,
    },
    objeto: {
      src: A.cena02AposentouTv,
      tamanho: 440,
      tamanhoAnel: 500,
      centroX: 540,
      centroY: 640,
      frameAbertura: 75,
    },
    mira: {
      frameEntrada: 79,
      frameHesitacao: 136,
      frameAlerta: 136,
    },
  },
  // Cena 03 (165–224 · 5.50s–7.47s) · palco_claro (#F5F4F0) · "TV comum fica presa na parede."
  {
    id: 'cena-03-presa-parede',
    tipo: 'objeto_mira',
    inicio: 165,
    fim: 224,
    palco: 'palco_claro',
    titulo: {
      linha1: 'TV COMUM FICA',
      linha1Frame: 165,
      linha2Prefixo: 'PRESA NA',
      linha2PrefixoFrame: 169,
      linha2Destaque: 'PAREDE',
      linha2DestaqueFrame: 172,
      fontSize: 82,
      top: 222,
    },
    objeto: {
      src: A.cena03TvPresa,
      tamanho: 440,
      tamanhoAnel: 500,
      centroX: 540,
      centroY: 640,
      frameAbertura: 167,
    },
    mira: {
      frameEntrada: 173,
      frameHesitacao: 197,
      frameAlerta: 197,
    },
  },
  // Cena 04 (224–303 · 7.47s–10.10s) · palco_claro (#F5F4F0) · "Você tenta ver deitado e trava o pescoço."
  {
    id: 'cena-04-trava-pescoco',
    tipo: 'objeto_mira',
    inicio: 224,
    fim: 303,
    palco: 'palco_claro',
    titulo: {
      linha1: 'VER DEITADO',
      linha1Frame: 224,
      linha2Prefixo: 'TRAVA O',
      linha2PrefixoFrame: 228,
      linha2Destaque: 'PESCOÇO',
      linha2DestaqueFrame: 231,
      fontSize: 82,
      top: 222,
    },
    objeto: {
      src: A.cena04TravaPescoco,
      tamanho: 450,
      tamanhoAnel: 500,
      centroX: 540,
      centroY: 640,
      frameAbertura: 226,
    },
    mira: {
      frameEntrada: 235,
      frameHesitacao: 273,
      frameAlerta: 273,
    },
  },
  // Cena 05 (303–470 · 10.10s–15.67s) · palco_claro (#F5F4F0) · "Olha o choque: tela fixa de 50 polegadas contra um cinema portátil de 130."
  {
    id: 'cena-05-50-vs-130',
    tipo: 'objeto_mira',
    inicio: 303,
    fim: 470,
    palco: 'palco_claro',
    titulo: {
      linha1: '50 POLEGADAS',
      linha1Frame: 303,
      linha2Prefixo: 'CONTRA',
      linha2PrefixoFrame: 308,
      linha2Destaque: '130"',
      linha2DestaqueFrame: 312,
      fontSize: 82,
      top: 222,
    },
    objeto: {
      src: A.cena05Tela50vs130,
      tamanho: 470,
      tamanhoAnel: 510,
      centroX: 540,
      centroY: 640,
      frameAbertura: 305,
    },
    mira: {
      frameEntrada: 323,
      frameHesitacao: 427,
      frameAlerta: 427,
    },
  },
  // Cena 06 (470–608 · 15.67s–20.27s) · palco_claro (#F5F4F0) · "No HY300, você gira 180 graus, joga no teto"
  // TRAVA DE ANIMAÇÃO: o PNG prancha2_q2.png permanece 100% em pé (rotate = 0deg), com entrada suave, zoom leve e deslocamento vertical sutil.
  {
    id: 'cena-06-gira-180',
    tipo: 'objeto_mira',
    inicio: 470,
    fim: 608,
    palco: 'palco_claro',
    titulo: {
      linha1: 'GIRA 180 GRAUS',
      linha1Frame: 470,
      linha2Prefixo: 'JOGA NO',
      linha2PrefixoFrame: 474,
      linha2Destaque: 'TETO',
      linha2DestaqueFrame: 477,
      fontSize: 82,
      top: 222,
    },
    objeto: {
      src: A.cena06Gira180Teto,
      tamanho: 450,
      tamanhoAnel: 500,
      centroX: 540,
      centroY: 640,
      frameAbertura: 472,
    },
    mira: {
      frameEntrada: 483,
      frameHesitacao: 578,
      frameAlerta: 9999,
    },
  },
  // Cena 07 (608–668 · 20.27s–22.27s) · palco_claro (#F5F4F0) · "e ele corrige a imagem sozinho."
  {
    id: 'cena-07-corrige-sozinho',
    tipo: 'objeto_mira',
    inicio: 608,
    fim: 668,
    palco: 'palco_claro',
    titulo: {
      linha1: 'CORRIGE A IMAGEM',
      linha1Frame: 608,
      linha2Prefixo: '',
      linha2PrefixoFrame: 9999,
      linha2Destaque: 'SOZINHO',
      linha2DestaqueFrame: 615,
      fontSize: 80,
      top: 222,
    },
    objeto: {
      src: A.cena07CorrigeSozinho,
      tamanho: 460,
      tamanhoAnel: 500,
      centroX: 540,
      centroY: 640,
      frameAbertura: 610,
    },
    mira: {
      frameEntrada: 615,
      frameHesitacao: 649,
      frameAlerta: 9999,
    },
  },
  // Cena 08 (668–750 · 22.27s–25.00s) · palco_claro (#F5F4F0) · "Já vem com Android, Netflix e YouTube."
  {
    id: 'cena-08-apps-nativos',
    tipo: 'objeto_mira',
    inicio: 668,
    fim: 750,
    palco: 'palco_claro',
    titulo: {
      linha1: 'JÁ VEM COM',
      linha1Frame: 668,
      linha2Prefixo: 'APPS',
      linha2PrefixoFrame: 672,
      linha2Destaque: 'NATIVOS',
      linha2DestaqueFrame: 675,
      fontSize: 82,
      top: 222,
    },
    objeto: {
      src: A.cena08AppsNativos,
      tamanho: 470,
      tamanhoAnel: 500,
      centroX: 540,
      centroY: 640,
      frameAbertura: 670,
    },
    mira: {
      frameEntrada: 677,
      frameHesitacao: 706,
      frameAlerta: 9999,
    },
  },
  // Cena 09 (750–843 · 25.00s–28.10s) · palco_claro (#F5F4F0) · "É ligar na tomada, conectar no Wi-Fi e dar play."
  {
    id: 'cena-09-tomada-wifi',
    tipo: 'objeto_mira',
    inicio: 750,
    fim: 843,
    palco: 'palco_claro',
    titulo: {
      linha1: 'TOMADA, WI-FI',
      linha1Frame: 750,
      linha2Prefixo: 'E DAR',
      linha2PrefixoFrame: 754,
      linha2Destaque: 'PLAY',
      linha2DestaqueFrame: 757,
      fontSize: 82,
      top: 222,
    },
    objeto: {
      src: A.cena09TomadaWifi,
      tamanho: 440,
      tamanhoAnel: 500,
      centroX: 540,
      centroY: 640,
      frameAbertura: 752,
    },
    mira: {
      frameEntrada: 763,
      frameHesitacao: 823,
      frameAlerta: 9999,
    },
  },
  // Cena 10 (843–930 · 28.10s–31.00s) · palco cta_escuro (#121417) · "Quer um cinema no quarto? O link tá no carrinho laranja." (fim WAV 30.982s)
  {
    id: 'cena-10-cta-carrinho',
    tipo: 'cta_fechamento',
    variante: 'completo',
    seloSuperior: '',
    inicio: 843,
    fim: 930,
    palco: 'cta_escuro',
    titulo: 'CINEMA NO QUARTO',
    tituloDestaque: 'LINK AQUI EMBAIXO',
    objetoSrc: A.cena10CtaPlay,
    textoBotao: 'CARRINHO LARANJA',
    exibirSeta: true,
  },
];

export const PRODUTO_PROJETOR_HY300: ProdutoVideoConfig = {
  id: 'projetor_hy300',
  nomeProduto: 'Projetor Portátil HY300',
  palcoTema: 'claroColorido',
  efeitoAbertura: 'nenhum',
  audio: A.audio,
  audioVolume: 1,
  duracaoTotalFrames: 930,
  fps: 30,
  picosTremor: [0, 73, 310, 427, 843],
  cortinaTransicao: {
    inicio: 68,
    duracao: 5,
  },
  // RAIO-X #1 (385–470 · Cena 05): sobe da divisória 50/50, varre a tela com o
  // take 4K de Bangladesh em tela cheia e retorna ao 50/50 no início da Cena 06.
  // startFrom 487 = START_FROM_HY300.raioX1 = 405 + (385 - 303): continuidade
  // exata com a Cena 05; termina em 571, antes do frame 600 do Messi.
  // O RAIO-X #2 (785–843 · Cena 09, gol do Messi) é assinado pelo overlay exclusivo
  // `RaioXHy300Overlay` — o chassi aceita apenas uma cortina por config.
  cortinaRaioX: {
    inicio: 385,
    fim: 470,
    duracaoSubida: 10,
    duracaoDescida: 10,
    barraYFinal: 185,
    duracaoDescidaBarra: 16,
    videoSrc: A.take02ProvasReais,
    videoStartFrom: START_FROM_HY300.raioX1,
    videoPlaybackRate: 1.0,
    videoObjectPosition: 'center 45%',
    videoDuracaoRealSeg: 52.367,
    videoSegmentos: [
      {
        inicio: 385,
        fim: 470,
        tipo: 'video',
        src: A.take02ProvasReais,
        startFrom: START_FROM_HY300.raioX1,
        playbackRate: 1.0,
        objectPosition: 'center 45%',
        pushInMax: 0,
        duracaoRealSeg: 52.367,
      },
    ],
    // Sem etiquetas/selo duplicados: a pílula inferior "ATÉ 130" · 4K REAL" já identifica a prova.
    etiquetas: [],
    seloSuperior: '',
  },
  semanticaTimeline: [
    {frame: 0, valencia: 'atencao'},
    {frame: 73, valencia: 'erro'},
    {frame: 165, valencia: 'erro'},
    {frame: 224, valencia: 'erro'},
    {frame: 303, valencia: 'atencao'},
    {frame: 470, valencia: 'controle'},
    {frame: 608, valencia: 'controle'},
    {frame: 668, valencia: 'controle'},
    {frame: 750, valencia: 'controle'},
    {frame: 843, valencia: 'atencao'},
    {frame: 930, valencia: 'atencao'},
  ],
  glowYKeyframes: {
    frames: [0, 73, 165, 224, 303, 470, 608, 668, 750, 843, 930],
    valores: [640, 640, 640, 640, 640, 640, 640, 640, 640, 600, 600],
  },
  cenas: CENAS_PROJETOR_HY300,
  // Metade inferior 50/50 desde o frame 0 — mapeamento SEMÂNTICO (nada de fila cega).
  // Cada faixa abaixo foi casada com a fala da cena e com o conteúdo real visto no take.
  // Takes 100% MUTADOS (OffthreadVideo muted + volume={0}); objectFit 'cover', pushInMax 0.
  takesInferiores: [
    // Cena 01 (0–73): T1 exclusivo — pula 26f escuros/borrados e abre no apresentador + caixa. Nunca repetir.
    // semFiltro: true mantém 100% da iluminação original gravada no rosto do apresentador.
    {
      inicio: 0,
      fim: 73,
      tipo: 'video',
      src: A.take01ApresentadorCaixa,
      startFrom: 26,
      playbackRate: 1.0,
      objectPosition: 'center 50%',
      pushInMax: 0,
      duracaoRealSeg: 6.338,
      semFiltro: true,
    },
    // Cena 02 (73–165): T6 — corte imediato no frame 73 para a paisagem 4K mais definida (lago/montanha).
    // startFrom: 818 garante 92f (818..909) 100% dentro do lago (corte bruto após preto 817; cobra entra ~920).
    {
      inicio: 73,
      fim: 165,
      tipo: 'video',
      src: A.take02ProvasReais,
      startFrom: 818,
      playbackRate: 1.0,
      objectPosition: 'center 45%',
      pushInMax: 0,
      duracaoRealSeg: 52.367,
    },
    // Cena 03 (165–224): T7 — cobra verde 4K em fundo preto (corte sincronizado à virada do topo).
    {
      inicio: 165,
      fim: 224,
      tipo: 'video',
      src: A.take02ProvasReais,
      startFrom: 960,
      playbackRate: 1.0,
      objectPosition: 'center 48%',
      pushInMax: 0,
      duracaoRealSeg: 52.367,
    },
    // Cena 04 (224–303): T8 — bicho-preguiça 4K (troca exata no frame 224 sem repetir gancho nem queimar giro 180°).
    {
      inicio: 224,
      fim: 303,
      tipo: 'video',
      src: A.take02ProvasReais,
      startFrom: 1080,
      playbackRate: 1.0,
      objectPosition: 'center 45%',
      pushInMax: 0,
      duracaoRealSeg: 52.367,
    },
    // Cena 05 (303–470): T4 — documentário BANGLADESH 4K (expande no Raio-X #1 em 385).
    // startFrom 405 termina em 571 do bruto — 29 frames ANTES do gol do Messi (600).
    // Continuidade exata: 405 + (385-303) = 487 no Raio-X #1 (START_FROM_HY300.raioX1).
    {
      inicio: 303,
      fim: 470,
      tipo: 'video',
      src: A.take02ProvasReais,
      startFrom: START_FROM_HY300.cena05,
      playbackRate: 1.0,
      objectPosition: 'center 45%',
      pushInMax: 0,
      duracaoRealSeg: 52.367,
    },
    // Cena 06a (470–550): T2 — a mão girando o HY300 180° na mesa, exatamente na fala.
    {
      inicio: 470,
      fim: 550,
      tipo: 'video',
      src: A.take02ProvasReais,
      startFrom: 0,
      playbackRate: 1.0,
      objectPosition: 'center 50%',
      pushInMax: 0,
      duracaoRealSeg: 52.367,
    },
    // Cena 06b (550–608): T3 — projeção no teto (início).
    {
      inicio: 550,
      fim: 608,
      tipo: 'video',
      src: A.take02ProvasReais,
      startFrom: 240,
      playbackRate: 1.0,
      objectPosition: 'center 45%',
      pushInMax: 0,
      duracaoRealSeg: 52.367,
    },
    // Cena 07 (608–668): T3 contínuo — projeção no teto com correção automática (sem reiniciar no frame 608).
    {
      inicio: 608,
      fim: 668,
      tipo: 'video',
      src: A.take02ProvasReais,
      startFrom: 298,
      continuo: true,
      playbackRate: 1.0,
      objectPosition: 'center 45%',
      pushInMax: 0,
      duracaoRealSeg: 52.367,
    },
    // Cena 08 (668–750): T9 — take real gravado mexendo nos apps Android / Netflix / YouTube.
    {
      inicio: 668,
      fim: 750,
      tipo: 'video',
      src: A.take02ProvasReais,
      startFrom: 1260,
      playbackRate: 1.0,
      objectPosition: 'center 48%',
      pushInMax: 0,
      duracaoRealSeg: 52.367,
    },
    // Cena 09 (750–843): T5 — gol de falta do Messi. Raio-X #2 (785) retoma em 600 + (785-750) = 635.
    {
      inicio: 750,
      fim: 843,
      tipo: 'video',
      src: A.take02ProvasReais,
      startFrom: START_FROM_HY300.cena09,
      playbackRate: 1.0,
      objectPosition: 'center 45%',
      pushInMax: 0,
      duracaoRealSeg: 52.367,
    },
    // Cena 10 (843–930): T5 contínuo — 600 + (843-750) = 693, exatamente onde o Raio-X #2 parou.
    {
      inicio: 843,
      fim: 930,
      tipo: 'video',
      src: A.take02ProvasReais,
      startFrom: START_FROM_HY300.cena10,
      continuo: true,
      playbackRate: 1.0,
      objectPosition: 'center 45%',
      pushInMax: 0,
      duracaoRealSeg: 52.367,
    },
  ],
  flashes: [
    {inicio: 0, fim: 2, pico: 0.36, cor: 'branco'},
    {inicio: 73, fim: 76, pico: 0.28, cor: 'vermelho'},
    {inicio: 303, fim: 306, pico: 0.3, cor: 'branco'},
    {inicio: 427, fim: 430, pico: 0.24, cor: 'branco'},
    {inicio: 843, fim: 846, pico: 0.32, cor: 'branco'},
  ],
  sfx: [
    {frame: 0, duracao: 14, arquivo: 'sfx_banco/01_impacto_grave.mp3', volume: 0.45},
    {frame: 68, duracao: 14, arquivo: 'sfx_banco/03_ar_corte_curto.mp3', volume: 0.3},
    {frame: 73, duracao: 15, arquivo: 'sfx_banco/11_carimbo_seco.mp3', volume: 0.4},
    {frame: 165, duracao: 6, arquivo: 'sfx_banco/06_clique_micro.mp3', volume: 0.3},
    {frame: 224, duracao: 8, arquivo: 'sfx_banco/13_alerta_grave.mp3', volume: 0.36},
    {frame: 303, duracao: 14, arquivo: 'sfx_banco/01_impacto_grave.mp3', volume: 0.4},
    {frame: 427, duracao: 6, arquivo: 'sfx_banco/09_trava_numero.mp3', volume: 0.34},
    {frame: 470, duracao: 14, arquivo: 'sfx_banco/03_ar_corte_curto.mp3', volume: 0.28},
    {frame: 608, duracao: 8, arquivo: 'sfx_banco/14_check_trava.mp3', volume: 0.34},
    {frame: 668, duracao: 6, arquivo: 'sfx_banco/06_clique_micro.mp3', volume: 0.3},
    {frame: 750, duracao: 7, arquivo: 'sfx_banco/07_clique_botao.mp3', volume: 0.32},
    {frame: 843, duracao: 6, arquivo: 'sfx_banco/16_fechamento_cta.mp3', volume: 0.38},
  ],
};
