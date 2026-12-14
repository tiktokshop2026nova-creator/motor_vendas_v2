import {Easing, interpolate, staticFile, useCurrentFrame} from 'remotion';

/**
 * Utilitários e tokens compartilhados para os presets determinísticos em /src/presets.
 * ZERO Math.random(), ZERO Date.now(), ZERO CSS transition/animation, ZERO backdropFilter blur.
 */

export const CLAMP = {
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
} as const;

export const EASE_OUT_EXPO = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_OUT_CUBIC = Easing.out(Easing.cubic);
export const EASE_IN_OUT_CUBIC = Easing.inOut(Easing.cubic);

export const FONT_TITLE = "'Anton', 'Arial Narrow', Impact, sans-serif";
export const FONT_BODY = "'Inter', 'Montserrat', 'Segoe UI', Arial, sans-serif";

export const PRESET_COLORS = {
  inkDark: '#0F172A',
  inkMuted: '#64748B',
  stageLight: '#E6ECF5',
  stageDark: '#070D1F',
  red: '#EF4444',
  green: '#10B981',
  greenBright: '#22C55E',
  blue: '#2563EB',
  cyan: '#38BDF8',
  amber: '#F59E0B',
  cartOrange: '#FF6B00',
  white: '#FFFFFF',
} as const;

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const easeExpo = (frame: number, start: number, end: number): number =>
  interpolate(frame, [start, end], [0, 1], {...CLAMP, easing: EASE_OUT_EXPO});

export const easeCubic = (frame: number, start: number, end: number): number =>
  interpolate(frame, [start, end], [0, 1], {...CLAMP, easing: EASE_OUT_CUBIC});

export const hexToRgba = (hex: string, alpha: number): string => {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const r = Number.parseInt(full.slice(0, 2), 16) || 0;
  const g = Number.parseInt(full.slice(2, 4), 16) || 0;
  const b = Number.parseInt(full.slice(4, 6), 16) || 0;
  const clamped = Math.max(0, Math.min(1, alpha));
  return `rgba(${r}, ${g}, ${b}, ${clamped})`;
};

export const resolveAssetSrc = (src: string): string => {
  if (
    src.startsWith('http://') ||
    src.startsWith('https://') ||
    src.startsWith('data:') ||
    src.startsWith('/')
  ) {
    return src;
  }
  return staticFile(src);
};

export const useResolvedFrame = (frameOverride?: number): number => {
  const current = useCurrentFrame();
  return frameOverride ?? current;
};
