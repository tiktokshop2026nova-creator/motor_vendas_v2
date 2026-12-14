import React from 'react';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Loop,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {
  MOVIMENTOS_V6_PRESETS,
  calcularChegadaEscala,
  calcularChegadaLateral,
  calcularChegadaVertical,
  calcularCortinaRaioX,
  calcularCortinaTransicao,
  calcularEstadoOlho,
  calcularFlutuacao,
  calcularPulsoSuave,
  calcularRevelacaoClipPath,
  calcularTremorPico,
  calcularVarreduraBrilho,
  interpolarCorSemantica,
  progressoComOvershoot,
  seededUnit,
} from '../presets/movimentos';
import {
  PALCOS,
  obterPalcosTema,
  type NomePalco,
  type PalcosConfig,
  type ValenciaSemantica,
} from '../temas/palcos';
import type {PalcoTema} from '../tokens/palcoTema';

const {fontFamily: CHASSI_FONT_ANTON} = loadAnton('normal', {
  weights: ['400'],
  subsets: ['latin'],
});

const CHASSI_FONT_INTER = "'Inter', 'Segoe UI', Arial, sans-serif";
const CHASSI_CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const CHASSI_DIMENSOES = {
  largura: 1080,
  altura: 1920,
  splitY: 960,
  fpsPadrao: 30,
  safeZoneTopo: {
    yMin: 270,
    yMax: 900,
    xMin: 48,
    xMax: 920,
  },
} as const;

// ============================================================================
// CONTRATO TIPADO DE CENAS E PRODUTO (CONSUMIDO POR ChassiRaioX)
// ============================================================================

export interface TakeInferiorSegmento {
  readonly inicio: number;
  readonly fim: number;
  readonly tipo: 'imagem' | 'video';
  readonly src: string;
  readonly objectPosition: string;
  readonly loopFrames?: number;
  readonly pushInMax?: number;
}

export interface FlashEvento {
  readonly inicio: number;
  readonly fim: number;
  readonly pico: number;
  readonly cor: 'branco' | 'vermelho';
  readonly apenasPalcoEscuro?: boolean;
}

export interface SfxEvento {
  readonly frame: number;
  readonly duracao: number;
  readonly arquivo: string;
  readonly volume: number;
}

export interface SemanticaFrame {
  readonly frame: number;
  readonly valencia: ValenciaSemantica;
}

export interface CenaGanchoDisplayConfig {
  readonly id: string;
  readonly tipo: 'gancho_display';
  readonly inicio: number;
  readonly fim: number;
  readonly palco: NomePalco;
  readonly titulo: {
    readonly linha1: string;
    readonly linha1Frame: number;
    readonly linha2: string;
    readonly linha2Frame: number;
    readonly linha2EmCaixaVermelha?: boolean;
    readonly fontSize?: number;
    readonly top?: number;
  };
  readonly display: {
    readonly frameEntrada: number;
    readonly frameTrava: number;
    readonly largura?: number;
    readonly altura?: number;
    readonly top?: number;
    readonly labelNormal: string;
    readonly labelTravado: string;
    readonly valorTravado: string;
    readonly marcosContagem: readonly number[];
    readonly valorMin?: number;
    readonly valorSpan?: number;
    readonly sufixo?: string;
    readonly seed?: number;
  };
  readonly pilula: {
    readonly texto: string;
    readonly frameEntrada: number;
    readonly framePulsoInicio: number;
    readonly largura?: number;
    readonly altura?: number;
    readonly top?: number;
    readonly fontSize?: number;
  };
}

export interface CenaObjetoMiraConfig {
  readonly id: string;
  readonly tipo: 'objeto_mira';
  readonly inicio: number;
  readonly fim: number;
  readonly palco: NomePalco;
  readonly titulo: {
    readonly linha1: string;
    readonly linha1Frame: number;
    readonly linha2Prefixo: string;
    readonly linha2PrefixoFrame: number;
    readonly linha2Destaque: string;
    readonly linha2DestaqueFrame: number;
    readonly fontSize?: number;
    readonly top?: number;
  };
  readonly objeto: {
    readonly src: string;
    readonly tamanho?: number;
    readonly tamanhoAnel?: number;
    readonly centroX?: number;
    readonly centroY?: number;
    readonly frameAbertura: number;
    readonly framePiscada?: number;
  };
  readonly mira: {
    readonly frameEntrada: number;
    readonly frameHesitacao: number;
    readonly frameAlerta: number;
  };
}

export interface MarcadorMedidorConfig {
  readonly rotulo: string;
  readonly frameInicio: number;
  readonly degInicial: number;
  readonly degAlvo: number;
  readonly degDuracao: number;
  readonly x: number;
  readonly y: number;
  readonly cor: string;
  readonly corFundo: string;
  readonly corBorda: string;
  readonly corTexto: string;
  readonly alerta?: boolean;
  readonly frameTremorApos?: number;
}

export interface CenaMedidorProgressoConfig {
  readonly id: string;
  readonly tipo: 'medidor_progresso';
  readonly inicio: number;
  readonly fim: number;
  readonly palco: NomePalco;
  readonly titulo: {
    readonly prefixo: string;
    readonly framePrefixo: number;
    readonly destaque: string;
    readonly frameDestaque: number;
    readonly subtitulo: string;
    readonly frameSubtitulo: number;
    readonly fontSize?: number;
    readonly subtituloFontSize?: number;
    readonly top?: number;
  };
  readonly medidor: {
    readonly src: string;
    readonly largura: number;
    readonly refLargura: number;
    readonly refAltura: number;
    readonly top: number;
    readonly cyOffset: number;
    readonly rInner: number;
    readonly rMid: number;
    readonly rOuter: number;
    readonly frameReveal: number;
    readonly duracaoReveal: number;
    readonly frameBrilho: number;
    readonly duracaoBrilho: number;
  };
  readonly marcadores: readonly MarcadorMedidorConfig[];
}

export interface ObjetoConfrontoConfig {
  readonly src: string;
  readonly largura: number;
  readonly origLargura: number;
  readonly origAltura: number;
  readonly left: number;
  readonly top: number;
  readonly espelhar?: boolean;
  readonly frameEntrada: number;
  readonly frameRastroFim: number;
  readonly frameRastroFadeInicio: number;
  readonly direcao: 'esquerda' | 'direita';
  readonly frameAssentamento?: number;
  readonly rotulo: string;
  readonly rotuloX: number;
  readonly rotuloY: number;
  readonly rotuloFrame: number;
  readonly estiloRotulo: 'cheia' | 'rasa';
}

export interface CenaConfrontoDuploConfig {
  readonly id: string;
  readonly tipo: 'confronto_duplo';
  readonly inicio: number;
  readonly fim: number;
  readonly palco: NomePalco;
  readonly titulo: {
    readonly linha1: string;
    readonly frameLinha1: number;
    readonly linha2Prefixo: string;
    readonly linha2Destaque: string;
    readonly frameLinha2: number;
    readonly fontSize?: number;
    readonly top?: number;
  };
  readonly placaVidro?: {
    readonly frameEntrada: number;
    readonly top: number;
    readonly altura: number;
  };
  readonly esquerda: ObjetoConfrontoConfig;
  readonly direita: ObjetoConfrontoConfig;
  readonly simboloImpacto: {
    readonly simbolo: string;
    readonly frameInicio: number;
    readonly framePulsoInicio: number;
    readonly x: number;
    readonly y: number;
    readonly tamanho?: number;
  };
}

export interface CenaCtaFechamentoConfig {
  readonly id: string;
  readonly tipo: 'cta_fechamento';
  readonly inicio: number;
  readonly fim: number;
  readonly palco: 'cta_escuro';
  readonly titulo: string;
  readonly subtitulo?: string;
  readonly objetoSrc?: string;
  readonly textoBotao: string;
  readonly seta?: string;
}

export type CenaConfig =
  | CenaGanchoDisplayConfig
  | CenaObjetoMiraConfig
  | CenaMedidorProgressoConfig
  | CenaConfrontoDuploConfig
  | CenaCtaFechamentoConfig;

export interface CortinaRaioXEtiqueta {
  readonly texto: string;
  readonly subtexto?: string;
  readonly x: number;
  readonly y: number;
  readonly corDestaque?: string;
  readonly delayFrames?: number;
}

export interface CortinaRaioXConfig {
  readonly inicio: number;
  readonly fim: number;
  readonly duracaoSubida?: number;
  readonly duracaoDescida?: number;
  readonly videoSrc: string;
  readonly videoLoopFrames?: number;
  readonly videoObjectPosition?: string;
  readonly etiquetas: readonly CortinaRaioXEtiqueta[];
  readonly seloSuperior?: string;
}

export interface ProdutoVideoConfig {
  readonly id: string;
  readonly nomeProduto: string;
  readonly palcoTema?: PalcoTema;
  readonly duracaoTotalFrames: number;
  readonly fps?: number;
  readonly picosTremor: readonly number[];
  readonly cortinaTransicao?: {
    readonly inicio: number;
    readonly duracao: number;
  };
  readonly cortinaRaioX?: CortinaRaioXConfig;
  readonly semanticaTimeline: readonly SemanticaFrame[];
  readonly glowYKeyframes: {
    readonly frames: readonly number[];
    readonly valores: readonly number[];
  };
  readonly cenas: readonly CenaConfig[];
  readonly takesInferiores: readonly TakeInferiorSegmento[];
  readonly flashes: readonly FlashEvento[];
  readonly ticksDisplay?: {
    readonly frames: readonly number[];
    readonly arquivo: string;
    readonly duracao: number;
    readonly volume: number;
  };
  readonly sfx: readonly SfxEvento[];
}

// ============================================================================
// COMPONENTES TIPOGRÁFICOS COMPARTILHADOS DO CHASSI
// ============================================================================

