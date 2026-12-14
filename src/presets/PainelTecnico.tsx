import React from 'react';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {
  Easing,
  Img,
  Loop,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useVideoConfig,
} from 'remotion';
import {
  CLAMP,
  EASE_OUT_CUBIC,
  EASE_OUT_EXPO,
  FONT_BODY,
  PRESET_COLORS,
  hexToRgba,
  resolveAssetSrc,
  useResolvedFrame,
} from './shared';

const {fontFamily: ANTON_LOADED_FAMILY} = loadAnton('normal', {
  weights: ['400'],
  subsets: ['latin'],
});

/** Família oficial Anton via @remotion/google-fonts/Anton (sem fallback de sistema). */
export const FONT_ANTON: string = ANTON_LOADED_FAMILY;

export type PainelTecnicoTema = 'claro' | 'escuro';

/** Modos de layout do chassi. Padrão: 'tela_cheia_codigo' (100% retrocompatível). */
export type PainelTecnicoModo =
  | 'tela_cheia_codigo'
  | 'tela_cheia_real'
  | 'split_padrao'
  | 'split_invertido';

export type PainelPilulaAnimacao = 'seco' | 'respiro';
export type PainelPilulaVariante = 'impacto' | 'beneficio' | 'alerta';
export type PainelPilulaPosicao = 'topo' | 'centro' | 'inferior';

export interface PainelPilulaImpactoProps {
  texto: string;
  subtexto?: string;
  /** 'seco' = snap ultra-rápido (0–5 frames); 'respiro' = entrada fluida de benefício. */
  animacao?: PainelPilulaAnimacao;
  variante?: PainelPilulaVariante;
  posicao?: PainelPilulaPosicao;
  inicio?: number;
  corFundo?: string;
  corTexto?: string;
  corDestaque?: string;
}

export type PainelDestaquePalavra =
  | 'nenhum'
  | 'vermelho'
  | 'verde'
  | 'verdeTexto'
  | 'riscado';

export interface PainelTituloSegmento {
  texto: string;
  destaque?: PainelDestaquePalavra;
}

export interface PainelTituloLinha {
  segmentos: PainelTituloSegmento[];
  /** Aplica risco vermelho (#EF4444) sobre toda a linha (ex.: "NÃO É FORÇA DE VONTADE"). */
  riscado?: boolean;
}

// ============================================================================
// 1. FUNDO VIVO ÚNICO (grid técnico em perspectiva + movimento suave 3D)
// ============================================================================

export interface FundoVivoProps {
  tema: PainelTecnicoTema;
  frame?: number;
  inicio?: number;
  duracaoCena?: number;
  largura?: number;
  altura?: number;
  /** Multiplicador do movimento suave de câmera 3D (0 = desligado, 1 = padrão). */
  intensidadeCamera?: number;
  /** Posição vertical do centro da mira circular técnica. */
  centroMiraY?: number;
  /** Diâmetro da mira circular técnica. */
  tamanhoMira?: number;
  /** Oculta a mira circular se desejado (padrão: true). */
  mostrarMira?: boolean;
  /** Override opcional do topo da moldura técnica respeitando safe-zone. */
  safeTopY?: number;
}

const GRAIN_SVG_URI =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E";

/**
 * Fundo Vivo único para todas as cenas (`claro` | `escuro`):
 * - Gradiente radial vivo (azul estúdio profundo #070D1F no escuro; bancada cinza-mineral #DCE2EC → #C2CCD9 no claro)
 * - Grid técnico 3D em perspectiva caminhando suavemente em loop contínuo
 * - Textura sutil de granulação fina (2%–3%) e moldura técnica discreta em zona segura
 * - Micro-zoom contínuo suave (1.00 → 1.03) e movimento 3D determinístico de câmera
 * - Mira circular técnica giratória e cruzinhas `+` em azul-cobalto/ciano (#2563EB → #38BDF8)
 */
