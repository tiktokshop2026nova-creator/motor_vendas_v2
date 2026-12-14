import React from 'react';
import {Easing, Img, interpolate, spring, useVideoConfig} from 'remotion';
import {
  CLAMP,
  EASE_OUT_CUBIC,
  EASE_OUT_EXPO,
  FONT_BODY,
  PRESET_COLORS,
  easeExpo,
  hexToRgba,
  resolveAssetSrc,
  useResolvedFrame,
} from './shared';
import {TransicaoVarreduraLuz} from './transicoes';

// ============================================================================
// 1. ProdutoPalcoFlutuante
// Extraído de: Ritmo35s (ProdutoPalco), BalancaCompleta33s (BlocoProvaBalanca),
//              TestePadrao4Frames12s (ColherLado) & Comercial6s (squash/drop)
// ============================================================================

export type EntradaProdutoTipo =
  | 'drop'
  | 'squash-drop'
  | 'slide-left'
  | 'slide-right'
  | 'scale'
  | 'none';

export interface ProdutoPalcoFlutuanteProps {
  /** Caminho do PNG recortado (asset em public/ ou URL). */
  src: string;
  /** Posição e dimensões no palco. */
  left: number;
  top: number;
  width: number;
  /** Proporção largura/altura do PNG (calcula height automaticamente se omitido height). */
  aspecto?: number;
  height?: number;
  frame?: number;
  inicio?: number;
  duracaoEntrada?: number;
  entrada?: EntradaProdutoTipo;
  /** Amplitude de flutuação vertical contínua em px (0 = estático). */
  flutuacaoAmplitude?: number;
  /** Velocidade angular da flutuação (padrão 0.055). */
  flutuacaoVelocidade?: number;
  /** Amplitude da micro-rotação contínua em graus. */
  rotacaoAmplitude?: number;
  /** Lista opcional de frames para micro-pulsos de escala sincronizados com batidas/fala. */
  pulsosFrames?: number[];
  /** Exibe sombra de contato realista abaixo do produto. */
  mostrarSombraContato?: boolean;
  sombraForte?: boolean;
  /** Cor opcional de halo radial de estúdio atrás do produto (ex.: "#2563EB"). */
  corHalo?: string;
  /** Drop shadow direto no PNG recortado. */
  dropShadow?: string;
  zIndex?: number;
  style?: React.CSSProperties;
}

/**
 * Destaque de produto PNG recortado sobre palco com entrada coreografada,
 * flutuação orgânica determinística, sombra de contato multicamada e halo opcional.
 */