const TextoContornado: React.FC<{
  texto: string;
  fontSize: number;
  corContorno?: string;
  gradiente?: string;
  sombra3D?: string;
}> = ({
  texto,
  fontSize,
  corContorno = PALCOS.gancho_escuro.tipografia.contornoCor,
  gradiente = PALCOS.gancho_escuro.tipografia.gradiente,
  sombra3D = PALCOS.gancho_escuro.tipografia.sombra3D,
}) => {
  const strokePx = Math.max(7, Math.round(fontSize * 0.095));
  return (
    <span style={{position: 'relative', display: 'inline-block', whiteSpace: 'nowrap'}}>
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          WebkitTextStroke: `${strokePx}px ${corContorno}`,
          color: corContorno,
          textShadow: sombra3D,
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        {texto}
      </span>
      <span
        style={{
          position: 'relative',
          backgroundImage: gradiente,
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}
      >
        {texto}
      </span>
    </span>
  );
};

const TextoPalco: React.FC<{
  texto: string;
  fontSize: number;
  palco: NomePalco;
  palcos: PalcosConfig;
  subtitulo?: boolean;
}> = ({texto, fontSize, palco, palcos, subtitulo = false}) => {
  if (palco === 'palco_claro' && palcos.tema !== 'escuro') {
    const tokens = palcos.palco_claro.tipografia;
    return (
      <span
        style={{
          position: 'relative',
          display: 'inline-block',
          whiteSpace: 'nowrap',
          lineHeight: 1.14,
          paddingTop: 4,
          color: subtitulo ? tokens.subtituloCor : tokens.textoPrincipalCor,
          textShadow: tokens.textoSombra,
        }}
      >
        {texto}
      </span>
    );
  }
  return (
    <TextoContornado
      texto={texto}
      fontSize={fontSize}
      corContorno={palcos.gancho_escuro.tipografia.contornoCor}
      gradiente={palcos.gancho_escuro.tipografia.gradiente}
      sombra3D={palcos.gancho_escuro.tipografia.sombra3D}
    />
  );
};

const CaixaVermelhaDestaque: React.FC<{
  texto: string;
  fontSize: number;
  palcos: PalcosConfig;
  padding?: string;
  borderRadius?: number;
}> = ({texto, fontSize, palcos, padding, borderRadius = 14}) => {
  const caixa = palcos.gancho_escuro.caixaVermelha;
  return (
    <span
      style={{
        display: 'inline-block',
        background: caixa.gradiente,
        borderTop: caixa.chanfroSuperior,
        borderRadius,
        padding: padding ?? '8px 26px 12px',
        boxShadow: caixa.sombraCaixa,
        lineHeight: 0.96,
        verticalAlign: 'baseline',
      }}
    >
      <TextoContornado
        texto={texto}
        fontSize={fontSize}
        corContorno={caixa.contornoTexto}
        gradiente={caixa.gradienteTexto}
        sombra3D={caixa.sombraTexto}
      />
    </span>
  );
};

// ============================================================================
// RENDERIZADORES DOS 3 PALCOS OFICIAIS (gancho_escuro | palco_claro | cta_escuro)
// ============================================================================

const BrasasGancho: React.FC<{frame: number; palcos: PalcosConfig}> = ({frame, palcos}) => {
  const {total, cores} = palcos.gancho_escuro.brasas;
  const {largura} = CHASSI_DIMENSOES;
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden'}}>
      {Array.from({length: total}, (_, i) => {
        const xBase = 55 + seededUnit(i, 101) * (largura - 110);
        const speed = 2.2 + seededUnit(i, 202) * 2.6;
        const phase = seededUnit(i, 303) * 960;
        const rawY = 955 - ((frame * speed + phase) % 980);
        const swayAmp = 10 + seededUnit(i, 404) * 16;
        const swayFreq = 0.055 + seededUnit(i, 505) * 0.045;
        const x = xBase + Math.sin(frame * swayFreq + i * 1.9) * swayAmp;
        const size = 3.2 + seededUnit(i, 606) * 4.4;
        const op = interpolate(rawY, [40, 210, 770, 945], [0, 0.72, 0.62, 0], CHASSI_CLAMP);
        const color = cores[i % cores.length];
        return (
          <div
            key={`brasa-${i}`}
            style={{
              position: 'absolute',
              left: x,
              top: rawY,
              width: size,
              height: size * 1.25,
              borderRadius: '50%',
              backgroundColor: color,
              opacity: op,
              boxShadow: `0 0 ${Math.round(size * 3.2)}px ${color}`,
            }}
          />
        );
      })}
    </div>
  );
};

const PalcoGanchoEscuro: React.FC<{frame: number; palcos: PalcosConfig}> = ({frame, palcos}) => {
  const tokens = palcos.gancho_escuro;
  const {largura, splitY} = CHASSI_DIMENSOES;
  const grid = tokens.gradePerspectiva;
  const horizonteY = Math.round((splitY * grid.horizontePct) / 100);
  const celula4 = grid.celulaPx * 4;
  const derivaPlano = ((frame * (grid.derivaPxPorSegundo / 30)) / 0.46) % celula4;
  const shiftX = 50 + Math.sin(frame * 0.03) * 2.2;
  const respiraCentro = 0.88 + Math.sin(frame * 0.06) * 0.08;
  const brilhoBaseOp = tokens.brilhoBase
    ? tokens.brilhoBase.opacidade + Math.sin(frame * 0.06) * 0.04
    : 0;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: tokens.fundoBase,
        backgroundImage: tokens.gradienteBase,
        overflow: 'hidden',
      }}
    >
      {/* Brilho radial quente subindo da base (tema claroColorido) ou holofote grafite */}
      {tokens.brilhoBase?.ativo ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `radial-gradient(ellipse 88% 68% at ${shiftX}% 102%, rgba(${tokens.brilhoBase.corRgb}, ${brilhoBaseOp}) 0%, rgba(${tokens.brilhoBase.corRgb}, ${(brilhoBaseOp * 0.42).toFixed(3)}) 44%, rgba(27, 10, 12, 0) 76%)`,
            pointerEvents: 'none',
          }}
        />
      ) : (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `radial-gradient(ellipse 76% 64% at ${shiftX}% 52%, rgba(${tokens.holofoteRgb}, ${respiraCentro}) 0%, rgba(${tokens.holofoteRgb}, 0.44) 46%, rgba(18, 21, 27, 0) 78%)`,
          }}
        />
      )}

      {/* Grade fina em perspectiva na base do palco gancho */}
      {grid.ativo ? (
        <div
          style={{
            position: 'absolute',
            left: '-25%',
            top: horizonteY,
            width: '150%',
            height: splitY - horizonteY + 80,
            perspective: grid.perspectivePx,
            perspectiveOrigin: '50% 0%',
            WebkitMaskImage:
              'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.58) 26%, #000000 62%)',
            maskImage:
              'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.58) 26%, #000000 62%)',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: largura * 1.5,
              height: 2,
              backgroundImage: `linear-gradient(90deg, rgba(${grid.corRgb}, 0) 0%, rgba(${grid.corRgb}, 0.16) 50%, rgba(${grid.corRgb}, 0) 100%)`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: '100%',
              height: 680,
              transform: `rotateX(${grid.rotateXDeg}deg)`,
              transformOrigin: '50% 0%',
              backgroundImage: [
                `linear-gradient(rgba(${grid.corRgb}, ${grid.opacidadeMaior}) 1.5px, transparent 1.5px)`,
                `linear-gradient(90deg, rgba(${grid.corRgb}, ${grid.opacidadeMaior}) 1.5px, transparent 1.5px)`,
                `linear-gradient(rgba(${grid.corRgb}, ${grid.opacidadeMenor}) 1px, transparent 1px)`,
                `linear-gradient(90deg, rgba(${grid.corRgb}, ${grid.opacidadeMenor}) 1px, transparent 1px)`,
              ].join(', '),
              backgroundSize: `${celula4}px ${celula4}px, ${celula4}px ${celula4}px, ${grid.celulaPx}px ${grid.celulaPx}px, ${grid.celulaPx}px ${grid.celulaPx}px`,
              backgroundPosition: `0px ${-derivaPlano}px, 0px ${-derivaPlano}px, 0px ${-derivaPlano}px, 0px ${-derivaPlano}px`,
            }}
          />
        </div>
      ) : null}

      {/* Brasas determinísticas */}
      <BrasasGancho frame={frame} palcos={palcos} />

      {/* Vinheta sutil mantendo foco no holofote central */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: tokens.vinhetaBorda,
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};

const hexToRgbTuple = (hex: string): string => {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '239, 68, 68';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
};

const calcularCorPorCena = (
  frame: number,
  cenas: readonly CenaConfig[],
  corPorCena: Record<string, string>,
  transicaoFrames: number,
): string => {
  const cenasClaras = cenas.filter((c) => c.palco === 'palco_claro');
  if (cenasClaras.length === 0) return 'rgb(239, 68, 68)';
  const cores = cenasClaras.map((c) => `rgb(${hexToRgbTuple(corPorCena[c.tipo] ?? '#EF4444')})`);
  if (cenasClaras.length === 1) return cores[0];

  const half = Math.max(1, Math.round(transicaoFrames / 2));
  const keyframes: number[] = [Math.min(0, cenasClaras[0].inicio)];
  const values: string[] = [cores[0]];
  for (let i = 0; i < cenasClaras.length - 1; i++) {
    const limite = cenasClaras[i].fim;
    keyframes.push(limite - half, limite + half);
    values.push(cores[i], cores[i + 1]);
  }
  const ultimoFim = Math.max(cenasClaras[cenasClaras.length - 1].fim, keyframes[keyframes.length - 1] + 1);
  keyframes.push(ultimoFim);
  values.push(cores[cores.length - 1]);

  return interpolarCorSemantica(frame, keyframes, values);
};

