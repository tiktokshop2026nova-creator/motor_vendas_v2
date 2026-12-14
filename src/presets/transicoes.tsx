import React from 'react';
import {Easing, Img, interpolate, interpolateColors} from 'remotion';
import {PalcoClaroVivo3D} from '../components/PalcoClaroVivo3D';
import {PalcoEscuroVivo3D} from '../components/PalcoEscuroVivo3D';
import {
  CLAMP,
  EASE_IN_OUT_CUBIC,
  EASE_OUT_CUBIC,
  FONT_BODY,
  PRESET_COLORS,
  easeExpo,
  hexToRgba,
  lerp,
  resolveAssetSrc,
  useResolvedFrame,
} from './shared';

// ============================================================================
// 1. TransicaoCortina5050
// Extraído de: BalancaCompleta33s (BlocoGanchoEscuro) & TestePadrao4Frames12s
// ============================================================================

export interface TransicaoCortina5050Props {
  /** Frame lógico opcional (padrão: useCurrentFrame()). */
  frame?: number;
  /** Frame em que o vídeo tela cheia inicia a quebra para 50/50. */
  inicio?: number;
  /** Duração da abertura da cortina em frames. */
  duracao?: number;
  /** Conteúdo do vídeo em loop (inicia 100% e comprime para metade inferior). */
  conteudoVideo: React.ReactNode;
  /** Conteúdo do palco superior revelado pela cortina (0..alturaPalcoSuperior). */
  palcoSuperior?: React.ReactNode;
  /** Conteúdo textual sobre o vídeo tela cheia que sai antes/durante a quebra. */
  overlayGancho?: React.ReactNode;
  /** Altura do palco superior final (padrão 800). */
  alturaPalcoSuperior?: number;
  /** Altura da divisória central (padrão 100). */
  alturaDivisoria?: number;
  largura?: number;
  alturaTotal?: number;
  /** Progresso da barra na divisória (0..1). */
  progressoDivisoria?: number;
  /** Texto da cápsula central (padrão travado: "• RAIO-X"). */
  capsulaTexto?: string;
  /** Push-in suave sobre o vídeo antes da quebra. */
  pushScaleMax?: number;
  /** Exibe o flash de linha luminosa ciano->verde na divisória durante a abertura. */
  mostrarFlashLinha?: boolean;
  style?: React.CSSProperties;
}

/**
 * Transição assinatura 100% -> 50/50: cortina abre o palco superior com camera kick,
 * comprime o vídeo real para a metade inferior e dispara um flash ciano curto na régua • RAIO-X.
 */
