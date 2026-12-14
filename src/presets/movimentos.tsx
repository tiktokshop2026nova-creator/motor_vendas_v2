import React from 'react';
import {Easing, Img, interpolate, interpolateColors, spring, useVideoConfig} from 'remotion';
import {
  BotaoCarrinhoLaranja,
  CardFlutuante,
  FONT_ANTON,
  type CardFlutuanteComparativo,
  type CardFlutuanteItem,
  type PainelTecnicoTema,
} from './PainelTecnico';
import {
  CLAMP,
  EASE_OUT_EXPO,
  FONT_BODY,
  PRESET_COLORS,
  hexToRgba,
  resolveAssetSrc,
  useResolvedFrame,
} from './shared';

/**
 * Catálogo oficial de coreografias modulares validadas no v3,
 * acionáveis diretamente ou via configuração declarativa de cena (`MovimentoCenaConfig`).
 *
 * ZERO Math.random(), ZERO Date.now(), ZERO CSS transition/animation.
 */

export type MovimentoTipo =
  | 'gancho_impacto'
  | 'objeto_mira'
  | 'confronto_duplo'
  | 'sequencia_progresso'
  | 'card_destaque'
  | 'cta_carrinho';

// ============================================================================
// 1. gancho_impacto — Pílula / selo pulsante de open-loop sobre gancho escuro
// ============================================================================

export type GanchoImpactoVariante = 'ambar' | 'vermelho' | 'azul' | 'verde';

const ESTILOS_GANCHO: Record<
  GanchoImpactoVariante,
  {bg: string; border: string; text: string; glowRgb: string}
> = {
  ambar: {
    bg: 'linear-gradient(180deg, #FBBF24 0%, #F59E0B 56%, #D97706 100%)',
    border: '#FDE68A',
    text: '#0F172A',
    glowRgb: '245, 158, 11',
  },
  vermelho: {
    bg: 'linear-gradient(180deg, #FF4D4D 0%, #EF4444 56%, #B91C1C 100%)',
    border: '#FCA5A5',
    text: '#FFFFFF',
    glowRgb: '239, 68, 68',
  },
  azul: {
    bg: 'linear-gradient(180deg, #38BDF8 0%, #2563EB 56%, #1D4ED8 100%)',
    border: '#BAE6FD',
    text: '#FFFFFF',
    glowRgb: '37, 99, 235',
  },
  verde: {
    bg: 'linear-gradient(180deg, #34D399 0%, #10B981 56%, #059669 100%)',
    border: '#A7F3D0',
    text: '#06281E',
    glowRgb: '16, 185, 129',
  },
};

export interface MovimentoGanchoImpactoProps {
  texto: string;
  subtexto?: string;
  variante?: GanchoImpactoVariante;
  alinhamento?: 'topo' | 'centro' | 'inferior';
  paddingTop?: number;
  delay?: number;
  pulso?: boolean;
  tamanhoFonte?: number;
  inicio?: number;
  frame?: number;
  style?: React.CSSProperties;
}

/**
 * Coreografia validada no v3 (Cena 1): pílula de impacto / open-loop com
 * spring firme e pulso contínuo de atenção.
 */
export const MovimentoGanchoImpacto: React.FC<MovimentoGanchoImpactoProps> = ({
  texto,
  subtexto,
  variante = 'ambar',
  alinhamento = 'topo',
  paddingTop = 28,
  delay = 6,
  pulso = true,
  tamanhoFonte = 38,
  inicio = 0,
  frame: frameProp,
  style,
}) => {
  const frame = useResolvedFrame(frameProp);
  const {fps} = useVideoConfig();
  const local = Math.max(0, frame - inicio);

  const entrada = spring({
    frame: Math.max(0, local - delay),
    fps,
    config: {damping: 14, stiffness: 320, mass: 0.52},
  });
  const pulsoLoop =
    pulso && local >= delay + 8
      ? 1 + Math.sin(Math.max(0, local - (delay + 8)) * 0.16) * 0.025
      : 1;
  const escala = interpolate(entrada, [0, 1], [0.82, 1], CLAMP) * pulsoLoop;
  const translateY = interpolate(entrada, [0, 1], [22, 0], CLAMP);
  const opacidade = interpolate(local, [delay, delay + 5], [0, 1], CLAMP);
  const glow = 0.5 + 0.5 * Math.sin(local * 0.22);
  const paleta = ESTILOS_GANCHO[variante];

  const alignItems =
    alinhamento === 'topo'
      ? 'flex-start'
      : alinhamento === 'inferior'
        ? 'flex-end'
        : 'center';

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems,
        paddingTop: alinhamento === 'topo' ? paddingTop : 0,
        paddingBottom: alinhamento === 'inferior' ? 24 : 0,
        boxSizing: 'border-box',
        ...style,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 4,
          borderRadius: 999,
          padding: subtexto ? '14px 44px' : '18px 48px',
          background: paleta.bg,
          border: `2.5px solid ${paleta.border}`,
          color: paleta.text,
          boxShadow: `0 0 ${28 + glow * 20}px rgba(${paleta.glowRgb}, 0.55), 0 16px 34px rgba(0, 0, 0, 0.45)`,
          opacity: opacidade,
          transform: `translateY(${translateY}px) scale(${escala})`,
          transformOrigin: '50% 50%',
        }}
      >
        <span
          style={{
            fontFamily: FONT_BODY,
            fontSize: tamanhoFonte,
            fontWeight: 800,
            letterSpacing: 1.8,
            lineHeight: 1.04,
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
          }}
        >
          {texto}
        </span>
        {subtexto ? (
          <span
            style={{
              fontFamily: FONT_BODY,
              fontSize: Math.max(16, Math.round(tamanhoFonte * 0.52)),
              fontWeight: 700,
              letterSpacing: 0.8,
              textTransform: 'uppercase',
              opacity: 0.88,
            }}
          >
            {subtexto}
          </span>
        ) : null}
      </div>
    </div>
  );
};

// ============================================================================
// 2. objeto_mira — Objeto protagonista pulsando no centro de mira giratória
// ============================================================================

export interface MovimentoObjetoMiraProps {
  src: string;
  tamanho?: number;
  tamanhoAnel?: number;
  tamanhoHalo?: number;
  corHalo?: string;
  corSecundaria?: string;
  corAnel?: string;
  amplitudePulso?: number;
  velocidadeRotacao?: number;
  inicio?: number;
  frame?: number;
  style?: React.CSSProperties;
}

/**
 * Coreografia validada no v3 (Cena 2): objeto PNG recortado com entrada elástica
 * e pulso orgânico no centro de um anel tracejado giratório e halo radial.
 */
