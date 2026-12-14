/**
 * Tokens de tema de palco para o Motor de Vendas (v5 escuro / v6 claro vivo).
 * Permite alternar entre 'claro' e 'escuro' sem apagar o tema escuro da v5.
 */

export type PalcoTema = 'claro' | 'escuro' | 'claroColorido';

export type SemanticaCena = 'erro' | 'controle' | 'atencao';

export interface PalcoTemaTokens {
  tema: PalcoTema;
  /** Cor sólida de fallback do AbsoluteFill / fundo */
  fundoBase: string;
  /** Gradiente radial principal do palco */
  gradienteBase: string;
  /** Se aplica vinheta escura nas bordas */
  usarVinhetaEscura: boolean;
  vinhetaEscura?: string;
  /** Luzes ambiente dos cantos (Palco Claro Vivo) */
  luzAmbiente?: {
    esquerdaCor: string;
    direitaCor: string;
    direitaOpacidadeBase: number;
    esquerdaOpacidadeBase: number;
  };
  /** Grid em perspectiva discreto (Palco Claro Vivo) */
  gridPerspectiva?: {
    ativo: boolean;
    horizontePct: number;
    corRgb: string;
    opacidadeMenor: number;
    opacidadeMaior: number;
    celulaPx: number;
    derivaPxPorSegundo: number;
  };
  /** Brilho semântico atrás do elemento principal */
  brilhoSemantico: {
    opacidade: number;
    transicaoFrames: number;
    cores: Record<SemanticaCena, string>;
  };
  /** Sombra de contato ancorando objetos no piso */
  sombraContato: {
    cor: string;
    blurPx: number;
    dropShadowPng: string;
  };
  /** Tipografia principal (títulos e subtítulos sobre o palco) */
  tipografia: {
    textoPrincipalCor: string;
    textoPrincipalGradiente: string;
    textoContornoCor: string;
    textoStrokePx: number;
    textoSombra3D: string;
    subtituloCor: string;
    subtituloGradiente: string;
  };
  /** Placa de vidro fosco (Cena 4 no claro) */
  placaVidro?: {
    ativa: boolean;
    fundo: string;
    borda: string;
    sombra: string;
    blurPx: number;
    larguraPct: number;
  };
  /** Pílulas de rótulo CHEIA / RASA */
  pilulaRotulo: {
    cheiaFundo: string;
    cheiaBorda: string;
    cheiaTexto: string;
    rasaFundo: string;
    rasaBorda: string;
    rasaTexto: string;
    sombra: string;
  };
  /** Mira técnica do olho (Cena 2) */
  miraOlho: {
    anelExterno: string;
    ticks: string;
    anelInterno: string;
    miraNormal: string;
    miraAlerta: string;
  };
  /** Brilho de corte / flash */
  flashClaro: boolean;
  /** Vinheta suave opcional nas bordas do palco claro */
  vinhetaBorda?: string;
}

