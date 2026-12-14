import React, {useMemo} from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Loop,
  OffthreadVideo,
  Sequence,
  getStaticFiles,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  BlocoAlertaEditorial,
  BlocoAncoraPreco,
  BlocoBarraQuebrada,
  BlocoCadeiaAtravessador,
  BlocoChecklistAtrito,
  BlocoComparativoDuplo,
  BlocoCurvaBezierImpacto,
  BlocoFechamentoCTA,
  BlocoGradeSemanalCarimbo,
  BlocoImpactoDuplo,
  BlocoListaBlur,
  BlocoMicroBeatsSequencia,
  BlocoNumeroComBarra,
  BlocoOsciladorNivel,
  BlocoPrecisaoAnel,
  BlocoViradaProduto,
  CinemaOverlay,
  LayoutPalcoContext,
  SetaCarrinho,
} from './BlocosMotores';
import {
  MotionPersonalityProvider,
  useMotionPersonality,
} from './motion-personality';
import {resolveIntentForScene} from './engine/intentMapper';
import {resolveMotorArchetype} from './motor-spec';
import {
  PALCO_WIDTH,
  PALCO_FULL_HEIGHT,
  PALCO_FPS,
  SAFE_ZONE_COPY,
  SAFE_ZONE_DIVIDER,
  SAFE_ZONE_PRODUCT,
  TEMPLATE_DIVIDER_HEIGHT,
  TEMPLATE_LOWER_HEIGHT,
  TEMPLATE_UPPER_HEIGHT,
} from './safe-zones';
import {resolverPresetMotor, type MotorPreset} from './presets_motores';
import {
  AZUL_TECNICO,
  BG_LAB,
  BG_STUDIO,
  clampOpt,
  INK_ESCURO,
  INK_MUTED,
  REGUA_BG,
  VERDE_APROVADO,
  VERMELHO_ERRO,
  CTA_LARANJA,
  T_POP,
} from './tokens';
import type {CenaConfig, FundoTema, SfxExtra, EventoSfxPorPalavra, TimestampsFile} from './types';
import type {MotorSpec} from './motor-spec';
import {WIDGET_REGISTRY} from './registry/widgets';
import {LegendaKaraoke} from './components/LegendaKaraoke';
import {Cartao3D} from './fase3/Cartao3D';
import {Fase3Context, type Fase3ContextValue} from './fase3/contexto';
import {PalcoVivo} from './fase3/PalcoVivo';
import {GanchoOuro} from './fase4/GanchoOuro';
import {GanchoCinema3D, GANCHO_FIM_4B} from './fase4/GanchoCinema3D';
import {PalcoVivo3D, atmosferaPorTipo} from './components/PalcoVivo3D';
import {Janela3D} from './components/Janela3D';
import {OndinhaVoz} from './components/OndinhaVoz';
import {MicroHudContador} from './components/MicroHudContador';
import {
  converterPalavrasParaFrames,
  encontrarGatilhoPalavra,
  resolverEventosPorPalavra,
  agruparBlocosKaraoke,
} from './audio/sync';