export const TransicaoCortina5050: React.FC<TransicaoCortina5050Props> = ({
  frame: frameProp,
  inicio = 72,
  duracao = 16,
  conteudoVideo,
  palcoSuperior,
  overlayGancho,
  alturaPalcoSuperior = 800,
  alturaDivisoria = 100,
  largura = 1080,
  alturaTotal = 1920,
  progressoDivisoria = 0.08,
  capsulaTexto = '• RAIO-X',
  pushScaleMax = 1.07,
  mostrarFlashLinha = true,
  style,
}) => {
  const frame = useResolvedFrame(frameProp);
  const fim = inicio + Math.max(1, duracao);
  const breakT = easeExpo(frame, inicio, fim);
  const breakOut = easeExpo(frame, inicio, inicio + Math.max(4, Math.round(duracao * 0.65)));

  const lowerTopFinal = alturaPalcoSuperior + alturaDivisoria;
  const lowerHeightFinal = alturaTotal - lowerTopFinal;
  const videoTop = lerp(0, lowerTopFinal, breakT);
  const videoH = Math.round(lerp(alturaTotal, lowerHeightFinal, breakT));

  const pushScale =
    frame <= inicio
      ? interpolate(frame, [0, Math.max(1, inicio)], [1, pushScaleMax], CLAMP)
      : interpolate(frame, [inicio, fim], [pushScaleMax, 1], CLAMP);

  const linhaT = easeExpo(frame, inicio, inicio + Math.max(4, Math.round(duracao * 0.5)));
  const linhaOp = interpolate(
    frame,
    [inicio, inicio + 3, fim - 4, fim],
    [0, 1, 1, 0],
    CLAMP,
  );
  const pct = Math.max(0, Math.min(1, progressoDivisoria)) * 100;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: largura,
        height: alturaTotal,
        overflow: 'hidden',
        backgroundColor: '#000000',
        ...style,
      }}
    >
      {/* Vídeo real: fullscreen antes de `inicio` -> metade inferior após `fim` */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: videoTop,
          width: largura,
          height: videoH,
          overflow: 'hidden',
          zIndex: 1,
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            transform: `scale(${pushScale})`,
            transformOrigin: '50% 50%',
          }}
        >
          {conteudoVideo}
        </div>
      </div>

      {/* Vinheta de legibilidade que reduz suavemente na transição */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 2,
          pointerEvents: 'none',
          backgroundImage:
            'radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.42) 100%), linear-gradient(180deg, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0) 34%, rgba(0,0,0,0) 68%, rgba(0,0,0,0.42) 100%)',
          opacity: 1 - breakT * 0.45,
        }}
      />

      {/* Cortina superior abrindo o palco analítico com camera kick */}
      {breakT > 0 ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: largura,
            height: Math.round(alturaPalcoSuperior * breakT),
            overflow: 'hidden',
            zIndex: 3,
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: largura,
              height: alturaPalcoSuperior,
              transform: `translateY(${(1 - breakT) * 24}px) scale(${1.06 - 0.06 * breakT})`,
              transformOrigin: '50% 50%',
            }}
          >
            {palcoSuperior ?? (
              <PalcoClaroVivo3D frame={frame} width={largura} height={alturaPalcoSuperior} />
            )}
          </div>
        </div>
      ) : null}

      {/* Divisória • RAIO-X revelada a partir do corte */}
      {frame >= inicio ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: alturaPalcoSuperior,
            width: largura,
            height: alturaDivisoria,
            zIndex: 4,
            opacity: breakT,
            backgroundColor: '#111418',
            borderTop: '1px solid rgba(255,255,255,0.12)',
            boxShadow: '0 -10px 26px rgba(15,23,42,0.18)',
            display: 'flex',
            alignItems: 'center',
            padding: '0 44px',
            boxSizing: 'border-box',
            gap: 24,
          }}
        >
          <div
            style={{
              flex: 1,
              height: 10,
              borderRadius: 999,
              backgroundColor: 'rgba(255,255,255,0.14)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${pct}%`,
                height: '100%',
                borderRadius: 999,
                background: `linear-gradient(90deg, ${PRESET_COLORS.blue}, ${PRESET_COLORS.greenBright})`,
              }}
            />
          </div>
          <div
            style={{
              padding: '9px 26px',
              borderRadius: 999,
              backgroundColor: '#1B1F24',
              border: '1px solid rgba(255,255,255,0.22)',
              color: '#FFFFFF',
              fontFamily: FONT_BODY,
              fontSize: 19,
              fontWeight: 800,
              letterSpacing: 3.5,
              whiteSpace: 'nowrap',
            }}
          >
            {capsulaTexto}
          </div>
        </div>
      ) : null}

      {/* Flash ciano curto na linha divisória */}
      {mostrarFlashLinha ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: lowerTopFinal - 2,
            width: largura,
            height: 4,
            zIndex: 6,
            background: `linear-gradient(90deg, ${PRESET_COLORS.blue} 0%, ${PRESET_COLORS.cyan} 48%, ${PRESET_COLORS.greenBright} 100%)`,
            boxShadow: `0 0 18px ${hexToRgba(PRESET_COLORS.cyan, 0.8)}, 0 0 8px ${hexToRgba(PRESET_COLORS.greenBright, 0.9)}`,
            transform: `scaleX(${linhaT})`,
            transformOrigin: '0% 50%',
            opacity: linhaOp,
          }}
        />
      ) : null}

      {/* Overlay de texto do gancho subindo e sumindo na transição */}
      {overlayGancho && breakOut < 1 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 5,
            pointerEvents: 'none',
            opacity: 1 - breakOut,
            transform: `translateY(${-breakOut * 54}px)`,
          }}
        >
          {overlayGancho}
        </div>
      ) : null}
    </div>
  );
};

// ============================================================================
// 2. TransicaoScannerRaioX
// Extraído de: src/components/TransicaoRaioX.tsx
// ============================================================================

export interface TransicaoScannerRaioXProps {
  frame?: number;
  /** Frame de início da transição (duração total padrão = 60 frames). */
  inicio?: number;
  /** Duração total da transição em frames. */
  duracao?: number;
  /** Caminho do PNG recortado do produto protagonista (opcional). */
  produtoSrc?: string;
  /** Proporção largura / altura do PNG do produto. */
  produtoAspecto?: number;
  /** Caixa inicial do produto durante o scanner central. */
  produtoOrigem?: {left: number; top: number; width: number};
  /** Caixa final do produto ao voltar para o palco 50/50. */
  produtoDestino?: {left: number; top: number; width: number};
  /** Texto da cápsula ativada na divisória (padrão: "• RAIO-X"). */
  capsulaTexto?: string;
  /** Cor primária do feixe e anel inicial. */
  corPrimaria?: string;
  /** Cor secundária de confirmação. */
  corConfirmacao?: string;
  largura?: number;
  alturaTotal?: number;
  alturaPalcoSuperior?: number;
  /** Palco escuro customizado durante o scanner (padrão: PalcoEscuroVivo3D). */
  palcoScanner?: React.ReactNode;
  /** Palco claro customizado revelado no retorno ao 50/50 (padrão: PalcoClaroVivo3D). */
  palcoRetorno?: React.ReactNode;
}

