/**
 * Motion Tokens — Física determinística (interpolate, spring, Easing).
 * Nenhum Math.random, Date.now ou backdropFilter: blur(...).
 * Todos os valores são calibrados para movimentos de estúdio consistentes.
 */

export const tense = { damping: 22, stiffness: 280, mass: 0.7, cutFrames: 4, sfx: 'whoosh' as const };
export const clinical = { damping: 18, stiffness: 180, mass: 0.9, cutFrames: 8, sfx: 'tick' as const };
export const playful = { damping: 12, stiffness: 200, mass: 0.8, cutFrames: 6, sfx: 'pop' as const };
export const punchy = { damping: 14, stiffness: 320, mass: 0.6, cutFrames: 3, sfx: 'boom' as const };

export type MotionKey = 'tense' | 'clinical' | 'playful' | 'punchy';
export type MotionToken = (typeof tense | typeof clinical | typeof playful | typeof punchy);
export type MotionTokens = MotionToken;