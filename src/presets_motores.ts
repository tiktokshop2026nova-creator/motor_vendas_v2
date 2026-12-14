import {AMBAR_ATENCAO} from './tokens';
import {MOTION_PERSONALITY_PROFILES} from './motion-personality';
import type {MotorArchetype} from './motor-spec';
import type {EstiloFundo, MotorId, ProdutoOverrides, SfxNome} from './types';

export interface PaletaMotor {
  fundoClaro: string;
  fundoEscuro: string;
  textoSobreClaro: string;
  textoSobreEscuro: string;
  textoSuaveClaro: string;
  textoSuaveEscuro: string;
  primaria: string;
  alerta: string;
  /** Alerta intermediário / comparação / custo-valor (V5). */
  atencao?: string;
  solucao: string;
  produto: string;
  bordaClaro: string;
  bordaEscuro: string;
}

export interface MotorPreset {
  id: MotorId;
  nome: string;
  archetype: MotorArchetype;
  paleta: PaletaMotor;
  velocidadeEntradaFrames: number;
  springConfig: {
    damping: number;
    stiffness: number;
    mass: number;
  };
  estiloFundo: EstiloFundo;
  sfxPadrao: {
    entrada: SfxNome;
    virada: SfxNome;
    destaque: SfxNome;
    volumeEntrada: number;
    volumeVirada: number;
    volumeDestaque: number;
  };
  pesoTipografico: {
    titulo: number;
    pilula: number;
    numero: number;
  };
}

export const PRESETS_MOTORES: Record<MotorId, MotorPreset> = {
  dor_erro: {
    id: 'dor_erro',
    nome: 'Dor & Erro Invisível',
    archetype: 'DIRECT_UTILITY',
    paleta: {
      fundoClaro: '#F7F5F0',
      fundoEscuro: '#090C12',
      textoSobreClaro: '#111827',
      textoSobreEscuro: '#F9FAFB',
      textoSuaveClaro: '#4B5563',
      textoSuaveEscuro: '#9CA3AF',
      primaria: '#FF6A00',
      alerta: '#DC2626',
      solucao: '#16A34A',
      produto: '#10B981',
      bordaClaro: 'rgba(17, 24, 39, 0.12)',
      bordaEscuro: 'rgba(255, 255, 255, 0.14)',
    },
    velocidadeEntradaFrames: 4,
    springConfig: {damping: 14, stiffness: 260, mass: 0.55},
    estiloFundo: 'editorial_claro',
    sfxPadrao: {
      entrada: 'whoosh',
      virada: 'boom',
      destaque: 'pop',
      volumeEntrada: 0.3,
      volumeVirada: 0.36,
      volumeDestaque: 0.32,
    },
    pesoTipografico: {
      titulo: 900,
      pilula: 800,
      numero: 900,
    },
  },

  achado_oportunidade: {
    id: 'achado_oportunidade',
    nome: 'Achado & Oportunidade',
    archetype: 'DIRECT_UTILITY',
    paleta: {
      fundoClaro: '#FFFDF7',
      fundoEscuro: '#100E1B',
      textoSobreClaro: '#111827',
      textoSobreEscuro: '#FFFFFF',
      textoSuaveClaro: '#4B5563',
      textoSuaveEscuro: '#CBD5E1',
      primaria: '#FF5A00',
      alerta: '#E11D48',
      solucao: '#10B981',
      produto: '#10B981',
      bordaClaro: 'rgba(255, 90, 0, 0.22)',
      bordaEscuro: 'rgba(255, 255, 255, 0.16)',
    },
    velocidadeEntradaFrames: 4,
    springConfig: {damping: 12, stiffness: 280, mass: 0.5},
    estiloFundo: 'vibrante',
    sfxPadrao: {
      entrada: 'pop',
      virada: 'whoosh',
      destaque: 'pop',
      volumeEntrada: 0.34,
      volumeVirada: 0.32,
      volumeDestaque: 0.38,
    },
    pesoTipografico: {
      titulo: 900,
      pilula: 900,
      numero: 900,
    },
  },

  sem_atravessador: {
    id: 'sem_atravessador',
    nome: 'Direto da Fábrica / Sem Atravessador',
    archetype: 'DIRECT_UTILITY',
    paleta: {
      fundoClaro: '#F3F4F6',
      fundoEscuro: '#090D16',
      textoSobreClaro: '#0F172A',
      textoSobreEscuro: '#F8FAFC',
      textoSuaveClaro: '#475569',
      textoSuaveEscuro: '#94A3B8',
      primaria: '#F97316',
      alerta: '#EF4444',
      solucao: '#22C55E',
      produto: '#22C55E',
      bordaClaro: 'rgba(15, 23, 42, 0.14)',
      bordaEscuro: 'rgba(255, 255, 255, 0.14)',
    },
    velocidadeEntradaFrames: 6,
    springConfig: {damping: 16, stiffness: 220, mass: 0.65},
    estiloFundo: 'atmosferico_escuro',
    sfxPadrao: {
      entrada: 'whoosh',
      virada: 'tick',
      destaque: 'boom',
      volumeEntrada: 0.3,
      volumeVirada: 0.28,
      volumeDestaque: 0.38,
    },
    pesoTipografico: {
      titulo: 900,
      pilula: 800,
      numero: 900,
    },
  },

  status_valor: {
    id: 'status_valor',
    nome: 'Status & Valor Percebido',
    archetype: 'EDITORIAL_FASHION',
    paleta: {
      fundoClaro: '#F8F7F4',
      fundoEscuro: '#0B0C10',
      textoSobreClaro: '#111827',
      textoSobreEscuro: '#F9FAFB',
      textoSuaveClaro: '#52525B',
      textoSuaveEscuro: '#A1A1AA',
      primaria: '#D97706',
      alerta: '#DC2626',
      solucao: '#059669',
      produto: '#059669',
      bordaClaro: 'rgba(17, 24, 39, 0.12)',
      bordaEscuro: 'rgba(217, 119, 6, 0.28)',
    },
    velocidadeEntradaFrames: 8,
    springConfig: {damping: 20, stiffness: 180, mass: 0.8},
    estiloFundo: 'atmosferico_escuro',
    sfxPadrao: {
      entrada: 'whoosh',
      virada: 'pop',
      destaque: 'boom',
      volumeEntrada: 0.26,
      volumeVirada: 0.28,
      volumeDestaque: 0.32,
    },
    pesoTipografico: {
      titulo: 800,
      pilula: 800,
      numero: 900,
    },
  },

  ganho_tempo: {
    id: 'ganho_tempo',
    nome: 'Ganho de Tempo & Praticidade',
    archetype: 'TECH_SPEC',
    paleta: {
      fundoClaro: '#F4F7FA',
      fundoEscuro: '#08101A',
      textoSobreClaro: '#0F172A',
      textoSobreEscuro: '#F8FAFC',
      textoSuaveClaro: '#475569',
      textoSuaveEscuro: '#94A3B8',
      primaria: '#0EA5E9',
      alerta: '#F59E0B',
      solucao: '#16A34A',
      produto: '#16A34A',
      bordaClaro: 'rgba(14, 165, 233, 0.18)',
      bordaEscuro: 'rgba(14, 165, 233, 0.22)',
    },
    velocidadeEntradaFrames: 5,
    springConfig: {damping: 15, stiffness: 245, mass: 0.58},
    estiloFundo: 'editorial_claro',
    sfxPadrao: {
      entrada: 'tick',
      virada: 'whoosh',
      destaque: 'pop',
      volumeEntrada: 0.28,
      volumeVirada: 0.3,
      volumeDestaque: 0.34,
    },
    pesoTipografico: {
      titulo: 900,
      pilula: 800,
      numero: 900,
    },
  },
};

