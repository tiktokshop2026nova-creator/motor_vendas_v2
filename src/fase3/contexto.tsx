import React from 'react';
import {useCurrentFrame} from 'remotion';

/**
 * Fase 3 — contexto de estilo e sincronia.
 * Todos os consumidores preservam o caminho original quando `ativo` é false,
 * garantindo que a composição baseline (SHA-256) permaneça idêntica.
 */
export interface Fase3ContextValue {
  ativo: boolean;
  /** Fase 4B: ativa ritmo word-synced e micro-animações (default false). */
  cinema3D?: boolean;
  /** Frames de overlap de entrada da cena (a cena real começa em overlapIn). */
  overlapIn: number;
  /** Frame absoluto do início real da cena (antes do overlap). */
  cenaStart: number;
  /** Palavra normalizada -> frame absoluto (origem: timestamps reais). */
  framesPalavras?: Record<string, number>;
}

export const Fase3Context = React.createContext<Fase3ContextValue>({
  ativo: false,
  cinema3D: false,
  overlapIn: 0,
  cenaStart: 0,
});

export const normalizarChaveFase3 = (texto: string): string =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** Frame relativo ao início REAL da cena (0 no início da fala; negativo no overlap). */
export const usarFrameCenaFase3 = (): number => {
  const ctx = React.useContext(Fase3Context);
  const frame = useCurrentFrame();
  return ctx.ativo ? frame - ctx.overlapIn : frame;
};

/** Converte um gatilho de palavra (frame absoluto) em frame relativo à cena. */
export const resolverFramePalavraFase3 = (
  ctx: Fase3ContextValue,
  palavra: string,
  fallback: number,
): number => {
  if (!ctx.ativo || !ctx.framesPalavras) return fallback;
  const absoluto = ctx.framesPalavras[normalizarChaveFase3(palavra)];
  if (absoluto === undefined) return fallback;
  return Math.max(0, absoluto - ctx.cenaStart);
};

/** Escala tipográfica determinística aplicada somente no estilo Fase 3. */
export const fatorEscalaFase3 = (ctx: Fase3ContextValue, base: number): number =>
  ctx.ativo ? Math.round(base * 1.08) : base;