export const ProdutoPalcoFlutuante: React.FC<ProdutoPalcoFlutuanteProps> = ({
  src,
  left,
  top,
  width,
  aspecto,
  height: heightProp,
  frame: frameProp,
  inicio = 0,
  duracaoEntrada = 14,
  entrada = 'scale',
  flutuacaoAmplitude = 5,
  flutuacaoVelocidade = 0.055,
  rotacaoAmplitude = 0.7,
  pulsosFrames = [],
  mostrarSombraContato = true,
  sombraForte = false,
  corHalo,
  dropShadow = '0 14px 18px rgba(15,23,42,0.22)',
  zIndex = 2,
  style,
}) => {
  const frame = useResolvedFrame(frameProp);
  const local = frame - inicio;
  if (local < 0) return null;

  const height = heightProp ?? (aspecto ? Math.round(width / aspecto) : width);
  const dur = Math.max(1, duracaoEntrada);
  const p = easeExpo(local, 0, dur);
  const opacidade = entrada === 'none' ? 1 : interpolate(local, [0, Math.min(5, dur)], [0, 1], CLAMP);

  let offsetX = 0;
  let offsetY = 0;
  let scaleX = 1;
  let scaleY = 1;

  if (entrada === 'drop') {
    offsetY = (1 - p) * -140;
  } else if (entrada === 'squash-drop') {
    const queda = interpolate(local, [0, dur], [0, 1], {
      ...CLAMP,
      easing: Easing.in(Easing.cubic),
    });
    offsetY = (1 - queda) * -280;
    const posBatida = Math.max(0, local - dur);
    const squash =
      local >= dur
        ? Math.sin(Math.min(posBatida * 0.9, Math.PI)) * Math.exp(-posBatida / 5)
        : 0;
    scaleX = 1 + 0.08 * squash;
    scaleY = 1 - 0.11 * squash;
  } else if (entrada === 'slide-left') {
    offsetX = (1 - p) * -220;
  } else if (entrada === 'slide-right') {
    offsetX = (1 - p) * 220;
  } else if (entrada === 'scale') {
    const s = 0.88 + p * 0.12;
    scaleX = s;
    scaleY = s;
  }

  let pulsoBeat = 0;
  for (const pf of pulsosFrames) {
    const d = frame - pf;
    if (d >= 0 && d <= 10) {
      pulsoBeat = Math.max(
        pulsoBeat,
        interpolate(d, [0, 3, 10], [0, 0.04, 0], CLAMP),
      );
    }
  }

  const flutuaY = Math.sin(frame * flutuacaoVelocidade) * flutuacaoAmplitude;
  const rotDeg = Math.sin(frame * (flutuacaoVelocidade * 0.72)) * rotacaoAmplitude;

  return (
    <div
      style={{
        position: 'absolute',
        left,
        top: top + flutuaY,
        width,
        height,
        zIndex,
        opacity: opacidade,
        transform: `translate3d(${offsetX}px, ${offsetY}px, 0) rotate(${rotDeg}deg) scale(${scaleX + pulsoBeat}, ${scaleY + pulsoBeat})`,
        transformOrigin: '50% 62%',
        pointerEvents: 'none',
        ...style,
      }}
    >
      {corHalo ? (
        <div
          style={{
            position: 'absolute',
            left: '-14%',
            top: '-10%',
            width: '128%',
            height: '120%',
            borderRadius: '50%',
            background: `radial-gradient(ellipse at center, ${hexToRgba(corHalo, 0.22)} 0%, ${hexToRgba(corHalo, 0.07)} 55%, rgba(0,0,0,0) 78%)`,
            zIndex: 0,
          }}
        />
      ) : null}

      {mostrarSombraContato ? (
        <>
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '92%',
              width: '78%',
              height: 36,
              transform: 'translateX(-50%)',
              borderRadius: '50%',
              background: `radial-gradient(ellipse at center, rgba(15,23,42,${sombraForte ? 0.36 : 0.24}) 0%, rgba(15,23,42,0.08) 58%, rgba(15,23,42,0) 80%)`,
              opacity: p,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '93%',
              width: '52%',
              height: 22,
              transform: 'translateX(-50%)',
              borderRadius: '50%',
              background: `radial-gradient(ellipse at center, rgba(15,23,42,${sombraForte ? 0.48 : 0.32}) 0%, rgba(15,23,42,0) 78%)`,
              opacity: p,
            }}
          />
        </>
      ) : null}

      <Img
        src={resolveAssetSrc(src)}
        style={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          filter: dropShadow ? `drop-shadow(${dropShadow})` : undefined,
        }}
      />
    </div>
  );
};

// ============================================================================
// 2. DestaqueCotasTecnicas
// Extraído de: Comercial6s (CotasBalanca) & OrganismoVivo32s (anel técnico giratório)
// ============================================================================

export interface DestaqueCotasTecnicasProps {
  /** Caixa alvo ao redor do produto. */
  left: number;
  top: number;
  width: number;
  height: number;
  frame?: number;
  inicio?: number;
  duracao?: number;
  rotuloTopo?: string;
  corHorizontal?: string;
  corVertical?: string;
  corAnel?: string;
  mostrarLaterais?: boolean;
  mostrarAnelGiratorio?: boolean;
  corFundoRotulo?: string;
}

/**
 * Retículo de cotas técnicas de engenharia que se desenham ao redor do PNG do produto
 * (cota superior com etiqueta + cotas laterais + anel tracejado rotativo opcional).
 */
