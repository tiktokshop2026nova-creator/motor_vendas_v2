import React from 'react';
import {Easing, interpolate, spring, useVideoConfig} from 'remotion';
import {agruparBlocosKaraoke, type TimestampWord} from '../audio/sync';
import {
  CLAMP,
  EASE_IN_OUT_CUBIC,
  EASE_OUT_CUBIC,
  EASE_OUT_EXPO,
  FONT_BODY,
  FONT_TITLE,
  PRESET_COLORS,
  easeExpo,
  hexToRgba,
  useResolvedFrame,
} from './shared';

// ============================================================================
// 1. TextoMascaraSlide
// Extraído de: TestePadrao4Frames12s (MascaraLinha / MascaraLateral) & BalancaCompleta33s
// ============================================================================

export type MascaraDirecao = 'cima' | 'baixo' | 'esquerda' | 'direita';

export interface TextoMascaraSlideProps {
  children: React.ReactNode;
  /** Frame lógico opcional (padrão: useCurrentFrame()). */
  frame?: number;
  /** Frame de início da revelação. */
  inicio?: number;
  /** Duração da entrada em frames. */
  duracao?: number;
  /** Frame opcional de saída antecipada. */
  fim?: number;
  /** Duração da saída em frames. */
  duracaoSaida?: number;
  /** Direção da máscara na entrada. */
  direcao?: MascaraDirecao;
  /** Escala inicial sutil (ex.: 1.12 -> 1.0 como no gancho). */
  escalaInicial?: number;
  /** Estilo aplicado ao container externo com overflow hidden. */
  style?: React.CSSProperties;
}

/**
 * Revela texto ou bloco por máscara rígida (overflow: hidden + translate determinístico),
 * com suporte a saída antecipada e assentamento de escala.
 */
export const TextoMascaraSlide: React.FC<TextoMascaraSlideProps> = ({
  children,
  frame: frameProp,
  inicio = 0,
  duracao = 10,
  fim,
  duracaoSaida = 8,
  direcao = 'baixo',
  escalaInicial = 1,
  style,
}) => {
  const frame = useResolvedFrame(frameProp);
  const p = interpolate(frame, [inicio, inicio + Math.max(1, duracao)], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT_EXPO,
  });

  const saida =
    fim !== undefined
      ? interpolate(frame, [fim - Math.max(1, duracaoSaida), fim], [0, 1], {
          ...CLAMP,
          easing: EASE_IN_OUT_CUBIC,
        })
      : 0;

  const escala = interpolate(p, [0, 1], [escalaInicial, 1], CLAMP);

  let tx = 0;
  let ty = 0;
  const restante = 1 - p;
  if (direcao === 'baixo') ty = restante * 112;
  if (direcao === 'cima') ty = -restante * 112;
  if (direcao === 'esquerda') tx = -restante * 105;
  if (direcao === 'direita') tx = restante * 105;

  const opacidade = (p > 0 ? 1 : 0) * (1 - saida);
  const tySaida = -saida * 28;

  return (
    <div style={{overflow: 'hidden', ...style}}>
      <div
        style={{
          opacity: opacidade,
          transform: `translate3d(${tx}%, ${ty + tySaida}%, 0) scale(${escala})`,
          transformOrigin: '50% 100%',
        }}
      >
        {children}
      </div>
    </div>
  );
};

// ============================================================================
// 2. MancheteCaixaDestaque
// Extraído de: BeatGancho (TestePadrao4Frames12s), BlocoGanchoEscuro (BalancaCompleta33s),
//              GanchoCinema3D & CONTEXTO_MESTRE (Anton + Caixa Vermelha/Verde + Pílula Âmbar)
// ============================================================================