const PalcoClaroVivo: React.FC<{
  frame: number;
  palcos: PalcosConfig;
  cenas: readonly CenaConfig[];
  semanticaTimeline: readonly SemanticaFrame[];
  glowYKeyframes: {readonly frames: readonly number[]; readonly valores: readonly number[]};
}> = ({frame, palcos, cenas, semanticaTimeline, glowYKeyframes}) => {
  const tema = palcos.palco_claro;
  const {largura, splitY} = CHASSI_DIMENSOES;
  const amb = tema.luzAmbiente;
  const grid = tema.gridPerspectiva;
  const horizonteY = Math.round((splitY * grid.horizontePct) / 100);

  const glowColor = tema.brilhoSemantico.corPorCena
    ? calcularCorPorCena(
        frame,
        cenas,
        tema.brilhoSemantico.corPorCena,
        tema.brilhoSemantico.transicaoFrames,
      )
    : interpolarCorSemantica(
        frame,
        semanticaTimeline.map((s) => s.frame),
        semanticaTimeline.map((s) => `rgb(${hexToRgbTuple(tema.brilhoSemantico.cores[s.valencia])})`),
      );
  const glowY = interpolate(
    frame,
    [...glowYKeyframes.frames],
    [...glowYKeyframes.valores],
    CHASSI_CLAMP,
  );
  const glowYPct = (glowY / splitY) * 100;
  const semanticaRgb = glowColor.replace('rgb(', '').replace(')', '');

  const celula4 = grid.celulaPx * 4;
  const derivaPlano = ((frame * (grid.derivaPxPorSegundo / 30)) / 0.46) % celula4;

  const opDir = amb.direitaOpacidadeBase + Math.sin(frame * 0.024) * 0.045;
  const opEsq = amb.esquerdaOpacidadeBase + Math.cos(frame * 0.021) * 0.045;
  const alphaEsq =
    palcos.tema === 'claroColorido' ? opEsq : Math.min(0.62, opEsq + 0.1);
  const alphaDir =
    palcos.tema === 'claroColorido' ? opDir : Math.min(0.58, opDir + 0.08);
  const shiftDirX = Math.cos(frame * 0.017) * 28;
  const shiftDirY = Math.sin(frame * 0.015) * 18;
  const shiftEsqX = Math.sin(frame * 0.019) * 26;
  const shiftEsqY = Math.cos(frame * 0.014) * 18;

  const cenaClaraAtiva =
    cenas.find((c) => c.palco === 'palco_claro' && frame >= c.inicio && frame < c.fim) ??
    cenas.find((c) => c.palco === 'palco_claro');
  const pFeixe = cenaClaraAtiva
    ? interpolate(frame, [cenaClaraAtiva.inicio, cenaClaraAtiva.fim], [0, 1], CHASSI_CLAMP)
    : 0;
  const envFeixe = interpolate(pFeixe, [0, 0.14, 0.86, 1], [0, 1, 1, 0], CHASSI_CLAMP);
  const semanticaMidAlpha = Math.max(0.06, tema.brilhoSemantico.opacidade * 0.38);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: tema.fundoBase,
        backgroundImage: tema.gradienteBase,
        overflow: 'hidden',
      }}
    >
      {amb.ativo !== false ? (
        <>
          <div
            style={{
              position: 'absolute',
              left: -140 + shiftEsqX,
              top: -70 + shiftEsqY,
              width: 760,
              height: 760,
              borderRadius: '50%',
              background: `radial-gradient(circle, rgba(${amb.esquerdaCor}, ${alphaEsq}) 0%, rgba(${amb.esquerdaCor}, 0.16) 44%, rgba(${amb.esquerdaCor}, 0) 72%)`,
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 480 + shiftDirX,
              top: -60 + shiftDirY,
              width: 780,
              height: 780,
              borderRadius: '50%',
              background: `radial-gradient(circle, rgba(${amb.direitaCor}, ${alphaDir}) 0%, rgba(${amb.direitaCor}, 0.16) 44%, rgba(${amb.direitaCor}, 0) 72%)`,
              pointerEvents: 'none',
            }}
          />
        </>
      ) : null}

      <svg
        width={largura}
        height={splitY}
        viewBox={`0 0 ${largura} ${splitY}`}
        style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
      >
        <g transform={`rotate(${frame * 0.05} 540 ${horizonteY})`}>
          {[320, 480, 640].map((r, idx) => (
            <circle
              key={`palco-arco-${r}`}
              cx={540}
              cy={horizonteY}
              r={r}
              fill="none"
              stroke={`rgba(37, 99, 235, ${idx === 1 ? 0.065 : 0.045})`}
              strokeWidth={1.2}
              strokeDasharray={idx === 1 ? '48 22' : undefined}
            />
          ))}
        </g>
      </svg>

      {grid.ativo ? (
        <div
          style={{
            position: 'absolute',
            left: '-25%',
            top: horizonteY,
            width: '150%',
            height: splitY - horizonteY + 80,
            perspective: 920,
            perspectiveOrigin: '50% 0%',
            WebkitMaskImage:
              'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.62) 24%, #000000 58%)',
            maskImage:
              'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.62) 24%, #000000 58%)',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: '100%',
              height: 2,
              backgroundImage: `linear-gradient(90deg, rgba(${grid.corRgb}, 0) 0%, rgba(${grid.corRgb}, ${Math.max(0.16, grid.opacidadeMaior * 0.85)}) 50%, rgba(${grid.corRgb}, 0) 100%)`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: '100%',
              height: 680,
              transform: 'rotateX(62deg)',
              transformOrigin: '50% 0%',
              backgroundImage: [
                `linear-gradient(rgba(${grid.corRgb}, ${grid.opacidadeMaior}) 1.5px, transparent 1.5px)`,
                `linear-gradient(90deg, rgba(${grid.corRgb}, ${grid.opacidadeMaior}) 1.5px, transparent 1.5px)`,
                `linear-gradient(rgba(${grid.corRgb}, ${grid.opacidadeMenor}) 1px, transparent 1px)`,
                `linear-gradient(90deg, rgba(${grid.corRgb}, ${grid.opacidadeMenor}) 1px, transparent 1px)`,
              ].join(', '),
              backgroundSize: `${celula4}px ${celula4}px, ${celula4}px ${celula4}px, ${grid.celulaPx}px ${grid.celulaPx}px, ${grid.celulaPx}px ${grid.celulaPx}px`,
              backgroundPosition: `0px ${-derivaPlano}px, 0px ${-derivaPlano}px, 0px ${-derivaPlano}px, 0px ${-derivaPlano}px`,
            }}
          />
        </div>
      ) : null}

      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: `${glowYPct}%`,
          width: 820,
          height: 540,
          transform: 'translate(-50%, -50%)',
          borderRadius: '50%',
          background: `radial-gradient(ellipse at center, rgba(${semanticaRgb}, ${tema.brilhoSemantico.opacidade}) 0%, rgba(${semanticaRgb}, ${semanticaMidAlpha.toFixed(3)}) 46%, rgba(${semanticaRgb}, 0) 74%)`,
          pointerEvents: 'none',
        }}
      />

      {tema.feixesDiagonais?.ativo ? (
        <>
          <div
            style={{
              position: 'absolute',
              left: `${interpolate(pFeixe, [0, 1], [-22, 92], CHASSI_CLAMP)}%`,
              top: '-32%',
              width: 220,
              height: '164%',
              transform: 'rotate(-24deg)',
              background: `linear-gradient(90deg, rgba(${tema.feixesDiagonais.corRgb}, 0) 0%, rgba(${tema.feixesDiagonais.corRgb}, 0.92) 50%, rgba(${tema.feixesDiagonais.corRgb}, 0) 100%)`,
              opacity: tema.feixesDiagonais.opacidade * envFeixe,
              mixBlendMode: 'screen',
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: `${interpolate(pFeixe, [0, 1], [-46, 68], CHASSI_CLAMP)}%`,
              top: '-32%',
              width: 150,
              height: '164%',
              transform: 'rotate(-24deg)',
              background: `linear-gradient(90deg, rgba(224, 242, 254, 0) 0%, rgba(224, 242, 254, 0.88) 50%, rgba(224, 242, 254, 0) 100%)`,
              opacity: tema.feixesDiagonais.opacidade * 0.84 * envFeixe,
              mixBlendMode: 'screen',
              pointerEvents: 'none',
            }}
          />
        </>
      ) : null}

      {tema.vinhetaBorda ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: tema.vinhetaBorda,
            pointerEvents: 'none',
          }}
        />
      ) : null}
    </div>
  );
};

const PalcoCtaEscuro: React.FC<{palcos: PalcosConfig}> = ({palcos}) => {
  const tema = palcos.cta_escuro;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: tema.fundoBase,
        backgroundImage: tema.gradienteBase,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: tema.vinhetaBorda,
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};

// ============================================================================
// RENDERIZADORES DE CENA (CONSUMIDOS VIA CenaConfig[])
// ============================================================================

const calcularValorDisplay = (
  frame: number,
  marcos: readonly number[],
  valorMin: number,
  valorSpan: number,
  seed: number,
  sufixo: string,
): string => {
  let step = 0;
  for (let i = 0; i < marcos.length; i++) {
    if (frame >= marcos[i]) step = i;
  }
  const val = valorMin + Math.floor(seededUnit(step, seed) * valorSpan);
  return `${String(val).padStart(3, '0')}${sufixo}`;
};

const RenderizadorCenaGanchoDisplay: React.FC<{
  frame: number;
  cena: CenaGanchoDisplayConfig;
  palcos: PalcosConfig;
}> = ({frame, cena, palcos}) => {
  const {largura, splitY} = CHASSI_DIMENSOES;
  const presets = MOVIMENTOS_V6_PRESETS;
  const pulsoCfg = presets.pulsoSuavePadrao;
  const tokens = palcos.gancho_escuro;
  const dispStyle = tokens.display;

  const t1 = calcularChegadaLateral(
    frame,
    cena.titulo.linha1Frame,
    presets.chegadaLateralEsquerda,
  );
  const t2 = calcularChegadaLateral(
    frame,
    cena.titulo.linha2Frame,
    presets.chegadaLateralDireita,
  );

  const dispChegada = calcularChegadaVertical(
    frame,
    cena.display.frameEntrada,
    presets.chegadaVerticalSubida,
  );
  const travado = frame >= cena.display.frameTrava;
  const travaEscala = travado
    ? calcularChegadaEscala(frame, cena.display.frameTrava, presets.travaEscalaImpacto).scale
    : 1;
  const textoDisplay = travado
    ? cena.display.valorTravado
    : calcularValorDisplay(
        frame,
        cena.display.marcosContagem,
        cena.display.valorMin ?? 18,
        cena.display.valorSpan ?? 165,
        cena.display.seed ?? 917,
        cena.display.sufixo ?? 'g',
      );
  const pulsoDisplay = travado
    ? calcularPulsoSuave(
        frame,
        cena.display.frameTrava,
        pulsoCfg.displayTravado.freq,
        pulsoCfg.displayTravado.amp,
      )
    : calcularPulsoSuave(
        frame,
        0,
        pulsoCfg.displayAtivo.freq,
        pulsoCfg.displayAtivo.amp,
      );

  const pilulaChegada = calcularChegadaVertical(
    frame,
    cena.pilula.frameEntrada,
    presets.chegadaVerticalPilula,
  );
  const pilulaPulso = calcularPulsoSuave(
    frame,
    cena.pilula.framePulsoInicio,
    pulsoCfg.pilulaGancho.freq,
    pulsoCfg.pilulaGancho.amp,
  );

  const fontSizeTitulo = cena.titulo.fontSize ?? 118;
  const dispW = cena.display.largura ?? 820;
  const dispH = cena.display.altura ?? 195;
  const pilulaW = cena.pilula.largura ?? 440;
  const pilulaH = cena.pilula.altura ?? 90;

  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: largura, height: splitY}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: cena.titulo.top ?? 250,
          width: largura,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
          fontFamily: CHASSI_FONT_ANTON,
          lineHeight: 0.96,
        }}
      >
        <div
          style={{
            fontSize: fontSizeTitulo,
            opacity: t1.opacity,
            transform: `translateX(${t1.x}px) scale(${t1.scale})`,
            transformOrigin: '50% 50%',
          }}
        >
          <TextoContornado
            texto={cena.titulo.linha1}
            fontSize={fontSizeTitulo}
            corContorno={tokens.tipografia.contornoCor}
            gradiente={tokens.tipografia.gradiente}
            sombra3D={tokens.tipografia.sombra3D}
          />
        </div>
        <div
          style={{
            fontSize: fontSizeTitulo,
            opacity: t2.opacity,
            transform: `translateX(${t2.x}px) scale(${t2.scale})`,
            transformOrigin: '50% 50%',
          }}
        >
          {cena.titulo.linha2EmCaixaVermelha === false ? (
            <TextoContornado
              texto={cena.titulo.linha2}
              fontSize={fontSizeTitulo}
              corContorno={tokens.tipografia.contornoCor}
              gradiente={tokens.tipografia.gradiente}
              sombra3D={tokens.tipografia.sombra3D}
            />
          ) : (
            <CaixaVermelhaDestaque
              texto={cena.titulo.linha2}
              fontSize={fontSizeTitulo}
              palcos={palcos}
              padding="8px 34px 14px"
            />
          )}
        </div>
      </div>

      {/* Display digital */}
      <div
        style={{
          position: 'absolute',
          left: (largura - dispW) / 2,
          top: cena.display.top ?? 538,
          width: dispW,
          height: dispH,
          borderRadius: 24,
          padding: 12,
          boxSizing: 'border-box',
          background:
            dispStyle?.chassiGradiente ??
            'linear-gradient(180deg, #1E293B 0%, #0F172A 52%, #070B14 100%)',
          border: travado
            ? (dispStyle?.bordaTravado ?? '2.5px solid rgba(239, 68, 68, 0.92)')
            : (dispStyle?.bordaNormal ?? '2.5px solid rgba(125, 211, 252, 0.72)'),
          boxShadow: travado
            ? (dispStyle?.sombraTravado ??
              '0 22px 46px rgba(0, 0, 0, 0.76), 0 0 48px rgba(239, 68, 68, 0.62), inset 0 0 18px rgba(239, 68, 68, 0.22)')
            : (dispStyle?.sombraNormal ??
              '0 22px 46px rgba(0, 0, 0, 0.72), 0 0 38px rgba(56, 189, 248, 0.36), inset 0 0 18px rgba(147, 197, 253, 0.16)'),
          transform: `translateY(${dispChegada.y}px) scale(${dispChegada.scale * travaEscala * pulsoDisplay})`,
          transformOrigin: '50% 50%',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: 15,
            background: travado
              ? (dispStyle?.telaTravado ??
                'radial-gradient(ellipse 78% 72% at 50% 50%, #240A0E 0%, #100507 100%)')
              : (dispStyle?.telaNormal ??
                'radial-gradient(ellipse 78% 72% at 50% 50%, #0E1F38 0%, #050A12 100%)'),
            border: '1px solid rgba(255, 255, 255, 0.12)',
            boxShadow: 'inset 0 8px 20px rgba(0, 0, 0, 0.75)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 0,
              height: '44%',
              background:
                'linear-gradient(180deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0) 100%)',
              pointerEvents: 'none',
            }}
          />
          <span
            style={{
              position: 'absolute',
              left: 26,
              top: 20,
              fontFamily: CHASSI_FONT_INTER,
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: 2.2,
              color: travado
                ? (dispStyle?.labelCorTravado ?? '#FCA5A5')
                : (dispStyle?.labelCorNormal ?? '#7DD3FC'),
              opacity: 0.85,
            }}
          >
            {travado ? cena.display.labelTravado : cena.display.labelNormal}
          </span>
          <span
            style={{
              fontFamily: CHASSI_FONT_INTER,
              fontSize: 112,
              fontWeight: dispStyle?.fontWeight ?? 800,
              fontVariantNumeric: 'tabular-nums',
              letterSpacing: travado ? 14 : 4,
              lineHeight: 1,
              color: travado
                ? (dispStyle?.numeroCorTravado ?? '#EF4444')
                : (dispStyle?.numeroCorNormal ?? '#E6F0FF'),
              textShadow: travado
                ? (dispStyle?.numeroSombraTravado ??
                  '0 0 34px rgba(239, 68, 68, 0.95), 0 0 64px rgba(220, 38, 38, 0.65), 0 4px 12px rgba(0, 0, 0, 0.8)')
                : (dispStyle?.numeroSombraNormal ??
                  '0 0 28px rgba(147, 197, 253, 0.78), 0 0 54px rgba(56, 189, 248, 0.45), 0 4px 12px rgba(0, 0, 0, 0.78)'),
            }}
          >
            {textoDisplay}
          </span>
        </div>
      </div>

      {/* Pílula com glow suave */}
      <div
        style={{
          position: 'absolute',
          left: (largura - pilulaW) / 2,
          top: cena.pilula.top ?? 762,
          width: pilulaW,
          height: pilulaH,
          borderRadius: 999,
          background: tokens.pilula.gradiente,
          border: tokens.pilula.borda,
          boxShadow: tokens.pilula.sombraGlow,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: pilulaChegada.opacity,
          transform: `translateY(${pilulaChegada.y}px) scale(${pilulaChegada.scale * pilulaPulso})`,
          transformOrigin: '50% 50%',
        }}
      >
        <span
          style={{
            fontFamily: CHASSI_FONT_ANTON,
            fontSize: cena.pilula.fontSize ?? 40,
            letterSpacing: 1.5,
            lineHeight: 1,
            color: tokens.pilula.corTexto,
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
          }}
        >
          {cena.pilula.texto}
        </span>
      </div>
    </div>
  );
};

