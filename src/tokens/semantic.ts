/**
 * Semantic Tokens — Calibrados com os Par LEDs do estúdio.
 * 
 * Paleta Par LED referência:
 * - Azul elétrico: #1D4EFF
 * - Verde puro: #00B84C (ZERO verde-água)
 * - Vermelho puro: #E11D48
 * - Ambar: #F59E0B
 */

export const surface = {
  labBg: '#F3F6FA',
  card: '#FFFFFF',
  rulerDark: '#071120',
  textPrimary: '#0F172A',
  textMuted: '#475569',
};

export type Surface = keyof typeof surface;

/**
 * Valence tokens — cores semânticas com glow e bg para contraste.
 * Todas calibradas para Par LEDs (sem verde-água, sem tons pastéis).
 */
export const valence = {
  positive: {
    color: '#00B84C',
    glow: '#00E660',
    bg: '#E6F9EE',
    icon: '✓',
    sfx: 'ding',
  },
  highlight: {
    color: '#1D4EFF',
    glow: '#3B82F6',
    bg: '#E8EEFF',
    icon: '★',
    sfx: 'whoosh',
  },
  negative: {
    color: '#E11D48',
    glow: '#FB7185',
    bg: '#FFE4E6',
    icon: '✕',
    sfx: 'alert',
  },
  neutral: {
    color: '#F59E0B',
    glow: '#FBBF24',
    bg: '#FEF3C7',
    icon: '⚠',
    sfx: 'pop',
  },
};

export type Valence = 'positive' | 'highlight' | 'negative' | 'neutral';
export type ValenceTokens = typeof valence[keyof typeof valence];