export interface MancheteCaixaDestaqueProps {
  /** Linha superior em branco ou cor neutra (ex.: "QUANTOS" ou "SEU OLHO NÃO MEDE"). */
  linhaSuperior?: string;
  /** Prefixo opcional na mesma linha da caixa (ex.: "ELE"). */
  prefixoDestaque?: string;
  /** Palavra ou expressão dentro da caixa sólida colorida (ex.: "GRAMAS?" / "TE ENGANA"). */
  textoCaixa: string;
  /** Pílula opcional de open-loop abaixo da manchete (ex.: "GUARDA O PALPITE"). */
  pilulaOpenLoop?: string;
  frame?: number;
  inicio?: number;
  delayCaixa?: number;
  delayPilula?: number;
  /** Modo de entrada da caixa: 'wipe' (clipPath horizontal) ou 'mascara' (slide vertical). */
  modoCaixa?: 'wipe' | 'mascara';
  tamanhoFonte?: number;
  corTexto?: string;
  corCaixa?: string;
  corTextoCaixa?: string;
  corPilula?: string;
  corTextoPilula?: string;
  /** Push-in contínuo sutil (ex.: 1 -> 1.04). */
  pushInFinal?: number;
  duracaoPushIn?: number;
  style?: React.CSSProperties;
}

/**
 * Tipografia cinética gigante em Anton MAIÚSCULAS com palavra-chave em caixa semântica
 * de alto contraste e pílula opcional de open loop pulsante.
 */
export const MancheteCaixaDestaque: React.FC<MancheteCaixaDestaqueProps> = ({
  linhaSuperior,
  prefixoDestaque,
  textoCaixa,
  pilulaOpenLoop,
  frame: frameProp,
  inicio = 0,
  delayCaixa = 4,
  delayPilula = 14,
  modoCaixa = 'wipe',
  tamanhoFonte = 112,
  corTexto = PRESET_COLORS.white,
  corCaixa = PRESET_COLORS.red,
  corTextoCaixa = PRESET_COLORS.white,
  corPilula = PRESET_COLORS.amber,
  corTextoPilula = PRESET_COLORS.inkDark,
  pushInFinal = 1.04,
  duracaoPushIn = 60,
  style,
}) => {
  const frame = useResolvedFrame(frameProp);
  const local = frame - inicio;
  const pLinha = easeExpo(local, 0, 9);
  const escalaLinha = interpolate(local, [0, 9], [1.1, 1], {...CLAMP, easing: EASE_OUT_EXPO});

  const pCaixa = easeExpo(local, delayCaixa, delayCaixa + 9);
  const pPilula = easeExpo(local, delayPilula, delayPilula + 11);
  const push = interpolate(local, [delayPilula, delayPilula + duracaoPushIn], [1, pushInFinal], CLAMP);
  const pulsoPilula = 0.55 + Math.sin(Math.max(0, local - delayPilula) * 0.22) * 0.2;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        transform: `scale(${push})`,
        transformOrigin: '50% 50%',
        pointerEvents: 'none',
        ...style,
      }}
    >
      {linhaSuperior ? (
        <div style={{overflow: 'hidden'}}>
          <div
            style={{
              fontFamily: FONT_TITLE,
              fontSize: tamanhoFonte,
              lineHeight: 1.02,
              letterSpacing: 1.5,
              textTransform: 'uppercase',
              color: corTexto,
              textShadow: '0 10px 30px rgba(0,0,0,0.45)',
              transform: `translateY(${(1 - pLinha) * 112}%) scale(${escalaLinha})`,
              transformOrigin: '50% 100%',
            }}
          >
            {linhaSuperior}
          </div>
        </div>
      ) : null}

      <div
        style={{
          marginTop: linhaSuperior ? 16 : 0,
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'center',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        {prefixoDestaque ? (
          <span
            style={{
              fontFamily: FONT_TITLE,
              fontSize: tamanhoFonte,
              lineHeight: 1.05,
              textTransform: 'uppercase',
              color: corTexto,
              textShadow: '0 10px 28px rgba(0,0,0,0.4)',
              transform: `translateY(${(1 - pCaixa) * 112}%)`,
              display: 'inline-block',
            }}
          >
            {prefixoDestaque}
          </span>
        ) : null}

        <span
          style={{
            display: 'inline-block',
            backgroundColor: corCaixa,
            color: corTextoCaixa,
            fontFamily: FONT_TITLE,
            fontSize: tamanhoFonte,
            lineHeight: 1.04,
            textTransform: 'uppercase',
            padding: '10px 32px 18px',
            borderRadius: 12,
            boxShadow: `0 18px 40px ${hexToRgba(corCaixa, 0.45)}, 0 0 0 1px rgba(255,255,255,0.14) inset`,
            clipPath:
              modoCaixa === 'wipe' ? `inset(0 ${(1 - pCaixa) * 100}% 0 0)` : undefined,
            transform:
              modoCaixa === 'mascara' ? `translateY(${(1 - pCaixa) * 112}%)` : undefined,
          }}
        >
          {textoCaixa}
        </span>
      </div>

      {pilulaOpenLoop ? (
        <div style={{overflow: 'hidden', marginTop: 34}}>
          <div
            style={{
              display: 'inline-block',
              backgroundColor: corPilula,
              color: corTextoPilula,
              fontFamily: FONT_BODY,
              fontSize: Math.max(24, Math.round(tamanhoFonte * 0.28)),
              fontWeight: 800,
              letterSpacing: 3,
              textTransform: 'uppercase',
              padding: '14px 36px 16px',
              borderRadius: 999,
              boxShadow: `0 0 ${26 + pulsoPilula * 24}px ${hexToRgba(corPilula, 0.45 + pulsoPilula * 0.25)}, 0 12px 26px rgba(0,0,0,0.4)`,
              transform: `translateY(${(1 - pPilula) * 112}%)`,
            }}
          >
            {pilulaOpenLoop}
          </div>
        </div>
      ) : null}
    </div>
  );
};