const RenderizadorCenaObjetoMira: React.FC<{
  frame: number;
  cena: CenaObjetoMiraConfig;
  palcos: PalcosConfig;
}> = ({frame, cena, palcos}) => {
  const {largura, splitY} = CHASSI_DIMENSOES;
  const presets = MOVIMENTOS_V6_PRESETS;
  const tema = palcos.palco_claro;

  const t1 = calcularChegadaVertical(
    frame,
    cena.titulo.linha1Frame,
    presets.chegadaVerticalQueda,
  );
  const tPrefixo = calcularChegadaLateral(
    frame,
    cena.titulo.linha2PrefixoFrame,
    presets.chegadaLateralSuave,
  );
  const tDestaque = calcularChegadaLateral(
    frame,
    cena.titulo.linha2DestaqueFrame,
    presets.chegadaLateralDireitaCurta,
  );

  const olho = calcularEstadoOlho(frame, {
    frameAbertura: cena.objeto.frameAbertura,
    framePiscada: cena.objeto.framePiscada,
    frameMira: cena.mira.frameEntrada,
    frameHesitacao: cena.mira.frameHesitacao,
    frameAlerta: cena.mira.frameAlerta,
  });

  const corMira = olho.miraEmAlerta ? tema.miraOlho.miraAlerta : tema.miraOlho.miraNormal;
  const fontSizeTitulo = cena.titulo.fontSize ?? 100;
  const tamanhoObj = cena.objeto.tamanho ?? 400;
  const tamanhoAnel = cena.objeto.tamanhoAnel ?? 520;

  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: largura, height: splitY}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: cena.titulo.top ?? 262,
          width: largura,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 6,
          fontFamily: CHASSI_FONT_ANTON,
          lineHeight: 1.05,
        }}
      >
        <div
          style={{
            fontSize: fontSizeTitulo,
            opacity: t1.opacity,
            transform: `translateY(${t1.y}px) scale(${t1.scale})`,
            transformOrigin: '50% 50%',
          }}
        >
          <TextoPalco
            texto={cena.titulo.linha1}
            fontSize={fontSizeTitulo}
            palco={cena.palco}
            palcos={palcos}
          />
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 32,
            fontSize: fontSizeTitulo,
          }}
        >
          <div style={{opacity: tPrefixo.opacity, transform: `translateX(${tPrefixo.x}px)`}}>
            <TextoPalco
              texto={cena.titulo.linha2Prefixo}
              fontSize={fontSizeTitulo}
              palco={cena.palco}
              palcos={palcos}
            />
          </div>
          <div
            style={{
              opacity: tDestaque.opacity,
              transform: `translateX(${tDestaque.x}px) scale(${tDestaque.scale})`,
              transformOrigin: '50% 50%',
            }}
          >
            <CaixaVermelhaDestaque
              texto={cena.titulo.linha2Destaque}
              fontSize={fontSizeTitulo}
              palcos={palcos}
              padding="6px 26px 10px"
            />
          </div>
        </div>
      </div>

      {/* Palco do Objeto com Mira Técnica */}
      <div
        style={{
          position: 'absolute',
          left: cena.objeto.centroX ?? 540,
          top: cena.objeto.centroY ?? 690,
          width: tamanhoAnel,
          height: tamanhoAnel,
          transform: 'translate(-50%, -50%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 446,
            width: 340,
            height: 44,
            borderRadius: '50%',
            transform: `translateX(-50%) scaleX(${olho.abreX})`,
            opacity: olho.visivel ? 1 : 0,
            backgroundColor: tema.sombraContato.cor,
            filter: `blur(${tema.sombraContato.blurPx}px)`,
            pointerEvents: 'none',
          }}
        />

        <div
          style={{
            position: 'absolute',
            width: tamanhoAnel,
            height: tamanhoAnel,
            borderRadius: '50%',
            opacity: olho.visivel ? 1 : 0,
            transform: `scale(${olho.anelScale * olho.respira})`,
            background:
              'radial-gradient(circle, rgba(239, 68, 68, 0.14) 0%, rgba(37, 99, 235, 0.08) 48%, transparent 74%)',
            pointerEvents: 'none',
          }}
        />

        <svg
          width={tamanhoAnel}
          height={tamanhoAnel}
          viewBox="0 0 520 520"
          style={{
            position: 'absolute',
            inset: 0,
            opacity: olho.visivel ? 1 : 0,
            transform: `scale(${olho.anelScale})`,
            pointerEvents: 'none',
          }}
        >
          <g transform={`rotate(${olho.rotExterno} 260 260)`}>
            <circle
              cx={260}
              cy={260}
              r={252}
              fill="none"
              stroke={tema.miraOlho.anelExterno}
              strokeWidth={1.8}
              strokeDasharray="96 42"
            />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((ang) => (
              <line
                key={`mira-tick-${ang}`}
                x1={260}
                y1={12}
                x2={260}
                y2={ang % 90 === 0 ? 28 : 20}
                stroke={tema.miraOlho.ticks}
                strokeWidth={ang % 90 === 0 ? 2.2 : 1.4}
                transform={`rotate(${ang} 260 260)`}
              />
            ))}
          </g>
          <g transform={`rotate(${olho.rotInterno} 260 260)`}>
            <circle
              cx={260}
              cy={260}
              r={222}
              fill="none"
              stroke={tema.miraOlho.anelInterno}
              strokeWidth={2}
              strokeDasharray="64 26 16 26"
            />
          </g>
        </svg>

        <div
          style={{
            position: 'relative',
            width: tamanhoObj,
            height: tamanhoObj,
            opacity: olho.visivel ? 1 : 0,
            transform: `scaleX(${olho.abreX * olho.respira}) scaleY(${olho.abreY * olho.piscadaY * olho.respira})`,
            transformOrigin: '50% 50%',
          }}
        >
          <Img
            src={staticFile(cena.objeto.src)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              filter: tema.sombraContato.dropShadowPng,
            }}
          />
        </div>

        <svg
          width={560}
          height={420}
          viewBox="0 0 560 420"
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            opacity: olho.miraOp,
            overflow: 'visible',
            pointerEvents: 'none',
          }}
        >
          <g transform={`translate(${-olho.miraEntra + olho.hesitaX}, ${olho.hesitaY})`}>
            <line
              x1={10}
              y1={210}
              x2={212}
              y2={210}
              stroke={corMira}
              strokeWidth={3.2}
              strokeLinecap="round"
            />
            <polyline
              points="196,198 212,210 196,222"
              fill="none"
              stroke={corMira}
              strokeWidth={3.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 105 155 L 82 155 L 82 265 L 105 265"
              fill="none"
              stroke={corMira}
              strokeWidth={2.5}
            />
          </g>
          <g transform={`translate(${olho.miraEntra + olho.hesitaX}, ${-olho.hesitaY})`}>
            <line
              x1={550}
              y1={210}
              x2={348}
              y2={210}
              stroke={corMira}
              strokeWidth={3.2}
              strokeLinecap="round"
            />
            <polyline
              points="364,198 348,210 364,222"
              fill="none"
              stroke={corMira}
              strokeWidth={3.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 455 155 L 478 155 L 478 265 L 455 265"
              fill="none"
              stroke={corMira}
              strokeWidth={2.5}
            />
          </g>
        </svg>
      </div>
    </div>
  );
};

const PonteiroMedidor: React.FC<{
  cx: number;
  cy: number;
  rInner: number;
  rMid: number;
  rOuter: number;
  deg: number;
  cor: string;
  opacidade: number;
  offsetY: number;
  scale: number;
  ativo: boolean;
}> = ({cx, cy, rInner, rMid, rOuter, deg, cor, opacidade, offsetY, scale, ativo}) => {
  if (opacidade <= 0.01) return null;
  const rad = (deg * Math.PI) / 180;
  const nx = Math.sin(rad);
  const ny = -Math.cos(rad);
  const tx = Math.cos(rad);
  const ty = Math.sin(rad);

  const pBase = {x: cx + nx * rInner, y: cy + ny * rInner + offsetY};
  const pPonta = {x: cx + nx * rOuter, y: cy + ny * rOuter + offsetY};
  const pOmbroL = {x: pBase.x - tx * 13, y: pBase.y - ty * 13};
  const pOmbroR = {x: pBase.x + tx * 13, y: pBase.y + ty * 13};
  const pMidL = {x: cx + nx * (rMid + 26) - tx * 6.5, y: cy + ny * (rMid + 26) - ty * 6.5 + offsetY};
  const pMidR = {x: cx + nx * (rMid + 26) + tx * 6.5, y: cy + ny * (rMid + 26) + ty * 6.5 + offsetY};

  return (
    <g
      opacity={opacidade}
      transform={`translate(${pBase.x}, ${pBase.y}) scale(${scale}) translate(${-pBase.x}, ${-pBase.y})`}
    >
      <polygon
        points={`${pPonta.x},${pPonta.y + 4} ${pMidR.x},${pMidR.y + 4} ${pOmbroR.x},${pOmbroR.y + 4} ${pOmbroL.x},${pOmbroL.y + 4} ${pMidL.x},${pMidL.y + 4}`}
        fill="rgba(15, 23, 42, 0.28)"
      />
      <polygon
        points={`${pPonta.x},${pPonta.y} ${pMidR.x},${pMidR.y} ${pOmbroR.x},${pOmbroR.y} ${pOmbroL.x},${pOmbroL.y} ${pMidL.x},${pMidL.y}`}
        fill="#0F172A"
        stroke="#FFFFFF"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <line
        x1={cx + nx * (rInner + 18)}
        y1={cy + ny * (rInner + 18) + offsetY}
        x2={cx + nx * (rOuter - 12)}
        y2={cy + ny * (rOuter - 12) + offsetY}
        stroke={cor}
        strokeWidth={6}
        strokeLinecap="round"
      />
      <circle
        cx={pBase.x}
        cy={pBase.y}
        r={ativo ? 16 : 14}
        fill="#FFFFFF"
        stroke="#0F172A"
        strokeWidth={4}
      />
      <circle cx={pBase.x} cy={pBase.y} r={6.5} fill={cor} />
    </g>
  );
};