const MARCAS_SCANNER_Y = [690, 810, 930, 1050, 1170];

/**
 * Transição assinatura • RAIO-X: a cápsula da divisória pulsa, expande um painel
 * escuro em tela cheia, varre o produto com feixe luminoso e retorna ao 50/50
 * deslizando o produto protagonista para a posição final.
 */
export const TransicaoScannerRaioX: React.FC<TransicaoScannerRaioXProps> = ({
  frame: frameProp,
  inicio = 0,
  duracao = 60,
  produtoSrc,
  produtoAspecto = 1,
  produtoOrigem = {left: 160, top: 674, width: 760},
  produtoDestino = {left: 44, top: 335, width: 430},
  capsulaTexto = '• RAIO-X',
  corPrimaria = PRESET_COLORS.blue,
  corConfirmacao = PRESET_COLORS.greenBright,
  largura = 1080,
  alturaTotal = 1920,
  alturaPalcoSuperior = 800,
  palcoScanner,
  palcoRetorno,
}) => {
  const frameAtual = useResolvedFrame(frameProp);
  const local = frameAtual - inicio;
  if (local < 0 || local >= duracao) return null;

  // Normaliza tempos relativos para qualquer duração mantendo a coreografia de 60f
  const k = duracao / 60;
  const expandirT = easeExpo(local, 12 * k, 22 * k);
  const recolherT = easeExpo(local, 46 * k, 58 * k);
  const deslizeT = easeExpo(local, 46 * k, 58 * k);

  const topoClip = lerp(41.67, 0, expandirT);
  const baixoExpande = lerp(53.12, 0, expandirT);
  const baixoClip = lerp(baixoExpande, 58.33, recolherT);
  const painelClip = `inset(${topoClip}% 0% ${baixoClip}% 0%)`;
  const produtoClip = `inset(${topoClip}% 0% ${baixoExpande}% 0%)`;

  const prodL = lerp(produtoOrigem.left, produtoDestino.left, deslizeT);
  const prodT = lerp(produtoOrigem.top, produtoDestino.top, deslizeT);
  const prodW = lerp(produtoOrigem.width, produtoDestino.width, deslizeT);
  const prodH = Math.round(prodW / Math.max(0.1, produtoAspecto));
  const produtoOp = easeExpo(local, 12 * k, 18 * k);

  const feixeT = interpolate(local, [16 * k, 40 * k], [0, 1], CLAMP);
  const feixeY = 600 + feixeT * 720;
  const feixeOp = interpolate(
    local,
    [14 * k, 16 * k, 42 * k, 46 * k],
    [0, 1, 1, 0],
    CLAMP,
  );
  const tintaAlt = Math.max(0, Math.min(572, feixeY - 674));
  const claroOp = easeExpo(local, 50 * k, 59 * k);

  const pulsoT = interpolate(local, [0, 12 * k], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT_CUBIC,
  });
  const anelTam = lerp(170, 470, pulsoT);
  const anelOp = Math.pow(1 - pulsoT, 0.55) * 0.95;
  const corAnel = interpolateColors(pulsoT, [0, 1], [corPrimaria, corConfirmacao]);
  const brilhoCapsula = interpolate(
    local,
    [0, 2 * k, 6 * k, 12 * k],
    [0, 1, 0.6, 0],
    CLAMP,
  );
  const escalaCapsula = interpolate(local, [0, 3 * k, 7 * k], [1.07, 1.03, 1], CLAMP);

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: largura,
        height: alturaTotal,
        zIndex: 30,
        pointerEvents: 'none',
      }}
    >
      {/* Painel escuro scanner expandindo da faixa central */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: largura,
          height: alturaTotal,
          clipPath: painelClip,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: PRESET_COLORS.stageDark,
            opacity: expandirT,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 560,
            width: largura,
            height: alturaPalcoSuperior,
            opacity: expandirT,
          }}
        >
          {palcoScanner ?? (
            <PalcoEscuroVivo3D frame={frameAtual} width={largura} height={alturaPalcoSuperior} />
          )}
        </div>

        {/* Rastro de leitura */}
        <div
          style={{
            position: 'absolute',
            left: 160,
            top: 674,
            width: 760,
            height: tintaAlt,
            backgroundColor: 'rgba(34,211,238,0.04)',
            opacity: feixeOp,
          }}
        />

        {/* Feixe luminoso + micro-marcações laterais */}
        <div style={{position: 'absolute', inset: 0, opacity: feixeOp}}>
          <div
            style={{
              position: 'absolute',
              left: 90,
              top: feixeY - 132,
              width: 900,
              height: 132,
              background:
                'linear-gradient(180deg, rgba(34,211,238,0) 0%, rgba(34,211,238,0.05) 55%, rgba(56,189,248,0.16) 100%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 90,
              top: feixeY,
              width: 900,
              height: 3,
              borderRadius: 2,
              background: `linear-gradient(90deg, rgba(34,211,238,0) 0%, ${PRESET_COLORS.cyan} 18%, ${corPrimaria} 42%, ${corConfirmacao} 62%, ${PRESET_COLORS.cyan} 82%, rgba(34,211,238,0) 100%)`,
              boxShadow: `0 0 18px ${hexToRgba(PRESET_COLORS.cyan, 0.75)}, 0 0 6px ${hexToRgba(corConfirmacao, 0.8)}`,
            }}
          />
          {MARCAS_SCANNER_Y.map((y) => {
            const op = interpolate(feixeY, [y - 8, y + 8], [0, 1], CLAMP);
            return (
              <React.Fragment key={`marca-${y}`}>
                <div
                  style={{
                    position: 'absolute',
                    left: 96,
                    top: y,
                    width: 46,
                    height: 2,
                    backgroundColor: PRESET_COLORS.cyan,
                    opacity: op,
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    left: 938,
                    top: y,
                    width: 46,
                    height: 2,
                    backgroundColor: corConfirmacao,
                    opacity: op,
                  }}
                />
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Palco claro revelado ao voltar para 50/50 */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: largura,
          height: alturaPalcoSuperior,
          opacity: claroOp,
          overflow: 'hidden',
        }}
      >
        {palcoRetorno ?? (
          <PalcoClaroVivo3D frame={frameAtual} width={largura} height={alturaPalcoSuperior} />
        )}
      </div>

      {/* Produto protagonista deslizando do centro para a posição final */}
      {produtoSrc ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            clipPath: produtoClip,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: prodL,
              top: prodT,
              width: prodW,
              height: prodH,
              opacity: produtoOp,
            }}
          >
            <Img
              src={resolveAssetSrc(produtoSrc)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                filter: 'drop-shadow(0 18px 20px rgba(2,6,12,0.45))',
              }}
            />
          </div>
        </div>
      ) : null}

      {/* Pulso de ativação na cápsula */}
      {local <= 12 * k ? (
        <>
          <div
            style={{
              position: 'absolute',
              left: 927 - anelTam / 2,
              top: 850 - anelTam / 2,
              width: anelTam,
              height: anelTam,
              borderRadius: '50%',
              border: `3px solid ${corAnel}`,
              boxShadow: `0 0 26px ${corAnel}`,
              opacity: anelOp,
            }}
          />
          <div
            style={{
              position: 'absolute',
              right: 56,
              top: 850,
              transform: `translateY(-50%) scale(${escalaCapsula})`,
              padding: '10px 30px 11px',
              borderRadius: 999,
              backgroundColor: '#1B1F24',
              border: '1px solid rgba(255,255,255,0.20)',
              boxShadow: `0 10px 22px rgba(0,0,0,0.38), 0 0 ${34 * brilhoCapsula}px ${hexToRgba(corConfirmacao, brilhoCapsula)}`,
              display: 'flex',
              alignItems: 'center',
              gap: 11,
              color: '#FFFFFF',
              fontFamily: FONT_BODY,
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: 4,
              whiteSpace: 'nowrap',
              opacity: brilhoCapsula,
            }}
          >
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: 5,
                backgroundColor: corConfirmacao,
                flexShrink: 0,
              }}
            />
            {capsulaTexto}
          </div>
        </>
      ) : null}
    </div>
  );
};

