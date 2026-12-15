import {Easing, interpolate} from 'remotion';

/**
 * Contrato único dos 2 momentos de Raio-X do projetor_hy300.
 * A assinatura visual replica a CortinaRaioXOverlay nativa do ChassiRaioX
 * (barra divisória subindo/varrendo, grade técnica e feixe scanner).
 *
 * O chassi aceita uma única `cortinaRaioX` por config — por isso o 1º momento
 * é nativo (declarado em `dados.ts`) e o 2º é renderizado por um overlay
 * exclusivo do produto, sem tocar no chassi nem na Balanca01.
 */
export const RAIO_X_HY300 = {
  primeiro: {inicio: 385, fim: 470, barraYFinal: 185, duracaoDescidaBarra: 16},
  segundo: {inicio: 785, fim: 843, barraYFinal: 185, duracaoDescidaBarra: 16},
  duracaoSubida: 10,
  duracaoDescida: 10,
  splitY: 960,
  alturaTotal: 1920,
} as const;

const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export type MomentoRaioXHy300 = typeof RAIO_X_HY300.primeiro | typeof RAIO_X_HY300.segundo;

/**
 * Posição Y da barra `RAIO-X | XX%` de UM momento específico.
 * Sobe da divisória 50/50 (960) para 185 e retorna ao 50/50 no retorno da cortina.
 * Usado pelo overlay #1 para mascarar a barra nativa do chassi na posição exata.
 */
export const calcularBarraRaioXHy300Momento = (
  frame: number,
  momento: MomentoRaioXHy300,
): number => {
  if (frame < momento.inicio || frame >= momento.fim) return RAIO_X_HY300.splitY;
  const descidaT = interpolate(
    frame,
    [momento.inicio, momento.inicio + momento.duracaoDescidaBarra],
    [0, 1],
    {...CLAMP, easing: Easing.out(Easing.cubic)},
  );
  const retornoT = interpolate(
    frame,
    [momento.fim - RAIO_X_HY300.duracaoDescida, momento.fim],
    [0, 1],
    {...CLAMP, easing: Easing.inOut(Easing.cubic)},
  );
  return interpolate(
    descidaT * (1 - retornoT),
    [0, 1],
    [RAIO_X_HY300.splitY, momento.barraYFinal],
    CLAMP,
  );
};

/**
 * Posição Y da barra `RAIO-X | XX%` durante qualquer um dos 2 momentos.
 */
export const calcularBarraRaioXHy300 = (frame: number): number => {
  const momentos: readonly MomentoRaioXHy300[] = [RAIO_X_HY300.primeiro, RAIO_X_HY300.segundo];
  const ativo = momentos.find((m) => frame >= m.inicio && frame < m.fim);
  if (!ativo) return RAIO_X_HY300.splitY;
  return calcularBarraRaioXHy300Momento(frame, ativo);
};