export const DestaqueCotasTecnicas: React.FC<DestaqueCotasTecnicasProps> = ({
  left,
  top,
  width,
  height,
  frame: frameProp,
  inicio = 0,
  duracao = 18,
  rotuloTopo = 'PRECISÃO DIGITAL',
  corHorizontal = PRESET_COLORS.blue,
  corVertical = PRESET_COLORS.green,
  corAnel = PRESET_COLORS.red,
  mostrarLaterais = true,
  mostrarAnelGiratorio = false,
  corFundoRotulo = PRESET_COLORS.stageLight,
}) => {
  const frame = useResolvedFrame(frameProp);
  const fracao = interpolate(frame, [inicio, inicio + Math.max(1, duracao)], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT_CUBIC,
  });

  if (fracao <= 0) return null;

  const opExtremidade = interpolate(fracao, [0.7, 1], [0, 1], CLAMP);
  const opRotulo = interpolate(fracao, [0.35, 1], [0, 1], CLAMP);
  const corH = hexToRgba(corHorizontal, 0.58);
  const corV = hexToRgba(corVertical, 0.54);

  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width,
        height,
        pointerEvents: 'none',
        zIndex: 3,
      }}
    >
      {mostrarAnelGiratorio ? (
        <div
          style={{
            position: 'absolute',
            inset: -14,
            borderRadius: '50%',
            border: `2px dashed ${hexToRgba(corAnel, 0.34)}`,
            transform: `rotate(${frame * 0.8}deg)`,
            opacity: fracao,
          }}
        />
      ) : null}

      {/* Cota horizontal superior */}
      <div
        style={{
          position: 'absolute',
          left: 14,
          right: 14,
          top: -18,
          height: 2,
          backgroundColor: corH,
          transform: `scaleX(${fracao})`,
          transformOrigin: 'center center',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 14,
          top: -26,
          width: 2,
          height: 18,
          backgroundColor: corH,
          opacity: opExtremidade,
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: 14,
          top: -26,
          width: 2,
          height: 18,
          backgroundColor: corH,
          opacity: opExtremidade,
        }}
      />
      {rotuloTopo ? (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: -32,
            transform: 'translateX(-50%)',
            padding: '2px 12px',
            backgroundColor: corFundoRotulo,
            fontFamily: FONT_BODY,
            fontSize: 14,
            fontWeight: 800,
            letterSpacing: 3,
            color: 'rgba(15,23,42,0.62)',
            whiteSpace: 'nowrap',
            opacity: opRotulo,
          }}
        >
          {rotuloTopo}
        </div>
      ) : null}

      {/* Cotas verticais laterais */}
      {mostrarLaterais ? (
        <>
          <div
            style={{
              position: 'absolute',
              left: -14,
              top: 10,
              bottom: 10,
              width: 2,
              backgroundColor: corV,
              transform: `scaleY(${fracao})`,
              transformOrigin: 'top center',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: -22,
              top: 10,
              width: 18,
              height: 2,
              backgroundColor: corV,
              opacity: opExtremidade,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: -22,
              bottom: 10,
              width: 18,
              height: 2,
              backgroundColor: corV,
              opacity: opExtremidade,
            }}
          />
          <div
            style={{
              position: 'absolute',
              right: -14,
              top: 10,
              bottom: 10,
              width: 2,
              backgroundColor: corV,
              transform: `scaleY(${fracao})`,
              transformOrigin: 'top center',
            }}
          />
          <div
            style={{
              position: 'absolute',
              right: -22,
              top: 10,
              width: 18,
              height: 2,
              backgroundColor: corV,
              opacity: opExtremidade,
            }}
          />
          <div
            style={{
              position: 'absolute',
              right: -22,
              bottom: 10,
              width: 18,
              height: 2,
              backgroundColor: corV,
              opacity: opExtremidade,
            }}
          />
        </>
      ) : null}
    </div>
  );
};

// ============================================================================
// 3. VitrineVidro3D
// Extraído de: src/components/Janela3D.tsx & src/components/JanelaVidro3D.tsx
// ============================================================================

export interface VitrineVidro3DProps {
  children: React.ReactNode;
  frame?: number;
  inicio?: number;
  left?: number;
  top?: number;
  width?: number;
  height?: number;
  tema?: 'escuro' | 'claro';
  corAcento?: string;
  corHalo?: string;
  corVarredura?: string;
  rotuloEsquerdo?: string;
  indicadorDireito?: string;
  /** Até 2 chips satélites em profundidade Z. */
  satelites?: string[];
  mostrarVarredura?: boolean;
  varreduraApos?: number;
  flutuar?: boolean;
  pulsoBorda?: boolean;
  raio?: number;
  style?: React.CSSProperties;
}

/**
 * Vitrine 3D translúcida (sem backdropFilter blur): perspectiva 1200px, entrada 3D
 * suave, filete especular no topo, flutuação contínua e varredura Raio-X interna.
 */