// ============================================================================
// 3. CarimboImpacto
// Extraído de: GanchoCinema3D (-50%), Comercial6s (RESOLVIDO),
//              TestePadrao4Frames12s (≠), BalancaCompleta33s (FORÇA DE VONTADE + risca)
// ============================================================================

export interface CarimboImpactoProps {
  /** Texto principal do carimbo (ex.: "−50%", "RESOLVIDO", "≠", "SEM ERRO"). */
  texto: string;
  frame?: number;
  inicio?: number;
  /** Variante visual: carimbo sólido/contornado, número gigante ou texto riscado. */
  variante?: 'selo' | 'numero' | 'riscado';
  cor?: string;
  corFundo?: string;
  tamanhoFonte?: number;
  rotacaoDeg?: number;
  escalaInicial?: number;
  /** Ativa brilho radial suave atrás do carimbo. */
  mostrarGlow?: boolean;
  /** Ativa micro-tremor horizontal determinístico de 6 frames no impacto. */
  microShake?: boolean;
  style?: React.CSSProperties;
}

/**
 * Carimbo de impacto determinístico com mola seca (overshoot de escala -> 1.0),
 * inclinação editorial, glow radial opcional ou risco animado (variante 'riscado').
 */
export const CarimboImpacto: React.FC<CarimboImpactoProps> = ({
  texto,
  frame: frameProp,
  inicio = 0,
  variante = 'selo',
  cor = PRESET_COLORS.red,
  corFundo = 'rgba(255,255,255,0.95)',
  tamanhoFonte = 42,
  rotacaoDeg = -8,
  escalaInicial = 1.48,
  mostrarGlow = true,
  microShake = false,
  style,
}) => {
  const frame = useResolvedFrame(frameProp);
  const {fps} = useVideoConfig();
  const idade = frame - inicio;

  const s = spring({
    frame: Math.max(0, idade),
    fps,
    config: {damping: 12, stiffness: 220, mass: 0.55},
  });
  const opacidade = interpolate(idade, [0, 3], [0, 1], CLAMP);
  const escala = idade >= 0 ? interpolate(s, [0, 1], [escalaInicial, 1], CLAMP) : escalaInicial;
  const shake =
    microShake && idade >= 0 && idade <= 6
      ? interpolate(idade, [0, 1, 2, 3, 4, 5, 6], [0, -3, 2.5, -1.8, 1.2, -0.6, 0], CLAMP)
      : 0;
  const risca = easeExpo(idade, 6, 16);

  if (idade < 0) return null;

  return (
    <div
      style={{
        position: 'relative',
        display: 'inline-block',
        opacity: opacidade,
        transform: `translateX(${shake}px) rotate(${rotacaoDeg}deg) scale(${escala})`,
        transformOrigin: '50% 50%',
        pointerEvents: 'none',
        ...style,
      }}
    >
      {mostrarGlow ? (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: '150%',
            height: '180%',
            borderRadius: '50%',
            transform: 'translate(-50%, -50%)',
            background: `radial-gradient(circle, ${hexToRgba(cor, 0.28)} 0%, ${hexToRgba(cor, 0.08)} 52%, rgba(0,0,0,0) 75%)`,
            zIndex: 0,
          }}
        />
      ) : null}

      {variante === 'selo' ? (
        <div
          style={{
            position: 'relative',
            zIndex: 1,
            padding: '10px 24px',
            borderRadius: 12,
            border: `4px solid ${cor}`,
            backgroundColor: corFundo,
            color: cor,
            fontFamily: FONT_BODY,
            fontSize: tamanhoFonte,
            fontWeight: 900,
            letterSpacing: 2.8,
            textTransform: 'uppercase',
            lineHeight: 1,
            whiteSpace: 'nowrap',
            boxShadow: `0 12px 26px ${hexToRgba(cor, 0.26)}`,
          }}
        >
          {texto}
        </div>
      ) : variante === 'numero' ? (
        <div
          style={{
            position: 'relative',
            zIndex: 1,
            color: cor,
            fontFamily: FONT_TITLE,
            fontSize: tamanhoFonte,
            lineHeight: 0.95,
            letterSpacing: -3,
            whiteSpace: 'nowrap',
            textShadow: `0 12px 30px ${hexToRgba(cor, 0.45)}`,
          }}
        >
          {texto}
        </div>
      ) : (
        <div style={{position: 'relative', zIndex: 1, display: 'inline-block'}}>
          <span
            style={{
              fontFamily: FONT_TITLE,
              fontSize: tamanhoFonte,
              lineHeight: 1,
              letterSpacing: 1,
              color: PRESET_COLORS.white,
              textTransform: 'uppercase',
            }}
          >
            {texto}
          </span>
          <div
            style={{
              position: 'absolute',
              left: '-3%',
              top: '50%',
              width: `${risca * 106}%`,
              height: Math.max(5, Math.round(tamanhoFonte * 0.11)),
              marginTop: -Math.round(tamanhoFonte * 0.055),
              borderRadius: 4,
              backgroundColor: cor,
              boxShadow: `0 0 12px ${hexToRgba(cor, 0.5)}`,
            }}
          />
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 4. LegendaKaraokePalavra
// Extraído de: src/components/LegendaKaraoke.tsx
// ============================================================================

export interface LegendaKaraokePalavraProps {
  /** Lista de palavras com timestamps em segundos. */
  words: TimestampWord[];
  frame?: number;
  fps?: number;
  maxPalavras?: number;
  maxCaracteres?: number;
  maxPausaSec?: number;
  corAtiva?: string;
  corPassada?: string;
  corPendente?: string;
  corFundo?: string;
  corBorda?: string;
  tamanhoFonte?: number;
  larguraMaxima?: number;
  /** Posição vertical absoluta quando posicionado em palco (opcional). */
  top?: number;
  mostrarBarraProgresso?: boolean;
  style?: React.CSSProperties;
}

/**
 * Legenda cinética sincronizada palavra a palavra via timestamps reais,
 * com escala na palavra ativa, cor semântica de estado e barra de progresso do bloco.
 */
export const LegendaKaraokePalavra: React.FC<LegendaKaraokePalavraProps> = ({
  words,
  frame: frameProp,
  fps = 30,
  maxPalavras = 4,
  maxCaracteres = 26,
  maxPausaSec = 0.45,
  corAtiva = PRESET_COLORS.cartOrange,
  corPassada = PRESET_COLORS.green,
  corPendente = '#E2E8F0',
  corFundo = 'rgba(15, 23, 42, 0.88)',
  corBorda = 'rgba(37, 99, 235, 0.35)',
  tamanhoFonte = 36,
  larguraMaxima = 876,
  top,
  mostrarBarraProgresso = true,
  style,
}) => {
  const frame = useResolvedFrame(frameProp);

  const blocos = React.useMemo(
    () =>
      agruparBlocosKaraoke(words, {
        fps,
        maxPalavras,
        maxCaracteres,
        maxPausaSec,
      }),
    [words, fps, maxPalavras, maxCaracteres, maxPausaSec],
  );

  const blocoAtivo = React.useMemo(
    () => blocos.find((b) => frame >= b.startFrame && frame < b.endFrame) ?? null,
    [blocos, frame],
  );

  if (!blocoAtivo) return null;

  const progressoBloco = interpolate(
    frame,
    [blocoAtivo.startFrame, Math.max(blocoAtivo.startFrame + 1, blocoAtivo.endFrame)],
    [0, 1],
    {...CLAMP, easing: Easing.linear},
  );

  return (
    <div
      style={{
        position: top !== undefined ? 'absolute' : 'relative',
        left: top !== undefined ? 0 : undefined,
        top,
        width: top !== undefined ? 1080 : '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        pointerEvents: 'none',
        zIndex: 50,
        ...style,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 6,
          padding: '10px 24px',
          backgroundColor: corFundo,
          borderRadius: 16,
          border: `1.5px solid ${corBorda}`,
          boxShadow: '0 8px 32px rgba(15, 23, 42, 0.35), inset 0 1px 0 rgba(255,255,255,0.08)',
          maxWidth: larguraMaxima,
        }}
      >
        <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8}}>
          {blocoAtivo.palavras.map((p, idx) => {
            const isAtiva = frame >= p.startFrame && frame < p.endFrame;
            const isPassada = frame >= p.endFrame;
            const escala = interpolate(
              frame,
              [p.startFrame - 2, p.startFrame, p.endFrame, p.endFrame + 2],
              [1.0, 1.08, 1.08, 1.0],
              {...CLAMP, easing: EASE_OUT_CUBIC},
            );
            const cor = isAtiva ? corAtiva : isPassada ? corPassada : corPendente;
            const opacidade = isAtiva ? 1 : isPassada ? 0.92 : 0.78;

            return (
              <span
                key={`${blocoAtivo.startFrame}-${idx}`}
                style={{
                  display: 'inline-block',
                  transform: `scale(${escala})`,
                  transformOrigin: 'center center',
                  color: cor,
                  opacity: opacidade,
                  fontFamily: FONT_BODY,
                  fontWeight: isAtiva ? 800 : 700,
                  fontSize: tamanhoFonte,
                  lineHeight: 1.2,
                  letterSpacing: -0.5,
                  textShadow: isAtiva
                    ? `0 0 22px ${hexToRgba(corAtiva, 0.5)}, 0 2px 8px rgba(0,0,0,0.4)`
                    : '0 2px 8px rgba(0,0,0,0.4)',
                  whiteSpace: 'nowrap',
                }}
              >
                {p.text}
              </span>
            );
          })}
        </div>

        {mostrarBarraProgresso ? (
          <div
            style={{
              width: '100%',
              height: 3,
              backgroundColor: 'rgba(148,163,184,0.25)',
              borderRadius: 2,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${progressoBloco * 100}%`,
                height: '100%',
                background: `linear-gradient(90deg, ${PRESET_COLORS.blue}, ${corPassada})`,
                borderRadius: 2,
              }}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
};