const RenderizadorCenaMedidorProgresso: React.FC<{
  frame: number;
  cena: CenaMedidorProgressoConfig;
  palcos: PalcosConfig;
}> = ({frame, cena, palcos}) => {
  const {largura, splitY} = CHASSI_DIMENSOES;
  const presets = MOVIMENTOS_V6_PRESETS;
  const pulsoCfg = presets.pulsoSuavePadrao;
  const tema = palcos.palco_claro;

  const tPref = calcularChegadaVertical(
    frame,
    cena.titulo.framePrefixo,
    presets.chegadaVerticalQuedaCurta,
  );
  const tDest = calcularChegadaLateral(
    frame,
    cena.titulo.frameDestaque,
    presets.chegadaImpactoBateDireita,
  );
  const tSub = calcularChegadaVertical(
    frame,
    cena.titulo.frameSubtitulo,
    presets.chegadaVerticalSubidaCurta,
  );

  const reveal = calcularRevelacaoClipPath(
    frame,
    cena.medidor.frameReveal,
    cena.medidor.duracaoReveal,
    'esquerda_direita',
  );
  const pMed = progressoComOvershoot(frame, cena.medidor.frameReveal, 12, 0.06);
  const medScale = interpolate(pMed, [0, 1, 1.06], [0.95, 1, 1.04], CHASSI_CLAMP);
  const medFloatY = calcularFlutuacao(
    frame,
    cena.medidor.frameReveal,
    pulsoCfg.flutuacaoMedidor.freq,
    pulsoCfg.flutuacaoMedidor.amp,
  );
  const brilho = calcularVarreduraBrilho(
    frame,
    cena.medidor.frameBrilho,
    cena.medidor.duracaoBrilho,
  );

  const medW = cena.medidor.largura;
  const medH = Math.round((medW * cena.medidor.refAltura) / cena.medidor.refLargura);
  const medLeft = (largura - medW) / 2;
  const medTop = cena.medidor.top;
  const medScaleGeom = medW / cena.medidor.refLargura;
  const medCx = largura / 2;
  const medCy = medTop + cena.medidor.cyOffset * medScaleGeom;
  const rInner = cena.medidor.rInner * medScaleGeom;
  const rMid = cena.medidor.rMid * medScaleGeom;
  const rOuter = cena.medidor.rOuter * medScaleGeom;

  const pontoArco = (deg: number, r: number): {x: number; y: number} => {
    const rad = (deg * Math.PI) / 180;
    return {x: medCx + r * Math.sin(rad), y: medCy - r * Math.cos(rad)};
  };

  const fontSizeTitulo = cena.titulo.fontSize ?? 100;
  const fontSizeSub = cena.titulo.subtituloFontSize ?? 52;

  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: largura, height: splitY}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: cena.titulo.top ?? 270,
          width: largura,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
          fontFamily: CHASSI_FONT_ANTON,
          lineHeight: 0.96,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 20,
            fontSize: fontSizeTitulo,
          }}
        >
          <div style={{opacity: tPref.opacity, transform: `translateY(${tPref.y}px)`}}>
            <TextoPalco
              texto={cena.titulo.prefixo}
              fontSize={fontSizeTitulo}
              palco={cena.palco}
              palcos={palcos}
            />
          </div>
          <div
            style={{
              opacity: tDest.opacity,
              transform: `translateX(${tDest.x}px) scale(${tDest.scale})`,
              transformOrigin: '50% 50%',
            }}
          >
            <CaixaVermelhaDestaque
              texto={cena.titulo.destaque}
              fontSize={fontSizeTitulo}
              palcos={palcos}
              padding="6px 26px 10px"
            />
          </div>
        </div>
        <div style={{fontSize: fontSizeSub, opacity: tSub.opacity, transform: `translateY(${tSub.y}px)`}}>
          <TextoPalco
            texto={cena.titulo.subtitulo}
            fontSize={fontSizeSub}
            palco={cena.palco}
            palcos={palcos}
            subtitulo
          />
        </div>
      </div>

      {/* Sombras de contato sob o medidor */}
      <div
        style={{
          position: 'absolute',
          left: medLeft + 135,
          top: medTop + medH - 22,
          width: 240,
          height: 36,
          borderRadius: '50%',
          transform: 'translateX(-50%)',
          opacity: reveal.progresso,
          backgroundColor: tema.sombraContato.cor,
          filter: `blur(${tema.sombraContato.blurPx}px)`,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: medLeft + medW - 135,
          top: medTop + medH - 22,
          width: 240,
          height: 36,
          borderRadius: '50%',
          transform: 'translateX(-50%)',
          opacity: reveal.progresso,
          backgroundColor: tema.sombraContato.cor,
          filter: `blur(${tema.sombraContato.blurPx}px)`,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: medTop + medH - 16,
          width: 760,
          height: 36,
          borderRadius: '50%',
          transform: 'translateX(-50%)',
          opacity: reveal.progresso * 0.55,
          backgroundColor: tema.sombraContato.cor,
          filter: `blur(${tema.sombraContato.blurPx}px)`,
          pointerEvents: 'none',
        }}
      />

      {/* Medidor PNG com clipPath reveal + varredura especular */}
      <div
        style={{
          position: 'absolute',
          left: medLeft,
          top: medTop,
          width: medW,
          height: medH,
          transform: `translateY(${medFloatY}px) scale(${medScale})`,
          transformOrigin: '50% 60%',
          clipPath: reveal.clipPath,
          WebkitClipPath: reveal.clipPath,
        }}
      >
        <Img
          src={staticFile(cena.medidor.src)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            filter: tema.sombraContato.dropShadowPng,
          }}
        />
        {brilho.opacity > 0.01 ? (
          <div
            style={{
              position: 'absolute',
              left: `${brilho.xPct}%`,
              top: '-15%',
              width: 140,
              height: '130%',
              transform: 'skewX(-22deg)',
              opacity: brilho.opacity,
              background:
                'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.52) 50%, rgba(255,255,255,0) 100%)',
              pointerEvents: 'none',
            }}
          />
        ) : null}
      </div>

      {/* Ponteiros e hastes */}
      <svg
        width={largura}
        height={splitY}
        viewBox={`0 0 ${largura} ${splitY}`}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          pointerEvents: 'none',
          zIndex: 4,
        }}
      >
        {cena.marcadores.map((m, idx) => {
          if (frame < m.frameInicio) return null;
          const degBase = interpolate(
            frame,
            [m.frameInicio, m.frameInicio + m.degDuracao],
            [m.degInicial, m.degAlvo],
            {...CHASSI_CLAMP, easing: Easing.out(Easing.cubic)},
          );
          const tremor =
            m.frameTremorApos !== undefined && frame > m.frameTremorApos
              ? Math.sin((frame - m.frameTremorApos) * pulsoCfg.tremorPonteiroAlerta.freq) *
                pulsoCfg.tremorPonteiroAlerta.amp
              : 0;
          const deg = degBase + tremor;

          const pontChegada = calcularChegadaEscala(
            frame,
            m.frameInicio,
            presets.chegadaPonteiroMedidor,
          );
          const ponta = pontoArco(deg, rOuter);
          const alvoSeta = {x: ponta.x, y: ponta.y + medFloatY - 8};
          const inicioHaste = {x: m.x, y: m.y + 36};
          const dx = alvoSeta.x - inicioHaste.x;
          const dy = alvoSeta.y - inicioHaste.y;
          const len = Math.max(1, Math.hypot(dx, dy));
          const ux = dx / len;
          const uy = dy / len;
          const px = -uy;
          const py = ux;

          const baseSeta = {x: alvoSeta.x - ux * 12, y: alvoSeta.y - uy * 12};
          const setaA = {x: baseSeta.x + px * 6.5, y: baseSeta.y + py * 6.5};
          const setaB = {x: baseSeta.x - px * 6.5, y: baseSeta.y - py * 6.5};

          const proximoInicio =
            idx + 1 < cena.marcadores.length ? cena.marcadores[idx + 1].frameInicio : Infinity;
          const ativo = frame >= m.frameInicio && frame < proximoInicio;

          return (
            <React.Fragment key={`ponteiro-haste-${m.rotulo}`}>
              <PonteiroMedidor
                cx={medCx}
                cy={medCy}
                rInner={rInner}
                rMid={rMid}
                rOuter={rOuter}
                deg={deg}
                cor={m.cor}
                opacidade={pontChegada.opacity}
                offsetY={medFloatY}
                scale={pontChegada.scale}
                ativo={ativo}
              />
              <g opacity={pontChegada.opacity}>
                <line
                  x1={inicioHaste.x}
                  y1={inicioHaste.y}
                  x2={baseSeta.x}
                  y2={baseSeta.y}
                  stroke={m.cor}
                  strokeWidth={3}
                  strokeLinecap="round"
                />
                <polygon
                  points={`${alvoSeta.x.toFixed(1)},${alvoSeta.y.toFixed(1)} ${setaA.x.toFixed(1)},${setaA.y.toFixed(1)} ${setaB.x.toFixed(1)},${setaB.y.toFixed(1)}`}
                  fill={m.cor}
                />
              </g>
            </React.Fragment>
          );
        })}
      </svg>

      {/* Pílulas marcadoras */}
      {cena.marcadores.map((m) => {
        if (frame < m.frameInicio) return null;
        const tagChegada = calcularChegadaVertical(
          frame,
          m.frameInicio,
          presets.chegadaTagQuedaMedidor,
        );
        const pulsoAlerta =
          m.alerta && frame >= m.frameInicio + 6
            ? calcularPulsoSuave(
                frame,
                m.frameInicio,
                pulsoCfg.tagAlerta.freq,
                pulsoCfg.tagAlerta.amp,
              )
            : 1;
        const pulsoHalo = m.alerta
          ? calcularPulsoSuave(
              frame,
              m.frameInicio,
              pulsoCfg.haloAlerta.freq,
              pulsoCfg.haloAlerta.amp,
              pulsoCfg.haloAlerta.base,
            )
          : 0;

        return (
          <React.Fragment key={`tag-${m.rotulo}`}>
            {m.alerta ? (
              <div
                style={{
                  position: 'absolute',
                  left: m.x,
                  top: m.y,
                  width: 250,
                  height: 250,
                  borderRadius: '50%',
                  transform: `translate(-50%, -50%) scale(${0.94 + pulsoHalo * 0.18})`,
                  opacity: tagChegada.opacity * pulsoHalo,
                  background:
                    'radial-gradient(circle, rgba(239, 68, 68, 0.48) 0%, rgba(239, 68, 68, 0.16) 52%, transparent 74%)',
                  pointerEvents: 'none',
                  zIndex: 3,
                }}
              />
            ) : null}
            <div
              style={{
                position: 'absolute',
                left: m.x,
                top: m.y,
                width: 170,
                height: 72,
                opacity: tagChegada.opacity,
                transform: `translate(-50%, -50%) translateY(${tagChegada.y}px) scale(${tagChegada.scale * pulsoAlerta})`,
                transformOrigin: '50% 100%',
                zIndex: m.alerta ? 6 : 5,
                borderRadius: 16,
                background: m.corFundo,
                border: `2.5px solid ${m.corBorda}`,
                boxShadow: m.alerta
                  ? '0 0 32px rgba(239, 68, 68, 0.56), 0 10px 22px rgba(15, 23, 42, 0.24)'
                  : '0 10px 22px rgba(15, 23, 42, 0.18)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxSizing: 'border-box',
              }}
            >
              <span
                style={{
                  color: m.corTexto,
                  fontFamily: CHASSI_FONT_INTER,
                  fontSize: 48,
                  fontWeight: 800,
                  lineHeight: 1,
                  letterSpacing: 1,
                  whiteSpace: 'nowrap',
                }}
              >
                {m.rotulo}
              </span>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

const RenderizadorObjetoConfronto: React.FC<{
  frame: number;
  obj: ObjetoConfrontoConfig;
  palcos: PalcosConfig;
}> = ({frame, obj, palcos}) => {
  const presets = MOVIMENTOS_V6_PRESETS;
  const pulsoCfg = presets.pulsoSuavePadrao;
  const tema = palcos.palco_claro;
  const ped = tema.pedestal;
  const haloCorRgb = ped?.ativo
    ? obj.estiloRotulo === 'cheia'
      ? ped.haloCheiaCorRgb
      : ped.haloRasaCorRgb
    : undefined;
  const presetChegada =
    obj.direcao === 'esquerda' ? presets.chegadaObjetoEsquerda : presets.chegadaObjetoDireita;

  const alt = Math.round((obj.largura * obj.origAltura) / obj.origLargura);
  const chegada = calcularChegadaLateral(frame, obj.frameEntrada, presetChegada);
  const floatY = calcularFlutuacao(
    frame,
    obj.frameEntrada,
    pulsoCfg.flutuacaoObjeto.freq,
    pulsoCfg.flutuacaoObjeto.amp,
    obj.direcao === 'direita',
  );

  const assentaPo =
    obj.frameAssentamento !== undefined && frame >= obj.frameAssentamento
      ? interpolate(
          frame,
          [obj.frameAssentamento, obj.frameAssentamento + 3, obj.frameAssentamento + 8],
          [0, 7, 0],
          CHASSI_CLAMP,
        )
      : 0;
  const brilhoPo =
    obj.frameAssentamento !== undefined && frame >= obj.frameAssentamento
      ? interpolate(
          frame,
          [obj.frameAssentamento, obj.frameAssentamento + 4, obj.frameAssentamento + 14],
          [0, 1, 0.15],
          CHASSI_CLAMP,
        )
      : 0;

  return (
    <div
      style={{
        position: 'absolute',
        left: obj.left,
        top: obj.top,
        width: obj.largura,
        height: alt,
        overflow: 'visible',
      }}
    >
      {frame >= obj.frameEntrada && frame <= obj.frameRastroFim
        ? [2, 4].map((lag, i) => (
            <div
              key={`trail-${obj.rotulo}-${lag}`}
              style={{
                position: 'absolute',
                inset: 0,
                overflow: 'visible',
                opacity:
                  (i === 0 ? 0.24 : 0.11) *
                  interpolate(
                    frame,
                    [obj.frameRastroFadeInicio, obj.frameRastroFim],
                    [1, 0],
                    CHASSI_CLAMP,
                  ),
                transform: `translateX(${calcularChegadaLateral(frame - lag, obj.frameEntrada, presetChegada).x}px)`,
                pointerEvents: 'none',
              }}
            >
              <Img
                src={staticFile(obj.src)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  transform: obj.espelhar ? 'scaleX(-1)' : undefined,
                }}
              />
            </div>
          ))
        : null}

      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          overflow: 'visible',
          opacity: chegada.opacity,
          transform: `translate(${chegada.x}px, ${floatY + assentaPo}px)`,
        }}
      >
        {ped?.ativo && haloCorRgb ? (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '46%',
              width: 420,
              height: 310,
              borderRadius: '50%',
              transform: 'translate(-50%, -50%)',
              background: `radial-gradient(ellipse at center, rgba(${haloCorRgb}, ${ped.haloOpacidade}) 0%, rgba(${haloCorRgb}, 0.08) 48%, transparent 74%)`,
              pointerEvents: 'none',
            }}
          />
        ) : null}
        <div
          style={{
            position: 'absolute',
            left: obj.direcao === 'esquerda' ? '24%' : '6%',
            top: '82%',
            width: '70%',
            height: 36,
            borderRadius: '50%',
            backgroundColor: ped?.ativo ? ped.sombraContatoColher : 'rgba(15, 23, 42, 0.36)',
            filter: `blur(${ped?.ativo ? ped.sombraContatoBlurPx : tema.sombraContato.blurPx}px)`,
          }}
        />
        {brilhoPo > 0.01 ? (
          <div
            style={{
              position: 'absolute',
              left: '34%',
              top: '44%',
              width: 220,
              height: 140,
              borderRadius: '50%',
              opacity: brilhoPo,
              background:
                'radial-gradient(circle, rgba(255, 255, 255, 0.72) 0%, rgba(255, 255, 255, 0.22) 45%, transparent 74%)',
              pointerEvents: 'none',
            }}
          />
        ) : null}
        <Img
          src={staticFile(obj.src)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            transform: obj.espelhar ? 'scaleX(-1)' : undefined,
            filter: tema.sombraContato.dropShadowColher,
          }}
        />
      </div>
    </div>
  );
};

