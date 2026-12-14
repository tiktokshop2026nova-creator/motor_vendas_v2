import type {CorSemantica} from './tokens';
import type {TimestampsFile} from './audio/sync';

export type {CorSemantica} from './tokens';
export type {TimestampsFile} from './audio/sync';

export type MotorId =
  | 'dor_erro'
  | 'achado_oportunidade'
  | 'sem_atravessador'
  | 'status_valor'
  | 'ganho_tempo';

export type FundoTema = 'claro' | 'escuro';

export type EstiloFundo = 'editorial_claro' | 'atmosferico_escuro' | 'vibrante';

export type SfxNome = 'pop' | 'whoosh' | 'tick' | 'boom';

export type ModoLayout =
  | 'remotion_full'
  | 'split_5050'
  | 'produto_full'
  | 'produto_som_real';

export type IntentKind = 'pain' | 'benefit' | 'cta';

export type BlocoTipo =
  | 'ImpactoDuplo'
  | 'NumeroComBarra'
  | 'ListaBlur'
  | 'ComparativoDuplo'
  | 'CadeiaAtravessador'
  | 'AncoraPreco'
  | 'ChecklistAtrito'
  | 'FechamentoCTA'
  | 'AlertaEditorial'
  | 'BarraQuebrada'
  | 'OsciladorNivel'
  | 'CurvaBezierImpacto'
  | 'GradeSemanalCarimbo'
  | 'ViradaProduto'
  | 'MicroBeatsSequencia'
  | 'PrecisaoAnel';

export interface ImpactoDuploDados {
  frasePrincipal: string;
  pilula: string;
  corPilula?: 'alerta' | 'primaria' | 'solucao';
}

export interface NumeroComBarraDados {
  prefixo?: string;
  valorFinal: number;
  sufixo?: string;
  subtitulo: string;
  etiquetaBarra?: string;
  percentualBarra: number;
}

export interface ListaBlurItem {
  numero: string;
  texto: string;
  detalhe?: string;
}

export interface ListaBlurDados {
  titulo?: string;
  itens: ListaBlurItem[];
}

export interface ComparativoDuploDados {
  titulo?: string;
  ruimTitulo: string;
  ruimDetalhe: string;
  bomTitulo: string;
  bomDetalhe: string;
}

export interface CadeiaAtravessadorDados {
  etapas: string[];
  /** Índices de intermediários que serão riscados e descartados (ex: [1, 2]). */
  intermediariosIndices: number[];
  destaqueFinal: string;
}

export interface AncoraPrecoDados {
  titulo?: string;
  precoAntigo: string;
  precoAtual: string;
  seloEconomia: string;
}

export interface ChecklistAtritoDados {
  titulo: string;
  itens: string[];
  viradaTexto: string;
}

export interface FechamentoCTADados {
  frase: string;
  /** Removido no V3: o CTA é seco e a seta aponta ao carrinho nativo. */
  pilula?: string;
  subtexto?: string;
}

export interface AlertaEditorialDados {
  etiqueta?: string;
  tituloPrincipal: string;
  seloPulsante: string;
  corDestaque?: 'alerta' | 'primaria' | 'solucao';
}

export interface BarraQuebradaDados {
  numeroGigante: string;
  etiquetaBarra: string;
  subtitulo: string;
  pontoQuebraFrac?: number;
}

export interface OsciladorNivelDados {
  titulo: string;
  rotuloCentro?: string;
  subtitulo: string;
  desvioLabel?: string;
}

export interface CurvaBezierImpactoDados {
  etiquetaEixo?: string;
  valorPico: string;
  subtitulo: string;
  linhaReferencia?: string;
}

export interface GradeSemanalCarimboDados {
  titulo: string;
  dias: string[];
  seloCarimbo: string;
  carimboSegRel?: number;
}

export interface ViradaProdutoDados {
  kicker: string;
  tituloProduto: string;
  subtitulo?: string;
}

export interface MicroBeatItem {
  icone: 'erro' | 'solucao';
  texto: string;
  detalhe?: string;
  inicioSegRel: number;
}