export const MovimentoObjetoMira: React.FC<MovimentoObjetoMiraProps> = ({
  src,
  tamanho = 270,
  tamanhoAnel = 290,
  tamanhoHalo = 420,
  corHalo = '#EF4444',
  corSecundaria = '#2563EB',
  corAnel = 'rgba(37, 99, 235, 0.32)',
  amplitudePulso = 0.055,
  velocidadeRotacao = 0.55,
  inicio = 0,
  frame: frameProp,
  style,
}) => {
  const frame = useResolvedFrame(frameProp);
  const {fps} = useVideoConfig();
  const local = Math.max(0, frame - inicio);

  const entrada = spring({
    frame: local,
    fps,
    config: {damping: 13, stiffness: 300, mass: 0.55},
  });
  const pulso = 1 + Math.sin(local * 0.24) * amplitudePulso;
  const escala = interpolate(entrada, [0, 1], [0.8, 1], CLAMP) * pulso;
  const opacidade = interpolate(local, [0, 5], [0, 1], CLAMP);
  const haloOpacidade = interpolate(local, [0, 10], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT_EXPO,
  });
  const haloEscala = 1 + Math.sin(local * 0.24) * 0.05;
  const rotAnel = local * velocidadeRotacao;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        ...style,
      }}
    >
      <div
        style={{
          position: 'absolute',
          width: tamanhoHalo,
          height: tamanhoHalo,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${hexToRgba(corHalo, 0.24)} 0%, ${hexToRgba(corSecundaria, 0.10)} 48%, transparent 72%)`,
          opacity: haloOpacidade,
          transform: `scale(${haloEscala})`,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: tamanhoAnel,
          height: tamanhoAnel,
          borderRadius: '50%',
          border: `2px dashed ${corAnel}`,
          transform: `rotate(${rotAnel}deg)`,
          pointerEvents: 'none',
        }}
      />
      <Img
        src={resolveAssetSrc(src)}
        style={{
          position: 'relative',
          width: tamanho,
          height: tamanho,
          objectFit: 'contain',
          opacity: opacidade,
          transform: `scale(${escala})`,
          transformOrigin: '50% 50%',
          filter: 'drop-shadow(0 12px 22px rgba(15,23,42,0.22))',
        }}
      />
    </div>
  );
};

// ============================================================================
// 3. confronto_duplo — Dois objetos simétricos entrando das laterais + símbolo 3D
// ============================================================================

export interface MovimentoConfrontoDuploProps {
  esquerdaSrc: string;
  direitaSrc: string;
  simbolo?: '≠' | 'vs' | '×' | string;
  espelharEsquerda?: boolean;
  espelharDireita?: boolean;
  larguraObjeto?: number;
  alturaObjeto?: number;
  topObjetos?: number;
  margemLateral?: number;
  rotuloEsquerda?: string;
  rotuloDireita?: string;
  corSimbolo?: string;
  delayDireita?: number;
  delaySimbolo?: number;
  inicio?: number;
  frame?: number;
  style?: React.CSSProperties;
}

/**
 * Coreografia validada no v3 (Cena 3): entrada lateral simétrica de dois objetos
 * com flutuação alternada e batida central de símbolo 3D (padrão `≠`).
 */
export const MovimentoConfrontoDuplo: React.FC<MovimentoConfrontoDuploProps> = ({
  esquerdaSrc,
  direitaSrc,
  simbolo = '≠',
  espelharEsquerda = true,
  espelharDireita = false,
  larguraObjeto = 422,
  alturaObjeto = 280,
  topObjetos = 76,
  margemLateral = 16,
  rotuloEsquerda,
  rotuloDireita,
  corSimbolo = '#EF4444',
  delayDireita = 2,
  delaySimbolo = 9,
  inicio = 0,
  frame: frameProp,
  style,
}) => {
  const frame = useResolvedFrame(frameProp);
  const {fps} = useVideoConfig();
  const local = Math.max(0, frame - inicio);

  const springLeft = spring({
    frame: local,
    fps,
    config: {damping: 16, stiffness: 320, mass: 0.55},
  });
  const springRight = spring({
    frame: Math.max(0, local - delayDireita),
    fps,
    config: {damping: 16, stiffness: 320, mass: 0.55},
  });
  const springImpacto = spring({
    frame: Math.max(0, local - delaySimbolo),
    fps,
    config: {damping: 12, stiffness: 360, mass: 0.42},
  });

  const xEsquerda = interpolate(springLeft, [0, 1], [-280, 0], CLAMP);
  const xDireita = interpolate(springRight, [0, 1], [280, 0], CLAMP);
  const opacidadeEsquerda = interpolate(local, [0, 4], [0, 1], CLAMP);
  const opacidadeDireita = interpolate(local, [delayDireita, delayDireita + 4], [0, 1], CLAMP);
  const pulsoPos = delaySimbolo + 7;
  const escalaImpacto =
    interpolate(springImpacto, [0, 1], [2.1, 1], CLAMP) *
    (local >= pulsoPos ? 1 + Math.sin((local - pulsoPos) * 0.2) * 0.045 : 1);
  const opacidadeImpacto = interpolate(local, [delaySimbolo, delaySimbolo + 4], [0, 1], CLAMP);
  const flutuarEsquerda = Math.sin(local * 0.12) * 4;
  const flutuarDireita = Math.cos(local * 0.12) * 4;

  const renderRotulo = (texto?: string) =>
    texto ? (
      <div
        style={{
          marginTop: 6,
          padding: '4px 14px',
          borderRadius: 999,
          backgroundColor: 'rgba(15, 23, 42, 0.86)',
          color: '#FFFFFF',
          fontFamily: FONT_BODY,
          fontSize: 18,
          fontWeight: 800,
          letterSpacing: 0.8,
          textTransform: 'uppercase',
          whiteSpace: 'nowrap',
        }}
      >
        {texto}
      </div>
    ) : null;

  return (
    <div style={{width: '100%', height: '100%', position: 'relative', ...style}}>
      {/* Objeto Esquerda */}
      <div
        style={{
          position: 'absolute',
          left: margemLateral,
          top: topObjetos,
          width: larguraObjeto,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          opacity: opacidadeEsquerda,
          transform: `translate(${xEsquerda}px, ${flutuarEsquerda}px)`,
          transformOrigin: '50% 50%',
        }}
      >
        <Img
          src={resolveAssetSrc(esquerdaSrc)}
          style={{
            width: larguraObjeto,
            height: alturaObjeto,
            objectFit: 'contain',
            filter: 'contrast(1.12) drop-shadow(0px 16px 20px rgba(15, 23, 42, 0.24))',
            transform: espelharEsquerda ? 'scaleX(-1)' : undefined,
          }}
        />
        {renderRotulo(rotuloEsquerda)}
      </div>

      {/* Objeto Direita */}
      <div
        style={{
          position: 'absolute',
          right: margemLateral,
          top: topObjetos,
          width: larguraObjeto,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          opacity: opacidadeDireita,
          transform: `translate(${xDireita}px, ${flutuarDireita}px)`,
          transformOrigin: '50% 50%',
        }}
      >
        <Img
          src={resolveAssetSrc(direitaSrc)}
          style={{
            width: larguraObjeto,
            height: alturaObjeto,
            objectFit: 'contain',
            filter: 'contrast(1.12) drop-shadow(0px 16px 20px rgba(15, 23, 42, 0.24))',
            transform: espelharDireita ? 'scaleX(-1)' : undefined,
          }}
        />
        {renderRotulo(rotuloDireita)}
      </div>

      {/* Halo sutil atrás do símbolo central */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '56%',
          width: 220,
          height: 220,
          borderRadius: '50%',
          transform: 'translate(-50%, -50%)',
          background: `radial-gradient(circle, ${hexToRgba(corSimbolo, 0.24)} 0%, transparent 72%)`,
          opacity: opacidadeImpacto,
          pointerEvents: 'none',
        }}
      />

      {/* Símbolo central 3D de impacto */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '56%',
          width: 142,
          height: 142,
          zIndex: 3,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: opacidadeImpacto,
          transform: `translate(-50%, -50%) scale(${escalaImpacto})`,
          transformOrigin: '50% 50%',
          filter: 'drop-shadow(0px 14px 20px rgba(15, 23, 42, 0.28))',
        }}
      >
        {simbolo === '≠' ? (
          <svg width="136" height="136" viewBox="0 0 112 112" fill="none">
            <defs>
              <linearGradient
                id="mov-ne-grad-3d"
                x1="56"
                y1="12"
                x2="56"
                y2="100"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#FF4D4D" />
                <stop offset="52%" stopColor={corSimbolo} />
                <stop offset="100%" stopColor="#B91C1C" />
              </linearGradient>
            </defs>
            <g transform="translate(0, 6)">
              <rect x="14" y="32" width="84" height="16" rx="6" fill="#7F1D1D" />
              <rect x="14" y="64" width="84" height="16" rx="6" fill="#7F1D1D" />
              <line
                x1="74"
                y1="14"
                x2="38"
                y2="98"
                stroke="#7F1D1D"
                strokeWidth="15"
                strokeLinecap="round"
              />
            </g>
            <rect
              x="14"
              y="32"
              width="84"
              height="16"
              rx="6"
              fill="url(#mov-ne-grad-3d)"
              stroke="#991B1B"
              strokeWidth="2"
            />
            <rect
              x="14"
              y="64"
              width="84"
              height="16"
              rx="6"
              fill="url(#mov-ne-grad-3d)"
              stroke="#991B1B"
              strokeWidth="2"
            />
            <line
              x1="74"
              y1="14"
              x2="38"
              y2="98"
              stroke="#991B1B"
              strokeWidth="17"
              strokeLinecap="round"
            />
            <line
              x1="74"
              y1="14"
              x2="38"
              y2="98"
              stroke="url(#mov-ne-grad-3d)"
              strokeWidth="13"
              strokeLinecap="round"
            />
            <line
              x1="18"
              y1="34"
              x2="94"
              y2="34"
              stroke="rgba(255,255,255,0.48)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <line
              x1="18"
              y1="66"
              x2="94"
              y2="66"
              stroke="rgba(255,255,255,0.42)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <div
            style={{
              minWidth: 108,
              height: 108,
              padding: '0 22px',
              borderRadius: 999,
              background: `linear-gradient(180deg, #FF4D4D 0%, ${corSimbolo} 55%, #B91C1C 100%)`,
              border: '3px solid rgba(255,255,255,0.65)',
              boxShadow: '0 7px 0 #7F1D1D, 0 18px 34px rgba(15, 23, 42, 0.34)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              fontFamily: FONT_ANTON,
              fontSize: 54,
              lineHeight: 1,
              textTransform: 'uppercase',
            }}
          >
            {simbolo}
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 4. sequencia_progresso — Medidor / régua com marcadores sequenciais (SEG/TER/QUA)
// ============================================================================

