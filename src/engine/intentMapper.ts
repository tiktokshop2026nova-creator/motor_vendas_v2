/**
 * Intent-Driven Styling — Mapa automático de valence + energy para { semantic, motion }.
 * 
 * Resolve o par de tokens (semânticos + de física) a partir da valence e energy.
 * O `energy` determina qual perfil de movimento aplicar.
 */

import { valence } from '../tokens/semantic';
import { tense, clinical, playful, punchy } from '../tokens/motion';
import type {IntentKind} from '../types';

/**
 * Um token de valence único (positivo, destaque, negativo ou neutro)
 * calibrado com as cores Par LED do estúdio.
 */
type ValenceToken = {
  color: string;
  glow: string;
  bg: string;
  icon: string;
};

/**
 * Mapeia a valence para seus tokens semânticos e o perfil de motion correspondente.
 * A energia (energy) desliza entre perfis: baixa → clinical, média → punchy, alta → tense.
 */
export function resolveSceneStyle(
  valenceKey: keyof typeof valence,
  energy: number // 0.0 a 1.0
): {
  semantic: ValenceToken;
  motion: typeof tense | typeof clinical | typeof playful | typeof punchy;
} {
  // Seleciona o perfil de motion baseado no energy
  let motion: typeof tense | typeof clinical | typeof playful | typeof punchy;

  if (energy <= 0.33) {
    motion = clinical; // energia baixa → física clínica, controlada
  } else if (energy <= 0.66) {
    motion = punchy; // energia média → física rápida e direta
  } else {
    motion = tense; // energia alta → física tensa e reativa
  }

  // Seleciona o token semântico baseado na valence e energy
  const semantic: ValenceToken =
    valenceKey === 'positive' && energy <= 0.33
      ? valence.positive
      : valenceKey === 'negative' && energy > 0.66
      ? valence.negative
      : valenceKey === 'neutral'
      ? valence.neutral
      : valenceKey === 'highlight'
      ? valence.highlight
      : valence[valenceKey];

  return { semantic, motion };
}

export interface IntentPersonalityOverride {
  springEntry?: {
    damping?: number;
    stiffness?: number;
    mass?: number;
  };
  containerScale?: number;
  visualAggression?: number;
  sfxVolumeMultiplier?: number;
}

export function resolveIntentOverride(
  intent: IntentKind,
): IntentPersonalityOverride {
  if (intent === 'pain') {
    return {
      springEntry: {damping: 12, stiffness: 340, mass: 0.55},
      containerScale: 1,
      visualAggression: 1.15,
      sfxVolumeMultiplier: 1.1,
    };
  }

  if (intent === 'benefit') {
    return {
      springEntry: {damping: 22, stiffness: 210, mass: 0.85},
      containerScale: 0.92,
      visualAggression: 0.82,
      sfxVolumeMultiplier: 0.82,
    };
  }

  return {
    springEntry: {damping: 10, stiffness: 380, mass: 0.52},
    containerScale: 1.05,
    visualAggression: 1.25,
    sfxVolumeMultiplier: 1.15,
  };
}

export function resolveIntentForScene(scene: {
  intent?: IntentKind;
  tipo?: string;
  tomLuz?: string;
}): IntentKind {
  if (scene.intent) return scene.intent;
  if (scene.tipo === 'FechamentoCTA' || scene.tomLuz === 'primaria') return 'cta';
  if (
    scene.tomLuz === 'alerta' ||
    scene.tipo === 'AlertaEditorial' ||
    scene.tipo === 'BarraQuebrada' ||
    scene.tipo === 'OsciladorNivel' ||
    scene.tipo === 'GradeSemanalCarimbo'
  ) {
    return 'pain';
  }
  return 'benefit';
}