const renderBloco = (
  cena: CenaConfig,
  preset: MotorPreset,
  fundoOverride?: FundoTema,
): React.ReactNode => {
  const fundo = fundoOverride ?? cena.fundo;
  // consulta registry primeiro (mapa nome->componente legado ou novo)
  const reg = (WIDGET_REGISTRY as Record<string, any>)[cena.tipo];
  if (reg) {
    // WIDGET_REGISTRY contem widgets novos; para tipos legados usa switch abaixo
  }
  switch (cena.tipo) {
    case 'ImpactoDuplo':
      return <BlocoImpactoDuplo dados={cena.dados} fundo={fundo} preset={preset} />;
    case 'NumeroComBarra':
      return <BlocoNumeroComBarra dados={cena.dados} fundo={fundo} preset={preset} />;
    case 'ListaBlur':
      return <BlocoListaBlur dados={cena.dados} fundo={fundo} preset={preset} />;
    case 'ComparativoDuplo':
      return <BlocoComparativoDuplo dados={cena.dados} fundo={fundo} preset={preset} />;
    case 'CadeiaAtravessador':
      return <BlocoCadeiaAtravessador dados={cena.dados} fundo={fundo} preset={preset} />;
    case 'AncoraPreco':
      return <BlocoAncoraPreco dados={cena.dados} fundo={fundo} preset={preset} />;
    case 'ChecklistAtrito':
      return <BlocoChecklistAtrito dados={cena.dados} fundo={fundo} preset={preset} />;
    case 'FechamentoCTA':
      return <BlocoFechamentoCTA dados={cena.dados} fundo={fundo} preset={preset} />;
    case 'AlertaEditorial':
      return <BlocoAlertaEditorial dados={cena.dados} fundo={fundo} preset={preset} />;
    case 'BarraQuebrada':
      return <BlocoBarraQuebrada dados={cena.dados} fundo={fundo} preset={preset} />;
    case 'OsciladorNivel':
      return <BlocoOsciladorNivel dados={cena.dados} fundo={fundo} preset={preset} />;
    case 'CurvaBezierImpacto':
      return <BlocoCurvaBezierImpacto dados={cena.dados} fundo={fundo} preset={preset} />;
    case 'GradeSemanalCarimbo':
      return <BlocoGradeSemanalCarimbo dados={cena.dados} fundo={fundo} preset={preset} />;
    case 'ViradaProduto':
      return <BlocoViradaProduto dados={cena.dados} fundo={fundo} preset={preset} />;
    case 'MicroBeatsSequencia':
      return <BlocoMicroBeatsSequencia dados={cena.dados} fundo={fundo} preset={preset} />;
    case 'PrecisaoAnel':
      return <BlocoPrecisaoAnel dados={cena.dados} fundo={fundo} preset={preset} />;
    default: {
      console.warn(`[registry] widget desconhecido: ${String((cena as any).tipo)}`);
      const Fallback = (WIDGET_REGISTRY as any).KineticHeadline;
      return Fallback ? <Fallback title={String((cena as any).tipo || 'WIDGET')} highlight="DESCONHECIDO" /> : null;
    }
  }
};

const TemplateGrid: React.FC = () => {
  const crosses: React.ReactNode[] = [];
  for (let y = 58; y < TEMPLATE_UPPER_HEIGHT; y += 196) {
    for (let x = 66; x < PALCO_WIDTH; x += 196) {
      crosses.push(
        <span
          key={`cross-${x}-${y}`}
          style={{
            position: 'absolute',
            left: x,
            top: y,
            color: 'rgba(15,23,42,0.16)',
            fontSize: 20,
            fontWeight: 700,
            lineHeight: 1,
            transform: 'translate(-50%, -50%)',
          }}
        >
          +
        </span>,
      );
    }
  }

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(15,23,42,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,0.055) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      />
      <div style={{position: 'absolute', inset: 0}}>{crosses}</div>
    </AbsoluteFill>
  );
};

const TemplateDivider: React.FC<{totalFrames: number; estiloFase3?: boolean}> = ({
  totalFrames,
  estiloFase3,
}) => {
  const frame = useCurrentFrame();
  // Fase 3: progresso estritamente linear do frame 0 ao último (sem arranque
  // rápido e sem engasgo no fim). Baseline mantém o easing original.
  const easingBarra = estiloFase3
    ? Easing.linear
    : Easing.bezier(0.16, 0.8, 0.24, 1);
  const barWidth = interpolate(
    frame,
    [0, totalFrames],
    [0, SAFE_ZONE_DIVIDER.width],
    {
      ...clampOpt,
      easing: easingBarra,
    },
  );
  const tickMarks = Array.from({length: 72}, (_, index) => {
    const x = (index * (SAFE_ZONE_DIVIDER.width - 36)) / 71;
    return (
      <div
        key={`tick-${index}`}
        style={{
          position: 'absolute',
          left: x,
          top: 0,
          width: 2,
          height: index % 2 === 0 ? 10 : 18,
          backgroundColor: 'rgba(148,163,184,0.55)',
        }}
      />
    );
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: SAFE_ZONE_DIVIDER.top,
        width: PALCO_WIDTH,
        height: TEMPLATE_DIVIDER_HEIGHT,
        background: 'linear-gradient(180deg,#071120,#0D1E36,#071120)',
        overflow: 'visible',
        zIndex: 40,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: SAFE_ZONE_DIVIDER.left,
          top: 0,
          width: SAFE_ZONE_DIVIDER.width,
          height: TEMPLATE_DIVIDER_HEIGHT,
        }}
      >
        {tickMarks}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: '50%',
            width: SAFE_ZONE_DIVIDER.width,
            height: 16,
            borderRadius: 8,
            background: 'rgba(255,255,255,0.10)',
            transform: 'translateY(-50%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: '50%',
            width: barWidth,
            height: 16,
            borderRadius: 8,
            background: 'linear-gradient(90deg,#1D4EFF,#00E660)',
            boxShadow: '0 0 22px #00E660',
            transform: 'translateY(-50%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: -22,
            transform: 'translateX(-50%)',
            padding: '8px 28px',
            borderRadius: 999,
            backgroundColor: '#0F172A',
            border: '2px solid #00E660',
            color: '#FFFFFF',
            fontSize: 24,
            fontWeight: 800,
            letterSpacing: 1,
            whiteSpace: 'nowrap',
          }}
        >
          ANÁLISE REAL
        </div>
      </div>
    </div>
  );
};