export const PALCO_TEMAS: Record<PalcoTema, PalcoTemaTokens> = {
  claro: {
    tema: 'claro',
    fundoBase: '#E6EDF7',
    gradienteBase:
      'radial-gradient(ellipse 84% 76% at 50% 48%, #FFFFFF 0%, #F4F7FC 52%, #E6EDF7 100%)',
    usarVinhetaEscura: false,
    luzAmbiente: {
      esquerdaCor: '201, 216, 255', // #C9D8FF
      direitaCor: '191, 233, 255', // #BFE9FF
      direitaOpacidadeBase: 0.4,
      esquerdaOpacidadeBase: 0.42,
    },
    gridPerspectiva: {
      ativo: true,
      horizontePct: 55,
      corRgb: '37, 99, 235', // #2563EB
      opacidadeMenor: 0.07,
      opacidadeMaior: 0.12,
      celulaPx: 56,
      derivaPxPorSegundo: 1.5,
    },
    brilhoSemantico: {
      opacidade: 0.16,
      transicaoFrames: 12,
      cores: {
        erro: '#EF4444',
        controle: '#10B981',
        atencao: '#F59E0B',
      },
    },
    sombraContato: {
      cor: 'rgba(15, 23, 42, 0.28)',
      blurPx: 18,
      dropShadowPng: 'drop-shadow(0 14px 22px rgba(15, 23, 42, 0.24))',
    },
    tipografia: {
      textoPrincipalCor: '#0F172A',
      textoPrincipalGradiente: 'linear-gradient(180deg, #0F172A 0%, #1E293B 100%)',
      textoContornoCor: 'transparent',
      textoStrokePx: 0,
      textoSombra3D: '0 4px 12px rgba(15, 23, 42, 0.14)',
      subtituloCor: '#0F172A',
      subtituloGradiente: 'linear-gradient(180deg, #0F172A 0%, #334155 100%)',
    },
    placaVidro: {
      ativa: true,
      fundo: 'rgba(203, 213, 225, 0.55)', // #CBD5E1 a ~55%
      borda: 'rgba(255, 255, 255, 0.88)',
      sombra:
        '0 20px 44px rgba(15, 23, 42, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.78)',
      blurPx: 12,
      larguraPct: 0.8,
    },
    pilulaRotulo: {
      cheiaFundo: '#0F172A',
      cheiaBorda: '#0284C7',
      cheiaTexto: '#E0F2FE',
      rasaFundo: '#7F1D1D',
      rasaBorda: '#EF4444',
      rasaTexto: '#FFFFFF',
      sombra: '0 10px 22px rgba(15, 23, 42, 0.24)',
    },
    miraOlho: {
      anelExterno: 'rgba(37, 99, 235, 0.34)',
      ticks: 'rgba(15, 23, 42, 0.38)',
      anelInterno: 'rgba(239, 68, 68, 0.45)',
      miraNormal: '#2563EB',
      miraAlerta: '#EF4444',
    },
    flashClaro: true,
  },

  escuro: {
    tema: 'escuro',
    fundoBase: '#0A0F1A',
    gradienteBase: '#0A0F1A',
    usarVinhetaEscura: true,
    vinhetaEscura:
      'radial-gradient(ellipse 86% 78% at 50% 52%, transparent 52%, rgba(4, 7, 14, 0.62) 100%)',
    brilhoSemantico: {
      opacidade: 0.24,
      transicaoFrames: 12,
      cores: {
        erro: '#2563EB',
        controle: '#2563EB',
        atencao: '#2563EB',
      },
    },
    sombraContato: {
      cor: 'rgba(0, 0, 0, 0.68)',
      blurPx: 14,
      dropShadowPng: 'drop-shadow(0 18px 26px rgba(0, 0, 0, 0.65))',
    },
    tipografia: {
      textoPrincipalCor: '#FFFFFF',
      textoPrincipalGradiente: 'linear-gradient(180deg, #FFFFFF 0%, #E2E8F0 100%)',
      textoContornoCor: '#050811',
      textoStrokePx: 9,
      textoSombra3D:
        '0 6px 0 #03060E, 0 11px 0 #02040A, 0 20px 30px rgba(0, 0, 0, 0.78)',
      subtituloCor: '#F8FAFC',
      subtituloGradiente: 'linear-gradient(180deg, #F8FAFC 0%, #CBD5E1 100%)',
    },
    pilulaRotulo: {
      cheiaFundo: 'rgba(8, 15, 30, 0.90)',
      cheiaBorda: 'rgba(56, 189, 248, 0.72)',
      cheiaTexto: '#7DD3FC',
      rasaFundo: 'rgba(30, 10, 14, 0.90)',
      rasaBorda: 'rgba(239, 68, 68, 0.78)',
      rasaTexto: '#FCA5A5',
      sombra: '0 8px 20px rgba(0, 0, 0, 0.45)',
    },
    miraOlho: {
      anelExterno: 'rgba(56, 189, 248, 0.34)',
      ticks: 'rgba(148, 163, 184, 0.55)',
      anelInterno: 'rgba(239, 68, 68, 0.42)',
      miraNormal: '#38BDF8',
      miraAlerta: '#EF4444',
    },
    flashClaro: false,
  },

  claroColorido: {
    tema: 'claroColorido',
    fundoBase: '#DCE8F8',
    gradienteBase:
      'radial-gradient(ellipse 88% 80% at 50% 64%, #F2F7FF 0%, #DCE8F8 52%, #BCC9DD 100%)',
    usarVinhetaEscura: false,
    vinhetaBorda:
      'radial-gradient(ellipse 84% 78% at 50% 50%, transparent 50%, rgba(30, 50, 90, 0.10) 100%)',
    luzAmbiente: {
      esquerdaCor: '175, 196, 255', // #AFC4FF
      direitaCor: '159, 223, 255', // #9FDFFF
      direitaOpacidadeBase: 0.45,
      esquerdaOpacidadeBase: 0.4,
    },
    gridPerspectiva: {
      ativo: true,
      horizontePct: 55,
      corRgb: '37, 99, 235', // #2563EB
      opacidadeMenor: 0.22,
      opacidadeMaior: 0.34,
      celulaPx: 56,
      derivaPxPorSegundo: 1.5,
    },
    brilhoSemantico: {
      opacidade: 0.35,
      transicaoFrames: 12,
      cores: {
        erro: '#EF4444',
        controle: '#2563EB',
        atencao: '#F59E0B',
      },
    },
    sombraContato: {
      cor: 'rgba(15, 23, 42, 0.34)',
      blurPx: 16,
      dropShadowPng: 'drop-shadow(0 14px 22px rgba(15, 23, 42, 0.28))',
    },
    tipografia: {
      textoPrincipalCor: '#0F172A',
      textoPrincipalGradiente: 'linear-gradient(180deg, #0F172A 0%, #1E293B 100%)',
      textoContornoCor: 'transparent',
      textoStrokePx: 0,
      textoSombra3D: '0 4px 12px rgba(15, 23, 42, 0.14)',
      subtituloCor: '#0F172A',
      subtituloGradiente: 'linear-gradient(180deg, #0F172A 0%, #334155 100%)',
    },
    placaVidro: {
      ativa: false,
      fundo: 'transparent',
      borda: 'transparent',
      sombra: 'none',
      blurPx: 0,
      larguraPct: 0.8,
    },
    pilulaRotulo: {
      cheiaFundo: '#2563EB',
      cheiaBorda: '#93C5FD',
      cheiaTexto: '#FFFFFF',
      rasaFundo: '#EF4444',
      rasaBorda: '#FCA5A5',
      rasaTexto: '#FFFFFF',
      sombra: '0 10px 24px rgba(15, 23, 42, 0.28)',
    },
    miraOlho: {
      anelExterno: 'rgba(37, 99, 235, 0.34)',
      ticks: 'rgba(15, 23, 42, 0.38)',
      anelInterno: 'rgba(239, 68, 68, 0.45)',
      miraNormal: '#2563EB',
      miraAlerta: '#EF4444',
    },
    flashClaro: true,
  },
};