// ============================================================================
// 3. TransicaoVarreduraLuz
// Extraído de: src/components/VarreduraLuzRaioX.tsx & Comercial6s (faixa virada)
// ============================================================================

export interface TransicaoVarreduraLuzProps {
  frame?: number;
  inicio?: number;
  periodo?: number;
  duracaoVarredura?: number;
  cor?: string;
  opacidadeMaxima?: number;
  raio?: number;
  inclinacaoDeg?: number;
  repetir?: boolean;
}

/**
 * Feixe de luz inclinado determinístico que varre um palco ou card,
 * útil para viradas de tema (claro -> escuro) ou brilho periódico de vidro.
 */
export const TransicaoVarreduraLuz: React.FC<TransicaoVarreduraLuzProps> = ({
  frame: frameProp,
  inicio = 0,
  periodo = 90,
  duracaoVarredura = 36,
  cor = '#67E8F9',
  opacidadeMaxima = 0.2,
  raio = 24,
  inclinacaoDeg = -16,
  repetir = false,
}) => {
  const frame = useResolvedFrame(frameProp);
  const local = frame - inicio;
  const pSeg = Math.max(1, periodo);
  const dSeg = Math.max(1, duracaoVarredura);
  const ciclo = repetir ? ((local % pSeg) + pSeg) % pSeg : local;
  const ativa = local >= 0 && ciclo <= dSeg;

  const p = ativa
    ? interpolate(ciclo, [0, dSeg], [0, 1], {
        ...CLAMP,
        easing: Easing.inOut(Easing.cubic),
      })
    : 0;
  const envelope = ativa ? Math.sin(p * Math.PI) : 0;
  const x = -45 + p * 190;
  const pico = Math.max(
    0.08,
    Math.min(opacidadeMaxima, 0.08 + envelope * (opacidadeMaxima - 0.08)),
  );

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        borderRadius: raio,
        pointerEvents: 'none',
        opacity: ativa ? 1 : 0,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: `${x - 18}%`,
          top: '-25%',
          width: '34%',
          height: '150%',
          transform: `skewX(${inclinacaoDeg}deg)`,
          background: `linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,${pico * 0.45}) 38%, ${hexToRgba(cor, pico * 0.8)} 62%, rgba(255,255,255,${pico * 0.35}) 82%, rgba(255,255,255,0) 100%)`,
          opacity: envelope * 0.85,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: `${x}%`,
          top: '-25%',
          width: '16%',
          height: '150%',
          transform: `skewX(${inclinacaoDeg}deg)`,
          background: `linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,${pico * 0.7}) 42%, rgba(255,255,255,${pico}) 55%, rgba(255,255,255,0) 100%)`,
        }}
      />
    </div>
  );
};

