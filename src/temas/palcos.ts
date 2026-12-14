/**
 * Tokens oficiais de palco para o ChassiRaioX (chassi-v1.0).
 * Separa os 3 palcos travados:
 * - `gancho_escuro`: grafite-fosco profundo (#12151B) + holofote radial (#242933) + grade em perspectiva
 * - `palco_claro`: Palco Claro Vivo aprovado na v6 (#FFFFFF -> #E6EDF7)
 * - `cta_escuro`: azul-grafite profundo (#0A0F1A) reservado para fechamento com botão laranja #FF6A00
 */

export type NomePalco = 'gancho_escuro' | 'palco_claro' | 'cta_escuro';

export type ValenciaSemantica = 'erro' | 'controle' | 'atencao';

export interface PalcoGanchoEscuroTokens {
  readonly nome: 'gancho_escuro';
  readonly fundoBase: string;
  readonly holofoteCentro: string;
  readonly holofoteRgb: string;
  readonly vinhetaBorda: string;
  readonly gradePerspectiva: {
    readonly ativo: boolean;
    readonly horizontePct: number;
    readonly corRgb: string;
    readonly opacidadeMenor: number;
    readonly opacidadeMaior: number;
    readonly celulaPx: number;
    readonly perspectivePx: number;
    readonly rotateXDeg: number;
    readonly derivaPxPorSegundo: number;
  };
  readonly caixaVermelha: {
    readonly gradiente: string;
    readonly corSolida: string;
    readonly chanfroSuperior: string;
    readonly contornoTexto: string;
    readonly gradienteTexto: string;
    readonly sombraTexto: string;
    readonly sombraCaixa: string;
  };
  readonly pilula: {
    readonly gradiente: string;
    readonly borda: string;
    readonly corTexto: string;
    readonly sombraGlow: string;
  };
  readonly brasas: {
    readonly total: number;
    readonly cores: readonly string[];
  };
  readonly tipografia: {
    readonly contornoCor: string;
    readonly gradiente: string;
    readonly sombra3D: string;
  };
}

export interface PalcoClaroTokens {
  readonly nome: 'palco_claro';
  readonly fundoBase: string;
  readonly gradienteBase: string;
  readonly luzAmbiente: {
    readonly esquerdaCor: string;
    readonly direitaCor: string;
    readonly direitaOpacidadeBase: number;
    readonly esquerdaOpacidadeBase: number;
  };
  readonly gridPerspectiva: {
    readonly ativo: boolean;
    readonly horizontePct: number;
    readonly corRgb: string;
    readonly opacidadeMenor: number;
    readonly opacidadeMaior: number;
    readonly celulaPx: number;
    readonly derivaPxPorSegundo: number;
  };
  readonly brilhoSemantico: {
    readonly opacidade: number;
    readonly transicaoFrames: number;
    readonly cores: Record<ValenciaSemantica, string>;
  };
  readonly sombraContato: {
    readonly cor: string;
    readonly blurPx: number;
    readonly dropShadowPng: string;
    readonly dropShadowColher: string;
  };
  readonly tipografia: {
    readonly textoPrincipalCor: string;
    readonly subtituloCor: string;
    readonly textoSombra: string;
  };
  readonly placaVidro: {
    readonly ativa: boolean;
    readonly fundo: string;
    readonly borda: string;
    readonly sombra: string;
    readonly blurPx: number;
    readonly larguraPct: number;
  };
  readonly pilulaRotulo: {
    readonly cheiaFundo: string;
    readonly cheiaBorda: string;
    readonly cheiaTexto: string;
    readonly rasaFundo: string;
    readonly rasaBorda: string;
    readonly rasaTexto: string;
    readonly sombra: string;
  };
  readonly miraOlho: {
    readonly anelExterno: string;
    readonly ticks: string;
    readonly anelInterno: string;
    readonly miraNormal: string;
    readonly miraAlerta: string;
  };
}

export interface PalcoCtaEscuroTokens {
  readonly nome: 'cta_escuro';
  readonly fundoBase: string;
  readonly gradienteBase: string;
  readonly vinhetaBorda: string;
  readonly textoPrincipalCor: string;
  readonly subtituloCor: string;
  readonly botaoLaranja: {
    readonly corSolida: string;
    readonly gradiente: string;
    readonly borda: string;
    readonly corTexto: string;
    readonly sombraGlow: string;
  };
}

export interface PalcosConfig {
  readonly gancho_escuro: PalcoGanchoEscuroTokens;
  readonly palco_claro: PalcoClaroTokens;
  readonly cta_escuro: PalcoCtaEscuroTokens;
  readonly barraRaioX: {
    readonly fundo: string;
    readonly borda: string;
    readonly sombra: string;
    readonly preenchimentoGradiente: string;
    readonly fileteCor: string;
    readonly fileteGlow: string;
    readonly capsulaFundo: string;
    readonly capsulaBorda: string;
    readonly capsulaTexto: string;
    readonly pontoCor: string;
    readonly fontSizeMinPx: number;
  };
}