export const VitrineVidro3D: React.FC<VitrineVidro3DProps> = ({
  children,
  frame: frameProp,
  inicio = 0,
  left = 56,
  top = 160,
  width = 864,
  height = 580,
  tema = 'escuro',
  corAcento = PRESET_COLORS.blue,
  corHalo = PRESET_COLORS.greenBright,
  corVarredura = '#67E8F9',
  rotuloEsquerdo,
  indicadorDireito,
  satelites = [],
  mostrarVarredura = true,
  varreduraApos = 40,
  flutuar = true,
  pulsoBorda = false,
  raio = 28,
  style,
}) => {
  const frame = useResolvedFrame(frameProp);
  const {fps} = useVideoConfig();
  const local = frame - inicio;
  if (local < 0) return null;

  const entrada = spring({
    frame: local,
    fps,
    config: {damping: 16, stiffness: 220, mass: 0.7},
  });

  const translateX = (1 - entrada) * 32;
  const rotateY = (1 - entrada) * -7 + (flutuar ? Math.sin(local * 0.032) * 1.4 : 0);
  const flutuarY = flutuar && local >= 12 ? Math.sin((local - 12) * 0.045) * 3.5 : 0;
  const escala = 0.95 + entrada * 0.05;
  const pulso = pulsoBorda ? 0.5 + Math.sin(local * 0.1) * 0.5 : 0.25;

  const bgVidro =
    tema === 'claro'
      ? 'linear-gradient(158deg, rgba(255,255,255,0.95) 0%, rgba(235,243,255,0.90) 60%, rgba(220,234,252,0.88) 100%)'
      : 'linear-gradient(160deg, rgba(15,23,38,0.88) 0%, rgba(12,18,30,0.82) 100%)';

  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width,
        height,
        perspective: 1200,
        pointerEvents: 'none',
        ...style,
      }}
    >
      {/* Halo ambiente sob a vitrine */}
      <div
        style={{
          position: 'absolute',
          left: '6%',
          right: '6%',
          bottom: -26,
          height: 50,
          borderRadius: '50%',
          background: `radial-gradient(ellipse at center, ${hexToRgba(corHalo, 0.22)} 0%, rgba(0,0,0,0) 72%)`,
          opacity: entrada,
        }}
      />

      {/* Superfície de vidro 3D */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: raio,
          overflow: 'hidden',
          opacity: entrada,
          transformStyle: 'preserve-3d',
          transform: `translate3d(${translateX}px, ${flutuarY}px, 0) rotateY(${rotateY}deg) scale(${escala})`,
          transformOrigin: '50% 50%',
          background: bgVidro,
          border: `1.5px solid ${hexToRgba(corAcento, 0.28 + pulso * 0.35)}`,
          borderTop: `4px solid ${corAcento}`,
          boxShadow: [
            'inset 0 1px 0 rgba(255,255,255,0.22)',
            'inset 0 -18px 36px rgba(0,0,0,0.20)',
            '0 28px 60px rgba(2,6,17,0.38)',
            `0 0 ${22 + Math.round(pulso * 22)}px ${hexToRgba(corAcento, 0.16 + pulso * 0.22)}`,
          ].join(', '),
        }}
      >
        {/* Filete especular */}
        <div
          style={{
            position: 'absolute',
            left: 28,
            right: 28,
            top: 10,
            height: 3,
            borderRadius: 3,
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.55) 22%, rgba(255,255,255,0.85) 50%, rgba(255,255,255,0.55) 78%, transparent 100%)',
          }}
        />

        {/* Selos opcionais de cabeçalho */}
        {rotuloEsquerdo ? (
          <div
            style={{
              position: 'absolute',
              left: 26,
              top: 22,
              padding: '6px 15px',
              borderRadius: 999,
              backgroundColor: tema === 'claro' ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.10)',
              border: `1px solid ${hexToRgba(corAcento, 0.45)}`,
              color: tema === 'claro' ? PRESET_COLORS.inkDark : PRESET_COLORS.white,
              fontFamily: FONT_BODY,
              fontSize: 15,
              fontWeight: 900,
              letterSpacing: 1.8,
              textTransform: 'uppercase',
            }}
          >
            {rotuloEsquerdo}
          </div>
        ) : null}

        {indicadorDireito ? (
          <div
            style={{
              position: 'absolute',
              right: 26,
              top: 22,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 15px',
              borderRadius: 999,
              backgroundColor: 'rgba(10,18,36,0.92)',
              border: `1px solid ${hexToRgba(corAcento, 0.55)}`,
              color: PRESET_COLORS.white,
              fontFamily: FONT_BODY,
              fontSize: 14,
              fontWeight: 800,
              letterSpacing: 1.6,
              textTransform: 'uppercase',
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: 999,
                backgroundColor: PRESET_COLORS.greenBright,
                boxShadow: `0 0 8px ${PRESET_COLORS.greenBright}`,
              }}
            />
            {indicadorDireito}
          </div>
        ) : null}

        <div style={{position: 'relative', width: '100%', height: '100%'}}>{children}</div>

        {mostrarVarredura ? (
          <TransicaoVarreduraLuz
            frame={frame}
            inicio={inicio + varreduraApos}
            periodo={78}
            duracaoVarredura={34}
            cor={corVarredura}
            raio={raio}
            repetir
          />
        ) : null}
      </div>

      {/* Satélites opcionais deslocados em profundidade */}
      {satelites.slice(0, 2).map((texto, i) => {
        const satSpring = spring({
          frame: Math.max(0, local - (6 + i * 4)),
          fps,
          config: {damping: 16, stiffness: 240, mass: 0.7},
        });
        return (
          <div
            key={`vitrine-sat-${i}`}
            style={{
              position: 'absolute',
              left: i === 0 ? 18 : undefined,
              right: i === 1 ? 18 : undefined,
              bottom: i === 0 ? 18 : undefined,
              top: i === 1 ? 74 : undefined,
              padding: '8px 15px',
              borderRadius: 12,
              backgroundColor: 'rgba(9,17,34,0.92)',
              border: `1.5px solid ${hexToRgba(corAcento, 0.68)}`,
              color: PRESET_COLORS.white,
              fontFamily: FONT_BODY,
              fontSize: 14,
              fontWeight: 900,
              letterSpacing: 1.2,
              whiteSpace: 'nowrap',
              opacity: satSpring,
              transform: `translate3d(${(1 - satSpring) * (i === 0 ? -12 : 12)}px, ${(1 - satSpring) * 10}px, 40px)`,
              boxShadow: `0 12px 26px rgba(3,10,24,0.42), 0 0 16px ${hexToRgba(corAcento, 0.35)}`,
            }}
          >
            {texto}
          </div>
        );
      })}
    </div>
  );
};