export function resolverPresetMotor(
  motor: MotorId,
  corLink?: string,
  overrides?: ProdutoOverrides,
  corProduto?: string,
): MotorPreset {
  const base = PRESETS_MOTORES[motor];
  const personality = MOTION_PERSONALITY_PROFILES[base.archetype];
  const produtoAtivo = overrides?.corProduto ?? corProduto ?? base.paleta.produto;
  const solucaoAtiva = overrides?.corSolucao ?? corProduto ?? base.paleta.solucao;
  return {
    ...base,
    velocidadeEntradaFrames: overrides?.velocidadeEntradaFrames ?? base.velocidadeEntradaFrames,
    springConfig: personality.spring.entry,
    sfxPadrao: {
      ...base.sfxPadrao,
      volumeEntrada:
        base.sfxPadrao.volumeEntrada * personality.sfx.volumeMultiplier,
      volumeVirada:
        base.sfxPadrao.volumeVirada * personality.sfx.volumeMultiplier,
      volumeDestaque:
        base.sfxPadrao.volumeDestaque * personality.sfx.volumeMultiplier,
    },
    paleta: {
      ...base.paleta,
      primaria: overrides?.corPrimaria ?? corLink ?? base.paleta.primaria,
      alerta: overrides?.corAlerta ?? base.paleta.alerta,
      atencao: overrides?.corAtencao ?? base.paleta.atencao ?? AMBAR_ATENCAO,
      solucao: solucaoAtiva,
      produto: produtoAtivo,
    },
  };
}