export const PALCOS: PalcosConfig = {
  gancho_escuro: {
    nome: 'gancho_escuro',
    fundoBase: '#12151B',
    holofoteCentro: '#242933',
    holofoteRgb: '36, 41, 51',
    vinhetaBorda:
      'radial-gradient(ellipse 80% 74% at 50% 50%, transparent 38%, rgba(8, 10, 14, 0.72) 100%)',
    gradePerspectiva: {
      ativo: true,
      horizontePct: 54,
      corRgb: '148, 163, 184',
      opacidadeMenor: 0.055,
      opacidadeMaior: 0.11,
      celulaPx: 56,
      perspectivePx: 860,
      rotateXDeg: 64,
      derivaPxPorSegundo: 1.2,
    },
    caixaVermelha: {
      corSolida: '#EF4444',
      gradiente: 'linear-gradient(180deg, #FF5252 0%, #EF4444 50%, #DC2626 100%)',
      chanfroSuperior: '1.5px solid rgba(255, 255, 255, 0.62)',
      contornoTexto: '#450A0A',
      gradienteTexto: 'linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%)',
      sombraTexto: '0 5px 0 #450A0A, 0 10px 18px rgba(0, 0, 0, 0.50)',
      sombraCaixa:
        '0 8px 0 #7F1D1D, 0 20px 38px rgba(0, 0, 0, 0.44), 0 0 34px rgba(239, 68, 68, 0.44), inset 0 1px 0 rgba(255, 255, 255, 0.44)',
    },
    pilula: {
      gradiente: 'linear-gradient(180deg, #FBBF24 0%, #F59E0B 56%, #D97706 100%)',
      borda: '2.5px solid #FDE68A',
      corTexto: '#0F172A',
      sombraGlow:
        '0 0 34px rgba(245, 158, 11, 0.52), 0 14px 28px rgba(0, 0, 0, 0.55)',
    },
    brasas: {
      total: 26,
      cores: ['#FDE68A', '#FDBA74', '#FB923C', '#EF4444'],
    },
    tipografia: {
      contornoCor: '#050811',
      gradiente: 'linear-gradient(180deg, #FFFFFF 0%, #E2E8F0 100%)',
      sombra3D:
        '0 6px 0 #03060E, 0 11px 0 #02040A, 0 20px 30px rgba(0, 0, 0, 0.78)',
    },
  },

  palco_claro: {
    nome: 'palco_claro',
    fundoBase: '#E6EDF7',
    gradienteBase:
      'radial-gradient(ellipse 84% 76% at 50% 48%, #FFFFFF 0%, #F4F7FC 52%, #E6EDF7 100%)',
    luzAmbiente: {
      esquerdaCor: '201, 216, 255',
      direitaCor: '191, 233, 255',
      direitaOpacidadeBase: 0.4,
      esquerdaOpacidadeBase: 0.42,
    },
    gridPerspectiva: {
      ativo: true,
      horizontePct: 55,
      corRgb: '37, 99, 235',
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
      dropShadowColher:
        'contrast(1.12) brightness(0.92) drop-shadow(0 14px 20px rgba(15, 23, 42, 0.34))',
    },
    tipografia: {
      textoPrincipalCor: '#0F172A',
      subtituloCor: '#1E293B',
      textoSombra: '0 4px 12px rgba(15, 23, 42, 0.14)',
    },
    placaVidro: {
      ativa: true,
      fundo: 'rgba(203, 213, 225, 0.55)',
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
  },

  cta_escuro: {
    nome: 'cta_escuro',
    fundoBase: '#0A0F1A',
    gradienteBase:
      'radial-gradient(ellipse 80% 70% at 50% 45%, #131C2E 0%, #0A0F1A 74%)',
    vinhetaBorda:
      'radial-gradient(ellipse 86% 78% at 50% 52%, transparent 52%, rgba(4, 7, 14, 0.62) 100%)',
    textoPrincipalCor: '#FFFFFF',
    subtituloCor: '#CBD5E1',
    botaoLaranja: {
      corSolida: '#FF6A00',
      gradiente: 'linear-gradient(180deg, #FF8533 0%, #FF6A00 54%, #D95400 100%)',
      borda: '2px solid rgba(255, 237, 213, 0.75)',
      corTexto: '#FFFFFF',
      sombraGlow:
        '0 8px 0 #9A3412, 0 18px 36px rgba(0, 0, 0, 0.62), 0 0 38px rgba(255, 106, 0, 0.56), inset 0 1px 0 rgba(255, 255, 255, 0.45)',
    },
  },

  barraRaioX: {
    fundo: '#070D1F',
    borda: '2px solid rgba(56, 189, 248, 0.42)',
    sombra: '0 10px 28px rgba(4, 7, 16, 0.65), 0 0 22px rgba(37, 99, 235, 0.26)',
    preenchimentoGradiente:
      'linear-gradient(90deg, rgba(37, 99, 235, 0.58) 0%, rgba(37, 99, 235, 0.84) 60%, rgba(56, 189, 248, 0.94) 100%)',
    fileteCor: '#BAE6FD',
    fileteGlow: '0 0 12px #38BDF8',
    capsulaFundo: 'rgba(7, 13, 31, 0.94)',
    capsulaBorda: '1.5px solid rgba(56, 189, 248, 0.42)',
    capsulaTexto: '#F8FAFC',
    pontoCor: '#38BDF8',
    fontSizeMinPx: 30,
  },
};
