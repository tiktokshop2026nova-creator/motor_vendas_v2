import type {PalcoTema} from '../tokens/palcoTema';

/**
 * Tokens oficiais de palco para o ChassiRaioX (chassi-v1.0).
 * Separa os 3 palcos travados:
 * - `gancho_escuro`: gancho escuro / quente de abertura (frames 0..72)
 * - `palco_claro`: palco principal das cenas (frames 72..345)
 * - `cta_escuro`: azul-grafite profundo (#0A0F1A) reservado para fechamento com botão laranja #FF6A00
 *
 * Suporta 3 temas por token (`PalcoTema`):
 * - `claro`: Palco Claro Vivo original da v6
 * - `escuro`: Palco Escuro original da v5
 * - `claroColorido`: Tema oficial final (Gancho Quente + Palco Claro Colorido + Pedestal nas Colheres)
 */

export type NomePalco = 'gancho_escuro' | 'palco_claro' | 'cta_escuro';

export type ValenciaSemantica = 'erro' | 'controle' | 'atencao';

export interface PalcoGanchoEscuroTokens {
  readonly nome: 'gancho_escuro';
  readonly fundoBase: string;
  readonly gradienteBase?: string;
  readonly holofoteCentro: string;
  readonly holofoteRgb: string;
  readonly brilhoBase?: {
    readonly ativo: boolean;
    readonly corRgb: string;
    readonly nevoaSecundariaRgb?: string;
    readonly opacidade: number;
    readonly nevoaEsquerdaRgb?: string;
    readonly nevoaEsquerdaSecundariaRgb?: string;
    readonly opacidadeEsquerda?: number;
    readonly nevoaDireitaRgb?: string;
    readonly nevoaDireitaSecundariaRgb?: string;
    readonly opacidadeDireita?: number;
  };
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
  readonly display?: {
    readonly chassiGradiente: string;
    readonly bordaNormal: string;
    readonly bordaTravado: string;
    readonly sombraNormal: string;
    readonly sombraTravado: string;
    readonly telaNormal: string;
    readonly telaTravado: string;
    readonly labelCorNormal: string;
    readonly labelCorTravado: string;
    readonly numeroCorNormal: string;
    readonly numeroCorTravado: string;
    readonly numeroSombraNormal: string;
    readonly numeroSombraTravado: string;
    readonly fontWeight: number;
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
  readonly vinhetaBorda?: string;
  readonly luzAmbiente: {
    readonly ativo?: boolean;
    readonly esquerdaCor: string;
    readonly direitaCor: string;
    readonly direitaOpacidadeBase: number;
    readonly esquerdaOpacidadeBase: number;
  };
  readonly feixesDiagonais?: {
    readonly ativo: boolean;
    readonly opacidade: number;
    readonly corRgb: string;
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
    readonly corPorCena?: Record<string, string>;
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
  readonly pedestal?: {
    readonly ativo: boolean;
    readonly largura: number;
    readonly altura: number;
    readonly top: number;
    readonly gradiente: string;
    readonly bordaSuperior: string;
    readonly bordaLateral: string;
    readonly bordaInferior: string;
    readonly sombra: string;
    readonly reflexoGradiente: string;
    readonly sombraContatoColher: string;
    readonly sombraContatoBlurPx: number;
    readonly haloCheiaCorRgb: string;
    readonly haloRasaCorRgb: string;
    readonly haloOpacidade: number;
  };
  readonly pilulaRotulo: {
    readonly cheiaFundo: string;
    readonly cheiaBorda: string;
    readonly cheiaTexto: string;
    readonly cheiaSombra?: string;
    readonly rasaFundo: string;
    readonly rasaBorda: string;
    readonly rasaTexto: string;
    readonly rasaSombra?: string;
    readonly sombra: string;
    readonly largura?: number;
    readonly altura?: number;
    readonly fontFamily?: 'anton' | 'inter';
    readonly fontWeight?: number;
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
  readonly tema: PalcoTema;
  readonly gancho_escuro: PalcoGanchoEscuroTokens;
  readonly palco_claro: PalcoClaroTokens;
  readonly cta_escuro: PalcoCtaEscuroTokens;
  readonly barraRaioX: {
    readonly fundo: string;
    readonly borda: string;
    readonly sombra: string;
    readonly preenchimentoGradiente: string;
    readonly destaqueGradiente?: string;
    readonly fileteCor: string;
    readonly fileteGlow: string;
    readonly capsulaFundo: string;
    readonly capsulaBorda: string;
    readonly capsulaTexto: string;
    readonly pontoCor: string;
    readonly fontSizeMinPx: number;
  };
}

const GANCHO_ESCURO_BASE: PalcoGanchoEscuroTokens = {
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
};

const CTA_ESCURO_BASE: PalcoCtaEscuroTokens = {
  nome: 'cta_escuro',
  fundoBase: '#121A24',
  gradienteBase:
    'radial-gradient(ellipse 80% 70% at 50% 45%, #1A2533 0%, #121A24 76%)',
  vinhetaBorda:
    'radial-gradient(ellipse 86% 78% at 50% 52%, transparent 52%, rgba(6, 10, 16, 0.58) 100%)',
  textoPrincipalCor: '#FFFFFF',
  subtituloCor: '#CBD5E1',
  botaoLaranja: {
    corSolida: '#FF6A00',
    gradiente: 'linear-gradient(180deg, #FF7A1A 0%, #FF6A00 58%, #E65C00 100%)',
    borda: '2px solid rgba(255, 237, 213, 0.68)',
    corTexto: '#FFFFFF',
    sombraGlow:
      '0 12px 28px rgba(0, 0, 0, 0.48), 0 0 28px rgba(255, 106, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.35)',
  },
};

const BARRA_RAIO_X_BASE = {
  fundo: '#070D1F',
  borda: '2px solid rgba(6, 182, 212, 0.46)',
  sombra: '0 10px 28px rgba(4, 7, 16, 0.65), 0 0 24px rgba(6, 182, 212, 0.28)',
  preenchimentoGradiente:
    'linear-gradient(90deg, #06B6D4 0%, #1D4ED8 100%)',
  destaqueGradiente:
    'linear-gradient(90deg, #06B6D4 0%, #1D4ED8 100%)',
  fileteCor: '#A5F3FC',
  fileteGlow: '0 0 12px #06B6D4',
  capsulaFundo: 'rgba(7, 13, 31, 0.94)',
  capsulaBorda: '1.5px solid rgba(6, 182, 212, 0.46)',
  capsulaTexto: '#F8FAFC',
  pontoCor: '#06B6D4',
  fontSizeMinPx: 30,
} as const;

export const PALCOS_POR_TEMA: Record<PalcoTema, PalcosConfig> = {
  claro: {
    tema: 'claro',
    gancho_escuro: GANCHO_ESCURO_BASE,
    palco_claro: {
      nome: 'palco_claro',
      fundoBase: '#E6EDF7',
      gradienteBase:
        'radial-gradient(ellipse 84% 76% at 50% 48%, #FFFFFF 0%, #F4F7FC 52%, #E6EDF7 100%)',
      luzAmbiente: {
        ativo: true,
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
      ...CTA_ESCURO_BASE,
      fundoBase: '#121417',
      gradienteBase: 'linear-gradient(180deg, #121417 0%, #0C1018 100%)',
      vinhetaBorda:
        'radial-gradient(ellipse 84% 78% at 50% 50%, transparent 40%, rgba(6, 10, 18, 0.68) 100%)',
      subtituloCor: '#E7E5E4',
    },
    barraRaioX: BARRA_RAIO_X_BASE,
  },

  escuro: {
    tema: 'escuro',
    gancho_escuro: GANCHO_ESCURO_BASE,
    palco_claro: {
      nome: 'palco_claro',
      fundoBase: '#0A0F1A',
      gradienteBase: '#0A0F1A',
      vinhetaBorda:
        'radial-gradient(ellipse 86% 78% at 50% 52%, transparent 52%, rgba(4, 7, 14, 0.62) 100%)',
      luzAmbiente: {
        ativo: false,
        esquerdaCor: '37, 99, 235',
        direitaCor: '56, 189, 248',
        direitaOpacidadeBase: 0.14,
        esquerdaOpacidadeBase: 0.14,
      },
      gridPerspectiva: {
        ativo: false,
        horizontePct: 55,
        corRgb: '37, 99, 235',
        opacidadeMenor: 0.06,
        opacidadeMaior: 0.1,
        celulaPx: 56,
        derivaPxPorSegundo: 1.5,
      },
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
        dropShadowColher: 'drop-shadow(0 18px 26px rgba(0, 0, 0, 0.65))',
      },
      tipografia: {
        textoPrincipalCor: '#FFFFFF',
        subtituloCor: '#F8FAFC',
        textoSombra:
          '0 6px 0 #03060E, 0 11px 0 #02040A, 0 20px 30px rgba(0, 0, 0, 0.78)',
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
    },
    cta_escuro: {
      ...CTA_ESCURO_BASE,
      fundoBase: '#121417',
      gradienteBase: 'linear-gradient(180deg, #121417 0%, #0C1018 100%)',
      vinhetaBorda:
        'radial-gradient(ellipse 84% 78% at 50% 50%, transparent 40%, rgba(6, 10, 18, 0.68) 100%)',
      subtituloCor: '#E7E5E4',
    },
    barraRaioX: BARRA_RAIO_X_BASE,
  },

  claroColorido: {
    tema: 'claroColorido',
    gancho_escuro: {
      ...GANCHO_ESCURO_BASE,
      fundoBase: '#121417',
      gradienteBase: 'linear-gradient(180deg, #121417 0%, #0C1018 100%)',
      holofoteCentro: '#0891B2',
      holofoteRgb: '8, 145, 178',
      brilhoBase: {
        ativo: true,
        corRgb: '29, 78, 216',
        nevoaSecundariaRgb: '10, 54, 157',
        opacidade: 0.54,
        nevoaEsquerdaRgb: '6, 182, 212',
        nevoaEsquerdaSecundariaRgb: '8, 145, 178',
        opacidadeEsquerda: 0.34,
        nevoaDireitaRgb: '29, 78, 216',
        nevoaDireitaSecundariaRgb: '10, 54, 157',
        opacidadeDireita: 0.48,
      },
      vinhetaBorda:
        'radial-gradient(ellipse 84% 78% at 50% 50%, transparent 40%, rgba(6, 10, 18, 0.68) 100%)',
      gradePerspectiva: {
        ...GANCHO_ESCURO_BASE.gradePerspectiva,
        ativo: true,
        corRgb: '148, 183, 255',
        opacidadeMenor: 0.06,
        opacidadeMaior: 0.12,
      },
      display: {
        chassiGradiente:
          'linear-gradient(180deg, #2B1710 0%, #160A08 52%, #0A0405 100%)',
        bordaNormal: '2.5px solid #F59E0B',
        bordaTravado: '2.5px solid rgba(239, 68, 68, 0.94)',
        sombraNormal:
          '0 22px 46px rgba(0, 0, 0, 0.72), 0 0 44px rgba(245, 158, 11, 0.55), inset 0 0 20px rgba(245, 158, 11, 0.22)',
        sombraTravado:
          '0 22px 46px rgba(0, 0, 0, 0.76), 0 0 54px rgba(239, 68, 68, 0.68), inset 0 0 22px rgba(239, 68, 68, 0.24)',
        telaNormal:
          'radial-gradient(ellipse 78% 72% at 50% 50%, #241307 0%, #0C0604 100%)',
        telaTravado:
          'radial-gradient(ellipse 78% 72% at 50% 50%, #240A0E 0%, #100507 100%)',
        labelCorNormal: '#FCD34D',
        labelCorTravado: '#FCA5A5',
        numeroCorNormal: '#FFE7B0',
        numeroCorTravado: '#EF4444',
        numeroSombraNormal:
          '0 0 28px rgba(245, 158, 11, 0.85), 0 0 56px rgba(245, 158, 11, 0.50), 0 4px 12px rgba(0, 0, 0, 0.80)',
        numeroSombraTravado:
          '0 0 38px rgba(239, 68, 68, 0.98), 0 0 74px rgba(220, 38, 38, 0.76), 0 4px 12px rgba(0, 0, 0, 0.82)',
        fontWeight: 900,
      },
      brasas: {
        total: 24,
        cores: ['#F59E0B', '#FFB020'],
      },
    },
    palco_claro: {
      nome: 'palco_claro',
      fundoBase: '#F5F4F0',
      gradienteBase:
        'radial-gradient(ellipse 88% 80% at 50% 50%, #FAF9F6 0%, #F5F4F0 64%, #ECEAE4 100%)',
      vinhetaBorda:
        'radial-gradient(ellipse 86% 80% at 50% 50%, transparent 58%, rgba(15, 23, 42, 0.05) 100%)',
      luzAmbiente: {
        ativo: false,
        esquerdaCor: '245, 244, 240',
        direitaCor: '245, 244, 240',
        direitaOpacidadeBase: 0,
        esquerdaOpacidadeBase: 0,
      },
      feixesDiagonais: {
        ativo: true,
        opacidade: 0.22,
        corRgb: '255, 255, 255',
      },
      gridPerspectiva: {
        ativo: true,
        horizontePct: 55,
        corRgb: '71, 85, 105',
        opacidadeMenor: 0.09,
        opacidadeMaior: 0.16,
        celulaPx: 56,
        derivaPxPorSegundo: 1.5,
      },
      brilhoSemantico: {
        opacidade: 0.22,
        transicaoFrames: 12,
        cores: {
          erro: '#EF4444',
          controle: '#10B981',
          atencao: '#F59E0B',
        },
        corPorCena: {
          objeto_mira: '#EF4444',
          medidor_progresso: '#F59E0B',
          confronto_duplo: '#94A3B8',
          semana_acumulo: '#EF4444',
          dois_tempos_foco: '#10B981',
        },
      },
      sombraContato: {
        cor: 'rgba(15, 23, 42, 0.26)',
        blurPx: 16,
        dropShadowPng: 'drop-shadow(0 14px 20px rgba(15, 23, 42, 0.22))',
        dropShadowColher:
          'contrast(1.06) drop-shadow(0 12px 16px rgba(15, 23, 42, 0.22))',
      },
      tipografia: {
        textoPrincipalCor: '#0F172A',
        subtituloCor: '#1E293B',
        textoSombra: '0 4px 12px rgba(15, 23, 42, 0.12)',
      },
      placaVidro: {
        ativa: false,
        fundo: 'transparent',
        borda: 'transparent',
        sombra: 'none',
        blurPx: 0,
        larguraPct: 0.8,
      },
      pedestal: {
        ativo: false,
        largura: 860,
        altura: 300,
        top: 522,
        gradiente: 'none',
        bordaSuperior: 'none',
        bordaLateral: 'none',
        bordaInferior: 'none',
        sombra: 'none',
        reflexoGradiente: 'none',
        sombraContatoColher: 'rgba(15, 23, 42, 0.24)',
        sombraContatoBlurPx: 14,
        haloCheiaCorRgb: '15, 23, 42',
        haloRasaCorRgb: '239, 68, 68',
        haloOpacidade: 0,
      },
      pilulaRotulo: {
        cheiaFundo: '#FFFFFF',
        cheiaBorda: '#2563EB',
        cheiaTexto: '#0F172A',
        cheiaSombra: '0 6px 16px rgba(15, 23, 42, 0.09)',
        rasaFundo: '#FFFFFF',
        rasaBorda: '#EF4444',
        rasaTexto: '#B91C1C',
        rasaSombra: '0 6px 16px rgba(15, 23, 42, 0.09)',
        sombra: '0 6px 16px rgba(15, 23, 42, 0.09)',
        largura: 176,
        altura: 58,
        fontFamily: 'anton',
        fontWeight: 400,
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
      ...CTA_ESCURO_BASE,
      fundoBase: '#121417',
      gradienteBase: 'linear-gradient(180deg, #121417 0%, #0C1018 100%)',
      vinhetaBorda:
        'radial-gradient(ellipse 84% 78% at 50% 50%, transparent 40%, rgba(6, 10, 18, 0.68) 100%)',
      subtituloCor: '#E7E5E4',
    },
    barraRaioX: BARRA_RAIO_X_BASE,
  },
};

export const obterPalcosTema = (palcoTema: PalcoTema = 'claroColorido'): PalcosConfig =>
  PALCOS_POR_TEMA[palcoTema] ?? PALCOS_POR_TEMA.claroColorido;

export const PALCOS: PalcosConfig = PALCOS_POR_TEMA.claroColorido;
