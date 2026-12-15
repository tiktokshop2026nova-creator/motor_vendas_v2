import React from 'react';
import {ALL_FORMATS, Input, UrlSource} from 'mediabunny';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Loop,
  OffthreadVideo,
  Sequence,
  cancelRender,
  continueRender,
  delayRender,
  interpolate,
  interpolateColors,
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

const {fontFamily: CHASSI_ANTON_LOADED} = loadAnton('normal', {
  weights: ['400'],
  subsets: ['latin'],
});

const CHASSI_FONT_ANTON = `'${CHASSI_ANTON_LOADED}', 'Arial Narrow', Impact, sans-serif`;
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

export const CHASSI_PLAYBACK_RATE_MIN = 0.85;
export const CHASSI_PLAYBACK_RATE_MAX = 1.15;

export interface TakeInferiorSegmento {
  readonly inicio: number;
  readonly fim: number;
  readonly tipo: 'imagem' | 'video';
  readonly src: string;
  readonly objectPosition: string;
  readonly loopFrames?: number;
  readonly pushInMax?: number;
  readonly startFrom?: number;
  readonly endAt?: number;
  readonly playbackRate?: number;
  readonly duracaoRealSeg?: number;
  readonly continuo?: boolean;
  /** Quando true, este segmento ignora `filtroTakesInferiores` (ramo !preservarLegado). */
  readonly semFiltro?: boolean;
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
    readonly simbolo?: string;
    readonly frameInicio: number;
    readonly framePulsoInicio: number;
    readonly x: number;
    readonly y: number;
    readonly tamanho?: number;
  };
}

export interface DiaSemanaAcumuloConfig {
  readonly rotulo: string;
  readonly frameAtivacao: number;
  readonly alturaPct: number;
  readonly cor: string;
  readonly estourarVermelho?: boolean;
}

export interface CenaSemanaAcumuloConfig {
  readonly id: string;
  readonly tipo: 'semana_acumulo';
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
  readonly frameImpactoFinal: number;
  readonly dias: readonly DiaSemanaAcumuloConfig[];
}

export interface CenaDoisTemposFocoConfig {
  readonly id: string;
  readonly tipo: 'dois_tempos_foco';
  readonly inicio: number;
  readonly fim: number;
  readonly palco: NomePalco;
  readonly seloEsquerdo?: string;
  readonly seloDireito?: string;
  readonly rotuloDado?: string;
  readonly mostrarBarraBateria?: boolean;
  readonly tempo1: {
    readonly inicio: number;
    readonly fim: number;
    readonly tituloLinha1: string;
    readonly tituloLinha2?: string;
    readonly fontSize?: number;
    readonly top?: number;
    readonly src: string;
    readonly tamanho?: number;
    readonly seloEsquerdo?: string;
    readonly mostrarBarraBateria?: boolean;
  };
  readonly tempo2: {
    readonly inicio: number;
    readonly fim: number;
    readonly frameTrava: number;
    readonly tituloLinha1: string;
    readonly tituloDestaque?: string;
    readonly fontSize?: number;
    readonly top?: number;
    readonly src: string;
    readonly tamanho?: number;
    readonly valorExato?: number;
    readonly valorInicial?: number;
    readonly sufixo?: string;
    readonly unidade?: string;
    readonly seloDireito?: string;
    readonly rotuloDado?: string;
  };
}

export interface CenaCtaFechamentoConfig {
  readonly id: string;
  readonly tipo: 'cta_fechamento';
  readonly inicio: number;
  readonly fim: number;
  readonly palco: 'cta_escuro';
  readonly variante?: 'completo' | 'fechamento_conteudo' | 'cta_puro';
  readonly seloSuperior?: string;
  readonly titulo: string;
  readonly tituloDestaque?: string;
  readonly subtitulo?: string;
  readonly objetoSrc?: string;
  readonly seloBloqueioOlho?: boolean;
  readonly textoBotao?: string;
  readonly seta?: string;
  readonly exibirSeta?: boolean;
}

export type CenaConfig = (
  | CenaGanchoDisplayConfig
  | CenaObjetoMiraConfig
  | CenaMedidorProgressoConfig
  | CenaConfrontoDuploConfig
  | CenaSemanaAcumuloConfig
  | CenaDoisTemposFocoConfig
  | CenaCtaFechamentoConfig
) & {
  readonly audioSrc?: string;
  readonly audioDuracaoSeg?: number;
};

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
  readonly barraYFinal?: number;
  readonly duracaoDescidaBarra?: number;
  readonly videoSrc: string;
  readonly videoLoopFrames?: number;
  readonly videoObjectPosition?: string;
  readonly videoStartFrom?: number;
  readonly videoEndAt?: number;
  readonly videoPlaybackRate?: number;
  readonly videoDuracaoRealSeg?: number;
  readonly videoSegmentos?: readonly TakeInferiorSegmento[];
  readonly etiquetas: readonly CortinaRaioXEtiqueta[];
  readonly seloSuperior?: string;
}

export interface ProdutoVideoConfig {
  readonly id: string;
  readonly nomeProduto: string;
  readonly palcoTema?: PalcoTema;
  readonly efeitoAbertura?: 'nenhum' | 'tremor_impacto';
  readonly audio?: string;
  readonly audioVolume?: number;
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
  readonly filtroTakesInferiores?: string;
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
    <span
      style={{
        position: 'relative',
        display: 'inline-block',
        whiteSpace: 'nowrap',
        fontFamily: CHASSI_FONT_ANTON,
        fontWeight: 400,
      }}
    >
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
          fontFamily: CHASSI_FONT_ANTON,
          fontWeight: 400,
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
        fontFamily: CHASSI_FONT_ANTON,
        fontWeight: 400,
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
// TRAVA DE PADRÃO: CAIXA CENTRAL FIXA PARA PNGS + CHECAGEM DE ARQUIVOS PNG
// ============================================================================

export const CHASSI_CAIXA_PNG_PADRAO = {
  largura: 780,
  altura: 450,
} as const;

/**
 * Caixa central de tamanho fixo para PNGs no chassi.
 * Garante leitura grande no celular sem distorcer a proporção do recorte.
 */
const CaixaCentralPngChassi: React.FC<{
  src: string;
  largura?: number;
  altura?: number;
  style?: React.CSSProperties;
  imgStyle?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({
  src,
  largura = CHASSI_CAIXA_PNG_PADRAO.largura,
  altura = CHASSI_CAIXA_PNG_PADRAO.altura,
  style,
  imgStyle,
  children,
}) => (
  <div
    style={{
      width: largura,
      height: altura,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      flexShrink: 0,
      ...style,
    }}
  >
    <Img
      src={staticFile(src)}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'contain',
        ...imgStyle,
      }}
    />
    {children}
  </div>
);

const extrairPngsEsperados = (config: ProdutoVideoConfig): string[] => {
  const candidatos: string[] = [];
  for (const cena of config.cenas) {
    switch (cena.tipo) {
      case 'objeto_mira':
        candidatos.push(cena.objeto.src);
        break;
      case 'medidor_progresso':
        candidatos.push(cena.medidor.src);
        break;
      case 'confronto_duplo':
        candidatos.push(cena.esquerda.src, cena.direita.src);
        break;
      case 'dois_tempos_foco':
        candidatos.push(cena.tempo1.src, cena.tempo2.src);
        break;
      case 'cta_fechamento':
        if (cena.objetoSrc) candidatos.push(cena.objetoSrc);
        break;
      case 'gancho_display':
      case 'semana_acumulo':
        break;
    }
  }
  return Array.from(
    new Set(candidatos.filter((s) => s.trim().toLowerCase().endsWith('.png'))),
  );
};

const pngVerificacaoCache = new Map<string, Promise<void>>();

