// Fonte única de medidas (módulo FOLHA: sem imports de src).
export const PALCO_WIDTH = 1080;
export const PALCO_FULL_HEIGHT = 1920;
export const PALCO_FPS = 30;
export const PALCO_STAGE_HEIGHT = 800; // altura do palco superior (template)

/** Altura interna do bloco/palco de composição usado por BlocosMotores (valor legado do render atual). */
export const STAGE_BLOCK_HEIGHT = 960;

/**
 * DIVERGÊNCIA COM ESPECIFICAÇÃO: topo seguro deve ser 12-15% de 1920 = 230-288px.
 * Atual: palco superior 800px (41.7%), divisória 100px, vídeo inferior 1020px.
 * Elementos que invadem a zona segura (top < 230px): SAFE_ZONE_TOPO top=211 (height=96, termina 307), SAFE_ZONE_COPY top=220 (height=500, termina 720).
 */

export const TEMPLATE_UPPER_HEIGHT = 800;
export const TEMPLATE_DIVIDER_HEIGHT = 100;
export const TEMPLATE_LOWER_TOP = 900;
export const TEMPLATE_LOWER_HEIGHT = 1020;

export const SOCIAL_SAFE_BOUNDS = {
  top: 150,
  bottom: 1540,
  left: 40,
  right: 160,
} as const;

export const SAFE_ZONE_COPY = {
  left: 44,
  top: 220,
  width: PALCO_WIDTH - 44 - SOCIAL_SAFE_BOUNDS.right,
  height: 500,
} as const;

export const SAFE_ZONE_SPLIT = SAFE_ZONE_COPY;
export const SAFE_ZONE_FULL = SAFE_ZONE_COPY;

export const SAFE_ZONE_TOPO = {
  left: 44,
  top: 211,
  width: PALCO_WIDTH - 44 - SOCIAL_SAFE_BOUNDS.right,
  height: 96,
} as const;

export const SAFE_ZONE_PUNCHLINE = {
  left: 44,
  top: 1344,
  width: PALCO_WIDTH - 44 - SOCIAL_SAFE_BOUNDS.right,
  height: 96,
} as const;

export const SAFE_ZONE_CARRINHO = {
  left: 112,
  top: 1420,
  width: 96,
  height: 96,
} as const;

export const SAFE_ZONE_DIVIDER = {
  left: 36,
  top: TEMPLATE_UPPER_HEIGHT,
  width: 1008,
  height: TEMPLATE_DIVIDER_HEIGHT,
} as const;

export const SAFE_ZONE_PRODUCT = {
  left: SOCIAL_SAFE_BOUNDS.left,
  top: TEMPLATE_LOWER_TOP,
  width: PALCO_WIDTH - SOCIAL_SAFE_BOUNDS.left - SOCIAL_SAFE_BOUNDS.right,
  height: SOCIAL_SAFE_BOUNDS.bottom - TEMPLATE_LOWER_TOP,
} as const;

export const SAFE_ZONE_SOCIAL = {
  left: SOCIAL_SAFE_BOUNDS.left,
  top: SOCIAL_SAFE_BOUNDS.top,
  width: PALCO_WIDTH - SOCIAL_SAFE_BOUNDS.left - SOCIAL_SAFE_BOUNDS.right,
  height: SOCIAL_SAFE_BOUNDS.bottom - SOCIAL_SAFE_BOUNDS.top,
} as const;