export type MarcadorSequenciaStatus = 'verde' | 'ambar' | 'vermelho' | 'azul';

const PALETA_MARCADOR: Record<
  MarcadorSequenciaStatus,
  {
    corBorda: string;
    corBrilho: string;
    corFundoAtivo: string;
    corTextoAtivo: string;
  }
> = {
  verde: {
    corBorda: '#10B981',
    corBrilho: 'rgba(16, 185, 129, 0.28)',
    corFundoAtivo: '#FFFFFF',
    corTextoAtivo: '#0F172A',
  },
  ambar: {
    corBorda: '#F59E0B',
    corBrilho: 'rgba(245, 158, 11, 0.30)',
    corFundoAtivo: '#FFFFFF',
    corTextoAtivo: '#0F172A',
  },
  vermelho: {
    corBorda: PRESET_COLORS.red,
    corBrilho: 'rgba(239, 68, 68, 0.35)',
    corFundoAtivo: '#FEE2E2',
    corTextoAtivo: '#B91C1C',
  },
  azul: {
    corBorda: '#2563EB',
    corBrilho: 'rgba(37, 99, 235, 0.28)',
    corFundoAtivo: '#FFFFFF',
    corTextoAtivo: '#0F172A',
  },
};

export interface MarcadorSequenciaItem {
  rotulo: string;
  frameAtivacao: number;
  left?: string;
  top?: number;
  rotate?: number;
  status?: MarcadorSequenciaStatus;
  corBorda?: string;
  corBrilho?: string;
  corFundoAtivo?: string;
  corTextoAtivo?: string;
  alerta?: boolean;
}

export interface MovimentoSequenciaProgressoProps {
  medidorSrc?: string;
  marcadores: MarcadorSequenciaItem[];
  largura?: number;
  altura?: number;
  inicio?: number;
  frame?: number;
  style?: React.CSSProperties;
}

/**
 * Coreografia validada no v3 (Cena 4): medidor flutuante com marcadores
 * em sequência temporal (ex.: SEG → TER → QUA) com haste e pulso de alerta.
 */