const verificarPngNoBundle = (src: string): Promise<void> => {
  const existente = pngVerificacaoCache.get(src);
  if (existente) return existente;

  const promessa = fetch(staticFile(src))
    .then((res) => {
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
    })
    .catch((err) => {
      pngVerificacaoCache.delete(src);
      throw new Error(
        `[ChassiRaioX] PNG esperado não encontrado (${src}): ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
    });

  pngVerificacaoCache.set(src, promessa);
  return promessa;
};

const useChecagemPngsChassi = (config: ProdutoVideoConfig): void => {
  const pngs = React.useMemo(() => extrairPngsEsperados(config), [config]);
  const chave = pngs.join('|');
  const [handle] = React.useState(() =>
    delayRender(`Verificando PNGs do chassi (${config.id})`),
  );

  React.useEffect(() => {
    let ativo = true;
    Promise.all(pngs.map((src) => verificarPngNoBundle(src)))
      .then(() => {
        if (ativo) continueRender(handle);
      })
      .catch((err) => {
        if (ativo) {
          cancelRender(
            err instanceof Error
              ? err
              : new Error(`[ChassiRaioX] Falha ao validar PNGs: ${String(err)}`),
          );
        }
      });
    return () => {
      ativo = false;
    };
  }, [chave, handle, pngs]);
};

// ============================================================================
// BLINDAGEM DE TEMPO E PLAYBACK DO CHASSI (ÁUDIO REAL + CORTES SEM CONGELAMENTO)
// ============================================================================

const audioDuracaoCache = new Map<string, Promise<number | undefined>>();
const videoDuracaoCache = new Map<string, Promise<number | undefined>>();

const limitarPlaybackRateChassi = (rate: number): number =>
  Math.max(CHASSI_PLAYBACK_RATE_MIN, Math.min(CHASSI_PLAYBACK_RATE_MAX, rate));

const lerDuracaoAudioTagFallback = (url: string): Promise<number | undefined> =>
  new Promise((resolve) => {
    if (typeof document === 'undefined') {
      resolve(undefined);
      return;
    }
    const audio = document.createElement('audio');
    audio.preload = 'metadata';
    const limpar = () => {
      audio.removeEventListener('loadedmetadata', onOk);
      audio.removeEventListener('error', onErr);
      audio.remove();
    };
    const onOk = () => {
      const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : undefined;
      limpar();
      resolve(dur);
    };
    const onErr = () => {
      limpar();
      resolve(undefined);
    };
    audio.addEventListener('loadedmetadata', onOk, {once: true});
    audio.addEventListener('error', onErr, {once: true});
    audio.src = url;
  });

const obterDuracaoMidiaReal = (
  src: string,
  tipo: 'audio' | 'video',
): Promise<number | undefined> => {
  const cache = tipo === 'audio' ? audioDuracaoCache : videoDuracaoCache;
  const existente = cache.get(src);
  if (existente) return existente;

  const promessa = (async (): Promise<number | undefined> => {
    const url = staticFile(src);
    let input: Input | null = null;
    try {
      input = new Input({
        formats: ALL_FORMATS,
        source: new UrlSource(url),
      });
      if (tipo === 'video') {
        const track = await input.getPrimaryVideoTrack();
        const dur = track ? await track.computeDuration() : await input.computeDuration();
        if (Number.isFinite(dur) && dur > 0) return dur;
      } else {
        const track = await input.getPrimaryAudioTrack();
        const dur = track ? await track.computeDuration() : await input.computeDuration();
        if (Number.isFinite(dur) && dur > 0) return dur;
      }
    } catch {
      // Fallback abaixo caso o container não seja parseado via UrlSource
    } finally {
      try {
        input?.dispose();
      } catch {
        // Ignora erro ao descartar handle
      }
    }
    if (tipo === 'audio') {
      return lerDuracaoAudioTagFallback(url);
    }
    return undefined;
  })();

  cache.set(src, promessa);
  return promessa;
};

export interface AjusteVideoCenaParams {
  readonly duracaoCenaFrames: number;
  readonly fps: number;
  readonly videoDuracaoSeg?: number;
  readonly startFrom?: number;
  readonly endAt?: number;
  readonly playbackRate?: number;
  readonly loopFrames?: number;
}

export interface AjusteVideoCenaResultado {
  readonly startFrom: number;
  readonly endAt: number | undefined;
  readonly playbackRate: number;
  readonly usarLoop: boolean;
  readonly loopFrames: number;
}

/**
 * Garante preenchimento de 100% dos frames da cena na metade inferior ou overlay Raio-X:
 * - Limita playbackRate estritamente entre 0.85 e 1.15.
 * - Ajusta playbackRate suave ou loop seguro quando o clipe é menor que a cena,
 *   proibindo qualquer congelamento no último frame.
 */
export const calcularAjusteVideoParaCena = (
  params: AjusteVideoCenaParams,
): AjusteVideoCenaResultado => {
  const durCena = Math.max(1, Math.round(params.duracaoCenaFrames));
  const fps = Math.max(1, params.fps || CHASSI_DIMENSOES.fpsPadrao);
  const videoDur = params.videoDuracaoSeg;

  if (videoDur === undefined || !Number.isFinite(videoDur) || videoDur <= 0) {
    const rate = limitarPlaybackRateChassi(params.playbackRate ?? 1.0);
    return {
      startFrom: Math.max(0, Math.round(params.startFrom ?? 0)),
      endAt: params.endAt,
      playbackRate: rate,
      usarLoop: params.loopFrames !== undefined,
      loopFrames: Math.max(1, Math.round(params.loopFrames ?? durCena)),
    };
  }

  const totalSourceFrames = Math.max(2, Math.floor(videoDur * fps));
  const safeMaxSourceFrame = totalSourceFrames - 1;
  let startFrom = Math.max(0, Math.round(params.startFrom ?? 0));
  if (startFrom >= safeMaxSourceFrame) {
    startFrom = startFrom % Math.max(1, safeMaxSourceFrame - 1);
  }
  const endBound =
    params.endAt !== undefined
      ? Math.min(safeMaxSourceFrame, Math.max(startFrom + 1, Math.round(params.endAt)))
      : safeMaxSourceFrame;
  let availableFrames = Math.max(1, endBound - startFrom);

  const requestedRate =
    params.playbackRate !== undefined ? limitarPlaybackRateChassi(params.playbackRate) : undefined;

  // Caso 1: Já existe uma taxa solicitada (limitada a 0.85..1.15) e o trecho cobre 100% da cena.
  if (requestedRate !== undefined && durCena * requestedRate <= availableFrames) {
    return {
      startFrom,
      endAt: params.endAt !== undefined ? endBound : undefined,
      playbackRate: requestedRate,
      usarLoop: false,
      loopFrames: durCena,
    };
  }

  // Caso 2: Sem taxa forçada e o trecho cobre ou se ajusta suavemente (0.85..1.15) para preencher 100%.
  if (requestedRate === undefined && availableFrames >= durCena) {
    const rate =
      availableFrames <= durCena * CHASSI_PLAYBACK_RATE_MAX
        ? limitarPlaybackRateChassi(availableFrames / durCena)
        : 1.0;
    return {
      startFrom,
      endAt: params.endAt !== undefined ? endBound : undefined,
      playbackRate: rate,
      usarLoop: false,
      loopFrames: durCena,
    };
  }

  // Caso 3: Trecho levemente menor que a cena (entre 85% e 100%) -> reduz playbackRate suave até 0.85.
  if (availableFrames >= durCena * CHASSI_PLAYBACK_RATE_MIN) {
    const rate = limitarPlaybackRateChassi(availableFrames / durCena);
    return {
      startFrom,
      endAt: params.endAt !== undefined ? endBound : undefined,
      playbackRate: rate,
      usarLoop: false,
      loopFrames: durCena,
    };
  }

  // Caso 4: startFrom avançado deixou menos frames que o necessário, mas o vídeo bruto tem frames antes.
  if (startFrom > 0 && safeMaxSourceFrame >= Math.ceil(durCena * CHASSI_PLAYBACK_RATE_MIN)) {
    const neededAtMin = Math.ceil(durCena * CHASSI_PLAYBACK_RATE_MIN);
    startFrom = Math.max(0, endBound - neededAtMin);
    availableFrames = Math.max(1, endBound - startFrom);
    const rate = limitarPlaybackRateChassi(availableFrames / durCena);
    return {
      startFrom,
      endAt: params.endAt !== undefined ? endBound : undefined,
      playbackRate: rate,
      usarLoop: false,
      loopFrames: durCena,
    };
  }

  // Caso 5: Vídeo completo é menor que 0.85 * durCena -> estica para 0.85 e faz loop estritamente antes do último frame.
  const rate = requestedRate ?? CHASSI_PLAYBACK_RATE_MIN;
  const maxSafeLoop = Math.max(1, Math.floor((availableFrames - 0.5) / rate));
  const loopFrames =
    params.loopFrames !== undefined ? Math.max(1, Math.min(params.loopFrames, maxSafeLoop)) : maxSafeLoop;

  return {
    startFrom,
    endAt: params.endAt !== undefined ? endBound : undefined,
    playbackRate: rate,
    usarLoop: true,
    loopFrames,
  };
};

interface MidiaMetadataChassi {
  readonly audioDuracaoSeg?: number;
  readonly cenaAudioDuracoesSeg: ReadonlyMap<string, number>;
  readonly videoDuracoesSeg: ReadonlyMap<string, number>;
}

const extrairFontesMidia = (config: ProdutoVideoConfig) => {
  const videos = new Set<string>();
  for (const take of config.takesInferiores) {
    if (take.tipo === 'video' && take.src) videos.add(take.src);
  }
  if (config.cortinaRaioX) {
    if (config.cortinaRaioX.videoSrc) videos.add(config.cortinaRaioX.videoSrc);
    for (const seg of config.cortinaRaioX.videoSegmentos ?? []) {
      if (seg.tipo === 'video' && seg.src) videos.add(seg.src);
    }
  }
  const cenaAudios = config.cenas
    .filter((c) => Boolean(c.audioSrc))
    .map((c) => ({id: c.id, src: c.audioSrc!}));
  return {
    videos: Array.from(videos),
    cenaAudios,
  };
};

const useMidiaMetadataChassi = (config: ProdutoVideoConfig): MidiaMetadataChassi => {
  const {videos, cenaAudios} = React.useMemo(() => extrairFontesMidia(config), [config]);
  const chave = `${config.audio ?? ''}|${videos.join('|')}|${cenaAudios
    .map((a) => `${a.id}:${a.src}`)
    .join('|')}`;
  const [estado, setEstado] = React.useState<MidiaMetadataChassi>({
    audioDuracaoSeg: undefined,
    cenaAudioDuracoesSeg: new Map(),
    videoDuracoesSeg: new Map(),
  });
  const [handle] = React.useState(() =>
    delayRender(`Carregando metadados de mídia do chassi (${config.id})`),
  );

  React.useEffect(() => {
    let ativo = true;
    Promise.all([
      config.audio ? obterDuracaoMidiaReal(config.audio, 'audio') : Promise.resolve(undefined),
      Promise.all(
        videos.map(async (src) => [src, await obterDuracaoMidiaReal(src, 'video')] as const),
      ),
      Promise.all(
        cenaAudios.map(
          async (item) => [item.id, await obterDuracaoMidiaReal(item.src, 'audio')] as const,
        ),
      ),
    ])
      .then(([audioDuracaoSeg, videoEntries, cenaAudioEntries]) => {
        if (!ativo) return;
        const videoDuracoesSeg = new Map<string, number>();
        for (const [src, dur] of videoEntries) {
          if (dur !== undefined) videoDuracoesSeg.set(src, dur);
        }
        const cenaAudioDuracoesSeg = new Map<string, number>();
        for (const [id, dur] of cenaAudioEntries) {
          if (dur !== undefined) cenaAudioDuracoesSeg.set(id, dur);
        }
        setEstado({audioDuracaoSeg, cenaAudioDuracoesSeg, videoDuracoesSeg});
        continueRender(handle);
      })
      .catch(() => {
        if (ativo) continueRender(handle);
      });
    return () => {
      ativo = false;
    };
  }, [chave, config.audio, handle, videos, cenaAudios]);

  return estado;
};

const TOLERANCIA_AUDIO_FRAMES = 4;

/**
 * Sincroniza a duração das cenas e dos takes inferiores com a duração real do áudio/narração
 * e fecha eventuais lacunas entre cenas/takes para impedir flash ou tela branca.
 */
export const sincronizarCenasComAudio = (
  config: ProdutoVideoConfig,
  audioDuracaoSeg?: number,
  cenaAudioDuracoesSeg?: ReadonlyMap<string, number>,
): {
  readonly duracaoTotalEfetiva: number;
  readonly cenas: readonly CenaConfig[];
  readonly takesInferiores: readonly TakeInferiorSegmento[];
  readonly cortinaRaioX: CortinaRaioXConfig | undefined;
} => {
  const fps = Math.max(1, config.fps ?? CHASSI_DIMENSOES.fpsPadrao);
  const temAudiosPorCena = config.cenas.some(
    (c) => (cenaAudioDuracoesSeg?.get(c.id) ?? c.audioDuracaoSeg) !== undefined,
  );

  let fatorGlobal = 1;
  let duracaoTotalEfetiva = Math.max(30, config.duracaoTotalFrames);

  if (!temAudiosPorCena && audioDuracaoSeg !== undefined && Number.isFinite(audioDuracaoSeg) && audioDuracaoSeg > 0) {
    const audioFrames = Math.max(30, Math.ceil(audioDuracaoSeg * fps));
    if (Math.abs(audioFrames - config.duracaoTotalFrames) > TOLERANCIA_AUDIO_FRAMES) {
      fatorGlobal = audioFrames / Math.max(1, config.duracaoTotalFrames);
      duracaoTotalEfetiva = audioFrames;
    }
  }

  let cenas: CenaConfig[];
  if (temAudiosPorCena) {
    let cursor = 0;
    cenas = config.cenas.map((cena) => {
      const durSeg = cenaAudioDuracoesSeg?.get(cena.id) ?? cena.audioDuracaoSeg;
      const dur =
        durSeg !== undefined && Number.isFinite(durSeg) && durSeg > 0
          ? Math.max(1, Math.round(durSeg * fps))
          : Math.max(1, cena.fim - cena.inicio);
      const inicio = cursor;
      const fim = cursor + dur;
      cursor = fim;
      return {...cena, inicio, fim};
    });
    duracaoTotalEfetiva = Math.max(30, cursor);
  } else if (fatorGlobal !== 1) {
    cenas = config.cenas.map((cena) => ({
      ...cena,
      inicio: Math.round(cena.inicio * fatorGlobal),
      fim: Math.round(cena.fim * fatorGlobal),
    }));
  } else {
    cenas = config.cenas.map((c) => ({...c}));
  }

  const cortinaRaioX: CortinaRaioXConfig | undefined = config.cortinaRaioX
    ? fatorGlobal !== 1
      ? {
          ...config.cortinaRaioX,
          inicio: Math.round(config.cortinaRaioX.inicio * fatorGlobal),
          fim: Math.round(config.cortinaRaioX.fim * fatorGlobal),
          videoSegmentos: config.cortinaRaioX.videoSegmentos?.map((seg) => ({
            ...seg,
            inicio: Math.round(seg.inicio * fatorGlobal),
            fim: Math.round(seg.fim * fatorGlobal),
          })),
        }
      : config.cortinaRaioX
    : undefined;

  // Garante continuidade sem lacunas entre cenas consecutivas (sem flash entre cenas)
  for (let i = 0; i < cenas.length - 1; i++) {
    const atual = cenas[i];
    const proxima = cenas[i + 1];
    const cobertaPorCortina =
      cortinaRaioX !== undefined &&
      atual.fim >= cortinaRaioX.inicio &&
      proxima.inicio <= cortinaRaioX.fim;
    if (!cobertaPorCortina && atual.fim !== proxima.inicio) {
      cenas[i] = {...atual, fim: Math.max(atual.inicio + 1, proxima.inicio)};
    }
  }
  if (cenas.length > 0 && cenas[cenas.length - 1].fim < duracaoTotalEfetiva) {
    const ultima = cenas[cenas.length - 1];
    cenas[cenas.length - 1] = {...ultima, fim: duracaoTotalEfetiva};
  }

  // Garante takes inferiores cobrindo 100% da timeline sem buracos nem tela vazia
  const takesBase = config.takesInferiores.map((t) =>
    fatorGlobal !== 1
      ? {
          ...t,
          inicio: Math.round(t.inicio * fatorGlobal),
          fim: Math.round(t.fim * fatorGlobal),
        }
      : {...t},
  );
  takesBase.sort((a, b) => a.inicio - b.inicio);
  if (takesBase.length > 0) {
    takesBase[0] = {...takesBase[0], inicio: 0};
    for (let i = 0; i < takesBase.length - 1; i++) {
      const atual = takesBase[i];
      const prox = takesBase[i + 1];
      if (atual.fim < prox.inicio) {
        takesBase[i] = {...atual, fim: prox.inicio};
      } else if (atual.fim > prox.inicio) {
        takesBase[i] = {...atual, fim: Math.max(atual.inicio + 1, prox.inicio)};
      }
    }
    const ultimoIdx = takesBase.length - 1;
    if (takesBase[ultimoIdx].fim < duracaoTotalEfetiva) {
      takesBase[ultimoIdx] = {...takesBase[ultimoIdx], fim: duracaoTotalEfetiva};
    }

    const preservarLegado = config.id === 'balanca_01' || config.id === 'balanca-v6';
    if (!preservarLegado) {
      for (let i = 1; i < takesBase.length; i++) {
        const prev = takesBase[i - 1];
        const curr = takesBase[i];
        if (
          prev.tipo === 'video' &&
          curr.tipo === 'video' &&
          prev.src === curr.src &&
          prev.fim === curr.inicio &&
          (curr.continuo === true || curr.startFrom === undefined)
        ) {
          const prevStart = Math.max(0, Math.round(prev.startFrom ?? 0));
          const prevRate = limitarPlaybackRateChassi(prev.playbackRate ?? 1.0);
          const prevDur = Math.max(1, prev.fim - prev.inicio);
          takesBase[i] = {
            ...curr,
            startFrom: prevStart + Math.round(prevDur * prevRate),
          };
        }
      }
    }
  }

  return {
    duracaoTotalEfetiva,
    cenas,
    takesInferiores: takesBase,
    cortinaRaioX,
  };
};

/**
 * Helper para `calculateMetadata` no Root.tsx: garante que `durationInFrames` da composição
 * acompanhe a duração real do áudio/narração do produto.
 */
export const calcularMetadataChassi = async ({
  props,
}: {
  props: ChassiRaioXProps;
}): Promise<{
  durationInFrames: number;
  fps: number;
  width: number;
  height: number;
}> => {
  const fps = props.config.fps ?? CHASSI_DIMENSOES.fpsPadrao;
  let durationInFrames = Math.max(30, props.config.duracaoTotalFrames);

  try {
    if (props.config.audio) {
      const audioDur = await obterDuracaoMidiaReal(props.config.audio, 'audio');
      if (audioDur !== undefined && Number.isFinite(audioDur) && audioDur > 0) {
        const audioFrames = Math.max(30, Math.ceil(audioDur * fps));
        if (Math.abs(audioFrames - durationInFrames) > TOLERANCIA_AUDIO_FRAMES) {
          durationInFrames = audioFrames;
        }
      }
    }
  } catch {
    // Mantém duração configurada em caso de indisponibilidade de metadado
  }

  return {
    durationInFrames,
    fps,
    width: CHASSI_DIMENSOES.largura,
    height: CHASSI_DIMENSOES.altura,
  };
};

// ============================================================================
// FUNDO VIVO ÚNICO DO TEMPLATE (CENAS 1 A 5 CLARO | CTA ESCURO)
// ============================================================================

const FundoTemplateVivo: React.FC<{
  frame: number;
  variante: 'claro' | 'escuro';
}> = ({frame, variante}) => {
  const claro = variante === 'claro';
  const gridPx = 60;
  const offsetX = (frame * 0.45) % gridPx;
  const offsetY = (frame * 0.25) % gridPx;
  const corLinha = claro ? 'rgba(18, 26, 36, 0.12)' : 'rgba(255, 255, 255, 0.06)';
  const vinheta = claro
    ? 'radial-gradient(ellipse 84% 78% at 50% 48%, transparent 48%, rgba(18, 26, 36, 0.12) 100%)'
    : 'radial-gradient(ellipse 84% 78% at 50% 48%, transparent 42%, rgba(6, 10, 16, 0.56) 100%)';

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: claro ? '#F5F4F0' : '#121A24',
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: [
            `linear-gradient(${corLinha} 2px, transparent 2px)`,
            `linear-gradient(90deg, ${corLinha} 2px, transparent 2px)`,
          ].join(', '),
          backgroundSize: `${gridPx}px ${gridPx}px`,
          backgroundPosition: `${offsetX.toFixed(2)}px ${offsetY.toFixed(2)}px`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: vinheta,
        }}
      />
    </div>
  );
};

// ============================================================================
// RENDERIZADORES DOS PALCOS (gancho_escuro + fundo vivo único do template)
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
  const shiftEsqX = 18 + Math.sin(frame * 0.03) * 2.4;
  const shiftDirX = 82 - Math.sin(frame * 0.03) * 2.4;
  const esqRgb = tokens.brilhoBase?.nevoaEsquerdaRgb ?? '6, 182, 212';
  const esqSecRgb = tokens.brilhoBase?.nevoaEsquerdaSecundariaRgb ?? '8, 145, 178';
  const dirRgb = tokens.brilhoBase?.nevoaDireitaRgb ?? tokens.brilhoBase?.corRgb ?? '29, 78, 216';
  const dirSecRgb =
    tokens.brilhoBase?.nevoaDireitaSecundariaRgb ??
    tokens.brilhoBase?.nevoaSecundariaRgb ??
    '10, 54, 157';
  const opEsq = (tokens.brilhoBase?.opacidadeEsquerda ?? 0.34) + Math.sin(frame * 0.05) * 0.03;
  const opDir = (tokens.brilhoBase?.opacidadeDireita ?? 0.48) + Math.cos(frame * 0.05) * 0.03;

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
      {/* Névoa dual atmosférica: ciano-turquesa à esquerda (#06B6D4 / #0891B2) e azul elétrico à direita (#1D4ED8 / #0A369D) */}
      {tokens.brilhoBase?.ativo ? (
        <>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: [
                `radial-gradient(ellipse 68% 72% at ${shiftEsqX}% 60%, rgba(${esqRgb}, ${opEsq.toFixed(3)}) 0%, rgba(${esqSecRgb}, ${(opEsq * 0.62).toFixed(3)}) 40%, rgba(18, 20, 23, 0) 76%)`,
                `radial-gradient(ellipse 62% 54% at 24% 100%, rgba(${esqSecRgb}, ${(opEsq * 0.95).toFixed(3)}) 0%, rgba(${esqRgb}, ${(opEsq * 0.42).toFixed(3)}) 44%, rgba(18, 20, 23, 0) 76%)`,
              ].join(', '),
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: [
                `radial-gradient(ellipse 68% 72% at ${shiftDirX}% 60%, rgba(${dirRgb}, ${opDir.toFixed(3)}) 0%, rgba(${dirSecRgb}, ${(opDir * 0.64).toFixed(3)}) 40%, rgba(18, 20, 23, 0) 76%)`,
                `radial-gradient(ellipse 62% 54% at 76% 100%, rgba(${dirRgb}, ${(opDir * 0.96).toFixed(3)}) 0%, rgba(${dirSecRgb}, ${(opDir * 0.52).toFixed(3)}) 44%, rgba(18, 20, 23, 0) 76%)`,
              ].join(', '),
              pointerEvents: 'none',
            }}
          />
        </>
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

// PalcoClaroVivo e PalcoCtaEscuro unificados em FundoTemplateVivo (ajuste 1)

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
  indiceCena?: number;
  preservarLegado?: boolean;
}> = ({frame, cena, palcos, indiceCena = 0, preservarLegado = false}) => {
  const {largura, splitY} = CHASSI_DIMENSOES;
  const presets = MOVIMENTOS_V6_PRESETS;
  const tema = palcos.palco_claro;

  const modoEntrada = preservarLegado ? -1 : indiceCena % 4;
  const t1 = (() => {
    if (modoEntrada === 1) {
      const v = calcularChegadaVertical(
        frame,
        cena.titulo.linha1Frame,
        presets.chegadaVerticalSubidaCurta,
      );
      return {x: 0, y: v.y, scale: v.scale, opacity: v.opacity};
    }
    if (modoEntrada === 2) {
      const l = calcularChegadaLateral(
        frame,
        cena.titulo.linha1Frame,
        presets.chegadaLateralDireitaCurta,
      );
      return {x: l.x, y: 0, scale: l.scale, opacity: l.opacity};
    }
    const q = calcularChegadaVertical(frame, cena.titulo.linha1Frame, presets.chegadaVerticalQueda);
    return {x: 0, y: q.y, scale: q.scale, opacity: q.opacity};
  })();

  const tPrefixo = (() => {
    if (modoEntrada === -1 || modoEntrada === 3) {
      return calcularChegadaLateral(
        frame,
        cena.titulo.linha2PrefixoFrame,
        presets.chegadaLateralSuave,
      );
    }
    if (modoEntrada === 0) {
      const v = calcularChegadaVertical(
        frame,
        cena.titulo.linha2PrefixoFrame,
        presets.chegadaVerticalSubidaCurta,
      );
      return {x: 0, y: v.y, scale: v.scale, opacity: v.opacity};
    }
    if (modoEntrada === 1) {
      const l = calcularChegadaLateral(
        frame,
        cena.titulo.linha2PrefixoFrame,
        presets.chegadaLateralDireitaCurta,
      );
      return {x: l.x, y: 0, scale: l.scale, opacity: l.opacity};
    }
    const q = calcularChegadaVertical(
      frame,
      cena.titulo.linha2PrefixoFrame,
      presets.chegadaVerticalQuedaCurta,
    );
    return {x: 0, y: q.y, scale: q.scale, opacity: q.opacity};
  })();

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

  const objEntradaAlternada = (() => {
    if (modoEntrada === -1) return {dx: 0, dy: 0, scale: 1};
    const t = interpolate(
      frame,
      [cena.objeto.frameAbertura, cena.objeto.frameAbertura + 8],
      [0, 1],
      {...CHASSI_CLAMP, easing: Easing.out(Easing.cubic)},
    );
    if (modoEntrada === 0) return {dx: 0, dy: 0, scale: interpolate(t, [0, 1], [0.88, 1], CHASSI_CLAMP)};
    if (modoEntrada === 1) return {dx: 0, dy: interpolate(t, [0, 1], [36, 0], CHASSI_CLAMP), scale: 1};
    if (modoEntrada === 2) return {dx: interpolate(t, [0, 1], [68, 0], CHASSI_CLAMP), dy: 0, scale: 1};
    return {dx: interpolate(t, [0, 1], [-68, 0], CHASSI_CLAMP), dy: 0, scale: 1};
  })();

  const corMira = olho.miraEmAlerta ? tema.miraOlho.miraAlerta : tema.miraOlho.miraNormal;
  const fontSizeTitulo = cena.titulo.fontSize ?? 100;
  const tamanhoObj = cena.objeto.tamanho ?? 540;
  const tamanhoAnel = cena.objeto.tamanhoAnel ?? 580;
  const centroY = cena.objeto.centroY ?? 650;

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
            transform: `translate3d(${t1.x}px, ${t1.y}px, 0) scale(${t1.scale})`,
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
          <div
            style={{
              opacity: tPrefixo.opacity,
              transform: `translate3d(${tPrefixo.x}px, ${'y' in tPrefixo ? tPrefixo.y : 0}px, 0) scale(${tPrefixo.scale})`,
            }}
          >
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
          top: centroY,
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
            transform: `translate3d(${objEntradaAlternada.dx}px, ${objEntradaAlternada.dy}px, 0) scaleX(${olho.abreX * olho.respira * objEntradaAlternada.scale}) scaleY(${olho.abreY * olho.piscadaY * olho.respira * objEntradaAlternada.scale})`,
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

  // Ângulo contínuo do ponteiro animado: começa no verde (SEG), passa pelo amarelo (TER) e bate no vermelho (QUA)
  const m0 = cena.marcadores[0];
  const m1 = cena.marcadores[1];
  const m2 = cena.marcadores[2];
  const degSeg = m0?.degAlvo ?? -28;
  const degTer = m1?.degAlvo ?? 0;
  const degQua = m2?.degAlvo ?? 28;
  const inicioSeg = m0?.frameInicio ?? cena.medidor.frameReveal + 10;
  const inicioTer = m1?.frameInicio ?? inicioSeg + 15;
  const inicioQua = m2?.frameInicio ?? inicioTer + 16;

  let degPonteiro = degSeg - 8;
  if (frame < inicioTer - 6) {
    degPonteiro = interpolate(
      frame,
      [cena.medidor.frameReveal, inicioSeg + 2],
      [degSeg - 8, degSeg],
      {...CHASSI_CLAMP, easing: Easing.out(Easing.cubic)},
    );
  } else if (frame < inicioQua - 5) {
    degPonteiro = interpolate(
      frame,
      [inicioTer - 6, inicioTer + 2],
      [degSeg, degTer],
      {...CHASSI_CLAMP, easing: Easing.inOut(Easing.cubic)},
    );
  } else if (frame <= inicioQua + 4) {
    degPonteiro = interpolate(
      frame,
      [inicioQua - 5, inicioQua, inicioQua + 4],
      [degTer, degQua + 4.5, degQua + 1],
      {...CHASSI_CLAMP, easing: Easing.out(Easing.cubic)},
    );
  } else {
    degPonteiro =
      degQua + 1 + Math.sin((frame - (inicioQua + 4)) * 0.85) * 1.35;
  }

  const corPonteiro = interpolateColors(
    degPonteiro,
    [degSeg, degTer, degQua],
    [m0?.cor ?? '#10B981', m1?.cor ?? '#F59E0B', m2?.cor ?? '#EF4444'],
  );

  // Recoil leve do próprio medidor nos marcos + impacto rápido ao bater no QUA
  let medOscDeg = 0;
  let medKickScale = 1;
  if (m0 && frame >= m0.frameInicio) {
    medOscDeg += interpolate(
      frame,
      [m0.frameInicio, m0.frameInicio + 6, m0.frameInicio + 14],
      [0, -1.6, -0.6],
      {...CHASSI_CLAMP, easing: Easing.out(Easing.cubic)},
    );
    medKickScale *= interpolate(
      frame,
      [m0.frameInicio, m0.frameInicio + 4, m0.frameInicio + 10],
      [1, 1.018, 1],
      CHASSI_CLAMP,
    );
  }
  if (m1 && frame >= m1.frameInicio) {
    medOscDeg += interpolate(
      frame,
      [m1.frameInicio, m1.frameInicio + 6, m1.frameInicio + 14],
      [0, 1.5, 0.8],
      {...CHASSI_CLAMP, easing: Easing.out(Easing.cubic)},
    );
    medKickScale *= interpolate(
      frame,
      [m1.frameInicio, m1.frameInicio + 4, m1.frameInicio + 10],
      [1, 1.02, 1],
      CHASSI_CLAMP,
    );
  }
  if (m2 && frame >= m2.frameInicio) {
    medOscDeg += interpolate(
      frame,
      [m2.frameInicio, m2.frameInicio + 4, m2.frameInicio + 11],
      [0, 2.8, 1.2],
      {...CHASSI_CLAMP, easing: Easing.out(Easing.cubic)},
    );
    medKickScale *= interpolate(
      frame,
      [m2.frameInicio, m2.frameInicio + 3, m2.frameInicio + 10],
      [1, 1.045, 1],
      CHASSI_CLAMP,
    );
    if (m2.frameTremorApos !== undefined && frame > m2.frameTremorApos) {
      medOscDeg +=
        Math.sin((frame - m2.frameTremorApos) * pulsoCfg.tremorPonteiroAlerta.freq) * 0.9;
    }
  }

  // Shake leve local no momento em que o ponteiro bate no vermelho (QUA)
  const quaImpactShake =
    m2 && frame >= m2.frameInicio && frame < m2.frameInicio + 8
      ? {
          x:
            Math.sin((frame - m2.frameInicio + 1) * 2.9) *
            9 *
            interpolate(frame, [m2.frameInicio, m2.frameInicio + 8], [1, 0], CHASSI_CLAMP),
          y:
            Math.cos((frame - m2.frameInicio + 1) * 3.4) *
            7 *
            interpolate(frame, [m2.frameInicio, m2.frameInicio + 8], [1, 0], CHASSI_CLAMP),
        }
      : {x: 0, y: 0};
  const quaImpactFlashT = m2
    ? interpolate(frame, [m2.frameInicio, m2.frameInicio + 12], [0, 1], CHASSI_CLAMP)
    : 1;
  const quaImpactEmAndamento = Boolean(
    m2 && frame >= m2.frameInicio && frame <= m2.frameInicio + 12,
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

  // Geometria do ponteiro animado único percorrendo SEG (verde) -> TER (amarelo) -> QUA (vermelho)
  const pontRad = (degPonteiro * Math.PI) / 180;
  const pontNx = Math.sin(pontRad);
  const pontNy = -Math.cos(pontRad);
  const pontTx = Math.cos(pontRad);
  const pontTy = Math.sin(pontRad);
  const rBasePont = rInner - 20 * medScaleGeom;
  const rTipPont = rOuter - 8 * medScaleGeom;
  const pBasePont = {
    x: medCx + pontNx * rBasePont,
    y: medCy + pontNy * rBasePont + medFloatY,
  };
  const pTipPont = {
    x: medCx + pontNx * rTipPont,
    y: medCy + pontNy * rTipPont + medFloatY,
  };
  const pOmbroL = {x: pBasePont.x - pontTx * 13, y: pBasePont.y - pontTy * 13};
  const pOmbroR = {x: pBasePont.x + pontTx * 13, y: pBasePont.y + pontTy * 13};
  const pMidL = {
    x: medCx + pontNx * (rMid + 22) - pontTx * 6,
    y: medCy + pontNy * (rMid + 22) - pontTy * 6 + medFloatY,
  };
  const pMidR = {
    x: medCx + pontNx * (rMid + 22) + pontTx * 6,
    y: medCy + pontNy * (rMid + 22) + pontTy * 6 + medFloatY,
  };
  const ponteiroOp = interpolate(
    frame,
    [cena.medidor.frameReveal + 4, cena.medidor.frameReveal + 12],
    [0, 1],
    CHASSI_CLAMP,
  );
  const pontoImpactoQua = pontoArco(degQua, rMid);

  const fontSizeTitulo = cena.titulo.fontSize ?? 100;
  const fontSizeSub = cena.titulo.subtituloFontSize ?? 52;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: largura,
        height: splitY,
        transform: `translate(${quaImpactShake.x}px, ${quaImpactShake.y}px)`,
      }}
    >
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

      {/* Medidor PNG original (único ponteiro) com oscilação limpa e varredura especular */}
      <div
        style={{
          position: 'absolute',
          left: medLeft,
          top: medTop,
          width: medW,
          height: medH,
          transform: `translateY(${medFloatY}px) rotate(${medOscDeg}deg) scale(${medScale * medKickScale})`,
          transformOrigin: '50% 88%',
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

      {/* Destaques de zona no arco e hastes limpas das tags (sem ponteiros duplicados) */}
      {cena.marcadores.map((m, idx) => {
        if (frame < m.frameInicio) return null;
        const proximoInicio =
          idx + 1 < cena.marcadores.length ? cena.marcadores[idx + 1].frameInicio : Infinity;
        const ativo = frame >= m.frameInicio && frame < proximoInicio;
        const zonaPos = pontoArco(m.degAlvo, rMid);
        const zonePulse = ativo
          ? calcularPulsoSuave(frame, m.frameInicio, 0.25, 0.14, 0.92)
          : 0.45;
        return (
          <div
            key={`zona-destaque-${m.rotulo}`}
            style={{
              position: 'absolute',
              left: zonaPos.x,
              top: zonaPos.y + medFloatY,
              width: ativo ? 160 : 110,
              height: ativo ? 160 : 110,
              borderRadius: '50%',
              transform: `translate(-50%, -50%) scale(${zonePulse})`,
              background: `radial-gradient(circle, ${m.cor}55 0%, ${m.cor}18 48%, transparent 74%)`,
              pointerEvents: 'none',
              zIndex: 3,
            }}
          />
        );
      })}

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
          const pontChegada = calcularChegadaEscala(
            frame,
            m.frameInicio,
            presets.chegadaPonteiroMedidor,
          );
          const proximoInicio =
            idx + 1 < cena.marcadores.length ? cena.marcadores[idx + 1].frameInicio : Infinity;
          const ativo = frame >= m.frameInicio && frame < proximoInicio;
          const alvoArco = pontoArco(m.degAlvo, rOuter);
          const alvoSeta = {x: alvoArco.x, y: alvoArco.y + medFloatY - 6};
          const inicioHaste = {x: m.x, y: m.y + 36};

          return (
            <g
              key={`haste-tag-${m.rotulo}`}
              opacity={pontChegada.opacity * (ativo ? 1 : 0.55)}
            >
              <line
                x1={inicioHaste.x}
                y1={inicioHaste.y}
                x2={alvoSeta.x}
                y2={alvoSeta.y}
                stroke={m.cor}
                strokeWidth={ativo ? 3.5 : 2.2}
                strokeLinecap="round"
                strokeDasharray={ativo ? undefined : '4 4'}
              />
              <circle
                cx={alvoSeta.x}
                cy={alvoSeta.y}
                r={ativo ? 6.5 : 4.5}
                fill={m.cor}
                stroke="#FFFFFF"
                strokeWidth={2}
              />
            </g>
          );
        })}

        {/* Ponteiro animado único: começa no verde (SEG), passa pelo amarelo (TER) até bater no vermelho (QUA) */}
        {ponteiroOp > 0.01 ? (
          <g opacity={ponteiroOp}>
            <polygon
              points={`${pTipPont.x},${pTipPont.y + 5} ${pMidR.x},${pMidR.y + 5} ${pOmbroR.x},${pOmbroR.y + 5} ${pOmbroL.x},${pOmbroL.y + 5} ${pMidL.x},${pMidL.y + 5}`}
              fill="rgba(15, 23, 42, 0.30)"
            />
            <polygon
              points={`${pTipPont.x},${pTipPont.y} ${pMidR.x},${pMidR.y} ${pOmbroR.x},${pOmbroR.y} ${pOmbroL.x},${pOmbroL.y} ${pMidL.x},${pMidL.y}`}
              fill="#0F172A"
              stroke="#FFFFFF"
              strokeWidth={2.5}
              strokeLinejoin="round"
            />
            <line
              x1={medCx + pontNx * (rBasePont + 14)}
              y1={medCy + pontNy * (rBasePont + 14) + medFloatY}
              x2={medCx + pontNx * (rTipPont - 10)}
              y2={medCy + pontNy * (rTipPont - 10) + medFloatY}
              stroke={corPonteiro}
              strokeWidth={6.5}
              strokeLinecap="round"
            />
            <circle
              cx={pBasePont.x}
              cy={pBasePont.y}
              r={frame >= inicioQua ? 17 : 15}
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth={4}
            />
            <circle cx={pBasePont.x} cy={pBasePont.y} r={7} fill={corPonteiro} />
          </g>
        ) : null}

        {/* Onda de choque vermelha no arco ao bater no QUA */}
        {quaImpactEmAndamento ? (
          <circle
            cx={pontoImpactoQua.x}
            cy={pontoImpactoQua.y + medFloatY}
            r={28 + quaImpactFlashT * 88}
            fill="none"
            stroke="#EF4444"
            strokeWidth={4.5}
            opacity={(1 - quaImpactFlashT) * 0.85}
          />
        ) : null}
      </svg>

      {/* Pílulas marcadoras */}
      {cena.marcadores.map((m, idx) => {
        if (frame < m.frameInicio) return null;
        const proximoInicio =
          idx + 1 < cena.marcadores.length ? cena.marcadores[idx + 1].frameInicio : Infinity;
        const ativo = frame >= m.frameInicio && frame < proximoInicio;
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
            : ativo
              ? 1.03
              : 0.96;
        const pulsoHalo = m.alerta
          ? calcularPulsoSuave(
              frame,
              m.frameInicio,
              pulsoCfg.haloAlerta.freq,
              pulsoCfg.haloAlerta.amp,
              pulsoCfg.haloAlerta.base,
            )
          : 0;
        const flashQua = m.alerta
          ? interpolate(
              frame,
              [m.frameInicio, m.frameInicio + 3, m.frameInicio + 12],
              [0, 1, 0],
              CHASSI_CLAMP,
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
                  width: 280,
                  height: 280,
                  borderRadius: '50%',
                  transform: `translate(-50%, -50%) scale(${0.96 + pulsoHalo * 0.22 + flashQua * 0.26})`,
                  opacity: tagChegada.opacity * Math.min(1, pulsoHalo + flashQua * 0.45),
                  background:
                    'radial-gradient(circle, rgba(239, 68, 68, 0.62) 0%, rgba(239, 68, 68, 0.22) 52%, transparent 74%)',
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
                opacity: tagChegada.opacity * (ativo || m.alerta ? 1 : 0.78),
                transform: `translate(-50%, -50%) translateY(${tagChegada.y}px) scale(${tagChegada.scale * pulsoAlerta * (1 + flashQua * 0.08)})`,
                transformOrigin: '50% 100%',
                zIndex: m.alerta ? 6 : ativo ? 6 : 5,
                borderRadius: 16,
                background: m.corFundo,
                border: `2.5px solid ${flashQua > 0.1 ? '#FECACA' : m.corBorda}`,
                boxShadow: m.alerta
                  ? `0 0 ${38 + Math.round(flashQua * 38)}px rgba(239, 68, 68, ${0.76 + flashQua * 0.24}), 0 0 ${14 + Math.round(flashQua * 20)}px rgba(255, 255, 255, ${0.25 + flashQua * 0.55}), 0 10px 22px rgba(15, 23, 42, 0.24)`
                  : ativo
                    ? `0 0 22px ${m.cor}55, 0 10px 22px rgba(15, 23, 42, 0.20)`
                    : '0 8px 16px rgba(15, 23, 42, 0.14)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxSizing: 'border-box',
                overflow: 'hidden',
              }}
            >
              {flashQua > 0.02 ? (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background:
                      'radial-gradient(circle, rgba(255,255,255,0.75) 0%, rgba(254,202,202,0.35) 60%, transparent 100%)',
                    opacity: flashQua * 0.65,
                    pointerEvents: 'none',
                  }}
                />
              ) : null}
              <span
                style={{
                  position: 'relative',
                  color: m.corTexto,
                  fontFamily: CHASSI_FONT_ANTON,
                  fontSize: 50,
                  fontWeight: 400,
                  lineHeight: 1,
                  letterSpacing: 1.8,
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
            left: obj.direcao === 'esquerda' ? '20%' : '12%',
            top: '84%',
            width: '68%',
            height: 30,
            borderRadius: '50%',
            backgroundColor: ped?.ativo ? ped.sombraContatoColher : 'rgba(15, 23, 42, 0.22)',
            filter: `blur(${ped?.ativo ? ped.sombraContatoBlurPx : 14}px)`,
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
  preservarLegado?: boolean;
}> = ({frame, cena, palcos, preservarLegado = false}) => {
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
  const simboloTexto = (cena.simboloImpacto.simbolo ?? '≠').trim() || '≠';

  const renderRotulo = (
    obj: ObjetoConfrontoConfig,
    chegada: {y: number; opacity: number},
  ) => {
    if (!obj.rotulo) return null;
    const isCheia = obj.estiloRotulo === 'cheia';
    const rotCfg = tema.pilulaRotulo;
    const corAcento = isCheia ? rotCfg.cheiaBorda : rotCfg.rasaBorda;
    const usaInter = rotCfg.fontFamily === 'inter';
    return (
      <div
        style={{
          position: 'absolute',
          left: obj.rotuloX,
          top: obj.rotuloY,
          transform: `translate(-50%, ${chegada.y}px)`,
          opacity: chegada.opacity,
          minWidth: rotCfg.largura ?? 164,
          height: rotCfg.altura ?? 54,
          padding: '8px 24px',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          boxSizing: 'border-box',
          borderRadius: 10,
          backgroundColor: isCheia ? rotCfg.cheiaFundo : rotCfg.rasaFundo,
          border: '1.5px solid rgba(15, 23, 42, 0.14)',
          borderBottom: `4px solid ${corAcento}`,
          boxShadow: rotCfg.sombra,
          color: isCheia ? rotCfg.cheiaTexto : rotCfg.rasaTexto,
          fontFamily: usaInter ? CHASSI_FONT_INTER : CHASSI_FONT_ANTON,
          fontSize: usaInter ? 30 : 34,
          fontWeight: usaInter ? (rotCfg.fontWeight ?? 800) : 400,
          lineHeight: 1,
          letterSpacing: usaInter ? 2.2 : 2.0,
          textTransform: 'uppercase',
          whiteSpace: 'nowrap',
        }}
      >
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: '50%',
            backgroundColor: corAcento,
            flexShrink: 0,
          }}
        />
        <span>{obj.rotulo}</span>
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
            ...(preservarLegado
              ? {
                  backdropFilter: `blur(${tema.placaVidro.blurPx}px)`,
                  WebkitBackdropFilter: `blur(${tema.placaVidro.blurPx}px)`,
                }
              : {}),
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
            filter: 'drop-shadow(0 10px 16px rgba(15, 23, 42, 0.22))',
            zIndex: 6,
          }}
        >
          {simboloTexto === '≠' ? (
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
          ) : (
            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  minWidth: Math.round(tamSimbolo * 0.78),
                  height: Math.round(tamSimbolo * 0.78),
                  padding: simboloTexto.length > 1 ? '0 22px' : 0,
                  borderRadius: 999,
                  background: 'linear-gradient(180deg, #FF5252 0%, #EF4444 55%, #B91C1C 100%)',
                  border: '3.5px solid rgba(255, 255, 255, 0.72)',
                  boxShadow: '0 8px 0 #7F1D1D, 0 18px 34px rgba(15, 23, 42, 0.34)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                  fontFamily: CHASSI_FONT_ANTON,
                  fontSize: Math.round(
                    tamSimbolo * (simboloTexto.length > 2 ? 0.34 : simboloTexto.length > 1 ? 0.42 : 0.56),
                  ),
                  lineHeight: 1,
                  textTransform: 'uppercase',
                  textShadow: '0 3px 0 #7F1D1D',
                  whiteSpace: 'nowrap',
                }}
              >
                {simboloTexto}
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};

const RenderizadorCenaSemanaAcumulo: React.FC<{
  frame: number;
  cena: CenaSemanaAcumuloConfig;
  palcos: PalcosConfig;
}> = ({frame, cena, palcos}) => {
  const {largura, splitY} = CHASSI_DIMENSOES;
  const presets = MOVIMENTOS_V6_PRESETS;
  const fontSizeTitulo = cena.titulo.fontSize ?? 84;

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
    presets.chegadaImpactoBateDireita,
  );

  const impactoFinal = frame >= cena.frameImpactoFinal;
  const estouroAnelT = interpolate(
    frame,
    [cena.frameImpactoFinal, cena.frameImpactoFinal + 16],
    [0, 1],
    {...CHASSI_CLAMP, easing: Easing.out(Easing.cubic)},
  );
  const blocoContainerEntrada = calcularChegadaVertical(
    frame,
    cena.inicio + 2,
    presets.chegadaVerticalSubidaCurta,
  );

  const totalDias = cena.dias.length;
  const areaLargura = 900;
  const gapPx = 14;
  const colW = Math.floor((areaLargura - gapPx * Math.max(0, totalDias - 1)) / Math.max(1, totalDias));
  const totalRowW = colW * totalDias + gapPx * Math.max(0, totalDias - 1);
  const areaLeft = Math.round((largura - totalRowW) / 2);
  const trackHeight = 250;

  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: largura, height: splitY}}>
      {/* Título Editorial */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: cena.titulo.top ?? 248,
          width: largura,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 6,
          fontFamily: CHASSI_FONT_ANTON,
          lineHeight: 1.04,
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
            gap: 22,
            fontSize: fontSizeTitulo,
          }}
        >
          <div
            style={{
              opacity: tPrefixo.opacity,
              transform: `translate3d(${tPrefixo.x}px, ${'y' in tPrefixo ? tPrefixo.y : 0}px, 0) scale(${tPrefixo.scale})`,
            }}
          >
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

      {/* Palco dos 7 Blocos Tipográficos (SEG..DOM) + Barra Crescente de Desvio */}
      <div
        style={{
          position: 'absolute',
          left: areaLeft,
          top: 492,
          width: totalRowW,
          height: trackHeight + 114,
          opacity: blocoContainerEntrada.opacity,
          transform: `translateY(${blocoContainerEntrada.y}px)`,
        }}
      >
        {/* Sombra suave de contato na base dos 7 blocos */}
        <div
          style={{
            position: 'absolute',
            left: 16,
            right: 16,
            top: trackHeight + 88,
            height: 22,
            borderRadius: '50%',
            backgroundColor: 'rgba(15, 23, 42, 0.16)',
            filter: 'blur(12px)',
            pointerEvents: 'none',
          }}
        />

        {/* Linha pontilhada de limite seguro (estourada ao longo da semana) */}
        <div
          style={{
            position: 'absolute',
            left: -8,
            right: -8,
            top: trackHeight - Math.round(trackHeight * 0.34),
            height: 0,
            borderTop: '2px dashed rgba(15, 23, 42, 0.22)',
            zIndex: 1,
            pointerEvents: 'none',
          }}
        />

        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            gap: gapPx,
            width: '100%',
            height: '100%',
          }}
        >
          {cena.dias.map((dia) => {
            const ativo = frame >= dia.frameAtivacao;
            const isDom = Boolean(dia.estourarVermelho);
            const progBar = ativo
              ? interpolate(
                  frame,
                  [dia.frameAtivacao, dia.frameAtivacao + (isDom ? 5 : 6)],
                  [0, 1],
                  {...CHASSI_CLAMP, easing: Easing.out(Easing.cubic)},
                )
              : 0;
            const popBloco = ativo
              ? calcularChegadaEscala(
                  frame,
                  dia.frameAtivacao,
                  isDom
                    ? presets.impactoSimboloCentro
                    : presets.chegadaPonteiroMedidor,
                )
              : {scale: 1, opacity: 1};

            const barH = Math.round((trackHeight * dia.alturaPct * progBar) / 100);
            const domEstouroScale =
              isDom && impactoFinal
                ? calcularPulsoSuave(frame, cena.frameImpactoFinal + 6, 0.24, 0.035)
                : 1;

            return (
              <div
                key={`dia-${dia.rotulo}`}
                style={{
                  width: colW,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  position: 'relative',
                }}
              >
                {/* Trilho + barra crescente de desvio */}
                <div
                  style={{
                    width: '100%',
                    height: trackHeight,
                    borderRadius: 12,
                    backgroundColor: 'rgba(15, 23, 42, 0.045)',
                    border:
                      isDom && ativo
                        ? '2px solid rgba(239, 68, 68, 0.45)'
                        : '1px solid rgba(15, 23, 42, 0.08)',
                    position: 'relative',
                    overflow: 'visible',
                    display: 'flex',
                    alignItems: 'flex-end',
                    justifyContent: 'center',
                    boxSizing: 'border-box',
                  }}
                >
                  {barH > 0 ? (
                    <div
                      style={{
                        width: '78%',
                        height: isDom ? Math.min(trackHeight + 18, barH) : barH,
                        borderRadius: '10px 10px 4px 4px',
                        background: isDom
                          ? 'linear-gradient(180deg, #FF5252 0%, #EF4444 52%, #DC2626 100%)'
                          : `linear-gradient(180deg, ${dia.cor} 0%, ${dia.cor}CC 100%)`,
                        boxShadow: isDom
                          ? '0 8px 20px rgba(220, 38, 38, 0.34)'
                          : '0 4px 10px rgba(15, 23, 42, 0.12)',
                        position: 'relative',
                        transform: isDom ? `scaleY(${domEstouroScale})` : undefined,
                        transformOrigin: '50% 100%',
                      }}
                    >
                      {isDom && impactoFinal ? (
                        <div
                          style={{
                            position: 'absolute',
                            left: '50%',
                            top: -26,
                            transform: `translateX(-50%) scale(${popBloco.scale})`,
                            width: 56,
                            height: 56,
                            borderRadius: '50%',
                            background: 'linear-gradient(180deg, #FF4D4D 0%, #DC2626 58%, #991B1B 100%)',
                            border: '3px solid #FFFFFF',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow:
                              '0 6px 16px rgba(15, 23, 42, 0.32), 0 0 24px rgba(239, 68, 68, 0.72)',
                            zIndex: 8,
                          }}
                        >
                          <svg width={28} height={28} viewBox="0 0 24 24" fill="none">
                            <line
                              x1={5}
                              y1={5}
                              x2={19}
                              y2={19}
                              stroke="#FFFFFF"
                              strokeWidth={3.6}
                              strokeLinecap="round"
                            />
                            <line
                              x1={19}
                              y1={5}
                              x2={5}
                              y2={19}
                              stroke="#FFFFFF"
                              strokeWidth={3.6}
                              strokeLinecap="round"
                            />
                          </svg>
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </div>

                {/* Anel de impacto vermelho no DOM */}
                {isDom && impactoFinal && estouroAnelT < 1 ? (
                  <div
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: trackHeight + 52,
                      width: 140 + estouroAnelT * 150,
                      height: 140 + estouroAnelT * 150,
                      borderRadius: '50%',
                      transform: 'translate(-50%, -50%)',
                      border: '4px solid #EF4444',
                      opacity: (1 - estouroAnelT) * 0.85,
                      pointerEvents: 'none',
                      zIndex: 2,
                    }}
                  />
                ) : null}

                {/* Bloco tipográfico em Anton */}
                <div
                  style={{
                    marginTop: 14,
                    width: '100%',
                    height: 76,
                    borderRadius: 12,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxSizing: 'border-box',
                    transform: `scale(${popBloco.scale * domEstouroScale})`,
                    transformOrigin: '50% 50%',
                    background:
                      isDom && ativo
                        ? 'linear-gradient(180deg, #FF5252 0%, #EF4444 52%, #DC2626 100%)'
                        : ativo
                          ? '#FFFFFF'
                          : '#FAF9F6',
                    border:
                      isDom && ativo
                        ? '2px solid rgba(255, 255, 255, 0.45)'
                        : ativo
                          ? '1.5px solid rgba(15, 23, 42, 0.16)'
                          : '1.5px solid rgba(15, 23, 42, 0.10)',
                    borderBottom:
                      isDom && ativo
                        ? '5px solid #7F1D1D'
                        : ativo
                          ? `5px solid ${dia.cor}`
                          : '1.5px solid rgba(15, 23, 42, 0.10)',
                    boxShadow:
                      isDom && ativo
                        ? '0 10px 22px rgba(220, 38, 38, 0.28)'
                        : ativo
                          ? '0 8px 18px rgba(15, 23, 42, 0.09)'
                          : 'none',
                    zIndex: isDom ? 5 : 3,
                  }}
                >
                  <span
                    style={{
                      fontFamily: CHASSI_FONT_ANTON,
                      fontSize: isDom && ativo ? 46 : 42,
                      letterSpacing: 1.5,
                      lineHeight: 1,
                      color:
                        isDom && ativo
                          ? '#FFFFFF'
                          : ativo
                            ? '#0F172A'
                            : 'rgba(15, 23, 42, 0.24)',
                    }}
                  >
                    {dia.rotulo}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface HudPilulaConfig {
  readonly texto: string;
  readonly corPonto: string;
  readonly x: number;
  readonly y: number;
  readonly anchorX: number;
  readonly anchorY: number;
  readonly alvoX: number;
  readonly alvoY: number;
}

const HudQuadroTecnico: React.FC<{
  progresso: number;
  corAcento: string;
  pilulas: readonly HudPilulaConfig[];
}> = ({progresso, corAcento, pilulas}) => {
  // Quadro HUD confinado à zona segura do TikTok (x: 44..916, y: 376..912)
  const left = 44;
  const top = 376;
  const width = 872;
  const height = 536;
  const bracketLen = 34;
  const insetSnap = (1 - progresso) * 14;
  const op = Math.min(1, progresso * 1.15);

  const ticks = Array.from({length: 15}, (_, i) => i);

  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width,
        height,
        opacity: op,
        pointerEvents: 'none',
        zIndex: 8,
      }}
    >
      {/* Colchetes de mira (HUD brackets) nos 4 cantos */}
      <div
        style={{
          position: 'absolute',
          left: insetSnap,
          top: insetSnap,
          width: bracketLen,
          height: bracketLen,
          borderTop: `3.5px solid ${corAcento}`,
          borderLeft: `3.5px solid ${corAcento}`,
          borderTopLeftRadius: 6,
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: insetSnap,
          top: insetSnap,
          width: bracketLen,
          height: bracketLen,
          borderTop: `3.5px solid ${corAcento}`,
          borderRight: `3.5px solid ${corAcento}`,
          borderTopRightRadius: 6,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: insetSnap,
          bottom: insetSnap,
          width: bracketLen,
          height: bracketLen,
          borderBottom: `3.5px solid ${corAcento}`,
          borderLeft: `3.5px solid ${corAcento}`,
          borderBottomLeftRadius: 6,
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: insetSnap,
          bottom: insetSnap,
          width: bracketLen,
          height: bracketLen,
          borderBottom: `3.5px solid ${corAcento}`,
          borderRight: `3.5px solid ${corAcento}`,
          borderBottomRightRadius: 6,
        }}
      />

      {/* Réguas laterais sutis (esquerda e direita) */}
      <div
        style={{
          position: 'absolute',
          left: 12,
          top: 54,
          bottom: 54,
          width: 14,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          opacity: 0.36,
        }}
      >
        {ticks.map((i) => (
          <div
            key={`reg-l-${i}`}
            style={{
              width: i % 5 === 0 ? 14 : 7,
              height: i % 5 === 0 ? 2 : 1.5,
              borderRadius: 1,
              backgroundColor: i % 5 === 0 ? corAcento : '#0F172A',
            }}
          />
        ))}
      </div>
      <div
        style={{
          position: 'absolute',
          right: 12,
          top: 54,
          bottom: 54,
          width: 14,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          opacity: 0.36,
        }}
      >
        {ticks.map((i) => (
          <div
            key={`reg-r-${i}`}
            style={{
              width: i % 5 === 0 ? 14 : 7,
              height: i % 5 === 0 ? 2 : 1.5,
              borderRadius: 1,
              backgroundColor: i % 5 === 0 ? corAcento : '#0F172A',
            }}
          />
        ))}
      </div>

      {/* Linhas pontilhadas conectando os cards de vidro aos objetos PNG */}
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{position: 'absolute', inset: 0, overflow: 'visible'}}
      >
        {pilulas.map((p, idx) => {
          const ax = p.anchorX - left;
          const ay = p.anchorY - top;
          const tx = p.alvoX - left;
          const ty = p.alvoY - top;
          return (
            <g key={`hud-line-${idx}`}>
              <line
                x1={ax}
                y1={ay}
                x2={tx}
                y2={ty}
                stroke={p.corPonto}
                strokeWidth={2.5}
                strokeDasharray="6 6"
                strokeLinecap="round"
              />
              <circle
                cx={tx}
                cy={ty}
                r={5.5}
                fill={p.corPonto}
                stroke="#FFFFFF"
                strokeWidth={2}
              />
            </g>
          );
        })}
      </svg>

      {/* Cards/pílulas de vidro translúcido (backdrop-filter: blur) */}
      {pilulas.map((p, idx) => (
        <div
          key={`hud-pill-${idx}`}
          style={{
            position: 'absolute',
            left: p.x - left,
            top: p.y - top,
            padding: '10px 20px',
            borderRadius: 14,
            backgroundColor: 'rgba(255, 255, 255, 0.72)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            border: '1.5px solid rgba(255, 255, 255, 0.94)',
            borderLeft: `4.5px solid ${p.corPonto}`,
            boxShadow:
              '0 12px 26px rgba(15, 23, 42, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.88)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            whiteSpace: 'nowrap',
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              backgroundColor: p.corPonto,
              boxShadow: `0 0 8px ${p.corPonto}`,
              flexShrink: 0,
            }}
          />
          <span
            style={{
              fontFamily: CHASSI_FONT_ANTON,
              fontSize: 28,
              fontWeight: 400,
              lineHeight: 1,
              letterSpacing: 1.4,
              color: '#0F172A',
            }}
          >
            {p.texto}
          </span>
        </div>
      ))}
    </div>
  );
};

const RenderizadorCenaDoisTemposFoco: React.FC<{
  frame: number;
  cena: CenaDoisTemposFocoConfig;
  palcos: PalcosConfig;
}> = ({frame, cena, palcos}) => {
  const {largura, splitY} = CHASSI_DIMENSOES;
  const presets = MOVIMENTOS_V6_PRESETS;
  const emTempo2 = frame >= cena.tempo2.inicio;

  // Tempo 1: bateria_vazia.png entra em tamanho grande para celular com inclinação/perda de carga
  const t1 = cena.tempo1;
  const t1Tit = calcularChegadaVertical(frame, t1.inicio, presets.chegadaVerticalQueda);
  const t1Bat = calcularChegadaVertical(frame, t1.inicio + 2, presets.chegadaVerticalSubida);
  const t1Exit = interpolate(frame, [t1.fim - 7, t1.fim], [1, 0], CHASSI_CLAMP);
  const t1ExitY = interpolate(frame, [t1.fim - 7, t1.fim], [0, 26], CHASSI_CLAMP);
  const t1Tilt = interpolate(
    frame,
    [t1.inicio + 4, t1.inicio + 18, t1.fim - 6],
    [0, -2.2, -3.2],
    {...CHASSI_CLAMP, easing: Easing.out(Easing.cubic)},
  );
  const t1CargaPct = interpolate(
    frame,
    [t1.inicio + 4, t1.fim - 8],
    [28, 5],
    CHASSI_CLAMP,
  );
  const t1ScaleDrain = interpolate(
    frame,
    [t1.inicio + 10, t1.fim - 6],
    [1, 0.96],
    CHASSI_CLAMP,
  );

  // Tempo 2: mira_verde.png (420px) + contador numérico acelerado travando no peso exato
  const t2 = cena.tempo2;
  const t2Tit = calcularChegadaLateral(frame, t2.inicio, presets.chegadaLateralSuave);
  const t2Dest = calcularChegadaLateral(frame, t2.inicio + 4, presets.chegadaImpactoBateDireita);
  const t2Mira = calcularChegadaEscala(frame, t2.inicio, presets.chegadaPonteiroMedidor);
  const travadoTempo2 = frame >= t2.frameTrava;
  const travaSnap = travadoTempo2
    ? calcularChegadaEscala(frame, t2.frameTrava, presets.travaEscalaImpacto).scale
    : 1;
  const miraRot = interpolate(
    frame,
    [t2.inicio, t2.frameTrava],
    [-14, 0],
    {...CHASSI_CLAMP, easing: Easing.out(Easing.cubic)},
  );
  const miraPulso =
    frame >= t2.frameTrava + 6
      ? calcularPulsoSuave(frame, t2.frameTrava + 6, 0.22, 0.025)
      : 1;

  const valorExato = t2.valorExato ?? t2.valorInicial ?? 150;
  const sufixoValor = t2.unidade ?? t2.sufixo ?? 'g';
  const progressoContador = interpolate(
    frame,
    [t2.inicio, t2.frameTrava],
    [0, 1],
    {...CHASSI_CLAMP, easing: Easing.in(Easing.quad)},
  );
  const inicioContador =
    t2.valorExato !== undefined && t2.valorInicial !== undefined ? t2.valorInicial : 4;
  const valorContador = travadoTempo2
    ? valorExato
    : t2.valorExato !== undefined && t2.valorInicial !== undefined
      ? Math.round(inicioContador + progressoContador * (valorExato - inicioContador))
      : Math.max(4, Math.round(progressoContador * valorExato));

  const seloEsquerdo = t1.seloEsquerdo ?? cena.seloEsquerdo ?? '5% CRÍTICO';
  const seloDireito = t2.seloDireito ?? cena.seloDireito ?? '0.1g PRECISÃO';
  const rotuloDado = t2.rotuloDado ?? cena.rotuloDado ?? 'DADO EXATO';
  const mostrarBarraBateria = t1.mostrarBarraBateria ?? cena.mostrarBarraBateria ?? true;

  const pilulasTempo1: readonly HudPilulaConfig[] = seloEsquerdo
    ? [
        {
          texto: seloEsquerdo,
          corPonto: '#EF4444',
          x: 72,
          y: 424,
          anchorX: 178,
          anchorY: 476,
          alvoX: 252,
          alvoY: 586,
        },
      ]
    : [];

  const pilulasTempo2: readonly HudPilulaConfig[] = [
    ...(seloDireito
      ? [
          {
            texto: seloDireito,
            corPonto: '#10B981',
            x: 76,
            y: 454,
            anchorX: 250,
            anchorY: 500,
            alvoX: 374,
            alvoY: 546,
          },
        ]
      : []),
    ...(rotuloDado
      ? [
          {
            texto: rotuloDado,
            corPonto: '#059669',
            x: 682,
            y: 760,
            anchorX: 682,
            anchorY: 786,
            alvoX: 676,
            alvoY: 724,
          },
        ]
      : []),
  ];

  const tam1 = t1.tamanho ?? 700;
  const tam1Escalado = Math.round(tam1 * 1.18 * 1.15);
  const batH = Math.round(tam1Escalado * 0.61);
  const tam2 = t2.tamanho ?? 420;
  const tam2Escalado = Math.round(tam2 * 1.18 * 1.15);
  const hudProg1 = interpolate(frame, [t1.inicio, t1.inicio + 10], [0, 1], CHASSI_CLAMP);
  const hudProg2 = interpolate(frame, [t2.inicio, t2.inicio + 10], [0, 1], CHASSI_CLAMP);

  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: largura, height: splitY}}>
      {!emTempo2 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: t1Exit,
          }}
        >
          {/* Título Tempo 1 */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: t1.top ?? 248,
              width: largura,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
              fontFamily: CHASSI_FONT_ANTON,
              lineHeight: 1.04,
              opacity: t1Tit.opacity,
              transform: `translateY(${t1Tit.y}px) scale(${t1Tit.scale})`,
            }}
          >
            <div style={{fontSize: t1.fontSize ?? 82}}>
              <TextoPalco
                texto={t1.tituloLinha1}
                fontSize={t1.fontSize ?? 82}
                palco={cena.palco}
                palcos={palcos}
              />
            </div>
            {t1.tituloLinha2 ? (
              <div style={{fontSize: t1.fontSize ?? 82}}>
                <TextoPalco
                  texto={t1.tituloLinha2}
                  fontSize={t1.fontSize ?? 82}
                  palco={cena.palco}
                  palcos={palcos}
                />
              </div>
            ) : null}
          </div>

          {/* Sombra de contato direta no grid */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 810,
              width: Math.round(tam1Escalado * 0.72),
              height: 40,
              borderRadius: '50%',
              transform: `translateX(${-50 + t1Tilt * 0.8}%)`,
              backgroundColor: 'rgba(15, 23, 42, 0.24)',
              filter: 'blur(16px)',
              opacity: t1Bat.opacity,
              pointerEvents: 'none',
            }}
          />

          {/* Bateria vazia centralizada no eixo X, elevada e +15% escala */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 632,
              width: tam1Escalado,
              height: mostrarBarraBateria ? batH + 34 : batH,
              opacity: t1Bat.opacity,
              transform: `translate(-50%, -50%) translateY(${t1Bat.y + t1ExitY}px) rotate(${t1Tilt}deg) scale(${t1Bat.scale * t1ScaleDrain})`,
              transformOrigin: '50% 50%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CaixaCentralPngChassi
              src={t1.src}
              largura={tam1Escalado}
              altura={batH}
              imgStyle={{
                filter: 'drop-shadow(0 16px 24px rgba(15, 23, 42, 0.24))',
              }}
            />
            {mostrarBarraBateria ? (
              <div
                style={{
                  marginTop: 10,
                  width: 280,
                  height: 14,
                  borderRadius: 999,
                  backgroundColor: 'rgba(15, 23, 42, 0.14)',
                  border: '1px solid rgba(15, 23, 42, 0.16)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${t1CargaPct}%`,
                    height: '100%',
                    borderRadius: 999,
                    backgroundColor: '#EF4444',
                  }}
                />
              </div>
            ) : null}
          </div>

          <HudQuadroTecnico
            progresso={hudProg1}
            corAcento="rgba(239, 68, 68, 0.82)"
            pilulas={pilulasTempo1}
          />
        </div>
      ) : (
        <div style={{position: 'absolute', inset: 0}}>
          {/* Título Tempo 2: limpo, sem caixa neon pesada */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: t2.top ?? 248,
              width: largura,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
              fontFamily: CHASSI_FONT_ANTON,
              lineHeight: 1.04,
            }}
          >
            <div
              style={{
                fontSize: t2.fontSize ?? 86,
                opacity: t2Tit.opacity,
                transform: `translateX(${t2Tit.x}px)`,
              }}
            >
              <TextoPalco
                texto={t2.tituloLinha1}
                fontSize={t2.fontSize ?? 86}
                palco={cena.palco}
                palcos={palcos}
              />
            </div>
            {t2.tituloDestaque ? (
              <div
                style={{
                  fontSize: t2.fontSize ?? 86,
                  opacity: t2Dest.opacity,
                  transform: `translateX(${t2Dest.x}px) scale(${t2Dest.scale})`,
                  transformOrigin: '50% 50%',
                }}
              >
                <span
                  style={{
                    position: 'relative',
                    display: 'inline-block',
                    whiteSpace: 'nowrap',
                    fontFamily: CHASSI_FONT_ANTON,
                    fontWeight: 400,
                    lineHeight: 1.08,
                    color: '#059669',
                    textShadow: '0 4px 14px rgba(5, 150, 105, 0.18)',
                  }}
                >
                  {t2.tituloDestaque}
                </span>
              </div>
            ) : null}
          </div>

          {/* Palco limpo da mira_verde.png centralizada no eixo X, elevada e +15% escala */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 622,
              width: tam2Escalado,
              height: tam2Escalado,
              transform: 'translate(-50%, -50%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* Sombra de contato direta no grid */}
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: Math.round(tam2Escalado * 0.92),
                width: Math.round(tam2Escalado * 0.68),
                height: 36,
                borderRadius: '50%',
                transform: 'translateX(-50%)',
                backgroundColor: 'rgba(15, 23, 42, 0.20)',
                filter: 'blur(15px)',
                opacity: t2Mira.opacity,
                pointerEvents: 'none',
              }}
            />

            {/* Halo verde sutil de estúdio atrás do PNG */}
            <div
              style={{
                position: 'absolute',
                width: Math.round(tam2Escalado * 1.1),
                height: Math.round(tam2Escalado * 1.1),
                borderRadius: '50%',
                background:
                  'radial-gradient(circle, rgba(16, 185, 129, 0.14) 0%, rgba(16, 185, 129, 0.04) 50%, transparent 74%)',
                opacity: t2Mira.opacity,
                transform: `scale(${t2Mira.scale * miraPulso})`,
                pointerEvents: 'none',
              }}
            />

            {/* Caixa central fixa para mira_verde.png sem distorção */}
            <CaixaCentralPngChassi
              src={t2.src}
              largura={tam2Escalado}
              altura={tam2Escalado}
              style={{
                opacity: t2Mira.opacity,
                transform: `rotate(${miraRot}deg) scale(${t2Mira.scale * travaSnap * miraPulso})`,
              }}
              imgStyle={{
                filter:
                  'contrast(1.10) saturate(1.12) drop-shadow(0 14px 22px rgba(15, 23, 42, 0.22))',
              }}
            />

            {/* Contador numérico acelerado travando no peso exato (sem caixa neon pesada) */}
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                transform: `translate(-50%, -50%) scale(${travaSnap})`,
                padding: '8px 18px',
                borderRadius: 999,
                backgroundColor: 'rgba(245, 244, 240, 0.92)',
                border: travadoTempo2
                  ? '2px solid rgba(5, 150, 105, 0.48)'
                  : '1.5px solid rgba(18, 26, 36, 0.16)',
                boxShadow: '0 8px 20px rgba(18, 26, 36, 0.12)',
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'center',
                gap: 2,
                opacity: t2Mira.opacity,
                pointerEvents: 'none',
              }}
            >
              <span
                style={{
                  fontFamily: CHASSI_FONT_INTER,
                  fontSize: 54,
                  fontWeight: 900,
                  fontVariantNumeric: 'tabular-nums',
                  lineHeight: 1,
                  letterSpacing: -1,
                  color: travadoTempo2 ? '#059669' : '#121A24',
                }}
              >
                {valorContador}
              </span>
              <span
                style={{
                  fontFamily: CHASSI_FONT_INTER,
                  fontSize: 30,
                  fontWeight: 800,
                  lineHeight: 1,
                  color: travadoTempo2 ? '#059669' : '#475569',
                }}
              >
                {sufixoValor}
              </span>
            </div>
          </div>

          <HudQuadroTecnico
            progresso={hudProg2}
            corAcento="rgba(16, 185, 129, 0.84)"
            pilulas={pilulasTempo2}
          />
        </div>
      )}
    </div>
  );
};

