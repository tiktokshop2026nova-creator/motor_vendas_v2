export const DOODLE_COLORS = {
  paper: '#EFE6CF',
  ink: '#1A1A1A',
  red: '#E8452C',
  yellow: '#F7B500',
  blue: '#2F6DB5',
} as const;

export const DOODLE_FONTS = {
  title: "'Caveat Brush', 'Comic Sans MS', cursive",
  caption: "'Patrick Hand', 'Comic Sans MS', cursive",
} as const;

export const DOODLE_FONT_IMPORT =
  "@import url('https://fonts.googleapis.com/css2?family=Caveat+Brush&family=Patrick+Hand&display=swap');";

export const DOODLE_TIMING = {
  fps: 30,
  stepFps: 12,
  stepFrames: 2.5,
  titleEnd: 18,
  cameraEnd: 54,
  iconsEnd: 114,
  finalTextStart: 114,
  finalTextEnd: 138,
  pillStart: 120,
} as const;

export const DOODLE_STROKE = 5;