// ============================================================================
// 4. PulsoRadarDestaque
// Extraído de: src/components/PulsoRadarPergunta.tsx
// ============================================================================

export interface PulsoRadarDestaqueProps {
  frame?: number;
  tamanho?: number;
  quantidade?: number;
  corPrimaria?: string;
  corSecundaria?: string;
  opacidadeMaxima?: number;
  periodo?: number;
  /** Razão altura/largura dos anéis (0.6 = elíptico horizontal, 1 = circular). */
  achatamentoElipse?: number;
  style?: React.CSSProperties;
}

/**
 * Anéis concêntricos expandindo em loop determinístico atrás de um produto,
 * selo de destaque ou pergunta-gancho.
 */
export const PulsoRadarDestaque: React.FC<PulsoRadarDestaqueProps> = ({
  frame: frameProp,
  tamanho = 860,
  quantidade = 4,
  corPrimaria = PRESET_COLORS.greenBright,
  corSecundaria = PRESET_COLORS.blue,
  opacidadeMaxima = 0.34,
  periodo = 72,
  achatamentoElipse = 0.6,
  style,
}) => {
  const frame = useResolvedFrame(frameProp);
  const n = Math.max(1, Math.min(6, Math.round(quantidade)));
  const pSeg = Math.max(1, periodo);
  const haloPulso = 0.84 + Math.sin(frame * 0.045) * 0.16;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        ...style,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: tamanho * 0.72,
          height: tamanho * 0.72 * achatamentoElipse,
          borderRadius: '50%',
          transform: `translate(-50%, -50%) scale(${haloPulso})`,
          background: `radial-gradient(ellipse at center, ${hexToRgba(corPrimaria, 0.2)} 0%, ${hexToRgba(corSecundaria, 0.1)} 48%, rgba(0,0,0,0) 72%)`,
        }}
      />
      {Array.from({length: n}, (_, i) => {
        const fase = (((frame + (i * pSeg) / n) % pSeg) + pSeg) % pSeg / pSeg;
        const diametro = tamanho * (0.34 + fase * 0.66);
        const altura = diametro * achatamentoElipse;
        const opacidade =
          (1 - fase) * opacidadeMaxima * interpolate(fase, [0, 0.12, 1], [0, 1, 1], CLAMP);
        const cor = i % 2 === 0 ? corPrimaria : corSecundaria;

        return (
          <div
            key={`radar-anel-${i}`}
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: diametro,
              height: altura,
              borderRadius: '50%',
              transform: 'translate(-50%, -50%)',
              border: `1.5px solid ${hexToRgba(cor, opacidade)}`,
              boxShadow: `0 0 ${10 + fase * 14}px ${hexToRgba(cor, opacidade * 0.35)}`,
            }}
          />
        );
      })}
    </div>
  );
};