const RenderizadorCenaCtaFechamento: React.FC<{
  frame: number;
  cena: CenaCtaFechamentoConfig;
  palcos: PalcosConfig;
  preservarLegado?: boolean;
}> = ({frame, cena, palcos, preservarLegado = false}) => {
  const {largura, splitY} = CHASSI_DIMENSOES;
  const tema = palcos.cta_escuro;
  const presets = MOVIMENTOS_V6_PRESETS;
  const variante = cena.variante ?? 'completo';
  const chegada = calcularChegadaVertical(frame, cena.inicio, presets.chegadaVerticalPilula);

  if (variante === 'fechamento_conteudo') {
    const localA = Math.max(0, frame - cena.inicio);
    const entradaOp = interpolate(localA, [0, 5], [0, 1], CHASSI_CLAMP);
    const xInicio = 12;
    const xT = interpolate(localA, [xInicio, xInicio + 6], [0, 1], {
      ...CHASSI_CLAMP,
      easing: Easing.out(Easing.back(1.4)),
    });
    const xEscala = interpolate(xT, [0, 1], [1.75, 1], CHASSI_CLAMP);
    const xOp = interpolate(localA, [xInicio, xInicio + 3], [0, 1], CHASSI_CLAMP);
    const xGlowPulso = 0.8 + 0.2 * Math.sin(localA * 0.32);

    return (
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: largura,
          height: splitY,
          paddingTop: 185,
          paddingBottom: 110,
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 30,
          opacity: entradaOp,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 12,
            fontFamily: CHASSI_FONT_ANTON,
            lineHeight: 0.98,
            textAlign: 'center',
            textTransform: 'uppercase',
          }}
        >
          <div style={{fontSize: 88, color: tema.textoPrincipalCor}}>
            <TextoContornado texto={cena.titulo} fontSize={88} />
          </div>
          {cena.tituloDestaque ? (
            <div style={{fontSize: 88}}>
              <CaixaVermelhaDestaque
                texto={cena.tituloDestaque}
                fontSize={88}
                palcos={palcos}
                padding="6px 30px 10px"
              />
            </div>
          ) : null}
        </div>

        {cena.objetoSrc ? (
          <CaixaCentralPngChassi
            src={cena.objetoSrc}
            largura={340}
            altura={260}
            imgStyle={{
              filter: 'drop-shadow(0 18px 28px rgba(0, 0, 0, 0.65))',
            }}
          >
            {cena.seloBloqueioOlho ? (
              <svg
                width={260}
                height={260}
                viewBox="0 0 260 260"
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  transform: `translate(-50%, -50%) scale(${xEscala})`,
                  opacity: xOp,
                  pointerEvents: 'none',
                  filter: `drop-shadow(0 0 ${Math.round(18 * xGlowPulso)}px rgba(255, 46, 46, 0.95))`,
                }}
              >
                <circle
                  cx={130}
                  cy={130}
                  r={104}
                  fill="rgba(239, 68, 68, 0.14)"
                  stroke="#FF2E2E"
                  strokeWidth={11}
                />
                <circle
                  cx={130}
                  cy={130}
                  r={104}
                  fill="none"
                  stroke="#FCA5A5"
                  strokeWidth={2.5}
                  opacity={0.75}
                />
                <line
                  x1={68}
                  y1={68}
                  x2={192}
                  y2={192}
                  stroke="#FF2E2E"
                  strokeWidth={24}
                  strokeLinecap="round"
                />
                <line
                  x1={192}
                  y1={68}
                  x2={68}
                  y2={192}
                  stroke="#FF2E2E"
                  strokeWidth={24}
                  strokeLinecap="round"
                />
                <line
                  x1={68}
                  y1={68}
                  x2={192}
                  y2={192}
                  stroke="#FFE4E6"
                  strokeWidth={7}
                  strokeLinecap="round"
                />
                <line
                  x1={192}
                  y1={68}
                  x2={68}
                  y2={192}
                  stroke="#FFE4E6"
                  strokeWidth={7}
                  strokeLinecap="round"
                />
              </svg>
            ) : null}
          </CaixaCentralPngChassi>
        ) : null}
      </div>
    );
  }

  if (variante === 'cta_puro') {
    const localB = Math.max(0, frame - cena.inicio);
    const popEntrada = interpolate(localB, [0, 4], [1.04, 1], {
      ...CHASSI_CLAMP,
      easing: Easing.out(Easing.cubic),
    });
    const pulso = 1 + 0.065 * (0.5 - 0.5 * Math.cos(localB * 0.34));
    const blink = 0.5 - 0.5 * Math.cos(localB * 0.44);
    const radarT = (localB % 20) / 20;
    const radarScale = 1 + radarT * 0.18;
    const radarOp = (1 - radarT) * 0.85;
    const radar2T = ((localB + 10) % 20) / 20;
    const radar2Scale = 1 + radar2T * 0.14;
    const radar2Op = (1 - radar2T) * 0.55;
    const sheenPct = ((localB % 28) / 28) * 180 - 40;
    const glowIntense = (0.58 + blink * 0.42).toFixed(2);
    const glowWide = (0.35 + blink * 0.45).toFixed(2);

    return (
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: largura,
          height: splitY,
          paddingTop: 180,
          paddingBottom: 140,
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 40,
          transform: `scale(${popEntrada})`,
          transformOrigin: '50% 50%',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
            fontFamily: CHASSI_FONT_ANTON,
            lineHeight: 0.96,
            textAlign: 'center',
            textTransform: 'uppercase',
          }}
        >
          <div style={{fontSize: 92, color: tema.textoPrincipalCor}}>
            <TextoContornado texto={cena.titulo} fontSize={92} />
          </div>
          {cena.tituloDestaque ? (
            <div
              style={{
                fontSize: 98,
                filter: 'drop-shadow(0 0 22px rgba(255, 107, 0, 0.72))',
              }}
            >
              <TextoContornado
                texto={cena.tituloDestaque}
                fontSize={98}
                gradiente="linear-gradient(180deg, #FFF7ED 0%, #FFB347 55%, #FF6B00 100%)"
              />
            </div>
          ) : null}
        </div>

        {/* Botão grande CARRINHO LARANJA com pulso e brilho piscando */}
        <div
          style={{
            position: 'relative',
            width: 720,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: -12,
              borderRadius: 28,
              border: '3px solid #FF6B00',
              transform: `scale(${radarScale})`,
              opacity: radarOp,
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: -7,
              borderRadius: 25,
              border: '2.5px solid #FF9E2C',
              transform: `scale(${radar2Scale})`,
              opacity: radar2Op,
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'relative',
              width: 720,
              boxSizing: 'border-box',
              padding: '24px 44px',
              borderRadius: 20,
              background:
                'linear-gradient(180deg, #FF9E2C 0%, #FF6B00 50%, #D94E00 100%)',
              border: `2.5px solid rgba(255, 247, 237, ${(0.72 + blink * 0.28).toFixed(2)})`,
              boxShadow: `0 8px 0 #9A3412, 0 22px 44px rgba(0, 0, 0, 0.65), 0 0 ${Math.round(38 + blink * 34)}px rgba(255, 107, 0, ${glowIntense}), 0 0 ${Math.round(72 + blink * 40)}px rgba(255, 158, 44, ${glowWide}), inset 0 2px 0 rgba(255, 255, 255, ${(0.45 + blink * 0.35).toFixed(2)})`,
              color: '#FFFFFF',
              fontFamily: CHASSI_FONT_ANTON,
              fontSize: 52,
              letterSpacing: 2.2,
              textTransform: 'uppercase',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 18,
              transform: `scale(${pulso})`,
              transformOrigin: '50% 50%',
              filter: `brightness(${(1 + blink * 0.2).toFixed(3)})`,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: `${sheenPct}%`,
                top: '-25%',
                width: 110,
                height: '150%',
                transform: 'skewX(-22deg)',
                background:
                  'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.42) 50%, rgba(255,255,255,0) 100%)',
                pointerEvents: 'none',
              }}
            />
            <svg
              width={44}
              height={44}
              viewBox="0 0 24 24"
              fill="none"
              style={{flexShrink: 0, filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.35))'}}
            >
              <path
                d="M3 4H5.5L7.6 14.2C7.8 15.1 8.6 15.8 9.6 15.8H17.6C18.5 15.8 19.3 15.2 19.6 14.3L21 8H6.5"
                stroke="#FFFFFF"
                strokeWidth={2.4}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx={9.5} cy={19.5} r={1.7} fill="#FFFFFF" />
              <circle cx={17.5} cy={19.5} r={1.7} fill="#FFFFFF" />
            </svg>
            <span style={{textShadow: '0 3px 0 #9A3412, 0 6px 14px rgba(0,0,0,0.4)'}}>
              {cena.textoBotao ?? 'CARRINHO LARANJA'}
            </span>
          </div>
        </div>
      </div>
    );
  }

  const local = Math.max(0, frame - (cena.inicio + 8));
  const pulso = frame >= cena.inicio + 8 ? 1 + 0.06 * (0.5 - 0.5 * Math.cos(local * 0.26)) : 1;
  const radarT = (local % 24) / 24;
  const radarScale = 1 + radarT * 0.16;
  const radarOp = (1 - radarT) * 0.72;
  const radar2T = ((local + 12) % 24) / 24;
  const radar2Scale = 1 + radar2T * 0.13;
  const radar2Op = (1 - radar2T) * 0.42;
  const sheenPct = ((local % 36) / 36) * 180 - 40;

  const seloSuperior = cena.seloSuperior ?? 'PRECISÃO REAL • 0.1G';

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: largura,
        height: splitY,
        paddingTop: 185,
        paddingBottom: 225,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
      }}
    >
      {/* Pílula técnica discreta acima do título para equilibrar o espaço vazio do topo */}
      {seloSuperior ? (
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '8px 22px',
            borderRadius: 999,
            backgroundColor: preservarLegado
              ? 'rgba(255, 255, 255, 0.06)'
              : 'rgba(15, 23, 42, 0.88)',
            ...(preservarLegado
              ? {
                  backdropFilter: 'blur(8px)',
                  WebkitBackdropFilter: 'blur(8px)',
                }
              : {}),
            border: preservarLegado
              ? '1px solid rgba(255, 255, 255, 0.18)'
              : '1px solid rgba(56, 189, 248, 0.35)',
            boxShadow: '0 8px 20px rgba(0, 0, 0, 0.28)',
            opacity: chegada.opacity,
            transform: `translateY(${chegada.y}px)`,
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: '#10B981',
              boxShadow: '0 0 8px rgba(16, 185, 129, 0.85)',
              flexShrink: 0,
            }}
          />
          <span
            style={{
              fontFamily: CHASSI_FONT_INTER,
              fontSize: 21,
              fontWeight: 700,
              letterSpacing: 2.6,
              color: '#F5F4F0',
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
            }}
          >
            {seloSuperior}
          </span>
        </div>
      ) : null}

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
          fontFamily: CHASSI_FONT_ANTON,
          lineHeight: 0.98,
          textAlign: 'center',
          textTransform: 'uppercase',
          opacity: chegada.opacity,
          transform: `translateY(${chegada.y}px)`,
        }}
      >
        <div style={{fontSize: 88, color: tema.textoPrincipalCor}}>
          <TextoContornado texto={cena.titulo} fontSize={88} />
        </div>
        {cena.tituloDestaque ? (
          <div style={{fontSize: 88}}>
            <CaixaVermelhaDestaque
              texto={cena.tituloDestaque}
              fontSize={88}
              palcos={palcos}
              padding="6px 30px 10px"
            />
          </div>
        ) : null}
      </div>

      {cena.objetoSrc ? (
        <CaixaCentralPngChassi
          src={cena.objetoSrc}
          largura={520}
          altura={seloSuperior ? 185 : 225}
          imgStyle={{
            filter: 'drop-shadow(0 18px 28px rgba(0, 0, 0, 0.65))',
          }}
        />
      ) : null}

      {/* Bloco #FF6A00 (700px, pulso 1 -> 1.06) */}
      <div
        style={{
          position: 'relative',
          width: 700,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: 6,
        }}
      >
        {/* Anéis duplos de pulso disparador */}
        <div
          style={{
            position: 'absolute',
            inset: -10,
            borderRadius: 26,
            border: '2.5px solid #FF6A00',
            transform: `scale(${radarScale})`,
            opacity: radarOp,
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: -6,
            borderRadius: 24,
            border: '2px solid #FDBA74',
            transform: `scale(${radar2Scale})`,
            opacity: radar2Op,
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'relative',
            width: 700,
            boxSizing: 'border-box',
            padding: '22px 44px',
            borderRadius: 18,
            background: 'linear-gradient(180deg, #FF8A2B 0%, #FF6A00 52%, #DF5200 100%)',
            border: '2px solid rgba(255, 237, 213, 0.82)',
            boxShadow:
              '0 8px 0 #9A3412, 0 20px 42px rgba(0, 0, 0, 0.60), 0 0 42px rgba(255, 106, 0, 0.56), inset 0 2px 0 rgba(255, 255, 255, 0.45)',
            color: '#FFFFFF',
            fontFamily: CHASSI_FONT_ANTON,
            fontSize: 48,
            letterSpacing: 2,
            textTransform: 'uppercase',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 18,
            transform: `scale(${pulso})`,
            transformOrigin: '50% 50%',
            overflow: 'hidden',
          }}
        >
          {/* Reflexo especular passando pelo bloco */}
          <div
            style={{
              position: 'absolute',
              left: `${sheenPct}%`,
              top: '-25%',
              width: 90,
              height: '150%',
              transform: 'skewX(-22deg)',
              background:
                'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.28) 50%, rgba(255,255,255,0) 100%)',
              pointerEvents: 'none',
            }}
          />
          <svg
            width={40}
            height={40}
            viewBox="0 0 24 24"
            fill="none"
            style={{flexShrink: 0, filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.35))'}}
          >
            <path
              d="M3 4H5.5L7.6 14.2C7.8 15.1 8.6 15.8 9.6 15.8H17.6C18.5 15.8 19.3 15.2 19.6 14.3L21 8H6.5"
              stroke="#FFFFFF"
              strokeWidth={2.3}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx={9.5} cy={19.5} r={1.6} fill="#FFFFFF" />
            <circle cx={17.5} cy={19.5} r={1.6} fill="#FFFFFF" />
          </svg>
          <span style={{textShadow: '0 3px 0 #9A3412, 0 6px 12px rgba(0,0,0,0.35)'}}>
            {cena.textoBotao ?? 'CARRINHO LARANJA'}
          </span>
        </div>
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
          boxShadow: '0 0 18px rgba(6, 182, 212, 0.44)',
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
          padding: '4px 24px',
          borderRadius: 999,
          backgroundColor: tokens.capsulaFundo,
          border: tokens.capsulaBorda,
          boxShadow: '0 3px 12px rgba(0, 0, 0, 0.6)',
          color: tokens.capsulaTexto,
          fontFamily: CHASSI_FONT_INTER,
          fontSize: Math.max(30, tokens.fontSizeMinPx),
          fontWeight: 800,
          lineHeight: 1.05,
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
            boxShadow: `0 0 12px rgba(6, 182, 212, ${brilhoPonto})`,
            flexShrink: 0,
          }}
        />
        <span
          style={{
            display: 'inline-block',
            padding: '2px 14px',
            borderRadius: 999,
            background:
              tokens.destaqueGradiente ?? 'linear-gradient(90deg, #06B6D4 0%, #1D4ED8 100%)',
            color: '#FFFFFF',
            boxShadow: '0 0 14px rgba(6, 182, 212, 0.36)',
          }}
        >
          RAIO-X
        </span>
        <span style={{color: 'rgba(148, 163, 184, 0.72)'}}>|</span>
        <span>{pctTexto}%</span>
      </div>
    </div>
  );
};