const TemplatePhysical: React.FC<{
  videoSrc?: string;
  videoExists: boolean;
  totalFrames: number;
  children: React.ReactNode;
  /** Takes por cena (flag ligada). */
  cenas?: CenaConfig[];
  usarTakesPorCena?: boolean;
  staticSet?: Set<string>;
  estiloFase3?: boolean;
  /** Fase 3/4: fundo reativo do palco superior (grade, luz e paralaxe). */
  palcoVivo?: React.ReactNode;
}> = ({videoSrc, videoExists, totalFrames, children, cenas, usarTakesPorCena, staticSet, estiloFase3, palcoVivo}) => {
  const frame = useCurrentFrame();
  const clipInset = estiloFase3
    ? {
        // Fase 3: janela do card 3D centralizado (160..920 / 172..768).
        top: 172,
        right: 160,
        bottom: TEMPLATE_UPPER_HEIGHT - 768,
        left: 160,
      }
    : {
        top: SAFE_ZONE_COPY.top,
        right: PALCO_WIDTH - SAFE_ZONE_COPY.left - SAFE_ZONE_COPY.width,
        bottom: TEMPLATE_UPPER_HEIGHT - SAFE_ZONE_COPY.top - SAFE_ZONE_COPY.height,
        left: SAFE_ZONE_COPY.left,
      };

  // resolve take por cena quando flag ativa
  let activeTake = videoSrc;
  if (usarTakesPorCena && cenas && cenas.length > 0) {
    const fps = PALCO_FPS;
    for (let i = 0; i < cenas.length; i++) {
      const c = cenas[i];
      const from = i === 0 ? 0 : Math.round(c.inicioSeg * fps);
      const nextFrom = i < cenas.length - 1 ? Math.round(cenas[i + 1].inicioSeg * fps) : totalFrames;
      if (frame >= from && frame < nextFrom && c.takeArquivo) {
        const norm = c.takeArquivo.replace(/^\/+/, '').replace(/\\/g, '/');
        if (staticSet?.has(norm)) activeTake = norm;
        break;
      }
    }
  }
  const showVideo = Boolean(activeTake && (usarTakesPorCena ? staticSet?.has(activeTake.replace(/^\/+/, '').replace(/\\/g, '/')) : videoExists));

  return (
    <AbsoluteFill style={{backgroundColor: BG_STUDIO}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: PALCO_WIDTH,
          height: TEMPLATE_UPPER_HEIGHT,
          backgroundColor: BG_LAB,
          overflow: 'hidden',
        }}
      >
        <TemplateGrid />
        {palcoVivo}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            clipPath: `inset(${clipInset.top}px ${clipInset.right}px ${clipInset.bottom}px ${clipInset.left}px)`,
          }}
        >
          {children}
        </div>
      </div>

      <TemplateDivider totalFrames={totalFrames} estiloFase3={estiloFase3} />

      <div
        style={{
          position: 'absolute',
          left: 0,
          top: SAFE_ZONE_PRODUCT.top,
          width: PALCO_WIDTH,
          height: TEMPLATE_LOWER_HEIGHT,
          overflow: 'hidden',
          backgroundColor: '#000000',
        }}
      >
        {showVideo && activeTake ? (
          <Loop durationInFrames={90}>
            <OffthreadVideo
              src={staticFile(activeTake)}
              muted
              volume={0}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center 35%',
              }}
            />
          </Loop>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

const SceneSfx: React.FC<{
  extra: SfxExtra;
  durationInFrames: number;
}> = ({extra, durationInFrames}) => {
  const personality = useMotionPersonality();
  const offsetFrame = Math.max(1, Math.round(extra.offsetSeg * PALCO_FPS));
  if (offsetFrame >= durationInFrames) return null;

  const durRestante = Math.max(6, durationInFrames - offsetFrame);
  const rawVolume = extra.volume ?? 0.3;
  const volume = Math.min(
    personality.sfx.maxVolume,
    Math.max(
      personality.sfx.minVolume,
      rawVolume * personality.sfx.volumeMultiplier,
    ),
  );

  return (
    <Sequence from={offsetFrame} durationInFrames={durRestante}>
      <Audio src={staticFile(`sfx/${extra.sfx}.mp3`)} volume={volume} />
    </Sequence>
  );
};