export const FundoVivo: React.FC<FundoVivoProps> = ({
  tema,
  frame: frameProp,
  inicio = 0,
  duracaoCena,
  largura = 1080,
  altura = 800,
  intensidadeCamera = 1,
  centroMiraY,
  tamanhoMira,
  mostrarMira = true,
  safeTopY: safeTopYProp,
}) => {
  const frame = useResolvedFrame(frameProp);
  const {durationInFrames} = useVideoConfig();
  const escuro = tema === 'escuro';
  const local = Math.max(0, frame - inicio);
  const totalJanela = Math.max(1, duracaoCena ?? durationInFrames);
  const progressoCena = Math.min(1, Math.max(0, local / totalJanela));

  // Câmera virtual viva calibrada para cenas curtas (60–75 frames) + micro-zoom 1.00 → 1.03
  const camX = Math.sin(frame * 0.045) * 12 * intensidadeCamera;
  const camY = Math.cos(frame * 0.036) * 8 * intensidadeCamera;
  const camRotX = Math.sin(frame * 0.038) * 1.2 * intensidadeCamera;
  const camRotY = Math.cos(frame * 0.042) * 1.4 * intensidadeCamera;
  const microZoom = 1 + 0.03 * progressoCena;
  const camScale = escuro
    ? microZoom + Math.sin(frame * 0.03) * 0.008 * intensidadeCamera
    : microZoom;

  // Respiro de iluminação radial e deriva contínua do piso 3D em perspectiva
  const luzX = 50 + Math.sin(frame * 0.025) * 4.0;
  const luzY = 46 + Math.cos(frame * 0.02) * 3.0;
  const derivaPisoY = (frame * 1.35) % 56;
  const derivaFinaX = (frame * 0.18) % 36;

  // Rotação lenta da mira circular técnica
  const rotMiraExterna = frame * 0.16;
  const rotMiraInterna = -frame * 0.11;

  const bgRadial = escuro
    ? `radial-gradient(ellipse 76% 64% at ${luzX}% ${luzY}%, #13254D 0%, #0B1533 50%, #070D1F 100%)`
    : `radial-gradient(ellipse 78% 66% at ${luzX}% ${luzY}%, #DCE2EC 0%, #CFD7E3 52%, #C2CCD9 100%)`;

  const gridFinoCor = escuro ? 'rgba(56, 189, 248, 0.07)' : 'rgba(51, 65, 85, 0.08)';
  const gridMaiorCor = escuro ? 'rgba(37, 99, 235, 0.15)' : 'rgba(51, 65, 85, 0.14)';
  const pisoGridCor = escuro ? 'rgba(56, 189, 248, 0.25)' : 'rgba(51, 71, 102, 0.26)';
  const cruzCor = escuro ? 'rgba(56, 189, 248, 0.48)' : 'rgba(51, 71, 102, 0.36)';
  const miraCorForte = escuro ? 'rgba(56, 189, 248, 0.30)' : 'rgba(37, 99, 235, 0.25)';
  const miraCorSuave = escuro ? 'rgba(37, 99, 235, 0.22)' : 'rgba(51, 71, 102, 0.20)';

  // Área útil respeitando rigorosamente as zonas seguras do TikTok (>= 150px topo e 15% direita livres)
  const safeTopY =
    safeTopYProp ?? (altura >= 1400 ? Math.round(altura * 0.28) : 150);
  const safeBottomY =
    altura >= 1400
      ? Math.round(altura * 0.78)
      : Math.max(safeTopY + 180, altura - 48);
  const safeLeftX = 44;
  const safeRightX = Math.round(largura * 0.85) - 16;

  const miraY = centroMiraY ?? Math.round(altura * 0.56);
  const miraSize = tamanhoMira ?? Math.round(Math.min(largura * 0.72, altura * 0.76));
  const cruzesX = [
    safeLeftX + 72,
    Math.round((safeLeftX + safeRightX) * 0.5),
    safeRightX - 72,
  ];
  const cruzesY = [safeTopY + 28, safeBottomY - 28];

  // Régua milimétrica vertical sutil apenas na margem esquerda (abaixo da zona segura superior)
  const alturaRegua = Math.max(80, safeBottomY - safeTopY);
  const passoMm = 8;
  const qtdTicksRegua = Math.floor(alturaRegua / passoMm) + 1;
  const corTickRegua = escuro ? 'rgba(56, 189, 248, 0.28)' : 'rgba(51, 71, 102, 0.30)';
  const corTickDestaque = escuro ? 'rgba(56, 189, 248, 0.45)' : 'rgba(37, 99, 235, 0.40)';
  const corBordaMoldura = escuro ? 'rgba(56, 189, 248, 0.14)' : 'rgba(15, 23, 42, 0.14)';
  const corCantoneiraAzul = escuro ? 'rgba(56, 189, 248, 0.65)' : 'rgba(37, 99, 235, 0.64)';
  const corCantoneiraVerde = escuro ? 'rgba(16, 185, 129, 0.60)' : 'rgba(16, 185, 129, 0.62)';
  const corMarcadorCanto = escuro ? 'rgba(56, 189, 248, 0.44)' : 'rgba(15, 23, 42, 0.34)';

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        perspective: 1200,
        backgroundColor: escuro ? '#070D1F' : '#C2CCD9',
        zIndex: 0,
      }}
    >
      {/* Rig de câmera 3D suave envolvendo o palco técnico */}
      <div
        style={{
          position: 'absolute',
          inset: -28,
          background: bgRadial,
          transform: `translate3d(${camX}px, ${camY}px, 0) rotateX(${camRotX}deg) rotateY(${camRotY}deg) scale(${camScale})`,
          transformOrigin: '50% 50%',
        }}
      >
        {/* Brilho direcional suave atrás do objeto (sem estourar para branco no claro) */}
        <div
          style={{
            position: 'absolute',
            left: '14%',
            top: Math.max(0, miraY - Math.round(altura * 0.28)),
            width: '72%',
            height: Math.round(altura * 0.56),
            borderRadius: '50%',
            background: escuro
              ? 'radial-gradient(circle, rgba(56, 189, 248, 0.16) 0%, rgba(37, 99, 235, 0.09) 52%, transparent 74%)'
              : 'radial-gradient(ellipse 68% 60% at 50% 48%, rgba(255, 255, 255, 0.26) 0%, rgba(226, 232, 240, 0.12) 48%, transparent 74%)',
          }}
        />

        {/* Toques ambientes frios nas laterais (especialmente na bancada mineral clara) */}
        <div
          style={{
            position: 'absolute',
            left: '-8%',
            top: '18%',
            width: '44%',
            height: '66%',
            borderRadius: '50%',
            background: escuro
              ? 'radial-gradient(circle, rgba(37, 99, 235, 0.12) 0%, transparent 70%)'
              : 'radial-gradient(circle, rgba(71, 95, 128, 0.09) 0%, rgba(37, 99, 235, 0.04) 48%, transparent 72%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: '-8%',
            top: '22%',
            width: '44%',
            height: '66%',
            borderRadius: '50%',
            background: escuro
              ? 'radial-gradient(circle, rgba(56, 189, 248, 0.10) 0%, transparent 70%)'
              : 'radial-gradient(circle, rgba(37, 99, 235, 0.08) 0%, rgba(71, 95, 128, 0.04) 48%, transparent 72%)',
          }}
        />

        {/* Grid técnico plano superior com micro-deriva */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `linear-gradient(${gridFinoCor} 1px, transparent 1px), linear-gradient(90deg, ${gridFinoCor} 1px, transparent 1px)`,
            backgroundSize: '36px 36px',
            backgroundPosition: `${derivaFinaX}px 0px`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `linear-gradient(${gridMaiorCor} 1px, transparent 1px), linear-gradient(90deg, ${gridMaiorCor} 1px, transparent 1px)`,
            backgroundSize: '144px 144px',
            backgroundPosition: `${derivaFinaX * 0.5}px 0px`,
          }}
        />

        {/* Piso com grid técnico 3D em perspectiva caminhando suavemente em loop contínuo */}
        <div
          style={{
            position: 'absolute',
            left: '-25%',
            top: Math.round(altura * 0.42),
            width: '150%',
            height: Math.round(altura * 0.65),
            perspective: 920,
            perspectiveOrigin: '50% 0%',
            WebkitMaskImage:
              'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.72) 28%, #000000 62%)',
            maskImage:
              'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.72) 28%, #000000 62%)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: '100%',
              height: Math.max(960, Math.round(altura * 1.45)),
              transform: 'rotateX(62deg)',
              transformOrigin: '50% 0%',
              backgroundImage: `linear-gradient(${pisoGridCor} 1.5px, transparent 1.5px), linear-gradient(90deg, ${pisoGridCor} 1.5px, transparent 1.5px)`,
              backgroundSize: '56px 56px',
              backgroundPosition: `0px ${derivaPisoY}px`,
            }}
          />
        </div>

        {/* Cruzinhas técnicas + nos quadrantes */}
        {cruzesY.map((y, yi) =>
          cruzesX.map((x, xi) => (
            <div
              key={`fundo-cruz-${xi}-${yi}`}
              style={{
                position: 'absolute',
                left: x - 10 + 28,
                top: y - 12 + 28,
                width: 20,
                height: 24,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONT_BODY,
                fontSize: 22,
                fontWeight: 300,
                lineHeight: 1,
                color: cruzCor,
              }}
            >
              +
            </div>
          )),
        )}

        {/* Mira circular técnica ao fundo girando lentamente */}
        {mostrarMira ? (
          <svg
            width={miraSize}
            height={miraSize}
            viewBox="0 0 400 400"
            style={{
              position: 'absolute',
              left: '50%',
              top: miraY + 28,
              transform: 'translate(-50%, -50%)',
            }}
          >
            <g transform={`rotate(${rotMiraExterna} 200 200)`}>
              <circle
                cx={200}
                cy={200}
                r={178}
                fill="none"
                stroke={miraCorSuave}
                strokeWidth={1.2}
              />
              <circle
                cx={200}
                cy={200}
                r={164}
                fill="none"
                stroke={miraCorForte}
                strokeWidth={1.6}
                strokeDasharray="110 72 110 72"
                strokeLinecap="round"
              />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((ang) => (
                <line
                  key={`tick-ext-${ang}`}
                  x1={200}
                  y1={200 - 178}
                  x2={200}
                  y2={200 - (ang % 90 === 0 ? 156 : 168)}
                  stroke={miraCorForte}
                  strokeWidth={ang % 90 === 0 ? 1.8 : 1.2}
                  transform={`rotate(${ang} 200 200)`}
                />
              ))}
            </g>
            <g transform={`rotate(${rotMiraInterna} 200 200)`}>
              <circle
                cx={200}
                cy={200}
                r={132}
                fill="none"
                stroke={miraCorForte}
                strokeWidth={1.4}
                strokeDasharray="68 48 68 48"
              />
              <circle
                cx={200}
                cy={200}
                r={92}
                fill="none"
                stroke={miraCorSuave}
                strokeWidth={1.2}
                strokeDasharray="10 12"
              />
            </g>
            <line x1={12} y1={200} x2={56} y2={200} stroke={miraCorForte} strokeWidth={1.4} />
            <line x1={344} y1={200} x2={388} y2={200} stroke={miraCorForte} strokeWidth={1.4} />
            <line x1={200} y1={12} x2={200} y2={48} stroke={miraCorSuave} strokeWidth={1.2} />
            <line x1={200} y1={352} x2={200} y2={388} stroke={miraCorSuave} strokeWidth={1.2} />
          </svg>
        ) : null}
      </div>

      {/* Textura sutil de granulação fina (2%–3%) para remover aspecto liso digital */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `url("${GRAIN_SVG_URI}")`,
          backgroundRepeat: 'repeat',
          opacity: escuro ? 0.02 : 0.026,
          pointerEvents: 'none',
        }}
      />

      {/* Instrumentação técnica fixa de bancada (respeitando zonas seguras do TikTok) */}
      <svg
        width={largura}
        height={altura}
        viewBox={`0 0 ${largura} ${altura}`}
        style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
      >
        {/* Borda interna fina da moldura técnica na área útil */}
        <rect
          x={safeLeftX}
          y={safeTopY}
          width={Math.max(10, safeRightX - safeLeftX)}
          height={Math.max(10, safeBottomY - safeTopY)}
          rx={2}
          fill="none"
          stroke={corBordaMoldura}
          strokeWidth={1}
        />

        {/* Régua milimétrica vertical sutil apenas na margem esquerda */}
        <line
          x1={18}
          y1={safeTopY}
          x2={18}
          y2={safeBottomY}
          stroke={corTickRegua}
          strokeWidth={1}
        />
        {Array.from({length: qtdTicksRegua}, (_, i) => {
          const yTick = safeTopY + i * passoMm;
          if (yTick > safeBottomY) return null;
          const ehCm = i % 10 === 0;
          const ehMeioCm = i % 5 === 0 && !ehCm;
          const comp = ehCm ? 13 : ehMeioCm ? 8 : 4;
          return (
            <line
              key={`regua-tick-${i}`}
              x1={18}
              y1={yTick}
              x2={18 + comp}
              y2={yTick}
              stroke={ehCm ? corTickDestaque : corTickRegua}
              strokeWidth={ehCm ? 1.4 : 1}
            />
          );
        })}

        {/* Cantoneiras reforçadas ("L") nos cantos internos da área útil */}
        <path
          d={`M ${safeLeftX} ${safeTopY + 28} L ${safeLeftX} ${safeTopY} L ${safeLeftX + 28} ${safeTopY}`}
          fill="none"
          stroke={corCantoneiraAzul}
          strokeWidth={2.6}
          strokeLinecap="square"
        />
        <path
          d={`M ${safeRightX - 28} ${safeTopY} L ${safeRightX} ${safeTopY} L ${safeRightX} ${safeTopY + 28}`}
          fill="none"
          stroke={corCantoneiraVerde}
          strokeWidth={2.6}
          strokeLinecap="square"
        />
        <path
          d={`M ${safeLeftX} ${safeBottomY - 28} L ${safeLeftX} ${safeBottomY} L ${safeLeftX + 28} ${safeBottomY}`}
          fill="none"
          stroke={corCantoneiraVerde}
          strokeWidth={2.6}
          strokeLinecap="square"
        />
        <path
          d={`M ${safeRightX - 28} ${safeBottomY} L ${safeRightX} ${safeBottomY} L ${safeRightX} ${safeBottomY - 28}`}
          fill="none"
          stroke={corCantoneiraAzul}
          strokeWidth={2.6}
          strokeLinecap="square"
        />

        {/* Pequenos marcadores técnicos nos cantos internos */}
        {[
          {x: safeLeftX + 10, y: safeTopY + 10, dx: 1, dy: 1},
          {x: safeRightX - 10, y: safeTopY + 10, dx: -1, dy: 1},
          {x: safeLeftX + 10, y: safeBottomY - 10, dx: 1, dy: -1},
          {x: safeRightX - 10, y: safeBottomY - 10, dx: -1, dy: -1},
        ].map((m, idx) => (
          <g key={`marcador-canto-${idx}`}>
            <rect
              x={m.x - 1.5}
              y={m.y - 1.5}
              width={3}
              height={3}
              fill={corMarcadorCanto}
            />
            <line
              x1={m.x}
              y1={m.y}
              x2={m.x + m.dx * 7}
              y2={m.y}
              stroke={corMarcadorCanto}
              strokeWidth={1.1}
            />
            <line
              x1={m.x}
              y1={m.y}
              x2={m.x}
              y2={m.y + m.dy * 7}
              stroke={corMarcadorCanto}
              strokeWidth={1.1}
            />
          </g>
        ))}
      </svg>

      {/* Vinheta suave nas bordas para manter profundidade cinematográfica */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: escuro
            ? 'radial-gradient(ellipse 80% 72% at 50% 48%, transparent 52%, rgba(7, 13, 31, 0.48) 100%)'
            : 'radial-gradient(ellipse 84% 76% at 50% 48%, transparent 56%, rgba(51, 65, 85, 0.14) 100%)',
        }}
      />
    </div>
  );
};

// ============================================================================
// 1B. PÍLULA DE IMPACTO / ETIQUETA ANIMADA (seco + respiro)
// ============================================================================

const POSICOES_PILULA: Record<PainelPilulaPosicao, number> = {
  topo: 190,
  centro: 640,
  inferior: 1290,
};

const CORES_DESTAQUE_PILULA: Record<PainelPilulaVariante, string> = {
  impacto: '#3B82F6',
  beneficio: '#10B981',
  alerta: '#EF4444',
};

export interface PilulaImpactoProps extends PainelPilulaImpactoProps {
  frame?: number;
}

/**
 * Pílula de impacto/benefício em código, com safe zone TikTok rigorosa e
 * duas curvas: 'seco' (snap ultra-rápido) e 'respiro' (entrada elástica limpa).
 */