const RenderizadorCenaConfrontoDuplo: React.FC<{
  frame: number;
  cena: CenaConfrontoDuploConfig;
  palcos: PalcosConfig;
}> = ({frame, cena, palcos}) => {
  const {largura, splitY} = CHASSI_DIMENSOES;
  const presets = MOVIMENTOS_V6_PRESETS;
  const pulsoCfg = presets.pulsoSuavePadrao;
  const tema = palcos.palco_claro;

  const t1 = calcularChegadaLateral(frame, cena.titulo.frameLinha1, presets.chegadaTituloEsquerda);
  const t2 = calcularChegadaLateral(frame, cena.titulo.frameLinha2, presets.chegadaTituloDireita);

  const placa = cena.placaVidro
    ? calcularChegadaEscala(frame, cena.placaVidro.frameEntrada, presets.chegadaPlacaVidro)
    : null;
  const placaLargura = Math.round(largura * tema.placaVidro.larguraPct);
  const pedestalChegada = tema.pedestal?.ativo
    ? calcularChegadaEscala(
        frame,
        cena.placaVidro?.frameEntrada ?? cena.inicio,
        presets.chegadaPlacaVidro,
      )
    : null;

  const tagEsq = calcularChegadaVertical(
    frame,
    cena.esquerda.rotuloFrame,
    presets.chegadaTagElevacao,
  );
  const tagDir = calcularChegadaVertical(
    frame,
    cena.direita.rotuloFrame,
    presets.chegadaTagElevacao,
  );

  const neVisivel = frame >= cena.simboloImpacto.frameInicio;
  const neChegada = calcularChegadaEscala(
    frame,
    cena.simboloImpacto.frameInicio,
    presets.impactoSimboloCentro,
  );
  const nePulso = calcularPulsoSuave(
    frame,
    cena.simboloImpacto.framePulsoInicio,
    pulsoCfg.simboloImpacto.freq,
    pulsoCfg.simboloImpacto.amp,
  );

  const fontSizeTitulo = cena.titulo.fontSize ?? 100;
  const tamSimbolo = cena.simboloImpacto.tamanho ?? 150;

  const renderRotulo = (
    obj: ObjetoConfrontoConfig,
    chegada: {y: number; opacity: number},
  ) => {
    const isCheia = obj.estiloRotulo === 'cheia';
    const rotCfg = tema.pilulaRotulo;
    const temDimensaoFixa = rotCfg.largura !== undefined && rotCfg.altura !== undefined;
    return (
      <div
        style={{
          position: 'absolute',
          left: obj.rotuloX,
          top: obj.rotuloY,
          transform: `translate(-50%, ${chegada.y}px)`,
          opacity: chegada.opacity,
          width: rotCfg.largura,
          height: rotCfg.altura,
          padding: temDimensaoFixa ? undefined : '9px 28px 11px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxSizing: 'border-box',
          borderRadius: 999,
          background: isCheia ? rotCfg.cheiaFundo : rotCfg.rasaFundo,
          border: `2.5px solid ${isCheia ? rotCfg.cheiaBorda : rotCfg.rasaBorda}`,
          boxShadow: isCheia
            ? (rotCfg.cheiaSombra ?? rotCfg.sombra)
            : (rotCfg.rasaSombra ?? rotCfg.sombra),
          color: isCheia ? rotCfg.cheiaTexto : rotCfg.rasaTexto,
          fontFamily: rotCfg.fontFamily === 'inter' ? CHASSI_FONT_INTER : CHASSI_FONT_ANTON,
          fontSize: 44,
          fontWeight: rotCfg.fontWeight ?? 700,
          lineHeight: 1,
          letterSpacing: 1.5,
          whiteSpace: 'nowrap',
        }}
      >
        {obj.rotulo}
      </div>
    );
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: largura,
        height: splitY,
        overflow: 'visible',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: cena.titulo.top ?? 262,
          width: largura,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 6,
          fontFamily: CHASSI_FONT_ANTON,
          lineHeight: 1.05,
        }}
      >
        <div
          style={{
            fontSize: fontSizeTitulo,
            opacity: t1.opacity,
            transform: `translateX(${t1.x}px)`,
          }}
        >
          <TextoPalco
            texto={cena.titulo.linha1}
            fontSize={fontSizeTitulo}
            palco={cena.palco}
            palcos={palcos}
          />
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 20,
            fontSize: fontSizeTitulo,
            opacity: t2.opacity,
            transform: `translateX(${t2.x}px)`,
          }}
        >
          <TextoPalco
            texto={cena.titulo.linha2Prefixo}
            fontSize={fontSizeTitulo}
            palco={cena.palco}
            palcos={palcos}
          />
          <CaixaVermelhaDestaque
            texto={cena.titulo.linha2Destaque}
            fontSize={fontSizeTitulo}
            palcos={palcos}
            padding="6px 26px 10px"
          />
        </div>
      </div>

      {tema.placaVidro.ativa && cena.placaVidro && placa ? (
        <div
          style={{
            position: 'absolute',
            left: (largura - placaLargura) / 2,
            top: cena.placaVidro.top,
            width: placaLargura,
            height: cena.placaVidro.altura,
            borderRadius: 28,
            backgroundColor: tema.placaVidro.fundo,
            backdropFilter: `blur(${tema.placaVidro.blurPx}px)`,
            WebkitBackdropFilter: `blur(${tema.placaVidro.blurPx}px)`,
            border: `1.5px solid ${tema.placaVidro.borda}`,
            boxShadow: tema.placaVidro.sombra,
            opacity: placa.opacity,
            transform: `scale(${placa.scale})`,
            transformOrigin: '50% 50%',
            pointerEvents: 'none',
          }}
        />
      ) : null}

      {tema.pedestal?.ativo && pedestalChegada ? (
        <div
          style={{
            position: 'absolute',
            left: (largura - tema.pedestal.largura) / 2,
            top: tema.pedestal.top,
            width: tema.pedestal.largura,
            height: tema.pedestal.altura,
            borderRadius: '50%',
            background: tema.pedestal.gradiente,
            borderTop: tema.pedestal.bordaSuperior,
            borderLeft: tema.pedestal.bordaLateral,
            borderRight: tema.pedestal.bordaLateral,
            borderBottom: tema.pedestal.bordaInferior,
            boxShadow: tema.pedestal.sombra,
            opacity: pedestalChegada.opacity,
            transform: `scale(${pedestalChegada.scale})`,
            transformOrigin: '50% 50%',
            overflow: 'hidden',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: tema.pedestal.reflexoGradiente,
              pointerEvents: 'none',
            }}
          />
        </div>
      ) : null}

      <RenderizadorObjetoConfronto frame={frame} obj={cena.esquerda} palcos={palcos} />
      <RenderizadorObjetoConfronto frame={frame} obj={cena.direita} palcos={palcos} />

      {renderRotulo(cena.esquerda, tagEsq)}
      {renderRotulo(cena.direita, tagDir)}

      {neVisivel ? (
        <>
          <div
            style={{
              position: 'absolute',
              left: cena.simboloImpacto.x,
              top: cena.simboloImpacto.y,
              width: 240,
              height: 240,
              borderRadius: '50%',
              transform: `translate(-50%, -50%) scale(${nePulso})`,
              opacity: neChegada.opacity * 0.85,
              background:
                'radial-gradient(circle, rgba(239, 68, 68, 0.34) 0%, rgba(239, 68, 68, 0.12) 48%, transparent 74%)',
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: cena.simboloImpacto.x,
              top: cena.simboloImpacto.y,
              width: tamSimbolo,
              height: tamSimbolo,
              opacity: neChegada.opacity,
              transform: `translate(-50%, -50%) scale(${neChegada.scale * nePulso})`,
              transformOrigin: '50% 50%',
              filter:
                'drop-shadow(0 12px 20px rgba(15, 23, 42, 0.28)) drop-shadow(0 0 22px rgba(239, 68, 68, 0.42))',
              zIndex: 6,
            }}
          >
            <svg width={tamSimbolo} height={tamSimbolo} viewBox="0 0 150 150" fill="none">
              <defs>
                <linearGradient
                  id="chassi-ne-grad"
                  x1="75"
                  y1="14"
                  x2="75"
                  y2="136"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#FF5252" />
                  <stop offset="55%" stopColor="#EF4444" />
                  <stop offset="100%" stopColor="#B91C1C" />
                </linearGradient>
              </defs>
              <g transform="translate(0, 7)">
                <rect x="20" y="44" width="110" height="20" rx="8" fill="#7F1D1D" />
                <rect x="20" y="86" width="110" height="20" rx="8" fill="#7F1D1D" />
                <line
                  x1="98"
                  y1="18"
                  x2="52"
                  y2="132"
                  stroke="#7F1D1D"
                  strokeWidth="20"
                  strokeLinecap="round"
                />
              </g>
              <rect x="20" y="44" width="110" height="20" rx="8" fill="url(#chassi-ne-grad)" />
              <rect x="20" y="86" width="110" height="20" rx="8" fill="url(#chassi-ne-grad)" />
              <line
                x1="98"
                y1="18"
                x2="52"
                y2="132"
                stroke="#991B1B"
                strokeWidth="23"
                strokeLinecap="round"
              />
              <line
                x1="98"
                y1="18"
                x2="52"
                y2="132"
                stroke="url(#chassi-ne-grad)"
                strokeWidth="18"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </>
      ) : null}
    </div>
  );
};