export const MovimentoSequenciaProgresso: React.FC<MovimentoSequenciaProgressoProps> = ({
  medidorSrc,
  marcadores,
  largura = 760,
  altura = 390,
  inicio = 0,
  frame: frameProp,
  style,
}) => {
  const frame = useResolvedFrame(frameProp);
  const {fps} = useVideoConfig();
  const local = Math.max(0, frame - inicio);

  const entradaMedidor = spring({
    frame: local,
    fps,
    config: {damping: 16, stiffness: 320, mass: 0.55},
  });
  const escalaMedidor = interpolate(entradaMedidor, [0, 1], [0.9, 1], CLAMP);
  const floatMedidorY = Math.sin(local * 0.1) * 3;

  const posicoesPadrao = [
    {left: '24%', top: 44, rotate: -14},
    {left: '50%', top: 14, rotate: 0},
    {left: '76%', top: 44, rotate: 14},
  ];

  return (
    <div
      style={{
        width: largura,
        height: altura,
        position: 'relative',
        transform: `translateY(${floatMedidorY}px) scale(${escalaMedidor})`,
        transformOrigin: '50% 60%',
        ...style,
      }}
    >
      {medidorSrc ? (
        <Img
          src={resolveAssetSrc(medidorSrc)}
          style={{
            position: 'absolute',
            left: 10,
            bottom: 16,
            width: Math.max(200, largura - 20),
            height: 'auto',
            maxWidth: '94%',
            objectFit: 'contain',
            filter: 'drop-shadow(0 14px 20px rgba(15,23,42,0.18))',
          }}
        />
      ) : (
        <div
          style={{
            position: 'absolute',
            left: 36,
            right: 36,
            bottom: 48,
            height: 44,
            borderRadius: 999,
            background:
              'linear-gradient(90deg, #10B981 0%, #F59E0B 50%, #EF4444 100%)',
            border: '3px solid rgba(255, 255, 255, 0.85)',
            boxShadow: '0 14px 28px rgba(15, 23, 42, 0.22)',
          }}
        />
      )}

      {marcadores.map((m, idx) => {
        const fallback = posicoesPadrao[idx % posicoesPadrao.length];
        const statusPaleta = PALETA_MARCADOR[m.status ?? 'azul'];
        const corBorda = m.corBorda ?? statusPaleta.corBorda;
        const corBrilho = m.corBrilho ?? statusPaleta.corBrilho;
        const corFundoAtivo = m.corFundoAtivo ?? statusPaleta.corFundoAtivo;
        const corTextoAtivo = m.corTextoAtivo ?? statusPaleta.corTextoAtivo;
        const alerta = m.alerta ?? m.status === 'vermelho';

        const left =
          m.left ??
          (marcadores.length === 3
            ? fallback.left
            : `${Math.round(((idx + 1) / (marcadores.length + 1)) * 100)}%`);
        const top = m.top ?? (marcadores.length === 3 ? fallback.top : 24);
        const rotate = m.rotate ?? (marcadores.length === 3 ? fallback.rotate : 0);

        const ativo = local >= m.frameAtivacao;
        const s = spring({
          frame: Math.max(0, local - m.frameAtivacao),
          fps,
          config: {damping: 13, stiffness: 280, mass: 0.55},
        });
        const escala = ativo
          ? interpolate(s, [0, 1], [0.92, alerta ? 1.02 : 1], CLAMP)
          : 0.92;
        const opacidade = ativo ? 1 : 0.35;
        const borda = ativo ? corBorda : 'rgba(100, 116, 139, 0.35)';
        const fundo = ativo ? corFundoAtivo : '#F1F5F9';
        const corTexto = ativo ? corTextoAtivo : '#64748B';
        const pulsoHalo =
          local >= m.frameAtivacao
            ? 1 + Math.sin((local - m.frameAtivacao) * 0.25) * 0.08
            : 1;

        return (
          <div
            key={`seq-marcador-${idx}-${m.rotulo}`}
            style={{
              position: 'absolute',
              left,
              top,
              transform: `translateX(-50%) rotate(${rotate}deg) scale(${escala})`,
              transformOrigin: '50% 50%',
              opacity: opacidade,
              zIndex: 2,
            }}
          >
            {alerta ? (
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  width: 180,
                  height: 180,
                  borderRadius: '50%',
                  transform: `translate(-50%, -50%) scale(${pulsoHalo})`,
                  background:
                    'radial-gradient(circle, rgba(239,68,68,0.42) 0%, transparent 70%)',
                  pointerEvents: 'none',
                }}
              />
            ) : null}

            <div
              style={{
                position: 'relative',
                padding: '8px 20px',
                borderRadius: 12,
                background: fundo,
                border: `2.5px solid ${borda}`,
                color: corTexto,
                fontFamily: FONT_ANTON,
                fontSize: 32,
                fontWeight: 400,
                lineHeight: 0.98,
                letterSpacing: '-0.01em',
                whiteSpace: 'nowrap',
                textAlign: 'center',
                boxShadow: ativo ? `0 8px 20px ${corBrilho}` : 'none',
              }}
            >
              {m.rotulo}
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  bottom: -9,
                  width: 14,
                  height: 14,
                  transform: 'translateX(-50%) rotate(45deg)',
                  background: fundo,
                  borderRight: `2.5px solid ${borda}`,
                  borderBottom: `2.5px solid ${borda}`,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '100%',
                  width: 3,
                  height: 78,
                  transform: 'translateX(-50%)',
                  background: ativo
                    ? `linear-gradient(180deg, ${borda} 0%, ${hexToRgba('#FFFFFF', 0.15)} 100%)`
                    : 'linear-gradient(180deg, rgba(148,163,184,0.55) 0%, rgba(148,163,184,0.05) 100%)',
                  pointerEvents: 'none',
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ============================================================================
// 5. card_destaque — Cartão flutuante modular de prova / destaque / resumo
// ============================================================================

export interface MovimentoCardDestaqueProps {
  titulo?: string;
  subtitulo?: string;
  numeroDestaque?: string;
  rotuloDestaque?: string;
  variante?: 'azul' | 'vermelho' | 'verde';
  tema?: PainelTecnicoTema;
  itens?: CardFlutuanteItem[];
  comparativos?: CardFlutuanteComparativo[];
  objetoSrc?: string;
  inclinacaoDeg?: number;
  largura?: number | string;
  flutuacao?: boolean;
  inicio?: number;
  frame?: number;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}

/**
 * Coreografia modular de cartão destaque (`CardFlutuante` + número/objeto opcional)
 * para provas visuais, comparativos e resumos de produto.
 */
export const MovimentoCardDestaque: React.FC<MovimentoCardDestaqueProps> = ({
  titulo,
  subtitulo,
  numeroDestaque,
  rotuloDestaque,
  variante = 'azul',
  tema = 'claro',
  itens,
  comparativos,
  objetoSrc,
  inclinacaoDeg = -1.5,
  largura = 820,
  flutuacao = true,
  inicio = 0,
  frame: frameProp,
  children,
  style,
}) => {
  const frame = useResolvedFrame(frameProp);
  const local = Math.max(0, frame - inicio);
  const flutuaY = flutuacao ? Math.sin(local * 0.09) * 4 : 0;

  const corBorda =
    variante === 'vermelho'
      ? '#EF4444'
      : variante === 'verde'
        ? '#10B981'
        : '#2563EB';
  const cardVariante = variante === 'vermelho' ? 'vermelho' : 'azul';
  const escuro = tema === 'escuro';

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `translateY(${flutuaY}px)`,
        ...style,
      }}
    >
      <CardFlutuante
        titulo={titulo}
        subtitulo={subtitulo}
        variante={cardVariante}
        corBorda={corBorda}
        itens={itens}
        comparativos={comparativos}
        inclinacaoDeg={inclinacaoDeg}
        largura={largura}
        inicio={inicio}
        frame={frame}
        style={
          escuro
            ? {
                backgroundColor: '#0F172A',
                boxShadow:
                  '0 28px 60px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.14)',
              }
            : undefined
        }
      >
        {numeroDestaque || objetoSrc ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 20,
            }}
          >
            {numeroDestaque ? (
              <div style={{display: 'flex', flexDirection: 'column', gap: 4}}>
                <span
                  style={{
                    fontFamily: FONT_ANTON,
                    fontSize: 96,
                    lineHeight: 0.94,
                    color: corBorda,
                    textTransform: 'uppercase',
                  }}
                >
                  {numeroDestaque}
                </span>
                {rotuloDestaque ? (
                  <span
                    style={{
                      fontFamily: FONT_BODY,
                      fontSize: 22,
                      fontWeight: 800,
                      color: escuro ? '#CBD5E1' : '#334155',
                      textTransform: 'uppercase',
                    }}
                  >
                    {rotuloDestaque}
                  </span>
                ) : null}
              </div>
            ) : null}

            {objetoSrc ? (
              <Img
                src={resolveAssetSrc(objetoSrc)}
                style={{
                  width: 190,
                  height: 150,
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 12px 18px rgba(15, 23, 42, 0.20))',
                  flexShrink: 0,
                }}
              />
            ) : null}
          </div>
        ) : null}
        {children}
      </CardFlutuante>
    </div>
  );
};

// ============================================================================
// 6. cta_carrinho — Fechamento CTA oficial com produto opcional + botão pulsante
// ============================================================================