export const PilulaImpacto: React.FC<PilulaImpactoProps> = ({
  texto,
  subtexto,
  animacao = 'seco',
  variante = 'impacto',
  posicao = 'centro',
  inicio = 0,
  corFundo = '#0B121C',
  corTexto = '#FFFFFF',
  corDestaque,
  frame: frameProp,
}) => {
  const frame = useResolvedFrame(frameProp);
  const {fps} = useVideoConfig();
  const local = Math.max(0, frame - inicio);
  const seco = animacao === 'seco';

  const entrada = spring({
    frame: local,
    fps,
    config: seco
      ? {damping: 14, stiffness: 420, mass: 0.42}
      : {damping: 14, stiffness: 290, mass: 0.55},
  });
  const opacidade = interpolate(local, seco ? [0, 3] : [0, 5], [0, 1], CLAMP);
  const escala = seco
    ? interpolate(entrada, [0, 1], [1.2, 1], CLAMP)
    : interpolate(entrada, [0, 1], [0.94, 1], CLAMP);
  const translateY = seco ? 0 : interpolate(entrada, [0, 1], [24, 0], CLAMP);

  const destaque = corDestaque ?? CORES_DESTAQUE_PILULA[variante];
  const corIndicador = variante === 'beneficio' ? '#10B981' : destaque;
  const pulsoIndicador = variante === 'beneficio'
    ? 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(local * 0.2))
    : 0.72 + 0.28 * (0.5 + 0.5 * Math.sin(local * 0.16));
  const brilhoEspecular = seco
    ? 0
    : interpolate(local, [0, 8], [0, 0.5], CLAMP) *
      (0.5 + 0.5 * Math.sin(local * 0.14));

  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        right: 60,
        top: POSICOES_PILULA[posicao],
        maxWidth: 900,
        marginLeft: 'auto',
        marginRight: 'auto',
        padding: '22px 30px',
        borderRadius: 24,
        background: hexToRgba(corFundo, 0.94),
        border: `2px solid ${destaque}`,
        boxShadow: `0 22px 52px rgba(0, 0, 0, 0.52), 0 0 34px ${hexToRgba(destaque, 0.26)}, inset 0 1px 0 rgba(255,255,255,0.14)`,
        display: 'flex',
        alignItems: 'center',
        gap: 20,
        boxSizing: 'border-box',
        overflow: 'hidden',
        opacity: opacidade,
        transform: `translateY(${translateY}px) scale(${escala})`,
        transformOrigin: '50% 50%',
      }}
    >
      {/* Micro brilho especular sutil (somente 'respiro') */}
      <div
        style={{
          position: 'absolute',
          left: '-30%',
          top: '-40%',
          width: '60%',
          height: '180%',
          transform: 'skewX(-22deg)',
          background:
            'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.22) 50%, rgba(255,255,255,0) 100%)',
          opacity: brilhoEspecular,
          pointerEvents: 'none',
        }}
      />
      {/* Tag/dot indicador vibrante */}
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          width: variante === 'beneficio' ? 22 : 18,
          height: variante === 'beneficio' ? 22 : 18,
          borderRadius: '50%',
          flexShrink: 0,
          backgroundColor: corIndicador,
          opacity: pulsoIndicador,
          boxShadow: `0 0 16px ${hexToRgba(corIndicador, pulsoIndicador)}`,
        }}
      />
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
        }}
      >
        <span
          style={{
            fontFamily: FONT_ANTON,
            fontSize: subtexto ? 52 : 60,
            lineHeight: 0.98,
            letterSpacing: '-0.01em',
            textTransform: 'uppercase',
            color: corTexto,
          }}
        >
          {texto}
        </span>
        {subtexto ? (
          <span
            style={{
              fontFamily: FONT_BODY,
              fontSize: 27,
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: 0.6,
              textTransform: 'uppercase',
              color: corTexto,
              opacity: 0.86,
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
// 2. UI ANIMADA EM CÓDIGO (nunca print estático)
//    - CalendarioSemanalAnimado (S, T, Q, Q, S, D)
//    - BlocosEtapasAnimados (blocos/chips sequenciais)
//    - ChecklistAnimado (etiquetas com ✓ acendendo na locução)
// ============================================================================

export interface DiaCalendarioItem {
  rotulo: string;
  /** Frame em que este dia acende na sequência da locução. */
  frameAtivacao: number;
  estado?: 'neutro' | 'alerta' | 'acerto';
}

export interface CalendarioSemanalAnimadoProps {
  dias?: DiaCalendarioItem[];
  frame?: number;
  /** Índice do dia que recebe o carimbo (ex.: 3 = quarta/quinta, com "≠"). */
  indiceCarimbo?: number;
  frameCarimbo?: number;
  simboloCarimbo?: string;
  tema?: PainelTecnicoTema;
  largura?: number;
}

const DIAS_PADRAO: DiaCalendarioItem[] = [
  {rotulo: 'S', frameAtivacao: 6, estado: 'neutro'},
  {rotulo: 'T', frameAtivacao: 14, estado: 'neutro'},
  {rotulo: 'Q', frameAtivacao: 22, estado: 'neutro'},
  {rotulo: 'Q', frameAtivacao: 30, estado: 'alerta'},
  {rotulo: 'S', frameAtivacao: 38, estado: 'neutro'},
  {rotulo: 'D', frameAtivacao: 46, estado: 'neutro'},
];

/**
 * Calendário semanal animado em código (S, T, Q, Q, S, D): cada célula acende
 * sequencialmente no tempo da locução, com carimbo determinístico opcional.
 */
export const CalendarioSemanalAnimado: React.FC<CalendarioSemanalAnimadoProps> = ({
  dias = DIAS_PADRAO,
  frame: frameProp,
  indiceCarimbo = 3,
  frameCarimbo = 32,
  simboloCarimbo = '≠',
  tema = 'claro',
  largura = 760,
}) => {
  const frame = useResolvedFrame(frameProp);
  const {fps} = useVideoConfig();
  const escuro = tema === 'escuro';

  const carimboSpring = spring({
    frame: Math.max(0, frame - frameCarimbo),
    fps,
    config: {damping: 12, stiffness: 260, mass: 0.5},
  });
  const carimboAtivo = frame >= frameCarimbo;
  const carimboScale = carimboAtivo ? interpolate(carimboSpring, [0, 1], [1.45, 1], CLAMP) : 0;

  return (
    <div
      style={{
        width: largura,
        maxWidth: '100%',
        padding: '22px 24px 24px',
        borderRadius: 24,
        background: escuro
          ? 'linear-gradient(160deg, rgba(16, 26, 40, 0.94), rgba(10, 16, 26, 0.92))'
          : 'linear-gradient(160deg, rgba(255, 255, 255, 0.96), rgba(241, 245, 249, 0.94))',
        border: escuro
          ? '1.5px solid rgba(148, 185, 220, 0.20)'
          : '1.5px solid rgba(15, 23, 42, 0.12)',
        boxShadow: escuro
          ? '0 22px 46px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255,255,255,0.12)'
          : '0 20px 44px rgba(15, 23, 42, 0.14), inset 0 2px 0 rgba(255,255,255,0.9)',
        boxSizing: 'border-box',
      }}
    >
      {/* Argolas superiores de calendário */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-around',
          marginBottom: 14,
          padding: '0 20px',
        }}
      >
        {dias.map((_, i) => (
          <div
            key={`argola-${i}`}
            style={{
              width: 14,
              height: 22,
              borderRadius: 999,
              background: escuro
                ? 'linear-gradient(180deg, #94A3B8, #475569)'
                : 'linear-gradient(180deg, #CBD5E1, #64748B)',
              boxShadow: '0 2px 6px rgba(15,23,42,0.28)',
            }}
          />
        ))}
      </div>

      {/* Células S, T, Q, Q, S, D */}
      <div style={{display: 'grid', gridTemplateColumns: `repeat(${dias.length}, 1fr)`, gap: 12}}>
        {dias.map((dia, i) => {
          const acesa = frame >= dia.frameAtivacao;
          const pop = spring({
            frame: Math.max(0, frame - dia.frameAtivacao),
            fps,
            config: {damping: 14, stiffness: 250, mass: 0.6},
          });
          const escala = acesa ? 0.94 + pop * 0.06 : 0.94;
          const ehCarimbo = i === indiceCarimbo && carimboAtivo;
          const corAtiva =
            dia.estado === 'alerta' || ehCarimbo
              ? PRESET_COLORS.red
              : dia.estado === 'acerto'
                ? PRESET_COLORS.green
                : PRESET_COLORS.blue;

          return (
            <div
              key={`cal-dia-${i}`}
              style={{
                position: 'relative',
                height: 112,
                borderRadius: 16,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                transform: `scale(${escala})`,
                backgroundColor: acesa
                  ? hexToRgba(corAtiva, escuro ? 0.22 : 0.12)
                  : escuro
                    ? 'rgba(255,255,255,0.05)'
                    : 'rgba(15,23,42,0.04)',
                border: `2px solid ${
                  acesa
                    ? corAtiva
                    : escuro
                      ? 'rgba(148,163,184,0.18)'
                      : 'rgba(15,23,42,0.10)'
                }`,
                boxShadow: acesa ? `0 8px 20px ${hexToRgba(corAtiva, 0.28)}` : 'none',
              }}
            >
              <span
                style={{
                  fontFamily: FONT_ANTON,
                  fontSize: 34,
                  lineHeight: 1,
                  color: acesa
                    ? ehCarimbo
                      ? PRESET_COLORS.red
                      : escuro
                        ? PRESET_COLORS.white
                        : PRESET_COLORS.inkDark
                    : escuro
                      ? 'rgba(255,255,255,0.38)'
                      : 'rgba(15,23,42,0.38)',
                }}
              >
                {dia.rotulo}
              </span>

              {ehCarimbo ? (
                <span
                  style={{
                    fontFamily: FONT_BODY,
                    fontSize: 30,
                    fontWeight: 900,
                    lineHeight: 1,
                    color: PRESET_COLORS.red,
                    transform: `scale(${carimboScale})`,
                    textShadow: `0 0 14px ${hexToRgba(PRESET_COLORS.red, 0.45)}`,
                  }}
                >
                  {simboloCarimbo}
                </span>
              ) : (
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    backgroundColor: acesa ? corAtiva : 'rgba(148,163,184,0.35)',
                    boxShadow: acesa ? `0 0 10px ${corAtiva}` : 'none',
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export interface BlocoEtapaItem {
  texto: string;
  frameAtivacao: number;
  subtexto?: string;
}

export interface BlocosEtapasAnimadosProps {
  etapas: BlocoEtapaItem[];
  frame?: number;
  tema?: PainelTecnicoTema;
  corAtiva?: string;
  largura?: number;
}

/**
 * Blocos de etapas/chips em código que acendem sequencialmente sincronizados
 * com os frames da locução (ex.: "APOIA O PRATO" → "TOCA PRA ZERAR" → "NA HORA").
 */
export const BlocosEtapasAnimados: React.FC<BlocosEtapasAnimadosProps> = ({
  etapas,
  frame: frameProp,
  tema = 'claro',
  corAtiva = PRESET_COLORS.green,
  largura = 820,
}) => {
  const frame = useResolvedFrame(frameProp);
  const {fps} = useVideoConfig();
  const escuro = tema === 'escuro';

  return (
    <div
      style={{
        width: largura,
        maxWidth: '100%',
        padding: '20px 22px',
        borderRadius: 22,
        background: escuro
          ? 'linear-gradient(160deg, rgba(16, 26, 40, 0.94), rgba(9, 15, 24, 0.94))'
          : 'linear-gradient(160deg, rgba(255, 255, 255, 0.95), rgba(238, 243, 249, 0.94))',
        border: escuro
          ? '1.5px solid rgba(148, 185, 220, 0.22)'
          : '1.5px solid rgba(15, 23, 42, 0.12)',
        boxShadow: escuro
          ? '0 22px 46px rgba(0, 0, 0, 0.45)'
          : '0 20px 44px rgba(15, 23, 42, 0.14)',
        display: 'grid',
        gridTemplateColumns: `repeat(${Math.max(1, etapas.length)}, 1fr)`,
        gap: 14,
        boxSizing: 'border-box',
      }}
    >
      {etapas.map((etapa, idx) => {
        const ativa = frame >= etapa.frameAtivacao;
        const pop = spring({
          frame: Math.max(0, frame - etapa.frameAtivacao),
          fps,
          config: {damping: 14, stiffness: 250, mass: 0.6},
        });
        const escala = ativa ? 0.95 + pop * 0.05 : 0.95;

        return (
          <div
            key={`etapa-${idx}-${etapa.texto}`}
            style={{
              padding: '22px 16px',
              borderRadius: 16,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              gap: 8,
              transform: `scale(${escala})`,
              backgroundColor: ativa
                ? escuro
                  ? hexToRgba(corAtiva, 0.18)
                  : '#0F172A'
                : escuro
                  ? 'rgba(255,255,255,0.04)'
                  : 'rgba(15,23,42,0.05)',
              border: `2px solid ${
                ativa
                  ? corAtiva
                  : escuro
                    ? 'rgba(148,163,184,0.16)'
                    : 'rgba(15,23,42,0.10)'
              }`,
              boxShadow: ativa ? `0 10px 26px ${hexToRgba(corAtiva, 0.30)}` : 'none',
            }}
          >
            <div
              style={{
                width: 28,
                height: 4,
                borderRadius: 999,
                backgroundColor: ativa ? corAtiva : 'rgba(148,163,184,0.35)',
              }}
            />
            <div
              style={{
                fontFamily: FONT_ANTON,
                fontSize: 30,
                lineHeight: 1.04,
                letterSpacing: '-0.01em',
                textTransform: 'uppercase',
                color: ativa
                  ? PRESET_COLORS.white
                  : escuro
                    ? 'rgba(255,255,255,0.45)'
                    : 'rgba(15,23,42,0.42)',
              }}
            >
              {etapa.texto}
            </div>
            {etapa.subtexto ? (
              <div
                style={{
                  fontFamily: FONT_BODY,
                  fontSize: 16,
                  fontWeight: 700,
                  color: ativa ? corAtiva : 'rgba(148,163,184,0.55)',
                }}
              >
                {etapa.subtexto}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

export interface ChecklistItemAnimado {
  texto: string;
  frameAtivacao: number;
  icone?: 'check' | 'erro';
}

export interface ChecklistAnimadoProps {
  itens: ChecklistItemAnimado[];
  frame?: number;
  tema?: PainelTecnicoTema;
  largura?: number;
}

/**
 * Etiquetas de checklist (✓ / ✕) em código no Remotion que acendem em sequência
 * no tempo exato da locução.
 */
export const ChecklistAnimado: React.FC<ChecklistAnimadoProps> = ({
  itens,
  frame: frameProp,
  tema = 'escuro',
  largura = 740,
}) => {
  const frame = useResolvedFrame(frameProp);
  const {fps} = useVideoConfig();
  const escuro = tema === 'escuro';

  return (
    <div
      style={{
        width: largura,
        maxWidth: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      {itens.map((item, idx) => {
        const ativo = frame >= item.frameAtivacao;
        const pop = spring({
          frame: Math.max(0, frame - item.frameAtivacao),
          fps,
          config: {damping: 14, stiffness: 250, mass: 0.6},
        });
        const ehErro = item.icone === 'erro';
        const cor = ehErro ? PRESET_COLORS.red : PRESET_COLORS.green;

        return (
          <div
            key={`chk-${idx}-${item.texto}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              padding: '14px 20px',
              borderRadius: 16,
              opacity: ativo ? 1 : 0.42,
              transform: `translateX(${ativo ? (1 - pop) * 18 : 0}px) scale(${ativo ? 0.97 + pop * 0.03 : 0.97})`,
              backgroundColor: ativo
                ? escuro
                  ? 'rgba(15, 23, 42, 0.88)'
                  : 'rgba(255, 255, 255, 0.96)'
                : escuro
                  ? 'rgba(255, 255, 255, 0.05)'
                  : 'rgba(15, 23, 42, 0.04)',
              border: `2px solid ${
                ativo
                  ? cor
                  : escuro
                    ? 'rgba(148,163,184,0.18)'
                    : 'rgba(15,23,42,0.10)'
              }`,
              boxShadow: ativo ? `0 10px 26px ${hexToRgba(cor, 0.24)}` : 'none',
            }}
          >
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: ativo ? cor : 'rgba(148,163,184,0.22)',
                color: PRESET_COLORS.white,
                fontFamily: FONT_BODY,
                fontSize: 22,
                fontWeight: 900,
                boxShadow: ativo ? `0 0 14px ${hexToRgba(cor, 0.55)}` : 'none',
              }}
            >
              {ehErro ? '✕' : '✓'}
            </div>
            <span
              style={{
                fontFamily: FONT_BODY,
                fontSize: 24,
                fontWeight: 800,
                lineHeight: 1.15,
                textTransform: 'uppercase',
                color: ativo
                  ? escuro
                    ? PRESET_COLORS.white
                    : PRESET_COLORS.inkDark
                  : escuro
                    ? 'rgba(255,255,255,0.48)'
                    : 'rgba(15,23,42,0.45)',
              }}
            >
              {item.texto}
            </span>
          </div>
        );
      })}
    </div>
  );
};

// ============================================================================
// 3. BOTÃO CTA EM CÓDIGO: CARRINHO LARANJA ↓ com pulso de escala
// ============================================================================

export interface BotaoCarrinhoLaranjaProps {
  texto?: string;
  seta?: string;
  frame?: number;
  inicio?: number;
  cor?: string;
  tamanhoFonte?: number;
  /** Amplitude do pulso contínuo de escala (padrão: 0.045). */
  amplitudePulso?: number;
  style?: React.CSSProperties;
}

/**
 * Botão CTA real em código: "CARRINHO LARANJA ↓" com pulso de escala contínuo,
 * varredura especular e aro metálico sobre o fundo escuro oficial.
 */
export const BotaoCarrinhoLaranja: React.FC<BotaoCarrinhoLaranjaProps> = ({
  texto = 'CARRINHO LARANJA',
  seta = '↓',
  frame: frameProp,
  inicio = 0,
  cor = PRESET_COLORS.cartOrange,
  tamanhoFonte = 34,
  amplitudePulso = 0.045,
  style,
}) => {
  const frame = useResolvedFrame(frameProp);
  const {fps} = useVideoConfig();
  const local = Math.max(0, frame - inicio);

  const entrada = spring({
    frame: local,
    fps,
    config: {damping: 14, stiffness: 220, mass: 0.65},
  });
  const pulsoEscala = 1 + Math.sin(local * 0.16) * amplitudePulso;
  const setaY = Math.sin(local * 0.22) * 4;
  const brilho = 0.45 + 0.3 * (0.5 + 0.5 * Math.sin(local * 0.16));

  // Varredura luminosa periódica no botão
  const cicloSheen = (local % 72) / 30;
  const sheenX = cicloSheen <= 1 ? interpolate(cicloSheen, [0, 1], [-40, 140], CLAMP) : 140;

  return (
    <div
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 6,
        borderRadius: 999,
        background: 'linear-gradient(180deg, #CBD5E1 0%, #64748B 52%, #334155 100%)',
        boxShadow: `0 18px 42px rgba(0, 0, 0, 0.55), 0 0 34px ${hexToRgba(cor, brilho)}`,
        transform: `scale(${entrada * pulsoEscala})`,
        opacity: interpolate(local, [0, 6], [0, 1], CLAMP),
        ...style,
      }}
    >
      <div
        style={{
          position: 'relative',
          overflow: 'hidden',
          padding: '22px 44px',
          borderRadius: 999,
          background: `linear-gradient(180deg, #FF8A2B 0%, ${cor} 58%, #D94E00 100%)`,
          border: '1px solid rgba(255, 255, 255, 0.36)',
          boxShadow: 'inset 0 2px 4px rgba(255,255,255,0.45), inset 0 -4px 10px rgba(0,0,0,0.22)',
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          color: PRESET_COLORS.white,
          fontFamily: FONT_ANTON,
          fontSize: tamanhoFonte,
          lineHeight: 1,
          letterSpacing: '0.02em',
          textTransform: 'uppercase',
          whiteSpace: 'nowrap',
        }}
      >
        {/* Brilho diagonal determinístico */}
        <div
          style={{
            position: 'absolute',
            left: `${sheenX}%`,
            top: '-30%',
            width: '28%',
            height: '160%',
            transform: 'skewX(-20deg)',
            background:
              'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.36) 50%, rgba(255,255,255,0) 100%)',
            pointerEvents: 'none',
          }}
        />
        <span>{texto}</span>
        <span
          style={{
            display: 'inline-block',
            transform: `translateY(${setaY}px)`,
            fontWeight: 900,
          }}
        >
          {seta}
        </span>
      </div>
    </div>
  );
};

// ============================================================================
// 3B. CARD FLUTUANTE MODULAR (pronto para Prova / Resumo do vídeo de 35s)
// ============================================================================

export interface CardFlutuanteItem {
  texto: string;
  detalhe?: string;
  icone?: 'check' | 'erro' | 'info';
  frameAtivacao?: number;
}

export interface CardFlutuanteComparativo {
  rotulo: string;
  valor: string;
  destaque?: 'positivo' | 'negativo' | 'neutro';
}

export interface CardFlutuanteProps {
  titulo?: string;
  subtitulo?: string;
  variante?: 'azul' | 'vermelho';
  corBorda?: string;
  itens?: CardFlutuanteItem[];
  comparativos?: CardFlutuanteComparativo[];
  children?: React.ReactNode;
  inclinacaoDeg?: number;
  largura?: number | string;
  inicio?: number;
  frame?: number;
  style?: React.CSSProperties;
}

/**
 * Cartão flutuante branco puro (#FFFFFF) de estúdio com leve inclinação (-1.5deg),
 * borda fina 2px (#2563EB ou #EF4444), cantos 18px e spring firme.
 */
export const CardFlutuante: React.FC<CardFlutuanteProps> = ({
  titulo,
  subtitulo,
  variante = 'azul',
  corBorda,
  itens,
  comparativos,
  children,
  inclinacaoDeg = -1.5,
  largura = 820,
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
    config: {damping: 20, stiffness: 320, mass: 0.65},
  });
  const opacidade = interpolate(local, [0, 5], [0, 1], CLAMP);
  const escala = interpolate(entrada, [0, 1], [0.92, 1], CLAMP);
  const translateY = interpolate(entrada, [0, 1], [28, 0], CLAMP);

  const bordaFinal = corBorda ?? (variante === 'vermelho' ? '#EF4444' : '#2563EB');

  return (
    <div
      style={{
        width: largura,
        maxWidth: '100%',
        padding: '24px 28px',
        borderRadius: 18,
        backgroundColor: '#FFFFFF',
        border: `2px solid ${bordaFinal}`,
        boxShadow:
          '0 28px 60px rgba(15, 23, 42, 0.22), 0 12px 24px rgba(15, 23, 42, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        opacity: opacidade,
        transform: `translateY(${translateY}px) rotate(${inclinacaoDeg}deg) scale(${escala})`,
        transformOrigin: '50% 50%',
        ...style,
      }}
    >
      {titulo ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <span
            style={{
              display: 'inline-block',
              padding: '7px 18px',
              borderRadius: 999,
              backgroundColor: bordaFinal,
              color: '#FFFFFF',
              fontFamily: FONT_ANTON,
              fontSize: 30,
              lineHeight: 1,
              letterSpacing: '-0.01em',
              textTransform: 'uppercase',
              boxShadow: `0 6px 14px ${hexToRgba(bordaFinal, 0.28)}`,
            }}
          >
            {titulo}
          </span>
          {subtitulo ? (
            <span
              style={{
                fontFamily: FONT_BODY,
                fontSize: 20,
                fontWeight: 700,
                color: '#475569',
                textTransform: 'uppercase',
                letterSpacing: 0.4,
              }}
            >
              {subtitulo}
            </span>
          ) : null}
        </div>
      ) : null}

      {comparativos && comparativos.length > 0 ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${comparativos.length}, 1fr)`,
            gap: 14,
          }}
        >
          {comparativos.map((comp, idx) => {
            const corVal =
              comp.destaque === 'positivo'
                ? '#10B981'
                : comp.destaque === 'negativo'
                  ? '#EF4444'
                  : '#0F172A';
            const bgComp =
              comp.destaque === 'positivo'
                ? 'rgba(16, 185, 129, 0.08)'
                : comp.destaque === 'negativo'
                  ? 'rgba(239, 68, 68, 0.08)'
                  : '#F8FAFC';
            return (
              <div
                key={`card-comp-${idx}-${comp.rotulo}`}
                style={{
                  padding: '14px 16px',
                  borderRadius: 12,
                  backgroundColor: bgComp,
                  border: `1.5px solid ${hexToRgba(corVal, 0.25)}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  textAlign: 'center',
                }}
              >
                <span
                  style={{
                    fontFamily: FONT_BODY,
                    fontSize: 18,
                    fontWeight: 700,
                    color: '#64748B',
                    textTransform: 'uppercase',
                  }}
                >
                  {comp.rotulo}
                </span>
                <span
                  style={{
                    fontFamily: FONT_ANTON,
                    fontSize: 40,
                    lineHeight: 1,
                    color: corVal,
                    textTransform: 'uppercase',
                  }}
                >
                  {comp.valor}
                </span>
              </div>
            );
          })}
        </div>
      ) : null}

      {itens && itens.length > 0 ? (
        <div style={{display: 'flex', flexDirection: 'column', gap: 10}}>
          {itens.map((item, idx) => {
            const frameItem = item.frameAtivacao ?? 0;
            const ativo = local >= frameItem;
            const popItem = spring({
              frame: Math.max(0, local - frameItem),
              fps,
              config: {damping: 16, stiffness: 300, mass: 0.55},
            });
            const corIcone =
              item.icone === 'erro'
                ? '#EF4444'
                : item.icone === 'info'
                  ? '#2563EB'
                  : '#10B981';
            const simbolo = item.icone === 'erro' ? '✕' : item.icone === 'info' ? '•' : '✓';
            return (
              <div
                key={`card-item-${idx}-${item.texto}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '10px 14px',
                  borderRadius: 12,
                  backgroundColor: '#F8FAFC',
                  border: `1.5px solid ${ativo ? hexToRgba(corIcone, 0.35) : '#E2E8F0'}`,
                  opacity: ativo ? 1 : 0.45,
                  transform: `scale(${ativo ? 0.97 + popItem * 0.03 : 0.97})`,
                }}
              >
                <span
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    backgroundColor: ativo ? corIcone : '#CBD5E1',
                    color: '#FFFFFF',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: FONT_BODY,
                    fontSize: 16,
                    fontWeight: 900,
                    flexShrink: 0,
                  }}
                >
                  {simbolo}
                </span>
                <div style={{display: 'flex', flexDirection: 'column', gap: 2}}>
                  <span
                    style={{
                      fontFamily: FONT_BODY,
                      fontSize: 22,
                      fontWeight: 800,
                      color: '#0F172A',
                      lineHeight: 1.15,
                      textTransform: 'uppercase',
                    }}
                  >
                    {item.texto}
                  </span>
                  {item.detalhe ? (
                    <span
                      style={{
                        fontFamily: FONT_BODY,
                        fontSize: 16,
                        fontWeight: 600,
                        color: '#64748B',
                      }}
                    >
                      {item.detalhe}
                    </span>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {children}
    </div>
  );
};

// ============================================================================
// 4. PAINEL TÉCNICO TRAVADO (orquestra FundoVivo + Título + Área Central + Barra)
// ============================================================================

export type PainelTransicaoTipo = 'nenhuma' | 'cortina_raio_x';

export interface PainelEtiquetaTecnica {
  texto: string;
  subtexto?: string;
  posicao?: 'topo' | 'inferior' | 'centro';
  variante?: 'azul' | 'verde' | 'alerta' | 'neutro';
  inicio?: number;
}

export interface PainelTecnicoProps {
  /** Tema visual travado do painel: claro ou escuro. */
  tema: PainelTecnicoTema;
  /** Modo de layout (padrão: 'tela_cheia_codigo' — retrocompatibilidade total). */
  modo?: PainelTecnicoModo;
  /** Transição de entrada da cena (ex.: 'cortina_raio_x' em 10 frames). */
  transicao?: PainelTransicaoTipo;
  /** Transição opcional de saída na cena (ex.: retorno para 50% em 'tela_cheia_real'). */
  transicaoSaida?: PainelTransicaoTipo;
  /** Duração em frames da transição cortina_raio_x (padrão: 10 frames = ~0,3s). */
  duracaoTransicao?: number;
  /** Linhas do título no topo (suporta palavra em tarja #EF4444, #10B981 ou riscada). Opcional para 'tela_cheia_real'. */
  linhasTitulo?: PainelTituloLinha[];
  /** Porcentagem fixa/instantânea exibida na barra inferior "RAIO-X | XX%" (0 a 100). */
  porcentagem?: number;
  /** Porcentagem inicial para progressão contínua desde o frame 0 da cena. */
  porcentagemInicio?: number;
  /** Porcentagem final para progressão contínua até o fim de `duracaoCena`. */
  porcentagemFim?: number;
  /** Duração da cena em frames usada quando `porcentagemInicio`/`porcentagemFim` estão definidos. */
  duracaoCena?: number;
  /** Caminho opcional do PNG recortado da cena para a área central travada (sempre objectFit: 'contain'). */
  objetoSrc?: string;
  /** Envolve o objeto em um card/janela escura de contraste (ideal para produtos claros). */
  cardContrasteEscuro?: boolean;
  /** Renderiza um painel translúcido estilo vidro técnico fosco escuro-azulado atrás do objeto principal para destacar itens claros/prateados. */
  visorVidro?: boolean;
  /** Conteúdo customizado opcional dentro da área central travada. */
  children?: React.ReactNode;
  /** Renderiza o botão CTA oficial "CARRINHO LARANJA ↓" em código dentro da área central. */
  ctaCarrinho?: boolean | BotaoCarrinhoLaranjaProps;
  /** Frame lógico opcional (padrão: useCurrentFrame()). */
  frame?: number;
  /** Frame inicial da animação de entrada (padrão: 0). */
  inicio?: number;
  largura?: number;
  altura?: number;
  /** Espaçamento superior antes do título (padrão: 148 para safe-zone >= 150px). */
  paddingTop?: number;
  tamanhoTitulo?: number;
  rotuloBarra?: string;
  intensidadeCamera?: number;
  /** Vídeo ou imagem estática em 'tela_cheia_real' ou na metade inferior/superior dos splits. */
  videoRealSrc?: string;
  /** Alias explícito opcional para imagem estática na área real (object-fit: cover). */
  imagemRealSrc?: string;
  /** Loop do vídeo real (padrão: 90). */
  videoRealLoopFrames?: number;
  /** objectPosition do vídeo/imagem real (padrão: 'center 35%'). */
  videoRealObjectPosition?: string;
  /** Rótulo do placeholder limpo quando videoRealSrc não é informado. */
  placeholderRealTexto?: string;
  /** Etiqueta opcional do vídeo real nos splits ou tela cheia (safe zone). */
  etiquetaReal?: string;
  /** Até 2 etiquetas técnicas limpas em zona segura para o modo tela_cheia_real. */
  etiquetasTecnicas?: PainelEtiquetaTecnica[];
  /** Pílula de impacto/benefício animada. */
  pilulaImpacto?: PainelPilulaImpactoProps;
  /** Altura da metade Remotion nos splits (padrão: 960). */
  alturaSuperiorSplit?: number;
  /** Injeta os @font-face locais Anton/Inter (padrão: true). */
  carregarFontes?: boolean;
  style?: React.CSSProperties;
}

/**
 * Painel Técnico Oficial — Componente travado com as 5 regras estruturais:
 * 1. `FundoVivo` único (`claro` | `escuro`) com grid técnico em perspectiva e câmera 3D suave.
 * 2. Imagens sempre com `objectFit: 'contain'` + suporte opcional `cardContrasteEscuro`.
 * 3. UI animada em código (`CalendarioSemanalAnimado`, `BlocosEtapasAnimados`, `ChecklistAnimado`).
 * 4. Botão CTA `CARRINHO LARANJA ↓` em código com pulso de escala (`BotaoCarrinhoLaranja`).
 * 5. Barra `RAIO-X | XX%` contínua desde o início da cena + `paddingBottom` seguro nos títulos.
 */
export const PainelTecnico: React.FC<PainelTecnicoProps> = ({
  tema,
  modo = 'tela_cheia_codigo',
  transicao = 'nenhuma',
  transicaoSaida = 'nenhuma',
  duracaoTransicao = 10,
  linhasTitulo,
  porcentagem,
  porcentagemInicio,
  porcentagemFim,
  duracaoCena,
  objetoSrc,
  cardContrasteEscuro = false,
  visorVidro = false,
  children,
  ctaCarrinho,
  frame: frameProp,
  inicio = 0,
  largura = 1080,
  altura = 800,
  paddingTop = 148,
  tamanhoTitulo = 72,
  rotuloBarra = 'RAIO-X',
  intensidadeCamera = 1,
  videoRealSrc,
  imagemRealSrc,
  videoRealLoopFrames = 90,
  videoRealObjectPosition = 'center 35%',
  placeholderRealTexto = 'HOOK CRIADOR 2s',
  etiquetaReal,
  etiquetasTecnicas,
  pilulaImpacto,
  alturaSuperiorSplit = 960,
  carregarFontes = true,
  style,
}) => {
  const frame = useResolvedFrame(frameProp);
  const {fps, durationInFrames} = useVideoConfig();
  const local = Math.max(0, frame - inicio);
  const escuro = tema === 'escuro';
  const titulos = linhasTitulo ?? [];

  const ehSplit = modo === 'split_padrao' || modo === 'split_invertido';
  const ehImpactoEscuro = escuro && (modo === 'tela_cheia_codigo' || ehSplit);
  const ehTelaCheiaImpacto = ehImpactoEscuro;

  // Spring rápido calibrado na área central + entrada do título
  const entradaObjeto = spring({
    frame: local,
    fps,
    config: {damping: 13, stiffness: 320, mass: 0.55},
  });
  const objEscala = interpolate(entradaObjeto, [0, 1], [0.84, 1], CLAMP);
  const objY = interpolate(entradaObjeto, [0, 1], [32, 0], CLAMP);
  const objOpacidade = interpolate(local, [0, 5], [0, 1], CLAMP);

  // Entrada do título: queda/impacto seco (spring firme sem bounce infantil) em tela_cheia_codigo escuro
  const impactoTituloSpring = spring({
    frame: local,
    fps,
    config: {damping: 26, stiffness: 420, mass: 0.65},
  });
  const entradaTituloPadrao = interpolate(local, [0, 7], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT_EXPO,
  });
  const tituloOpacidade = ehTelaCheiaImpacto
    ? interpolate(local, [0, 3], [0, 1], CLAMP)
    : entradaTituloPadrao;
  const tituloTranslateY = ehTelaCheiaImpacto
    ? interpolate(impactoTituloSpring, [0, 1], [-68, 0], CLAMP)
    : (1 - entradaTituloPadrao) * 16;
  const tituloEscala = ehTelaCheiaImpacto
    ? interpolate(impactoTituloSpring, [0, 1], [1.14, 1], CLAMP)
    : interpolate(entradaTituloPadrao, [0, 1], [1.04, 1], CLAMP);

  // Micro-tremor curto de câmera (5 frames: local 3..8) no instante da batida
  const tremorAtivo = ehTelaCheiaImpacto && local >= 3 && local <= 8;
  const tremorScale = ehSplit ? 0.55 : 1;
  const tremorEnv = tremorAtivo
    ? interpolate(local, [3, 4, 8], [0.55, 1, 0], CLAMP) * tremorScale
    : 0;
  const tremorX = tremorAtivo ? Math.sin(local * 2.8) * 7 * tremorEnv : 0;
  const tremorY = tremorAtivo ? Math.cos(local * 3.6) * 10 * tremorEnv : 0;
  const tremorRot = tremorAtivo ? Math.sin(local * 2.2) * 0.4 * tremorEnv : 0;

  // Micro-parallax suave do bloco central contra o FundoVivo
  const parallaxCentralX = Math.sin(frame * 0.045) * 3.5 * intensidadeCamera;
  const parallaxCentralY = Math.cos(frame * 0.036) * 2.5 * intensidadeCamera;

  // Barra RAIO-X como linha do tempo global contínua
  const totalJanela = Math.max(1, duracaoCena ?? durationInFrames);
  const pctContinuo =
    porcentagemInicio !== undefined && porcentagemFim !== undefined
      ? interpolate(
          local,
          [0, totalJanela],
          [porcentagemInicio, porcentagemFim],
          {...CLAMP, easing: Easing.linear},
        )
      : porcentagem ?? 0;

  const pct = Math.max(0, Math.min(100, pctContinuo));
  const pctTexto = Math.round(pct);
  const brilhoPontoCiano = 0.34 + 0.66 * (0.5 + 0.5 * Math.sin(frame * 0.28));

  // Micro-zoom contínuo suave (1.00 → 1.03) no palco claro + scanner Raio-X na transição
  const progressoCena = Math.min(1, Math.max(0, local / totalJanela));
  const microZoomPalco = !escuro ? 1 + 0.03 * progressoCena : 1;
  const scannerVisivel = !escuro && local <= 24;
  const scannerProgresso = interpolate(local, [0, 24], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT_CUBIC,
  });
  const scannerTopPct = interpolate(scannerProgresso, [0, 1], [-8, 108], CLAMP);
  const scannerOpacidade =
    interpolate(local, [0, 3], [0, 1], CLAMP) *
    interpolate(local, [18, 24], [1, 0], CLAMP);

  const textoCor = escuro ? '#F8FAFC' : '#0F172A';
  const bordaPainel = escuro ? 'rgba(56, 189, 248, 0.16)' : 'rgba(37, 99, 235, 0.12)';
  const alturaBarra = 36;
  const margemLateral = 40;

  // Câmera virtual viva dos vídeos reais (push-in contínuo + micro-deriva)
  const progressoCamera = Math.min(1, Math.max(0, local / totalJanela));
  const microCamera =
    intensidadeCamera > 0 ? Math.sin(frame * 0.03) * 0.006 * intensidadeCamera : 0;
  const escalaRealCheia = 1 + 0.065 * progressoCamera + microCamera;
  const escalaRealSplit = 1 + 0.04 * progressoCamera + microCamera;

  // @font-face locais de Inter integrados no chassi (Anton é carregada via @remotion/google-fonts/Anton)
  const fontesLocal = carregarFontes ? (
    <style>
      {`@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-Regular.ttf')}') format('truetype'); font-weight: 400;}` +
        `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-SemiBold.ttf')}') format('truetype'); font-weight: 600;}` +
        `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-ExtraBold.ttf')}') format('truetype'); font-weight: 800;}`}
    </style>
  ) : null;

  const midiaRealSrc = imagemRealSrc ?? videoRealSrc;
  const ehImagemReal = Boolean(
    midiaRealSrc && /\.(jpe?g|png|webp|avif|gif)(\?.*)?$/i.test(midiaRealSrc),
  );

  const renderVideoReal = (escala: number): React.ReactNode =>
    midiaRealSrc ? (
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
        {ehImagemReal ? (
          <Img
            src={resolveAssetSrc(midiaRealSrc)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: videoRealObjectPosition,
              transform: `scale(${escala})`,
              transformOrigin: '50% 50%',
            }}
          />
        ) : (
          <Loop durationInFrames={Math.max(1, videoRealLoopFrames)}>
            <OffthreadVideo
              src={resolveAssetSrc(midiaRealSrc)}
              muted
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: videoRealObjectPosition,
                transform: `scale(${escala})`,
                transformOrigin: '50% 50%',
              }}
            />
          </Loop>
        )}
      </div>
    ) : (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, #0E1824 0%, #080E16 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 60,
          boxSizing: 'border-box',
        }}
      >
        <span
          style={{
            fontFamily: FONT_ANTON,
            fontSize: 64,
            lineHeight: 0.98,
            letterSpacing: '-0.01em',
            textAlign: 'center',
            textTransform: 'uppercase',
            color: '#F8FAFC',
          }}
        >
          {placeholderRealTexto}
        </span>
      </div>
    );

  const renderEtiquetaReal = (topLocal: number): React.ReactNode =>
    etiquetaReal ? (
      <div
        style={{
          position: 'absolute',
          left: 40,
          right: 40,
          top: topLocal,
          padding: '10px 20px',
          borderRadius: 999,
          background: 'rgba(11, 18, 28, 0.86)',
          border: '1px solid rgba(255, 255, 255, 0.18)',
          color: '#F8FAFC',
          fontFamily: FONT_BODY,
          fontSize: 24,
          fontWeight: 800,
          letterSpacing: 1.2,
          textAlign: 'center',
          zIndex: 3,
        }}
      >
        {etiquetaReal}
      </div>
    ) : null;

  const renderRiscoAnimado = (delay = 6) => {
    const progressoRisco = interpolate(local, [delay, delay + 10], [0, 1], {
      ...CLAMP,
      easing: EASE_OUT_EXPO,
    });
    return (
      <span
        style={{
          position: 'absolute',
          left: '-2%',
          top: '50%',
          width: `${progressoRisco * 104}%`,
          height: Math.max(5, Math.round(tamanhoTitulo * 0.085)),
          marginTop: -Math.round(tamanhoTitulo * 0.042),
          borderRadius: 4,
          backgroundColor: PRESET_COLORS.red,
          boxShadow: `0 0 12px ${hexToRgba(PRESET_COLORS.red, 0.45)}`,
          pointerEvents: 'none',
        }}
      />
    );
  };

  const renderObjetoInterno = () => {
    const conteudoImagem = objetoSrc ? (
      <Img
        src={resolveAssetSrc(objetoSrc)}
        style={{
          width: '100%',
          height: '100%',
          maxWidth: '100%',
          maxHeight: children ? 240 : '100%',
          objectFit: 'contain',
          filter:
            escuro || cardContrasteEscuro || visorVidro
              ? 'drop-shadow(0 18px 28px rgba(0,0,0,0.52))'
              : 'drop-shadow(0 16px 24px rgba(15,23,42,0.18))',
        }}
      />
    ) : null;

    if (visorVidro && (objetoSrc || children)) {
      return (
        <div
          style={{
            position: 'relative',
            width: '94%',
            height: '94%',
            borderRadius: 24,
            padding: '14px 20px',
            background:
              'linear-gradient(158deg, rgba(15, 23, 42, 0.72) 0%, rgba(11, 21, 51, 0.78) 100%)',
            border: '1.5px solid rgba(56, 189, 248, 0.45)',
            boxShadow:
              '0 22px 48px rgba(7, 13, 31, 0.28), 0 0 28px rgba(37, 99, 235, 0.16), inset 0 1px 0 rgba(186, 230, 253, 0.24), inset 0 -1px 0 rgba(37, 99, 235, 0.20)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxSizing: 'border-box',
            overflow: 'hidden',
          }}
        >
          {/* Reflexo especular discreto de vidro técnico */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(135deg, rgba(56, 189, 248, 0.12) 0%, rgba(255, 255, 255, 0.04) 26%, transparent 56%)',
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'relative',
              zIndex: 1,
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {conteudoImagem}
            {children}
          </div>
        </div>
      );
    }

    if (cardContrasteEscuro && (objetoSrc || children)) {
      return (
        <div
          style={{
            position: 'relative',
            padding: '20px 28px',
            maxWidth: '92%',
            maxHeight: '94%',
            borderRadius: 24,
            background:
              'linear-gradient(158deg, rgba(15, 23, 42, 0.92) 0%, rgba(7, 13, 31, 0.94) 100%)',
            border: '1.5px solid rgba(56, 189, 248, 0.28)',
            boxShadow:
              '0 24px 52px rgba(7, 13, 31, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.14)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxSizing: 'border-box',
          }}
        >
          {conteudoImagem}
          {children}
        </div>
      );
    }

    return (
      <>
        {conteudoImagem}
        {children}
      </>
    );
  };

  const renderBarraRaioXInterseccao = (
    topValor: number | string,
    opacidadeBarra = 1,
  ): React.ReactNode => (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: typeof topValor === 'number' ? topValor : topValor,
        transform: 'translateY(-50%)',
        width: '100%',
        height: alturaBarra,
        backgroundColor: '#070D1F',
        borderTop: '1.5px solid rgba(56, 189, 248, 0.36)',
        borderBottom: '1.5px solid rgba(56, 189, 248, 0.36)',
        boxShadow: '0 8px 26px rgba(7, 13, 31, 0.50), 0 0 18px rgba(37, 99, 235, 0.22)',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: opacidadeBarra,
        zIndex: 10,
      }}
    >
      {/* Preenchimento progressivo contínuo em azul/ciano do estúdio */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: `${pct}%`,
          minWidth: pct > 0 ? 8 : 0,
          background:
            'linear-gradient(90deg, rgba(37, 99, 235, 0.55) 0%, rgba(37, 99, 235, 0.80) 60%, rgba(56, 189, 248, 0.92) 100%)',
          boxShadow: '0 0 16px rgba(56, 189, 248, 0.45)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: 0,
            bottom: 0,
            width: 3,
            backgroundColor: '#BAE6FD',
            boxShadow: '0 0 10px #38BDF8',
          }}
        />
      </div>

      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '4px 16px',
          borderRadius: 999,
          backgroundColor: 'rgba(7, 13, 31, 0.88)',
          border: '1px solid rgba(56, 189, 248, 0.28)',
          boxShadow: '0 2px 10px rgba(7, 13, 31, 0.55)',
          color: '#F8FAFC',
          fontFamily: FONT_BODY,
          fontSize: 18,
          fontWeight: 700,
          letterSpacing: 2.4,
          fontVariantNumeric: 'tabular-nums',
          whiteSpace: 'nowrap',
          textShadow: '0 1px 4px rgba(7, 13, 31, 0.90)',
        }}
      >
        <span
          style={{
            width: 9,
            height: 9,
            borderRadius: '50%',
            backgroundColor: '#38BDF8',
            opacity: brilhoPontoCiano,
            boxShadow: `0 0 10px ${hexToRgba('#38BDF8', brilhoPontoCiano)}`,
            flexShrink: 0,
          }}
        />
        <span>
          {rotuloBarra} | {pctTexto}%
        </span>
      </div>
    </div>
  );

  const renderTextoThumbnailEscuro = (
    texto: string,
    tamanhoPx: number,
    gradienteTexto: string,
    corContorno: string,
    sombra3D: string,
  ): React.ReactNode => {
    const strokePx = Math.max(7, Math.round(tamanhoPx * 0.095));
    return (
      <span style={{position: 'relative', display: 'inline-block'}}>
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
            backgroundImage: gradienteTexto,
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

  const usarVideoSobrepostoCodigo = modo === 'tela_cheia_codigo' && Boolean(midiaRealSrc);

  const renderPainelCodigo = (alturaLocal: number): React.ReactNode => (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        transform: ehTelaCheiaImpacto
          ? `translate3d(${tremorX}px, ${tremorY}px, 0) rotate(${tremorRot}deg)`
          : undefined,
        transformOrigin: '50% 50%',
      }}
    >
      {/* 1. Fundo Vivo único ou vídeo real de câmera com scrim técnico quando fornecido */}
      {usarVideoSobrepostoCodigo ? (
        <div style={{position: 'absolute', inset: 0, zIndex: 0, overflow: 'hidden'}}>
          {renderVideoReal(escalaRealCheia)}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: escuro
                ? 'linear-gradient(180deg, rgba(7, 13, 31, 0.68) 0%, rgba(7, 13, 31, 0.44) 46%, rgba(7, 13, 31, 0.78) 100%)'
                : 'linear-gradient(180deg, rgba(220, 226, 236, 0.84) 0%, rgba(207, 215, 227, 0.70) 50%, rgba(194, 204, 217, 0.88) 100%)',
              pointerEvents: 'none',
            }}
          />
        </div>
      ) : (
        <FundoVivo
          tema={tema}
          frame={frame}
          inicio={inicio}
          duracaoCena={totalJanela}
          largura={largura}
          altura={alturaLocal}
          intensidadeCamera={intensidadeCamera}
          safeTopY={Math.max(150, Math.min(268, paddingTop - 12))}
          centroMiraY={Math.round(
            paddingTop + (alturaLocal - paddingTop - (ehSplit ? 28 : 24)) * 0.56,
          )}
        />
      )}

      {/* Linha scanner sutil Raio-X passando de cima para baixo na entrada da cena clara */}
      {scannerVisivel ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: `${scannerTopPct}%`,
            opacity: scannerOpacidade,
            pointerEvents: 'none',
            zIndex: 4,
          }}
        >
          <div
            style={{
              width: '100%',
              height: 44,
              marginTop: -44,
              background:
                'linear-gradient(180deg, rgba(56, 189, 248, 0) 0%, rgba(37, 99, 235, 0.10) 65%, rgba(56, 189, 248, 0.24) 100%)',
            }}
          />
          <div
            style={{
              width: '100%',
              height: 2.5,
              background:
                'linear-gradient(90deg, transparent 0%, #2563EB 16%, #38BDF8 50%, #2563EB 84%, transparent 100%)',
              boxShadow: '0 0 14px rgba(56, 189, 248, 0.80), 0 0 4px #BAE6FD',
            }}
          />
        </div>
      ) : null}

      {/* Estrutura travada: Topo (Título) -> Centro (Objeto/UI), sem barra RAIO-X interna */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          height: '100%',
          paddingTop,
          paddingLeft: margemLateral,
          paddingRight: margemLateral,
          paddingBottom: ehSplit ? Math.round(alturaBarra * 0.5) + 14 : 28,
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* TOPO: Tipografia nível Thumbnail / Broadcast em Anton oficial */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: escuro ? 10 : 8,
            paddingTop: 8,
            paddingBottom: 18,
            textAlign: 'center',
            opacity: tituloOpacidade,
            transform: `translateY(${tituloTranslateY}px) scale(${tituloEscala})${escuro ? ' rotate(-1.5deg)' : ''}`,
            transformOrigin: '50% 50%',
          }}
        >
          {titulos.map((linha, lineIdx) => (
            <div
              key={`painel-linha-${lineIdx}`}
              style={{
                position: 'relative',
                display: 'inline-flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0 16px',
                paddingTop: 4,
                paddingBottom: 8,
                fontFamily: FONT_ANTON,
                fontSize: tamanhoTitulo,
                fontWeight: 400,
                lineHeight: 0.98,
                letterSpacing: '-0.01em',
                textTransform: 'uppercase',
                color: textoCor,
                textShadow: !escuro
                  ? '0 2px 6px rgba(15, 23, 42, 0.14), 0 1px 0 rgba(255, 255, 255, 0.70)'
                  : undefined,
              }}
            >
              {linha.segmentos.map((seg, segIdx) => {
                const destaque = seg.destaque ?? 'nenhum';

                if (destaque === 'vermelho' || destaque === 'verde') {
                  const ehVermelho = destaque === 'vermelho';
                  const gradienteCaixa = ehVermelho
                    ? 'linear-gradient(180deg, #FF3B3B 0%, #DC2626 54%, #B91C1C 100%)'
                    : 'linear-gradient(180deg, #22C55E 0%, #10B981 54%, #059669 100%)';
                  const tamanhoCaixa = escuro ? Math.round(tamanhoTitulo * 1.18) : tamanhoTitulo;
                  const sombraCaixa = escuro
                    ? ehVermelho
                      ? '0 8px 0 #7F1D1D, 0 20px 38px rgba(0, 0, 0, 0.58), 0 0 32px rgba(239, 68, 68, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.48)'
                      : '0 8px 0 #064E3B, 0 20px 38px rgba(0, 0, 0, 0.58), 0 0 32px rgba(16, 185, 129, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.48)'
                    : ehVermelho
                      ? '0 5px 0 #991B1B, 0 12px 24px rgba(185, 28, 28, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.44)'
                      : '0 5px 0 #065F46, 0 12px 24px rgba(5, 150, 105, 0.26), inset 0 1px 0 rgba(255, 255, 255, 0.44)';

                  return (
                    <span
                      key={`seg-${lineIdx}-${segIdx}`}
                      style={{
                        display: 'inline-block',
                        background: gradienteCaixa,
                        borderTop: '1px solid rgba(255, 255, 255, 0.62)',
                        color: PRESET_COLORS.white,
                        fontSize: tamanhoCaixa,
                        lineHeight: 0.98,
                        letterSpacing: '-0.01em',
                        padding: escuro ? '10px 28px 14px' : '7px 22px 10px',
                        borderRadius: escuro ? 14 : 12,
                        boxShadow: sombraCaixa,
                        textShadow: !escuro ? '0 2px 4px rgba(0, 0, 0, 0.28)' : undefined,
                      }}
                    >
                      {escuro
                        ? renderTextoThumbnailEscuro(
                            seg.texto,
                            tamanhoCaixa,
                            'linear-gradient(180deg, #FFFFFF 0%, #F1F5F9 100%)',
                            ehVermelho ? '#450A0A' : '#022C22',
                            ehVermelho
                              ? '0 5px 0 #450A0A, 0 10px 18px rgba(0, 0, 0, 0.50)'
                              : '0 5px 0 #022C22, 0 10px 18px rgba(0, 0, 0, 0.50)',
                          )
                        : seg.texto}
                    </span>
                  );
                }

                if (destaque === 'verdeTexto') {
                  return (
                    <span
                      key={`seg-${lineIdx}-${segIdx}`}
                      style={{color: PRESET_COLORS.green}}
                    >
                      {seg.texto}
                    </span>
                  );
                }

                if (destaque === 'riscado') {
                  return (
                    <span
                      key={`seg-${lineIdx}-${segIdx}`}
                      style={{position: 'relative', display: 'inline-block'}}
                    >
                      {escuro
                        ? renderTextoThumbnailEscuro(
                            seg.texto,
                            tamanhoTitulo,
                            'linear-gradient(180deg, #FFFFFF 0%, #E2E8F0 100%)',
                            '#050914',
                            '0 6px 0 #03060E, 0 10px 0 #02040A, 0 18px 28px rgba(0, 0, 0, 0.72)',
                          )
                        : seg.texto}
                      {renderRiscoAnimado(6 + lineIdx * 4)}
                    </span>
                  );
                }

                return (
                  <span key={`seg-${lineIdx}-${segIdx}`}>
                    {escuro
                      ? renderTextoThumbnailEscuro(
                          seg.texto,
                          tamanhoTitulo,
                          'linear-gradient(180deg, #FFFFFF 0%, #E2E8F0 100%)',
                          '#050914',
                          '0 6px 0 #03060E, 0 10px 0 #02040A, 0 18px 28px rgba(0, 0, 0, 0.72)',
                        )
                      : seg.texto}
                  </span>
                );
              })}
              {linha.riscado ? renderRiscoAnimado(6 + lineIdx * 4) : null}
            </div>
          ))}
        </div>

        {/* ÁREA CENTRAL TRAVADA: objeto PNG (objectFit: contain), UI animada ou CTA */}
        <div
          style={{
            flex: 1,
            width: '100%',
            minHeight: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            padding: '8px 14px 12px',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 16,
              opacity: objOpacidade,
              transform: `translate3d(${parallaxCentralX}px, ${parallaxCentralY}px, 0) translateY(${objY}px) scale(${objEscala * microZoomPalco})`,
              transformOrigin: '50% 50%',
            }}
          >
            {renderObjetoInterno()}
            {ctaCarrinho ? (
              <BotaoCarrinhoLaranja
                frame={frame}
                inicio={inicio + 4}
                {...(typeof ctaCarrinho === 'object' ? ctaCarrinho : {})}
              />
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );

  const raiz = (conteudo: React.ReactNode): React.ReactNode => (
    <div
      style={{
        position: 'relative',
        width: largura,
        height: altura,
        overflow: 'hidden',
        boxSizing: 'border-box',
        border: `1px solid ${bordaPainel}`,
        ...style,
      }}
    >
      {fontesLocal}
      {conteudo}
    </div>
  );

  const renderEtiquetasTecnicasSafe = (
    etiquetas: PainelEtiquetaTecnica[],
  ): React.ReactNode => {
    const lista = etiquetas.slice(0, 2);
    const coresEtiqueta: Record<NonNullable<PainelEtiquetaTecnica['variante']>, string> = {
      azul: '#38BDF8',
      verde: '#10B981',
      alerta: '#EF4444',
      neutro: '#94A3B8',
    };
    const posicoesY: Record<NonNullable<PainelEtiquetaTecnica['posicao']>, number> = {
      topo: 172,
      centro: 780,
      inferior: 1380,
    };

    return lista.map((etq, idx) => {
      const inicioEtq = etq.inicio ?? (transicao === 'cortina_raio_x' ? Math.max(4, duracaoTransicao - 2) : 2);
      const localEtq = Math.max(0, local - inicioEtq);
      const popEtq = spring({
        frame: localEtq,
        fps,
        config: {damping: 16, stiffness: 320, mass: 0.52},
      });
      const opEtq = interpolate(local, [inicioEtq, inicioEtq + 4], [0, 1], CLAMP);
      const pos = etq.posicao ?? (idx === 0 ? 'topo' : 'inferior');
      const corPonto = coresEtiqueta[etq.variante ?? 'azul'];
      const topPos = posicoesY[pos] + (idx === 1 && pos === (lista[0]?.posicao ?? 'topo') ? 92 : 0);

      return (
        <div
          key={`etq-tec-${idx}-${etq.texto}`}
          style={{
            position: 'absolute',
            left: 44,
            right: Math.round(largura * 0.15) + 16,
            top: topPos,
            zIndex: 5,
            display: 'flex',
            justifyContent: 'flex-start',
            pointerEvents: 'none',
            opacity: opEtq,
            transform: `translateY(${(1 - popEtq) * 12}px)`,
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 20px',
              borderRadius: 14,
              background: 'rgba(7, 13, 31, 0.88)',
              border: `1.5px solid ${hexToRgba(corPonto, 0.55)}`,
              boxShadow: `0 12px 28px rgba(0, 0, 0, 0.44), 0 0 18px ${hexToRgba(corPonto, 0.22)}`,
            }}
          >
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                backgroundColor: corPonto,
                boxShadow: `0 0 10px ${corPonto}`,
                flexShrink: 0,
              }}
            />
            <div style={{display: 'flex', flexDirection: 'column', gap: 2}}>
              <span
                style={{
                  fontFamily: FONT_BODY,
                  fontSize: 22,
                  fontWeight: 800,
                  letterSpacing: 1.2,
                  textTransform: 'uppercase',
                  color: '#F8FAFC',
                  lineHeight: 1.1,
                }}
              >
                {etq.texto}
              </span>
              {etq.subtexto ? (
                <span
                  style={{
                    fontFamily: FONT_BODY,
                    fontSize: 16,
                    fontWeight: 600,
                    letterSpacing: 0.4,
                    color: '#CBD5E1',
                    lineHeight: 1.15,
                  }}
                >
                  {etq.subtexto}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      );
    });
  };

  if (modo === 'tela_cheia_real') {
    const durT = Math.max(1, duracaoTransicao);
    const alturaSplitBase = Math.max(1, Math.min(altura - 1, alturaSuperiorSplit));
    const temCortinaEntrada = transicao === 'cortina_raio_x';
    const temCortinaSaida = transicaoSaida === 'cortina_raio_x';

    let barraTopPx = -alturaBarra / 2;
    let opacidadeBarra = 0;

    if (temCortinaEntrada && local < durT) {
      const tEnt = interpolate(local, [0, durT], [0, 1], {
        ...CLAMP,
        easing: EASE_OUT_CUBIC,
      });
      barraTopPx = interpolate(tEnt, [0, 1], [alturaSplitBase, -alturaBarra / 2], CLAMP);
      opacidadeBarra = interpolate(local, [Math.max(0, durT - 3), durT], [1, 0], CLAMP);
    } else if (temCortinaSaida && local >= Math.max(durT, totalJanela - durT)) {
      const inicioSaida = Math.max(durT, totalJanela - durT);
      const tSai = interpolate(local, [inicioSaida, totalJanela], [0, 1], {
        ...CLAMP,
        easing: EASE_OUT_CUBIC,
      });
      barraTopPx = interpolate(tSai, [0, 1], [-alturaBarra / 2, alturaSplitBase], CLAMP);
      opacidadeBarra = interpolate(local, [inicioSaida, inicioSaida + 3], [0, 1], CLAMP);
    }

    const topoVideoCortina = Math.max(0, Math.round(barraTopPx));
    const alturaVideoCortina = altura - topoVideoCortina;
    const etiquetasFinais: PainelEtiquetaTecnica[] =
      etiquetasTecnicas && etiquetasTecnicas.length > 0
        ? etiquetasTecnicas
        : etiquetaReal
          ? [{texto: etiquetaReal, posicao: 'topo', variante: 'azul'}]
          : [];

    return raiz(
      <>
        {topoVideoCortina > 0 ? (
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: largura,
              height: topoVideoCortina,
              overflow: 'hidden',
              zIndex: 0,
            }}
          >
            <FundoVivo
              tema={tema}
              frame={frame}
              inicio={inicio}
              duracaoCena={totalJanela}
              largura={largura}
              altura={alturaSplitBase}
              intensidadeCamera={intensidadeCamera}
            />
          </div>
        ) : null}

        <div
          style={{
            position: 'absolute',
            left: 0,
            top: topoVideoCortina,
            width: largura,
            height: alturaVideoCortina,
            overflow: 'hidden',
            zIndex: 1,
          }}
        >
          {renderVideoReal(escalaRealCheia)}
          {/* Vinheta sutil de contraste */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage:
                'radial-gradient(ellipse 82% 74% at 50% 48%, transparent 46%, rgba(3, 8, 16, 0.55) 100%)',
              pointerEvents: 'none',
              zIndex: 1,
            }}
          />
        </div>

        {etiquetasFinais.length > 0 ? renderEtiquetasTecnicasSafe(etiquetasFinais) : null}
        {pilulaImpacto ? <PilulaImpacto {...pilulaImpacto} frame={frame} /> : null}
        {opacidadeBarra > 0.01 ? renderBarraRaioXInterseccao(barraTopPx, opacidadeBarra) : null}
      </>,
    );
  }

  if (modo === 'split_padrao' || modo === 'split_invertido') {
    const alturaSuperiorFinal = Math.max(1, Math.min(altura - 1, alturaSuperiorSplit));
    const durT = Math.max(1, duracaoTransicao);
    const usaCortinaRetorno = modo === 'split_padrao' && transicao === 'cortina_raio_x';
    const tSplit = usaCortinaRetorno
      ? interpolate(local, [0, durT], [0, 1], {...CLAMP, easing: EASE_OUT_CUBIC})
      : 1;
    const barraTopSplitPx = usaCortinaRetorno
      ? interpolate(tSplit, [0, 1], [-alturaBarra / 2, alturaSuperiorFinal], CLAMP)
      : alturaSuperiorFinal;
    const alturaSuperior = usaCortinaRetorno
      ? Math.max(0, Math.round(barraTopSplitPx))
      : alturaSuperiorFinal;
    const alturaInferior = altura - alturaSuperior;
    const vinhetaVideo = (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(180deg, rgba(7, 13, 31, 0.24) 0%, transparent 18%, transparent 100%)',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />
    );

    return raiz(
      <>
        {modo === 'split_padrao' ? (
          <>
            {alturaSuperior > 0 ? (
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  width: largura,
                  height: alturaSuperior,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    width: largura,
                    height: alturaSuperiorFinal,
                  }}
                >
                  {renderPainelCodigo(alturaSuperiorFinal)}
                </div>
              </div>
            ) : null}
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: alturaSuperior,
                width: largura,
                height: alturaInferior,
                overflow: 'hidden',
              }}
            >
              {renderVideoReal(escalaRealSplit)}
              {vinhetaVideo}
            </div>
          </>
        ) : (
          <>
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: largura,
                height: alturaSuperior,
                overflow: 'hidden',
              }}
            >
              {renderVideoReal(escalaRealSplit)}
              {vinhetaVideo}
              {renderEtiquetaReal(Math.max(8, alturaSuperior - 92))}
            </div>
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: alturaSuperior,
                width: largura,
                height: alturaInferior,
                overflow: 'hidden',
              }}
            >
              {renderPainelCodigo(alturaInferior)}
            </div>
          </>
        )}
        {renderBarraRaioXInterseccao(barraTopSplitPx)}
      </>,
    );
  }

  return raiz(renderPainelCodigo(altura));
};

export {EASE_OUT_CUBIC};