// ============================================================================
// METADE INFERIOR + CORTINA RAIO-X NATIVA (SOBE TELA CHEIA EM 10F E VOLTA P/ CTA)
// ============================================================================

const MetadeInferiorReal: React.FC<{
  frame: number;
  fps: number;
  takes: readonly TakeInferiorSegmento[];
  videoDuracoesSeg: ReadonlyMap<string, number>;
  filtroVideo?: string;
  preservarLegado?: boolean;
}> = ({frame, fps, takes, videoDuracoesSeg, filtroVideo, preservarLegado = false}) => {
  const {largura, altura, splitY} = CHASSI_DIMENSOES;
  const pushIn = (inicio: number, fim: number, maxDelta = 0.04): number => {
    if (maxDelta <= 0) return 1;
    const t = interpolate(frame, [inicio, fim], [0, 1], CHASSI_CLAMP);
    return Math.max(1, 1 + maxDelta * t + Math.sin(frame * 0.03) * 0.005);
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
        ...(preservarLegado ? {} : {zIndex: 10}),
      }}
    >
      {takes.map((take, idx) => {
        const duracao = Math.max(1, take.fim - take.inicio);
        if (take.tipo === 'imagem') {
          if (frame < take.inicio || frame >= take.fim) return null;
          const scale = pushIn(take.inicio, take.fim, take.pushInMax ?? 0.04);
          return (
            <Img
              key={`take-img-${idx}`}
              src={staticFile(take.src)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: take.objectPosition,
                transform: scale > 1 ? `scale(${scale})` : undefined,
                transformOrigin: '50% 50%',
              }}
            />
          );
        }
        const ajuste = calcularAjusteVideoParaCena({
          duracaoCenaFrames: duracao,
          fps,
          videoDuracaoSeg: videoDuracoesSeg.get(take.src) ?? take.duracaoRealSeg,
          startFrom: take.startFrom,
          endAt: take.endAt,
          playbackRate: take.playbackRate,
          loopFrames: take.loopFrames,
        });
        const scale = pushIn(take.inicio, take.fim, take.pushInMax ?? 0.04);
        const videoEl = (
          <OffthreadVideo
            src={staticFile(take.src)}
            startFrom={ajuste.startFrom}
            endAt={ajuste.endAt}
            playbackRate={ajuste.playbackRate}
            muted
            volume={0}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: take.objectPosition,
              transform: scale > 1 ? `scale(${scale})` : undefined,
              transformOrigin: '50% 50%',
              // ramo !preservarLegado: um take pode optar por manter a iluminação
              // original gravada (ex.: rosto do apresentador) via `semFiltro`.
              ...(filtroVideo && !preservarLegado && !take.semFiltro ? {filter: filtroVideo} : {}),
            }}
          />
        );
        return (
          <Sequence key={`take-vid-${idx}`} from={take.inicio} durationInFrames={duracao}>
            {ajuste.usarLoop ? (
              <Loop durationInFrames={ajuste.loopFrames}>{videoEl}</Loop>
            ) : (
              videoEl
            )}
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
  fps: number;
  config: CortinaRaioXConfig;
  videoDuracoesSeg: ReadonlyMap<string, number>;
}> = ({frame, fps, config, videoDuracoesSeg}) => {
  const {largura, altura, splitY} = CHASSI_DIMENSOES;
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

  const local = frame - config.inicio;
  const etiquetasVisiveis = config.etiquetas;

  // Assinatura visual de Raio-X: grade técnica discreta + feixe luminoso varrendo na direção correta
  const duracaoSubida = config.duracaoSubida ?? 10;
  const barraDesceParaBase = config.barraYFinal !== undefined;
  const barraEstacionaNoTopo =
    barraDesceParaBase && config.barraYFinal! < splitY;
  const duracaoDescidaBarra = config.duracaoDescidaBarra ?? 22;
  const scanInicio = barraEstacionaNoTopo
    ? Math.max(duracaoSubida, duracaoDescidaBarra - 2)
    : barraDesceParaBase
      ? 5
      : Math.max(6, duracaoSubida - 2);
  const scanFim = barraEstacionaNoTopo
    ? scanInicio + 24
    : barraDesceParaBase
      ? duracaoDescidaBarra
      : scanInicio + 20;
  const scanFadeFim = barraDesceParaBase ? scanFim + 3 : scanFim + 1;
  const gradeOp =
    local >= 0 && local <= scanFadeFim
      ? interpolate(local, [0, 4], [0, 1], CHASSI_CLAMP) *
        interpolate(local, [scanFim - 5, scanFadeFim], [1, 0], CHASSI_CLAMP)
      : 0;
  const feixeOp =
    local >= scanInicio - 1 && local <= scanFadeFim
      ? interpolate(
          local,
          [scanInicio - 1, scanInicio + 2, scanFim - 2, scanFadeFim],
          [0, 1, 1, 0],
          CHASSI_CLAMP,
        )
      : 0;
  const feixeY = barraEstacionaNoTopo
    ? interpolate(
        local,
        [scanInicio, scanFim],
        [config.barraYFinal!, altura],
        {...CHASSI_CLAMP, easing: Easing.out(Easing.cubic)},
      )
    : barraDesceParaBase
      ? interpolate(
          local,
          [scanInicio, scanFim],
          [0, config.barraYFinal! - 28],
          {...CHASSI_CLAMP, easing: Easing.out(Easing.cubic)},
        )
      : interpolate(local, [scanInicio, scanFim], [56, altura], CHASSI_CLAMP);

  // Zona segura TikTok estrita para chips técnicos (afastada dos ícones à direita e legenda inferior)
  const CHIP_SAFE_X_MIN = 52;
  const CHIP_SAFE_X_MAX = 880;
  const CHIP_SAFE_Y_MIN = 265;
  const CHIP_SAFE_Y_MAX = 1320;

  const segmentosCortina: readonly TakeInferiorSegmento[] = React.useMemo(() => {
    const base =
      config.videoSegmentos && config.videoSegmentos.length > 0
        ? config.videoSegmentos
        : [
            {
              inicio: config.inicio,
              fim: config.fim,
              tipo: 'video' as const,
              src: config.videoSrc,
              objectPosition: config.videoObjectPosition ?? 'center 45%',
              loopFrames: config.videoLoopFrames,
              startFrom: config.videoStartFrom,
              endAt: config.videoEndAt,
              playbackRate: config.videoPlaybackRate,
              duracaoRealSeg: config.videoDuracaoRealSeg,
            },
          ];
    const ordenados = [...base]
      .map((s) => ({
        ...s,
        inicio: Math.max(config.inicio, s.inicio),
        fim: Math.min(config.fim, s.fim),
      }))
      .filter((s) => s.fim > s.inicio)
      .sort((a, b) => a.inicio - b.inicio);
    if (ordenados.length > 0) {
      ordenados[0] = {...ordenados[0], inicio: config.inicio};
      for (let i = 0; i < ordenados.length - 1; i++) {
        if (ordenados[i].fim !== ordenados[i + 1].inicio) {
          ordenados[i] = {
            ...ordenados[i],
            fim: Math.max(ordenados[i].inicio + 1, ordenados[i + 1].inicio),
          };
        }
      }
      const last = ordenados.length - 1;
      if (ordenados[last].fim < config.fim) {
        ordenados[last] = {...ordenados[last], fim: config.fim};
      }
    }
    return ordenados;
  }, [config]);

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
      {segmentosCortina.map((seg, idx) => {
        const durSeg = Math.max(1, seg.fim - seg.inicio);
        const ajuste = calcularAjusteVideoParaCena({
          duracaoCenaFrames: durSeg,
          fps,
          videoDuracaoSeg: videoDuracoesSeg.get(seg.src) ?? seg.duracaoRealSeg,
          startFrom: seg.startFrom,
          endAt: seg.endAt,
          playbackRate: seg.playbackRate,
          loopFrames: seg.loopFrames,
        });
        const videoEl = (
          <OffthreadVideo
            src={staticFile(seg.src)}
            startFrom={ajuste.startFrom}
            endAt={ajuste.endAt}
            playbackRate={ajuste.playbackRate}
            muted
            volume={0}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: seg.objectPosition,
            }}
          />
        );
        return (
          <Sequence key={`rx-seg-${idx}`} from={seg.inicio} durationInFrames={durSeg}>
            {ajuste.usarLoop ? (
              <Loop durationInFrames={ajuste.loopFrames}>{videoEl}</Loop>
            ) : (
              videoEl
            )}
          </Sequence>
        );
      })}

      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(180deg, rgba(5, 9, 18, 0.42) 0%, transparent 20%, transparent 82%, rgba(5, 9, 18, 0.40) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Assinatura Raio-X: grade técnica discreta + feixe horizontal de scanner (~0,5s e dissolve) */}
      {gradeOp > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: gradeOp,
            pointerEvents: 'none',
          }}
        >
          {/* Véu ciano sutil de leitura técnica */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: 'rgba(14, 165, 233, 0.08)',
            }}
          />
          {/* Grade técnica discreta */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: [
                'linear-gradient(rgba(56, 189, 248, 0.16) 1px, transparent 1px)',
                'linear-gradient(90deg, rgba(56, 189, 248, 0.16) 1px, transparent 1px)',
                'linear-gradient(rgba(56, 189, 248, 0.07) 1px, transparent 1px)',
                'linear-gradient(90deg, rgba(56, 189, 248, 0.07) 1px, transparent 1px)',
              ].join(', '),
              backgroundSize: '224px 224px, 224px 224px, 56px 56px, 56px 56px',
            }}
          />
        </div>
      ) : null}

      {/* Feixe horizontal de scanner de raio-x descendo de cima até embaixo */}
      {feixeOp > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: feixeOp,
            pointerEvents: 'none',
          }}
        >
          {/* Degradê sutil de rastro de 60px acima da linha */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: feixeY - 60,
              width: largura,
              height: 60,
              background:
                'linear-gradient(180deg, rgba(34, 211, 238, 0) 0%, rgba(56, 189, 248, 0.16) 55%, rgba(103, 232, 249, 0.40) 100%)',
            }}
          />
          {/* Linha luminosa azul-ciano/branca (4px) com brilho intenso */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: feixeY,
              width: largura,
              height: 4,
              background:
                'linear-gradient(90deg, rgba(34, 211, 238, 0.45) 0%, #22D3EE 14%, #FFFFFF 50%, #22D3EE 86%, rgba(34, 211, 238, 0.45) 100%)',
              boxShadow:
                '0 0 12px rgba(255, 255, 255, 0.95), 0 0 26px rgba(34, 211, 238, 0.95), 0 0 48px rgba(56, 189, 248, 0.78)',
            }}
          />
        </div>
      ) : null}

      {config.seloSuperior ? (
        <div
          style={{
            position: 'absolute',
            left: CHIP_SAFE_X_MIN,
            top: CHIP_SAFE_Y_MIN - 55,
            padding: '10px 22px',
            borderRadius: 999,
            backgroundColor: 'rgba(245, 244, 240, 0.92)',
            border: '1.5px solid rgba(18, 26, 36, 0.18)',
            boxShadow: '0 8px 20px rgba(18, 26, 36, 0.16)',
            color: '#121A24',
            fontFamily: CHASSI_FONT_INTER,
            fontSize: 24,
            fontWeight: 800,
            letterSpacing: 1.8,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            opacity: estado.conteudoOpacity,
          }}
        >
          <span
            style={{
              width: 11,
              height: 11,
              borderRadius: '50%',
              backgroundColor: '#2563EB',
              flexShrink: 0,
            }}
          />
          <span>{config.seloSuperior}</span>
        </div>
      ) : null}

      {etiquetasVisiveis.map((tag, idx) => {
        const delay = tag.delayFrames ?? 18 + idx * 54;
        const chegada = calcularChegadaVertical(
          local,
          delay,
          MOVIMENTOS_V6_PRESETS.chegadaTagElevacao,
        );
        const corPonto = tag.corDestaque ?? '#2563EB';
        const estWidth = Math.min(520, Math.max(240, Math.round(tag.texto.length * 20 + 82)));
        const clampedX = Math.max(
          CHIP_SAFE_X_MIN,
          Math.min(CHIP_SAFE_X_MAX - estWidth, tag.x),
        );
        const clampedY = Math.max(CHIP_SAFE_Y_MIN, Math.min(CHIP_SAFE_Y_MAX, tag.y));

        return (
          <div
            key={`cortina-tag-${idx}`}
            style={{
              position: 'absolute',
              left: clampedX,
              top: clampedY,
              maxWidth: CHIP_SAFE_X_MAX - clampedX,
              padding: '12px 24px',
              borderRadius: 999,
              backgroundColor: 'rgba(245, 244, 240, 0.92)',
              border: '1.5px solid rgba(18, 26, 36, 0.18)',
              boxShadow: '0 10px 24px rgba(18, 26, 36, 0.16)',
              opacity: estado.conteudoOpacity * chegada.opacity,
              transform: `translateY(${chegada.y}px)`,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <span
              style={{
                width: 13,
                height: 13,
                borderRadius: '50%',
                backgroundColor: corPonto,
                boxShadow: `0 0 0 3px ${corPonto}26`,
                flexShrink: 0,
              }}
            />
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
              }}
            >
              <span
                style={{
                  fontFamily: CHASSI_FONT_INTER,
                  fontSize: 30,
                  fontWeight: 800,
                  lineHeight: 1.08,
                  color: '#121A24',
                  letterSpacing: 0.6,
                  whiteSpace: 'nowrap',
                }}
              >
                {tag.texto}
              </span>
              {tag.subtexto ? (
                <span
                  style={{
                    fontFamily: CHASSI_FONT_INTER,
                    fontSize: 19,
                    fontWeight: 700,
                    color: corPonto,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {tag.subtexto}
                </span>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ============================================================================
// OVERLAY DIAGONAL DO CTA -> CARRINHO LARANJA DO TIKTOK SHOP (ACIMA DA 50/50)
// ============================================================================

const CtaSetaOverlay: React.FC<{
  frame: number;
  cena: CenaCtaFechamentoConfig | undefined;
  permitirAtravessarBarraLegado?: boolean;
}> = ({frame, cena, permitirAtravessarBarraLegado = false}) => {
  if (!cena || frame < cena.inicio || frame >= cena.fim) return null;

  const {largura, altura} = CHASSI_DIMENSOES;
  const isCtaPuro = cena.variante === 'cta_puro';
  const inicioDesenho = cena.inicio + (isCtaPuro ? 4 : 10);
  const duracaoDesenho = isCtaPuro ? 14 : 18;
  const local = frame - inicioDesenho;
  if (local < 0) return null;

  // Seta nasce limpa abaixo da borda inferior do botão CTA (p0) e aponta para
  // o carrinho laranja real no canto inferior esquerdo da tela cheia 1080×1920 (p2).
  // Retrocompatibilidade preservada para o legado Balanca01 via permitirAtravessarBarraLegado.
  const p0 = permitirAtravessarBarraLegado
    ? isCtaPuro
      ? {x: 340, y: 708}
      : {x: 360, y: 706}
    : isCtaPuro
      ? {x: 340, y: 724}
      : {x: 350, y: 768};
  const p1 = permitirAtravessarBarraLegado
    ? isCtaPuro
      ? {x: 165, y: 1170}
      : {x: 205, y: 1100}
    : isCtaPuro
      ? {x: 165, y: 1170}
      : {x: 205, y: 1120};
  const p2 = permitirAtravessarBarraLegado
    ? isCtaPuro
      ? {x: 96, y: 1635}
      : {x: 150, y: 1500}
    : isCtaPuro
      ? {x: 96, y: 1635}
      : {x: 150, y: 1460};

  const tDesenho = interpolate(local, [0, duracaoDesenho], [0, 1], {
    ...CHASSI_CLAMP,
    easing: Easing.out(Easing.cubic),
  });
  const opGeral = interpolate(local, [0, 3], [0, 1], CHASSI_CLAMP);

  const pontoBezier = (t: number) => {
    const u = 1 - t;
    const x = u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x;
    const y = u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y;
    const dx = 2 * u * (p1.x - p0.x) + 2 * t * (p2.x - p1.x);
    const dy = 2 * u * (p1.y - p0.y) + 2 * t * (p2.y - p1.y);
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
    return {x, y, angleDeg};
  };

  // Encurtar levemente a ponta da trilha para a ponta da seta cravar exato em p2
  const ponta = pontoBezier(tDesenho);
  const tTrilha = Math.max(0, tDesenho - 0.03);
  const chegou = tDesenho >= 0.98;
  const pulsoAlvoT = chegou ? ((local - duracaoDesenho) % 22) / 22 : 0;
  const pulsoAlvoScale = 1 + pulsoAlvoT * 0.9;
  const pulsoAlvoOp = chegou ? (1 - pulsoAlvoT) * 0.95 : 0;
  const pulsoAlvo2T = chegou ? ((local - duracaoDesenho + 11) % 22) / 22 : 0;
  const pulsoAlvo2Scale = 1 + pulsoAlvo2T * 0.75;
  const pulsoAlvo2Op = chegou ? (1 - pulsoAlvo2T) * 0.72 : 0;

  // Pacote de luz correndo pela trilha após a chegada
  const pacoteT = chegou ? ((local - duracaoDesenho) % 22) / 22 : -1;
  const pacotePt = pacoteT >= 0 ? pontoBezier(pacoteT * 0.94) : null;

  const pathD = `M ${p0.x} ${p0.y} Q ${p1.x} ${p1.y} ${p2.x} ${p2.y}`;
  const corExterna = isCtaPuro ? '#FF6B00' : '#FF6A00';
  const corNucleo = '#FF9E2C';
  const neonShadowCss = isCtaPuro
    ? 'drop-shadow(0 0 14px rgba(255, 107, 0, 0.95))'
    : 'url(#cta-seta-glow)';

  return (
    <svg
      width={largura}
      height={altura}
      viewBox={`0 0 ${largura} ${altura}`}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 42,
        pointerEvents: 'none',
        opacity: opGeral,
      }}
    >
      <defs>
        <filter id="cta-seta-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="4" stdDeviation="8" floodColor="#FF6A00" floodOpacity="0.58" />
        </filter>
      </defs>

      {/* Halo luminoso e anel de impacto centrados exatamente no ponto final p2 */}
      {chegou ? (
        <g style={isCtaPuro ? {filter: neonShadowCss} : undefined}>
          <circle
            cx={p2.x}
            cy={p2.y}
            r={34 * pulsoAlvoScale}
            fill="none"
            stroke={corExterna}
            strokeWidth={4.5}
            opacity={pulsoAlvoOp}
          />
          {isCtaPuro ? (
            <circle
              cx={p2.x}
              cy={p2.y}
              r={28 * pulsoAlvo2Scale}
              fill="none"
              stroke={corNucleo}
              strokeWidth={3}
              opacity={pulsoAlvo2Op}
            />
          ) : null}
          <circle
            cx={p2.x}
            cy={p2.y}
            r={isCtaPuro ? 20 : 16}
            fill={isCtaPuro ? 'rgba(255, 107, 0, 0.34)' : 'rgba(255, 106, 0, 0.22)'}
            stroke={isCtaPuro ? corNucleo : '#FF8533'}
            strokeWidth={isCtaPuro ? 3.5 : 2.5}
          />
        </g>
      ) : null}

      {/* Contorno escuro limpo da trilha para contraste sobre o vídeo */}
      <path
        d={pathD}
        fill="none"
        stroke="rgba(10, 15, 26, 0.65)"
        strokeWidth={isCtaPuro ? 22 : 20}
        strokeLinecap="round"
        pathLength={1000}
        strokeDasharray="1000"
        strokeDashoffset={1000 * (1 - tTrilha)}
      />

      {/* Traço laranja neon vivo (#FF6B00) */}
      <path
        d={pathD}
        fill="none"
        stroke={corExterna}
        strokeWidth={isCtaPuro ? 16 : 14}
        strokeLinecap="round"
        filter={isCtaPuro ? undefined : 'url(#cta-seta-glow)'}
        style={isCtaPuro ? {filter: neonShadowCss} : undefined}
        pathLength={1000}
        strokeDasharray="1000"
        strokeDashoffset={1000 * (1 - tTrilha)}
      />

      {/* Núcleo laranja claro aceso (#FF9E2C) */}
      {isCtaPuro ? (
        <path
          d={pathD}
          fill="none"
          stroke={corNucleo}
          strokeWidth={6.5}
          strokeLinecap="round"
          pathLength={1000}
          strokeDasharray="1000"
          strokeDashoffset={1000 * (1 - tTrilha)}
        />
      ) : null}

      {/* Pulso viajando pela trilha até o ponto de impacto */}
      {pacotePt ? (
        <circle
          cx={pacotePt.x}
          cy={pacotePt.y}
          r={7.5}
          fill="#FFF7ED"
          stroke={corExterna}
          strokeWidth={3}
          opacity={Math.sin(pacoteT * Math.PI)}
        />
      ) : null}

      {/* Ponta da seta alinhada com a tangente, cravando em p2 */}
      <g
        transform={`translate(${ponta.x.toFixed(1)}, ${ponta.y.toFixed(1)}) rotate(${ponta.angleDeg.toFixed(1)})`}
        filter={isCtaPuro ? undefined : 'url(#cta-seta-glow)'}
        style={isCtaPuro ? {filter: neonShadowCss} : undefined}
      >
        <polygon
          points="0,0 -48,-25 -34,0 -48,25"
          fill={corExterna}
          stroke="#FFF7ED"
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        {isCtaPuro ? (
          <polygon points="-4,0 -38,-14 -28,0 -38,14" fill={corNucleo} />
        ) : null}
      </g>
    </svg>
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
  efeitoAbertura?: 'nenhum' | 'tremor_impacto';
};

const renderizarCena = (
  frame: number,
  cena: CenaConfig,
  palcos: PalcosConfig,
  indiceCena = 0,
  preservarLegado = false,
): React.ReactNode => {
  switch (cena.tipo) {
    case 'gancho_display':
      return (
        <RenderizadorCenaGanchoDisplay key={cena.id} frame={frame} cena={cena} palcos={palcos} />
      );
    case 'objeto_mira':
      return (
        <RenderizadorCenaObjetoMira
          key={cena.id}
          frame={frame}
          cena={cena}
          palcos={palcos}
          indiceCena={indiceCena}
          preservarLegado={preservarLegado}
        />
      );
    case 'medidor_progresso':
      return (
        <RenderizadorCenaMedidorProgresso key={cena.id} frame={frame} cena={cena} palcos={palcos} />
      );
    case 'confronto_duplo':
      return (
        <RenderizadorCenaConfrontoDuplo
          key={cena.id}
          frame={frame}
          cena={cena}
          palcos={palcos}
          preservarLegado={preservarLegado}
        />
      );
    case 'semana_acumulo':
      return (
        <RenderizadorCenaSemanaAcumulo key={cena.id} frame={frame} cena={cena} palcos={palcos} />
      );
    case 'dois_tempos_foco':
      return (
        <RenderizadorCenaDoisTemposFoco key={cena.id} frame={frame} cena={cena} palcos={palcos} />
      );
    case 'cta_fechamento':
      return (
        <RenderizadorCenaCtaFechamento
          key={cena.id}
          frame={frame}
          cena={cena}
          palcos={palcos}
          preservarLegado={preservarLegado}
        />
      );
  }
};

export const ChassiRaioX: React.FC<ChassiRaioXProps> = ({
  config,
  palcoTema,
  efeitoAbertura,
}) => {
  useChecagemPngsChassi(config);
  const midia = useMidiaMetadataChassi(config);
  const frame = useCurrentFrame();
  const fps = config.fps ?? CHASSI_DIMENSOES.fpsPadrao;
  const {largura, splitY} = CHASSI_DIMENSOES;
  const preservarLegado = config.id === 'balanca_01' || config.id === 'balanca-v6';
  const palcos = obterPalcosTema(palcoTema ?? config.palcoTema ?? 'claroColorido');
  const shake = calcularTremorPico(frame, config.picosTremor);
  const efeitoAberturaAtivo = efeitoAbertura ?? config.efeitoAbertura ?? 'nenhum';
  const ampShakeAbertura =
    efeitoAberturaAtivo === 'tremor_impacto' && frame < 16 ? 10 * Math.exp(-frame / 4) : 0;
  const shakeAberturaX = Math.sin(frame * 2.6) * ampShakeAbertura;
  const shakeAberturaY = Math.cos(frame * 3.0) * ampShakeAbertura * 0.65;
  const shakeTotalX = shake.x + shakeAberturaX;
  const shakeTotalY = shake.y + shakeAberturaY;

  const timeline = React.useMemo(
    () => sincronizarCenasComAudio(config, midia.audioDuracaoSeg, midia.cenaAudioDuracoesSeg),
    [config, midia.audioDuracaoSeg, midia.cenaAudioDuracoesSeg],
  );

  const cortinaCfg = config.cortinaTransicao;
  const cortinaFim = cortinaCfg ? cortinaCfg.inicio + cortinaCfg.duracao : 0;
  const cortina = cortinaCfg
    ? calcularCortinaTransicao(frame, cortinaCfg.inicio, cortinaCfg.duracao)
    : {progresso: 1, clipPath: 'inset(100% 0 0 0)'};

  const cenaAtiva =
    timeline.cenas.find((c) => frame >= c.inicio && frame < c.fim) ??
    timeline.cenas[timeline.cenas.length - 1];
  const palcoAtivo: NomePalco = cenaAtiva?.palco ?? 'palco_claro';

  // Cena revelada por baixo durante a cortina do gancho -> 50/50
  const emCortinaInicial =
    cortinaCfg !== undefined && frame >= cortinaCfg.inicio && frame < cortinaFim;
  const cenaGancho = timeline.cenas[0];
  const cenaPosCortina = timeline.cenas.find((c) => c.inicio >= cortinaFim) ?? timeline.cenas[1];

  const palcoFundoBase =
    palcoAtivo === 'gancho_escuro'
      ? palcos.gancho_escuro.fundoBase
      : palcoAtivo === 'cta_escuro'
        ? palcos.cta_escuro.fundoBase
        : palcos.palco_claro.fundoBase;

  // Cortina RAIO-X opcional (subida p/ tela cheia e descida p/ 50/50 no CTA)
  const estadoRaioX = timeline.cortinaRaioX
    ? calcularCortinaRaioX(
        frame,
        timeline.cortinaRaioX.inicio,
        timeline.cortinaRaioX.fim,
        splitY,
        CHASSI_DIMENSOES.altura,
        timeline.cortinaRaioX.duracaoSubida,
        timeline.cortinaRaioX.duracaoDescida,
      )
    : null;

  const barraTopPx =
    estadoRaioX && estadoRaioX.ativa
      ? timeline.cortinaRaioX?.barraYFinal !== undefined
        ? (() => {
            const inicioRx = timeline.cortinaRaioX.inicio;
            const fimRx = timeline.cortinaRaioX.fim;
            const durDesce = timeline.cortinaRaioX.duracaoDescidaBarra ?? 22;
            const durRetorna = timeline.cortinaRaioX.duracaoDescida ?? 10;
            const descidaT = interpolate(
              frame,
              [inicioRx, inicioRx + Math.max(1, durDesce)],
              [0, 1],
              {...CHASSI_CLAMP, easing: Easing.out(Easing.cubic)},
            );
            const retornoT = interpolate(
              frame,
              [fimRx - Math.max(1, durRetorna), fimRx],
              [0, 1],
              {...CHASSI_CLAMP, easing: Easing.inOut(Easing.cubic)},
            );
            return interpolate(
              descidaT * (1 - retornoT),
              [0, 1],
              [splitY, timeline.cortinaRaioX.barraYFinal],
              CHASSI_CLAMP,
            );
          })()
        : Math.max(28, estadoRaioX.topPx)
      : splitY;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: palcoFundoBase,
        overflow: 'hidden',
      }}
    >
      <style>
        {`@font-face {font-family: 'Anton'; src: url('${staticFile('fonts/Anton.ttf')}') format('truetype'); font-weight: 400;}` +
          `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-Regular.ttf')}') format('truetype'); font-weight: 400;}` +
          `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-SemiBold.ttf')}') format('truetype'); font-weight: 600;}` +
          `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-ExtraBold.ttf')}') format('truetype'); font-weight: 800;}`}
      </style>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate3d(${shakeTotalX}px, ${shakeTotalY}px, 0) rotate(${shake.rot}deg) scale(${shake.scale})`,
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
          {/* Fundo vivo único do template (Cenas 1-5 claro | CTA idêntico ao fundo do gancho) */}
          {emCortinaInicial && cenaPosCortina?.palco === 'palco_claro' ? (
            <FundoTemplateVivo frame={frame} variante="claro" />
          ) : palcoAtivo === 'palco_claro' ? (
            <FundoTemplateVivo frame={frame} variante="claro" />
          ) : palcoAtivo === 'cta_escuro' ? (
            <PalcoGanchoEscuro frame={frame} palcos={palcos} />
          ) : null}

          {/* Conteúdo das cenas além do gancho */}
          {timeline.cenas.slice(1).map((cena, idx) => {
            if (frame < cena.inicio || frame >= cena.fim) return null;
            return renderizarCena(frame, cena, palcos, idx + 1, preservarLegado);
          })}

          {/* Cena 1 (Gancho Escuro ou Claro) com cortina de cima para baixo */}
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
                <PalcoGanchoEscuro frame={frame} palcos={palcos} />
              ) : (
                <FundoTemplateVivo frame={frame} variante="claro" />
              )}
              {renderizarCena(frame, cenaGancho, palcos, 0, preservarLegado)}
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
                cenaGancho?.palco === 'palco_claro'
                  ? 'linear-gradient(90deg, rgba(15,23,42,0.08) 0%, rgba(15,23,42,0.38) 50%, rgba(15,23,42,0.08) 100%)'
                  : 'linear-gradient(90deg, rgba(56,189,248,0.3) 0%, #E0F2FE 50%, rgba(56,189,248,0.3) 100%)',
              boxShadow:
                cenaGancho?.palco === 'palco_claro'
                  ? '0 2px 10px rgba(15, 23, 42, 0.16)'
                  : '0 0 18px rgba(56, 189, 248, 0.75)',
              zIndex: 16,
              pointerEvents: 'none',
            }}
          />
        ) : null}

          <FlashOverlayChassi frame={frame} flashes={config.flashes} palcoAtivo={palcoAtivo} />
        </div>

        {/* Metade Inferior Real */}
        <MetadeInferiorReal
          frame={frame}
          fps={fps}
          takes={timeline.takesInferiores}
          videoDuracoesSeg={midia.videoDuracoesSeg}
          filtroVideo={!preservarLegado ? config.filtroTakesInferiores : undefined}
          preservarLegado={preservarLegado}
        />

        {/* Cortina RAIO-X nativa (tela cheia em 10 frames com 1-2 etiquetas e retorno p/ 50/50) */}
        {timeline.cortinaRaioX ? (
          <CortinaRaioXOverlay
            frame={frame}
            fps={fps}
            config={timeline.cortinaRaioX}
            videoDuracoesSeg={midia.videoDuracoesSeg}
          />
        ) : null}

        {/* Barra RAIO-X Global */}
        <BarraRaioXGlobal
          frame={frame}
          duracaoTotalFrames={timeline.duracaoTotalEfetiva}
          palcos={palcos}
          topPx={barraTopPx}
        />

        {/* Seta diagonal em camada OVERLAY apontando para o canto inferior esquerdo */}
        <CtaSetaOverlay
          frame={frame}
          permitirAtravessarBarraLegado={preservarLegado}
          cena={
            cenaAtiva?.tipo === 'cta_fechamento' &&
            cenaAtiva.variante !== 'fechamento_conteudo' &&
            cenaAtiva.exibirSeta !== false
              ? cenaAtiva
              : undefined
          }
        />
      </div>

      {/* Locução principal */}
      {config.audio ? (
        <Audio src={staticFile(config.audio)} volume={config.audioVolume ?? 1} />
      ) : null}

      {/* Locuções por cena (quando configuradas individualmente) */}
      {timeline.cenas.map((cena) =>
        cena.audioSrc ? (
          <Sequence
            key={`cena-audio-${cena.id}`}
            from={cena.inicio}
            durationInFrames={Math.max(1, cena.fim - cena.inicio)}
          >
            <Audio src={staticFile(cena.audioSrc)} volume={config.audioVolume ?? 1} />
          </Sequence>
        ) : null,
      )}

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