export interface MovimentoCtaCarrinhoProps {
  textoBotao?: string;
  seta?: string;
  subtexto?: string;
  objetoSrc?: string;
  larguraObjeto?: number;
  alturaObjeto?: number;
  corBotao?: string;
  tamanhoFonte?: number;
  amplitudePulso?: number;
  delayBotao?: number;
  inicio?: number;
  frame?: number;
  style?: React.CSSProperties;
}

/**
 * Coreografia modular de fechamento CTA (`cta_carrinho`): produto opcional
 * com flutuação sutil + botão oficial `CARRINHO LARANJA ↓` pulsante.
 */
export const MovimentoCtaCarrinho: React.FC<MovimentoCtaCarrinhoProps> = ({
  textoBotao = 'CARRINHO LARANJA',
  seta = '↓',
  subtexto,
  objetoSrc,
  larguraObjeto = 440,
  alturaObjeto = 220,
  corBotao = PRESET_COLORS.cartOrange,
  tamanhoFonte = 34,
  amplitudePulso = 0.045,
  delayBotao = 4,
  inicio = 0,
  frame: frameProp,
  style,
}) => {
  const frame = useResolvedFrame(frameProp);
  const {fps} = useVideoConfig();
  const local = Math.max(0, frame - inicio);

  const entradaObj = spring({
    frame: local,
    fps,
    config: {damping: 16, stiffness: 300, mass: 0.58},
  });
  const flutuaObj = Math.sin(local * 0.1) * 4;
  const opSub = interpolate(local, [delayBotao + 4, delayBotao + 10], [0, 1], CLAMP);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 18,
        ...style,
      }}
    >
      {objetoSrc ? (
        <Img
          src={resolveAssetSrc(objetoSrc)}
          style={{
            width: larguraObjeto,
            height: alturaObjeto,
            objectFit: 'contain',
            opacity: interpolate(local, [0, 5], [0, 1], CLAMP),
            transform: `translateY(${flutuaObj}px) scale(${interpolate(entradaObj, [0, 1], [0.88, 1], CLAMP)})`,
            filter: 'drop-shadow(0 18px 26px rgba(0, 0, 0, 0.36))',
          }}
        />
      ) : null}

      <BotaoCarrinhoLaranja
        texto={textoBotao}
        seta={seta}
        cor={corBotao}
        tamanhoFonte={tamanhoFonte}
        amplitudePulso={amplitudePulso}
        inicio={inicio + delayBotao}
        frame={frame}
      />

      {subtexto ? (
        <span
          style={{
            fontFamily: FONT_BODY,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: 1.1,
            textTransform: 'uppercase',
            color: 'rgba(248, 250, 252, 0.88)',
            opacity: opSub,
            textShadow: '0 2px 10px rgba(0, 0, 0, 0.50)',
          }}
        >
          {subtexto}
        </span>
      ) : null}
    </div>
  );
};

// ============================================================================
// DISPATCHER POR CONFIGURAÇÃO DE CENA + CATÁLOGO
// ============================================================================

export type MovimentoCenaConfig =
  | ({tipo: 'gancho_impacto'} & Omit<MovimentoGanchoImpactoProps, 'frame'>)
  | ({tipo: 'objeto_mira'} & Omit<MovimentoObjetoMiraProps, 'frame'>)
  | ({tipo: 'confronto_duplo'} & Omit<MovimentoConfrontoDuploProps, 'frame'>)
  | ({tipo: 'sequencia_progresso'} & Omit<MovimentoSequenciaProgressoProps, 'frame'>)
  | ({tipo: 'card_destaque'} & Omit<MovimentoCardDestaqueProps, 'frame'>)
  | ({tipo: 'cta_carrinho'} & Omit<MovimentoCtaCarrinhoProps, 'frame'>);

export interface RenderizadorMovimentoProps {
  config: MovimentoCenaConfig;
  frame?: number;
}

/**
 * Resolve e renderiza qualquer coreografia do catálogo a partir de um objeto
 * declarativo de configuração de cena.
 */
export const RenderizadorMovimento: React.FC<RenderizadorMovimentoProps> = ({
  config,
  frame,
}) => {
  switch (config.tipo) {
    case 'gancho_impacto': {
      const {tipo: _t, ...props} = config;
      return <MovimentoGanchoImpacto {...props} frame={frame} />;
    }
    case 'objeto_mira': {
      const {tipo: _t, ...props} = config;
      return <MovimentoObjetoMira {...props} frame={frame} />;
    }
    case 'confronto_duplo': {
      const {tipo: _t, ...props} = config;
      return <MovimentoConfrontoDuplo {...props} frame={frame} />;
    }
    case 'sequencia_progresso': {
      const {tipo: _t, ...props} = config;
      return <MovimentoSequenciaProgresso {...props} frame={frame} />;
    }
    case 'card_destaque': {
      const {tipo: _t, ...props} = config;
      return <MovimentoCardDestaque {...props} frame={frame} />;
    }
    case 'cta_carrinho': {
      const {tipo: _t, ...props} = config;
      return <MovimentoCtaCarrinho {...props} frame={frame} />;
    }
  }
};

export interface MovimentoCatalogEntry {
  tipo: MovimentoTipo;
  componente: string;
  descricao: string;
}

export const MOVIMENTOS_CATALOGO: readonly MovimentoCatalogEntry[] = [
  {
    tipo: 'gancho_impacto',
    componente: 'MovimentoGanchoImpacto',
    descricao: 'Pílula pulsante de open-loop/impacto com spring firme sobre gancho escuro.',
  },
  {
    tipo: 'objeto_mira',
    componente: 'MovimentoObjetoMira',
    descricao: 'Objeto protagonista com pulso orgânico, anel tracejado giratório e halo radial.',
  },
  {
    tipo: 'confronto_duplo',
    componente: 'MovimentoConfrontoDuplo',
    descricao: 'Dois objetos entrando pelas laterais em simetria com símbolo central 3D (≠ / vs).',
  },
  {
    tipo: 'sequencia_progresso',
    componente: 'MovimentoSequenciaProgresso',
    descricao: 'Medidor/régua com marcadores temporais ativando em sequência e pulso de alerta.',
  },
  {
    tipo: 'card_destaque',
    componente: 'MovimentoCardDestaque',
    descricao: 'Cartão flutuante modular de estúdio para prova visual, números e resumo.',
  },
  {
    tipo: 'cta_carrinho',
    componente: 'MovimentoCtaCarrinho',
    descricao: 'Fechamento CTA com produto opcional e botão CARRINHO LARANJA ↓ pulsante.',
  },
] as const;

// ============================================================================
// BASE OFICIAL CHASSI-V1.0 — ANIMAÇÕES NOMEADAS EXTRAÍDAS DA V6 (TRANCADO)
// ZERO Math.random(), ZERO Date.now(), ZERO CSS transition/animation.
// ============================================================================

const EASE_OUT_CUBIC_V6 = Easing.out(Easing.cubic);
const EASE_IN_OUT_QUAD_V6 = Easing.inOut(Easing.quad);
const EASE_IN_OUT_CUBIC_V6 = Easing.inOut(Easing.cubic);

export interface ChegadaLateralPreset {
  readonly duracao: number;
  readonly overshoot: number;
  readonly xInicial: number;
  readonly xPico: number;
  readonly escalaInicial: number;
  readonly escalaPico: number;
  readonly fadeFrames: number;
}