// ============================================================================
// 5. IndicadorCarrinhoNativo
// Extraído de: src/BlocosMotores.tsx (SetaCarrinho) & CONTEXTO_MESTRE (CTA carrinho real)
// ============================================================================

export interface IndicadorCarrinhoNativoProps {
  frame?: number;
  inicio?: number;
  left?: number;
  top?: number;
  tamanho?: number;
  cor?: string;
  /** Período do salto elástico em frames. */
  periodoSalto?: number;
  /** Rótulo curto opcional acima da seta (mantém CTA único sem botão falso). */
  rotuloOpcional?: string;
  style?: React.CSSProperties;
}

/**
 * Seta laranja limpa (#FF6A00) no canto inferior esquerdo apontando em diagonal (↙)
 * para o carrinho nativo real do TikTok Shop, respeitando safe-zones.
 */
export const IndicadorCarrinhoNativo: React.FC<IndicadorCarrinhoNativoProps> = ({
  frame: frameProp,
  inicio = 0,
  left = 112,
  top = 1420,
  tamanho = 96,
  cor = PRESET_COLORS.cartOrange,
  periodoSalto = 36,
  rotuloOpcional,
  style,
}) => {
  const frame = useResolvedFrame(frameProp);
  const local = frame - inicio;
  if (local < 0) return null;

  const entrada = easeExpo(local, 0, 8);
  const ciclo = ((local % Math.max(1, periodoSalto)) + periodoSalto) % periodoSalto / periodoSalto;
  const salto = interpolate(ciclo, [0, 0.45, 1], [0, 18, 0], {
    ...CLAMP,
    easing: EASE_OUT_EXPO,
  });
  const pulso = interpolate(ciclo, [0, 0.45, 1], [1, 1.08, 1], {
    ...CLAMP,
    easing: EASE_OUT_CUBIC,
  });

  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        pointerEvents: 'none',
        opacity: entrada,
        zIndex: 40,
        ...style,
      }}
    >
      {rotuloOpcional ? (
        <div
          style={{
            marginBottom: 8,
            marginLeft: -12,
            padding: '6px 14px',
            borderRadius: 999,
            backgroundColor: 'rgba(15, 23, 42, 0.86)',
            border: `1.5px solid ${cor}`,
            color: PRESET_COLORS.white,
            fontFamily: FONT_BODY,
            fontSize: 16,
            fontWeight: 900,
            letterSpacing: 1.4,
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
            boxShadow: `0 6px 18px ${hexToRgba(cor, 0.35)}`,
          }}
        >
          {rotuloOpcional}
        </div>
      ) : null}

      <div
        style={{
          width: tamanho,
          height: tamanho,
          transform: `translate3d(${-salto * 0.7}px, ${salto}px, 0) scale(${pulso})`,
          filter: `drop-shadow(0 0 16px ${cor}) drop-shadow(0 8px 18px rgba(0,0,0,0.45))`,
        }}
      >
        <svg width={tamanho} height={tamanho} viewBox="0 0 96 96" fill="none">
          <line
            x1="72"
            y1="16"
            x2="24"
            y2="64"
            stroke={cor}
            strokeWidth="11"
            strokeLinecap="round"
          />
          <path
            d="M20 32 L20 68 L56 68"
            stroke={cor}
            strokeWidth="11"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
};