// ============================================================================
// 4. TransicaoDeslizeEditorial
// Extraído de: TemplateEditorialProva, Ritmo35s (janela) & OrganismoVivo32s
// ============================================================================

export interface TransicaoDeslizeEditorialProps {
  children: React.ReactNode;
  frame?: number;
  inicio: number;
  fim?: number;
  duracaoEntrada?: number;
  duracaoSaida?: number;
  deslocamentoX?: number;
  deslocamentoY?: number;
  escalaInicial?: number;
  rotacaoYDeg?: number;
  style?: React.CSSProperties;
}

/**
 * Transição editorial limpa entre sub-cenas (deslize curto + crossfade + micro-escala 2.5D),
 * evitando cortes secos sem vida ou telas mortas.
 */
export const TransicaoDeslizeEditorial: React.FC<TransicaoDeslizeEditorialProps> = ({
  children,
  frame: frameProp,
  inicio,
  fim,
  duracaoEntrada = 10,
  duracaoSaida = 8,
  deslocamentoX = 36,
  deslocamentoY = 0,
  escalaInicial = 0.96,
  rotacaoYDeg = 0,
  style,
}) => {
  const frame = useResolvedFrame(frameProp);
  const entrada = easeExpo(frame, inicio, inicio + Math.max(1, duracaoEntrada));
  const saida =
    fim !== undefined
      ? interpolate(frame, [fim - Math.max(1, duracaoSaida), fim], [0, 1], {
          ...CLAMP,
          easing: EASE_IN_OUT_CUBIC,
        })
      : 0;

  const opacidade = Math.min(entrada, 1 - saida);
  if (opacidade <= 0.001) return null;

  const tx = (1 - entrada) * deslocamentoX - saida * deslocamentoX;
  const ty = (1 - entrada) * deslocamentoY - saida * deslocamentoY;
  const escala = lerp(escalaInicial, 1, entrada) - saida * (1 - escalaInicial) * 0.75;
  const rotY = (1 - entrada) * rotacaoYDeg - saida * rotacaoYDeg;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        opacity: opacidade,
        transform: `perspective(1200px) translate3d(${tx}px, ${ty}px, 0) scale(${escala}) rotateY(${rotY}deg)`,
        transformOrigin: '50% 50%',
        ...style,
      }}
    >
      {children}
    </div>
  );
};