export interface ChegadaVerticalPreset {
  readonly duracao: number;
  readonly overshoot: number;
  readonly yInicial: number;
  readonly yPico: number;
  readonly escalaInicial: number;
  readonly escalaPico: number;
  readonly fadeFrames: number;
  readonly opacidadeInicial?: number;
}

export interface ChegadaEscalaPreset {
  readonly duracao: number;
  readonly overshoot: number;
  readonly escalaInicial: number;
  readonly escalaPico: number;
  readonly fadeFrames: number;
}

export const MOVIMENTOS_V6_PRESETS = {
  chegadaLateralEsquerda: {
    duracao: 6,
    overshoot: 0.08,
    xInicial: -540,
    xPico: 36,
    escalaInicial: 0.92,
    escalaPico: 1.06,
    fadeFrames: 2,
  } satisfies ChegadaLateralPreset,
  chegadaLateralDireita: {
    duracao: 6,
    overshoot: 0.08,
    xInicial: 540,
    xPico: -36,
    escalaInicial: 0.92,
    escalaPico: 1.08,
    fadeFrames: 2,
  } satisfies ChegadaLateralPreset,
  chegadaLateralSuave: {
    duracao: 7,
    overshoot: 0.06,
    xInicial: -180,
    xPico: 10,
    escalaInicial: 1,
    escalaPico: 1,
    fadeFrames: 2,
  } satisfies ChegadaLateralPreset,
  chegadaLateralDireitaCurta: {
    duracao: 7,
    overshoot: 0.05,
    xInicial: 380,
    xPico: -6,
    escalaInicial: 0.92,
    escalaPico: 1.05,
    fadeFrames: 2,
  } satisfies ChegadaLateralPreset,
  chegadaTituloEsquerda: {
    duracao: 6,
    overshoot: 0.07,
    xInicial: -340,
    xPico: 22,
    escalaInicial: 1,
    escalaPico: 1,
    fadeFrames: 2,
  } satisfies ChegadaLateralPreset,
  chegadaTituloDireita: {
    duracao: 6,
    overshoot: 0.07,
    xInicial: 340,
    xPico: -22,
    escalaInicial: 1,
    escalaPico: 1,
    fadeFrames: 2,
  } satisfies ChegadaLateralPreset,
  chegadaImpactoBateDireita: {
    duracao: 7,
    overshoot: 0.07,
    xInicial: 220,
    xPico: -14,
    escalaInicial: 1.28,
    escalaPico: 1.07,
    fadeFrames: 2,
  } satisfies ChegadaLateralPreset,
  chegadaObjetoEsquerda: {
    duracao: 12,
    overshoot: 0.07,
    xInicial: -480,
    xPico: 28,
    escalaInicial: 1,
    escalaPico: 1,
    fadeFrames: 3,
  } satisfies ChegadaLateralPreset,
  chegadaObjetoDireita: {
    duracao: 12,
    overshoot: 0.07,
    xInicial: 480,
    xPico: -28,
    escalaInicial: 1,
    escalaPico: 1,
    fadeFrames: 3,
  } satisfies ChegadaLateralPreset,
  chegadaVerticalSubida: {
    duracao: 7,
    overshoot: 0.07,
    yInicial: 70,
    yPico: -6,
    escalaInicial: 0.88,
    escalaPico: 1.05,
    fadeFrames: 0,
  } satisfies ChegadaVerticalPreset,
  chegadaVerticalPilula: {
    duracao: 6,
    overshoot: 0.07,
    yInicial: 96,
    yPico: -8,
    escalaInicial: 0.9,
    escalaPico: 1.06,
    fadeFrames: 2,
  } satisfies ChegadaVerticalPreset,
  chegadaVerticalQueda: {
    duracao: 8,
    overshoot: 0.06,
    yInicial: -120,
    yPico: 10,
    escalaInicial: 0.94,
    escalaPico: 1.06,
    fadeFrames: 1,
    opacidadeInicial: 0.25,
  } satisfies ChegadaVerticalPreset,
  chegadaVerticalQuedaCurta: {
    duracao: 8,
    overshoot: 0.06,
    yInicial: -110,
    yPico: 8,
    escalaInicial: 1,
    escalaPico: 1,
    fadeFrames: 2,
  } satisfies ChegadaVerticalPreset,
  chegadaVerticalSubidaCurta: {
    duracao: 8,
    overshoot: 0.06,
    yInicial: 42,
    yPico: -4,
    escalaInicial: 1,
    escalaPico: 1,
    fadeFrames: 3,
  } satisfies ChegadaVerticalPreset,
  chegadaTagElevacao: {
    duracao: 7,
    overshoot: 0.07,
    yInicial: 36,
    yPico: -4,
    escalaInicial: 1,
    escalaPico: 1,
    fadeFrames: 3,
  } satisfies ChegadaVerticalPreset,
  chegadaTagQuedaMedidor: {
    duracao: 8,
    overshoot: 0.08,
    yInicial: -64,
    yPico: 6,
    escalaInicial: 0.86,
    escalaPico: 1.07,
    fadeFrames: 2,
  } satisfies ChegadaVerticalPreset,
  travaEscalaImpacto: {
    duracao: 6,
    overshoot: 0.08,
    escalaInicial: 1.14,
    escalaPico: 1.08,
    fadeFrames: 0,
  } satisfies ChegadaEscalaPreset,
  impactoSimboloCentro: {
    duracao: 6,
    overshoot: 0.08,
    escalaInicial: 1.9,
    escalaPico: 1.08,
    fadeFrames: 2,
  } satisfies ChegadaEscalaPreset,
  chegadaPlacaVidro: {
    duracao: 8,
    overshoot: 0.03,
    escalaInicial: 0.95,
    escalaPico: 1.02,
    fadeFrames: 8,
  } satisfies ChegadaEscalaPreset,
  chegadaPonteiroMedidor: {
    duracao: 8,
    overshoot: 0.08,
    escalaInicial: 0.88,
    escalaPico: 1.06,
    fadeFrames: 3,
  } satisfies ChegadaEscalaPreset,
  tremorPico6f: {
    duracao: 6,
    ampX: 14,
    ampY: 16,
    ampRot: 0.65,
    ampScale: 0.025,
    freqX: 2.8,
    freqY: 3.5,
    freqRot: 2.1,
  },
  olhoPadrao: {
    duracaoAbertura: 8,
    overshootAbertura: 0.07,
    escalaInicialX: 0.88,
    escalaPicoX: 1.05,
    escalaInicialY: 0.03,
    escalaPicoY: 1.07,
    anelEscalaInicial: 0.82,
    anelEscalaPico: 1.04,
    duracaoPiscada: 7,
    respiracaoBase: 1.015,
    respiracaoAmp: 0.015,
    respiracaoFreq: 0.14,
    rotExternoVel: 0.42,
    rotInternoVel: -0.28,
    miraDuracao: 8,
    miraOvershoot: 0.06,
    miraDistX: 240,
    miraPicoX: -14,
    miraFadeFrames: 3,
    hesitaAmpX1: 18,
    hesitaFreqX1: 0.52,
    hesitaAmpX2: 7,
    hesitaFreqX2: 1.15,
    hesitaAmpY: 12,
    hesitaFreqY: 0.44,
    alertaFreq: 0.6,
  },
  cortinaTransicaoPadrao: {
    duracao: 6,
  },
  cortinaRaioXPadrao: {
    duracaoSubida: 10,
    duracaoDescida: 10,
  },
  pulsoSuavePadrao: {
    displayAtivo: {freq: 0.22, amp: 0.008},
    displayTravado: {freq: 0.25, amp: 0.015},
    pilulaGancho: {freq: 0.32, amp: 0.028},
    tagAlerta: {freq: 0.24, amp: 0.045},
    haloAlerta: {freq: 0.25, amp: 0.35, base: 0.65},
    simboloImpacto: {freq: 0.24, amp: 0.055},
    flutuacaoObjeto: {freq: 0.11, amp: 4},
    flutuacaoMedidor: {freq: 0.1, amp: 3},
    tremorPonteiroAlerta: {freq: 0.85, amp: 0.65},
    pontoBarraRaioX: {freq: 0.26, amp: 0.6, base: 0.4},
  },
} as const;