/** SFX disparado por palavra em nível global (fora das cenas). */
const GlobalWordSfx: React.FC<{
  evento: EventoSfxPorPalavra & { frame: number; endFrame: number };
  totalFrames: number;
}> = ({evento, totalFrames}) => {
  const frameSfx = Math.max(0, evento.frame);
  if (frameSfx >= totalFrames) return null;
  const dur = Math.max(6, totalFrames - frameSfx);
  const volume = Math.min(0.6, Math.max(0.05, evento.volume ?? 0.35));
  return (
    <Sequence from={frameSfx} durationInFrames={dur}>
      <Audio src={staticFile(`sfx/${evento.sfx}.mp3`)} volume={volume} />
    </Sequence>
  );
};

const MotorVendasCanvas: React.FC<{config: MotorSpec}> = ({config}) => {
  const {height} = useVideoConfig();
  const frame = useCurrentFrame();
  const is9x16 = height >= 1400;
  const syncEnabled = Boolean(config.usarSincronizacaoFase2);
  const estiloFase3 = Boolean(config.estiloFase3);
  const ganchoOuroFase4 = Boolean(config.ganchoOuroFase4);
  const estiloCinema3D = Boolean(config.estiloCinema3D);
  const fps = PALCO_FPS;
  const preset = resolverPresetMotor(
    config.motor,
    config.corLink,
    config.overrides,
    config.corProduto,
  );
  const presetBrand: MotorPreset = {
    ...preset,
    paleta: {
      ...preset.paleta,
      fundoClaro: BG_LAB,
      fundoEscuro: BG_LAB,
      textoSobreClaro: INK_ESCURO,
      textoSobreEscuro: INK_ESCURO,
      textoSuaveClaro: INK_MUTED,
      textoSuaveEscuro: INK_MUTED,
      primaria: AZUL_TECNICO,
      alerta: VERMELHO_ERRO,
      solucao: VERDE_APROVADO,
      produto: AZUL_TECNICO,
      bordaClaro: 'rgba(37,99,235,0.18)',
      bordaEscuro: 'rgba(37,99,235,0.18)',
    },
  };

  const personality = useMotionPersonality();
  const staticSet = new Set(
    getStaticFiles().map((file) =>
      file.name.replace(/^\/+/, '').replace(/\\/g, '/'),
    ),
  );
  const videoSrcNorm =
    config.videoSrc?.replace(/^\/+/, '').replace(/\\/g, '/') ??
    config.cenas.find((cena) => cena.takeArquivo)?.takeArquivo?.replace(/^\/+/, '').replace(/\\/g, '/');
  const videoExists = Boolean(videoSrcNorm && staticSet.has(videoSrcNorm));
  const totalFrames = Math.max(30, Math.ceil(config.duracaoSegundos * PALCO_FPS));
  const trechosSomReal = is9x16
    ? config.cenas.reduce<Array<{start: number; end: number}>>((acc, cena, idx) => {
        if (cena.modoLayout === 'produto_som_real') {
          const from = idx === 0 ? 0 : Math.round(cena.inicioSeg * PALCO_FPS);
          const nextFrom =
            idx < config.cenas.length - 1
              ? Math.round(config.cenas[idx + 1].inicioSeg * PALCO_FPS)
              : totalFrames;
          acc.push({start: from, end: Math.max(from + 1, nextFrom)});
        }
        return acc;
      }, [])
    : [];

  // ── Fase 2: Pré-resolver eventos SFX por palavra (somente quando syncEnabled) ──
  // Resolvido fora do .map para evitar Hooks dentro de loop de renderização.
  const palavraSfxPorCena = useMemo(() => {
    const mapa: Map<string, Array<{eIdx: number; frameRel: number; durRestante: number; volume: number}>> =
      new Map();
    if (!syncEnabled || !config.timestamps?.words?.length) return mapa;
    for (const cena of config.cenas) {
      const from = config.cenas.indexOf(cena) === 0 ? 0 : Math.round(cena.inicioSeg * fps);
      const nextFrom =
        config.cenas.indexOf(cena) < config.cenas.length - 1
          ? Math.round(config.cenas[config.cenas.indexOf(cena) + 1].inicioSeg * fps)
          : totalFrames;
      const overlap = Math.min(Math.max(cena.overlapFrames ?? 0, 0), 30);
      const cenaStart = Math.max(0, from - overlap);
      const cenaEnd = Math.min(totalFrames, nextFrom + overlap);
      const durTotal = Math.max(1, cenaEnd - cenaStart);

      const resolvidos: Array<{eIdx: number; frameRel: number; durRestante: number; volume: number}> = [];
      cena.sfxExtras?.forEach((extra, eIdx) => {
        if (!extra.gatilhoPalavra) return;
        const achado = encontrarGatilhoPalavra(config.timestamps!.words, extra.gatilhoPalavra, {
          fps,
          aPartirDeFrame: cenaStart,
          ocorrencia: extra.ocorrenciaGatilho ?? 1,
          offsetFrames: extra.offsetFrames ?? 0,
        });
        if (!achado) return;
        const frameRel = Math.max(0, achado.frame - cenaStart);
        if (frameRel >= durTotal) return;
        const durRestante = Math.max(6, durTotal - frameRel);
        const rawVolume = extra.volume ?? 0.3;
        const volume = Math.min(
          personality.sfx.maxVolume,
          Math.max(personality.sfx.minVolume, rawVolume * personality.sfx.volumeMultiplier),
        );
        resolvidos.push({eIdx, frameRel, durRestante, volume});
      });
      if (resolvidos.length > 0) mapa.set(cena.id, resolvidos);
    }
    return mapa;
  }, [syncEnabled, config.timestamps, config.cenas, fps, totalFrames, personality]);

  // ── Fase 2: Resolver eventos SFX globais por palavra ──
  const eventosGlobais = useMemo(() => {
    if (!syncEnabled) return [];
    if (!config.eventosSfxPorPalavra?.length || !config.timestamps?.words?.length) return [];
    const {resolvidos} = resolverEventosPorPalavra(
      config.timestamps.words,
      config.eventosSfxPorPalavra,
      fps,
    );
    return resolvidos;
  }, [syncEnabled, config.eventosSfxPorPalavra, config.timestamps, fps]);

  // ── Fase 3: mapa palavra normalizada -> frame absoluto (timestamps reais).
  const framesPalavrasFase3 = useMemo(() => {
    if (!estiloFase3 || !config.timestamps?.words?.length) return undefined;
    const mapa: Record<string, number> = {};
    for (const palavra of converterPalavrasParaFrames(config.timestamps.words, fps)) {
      if (mapa[palavra.normalized] === undefined) {
        mapa[palavra.normalized] = palavra.startFrame;
      }
    }
    return mapa;
  }, [estiloFase3, config.timestamps, fps]);

  // ── Fase 4: frames exatos das palavras reais do gancho (0–3,5s).
  const ganchoFrames = React.useMemo(() => {
    if (!ganchoOuroFase4 || !config.timestamps?.words?.length) return null;
    const words = config.timestamps.words;
    const frameDe = (alvo: string, fallback: number): number =>
      encontrarGatilhoPalavra(words, alvo, {fps})?.frame ?? fallback;
    return {
      erro: frameDe('erro', 7),
      silencioso: frameDe('silencioso', 14),
      sabotando: frameDe('sabotando', 69),
      metade: frameDe('metade', 93),
    };
  }, [ganchoOuroFase4, config.timestamps, fps]);

  const kickFrames = React.useMemo(() => {
    if (!estiloFase3) return [];
    return config.cenas.slice(1).map((cena) => {
      const overlap = Math.min(Math.max(cena.overlapFrames ?? 0, 0), 30);
      return Math.round(cena.inicioSeg * fps) - overlap;
    });
  }, [estiloFase3, config.cenas, fps]);

  const pulsosFrames = React.useMemo(
    () =>
      estiloFase3
        ? eventosGlobais
            .filter((ev) => ev.sfx === 'boom' || ev.sfx === 'whoosh')
            .map((ev) => ev.frame)
        : [],
    [estiloFase3, eventosGlobais],
  );

  const content = config.cenas.map((cena, idx) => {
    const from = idx === 0 ? 0 : Math.round(cena.inicioSeg * PALCO_FPS);
    const nextFrom =
      idx < config.cenas.length - 1
        ? Math.round(config.cenas[idx + 1].inicioSeg * PALCO_FPS)
        : totalFrames;

    // ── Fase 2: overlapFrames (cenas sobrepostas com crossfade) ──
    let overlapIn = 0;
    let overlapOut = 0;
    if (syncEnabled && cena.overlapFrames) {
      const overlap = Math.min(Math.max(cena.overlapFrames, 0), 30);
      overlapOut = overlap;
      overlapIn = overlap;
    }
    // Fase 4B: o fechamento não pode esvaziar no último frame — mantém
    // presença forte até o fim (sem saída em crossfade na cena final).
    if (estiloCinema3D && idx === config.cenas.length - 1) {
      overlapOut = 0;
    }

    const cenaStart = Math.max(0, from - overlapIn);
    const cenaEnd = Math.min(totalFrames, nextFrom + overlapOut);
    const durationInFrames = Math.max(1, cenaEnd - cenaStart);

    const palavraSfx = palavraSfxPorCena.get(cena.id) ?? [];

    // ── Fase 3: contexto por cena + transição espacial no overlap (8 frames).
    const contextoFase3: Fase3ContextValue = {
      ativo: estiloFase3,
      cinema3D: estiloCinema3D,
      overlapIn,
      cenaStart: from,
      framesPalavras: framesPalavrasFase3,
    };
    const localFase3 = frame - cenaStart;
    const inicioEntrada = Math.max(0, overlapIn - 5);
    // A cena dura overlapFrames a mais no fim; o overlap real começa 2×overlap antes do fim.
    const inicioSaida = Math.max(0, durationInFrames - 2 * overlapOut);
    const entradaFase3 =
      overlapIn > 0
        ? interpolate(localFase3, [inicioEntrada, Math.max(inicioEntrada + 1, overlapIn)], [0, 1], clampOpt)
        : 1;
    const saidaFase3 =
      overlapOut > 0
        ? interpolate(localFase3, [inicioSaida, inicioSaida + 4], [1, 0], clampOpt)
        : 1;
    const deslocEntrada = interpolate(
      localFase3,
      [0, Math.max(1, overlapIn)],
      [56, 0],
      clampOpt,
    );
    const deslocSaida = interpolate(
      localFase3,
      [inicioSaida, inicioSaida + 4],
      [0, -48],
      clampOpt,
    );
    const estiloTransicaoFase3: React.CSSProperties = {
      position: 'absolute',
      inset: 0,
      perspective: 1200,
      transform: `translateY(${deslocEntrada + deslocSaida}px) scale(${0.94 + 0.06 * entradaFase3 - 0.06 * (1 - saidaFase3)}) rotateX(${8 * (1 - entradaFase3)}deg)`,
      transformOrigin: '50% 50%',
      opacity: entradaFase3 * saidaFase3,
    };
    const blocoCena = renderBloco(cena, presetBrand, 'claro');

    return (
      <Sequence key={cena.id} from={cenaStart} durationInFrames={durationInFrames}>
        {/* Camada de saída da cena anterior (crossfade) */}
        {!estiloFase3 && idx > 0 && syncEnabled && overlapOut > 0 ? (
          <div
            key={`fade-out-${cena.id}`}
            style={{
              position: 'absolute',
              inset: 0,
              opacity: interpolate(
                frame,
                [cenaStart, cenaStart + overlapOut],
                [1, 0],
                {...clampOpt, easing: Easing.out(Easing.cubic)},
              ),
              pointerEvents: 'none',
            }}
          >
            {renderBloco(config.cenas[idx - 1], presetBrand, config.cenas[idx - 1].fundo)}
          </div>
        ) : null}
        {/* Camada de entrada da cena atual (crossfade) */}
        {!estiloFase3 && idx > 0 && syncEnabled && overlapIn > 0 ? (
          <div
            key={`fade-in-${cena.id}`}
            style={{
              position: 'absolute',
              inset: 0,
              opacity: interpolate(
                frame,
                [cenaStart, cenaStart + overlapIn],
                [0, 1],
                {...clampOpt, easing: Easing.out(Easing.cubic)},
              ),
              pointerEvents: 'none',
            }}
          >
            <MotionPersonalityProvider intent={resolveIntentForScene(cena)}>
              <LayoutPalcoContext.Provider value="full">
                <AbsoluteFill>
                  {renderBloco(cena, presetBrand, 'claro')}
                </AbsoluteFill>
              </LayoutPalcoContext.Provider>
            </MotionPersonalityProvider>
          </div>
        ) : null}
        {/* Conteúdo principal da cena */}
        <Fase3Context.Provider value={contextoFase3}>
        <MotionPersonalityProvider intent={resolveIntentForScene(cena)}>
          <LayoutPalcoContext.Provider value="full">
            {estiloFase3 ? (
              <div style={estiloTransicaoFase3}>{blocoCena}</div>
            ) : (
              <AbsoluteFill>{blocoCena}</AbsoluteFill>
            )}
          </LayoutPalcoContext.Provider>
          {!syncEnabled && cena.sfxExtras?.map((extra, eIdx) => (
            <SceneSfx
              key={`${cena.id}-extra-${eIdx}`}
              extra={extra}
              durationInFrames={durationInFrames}
            />
          ))}
          {syncEnabled &&
            cena.sfxExtras?.map((extra, eIdx) => {
              if (!extra.gatilhoPalavra) {
                return (
                  <SceneSfx
                    key={`${cena.id}-extra-${eIdx}`}
                    extra={extra}
                    durationInFrames={durationInFrames}
                  />
                );
              }
              const resolvido = palavraSfx.find((s) => s.eIdx === eIdx);
              if (!resolvido) return null;
              return (
                <Sequence
                  key={`${cena.id}-extra-${eIdx}`}
                  from={resolvido.frameRel}
                  durationInFrames={resolvido.durRestante}
                >
                  <Audio
                    src={staticFile(`sfx/${extra.sfx}.mp3`)}
                    volume={resolvido.volume}
                  />
                </Sequence>
              );
            })}
        </MotionPersonalityProvider>
        </Fase3Context.Provider>
      </Sequence>
    );
  });

  // ── Fase 2: SFX globais por palavra (eventosSfxPorPalavra resolvidos) ──
  const globalSfxNodes = syncEnabled
    ? eventosGlobais.map((ev) => {
        const volume = Math.min(0.6, Math.max(0.05, ev.volume ?? 0.35));
        return (
          <GlobalWordSfx
            key={ev.id}
            evento={{
              id: ev.id,
              palavra: ev.palavra,
              sfx: (ev.sfx ?? 'pop'),
              frame: ev.frame,
              endFrame: ev.endFrame,
              volume,
              offsetFrames: ev.offsetFrames,
              aPartirDeFrame: ev.aPartirDeFrame,
              ocorrencia: ev.ocorrencia,
            }}
            totalFrames={totalFrames}
          />
        );
      })
    : null;

  // ── Fase 2: Legenda karaoke ──
  const legendaNode = syncEnabled && config.mostrarLegendaKaraoke && config.timestamps ? (
    <LegendaKaraoke timestamps={config.timestamps} fps={fps} />
  ) : null;

  // ── Fase 3: acento e rótulo do card 3D conforme a cena ativa.
  let idxCenaAtiva = 0;
  for (let i = 1; i < config.cenas.length; i++) {
    if (frame >= Math.round(config.cenas[i].inicioSeg * fps)) idxCenaAtiva = i;
    else break;
  }
  const cenaAtivaFase3 = config.cenas[idxCenaAtiva];
  const corAcentoFase3 =
    cenaAtivaFase3.tomLuz === 'alerta'
      ? '#E11D48'
      : cenaAtivaFase3.tomLuz === 'produto' || cenaAtivaFase3.tomLuz === 'primaria'
        ? '#1D4EFF'
        : '#00B84C';
  const rotuloCardFase3 = `LAB · ${String(idxCenaAtiva + 1).padStart(2, '0')}`;
  const ehFechamentoFase3 = estiloFase3 && cenaAtivaFase3.tipo === 'FechamentoCTA';
  // Um único CTA: o selo do fechamento vira "PASSO FINAL" (sem repetir a chamada).
  const indicadorCardFase3 = ehFechamentoFase3
    ? 'PASSO FINAL'
    : String(cenaAtivaFase3.legendaTopo?.termo ?? 'ANÁLISE REAL').slice(0, 20);

  const inicioCenaAtiva = Math.round(cenaAtivaFase3.inicioSeg * fps);
  const overlapCenaAtiva = Math.min(Math.max(cenaAtivaFase3.overlapFrames ?? 0, 0), 30);
  const cenaAnterior = config.cenas[Math.max(0, idxCenaAtiva - 1)];
  const palcoVivoNode = estiloCinema3D ? (
    <PalcoVivo3D
      atmosfera={atmosferaPorTipo(cenaAtivaFase3.tipo)}
      tomLuz={cenaAtivaFase3.tomLuz ?? 'neutro'}
      frameTroca={idxCenaAtiva === 0 ? 0 : inicioCenaAtiva - overlapCenaAtiva}
      kickFrames={kickFrames}
      pulsosFrames={pulsosFrames}
      totalFrames={totalFrames}
      indiceCena={idxCenaAtiva}
      corProduto={config.corProduto}
    />
  ) : estiloFase3 ? (
    <PalcoVivo
      tomLuz={cenaAtivaFase3.tomLuz ?? 'neutro'}
      tomLuzAnterior={cenaAnterior.tomLuz ?? 'neutro'}
      frameTroca={idxCenaAtiva === 0 ? 0 : inicioCenaAtiva - overlapCenaAtiva}
      kickFrames={kickFrames}
      pulsosFrames={pulsosFrames}
      totalFrames={totalFrames}
      indiceCena={idxCenaAtiva}
    />
  ) : null;

  const tituloGancho = String(
    (config.cenas[0].dados as any).tituloPrincipal ?? 'ERRO SILENCIOSO',
  );
  const ganchoAtivoCinema = estiloCinema3D && ganchoOuroFase4 && frame < GANCHO_FIM_4B;
  const ganchoNode =
    ganchoOuroFase4 && ganchoFrames ? (
      estiloCinema3D ? (
        <GanchoCinema3D frames={ganchoFrames} titulo={tituloGancho} />
      ) : (
        <GanchoOuro frames={ganchoFrames} titulo={tituloGancho} />
      )
    ) : null;

  const satelitesPorCena: Record<string, string[]> = {
    BarraQuebrada: ['−50%', 'METADE PERDIDA'],
    GradeSemanalCarimbo: ['CONTA NÃO FECHA', 'S→D'],
    ViradaProduto: ['BALANÇA DIGITAL', '1G DE PRECISÃO'],
    PrecisaoAnel: ['1g', 'GRAMA POR GRAMA'],
    FechamentoCTA: ['PASSO FINAL', '1G DE PRECISÃO'],
  };

  return (
    <AbsoluteFill>
      <TemplatePhysical
        videoSrc={videoSrcNorm}
        videoExists={videoExists}
        totalFrames={totalFrames}
        cenas={config.cenas}
        usarTakesPorCena={config.usarTakesPorCena ?? false}
        staticSet={staticSet}
        estiloFase3={estiloFase3}
        palcoVivo={palcoVivoNode}
      >
        {estiloFase3 && estiloCinema3D && !ganchoAtivoCinema ? (
          <Janela3D
            corAcento={corAcentoFase3}
            rotulo={rotuloCardFase3}
            indicador={indicadorCardFase3}
            atmosfera={atmosferaPorTipo(cenaAtivaFase3.tipo)}
            ehFechamento={ehFechamentoFase3}
            satelites={satelitesPorCena[cenaAtivaFase3.tipo] ?? []}
          />
        ) : estiloFase3 && !estiloCinema3D ? (
          <Cartao3D
            corAcento={corAcentoFase3}
            rotulo={rotuloCardFase3}
            indicador={indicadorCardFase3}
            ehFechamento={ehFechamentoFase3}
          />
        ) : null}
        {content}
        {!estiloCinema3D ? ganchoNode : null}
      </TemplatePhysical>
      {/* Fase 4B: gancho, onda e HUD fora do clip do palco para ocupar
          a área superior segura completa (top >= 150, left >= 40). */}
      {estiloCinema3D ? ganchoNode : null}
      <CinemaOverlay />
      {estiloCinema3D ? (
        <>
          <OndinhaVoz
            words={config.timestamps?.words ?? []}
            fps={fps}
            cor={corAcentoFase3}
          />
          <MicroHudContador totalFrames={totalFrames} fps={fps} />
        </>
      ) : null}
      {estiloFase3 && cenaAtivaFase3.tipo === 'FechamentoCTA' ? <SetaCarrinho /> : null}
      {syncEnabled ? globalSfxNodes : null}
      {legendaNode}
      {config.audioSrc ? (
        <Audio
          src={staticFile(config.audioSrc)}
          volume={(frame) => {
            const emSomReal = trechosSomReal.some(
              (trecho) => frame >= trecho.start && frame < trecho.end,
            );
            return emSomReal ? 0 : 1;
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

export const MotorVendas: React.FC<{config: MotorSpec}> = ({config}) => (
  <MotionPersonalityProvider archetype={resolveMotorArchetype(config)}>
    <MotorVendasCanvas config={config} />
  </MotionPersonalityProvider>
);
