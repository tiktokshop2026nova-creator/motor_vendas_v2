import {Easing, interpolate} from 'remotion';
import * as Semantic from './tokens/semantic';
import * as Motion from './tokens/motion';

/**
 * V5 — Identidade "Laboratório Vivo".
 * Palco claro luminoso, malha técnica fina e cor semântica livre:
 * vermelho = dor/erro · âmbar = alerta/comparação · verde = acerto/solução
 * azul = dados/precisão · laranja = exclusivo da seta do carrinho nativo.
 * Todo movimento é determinístico (interpolate + Easing com clamp + spring).
 *
 * Este arquivo reexporta/deriva de tokens/semantic.ts e tokens/motion.ts.
 * CONFLITOS DOCUMENTADOS (mantido valor do render atual em tokens.ts):
 * - ALERTA/VERMELHO_ERRO: semantic.ts = #E11D48, tokens.ts (render) = #EF4444 → MANTER #EF4444
 * - surface/bg: semantic.ts usa labBg #F3F6FA, tokens.ts usa BG_LAB #F4F7FB → MANTER #F4F7FB
 * - motion.ts playful já existe; sfx adicionado por token.
 */

/** Palco — derivados do render atual (não de semantic.ts) */
export const BG_LAB = '#F4F7FB';
export const MALHA_LAB = 'rgba(15, 23, 42, 0.055)';
export const CRUZETA_LAB = 'rgba(15, 23, 42, 0.16)';

/** Tinta — derivados do render atual */
export const INK_ESCURO = '#0F172A';
export const INK_MUTED = '#64748B';

/** Cores semânticas vivas — VALORES DO RENDER ATUAL (tokens.ts) */
export const AZUL_TECNICO = '#2563EB';
export const AZUL_LUZ = '#3B82F6';
export const VERDE_APROVADO = '#10B981';
export const AMBAR_ATENCAO = '#F59E0B';
export const VERMELHO_ERRO = '#EF4444';
export const CTA_LARANJA = '#FF6B00';
export const REGUA_BG = '#0B1220';

export type CorSemantica = 'erro' | 'atencao' | 'solucao' | 'dados';

export const COR_SEMANTICA: Record<CorSemantica, string> = {
  erro: VERMELHO_ERRO,
  atencao: AMBAR_ATENCAO,
  solucao: VERDE_APROVADO,
  dados: AZUL_TECNICO,
};

export const corSemanticaHex = (cor?: CorSemantica): string =>
  cor ? COR_SEMANTICA[cor] : AZUL_TECNICO;

/** Aliases preservados para os blocos — agora reancorados no Laboratório Vivo. */
export const BG_STUDIO = BG_LAB;
export const CARD_GLASS = 'rgba(255, 255, 255, 0.86)';
export const BORDA_CARD = 'rgba(37, 99, 235, 0.22)';
export const SOMBRA_CARD = '0 20px 54px rgba(15, 23, 42, 0.14)';
export const AZUL_MARCA = AZUL_TECNICO;
export const AZUL_BRILHO = AZUL_LUZ;
export const ALERTA = VERMELHO_ERRO;
export const VERMELHO_ALERTA = VERMELHO_ERRO;
export const LARANJA_VIBRANTE = CTA_LARANJA;
export const TEXTO_ATIVO = INK_ESCURO;
export const TEXTO_INATIVO = INK_MUTED;

/** Reexporta motion tokens como fonte única */
export const tense = Motion.tense;
export const clinical = Motion.clinical;
export const playful = Motion.playful;
export const punchy = Motion.punchy;
export type MotionKey = Motion.MotionKey;
export type MotionTokens = Motion.MotionTokens;

/**
 * Física de entrada: escala 0.92 -> 1.00, translateY 16 -> 0.
 * Config travada — nenhum outro envelope é usado na entrada dos cards.
 */
export const SPRING_CARD = {damping: 15, stiffness: 240, mass: 0.7} as const;
export const SPRING_CALLOUT = {damping: 18, stiffness: 320, mass: 0.55} as const;
export const CARD_SCALE_INICIAL = 0.92;
export const CARD_TRANSLATE_Y_INICIAL = 16;

/** Tokens de física, fluidez e estados de foco. */
export const E_OUT = Easing.out(Easing.cubic);
export const E_EXPO = Easing.bezier(0.16, 1, 0.3, 1);

/** Durações em frames @30fps. */
export const T_POP = 5;
export const T_BRILHO = 5;
export const T_CARIMBO = 4;
export const T_RISCO = 6;
export const T_FOCO = 14;
export const T_CAMERA = 21;

/** Estados de opacidade (um único grupo principal em FOCO por vez). */
export const FOCO = 1.0;
export const CONTEXTO = 0.5;
export const INATIVO = 0.3;

/** Clamps reutilizáveis. */
export const clampOpt = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};
export const clampEaseOut = {...clampOpt, easing: E_OUT};
export const clampEaseExpo = {...clampOpt, easing: E_EXPO};

/** Ciclo e pulso 100% determinísticos — sem Math.random / Date.now. */
export const cicloFrame = (frame: number, periodo: number): number => {
  const p = Math.max(1, periodo);
  return (((frame % p) + p) % p) / p;
};

export const pulso = (
  frame: number,
  periodo: number,
  min: number,
  max: number,
): number =>
  interpolate(cicloFrame(frame, periodo), [0, 0.5, 1], [min, max, min], clampOpt);