/** Unidade pseudoaleatória determinística no intervalo [0, 1). */
export const seededUnit = (step: number, seed: number): number => {
  const x = Math.sin((step + 1) * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * Curva de entrada física com overshoot curto (6% a 8%) e assentamento limpo.
 */
export const progressoComOvershoot = (
  frame: number,
  inicio: number,
  duracao: number,
  overshoot = 0.07,
): number => {
  const local = frame - inicio;
  if (local <= 0) return 0;
  if (local >= duracao) return 1;
  const tPico = Math.max(1, Math.round(duracao * 0.68));
  if (local <= tPico) {
    const p = interpolate(local, [0, tPico], [0, 1], {
      ...CLAMP,
      easing: EASE_OUT_CUBIC_V6,
    });
    return p * (1 + overshoot);
  }
  return interpolate(local, [tPico, duracao], [1 + overshoot, 1], {
    ...CLAMP,
    easing: EASE_IN_OUT_QUAD_V6,
  });
};

/** Chegada lateral (esquerda/direita) com overshoot 6-8%. */
export const calcularChegadaLateral = (
  frame: number,
  inicio: number,
  preset: ChegadaLateralPreset,
): {x: number; scale: number; opacity: number} => {
  const p = progressoComOvershoot(frame, inicio, preset.duracao, preset.overshoot);
  const topo = 1 + preset.overshoot;
  return {
    x: interpolate(p, [0, 1, topo], [preset.xInicial, 0, preset.xPico], CLAMP),
    scale: interpolate(p, [0, 1, topo], [preset.escalaInicial, 1, preset.escalaPico], CLAMP),
    opacity:
      preset.fadeFrames > 0
        ? interpolate(frame, [inicio, inicio + preset.fadeFrames], [0, 1], CLAMP)
        : frame >= inicio
          ? 1
          : 0,
  };
};

/** Chegada vertical (queda do alto ou subida da base) com overshoot 6-8%. */
export const calcularChegadaVertical = (
  frame: number,
  inicio: number,
  preset: ChegadaVerticalPreset,
): {y: number; scale: number; opacity: number} => {
  const p = progressoComOvershoot(frame, inicio, preset.duracao, preset.overshoot);
  const topo = 1 + preset.overshoot;
  const opInicial = preset.opacidadeInicial ?? 0;
  return {
    y: interpolate(p, [0, 1, topo], [preset.yInicial, 0, preset.yPico], CLAMP),
    scale: interpolate(p, [0, 1, topo], [preset.escalaInicial, 1, preset.escalaPico], CLAMP),
    opacity:
      preset.fadeFrames > 0
        ? interpolate(frame, [inicio, inicio + preset.fadeFrames], [opInicial, 1], CLAMP)
        : frame >= inicio
          ? 1
          : 0,
  };
};

/** Entrada por impacto de escala (carimbo / trava / vidro) com overshoot curto. */
export const calcularChegadaEscala = (
  frame: number,
  inicio: number,
  preset: ChegadaEscalaPreset,
): {scale: number; opacity: number} => {
  const p = progressoComOvershoot(frame, inicio, preset.duracao, preset.overshoot);
  const topo = 1 + preset.overshoot;
  return {
    scale:
      frame >= inicio
        ? interpolate(p, [0, 1, topo], [preset.escalaInicial, 1, preset.escalaPico], CLAMP)
        : 0,
    opacity:
      preset.fadeFrames > 0
        ? interpolate(frame, [inicio, inicio + preset.fadeFrames], [0, 1], CLAMP)
        : frame >= inicio
          ? 1
          : 0,
  };
};

/** Tremor de câmera de 6 frames apenas nos frames de pico configurados. */
export const calcularTremorPico = (
  frame: number,
  picos: readonly number[],
): {x: number; y: number; rot: number; scale: number} => {
  const cfg = MOVIMENTOS_V6_PRESETS.tremorPico6f;
  for (const pico of picos) {
    if (frame >= pico && frame < pico + cfg.duracao) {
      const local = frame - pico;
      const env = interpolate(local, [0, 1, cfg.duracao - 1], [1, 0.88, 0], CLAMP);
      return {
        x: Math.round(Math.sin((local + 1) * cfg.freqX + pico) * cfg.ampX * env),
        y: Math.round(Math.cos((local + 1) * cfg.freqY + pico) * cfg.ampY * env),
        rot: Math.sin((local + 1) * cfg.freqRot + pico) * cfg.ampRot * env,
        scale: 1 + cfg.ampScale * env,
      };
    }
  }
  return {x: 0, y: 0, rot: 0, scale: 1};
};

/** Pulso senoidal determinístico suave. */
export const calcularPulsoSuave = (
  frame: number,
  inicio: number,
  freq: number,
  amp: number,
  base = 1,
): number => {
  if (frame < inicio) return base;
  return base + Math.sin((frame - inicio) * freq) * amp;
};

/** Flutuação vertical contínua determinística. */
export const calcularFlutuacao = (
  frame: number,
  inicio: number,
  freq: number,
  amp: number,
  usarCosseno = false,
): number => {
  const delta = frame - inicio;
  return (usarCosseno ? Math.cos(delta * freq) : Math.sin(delta * freq)) * amp;
};

export interface EstadoOlhoAnimado {
  visivel: boolean;
  abreX: number;
  abreY: number;
  anelScale: number;
  piscadaY: number;
  respira: number;
  rotExterno: number;
  rotInterno: number;
  miraEntra: number;
  miraOp: number;
  hesitaX: number;
  hesitaY: number;
  miraEmAlerta: boolean;
}

/** Abertura, piscar, respiração e mira hesitante do olho (v6 Cena 2). */
export const calcularEstadoOlho = (
  frame: number,
  params: {
    frameAbertura: number;
    framePiscada?: number;
    frameMira: number;
    frameHesitacao: number;
    frameAlerta: number;
  },
): EstadoOlhoAnimado => {
  const cfg = MOVIMENTOS_V6_PRESETS.olhoPadrao;
  const pAbre = progressoComOvershoot(
    frame,
    params.frameAbertura,
    cfg.duracaoAbertura,
    cfg.overshootAbertura,
  );
  const topoAbre = 1 + cfg.overshootAbertura;
  const visivel = frame >= params.frameAbertura;
  const abreY = visivel
    ? interpolate(pAbre, [0, 1, topoAbre], [cfg.escalaInicialY, 1, cfg.escalaPicoY], CLAMP)
    : 0;
  const abreX = visivel
    ? interpolate(pAbre, [0, 1, topoAbre], [cfg.escalaInicialX, 1, cfg.escalaPicoX], CLAMP)
    : 0;
  const anelScale = visivel
    ? interpolate(pAbre, [0, 1, topoAbre], [cfg.anelEscalaInicial, 1, cfg.anelEscalaPico], CLAMP)
    : 0;

  const piscadaY =
    params.framePiscada !== undefined
      ? interpolate(
          frame,
          [
            params.framePiscada,
            params.framePiscada + Math.floor(cfg.duracaoPiscada / 2),
            params.framePiscada + cfg.duracaoPiscada,
          ],
          [1, 0.04, 1],
          CLAMP,
        )
      : 1;

  const respira = visivel
    ? cfg.respiracaoBase +
      Math.sin((frame - params.frameAbertura) * cfg.respiracaoFreq) * cfg.respiracaoAmp
    : 1;

  const rotExterno = (frame - params.frameAbertura) * cfg.rotExternoVel;
  const rotInterno = (frame - params.frameAbertura) * cfg.rotInternoVel;

  const pMira = progressoComOvershoot(
    frame,
    params.frameMira,
    cfg.miraDuracao,
    cfg.miraOvershoot,
  );
  const miraEntra = interpolate(
    pMira,
    [0, 1, 1 + cfg.miraOvershoot],
    [cfg.miraDistX, 0, cfg.miraPicoX],
    CLAMP,
  );
  const miraOp = interpolate(
    frame,
    [params.frameMira, params.frameMira + cfg.miraFadeFrames],
    [0, 1],
    CLAMP,
  );

  const hesitacaoAtiva = frame >= params.frameHesitacao;
  const hesitaX = hesitacaoAtiva
    ? Math.sin((frame - params.frameHesitacao) * cfg.hesitaFreqX1) * cfg.hesitaAmpX1 +
      Math.sin((frame - params.frameHesitacao) * cfg.hesitaFreqX2) * cfg.hesitaAmpX2
    : 0;
  const hesitaY = hesitacaoAtiva
    ? Math.cos((frame - params.frameHesitacao) * cfg.hesitaFreqY) * cfg.hesitaAmpY
    : 0;

  const miraEmAlerta =
    frame >= params.frameAlerta &&
    Math.sin((frame - params.frameAlerta) * cfg.alertaFreq) > 0;

  return {
    visivel,
    abreX,
    abreY,
    anelScale,
    piscadaY,
    respira,
    rotExterno,
    rotInterno,
    miraEntra,
    miraOp,
    hesitaX,
    hesitaY,
    miraEmAlerta,
  };
};

/** Revelação direcional determinística via clipPath. */
export const calcularRevelacaoClipPath = (
  frame: number,
  inicio: number,
  duracao: number,
  direcao: 'esquerda_direita' | 'cima_baixo' = 'esquerda_direita',
): {progresso: number; clipPath: string} => {
  const progresso = interpolate(frame, [inicio, inicio + Math.max(1, duracao)], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT_CUBIC_V6,
  });
  const clipPath =
    direcao === 'esquerda_direita'
      ? `inset(0 ${(1 - progresso) * 100}% 0 0)`
      : `inset(${progresso * 100}% 0 0 0)`;
  return {progresso, clipPath};
};

/** Varredura especular deslizante sobre medidor ou placa. */
export const calcularVarreduraBrilho = (
  frame: number,
  inicio: number,
  duracao = 20,
): {xPct: number; opacity: number} => {
  const fim = inicio + Math.max(1, duracao);
  const xPct = interpolate(frame, [inicio, fim], [-18, 112], CLAMP);
  const opacity =
    interpolate(frame, [inicio, inicio + 4], [0, 0.85], CLAMP) *
    interpolate(frame, [fim - 5, fim], [1, 0], CLAMP);
  return {xPct, opacity};
};

/** Cortina de transição de cima para baixo (gancho -> 50/50 em 6 frames). */
export const calcularCortinaTransicao = (
  frame: number,
  inicio: number,
  duracao: number = MOVIMENTOS_V6_PRESETS.cortinaTransicaoPadrao.duracao,
): {progresso: number; clipPath: string} => {
  const progresso =
    frame < inicio
      ? 0
      : frame < inicio + duracao
        ? interpolate(frame, [inicio, inicio + duracao], [0, 1], {
            ...CLAMP,
            easing: EASE_IN_OUT_CUBIC_V6,
          })
        : 1;
  return {
    progresso,
    clipPath: `inset(${progresso * 100}% 0 0 0)`,
  };
};

export interface EstadoCortinaRaioX {
  ativa: boolean;
  /** 0 = posição 50/50 (y=960), 1 = tela cheia (y=0..1920) */
  expansao: number;
  topPx: number;
  heightPx: number;
  conteudoOpacity: number;
}

/**
 * Cortina RAIO-X nativa do Chassi:
 * Sobe da linha 50/50 até tela cheia em `duracaoSubida` (padrão 10 frames)
 * e desce de volta para 50/50 em `duracaoDescida` (padrão 10 frames) cravando no CTA.
 */
export const calcularCortinaRaioX = (
  frame: number,
  inicio: number,
  fim: number,
  splitY = 960,
  alturaTotal = 1920,
  duracaoSubida: number = MOVIMENTOS_V6_PRESETS.cortinaRaioXPadrao.duracaoSubida,
  duracaoDescida: number = MOVIMENTOS_V6_PRESETS.cortinaRaioXPadrao.duracaoDescida,
): EstadoCortinaRaioX => {
  if (frame < inicio || frame >= fim) {
    return {
      ativa: false,
      expansao: 0,
      topPx: splitY,
      heightPx: alturaTotal - splitY,
      conteudoOpacity: 0,
    };
  }
  const subT = interpolate(frame, [inicio, inicio + Math.max(1, duracaoSubida)], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT_CUBIC_V6,
  });
  const descT = interpolate(frame, [fim - Math.max(1, duracaoDescida), fim], [0, 1], {
    ...CLAMP,
    easing: EASE_IN_OUT_CUBIC_V6,
  });
  const expansao = Math.max(0, Math.min(1, subT * (1 - descT)));
  const topPx = interpolate(expansao, [0, 1], [splitY, 0], CLAMP);
  const heightPx = alturaTotal - topPx;
  const conteudoOpacity = interpolate(expansao, [0.25, 0.75], [0, 1], CLAMP);
  return {
    ativa: true,
    expansao,
    topPx,
    heightPx,
    conteudoOpacity,
  };
};

/** Estado agregado do bloco de transição de palco claro (compatibilidade com interpolateColors). */
export const interpolarCorSemantica = (
  frame: number,
  keyframes: readonly number[],
  coresRgb: readonly string[],
): string => {
  if (keyframes.length < 2 || keyframes.length !== coresRgb.length) {
    return coresRgb[0] ?? 'rgb(239, 68, 68)';
  }
  return interpolateColors(frame, [...keyframes], [...coresRgb]);
};