const RenderizadorCenaCtaFechamento: React.FC<{
  frame: number;
  cena: CenaCtaFechamentoConfig;
  palcos: PalcosConfig;
}> = ({frame, cena, palcos}) => {
  const {largura, splitY, safeZoneTopo} = CHASSI_DIMENSOES;
  const tema = palcos.cta_escuro;
  const presets = MOVIMENTOS_V6_PRESETS;
  const chegada = calcularChegadaVertical(frame, cena.inicio, presets.chegadaVerticalPilula);
  const pulso = calcularPulsoSuave(frame, cena.inicio + 6, 0.24, 0.035);

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: largura,
        height: splitY,
        paddingTop: safeZoneTopo.yMin,
        paddingBottom: splitY - safeZoneTopo.yMax,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 28,
      }}
    >
      <div
        style={{
          fontFamily: CHASSI_FONT_ANTON,
          fontSize: 88,
          lineHeight: 1.02,
          color: tema.textoPrincipalCor,
          textAlign: 'center',
          textTransform: 'uppercase',
          opacity: chegada.opacity,
          transform: `translateY(${chegada.y}px)`,
        }}
      >
        <TextoContornado texto={cena.titulo} fontSize={88} />
      </div>

      {cena.objetoSrc ? (
        <Img
          src={staticFile(cena.objetoSrc)}
          style={{
            width: 360,
            height: 200,
            objectFit: 'contain',
            filter: 'drop-shadow(0 18px 28px rgba(0, 0, 0, 0.65))',
          }}
        />
      ) : null}

      <div
        style={{
          padding: '22px 54px',
          borderRadius: 999,
          background: tema.botaoLaranja.gradiente,
          border: tema.botaoLaranja.borda,
          boxShadow: tema.botaoLaranja.sombraGlow,
          color: tema.botaoLaranja.corTexto,
          fontFamily: CHASSI_FONT_ANTON,
          fontSize: 44,
          letterSpacing: 1.8,
          textTransform: 'uppercase',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 14,
          transform: `scale(${pulso})`,
        }}
      >
        <span>{cena.textoBotao}</span>
        {cena.seta ? <span>{cena.seta}</span> : null}
      </div>

      {cena.subtitulo ? (
        <div
          style={{
            fontFamily: CHASSI_FONT_INTER,
            fontSize: 26,
            fontWeight: 700,
            color: tema.subtituloCor,
            letterSpacing: 1,
            textTransform: 'uppercase',
          }}
        >
          {cena.subtitulo}
        </div>
      ) : null}
    </div>
  );
};

// ============================================================================
// BARRA RAIO-X GLOBAL (TEXTO >= 30 PX NA DIVISÓRIA 50/50)
// ============================================================================

const BarraRaioXGlobal: React.FC<{
  frame: number;
  duracaoTotalFrames: number;
  palcos: PalcosConfig;
  topPx?: number;
}> = ({frame, duracaoTotalFrames, palcos, topPx = CHASSI_DIMENSOES.splitY}) => {
  const tokens = palcos.barraRaioX;
  const presets = MOVIMENTOS_V6_PRESETS;
  const pct = interpolate(
    frame,
    [0, Math.max(1, duracaoTotalFrames - 1)],
    [0, 100],
    CHASSI_CLAMP,
  );
  const pctTexto = Math.round(pct);
  const brilhoPonto = calcularPulsoSuave(
    frame,
    0,
    presets.pulsoSuavePadrao.pontoBarraRaioX.freq,
    presets.pulsoSuavePadrao.pontoBarraRaioX.amp * 0.5,
    presets.pulsoSuavePadrao.pontoBarraRaioX.base + 0.3,
  );

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: topPx,
        transform: 'translateY(-50%)',
        width: CHASSI_DIMENSOES.largura,
        height: 56,
        backgroundColor: tokens.fundo,
        borderTop: tokens.borda,
        borderBottom: tokens.borda,
        boxShadow: tokens.sombra,
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 35,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: `${pct}%`,
          minWidth: pct > 0 ? 8 : 0,
          background: tokens.preenchimentoGradiente,
          boxShadow: '0 0 18px rgba(56, 189, 248, 0.48)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: 0,
            bottom: 0,
            width: 3.5,
            backgroundColor: tokens.fileteCor,
            boxShadow: tokens.fileteGlow,
          }}
        />
      </div>

      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '5px 26px',
          borderRadius: 999,
          backgroundColor: tokens.capsulaFundo,
          border: tokens.capsulaBorda,
          boxShadow: '0 3px 12px rgba(0, 0, 0, 0.6)',
          color: tokens.capsulaTexto,
          fontFamily: CHASSI_FONT_INTER,
          fontSize: Math.max(30, tokens.fontSizeMinPx),
          fontWeight: 800,
          lineHeight: 1.08,
          letterSpacing: 2.2,
          fontVariantNumeric: 'tabular-nums',
          whiteSpace: 'nowrap',
        }}
      >
        <span
          style={{
            width: 11,
            height: 11,
            borderRadius: '50%',
            backgroundColor: tokens.pontoCor,
            opacity: brilhoPonto,
            boxShadow: `0 0 12px rgba(56, 189, 248, ${brilhoPonto})`,
            flexShrink: 0,
          }}
        />
        <span>RAIO-X | {pctTexto}%</span>
      </div>
    </div>
  );
};

// ============================================================================
// METADE INFERIOR + CORTINA RAIO-X NATIVA (SOBE TELA CHEIA EM 10F E VOLTA P/ CTA)
// ============================================================================

const MetadeInferiorReal: React.FC<{
  frame: number;
  takes: readonly TakeInferiorSegmento[];
}> = ({frame, takes}) => {
  const {largura, altura, splitY} = CHASSI_DIMENSOES;
  const pushIn = (inicio: number, fim: number, maxDelta = 0.04): number => {
    const t = interpolate(frame, [inicio, fim], [0, 1], CHASSI_CLAMP);
    return 1 + maxDelta * t + Math.sin(frame * 0.03) * 0.005;
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: splitY,
        width: largura,
        height: altura - splitY,
        overflow: 'hidden',
        backgroundColor: '#070D1F',
      }}
    >
      {takes.map((take, idx) => {
        const duracao = Math.max(1, take.fim - take.inicio);
        if (take.tipo === 'imagem') {
          if (frame < take.inicio || frame >= take.fim) return null;
          return (
            <Img
              key={`take-img-${idx}`}
              src={staticFile(take.src)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: take.objectPosition,
                transform: `scale(${pushIn(take.inicio, take.fim, take.pushInMax ?? 0.04)})`,
                transformOrigin: '50% 50%',
              }}
            />
          );
        }
        return (
          <Sequence key={`take-vid-${idx}`} from={take.inicio} durationInFrames={duracao}>
            <Loop durationInFrames={take.loopFrames ?? 90}>
              <OffthreadVideo
                src={staticFile(take.src)}
                muted
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: take.objectPosition,
                  transform: `scale(${pushIn(take.inicio, take.fim, take.pushInMax ?? 0.04)})`,
                  transformOrigin: '50% 50%',
                }}
              />
            </Loop>
          </Sequence>
        );
      })}

      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(180deg, rgba(7, 13, 31, 0.30) 0%, transparent 18%, transparent 100%)',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};