export interface MicroBeatsSequenciaDados {
  titulo?: string;
  itens: MicroBeatItem[];
}

export interface PrecisaoAnelDados {
  valorCentro: string;
  etiqueta: string;
  subtitulo: string;
}

export type CenaDadosPorTipo = {
  ImpactoDuplo: ImpactoDuploDados;
  NumeroComBarra: NumeroComBarraDados;
  ListaBlur: ListaBlurDados;
  ComparativoDuplo: ComparativoDuploDados;
  CadeiaAtravessador: CadeiaAtravessadorDados;
  AncoraPreco: AncoraPrecoDados;
  ChecklistAtrito: ChecklistAtritoDados;
  FechamentoCTA: FechamentoCTADados;
  AlertaEditorial: AlertaEditorialDados;
  BarraQuebrada: BarraQuebradaDados;
  OsciladorNivel: OsciladorNivelDados;
  CurvaBezierImpacto: CurvaBezierImpactoDados;
  GradeSemanalCarimbo: GradeSemanalCarimboDados;
  ViradaProduto: ViradaProdutoDados;
  MicroBeatsSequencia: MicroBeatsSequenciaDados;
  PrecisaoAnel: PrecisaoAnelDados;
};

export interface SfxExtra {
  offsetSeg: number;
  sfx: SfxNome;
  volume?: number;
  /** Gatilho por palavra falada (ex.: "balança") — opcional, substitui offsetSeg se presente. */
  gatilhoPalavra?: string;
  /** Ocôrrência da palavra (1 = primeira, 2 = segunda...). Padrão 1. */
  ocorrenciaGatilho?: number;
  /** Offset em frames em relação ao frame da palavra encontrada. Padrão 0. */
  offsetFrames?: number;
}

/** Legenda superior com termo principal entre colchetes técnicos [ termo ]. */
export interface LegendaTopoConfig {
  prefixo?: string;
  termo: string;
  sufixo?: string;
}

export type CenaConfig = {
  [K in BlocoTipo]: {
    id: string;
    inicioSeg: number;
    duracaoSeg: number;
    fundo: FundoTema;
    modoLayout?: ModoLayout;
    takeArquivo?: string;
    takeInstrucao?: string;
    takeStartFromSeg?: number;
    tipo: K;
    dados: CenaDadosPorTipo[K];
    sfxEntrada?: SfxNome;
    sfxVolume?: number;
    sfxExtras?: SfxExtra[];
    /** Overlap em frames entre cenas (default 0, inteiro 0..30). */
    overlapFrames?: number;
    tomLuz?: 'neutro' | 'alerta' | 'produto' | 'primaria';
    /** Assinatura tipográfica do topo (Y 11%–16%). */
    legendaTopo?: LegendaTopoConfig;
    /** Pílula punchline da base segura (Y 70%–75%). Ausente no beat final. */
    punchline?: string;
    /** Cor semântica livre do beat: erro / atencao / solucao / dados. */
    corSemantica?: CorSemantica;
    /** Sobrescreve a personalidade de motion para este beat. */
    intent?: IntentKind;
    /** Etiqueta opcional sobre o vídeo real (apenas em split_5050). */
    produtoCallout?: string;
  };
}[BlocoTipo];

export interface ProdutoOverrides {
  velocidadeEntradaFrames?: number;
  corPrimaria?: string;
  corAlerta?: string;
  corAtencao?: string;
  corSolucao?: string;
  corProduto?: string;
}

export interface EventoSfxPorPalavra {
  id: string;
  palavra: string;
  sfx: SfxNome;
  volume?: number;
  offsetFrames?: number;
  aPartirDeFrame?: number;
  ocorrencia?: number;
}

export interface ProdutoConfig {
  id: string;
  titulo: string;
  motor: MotorId;
  corProduto?: string;
  corLink?: string;
  audioSrc?: string;
  /** Caminho opcional para arquivo de timestamps (JSON com words[]). */
  timestampsPath?: string;
  duracaoSegundos: number;
  overrides?: ProdutoOverrides;
  cenas: CenaConfig[];
}
