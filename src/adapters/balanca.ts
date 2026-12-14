import rawBalanca from '../../pilotos/01_balanca.json';
import type {MotorArchetype, MotorSpec} from '../motor-spec';
import {DEFAULT_MOTOR_ARCHETYPE} from '../motor-spec';
import type {
  BlocoTipo,
  CenaConfig,
  FundoTema,
  MotorId,
  ModoLayout,
  ProdutoConfig,
  SfxNome,
  IntentKind,
} from '../types';

const BLOCO_TIPOS: readonly BlocoTipo[] = [
  'ImpactoDuplo',
  'NumeroComBarra',
  'ListaBlur',
  'ComparativoDuplo',
  'CadeiaAtravessador',
  'AncoraPreco',
  'ChecklistAtrito',
  'FechamentoCTA',
  'AlertaEditorial',
  'BarraQuebrada',
  'OsciladorNivel',
  'CurvaBezierImpacto',
  'GradeSemanalCarimbo',
  'ViradaProduto',
  'MicroBeatsSequencia',
  'PrecisaoAnel',
];

const MOTOR_IDS: readonly MotorId[] = [
  'dor_erro',
  'achado_oportunidade',
  'sem_atravessador',
  'status_valor',
  'ganho_tempo',
];

const FUNDOS: readonly FundoTema[] = ['claro', 'escuro'];
const MODOS_LAYOUT: readonly ModoLayout[] = [
  'remotion_full',
  'split_5050',
  'produto_full',
  'produto_som_real',
];
const SFX_NAMES: readonly SfxNome[] = ['pop', 'whoosh', 'tick', 'boom'];
const INTENT_KINDS: readonly IntentKind[] = ['pain', 'benefit', 'cta'];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const includesValue = <T extends string>(
  values: readonly T[],
  value: unknown,
): value is T => typeof value === 'string' && values.includes(value as T);

const isCenaConfig = (value: unknown): value is CenaConfig => {
  if (!isRecord(value)) return false;

  if (
    typeof value.id !== 'string' ||
    typeof value.inicioSeg !== 'number' ||
    typeof value.duracaoSeg !== 'number' ||
    !includesValue(FUNDOS, value.fundo) ||
    !includesValue(BLOCO_TIPOS, value.tipo) ||
    !isRecord(value.dados)
  ) {
    return false;
  }

  if (value.modoLayout !== undefined && !includesValue(MODOS_LAYOUT, value.modoLayout)) {
    return false;
  }

  if (value.takeArquivo !== undefined && typeof value.takeArquivo !== 'string') {
    return false;
  }

  if (value.takeInstrucao !== undefined && typeof value.takeInstrucao !== 'string') {
    return false;
  }

  if (value.takeStartFromSeg !== undefined && typeof value.takeStartFromSeg !== 'number') {
    return false;
  }

  if (value.sfxEntrada !== undefined && !includesValue(SFX_NAMES, value.sfxEntrada)) {
    return false;
  }

  if (value.sfxVolume !== undefined && typeof value.sfxVolume !== 'number') {
    return false;
  }

  if (value.intent !== undefined && !includesValue(INTENT_KINDS, value.intent)) {
    return false;
  }

  if (value.sfxExtras !== undefined) {
    if (!Array.isArray(value.sfxExtras)) return false;
    const extrasValidos = value.sfxExtras.every(
      (extra) =>
        isRecord(extra) &&
        typeof extra.offsetSeg === 'number' &&
        includesValue(SFX_NAMES, extra.sfx) &&
        (extra.volume === undefined || typeof extra.volume === 'number'),
    );
    if (!extrasValidos) return false;
  }

  return true;
};

const isProdutoConfig = (value: unknown): value is ProdutoConfig => {
  if (!isRecord(value)) return false;

  return (
    typeof value.id === 'string' &&
    typeof value.titulo === 'string' &&
    includesValue(MOTOR_IDS, value.motor) &&
    typeof value.duracaoSegundos === 'number' &&
    Array.isArray(value.cenas) &&
    value.cenas.every(isCenaConfig) &&
    (value.corProduto === undefined || typeof value.corProduto === 'string') &&
    (value.corLink === undefined || typeof value.corLink === 'string') &&
    (value.audioSrc === undefined || typeof value.audioSrc === 'string')
  );
};

type MotorSpecInput = ProdutoConfig & {
  archetype?: MotorSpec['archetype'];
  videoSrc?: string;
  usarTakesPorCena?: boolean;
};

const isMotorSpecInput = (value: unknown): value is MotorSpecInput => {
  if (!isProdutoConfig(value)) return false;
  if (!isRecord(value)) return false;

  return (
    (value.archetype === undefined ||
      value.archetype === 'EDITORIAL_FASHION' ||
      value.archetype === 'DIRECT_UTILITY' ||
      value.archetype === 'TECH_SPEC') &&
    (value.videoSrc === undefined || typeof value.videoSrc === 'string')
  );
};

export const adaptMotorSpec = (
  input: unknown,
  fallbackVideoSrc = 'pilotos/01_balanca/takes/01_gancho.mp4',
  defaultArchetype: MotorArchetype = DEFAULT_MOTOR_ARCHETYPE,
  overrides: { usarTakesPorCena?: boolean } = {},
): MotorSpec => {
  if (!isMotorSpecInput(input)) {
    throw new Error('MotorSpec inválido: confira o contrato de produto e cenas.');
  }

  return {
    ...input,
    archetype: input.archetype ?? defaultArchetype,
    videoSrc: input.videoSrc ?? fallbackVideoSrc,
    usarTakesPorCena: input.usarTakesPorCena ?? overrides.usarTakesPorCena ?? false,
  };
};

export const motorSpecBalanca = adaptMotorSpec(
  rawBalanca,
  'pilotos/01_balanca/takes/01_gancho.mp4',
  'TECH_SPEC',
  { usarTakesPorCena: false }, // flag padrão false para visual idêntico
);