const CortinaRaioXOverlay: React.FC<{
  frame: number;
  config: CortinaRaioXConfig;
}> = ({frame, config}) => {
  const {largura, altura, splitY, safeZoneTopo} = CHASSI_DIMENSOES;
  const estado = calcularCortinaRaioX(
    frame,
    config.inicio,
    config.fim,
    splitY,
    altura,
    config.duracaoSubida,
    config.duracaoDescida,
  );
  if (!estado.ativa) return null;

  const etiquetasVisiveis = config.etiquetas.slice(0, 2);
  const local = frame - config.inicio;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: estado.topPx,
        width: largura,
        height: estado.heightPx,
        overflow: 'hidden',
        backgroundColor: '#050912',
        zIndex: 28,
        boxShadow: '0 -12px 36px rgba(56, 189, 248, 0.32)',
      }}
    >
      <Sequence
        from={config.inicio}
        durationInFrames={Math.max(1, config.fim - config.inicio)}
      >
        <Loop durationInFrames={config.videoLoopFrames ?? 90}>
          <OffthreadVideo
            src={staticFile(config.videoSrc)}
            muted
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: config.videoObjectPosition ?? 'center 45%',
            }}
          />
        </Loop>
      </Sequence>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(180deg, rgba(5, 9, 18, 0.48) 0%, transparent 24%, transparent 78%, rgba(5, 9, 18, 0.45) 100%)',
          pointerEvents: 'none',
        }}
      />

      {config.seloSuperior ? (
        <div
          style={{
            position: 'absolute',
            left: safeZoneTopo.xMin,
            top: safeZoneTopo.yMin - 60,
            padding: '10px 24px',
            borderRadius: 999,
            backgroundColor: 'rgba(7, 13, 31, 0.88)',
            border: '2px solid rgba(56, 189, 248, 0.65)',
            color: '#E0F2FE',
            fontFamily: CHASSI_FONT_INTER,
            fontSize: 26,
            fontWeight: 800,
            letterSpacing: 2,
            opacity: estado.conteudoOpacity,
          }}
        >
          {config.seloSuperior}
        </div>
      ) : null}

      {etiquetasVisiveis.map((tag, idx) => {
        const delay = tag.delayFrames ?? 8 + idx * 8;
        const chegada = calcularChegadaVertical(
          local,
          delay,
          MOVIMENTOS_V6_PRESETS.chegadaTagElevacao,
        );
        const clampedX = Math.max(
          safeZoneTopo.xMin,
          Math.min(safeZoneTopo.xMax - 240, tag.x),
        );
        const clampedY = Math.max(safeZoneTopo.yMin, Math.min(1500, tag.y));

        return (
          <div
            key={`cortina-tag-${idx}`}
            style={{
              position: 'absolute',
              left: clampedX,
              top: clampedY,
              padding: '12px 26px',
              borderRadius: 18,
              backgroundColor: 'rgba(10, 15, 26, 0.88)',
              border: `2px solid ${tag.corDestaque ?? '#38BDF8'}`,
              boxShadow: '0 14px 30px rgba(0, 0, 0, 0.48)',
              opacity: estado.conteudoOpacity * chegada.opacity,
              transform: `translateY(${chegada.y}px)`,
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
            }}
          >
            <span
              style={{
                fontFamily: CHASSI_FONT_ANTON,
                fontSize: 40,
                lineHeight: 1.04,
                color: '#FFFFFF',
                letterSpacing: 1,
                whiteSpace: 'nowrap',
              }}
            >
              {tag.texto}
            </span>
            {tag.subtexto ? (
              <span
                style={{
                  fontFamily: CHASSI_FONT_INTER,
                  fontSize: 22,
                  fontWeight: 700,
                  color: tag.corDestaque ?? '#38BDF8',
                  whiteSpace: 'nowrap',
                }}
              >
                {tag.subtexto}
              </span>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

// ============================================================================
// FLASHES DE PICO E CORTE
// ============================================================================

const FlashOverlayChassi: React.FC<{
  frame: number;
  flashes: readonly FlashEvento[];
  palcoAtivo: NomePalco;
}> = ({frame, flashes, palcoAtivo}) => {
  let maxOp = 0;
  let corHex = '#FFFFFF';
  for (const fl of flashes) {
    if (fl.apenasPalcoEscuro && palcoAtivo === 'palco_claro') continue;
    if (frame >= fl.inicio && frame <= fl.fim) {
      const meio = Math.min(fl.fim, fl.inicio + 1);
      const op =
        fl.inicio === fl.fim - 1
          ? frame === fl.inicio
            ? fl.pico
            : fl.pico * 0.48
          : interpolate(frame, [fl.inicio, meio, fl.fim], [fl.pico, fl.pico * 0.48, 0], CHASSI_CLAMP);
      if (op > maxOp) {
        maxOp = op;
        corHex = fl.cor === 'vermelho' ? '#EF4444' : '#FFFFFF';
      }
    }
  }
  if (maxOp <= 0.005) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: CHASSI_DIMENSOES.largura,
        height: CHASSI_DIMENSOES.splitY,
        backgroundColor: corHex,
        opacity: maxOp,
        pointerEvents: 'none',
        zIndex: 25,
      }}
    />
  );
};

// ============================================================================
// COMPONENTE PRINCIPAL TRANCADO — ChassiRaioX
// ============================================================================

export type ChassiRaioXProps = {
  config: ProdutoVideoConfig;
  palcoTema?: PalcoTema;
};

const renderizarCena = (
  frame: number,
  cena: CenaConfig,
  palcos: PalcosConfig,
): React.ReactNode => {
  switch (cena.tipo) {
    case 'gancho_display':
      return (
        <RenderizadorCenaGanchoDisplay key={cena.id} frame={frame} cena={cena} palcos={palcos} />
      );
    case 'objeto_mira':
      return (
        <RenderizadorCenaObjetoMira key={cena.id} frame={frame} cena={cena} palcos={palcos} />
      );
    case 'medidor_progresso':
      return (
        <RenderizadorCenaMedidorProgresso key={cena.id} frame={frame} cena={cena} palcos={palcos} />
      );
    case 'confronto_duplo':
      return (
        <RenderizadorCenaConfrontoDuplo key={cena.id} frame={frame} cena={cena} palcos={palcos} />
      );
    case 'cta_fechamento':
      return (
        <RenderizadorCenaCtaFechamento key={cena.id} frame={frame} cena={cena} palcos={palcos} />
      );
  }
};

export const ChassiRaioX: React.FC<ChassiRaioXProps> = ({config, palcoTema}) => {
  const frame = useCurrentFrame();
  const {largura, splitY} = CHASSI_DIMENSOES;
  const palcos = obterPalcosTema(palcoTema ?? config.palcoTema ?? 'claroColorido');
  const shake = calcularTremorPico(frame, config.picosTremor);

  const cortinaCfg = config.cortinaTransicao;
  const cortinaFim = cortinaCfg ? cortinaCfg.inicio + cortinaCfg.duracao : 0;
  const cortina = cortinaCfg
    ? calcularCortinaTransicao(frame, cortinaCfg.inicio, cortinaCfg.duracao)
    : {progresso: 1, clipPath: 'inset(100% 0 0 0)'};

  const cenaAtiva =
    config.cenas.find((c) => frame >= c.inicio && frame < c.fim) ??
    config.cenas[config.cenas.length - 1];
  const palcoAtivo: NomePalco = cenaAtiva?.palco ?? 'palco_claro';

  // Cena revelada por baixo durante a cortina do gancho -> 50/50
  const emCortinaInicial =
    cortinaCfg !== undefined && frame >= cortinaCfg.inicio && frame < cortinaFim;
  const cenaGancho = config.cenas[0];
  const cenaPosCortina = config.cenas.find((c) => c.inicio >= cortinaFim) ?? config.cenas[1];

  const palcoFundoBase =
    palcoAtivo === 'gancho_escuro'
      ? palcos.gancho_escuro.fundoBase
      : palcoAtivo === 'cta_escuro'
        ? palcos.cta_escuro.fundoBase
        : palcos.palco_claro.fundoBase;

  // Cortina RAIO-X opcional (subida p/ tela cheia e descida p/ 50/50 no CTA)
  const estadoRaioX = config.cortinaRaioX
    ? calcularCortinaRaioX(
        frame,
        config.cortinaRaioX.inicio,
        config.cortinaRaioX.fim,
        splitY,
        CHASSI_DIMENSOES.altura,
        config.cortinaRaioX.duracaoSubida,
        config.cortinaRaioX.duracaoDescida,
      )
    : null;

  const barraTopPx =
    estadoRaioX && estadoRaioX.ativa
      ? Math.max(28, estadoRaioX.topPx)
      : splitY;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: palcoFundoBase,
        overflow: 'hidden',
      }}
    >
      <style>
        {`@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-Regular.ttf')}') format('truetype'); font-weight: 400;}` +
          `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-SemiBold.ttf')}') format('truetype'); font-weight: 600;}` +
          `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-ExtraBold.ttf')}') format('truetype'); font-weight: 800;}`}
      </style>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate3d(${shake.x}px, ${shake.y}px, 0) rotate(${shake.rot}deg) scale(${shake.scale})`,
          transformOrigin: '50% 50%',
        }}
      >
        {/* Metade Superior (y = 0..960) */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: largura,
            height: splitY,
            overflow: 'hidden',
          }}
        >
          {/* Palco de fundo por cena (com pré-iluminação durante cortina inicial) */}
          {emCortinaInicial && cenaPosCortina?.palco === 'palco_claro' ? (
            <PalcoClaroVivo
              frame={frame}
              palcos={palcos}
              cenas={config.cenas}
              semanticaTimeline={config.semanticaTimeline}
              glowYKeyframes={config.glowYKeyframes}
            />
          ) : palcoAtivo === 'palco_claro' ? (
            <PalcoClaroVivo
              frame={frame}
              palcos={palcos}
              cenas={config.cenas}
              semanticaTimeline={config.semanticaTimeline}
              glowYKeyframes={config.glowYKeyframes}
            />
          ) : palcoAtivo === 'cta_escuro' ? (
            <PalcoCtaEscuro palcos={palcos} />
          ) : null}

          {/* Conteúdo das cenas além do gancho */}
          {config.cenas.slice(1).map((cena) => {
            if (frame < cena.inicio || frame >= cena.fim) return null;
            return renderizarCena(frame, cena, palcos);
          })}

          {/* Cena 1 (Gancho Escuro) com cortina de cima para baixo */}
          {cenaGancho && frame < cenaGancho.fim ? (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                clipPath: emCortinaInicial ? cortina.clipPath : undefined,
                WebkitClipPath: emCortinaInicial ? cortina.clipPath : undefined,
                zIndex: 15,
              }}
            >
              {cenaGancho.palco === 'gancho_escuro' ? (
                <PalcoGanchoEscuro frame={frame} palcos={palcos} />
              ) : cenaGancho.palco === 'cta_escuro' ? (
                <PalcoCtaEscuro palcos={palcos} />
              ) : (
                <PalcoClaroVivo
                  frame={frame}
                  palcos={palcos}
                  cenas={config.cenas}
                  semanticaTimeline={config.semanticaTimeline}
                  glowYKeyframes={config.glowYKeyframes}
                />
              )}
              {renderizarCena(frame, cenaGancho, palcos)}
            </div>
          ) : null}

          {/* Filete luminoso acompanhando a borda da cortina */}
          {emCortinaInicial ? (
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: cortina.progresso * splitY - 2,
                width: largura,
                height: 4,
                background:
                  'linear-gradient(90deg, rgba(56,189,248,0.3) 0%, #E0F2FE 50%, rgba(56,189,248,0.3) 100%)',
                boxShadow: '0 0 18px rgba(56, 189, 248, 0.75)',
                zIndex: 16,
                pointerEvents: 'none',
              }}
            />
          ) : null}

          <FlashOverlayChassi frame={frame} flashes={config.flashes} palcoAtivo={palcoAtivo} />
        </div>

        {/* Metade Inferior Real */}
        <MetadeInferiorReal frame={frame} takes={config.takesInferiores} />

        {/* Cortina RAIO-X nativa (tela cheia em 10 frames com 1-2 etiquetas e retorno p/ 50/50) */}
        {config.cortinaRaioX ? (
          <CortinaRaioXOverlay frame={frame} config={config.cortinaRaioX} />
        ) : null}

        {/* Barra RAIO-X Global */}
        <BarraRaioXGlobal
          frame={frame}
          duracaoTotalFrames={config.duracaoTotalFrames}
          palcos={palcos}
          topPx={barraTopPx}
        />
      </div>

      {/* Ticks do display */}
      {config.ticksDisplay
        ? config.ticksDisplay.frames.map((fTick) => (
            <Sequence
              key={`tick-${fTick}`}
              from={fTick}
              durationInFrames={config.ticksDisplay!.duracao}
            >
              <Audio
                src={staticFile(config.ticksDisplay!.arquivo)}
                volume={config.ticksDisplay!.volume}
              />
            </Sequence>
          ))
        : null}

      {/* Eventos SFX CC0 */}
      {config.sfx.map((ev, idx) => (
        <Sequence key={`sfx-${ev.frame}-${idx}`} from={ev.frame} durationInFrames={ev.duracao}>
          <Audio src={staticFile(ev.arquivo)} volume={ev.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
