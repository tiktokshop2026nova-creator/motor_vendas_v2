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
  interpolateColors,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {PALCO_TEMAS, type PalcoTema, type PalcoTemaTokens} from '../tokens/palcoTema';

const {fontFamily: FONT_ANTON} = loadAnton('normal', {
  weights: ['400'],
  subsets: ['latin'],
});

const FONT_INTER = "'Inter', 'Segoe UI', Arial, sans-serif";
const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const EASE_OUT = Easing.out(Easing.cubic);

const TOTAL_FRAMES = 345;
const LARGURA = 1080;
const SPLIT_Y = 960;

// ============================================================================
// UTILITÁRIOS DETERMINÍSTICOS (ZERO Math.random, ZERO Date.now)
// ============================================================================

const seededUnit = (step: number, seed: number): number => {
  const x = Math.sin((step + 1) * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * Curva de entrada física com overshoot curto (6% a 8%) e assentamento limpo.
 */
const progressoComOvershoot = (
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
      easing: EASE_OUT,
    });
    return p * (1 + overshoot);
  }
  return interpolate(local, [tPico, duracao], [1 + overshoot, 1], {
    ...CLAMP,
    easing: Easing.inOut(Easing.quad),
  });
};

/**
 * Tremor de câmera de 6 frames SOMENTE nos 3 picos: frames 52, 226 e 322.
 */
const calcularShakePicos = (
  frame: number,
): {x: number; y: number; rot: number; scale: number} => {
  const picos = [52, 226, 322];
  for (const pico of picos) {
    if (frame >= pico && frame < pico + 6) {
      const local = frame - pico;
      const env = interpolate(local, [0, 1, 5], [1, 0.88, 0], CLAMP);
      return {
        x: Math.round(Math.sin((local + 1) * 2.8 + pico) * 14 * env),
        y: Math.round(Math.cos((local + 1) * 3.5 + pico) * 16 * env),
        rot: Math.sin((local + 1) * 2.1 + pico) * 0.65 * env,
        scale: 1 + 0.025 * env,
      };
    }
  }
  return {x: 0, y: 0, rot: 0, scale: 1};
};

// ============================================================================
// TIPOGRAFIA (DARK HOOK + PALCO CLARO VIVO / ESCURO POR TOKEN)
// ============================================================================

const TextoThumbnail: React.FC<{
  texto: string;
  fontSize: number;
  corContorno?: string;
  gradiente?: string;
  sombra3D?: string;
  strokePxOverride?: number;
}> = ({
  texto,
  fontSize,
  corContorno = '#050811',
  gradiente = 'linear-gradient(180deg, #FFFFFF 0%, #E2E8F0 100%)',
  sombra3D = '0 6px 0 #03060E, 0 11px 0 #02040A, 0 20px 30px rgba(0, 0, 0, 0.78)',
  strokePxOverride,
}) => {
  const strokePx =
    strokePxOverride !== undefined
      ? strokePxOverride
      : Math.max(7, Math.round(fontSize * 0.095));

  if (strokePx <= 0 || corContorno === 'transparent') {
    return (
      <span
        style={{
          position: 'relative',
          display: 'inline-block',
          whiteSpace: 'nowrap',
          lineHeight: 1.14,
          paddingTop: 4,
          color: '#0F172A',
          textShadow: sombra3D,
        }}
      >
        {texto}
      </span>
    );
  }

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
  tema: PalcoTemaTokens;
  subtitulo?: boolean;
}> = ({texto, fontSize, tema, subtitulo = false}) => {
  if (tema.tema === 'claro') {
    return (
      <span
        style={{
          position: 'relative',
          display: 'inline-block',
          whiteSpace: 'nowrap',
          lineHeight: 1.14,
          paddingTop: 4,
          color: subtitulo ? '#1E293B' : tema.tipografia.textoPrincipalCor,
          textShadow: tema.tipografia.textoSombra3D,
        }}
      >
        {texto}
      </span>
    );
  }
  return (
    <TextoThumbnail
      texto={texto}
      fontSize={fontSize}
      corContorno={tema.tipografia.textoContornoCor}
      strokePxOverride={tema.tipografia.textoStrokePx}
      gradiente={
        subtitulo ? tema.tipografia.subtituloGradiente : tema.tipografia.textoPrincipalGradiente
      }
      sombra3D={tema.tipografia.textoSombra3D}
    />
  );
};

const CaixaVermelha: React.FC<{
  texto: string;
  fontSize: number;
  padding?: string;
  borderRadius?: number;
}> = ({texto, fontSize, padding, borderRadius = 14}) => (
  <span
    style={{
      display: 'inline-block',
      background: 'linear-gradient(180deg, #FF3B3B 0%, #DC2626 54%, #B91C1C 100%)',
      borderTop: '1.5px solid rgba(255, 255, 255, 0.58)',
      borderRadius,
      padding: padding ?? '8px 26px 12px',
      boxShadow:
        '0 8px 0 #7F1D1D, 0 20px 38px rgba(0, 0, 0, 0.42), 0 0 34px rgba(239, 68, 68, 0.44), inset 0 1px 0 rgba(255, 255, 255, 0.42)',
      lineHeight: 0.96,
      verticalAlign: 'baseline',
    }}
  >
    <TextoThumbnail
      texto={texto}
      fontSize={fontSize}
      corContorno="#450A0A"
      gradiente="linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%)"
      sombra3D="0 5px 0 #450A0A, 0 10px 18px rgba(0, 0, 0, 0.50)"
    />
  </span>
);

// ============================================================================
// PALCO GANCHO ESCURO QUENTE + FAÍSCAS DETERMINÍSTICAS (frames 0..72)
// ============================================================================

const EMBER_COLORS = ['#FDE68A', '#FDBA74', '#FB923C', '#EF4444'] as const;

const FaiscasGancho: React.FC<{frame: number}> = ({frame}) => {
  const total = 26;
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden'}}>
      {Array.from({length: total}, (_, i) => {
        const xBase = 55 + seededUnit(i, 101) * (LARGURA - 110);
        const speed = 2.2 + seededUnit(i, 202) * 2.6;
        const phase = seededUnit(i, 303) * 960;
        const rawY = 955 - ((frame * speed + phase) % 980);
        const swayAmp = 10 + seededUnit(i, 404) * 16;
        const swayFreq = 0.055 + seededUnit(i, 505) * 0.045;
        const x = xBase + Math.sin(frame * swayFreq + i * 1.9) * swayAmp;
        const size = 3.2 + seededUnit(i, 606) * 4.4;
        const op = interpolate(rawY, [40, 210, 770, 945], [0, 0.72, 0.62, 0], CLAMP);
        const color = EMBER_COLORS[i % EMBER_COLORS.length];

        return (
          <div
            key={`faisca-${i}`}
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

const PalcoGanchoQuente: React.FC<{frame: number}> = ({frame}) => {
  const respira = Math.sin(frame * 0.06) * 0.04;
  const luzShiftX = 50 + Math.sin(frame * 0.03) * 2.5;
  const pulsoVignette = 0.58 + Math.sin(frame * 0.18) * 0.14;
  const pulsoVermelho = 0.24 + Math.sin(frame * 0.16) * 0.05;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#05070C',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `radial-gradient(ellipse 76% 62% at ${luzShiftX}% 56%, rgba(220, 38, 38, ${pulsoVermelho}) 0%, rgba(127, 29, 29, 0.12) 46%, rgba(5, 7, 12, 0) 76%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `radial-gradient(circle at 50% 62%, rgba(255, 160, 120, ${0.06 + respira * 0.2}) 0%, transparent 52%)`,
        }}
      />
      <FaiscasGancho frame={frame} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `radial-gradient(ellipse 78% 72% at 50% 52%, transparent 40%, rgba(2, 3, 6, ${pulsoVignette}) 100%)`,
        }}
      />
    </div>
  );
};

// ============================================================================
// PALCO POR TOKEN (CLARO VIVO PARA V6 / ESCURO PARA V5)
// ============================================================================

const hexToRgbTuple = (hex: string): string => {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '239, 68, 68';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
};

const calcularCorSemanticaFrame = (frame: number, tema: PalcoTemaTokens): string => {
  const {erro, controle, atencao} = tema.brilhoSemantico.cores;
  const rgba = (hex: string) => `rgb(${hexToRgbTuple(hex)})`;
  return interpolateColors(
    frame,
    [66, 150, 162, 202, 214, 220, 232, 252, 264, 290, 302, 316, 328, 345],
    [
      rgba(erro),
      rgba(erro),
      rgba(controle),
      rgba(controle),
      rgba(atencao),
      rgba(atencao),
      rgba(erro),
      rgba(erro),
      rgba(controle),
      rgba(controle),
      rgba(atencao),
      rgba(atencao),
      rgba(erro),
      rgba(erro),
    ],
  );
};

const PalcoTematico: React.FC<{
  frame: number;
  tema: PalcoTemaTokens;
}> = ({frame, tema}) => {
  const glowColor = calcularCorSemanticaFrame(frame, tema);
  const glowY = interpolate(
    frame,
    [72, 150, 162, 252, 264, 345],
    [690, 690, 680, 680, 650, 650],
    CLAMP,
  );
  const glowYPct = (glowY / SPLIT_Y) * 100;

  if (tema.tema === 'escuro') {
    const respira = Math.sin(frame * 0.06) * 0.04;
    const luzShiftX = 50 + Math.sin(frame * 0.03) * 2.5;
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: tema.fundoBase,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `radial-gradient(ellipse 74% 62% at ${luzShiftX}% ${glowYPct}%, rgba(37, 99, 235, ${0.24 + respira}) 0%, rgba(56, 189, 248, 0.10) 38%, rgba(10, 15, 26, 0) 74%)`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `radial-gradient(ellipse 56% 46% at 50% ${glowYPct}%, rgba(226, 232, 240, ${0.075 + respira * 0.25}) 0%, transparent 68%)`,
          }}
        />
        {tema.usarVinhetaEscura && tema.vinhetaEscura ? (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: tema.vinhetaEscura,
            }}
          />
        ) : null}
      </div>
    );
  }

  // Palco Claro Vivo (sem vinheta escura)
  const amb = tema.luzAmbiente!;
  const grid = tema.gridPerspectiva!;
  const horizonteY = Math.round((SPLIT_Y * grid.horizontePct) / 100); // ~528 px (55%)

  // Deriva lenta determinística (~1,5 px/s visual => ~0.05 px/frame em tela => ~0.11 px/frame no plano inclinado)
  const celula4 = grid.celulaPx * 4;
  const derivaPlano = ((frame * (grid.derivaPxPorSegundo / 30)) / 0.46) % celula4;

  // Variação suave das luzes ambiente nos cantos
  const opDir = amb.direitaOpacidadeBase + Math.sin(frame * 0.024) * 0.055;
  const opEsq = amb.esquerdaOpacidadeBase + Math.cos(frame * 0.021) * 0.055;
  const shiftDirX = Math.cos(frame * 0.017) * 28;
  const shiftDirY = Math.sin(frame * 0.015) * 18;
  const shiftEsqX = Math.sin(frame * 0.019) * 26;
  const shiftEsqY = Math.cos(frame * 0.014) * 18;

  // Converte rgb(...) para rgba(..., 0.16)
  const semanticaRgb = glowColor.replace('rgb(', '').replace(')', '');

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
      {/* Luz ambiente azul-claro (#C9D8FF) no canto esquerdo */}
      <div
        style={{
          position: 'absolute',
          left: -140 + shiftEsqX,
          top: -70 + shiftEsqY,
          width: 760,
          height: 760,
          borderRadius: '50%',
          background: `radial-gradient(circle, rgba(${amb.esquerdaCor}, ${Math.min(0.62, opEsq + 0.1)}) 0%, rgba(${amb.esquerdaCor}, 0.14) 44%, rgba(${amb.esquerdaCor}, 0) 72%)`,
          pointerEvents: 'none',
        }}
      />

      {/* Luz ambiente ciano (#BFE9FF, ~40% opacidade) no canto direito */}
      <div
        style={{
          position: 'absolute',
          left: 480 + shiftDirX,
          top: -60 + shiftDirY,
          width: 780,
          height: 780,
          borderRadius: '50%',
          background: `radial-gradient(circle, rgba(${amb.direitaCor}, ${Math.min(0.58, opDir + 0.08)}) 0%, rgba(${amb.direitaCor}, 0.14) 44%, rgba(${amb.direitaCor}, 0) 72%)`,
          pointerEvents: 'none',
        }}
      />

      {/* Arcos concêntricos sutis para profundidade imediata já na cortina (y=0..528) */}
      <svg
        width={LARGURA}
        height={SPLIT_Y}
        viewBox={`0 0 ${LARGURA} ${SPLIT_Y}`}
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

      {/* Grid em perspectiva bem discreto: linhas #2563EB 7% e a cada 4 em 12%, horizonte ~55% */}
      {grid.ativo ? (
        <div
          style={{
            position: 'absolute',
            left: '-25%',
            top: horizonteY,
            width: '150%',
            height: SPLIT_Y - horizonteY + 80,
            perspective: 920,
            perspectiveOrigin: '50% 0%',
            WebkitMaskImage:
              'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.62) 24%, #000000 58%)',
            maskImage:
              'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.62) 24%, #000000 58%)',
            pointerEvents: 'none',
          }}
        >
          {/* Horizonte suave em ~55% */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: '100%',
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

      {/* Brilho semântico radial a 16% atrás do elemento principal com transição suave ~12f */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: `${glowYPct}%`,
          width: 820,
          height: 540,
          transform: 'translate(-50%, -50%)',
          borderRadius: '50%',
          background: `radial-gradient(ellipse at center, rgba(${semanticaRgb}, ${tema.brilhoSemantico.opacidade}) 0%, rgba(${semanticaRgb}, 0.06) 46%, rgba(${semanticaRgb}, 0) 74%)`,
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};

// ============================================================================
// CENA 1 — GANCHO ESCURO QUENTE (frames 0 a 72)
// ============================================================================

const calcularValorDisplay = (frame: number): string => {
  const marcos = [
    0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 39,
    43, 48,
  ];
  let step = 0;
  for (let i = 0; i < marcos.length; i++) {
    if (frame >= marcos[i]) step = i;
  }
  const val = 18 + Math.floor(seededUnit(step, 917) * 165);
  return `${String(val).padStart(3, '0')}g`;
};

const Cena1Gancho: React.FC<{frame: number}> = ({frame}) => {
  // Frame 0: "QUANTOS" voa da esquerda (6 frames, overshoot 8%)
  const pQuantos = progressoComOvershoot(frame, 0, 6, 0.08);
  const quantosX = interpolate(pQuantos, [0, 1, 1.08], [-540, 0, 36], CLAMP);
  const quantosScale = interpolate(pQuantos, [0, 1, 1.08], [0.92, 1, 1.06], CLAMP);
  const quantosOp = interpolate(frame, [0, 2], [0, 1], CLAMP);

  // Frame 6: "GRAMAS?" voa da direita para dentro da caixa vermelha (6 frames, overshoot 8%)
  const pGramas = progressoComOvershoot(frame, 6, 6, 0.08);
  const gramasX = interpolate(pGramas, [0, 1, 1.08], [540, 0, -36], CLAMP);
  const gramasScale = interpolate(pGramas, [0, 1, 1.08], [0.92, 1, 1.08], CLAMP);
  const gramasOp = interpolate(frame, [6, 8], [0, 1], CLAMP);

  // Display gigante 820x195 px entra no frame 0 com overshoot curto
  const pDisplay = progressoComOvershoot(frame, 0, 7, 0.07);
  const displayY = interpolate(pDisplay, [0, 1, 1.07], [70, 0, -6], CLAMP);
  const displayScaleBase = interpolate(pDisplay, [0, 1, 1.07], [0.88, 1, 1.05], CLAMP);

  const travado = frame >= 52;
  const pTrava = travado ? progressoComOvershoot(frame, 52, 6, 0.08) : 0;
  const travaScale = travado
    ? interpolate(pTrava, [0, 1, 1.08], [1.14, 1, 1.08], CLAMP)
    : 1;
  const textoDisplay = travado ? '???' : calcularValorDisplay(frame);
  const pulsoDisplay = travado
    ? 1 + Math.sin((frame - 52) * 0.25) * 0.015
    : 1 + Math.sin(frame * 0.22) * 0.008;

  // Frame 60: Pílula "GUARDA O PALPITE" (440x90 px, texto 40 px) sobe de baixo
  const pPilula = progressoComOvershoot(frame, 60, 6, 0.07);
  const pilulaY = interpolate(pPilula, [0, 1, 1.07], [96, 0, -8], CLAMP);
  const pilulaOp = interpolate(frame, [60, 62], [0, 1], CLAMP);
  const pilulaPulso =
    frame >= 66 ? 1 + Math.sin((frame - 66) * 0.32) * 0.028 : 1;
  const pilulaScale =
    interpolate(pPilula, [0, 1, 1.07], [0.9, 1, 1.06], CLAMP) * pilulaPulso;

  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: LARGURA, height: SPLIT_Y}}>
      {/* Título do gancho em 118 px (115–120 px), 2 linhas, Anton + caixa vermelha em GRAMAS? */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 250,
          width: LARGURA,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
          fontFamily: FONT_ANTON,
          lineHeight: 0.96,
        }}
      >
        <div
          style={{
            fontSize: 118,
            opacity: quantosOp,
            transform: `translateX(${quantosX}px) scale(${quantosScale})`,
            transformOrigin: '50% 50%',
          }}
        >
          <TextoThumbnail texto="QUANTOS" fontSize={118} />
        </div>
        <div
          style={{
            fontSize: 118,
            opacity: gramasOp,
            transform: `translateX(${gramasX}px) scale(${gramasScale})`,
            transformOrigin: '50% 50%',
          }}
        >
          <CaixaVermelha texto="GRAMAS?" fontSize={118} padding="8px 34px 14px" />
        </div>
      </div>

      {/* Display gigante da balança: 820x195 px */}
      <div
        style={{
          position: 'absolute',
          left: (LARGURA - 820) / 2,
          top: 538,
          width: 820,
          height: 195,
          borderRadius: 24,
          padding: 12,
          boxSizing: 'border-box',
          background:
            'linear-gradient(180deg, #1E293B 0%, #0F172A 52%, #070B14 100%)',
          border: travado
            ? '2.5px solid rgba(239, 68, 68, 0.92)'
            : '2.5px solid rgba(125, 211, 252, 0.72)',
          boxShadow: travado
            ? '0 22px 46px rgba(0, 0, 0, 0.76), 0 0 48px rgba(239, 68, 68, 0.62), inset 0 0 18px rgba(239, 68, 68, 0.22)'
            : '0 22px 46px rgba(0, 0, 0, 0.72), 0 0 38px rgba(56, 189, 248, 0.36), inset 0 0 18px rgba(147, 197, 253, 0.16)',
          transform: `translateY(${displayY}px) scale(${displayScaleBase * travaScale * pulsoDisplay})`,
          transformOrigin: '50% 50%',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: 15,
            background: travado
              ? 'radial-gradient(ellipse 78% 72% at 50% 50%, #240A0E 0%, #100507 100%)'
              : 'radial-gradient(ellipse 78% 72% at 50% 50%, #0E1F38 0%, #050A12 100%)',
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
              fontFamily: FONT_INTER,
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: 2.2,
              color: travado ? '#FCA5A5' : '#7DD3FC',
              opacity: 0.85,
            }}
          >
            {travado ? 'ERRO DE ESTIMATIVA' : 'PESO ESTIMADO'}
          </span>
          <span
            style={{
              fontFamily: FONT_INTER,
              fontSize: 112,
              fontWeight: 800,
              fontVariantNumeric: 'tabular-nums',
              letterSpacing: travado ? 14 : 4,
              lineHeight: 1,
              color: travado ? '#EF4444' : '#E6F0FF',
              textShadow: travado
                ? '0 0 34px rgba(239, 68, 68, 0.95), 0 0 64px rgba(220, 38, 38, 0.65), 0 4px 12px rgba(0, 0, 0, 0.8)'
                : '0 0 28px rgba(147, 197, 253, 0.78), 0 0 54px rgba(56, 189, 248, 0.45), 0 4px 12px rgba(0, 0, 0, 0.78)',
            }}
          >
            {textoDisplay}
          </span>
        </div>
      </div>

      {/* Pílula do gancho: 440x90 px (texto 40 px) */}
      <div
        style={{
          position: 'absolute',
          left: (LARGURA - 440) / 2,
          top: 762,
          width: 440,
          height: 90,
          borderRadius: 999,
          background: 'linear-gradient(180deg, #FBBF24 0%, #F59E0B 56%, #D97706 100%)',
          border: '2.5px solid #FDE68A',
          boxShadow:
            '0 0 34px rgba(245, 158, 11, 0.55), 0 14px 28px rgba(0, 0, 0, 0.55)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: pilulaOp,
          transform: `translateY(${pilulaY}px) scale(${pilulaScale})`,
          transformOrigin: '50% 50%',
        }}
      >
        <span
          style={{
            fontFamily: FONT_ANTON,
            fontSize: 40,
            letterSpacing: 1.5,
            lineHeight: 1,
            color: '#0F172A',
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
          }}
        >
          GUARDA O PALPITE
        </span>
      </div>
    </div>
  );
};

// ============================================================================
// CENA 2 — OLHO (frames 72 a 156)
// ============================================================================

const Cena2Olho: React.FC<{frame: number; tema: PalcoTemaTokens}> = ({frame, tema}) => {
  // Frame 72: "SEU OLHO NÃO MEDE" cai do alto (8 frames, overshoot 6%)
  const pTitulo1 = progressoComOvershoot(frame, 72, 8, 0.06);
  const t1Y = interpolate(pTitulo1, [0, 1, 1.06], [-120, 0, 10], CLAMP);
  const t1Scale = interpolate(pTitulo1, [0, 1, 1.06], [0.94, 1, 1.06], CLAMP);
  const t1Op = interpolate(frame, [72, 73], [0.25, 1], CLAMP);

  // "ELE" entra antes de "ESTIMA" (frames 100..107)
  const pEle = progressoComOvershoot(frame, 100, 7, 0.06);
  const eleX = interpolate(pEle, [0, 1, 1.06], [-180, 0, 10], CLAMP);
  const eleOp = interpolate(frame, [100, 102], [0, 1], CLAMP);

  // Frame 108: "ESTIMA" desliza da direita com overshoot limitado (-6px) + gap 32px
  // garantindo folga clara para a caixa vermelha nunca encostar no "E" de "ELE".
  const pEstima = progressoComOvershoot(frame, 108, 7, 0.05);
  const estimaX = interpolate(pEstima, [0, 1, 1.05], [380, 0, -6], CLAMP);
  const estimaScale = interpolate(pEstima, [0, 1, 1.05], [0.92, 1, 1.05], CLAMP);
  const estimaOp = interpolate(frame, [108, 110], [0, 1], CLAMP);

  // Frame 80: olho abre de linha fina horizontal até 100% (400 px)
  const pOlhoAbre = progressoComOvershoot(frame, 80, 8, 0.07);
  const olhoVisivel = frame >= 80;
  const olhoAbreY = olhoVisivel
    ? interpolate(pOlhoAbre, [0, 1, 1.07], [0.03, 1, 1.07], CLAMP)
    : 0;
  const olhoAbreX = olhoVisivel
    ? interpolate(pOlhoAbre, [0, 1, 1.07], [0.88, 1, 1.05], CLAMP)
    : 0;

  // Frame 132: pisca uma vez (132..139)
  const piscadaY = interpolate(frame, [132, 135, 139], [1, 0.04, 1], CLAMP);

  // Frames 80..156: respiração + rotação dos anéis
  const respiraOlho =
    frame >= 80 ? 1.015 + Math.sin((frame - 80) * 0.14) * 0.015 : 1;
  const rotAnelExterno = (frame - 80) * 0.42;
  const rotAnelInterno = -(frame - 80) * 0.28;

  // Frame 96: fios de mira entram pelas laterais e hesitam
  const pMira = progressoComOvershoot(frame, 96, 8, 0.06);
  const miraEntra = interpolate(pMira, [0, 1, 1.06], [240, 0, -14], CLAMP);
  const miraOp = interpolate(frame, [96, 99], [0, 1], CLAMP);
  const hesitacaoAtiva = frame >= 104;
  const hesitaX = hesitacaoAtiva
    ? Math.sin((frame - 104) * 0.52) * 18 + Math.sin((frame - 104) * 1.15) * 7
    : 0;
  const hesitaY = hesitacaoAtiva ? Math.cos((frame - 104) * 0.44) * 12 : 0;
  const corMira =
    frame >= 112 && Math.sin((frame - 112) * 0.6) > 0
      ? tema.miraOlho.miraAlerta
      : tema.miraOlho.miraNormal;

  const anelScale = olhoVisivel
    ? interpolate(pOlhoAbre, [0, 1, 1.07], [0.82, 1, 1.04], CLAMP)
    : 0;

  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: LARGURA, height: SPLIT_Y}}>
      {/* Título Cena 2: 100 px dentro de y=270..476 */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 262,
          width: LARGURA,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 6,
          fontFamily: FONT_ANTON,
          lineHeight: 1.05,
        }}
      >
        <div
          style={{
            fontSize: 100,
            opacity: t1Op,
            transform: `translateY(${t1Y}px) scale(${t1Scale})`,
            transformOrigin: '50% 50%',
          }}
        >
          <TextoPalco texto="SEU OLHO NÃO MEDE" fontSize={100} tema={tema} />
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 32,
            fontSize: 100,
          }}
        >
          <div
            style={{
              opacity: eleOp,
              transform: `translateX(${eleX}px)`,
            }}
          >
            <TextoPalco texto="ELE" fontSize={100} tema={tema} />
          </div>
          <div
            style={{
              opacity: estimaOp,
              transform: `translateX(${estimaX}px) scale(${estimaScale})`,
              transformOrigin: '50% 50%',
            }}
          >
            <CaixaVermelha texto="ESTIMA" fontSize={100} padding="6px 26px 10px" />
          </div>
        </div>
      </div>

      {/* Palco do Olho: centro (540, 690), olho 400 px, anéis 520 px */}
      <div
        style={{
          position: 'absolute',
          left: 540,
          top: 690,
          width: 520,
          height: 520,
          transform: 'translate(-50%, -50%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Sombra de contato ancorando o olho no piso */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 446,
            width: 340,
            height: 44,
            borderRadius: '50%',
            transform: `translateX(-50%) scaleX(${olhoAbreX})`,
            opacity: olhoVisivel ? 1 : 0,
            backgroundColor: tema.sombraContato.cor,
            filter: `blur(${tema.sombraContato.blurPx}px)`,
            pointerEvents: 'none',
          }}
        />

        {/* Halo radial até 520 px */}
        <div
          style={{
            position: 'absolute',
            width: 520,
            height: 520,
            borderRadius: '50%',
            opacity: olhoVisivel ? 1 : 0,
            transform: `scale(${anelScale * respiraOlho})`,
            background:
              tema.tema === 'claro'
                ? 'radial-gradient(circle, rgba(239, 68, 68, 0.14) 0%, rgba(37, 99, 235, 0.08) 48%, transparent 74%)'
                : 'radial-gradient(circle, rgba(239, 68, 68, 0.22) 0%, rgba(56, 189, 248, 0.14) 48%, transparent 74%)',
            pointerEvents: 'none',
          }}
        />

        {/* Anéis técnicos girando devagar */}
        <svg
          width={520}
          height={520}
          viewBox="0 0 520 520"
          style={{
            position: 'absolute',
            inset: 0,
            opacity: olhoVisivel ? 1 : 0,
            transform: `scale(${anelScale})`,
            pointerEvents: 'none',
          }}
        >
          <g transform={`rotate(${rotAnelExterno} 260 260)`}>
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
                key={`olho-tick-${ang}`}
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
          <g transform={`rotate(${rotAnelInterno} 260 260)`}>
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

        {/* Olho PNG real (400 px) */}
        <div
          style={{
            position: 'relative',
            width: 400,
            height: 400,
            opacity: olhoVisivel ? 1 : 0,
            transform: `scaleX(${olhoAbreX * respiraOlho}) scaleY(${olhoAbreY * piscadaY * respiraOlho})`,
            transformOrigin: '50% 50%',
          }}
        >
          <Img
            src={staticFile('assets/balanca/olho.png')}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              filter: tema.sombraContato.dropShadowPng,
            }}
          />
        </div>

        {/* Fios de mira laterais */}
        <svg
          width={560}
          height={420}
          viewBox="0 0 560 420"
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            opacity: miraOp,
            overflow: 'visible',
            pointerEvents: 'none',
          }}
        >
          <g transform={`translate(${-miraEntra + hesitaX}, ${hesitaY})`}>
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
          <g transform={`translate(${miraEntra + hesitaX}, ${-hesitaY})`}>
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

// ============================================================================
// CENA 3 — MEDIDOR (frames 156 a 258)
// ============================================================================

const MED_W = 920;
const MED_H = Math.round((920 * 257) / 773); // 306 px
const MED_LEFT = (LARGURA - MED_W) / 2; // 80 px
const MED_TOP = 584;

// Geometria exata do arco em assets/balanca/medidor.png (773x257)
const MED_SCALE = MED_W / 773;
const MED_CX = 540;
const MED_CY = MED_TOP + 581.5 * MED_SCALE; // ~1276.1
const MED_R_INNER = 415 * MED_SCALE; // ~493.9 (pivô interno)
const MED_R_MID = 504.7 * MED_SCALE; // ~600.7 (centro da faixa colorida)
const MED_R_OUTER = 586 * MED_SCALE; // ~697.4 (ponta externa do ponteiro)

const pontoArcoMedidor = (deg: number, r: number): {x: number; y: number} => {
  const rad = (deg * Math.PI) / 180;
  return {
    x: MED_CX + r * Math.sin(rad),
    y: MED_CY - r * Math.cos(rad),
  };
};

const PonteiroGrosso: React.FC<{
  deg: number;
  cor: string;
  opacidade: number;
  offsetY: number;
  scale: number;
  ativo: boolean;
}> = ({deg, cor, opacidade, offsetY, scale, ativo}) => {
  if (opacidade <= 0.01) return null;
  const rad = (deg * Math.PI) / 180;
  const nx = Math.sin(rad);
  const ny = -Math.cos(rad);
  const tx = Math.cos(rad);
  const ty = Math.sin(rad);

  const pBase = {
    x: MED_CX + nx * MED_R_INNER,
    y: MED_CY + ny * MED_R_INNER + offsetY,
  };
  const pPonta = {
    x: MED_CX + nx * MED_R_OUTER,
    y: MED_CY + ny * MED_R_OUTER + offsetY,
  };
  const pOmbroL = {
    x: pBase.x - tx * 13,
    y: pBase.y - ty * 13,
  };
  const pOmbroR = {
    x: pBase.x + tx * 13,
    y: pBase.y + ty * 13,
  };
  const pMidL = {
    x: MED_CX + nx * (MED_R_MID + 26) - tx * 6.5,
    y: MED_CY + ny * (MED_R_MID + 26) - ty * 6.5 + offsetY,
  };
  const pMidR = {
    x: MED_CX + nx * (MED_R_MID + 26) + tx * 6.5,
    y: MED_CY + ny * (MED_R_MID + 26) + ty * 6.5 + offsetY,
  };

  return (
    <g
      opacity={opacidade}
      transform={`translate(${pBase.x}, ${pBase.y}) scale(${scale}) translate(${-pBase.x}, ${-pBase.y})`}
    >
      {/* Sombra projetada do ponteiro */}
      <polygon
        points={`${pPonta.x},${pPonta.y + 4} ${pMidR.x},${pMidR.y + 4} ${pOmbroR.x},${pOmbroR.y + 4} ${pOmbroL.x},${pOmbroL.y + 4} ${pMidL.x},${pMidL.y + 4}`}
        fill="rgba(15, 23, 42, 0.28)"
      />
      {/* Corpo grosso do ponteiro */}
      <polygon
        points={`${pPonta.x},${pPonta.y} ${pMidR.x},${pMidR.y} ${pOmbroR.x},${pOmbroR.y} ${pOmbroL.x},${pOmbroL.y} ${pMidL.x},${pMidL.y}`}
        fill="#0F172A"
        stroke="#FFFFFF"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      {/* Faixa central na cor semântica */}
      <line
        x1={MED_CX + nx * (MED_R_INNER + 18)}
        y1={MED_CY + ny * (MED_R_INNER + 18) + offsetY}
        x2={MED_CX + nx * (MED_R_OUTER - 12)}
        y2={MED_CY + ny * (MED_R_OUTER - 12) + offsetY}
        stroke={cor}
        strokeWidth={6}
        strokeLinecap="round"
      />
      {/* Pivô */}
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

const Cena3Medidor: React.FC<{frame: number; tema: PalcoTemaTokens}> = ({frame, tema}) => {
  // Frame 156: "A ESTIMATIVA" cai do alto (overshoot 6%)
  const pEst = progressoComOvershoot(frame, 156, 8, 0.06);
  const estY = interpolate(pEst, [0, 1, 1.06], [-110, 0, 8], CLAMP);
  const estOp = interpolate(frame, [156, 158], [0, 1], CLAMP);

  // Frame 164: "MUDA" bate na caixa vermelha (overshoot 7%)
  const pMuda = progressoComOvershoot(frame, 164, 7, 0.07);
  const mudaScale = interpolate(pMuda, [0, 1, 1.07], [1.28, 1, 1.07], CLAMP);
  const mudaX = interpolate(pMuda, [0, 1, 1.07], [220, 0, -14], CLAMP);
  const mudaOp = interpolate(frame, [164, 166], [0, 1], CLAMP);

  // Subtítulo: "DE UM DIA PRO OUTRO" (52 px)
  const pSub = progressoComOvershoot(frame, 166, 8, 0.06);
  const subY = interpolate(pSub, [0, 1, 1.06], [42, 0, -4], CLAMP);
  const subOp = interpolate(frame, [166, 169], [0, 1], CLAMP);

  // Frame 170: medidor.png (920 px) revelado da esquerda p/ direita via clipPath (170..188)
  const reveal = interpolate(frame, [170, 188], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT,
  });
  const pMed = progressoComOvershoot(frame, 170, 12, 0.06);
  const medScale = interpolate(pMed, [0, 1, 1.06], [0.95, 1, 1.04], CLAMP);
  const medFloatY = Math.sin((frame - 170) * 0.1) * 3;

  // Brilho deslizando sobre o arco (186..206)
  const brilhoX = interpolate(frame, [186, 206], [-18, 112], CLAMP);
  const brilhoOp =
    interpolate(frame, [186, 190], [0, 0.85], CLAMP) *
    interpolate(frame, [201, 206], [1, 0], CLAMP);

  // Ângulos e posições das tags SEG (190), TER (208), QUA (226)
  // Pílulas 170x72 px, texto 48 px negrito, sem sobreposição nem corte nas bordas.
  const segDeg = interpolate(frame, [190, 197], [-38, -28], {
    ...CLAMP,
    easing: EASE_OUT,
  });
  const terDeg = interpolate(frame, [208, 215], [-28, 0], {
    ...CLAMP,
    easing: EASE_OUT,
  });
  const quaBaseDeg = interpolate(frame, [226, 232], [0, 28], {
    ...CLAMP,
    easing: EASE_OUT,
  });
  const quaTremor = frame > 232 ? Math.sin((frame - 232) * 0.85) * 0.65 : 0;
  const quaDeg = quaBaseDeg + quaTremor;

  const tags = [
    {
      rotulo: 'SEG',
      inicio: 190,
      deg: segDeg,
      degAlvo: -28,
      x: 215,
      y: 530,
      cor: '#10B981',
      corFundo: 'linear-gradient(180deg, #10B981 0%, #059669 100%)',
      corBorda: '#047857',
      corTexto: '#FFFFFF',
      alerta: false,
    },
    {
      rotulo: 'TER',
      inicio: 208,
      deg: terDeg,
      degAlvo: 0,
      x: 540,
      y: 490,
      cor: '#F59E0B',
      corFundo: 'linear-gradient(180deg, #FBBF24 0%, #F59E0B 100%)',
      corBorda: '#B45309',
      corTexto: '#0F172A',
      alerta: false,
    },
    {
      rotulo: 'QUA',
      inicio: 226,
      deg: quaDeg,
      degAlvo: 28,
      x: 865,
      y: 530,
      cor: '#EF4444',
      corFundo: 'linear-gradient(180deg, #FF4444 0%, #EF4444 55%, #DC2626 100%)',
      corBorda: '#991B1B',
      corTexto: '#FFFFFF',
      alerta: true,
    },
  ];

  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: LARGURA, height: SPLIT_Y}}>
      {/* Título 100 px + Subtítulo 52 px */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 270,
          width: LARGURA,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
          fontFamily: FONT_ANTON,
          lineHeight: 0.96,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 20,
            fontSize: 100,
          }}
        >
          <div
            style={{
              opacity: estOp,
              transform: `translateY(${estY}px)`,
            }}
          >
            <TextoPalco texto="A ESTIMATIVA" fontSize={100} tema={tema} />
          </div>
          <div
            style={{
              opacity: mudaOp,
              transform: `translateX(${mudaX}px) scale(${mudaScale})`,
              transformOrigin: '50% 50%',
            }}
          >
            <CaixaVermelha texto="MUDA" fontSize={100} padding="6px 26px 10px" />
          </div>
        </div>
        <div
          style={{
            fontSize: 52,
            opacity: subOp,
            transform: `translateY(${subY}px)`,
          }}
        >
          <TextoPalco texto="DE UM DIA PRO OUTRO" fontSize={52} tema={tema} subtitulo />
        </div>
      </div>

      {/* Sombra de contato sob o medidor (elipses escuras rgba(15,23,42,0.28), blur ~18 px) */}
      <div
        style={{
          position: 'absolute',
          left: MED_LEFT + 135,
          top: MED_TOP + MED_H - 22,
          width: 240,
          height: 36,
          borderRadius: '50%',
          transform: 'translateX(-50%)',
          opacity: reveal,
          backgroundColor: tema.sombraContato.cor,
          filter: `blur(${tema.sombraContato.blurPx}px)`,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: MED_LEFT + MED_W - 135,
          top: MED_TOP + MED_H - 22,
          width: 240,
          height: 36,
          borderRadius: '50%',
          transform: 'translateX(-50%)',
          opacity: reveal,
          backgroundColor: tema.sombraContato.cor,
          filter: `blur(${tema.sombraContato.blurPx}px)`,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: MED_TOP + MED_H - 16,
          width: 760,
          height: 36,
          borderRadius: '50%',
          transform: 'translateX(-50%)',
          opacity: reveal * 0.55,
          backgroundColor: tema.sombraContato.cor,
          filter: `blur(${tema.sombraContato.blurPx}px)`,
          pointerEvents: 'none',
        }}
      />

      {/* Medidor PNG (920 px) com reveal esquerda->direita via clipPath + brilho */}
      <div
        style={{
          position: 'absolute',
          left: MED_LEFT,
          top: MED_TOP,
          width: MED_W,
          height: MED_H,
          transform: `translateY(${medFloatY}px) scale(${medScale})`,
          transformOrigin: '50% 60%',
          clipPath: `inset(0 ${(1 - reveal) * 100}% 0 0)`,
          WebkitClipPath: `inset(0 ${(1 - reveal) * 100}% 0 0)`,
        }}
      >
        <Img
          src={staticFile('assets/balanca/medidor.png')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            filter: tema.sombraContato.dropShadowPng,
          }}
        />
        {brilhoOp > 0.01 ? (
          <div
            style={{
              position: 'absolute',
              left: `${brilhoX}%`,
              top: '-15%',
              width: 140,
              height: '130%',
              transform: 'skewX(-22deg)',
              opacity: brilhoOp,
              background:
                'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.52) 50%, rgba(255,255,255,0) 100%)',
              pointerEvents: 'none',
            }}
          />
        ) : null}
      </div>

      {/* Ponteiros grossos + hastes de 3 px ligando cada tag ao ponteiro + pequena seta para o arco */}
      <svg
        width={LARGURA}
        height={SPLIT_Y}
        viewBox={`0 0 ${LARGURA} ${SPLIT_Y}`}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          pointerEvents: 'none',
          zIndex: 4,
        }}
      >
        {tags.map((tag) => {
          if (frame < tag.inicio) return null;
          const op = interpolate(frame, [tag.inicio, tag.inicio + 3], [0, 1], CLAMP);
          const p = progressoComOvershoot(frame, tag.inicio, 8, 0.08);
          const scalePonteiro = interpolate(p, [0, 1, 1.08], [0.88, 1, 1.06], CLAMP);

          // Ponto da ponta do ponteiro e ponto logo acima para a seta
          const ponta = pontoArcoMedidor(tag.deg, MED_R_OUTER);
          const alvoSeta = {
            x: ponta.x,
            y: ponta.y + medFloatY - 8,
          };
          const inicioHaste = {
            x: tag.x,
            y: tag.y + 36,
          };
          const dx = alvoSeta.x - inicioHaste.x;
          const dy = alvoSeta.y - inicioHaste.y;
          const len = Math.max(1, Math.hypot(dx, dy));
          const ux = dx / len;
          const uy = dy / len;
          const px = -uy;
          const py = ux;

          // Seta pequena apontando para o arco/ponteiro
          const baseSeta = {
            x: alvoSeta.x - ux * 12,
            y: alvoSeta.y - uy * 12,
          };
          const setaA = {
            x: baseSeta.x + px * 6.5,
            y: baseSeta.y + py * 6.5,
          };
          const setaB = {
            x: baseSeta.x - px * 6.5,
            y: baseSeta.y - py * 6.5,
          };

          const ativo =
            (tag.rotulo === 'SEG' && frame < 208) ||
            (tag.rotulo === 'TER' && frame >= 208 && frame < 226) ||
            (tag.rotulo === 'QUA' && frame >= 226);

          return (
            <React.Fragment key={`ponteiro-haste-${tag.rotulo}`}>
              <PonteiroGrosso
                deg={tag.deg}
                cor={tag.cor}
                opacidade={op}
                offsetY={medFloatY}
                scale={scalePonteiro}
                ativo={ativo}
              />
              {/* Haste de 3 px ligando a pílula ao ponteiro + pequena seta */}
              <g opacity={op}>
                <line
                  x1={inicioHaste.x}
                  y1={inicioHaste.y}
                  x2={baseSeta.x}
                  y2={baseSeta.y}
                  stroke={tag.cor}
                  strokeWidth={3}
                  strokeLinecap="round"
                />
                <polygon
                  points={`${alvoSeta.x.toFixed(1)},${alvoSeta.y.toFixed(1)} ${setaA.x.toFixed(1)},${setaA.y.toFixed(1)} ${setaB.x.toFixed(1)},${setaB.y.toFixed(1)}`}
                  fill={tag.cor}
                />
              </g>
            </React.Fragment>
          );
        })}
      </svg>

      {/* Tags SEG (190), TER (208), QUA (226): pílulas 170x72 px, texto 48 px negrito */}
      {tags.map((tag) => {
        if (frame < tag.inicio) return null;
        const p = progressoComOvershoot(frame, tag.inicio, 8, 0.08);
        const dropY = interpolate(p, [0, 1, 1.08], [-64, 0, 6], CLAMP);
        const scaleTag = interpolate(p, [0, 1, 1.08], [0.86, 1, 1.07], CLAMP);
        const opTag = interpolate(frame, [tag.inicio, tag.inicio + 2], [0, 1], CLAMP);
        const pulsoAlerta =
          tag.alerta && frame >= tag.inicio + 6
            ? 1 + Math.sin((frame - tag.inicio) * 0.24) * 0.045
            : 1;
        const pulsoHalo =
          tag.alerta
            ? 0.65 + 0.35 * Math.sin((frame - tag.inicio) * 0.25)
            : 0;

        return (
          <React.Fragment key={tag.rotulo}>
            {tag.alerta ? (
              <div
                style={{
                  position: 'absolute',
                  left: tag.x,
                  top: tag.y,
                  width: 250,
                  height: 250,
                  borderRadius: '50%',
                  transform: `translate(-50%, -50%) scale(${0.94 + pulsoHalo * 0.18})`,
                  opacity: opTag * pulsoHalo,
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
                left: tag.x,
                top: tag.y,
                width: 170,
                height: 72,
                opacity: opTag,
                transform: `translate(-50%, -50%) translateY(${dropY}px) scale(${scaleTag * pulsoAlerta})`,
                transformOrigin: '50% 100%',
                zIndex: tag.alerta ? 6 : 5,
                borderRadius: 16,
                background: tag.corFundo,
                border: `2.5px solid ${tag.corBorda}`,
                boxShadow: tag.alerta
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
                  color: tag.corTexto,
                  fontFamily: FONT_INTER,
                  fontSize: 48,
                  fontWeight: 800,
                  lineHeight: 1,
                  letterSpacing: 1,
                  whiteSpace: 'nowrap',
                }}
              >
                {tag.rotulo}
              </span>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

// ============================================================================
// CENA 4 — COLHERES (frames 258 a 345)
// ============================================================================

const LARGURA_COLHER = 440;
const ALT_COLHER_CHEIA = Math.round((LARGURA_COLHER * 288) / 437); // 290 px
const ALT_COLHER_RASA = Math.round((LARGURA_COLHER * 293) / 413); // 312 px

const Cena4Colheres: React.FC<{frame: number; tema: PalcoTemaTokens}> = ({frame, tema}) => {
  // Frames 258..264: "HOJE CHEIA" entra (overshoot 7%)
  const pTitulo1 = progressoComOvershoot(frame, 258, 6, 0.07);
  const t1X = interpolate(pTitulo1, [0, 1, 1.07], [-340, 0, 22], CLAMP);
  const t1Op = interpolate(frame, [258, 260], [0, 1], CLAMP);

  // Frames 292..298: "AMANHÃ RASA" entra (overshoot 7%)
  const pTitulo2 = progressoComOvershoot(frame, 292, 6, 0.07);
  const t2X = interpolate(pTitulo2, [0, 1, 1.07], [340, 0, -22], CLAMP);
  const t2Op = interpolate(frame, [292, 294], [0, 1], CLAMP);

  // Placa de vidro fosco entra suavemente no início da Cena 4 (frames 258..266)
  const placaOp = interpolate(frame, [258, 266], [0, 1], CLAMP);
  const placaScale = interpolate(
    progressoComOvershoot(frame, 258, 8, 0.03),
    [0, 1, 1.03],
    [0.95, 1, 1.02],
    CLAMP,
  );

  // Colher cheia: desliza da esquerda (frames 258..270)
  const calcColherCheiaX = (f: number): number => {
    const p = progressoComOvershoot(f, 258, 12, 0.07);
    return interpolate(p, [0, 1, 1.07], [-480, 0, 28], CLAMP);
  };
  const cheiaX = calcColherCheiaX(frame);
  const cheiaOp = interpolate(frame, [258, 261], [0, 1], CLAMP);
  const floatCheia = Math.sin((frame - 258) * 0.11) * 4;

  // Frame 276: assentamento do pó na colher cheia
  const assentaPo =
    frame >= 276 ? interpolate(frame, [276, 279, 284], [0, 7, 0], CLAMP) : 0;
  const brilhoPo =
    frame >= 276 ? interpolate(frame, [276, 280, 290], [0, 1, 0.15], CLAMP) : 0;

  // Colher rasa: desliza da direita (frames 294..306)
  const calcColherRasaX = (f: number): number => {
    const p = progressoComOvershoot(f, 294, 12, 0.07);
    return interpolate(p, [0, 1, 1.07], [480, 0, -28], CLAMP);
  };
  const rasaX = calcColherRasaX(frame);
  const rasaOp = interpolate(frame, [294, 297], [0, 1], CLAMP);
  const floatRasa = Math.cos((frame - 294) * 0.11) * 4;

  // Tags CHEIA (44 px) e RASA (44 px)
  const pTagCheia = progressoComOvershoot(frame, 265, 7, 0.07);
  const tagCheiaY = interpolate(pTagCheia, [0, 1, 1.07], [36, 0, -4], CLAMP);
  const tagCheiaOp = interpolate(frame, [265, 268], [0, 1], CLAMP);

  const pTagRasa = progressoComOvershoot(frame, 301, 7, 0.07);
  const tagRasaY = interpolate(pTagRasa, [0, 1, 1.07], [36, 0, -4], CLAMP);
  const tagRasaOp = interpolate(frame, [301, 304], [0, 1], CLAMP);

  // Frame 322 (PICO 3): "≠" vermelho (150 px)
  const neVisivel = frame >= 322;
  const pNe = progressoComOvershoot(frame, 322, 6, 0.08);
  const neEntradaScale = neVisivel
    ? interpolate(pNe, [0, 1, 1.08], [1.9, 1, 1.08], CLAMP)
    : 0;
  const nePulso =
    frame >= 328 ? 1 + Math.sin((frame - 328) * 0.24) * 0.055 : 1;
  const neOp = interpolate(frame, [322, 324], [0, 1], CLAMP);

  const placa = tema.placaVidro;
  const placaLargura = placa ? Math.round(LARGURA * placa.larguraPct) : 864;
  const spoonFilter =
    tema.tema === 'claro'
      ? 'contrast(1.12) brightness(0.92) drop-shadow(0 14px 20px rgba(15, 23, 42, 0.34))'
      : tema.sombraContato.dropShadowPng;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: LARGURA,
        height: SPLIT_Y,
        overflow: 'visible',
      }}
    >
      {/* Títulos Cena 4: 100 px dentro de y=270..476 */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 262,
          width: LARGURA,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 6,
          fontFamily: FONT_ANTON,
          lineHeight: 1.05,
        }}
      >
        <div
          style={{
            fontSize: 100,
            opacity: t1Op,
            transform: `translateX(${t1X}px)`,
          }}
        >
          <TextoPalco texto="HOJE CHEIA" fontSize={100} tema={tema} />
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 20,
            fontSize: 100,
            opacity: t2Op,
            transform: `translateX(${t2X}px)`,
          }}
        >
          <TextoPalco texto="AMANHÃ" fontSize={100} tema={tema} />
          <CaixaVermelha texto="RASA" fontSize={100} padding="6px 26px 10px" />
        </div>
      </div>

      {/* Placa de vidro fosco translúcida atrás das duas colheres (#CBD5E1 ~55%, ~80% largura) */}
      {placa?.ativa ? (
        <div
          style={{
            position: 'absolute',
            left: (LARGURA - placaLargura) / 2,
            top: 500,
            width: placaLargura,
            height: 316,
            borderRadius: 28,
            backgroundColor: placa.fundo,
            backdropFilter: `blur(${placa.blurPx}px)`,
            WebkitBackdropFilter: `blur(${placa.blurPx}px)`,
            border: `1.5px solid ${placa.borda}`,
            boxShadow: placa.sombra,
            opacity: placaOp,
            transform: `scale(${placaScale})`,
            transformOrigin: '50% 50%',
            pointerEvents: 'none',
          }}
        />
      ) : null}

      {/* Colher CHEIA (esquerda, 440 px, cabo 100% inteiro, overflow: visible) */}
      <div
        style={{
          position: 'absolute',
          left: 42,
          top: 518,
          width: LARGURA_COLHER,
          height: ALT_COLHER_CHEIA,
          overflow: 'visible',
        }}
      >
        {frame >= 258 && frame <= 272
          ? [2, 4].map((lag, i) => (
              <div
                key={`trail-cheia-${lag}`}
                style={{
                  position: 'absolute',
                  inset: 0,
                  overflow: 'visible',
                  opacity:
                    (i === 0 ? 0.24 : 0.11) *
                    interpolate(frame, [268, 272], [1, 0], CLAMP),
                  transform: `translateX(${calcColherCheiaX(frame - lag)}px)`,
                  pointerEvents: 'none',
                }}
              >
                <Img
                  src={staticFile('assets/balanca/colher_cheia.png')}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    transform: 'scaleX(-1)',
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
            opacity: cheiaOp,
            transform: `translate(${cheiaX}px, ${floatCheia + assentaPo}px)`,
          }}
        >
          {/* Sombra de contato forte sob a colher cheia */}
          <div
            style={{
              position: 'absolute',
              left: '24%',
              top: '82%',
              width: '70%',
              height: 36,
              borderRadius: '50%',
              backgroundColor:
                tema.tema === 'claro'
                  ? 'rgba(15, 23, 42, 0.36)'
                  : tema.sombraContato.cor,
              filter: `blur(${tema.sombraContato.blurPx}px)`,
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
            src={staticFile('assets/balanca/colher_cheia.png')}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              transform: 'scaleX(-1)',
              filter: spoonFilter,
            }}
          />
        </div>
      </div>

      {/* Colher RASA (direita, 440 px, cabo 100% inteiro, overflow: visible) */}
      <div
        style={{
          position: 'absolute',
          left: 598,
          top: 504,
          width: LARGURA_COLHER,
          height: ALT_COLHER_RASA,
          overflow: 'visible',
        }}
      >
        {frame >= 294 && frame <= 308
          ? [2, 4].map((lag, i) => (
              <div
                key={`trail-rasa-${lag}`}
                style={{
                  position: 'absolute',
                  inset: 0,
                  overflow: 'visible',
                  opacity:
                    (i === 0 ? 0.24 : 0.11) *
                    interpolate(frame, [304, 308], [1, 0], CLAMP),
                  transform: `translateX(${calcColherRasaX(frame - lag)}px)`,
                  pointerEvents: 'none',
                }}
              >
                <Img
                  src={staticFile('assets/balanca/colher_rasa.png')}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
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
            opacity: rasaOp,
            transform: `translate(${rasaX}px, ${floatRasa}px)`,
          }}
        >
          {/* Sombra de contato forte sob a colher rasa */}
          <div
            style={{
              position: 'absolute',
              left: '6%',
              top: '82%',
              width: '70%',
              height: 36,
              borderRadius: '50%',
              backgroundColor:
                tema.tema === 'claro'
                  ? 'rgba(15, 23, 42, 0.36)'
                  : tema.sombraContato.cor,
              filter: `blur(${tema.sombraContato.blurPx}px)`,
            }}
          />
          <Img
            src={staticFile('assets/balanca/colher_rasa.png')}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              filter: spoonFilter,
            }}
          />
        </div>
      </div>

      {/* Tags CHEIA e RASA: 44 px em pílulas com alto contraste */}
      <div
        style={{
          position: 'absolute',
          left: 300,
          top: 830,
          transform: `translate(-50%, ${tagCheiaY}px)`,
          opacity: tagCheiaOp,
          padding: '9px 28px 11px',
          borderRadius: 999,
          backgroundColor: tema.pilulaRotulo.cheiaFundo,
          border: `2.5px solid ${tema.pilulaRotulo.cheiaBorda}`,
          boxShadow: tema.pilulaRotulo.sombra,
          color: tema.pilulaRotulo.cheiaTexto,
          fontFamily: FONT_ANTON,
          fontSize: 44,
          lineHeight: 1,
          letterSpacing: 2,
          whiteSpace: 'nowrap',
        }}
      >
        CHEIA
      </div>
      <div
        style={{
          position: 'absolute',
          left: 780,
          top: 830,
          transform: `translate(-50%, ${tagRasaY}px)`,
          opacity: tagRasaOp,
          padding: '9px 28px 11px',
          borderRadius: 999,
          backgroundColor: tema.pilulaRotulo.rasaFundo,
          border: `2.5px solid ${tema.pilulaRotulo.rasaBorda}`,
          boxShadow: tema.pilulaRotulo.sombra,
          color: tema.pilulaRotulo.rasaTexto,
          fontFamily: FONT_ANTON,
          fontSize: 44,
          lineHeight: 1,
          letterSpacing: 2,
          whiteSpace: 'nowrap',
        }}
      >
        RASA
      </div>

      {/* Símbolo "≠" vermelho: 150 px, vetor limpo, bate no frame 322 */}
      {neVisivel ? (
        <>
          <div
            style={{
              position: 'absolute',
              left: 540,
              top: 620,
              width: 240,
              height: 240,
              borderRadius: '50%',
              transform: `translate(-50%, -50%) scale(${nePulso})`,
              opacity: neOp * 0.85,
              background:
                'radial-gradient(circle, rgba(239, 68, 68, 0.34) 0%, rgba(239, 68, 68, 0.12) 48%, transparent 74%)',
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 540,
              top: 620,
              width: 150,
              height: 150,
              opacity: neOp,
              transform: `translate(-50%, -50%) scale(${neEntradaScale * nePulso})`,
              transformOrigin: '50% 50%',
              filter:
                tema.tema === 'claro'
                  ? 'drop-shadow(0 12px 20px rgba(15, 23, 42, 0.28)) drop-shadow(0 0 22px rgba(239, 68, 68, 0.42))'
                  : 'drop-shadow(0 12px 24px rgba(0, 0, 0, 0.72)) drop-shadow(0 0 22px rgba(239, 68, 68, 0.52))',
              zIndex: 6,
            }}
          >
            <svg width={150} height={150} viewBox="0 0 150 150" fill="none">
              <defs>
                <linearGradient
                  id="ne-v6-grad"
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
              <rect
                x="20"
                y="44"
                width="110"
                height="20"
                rx="8"
                fill="url(#ne-v6-grad)"
              />
              <rect
                x="20"
                y="86"
                width="110"
                height="20"
                rx="8"
                fill="url(#ne-v6-grad)"
              />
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
                stroke="url(#ne-v6-grad)"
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

// ============================================================================
// BARRA RAIO-X NA LINHA 50/50 INTACTA (TEXTO >= 30 PX)
// ============================================================================

const BarraRaioX5050: React.FC<{frame: number}> = ({frame}) => {
  const pct = interpolate(frame, [0, TOTAL_FRAMES - 1], [0, 100], CLAMP);
  const pctTexto = Math.round(pct);
  const brilhoPonto = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(frame * 0.26));

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: SPLIT_Y,
        transform: 'translateY(-50%)',
        width: LARGURA,
        height: 56,
        backgroundColor: '#070D1F',
        borderTop: '2px solid rgba(56, 189, 248, 0.42)',
        borderBottom: '2px solid rgba(56, 189, 248, 0.42)',
        boxShadow:
          '0 10px 28px rgba(4, 7, 16, 0.65), 0 0 22px rgba(37, 99, 235, 0.26)',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 30,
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
          background:
            'linear-gradient(90deg, rgba(37, 99, 235, 0.58) 0%, rgba(37, 99, 235, 0.84) 60%, rgba(56, 189, 248, 0.94) 100%)',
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
            backgroundColor: '#BAE6FD',
            boxShadow: '0 0 12px #38BDF8',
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
          backgroundColor: 'rgba(7, 13, 31, 0.94)',
          border: '1.5px solid rgba(56, 189, 248, 0.42)',
          boxShadow: '0 3px 12px rgba(0, 0, 0, 0.6)',
          color: '#F8FAFC',
          fontFamily: FONT_INTER,
          fontSize: 30,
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
            backgroundColor: '#38BDF8',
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
// METADE INFERIOR INTACTA (estudio_base.jpg + clipes de apoio)
// ============================================================================

const MetadeInferior: React.FC<{frame: number}> = ({frame}) => {
  const pushIn = (inicio: number, fim: number): number => {
    const t = interpolate(frame, [inicio, fim], [0, 1], CLAMP);
    return 1 + 0.04 * t + Math.sin(frame * 0.03) * 0.005;
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: SPLIT_Y,
        width: LARGURA,
        height: 1920 - SPLIT_Y,
        overflow: 'hidden',
        backgroundColor: '#070D1F',
      }}
    >
      {frame < 72 ? (
        <Img
          src={staticFile('assets/balanca/estudio_base.jpg')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 38%',
            transform: `scale(${pushIn(0, 72)})`,
            transformOrigin: '50% 50%',
          }}
        />
      ) : null}

      <Sequence from={72} durationInFrames={84}>
        <Loop durationInFrames={90}>
          <OffthreadVideo
            src={staticFile('pilotos/01_balanca/takes/01_gancho.mp4')}
            muted
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 35%',
              transform: `scale(${pushIn(72, 156)})`,
              transformOrigin: '50% 50%',
            }}
          />
        </Loop>
      </Sequence>

      <Sequence from={156} durationInFrames={102}>
        <Loop durationInFrames={90}>
          <OffthreadVideo
            src={staticFile('pilotos/01_balanca/takes/02_entrada.mp4')}
            muted
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 40%',
              transform: `scale(${pushIn(156, 258)})`,
              transformOrigin: '50% 50%',
            }}
          />
        </Loop>
      </Sequence>

      <Sequence from={258} durationInFrames={87}>
        <Loop durationInFrames={90}>
          <OffthreadVideo
            src={staticFile('pilotos/01_balanca/takes/03_prato_tara.mp4')}
            muted
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 42%',
              transform: `scale(${pushIn(258, 345)})`,
              transformOrigin: '50% 50%',
            }}
          />
        </Loop>
      </Sequence>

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

// ============================================================================
// FLASHES DE PICO E CORTE
// ============================================================================

const FlashOverlay: React.FC<{frame: number; tema: PalcoTemaTokens}> = ({frame, tema}) => {
  const flash0 = frame >= 0 && frame <= 1 ? (frame === 0 ? 0.42 : 0.2) : 0;
  const flash52 =
    frame >= 52 && frame <= 55
      ? interpolate(frame, [52, 53, 55], [0.46, 0.22, 0], CLAMP)
      : 0;
  // No modo claro, não lavamos a cortina 66..72 com flash branco chapado
  const flash68 =
    !tema.flashClaro && frame >= 68 && frame <= 72
      ? interpolate(frame, [68, 70, 72], [0, 0.34, 0], CLAMP)
      : 0;
  const flash226 =
    frame >= 226 && frame <= 229
      ? interpolate(frame, [226, 227, 229], [0.32, 0.14, 0], CLAMP)
      : 0;
  const flash322 =
    frame >= 322 && frame <= 325
      ? interpolate(frame, [322, 323, 325], [0.34, 0.16, 0], CLAMP)
      : 0;

  const ehVermelho =
    (frame >= 52 && frame <= 55) ||
    (frame >= 226 && frame <= 229) ||
    (frame >= 322 && frame <= 325);
  const opacidade = Math.max(flash0, flash52, flash68, flash226, flash322);
  if (opacidade <= 0.005) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: LARGURA,
        height: SPLIT_Y,
        backgroundColor: ehVermelho ? '#EF4444' : '#FFFFFF',
        opacity: opacidade,
        pointerEvents: 'none',
        zIndex: 25,
      }}
    />
  );
};

// ============================================================================
// COMPOSIÇÃO PRINCIPAL V6 — 11,5s | 345 frames | 30 fps
// ============================================================================

export interface TesteStoryboardBalancaV6Props {
  palcoTema?: PalcoTema;
}

export const TesteStoryboardBalancaV6: React.FC<TesteStoryboardBalancaV6Props> = ({
  palcoTema = 'claro',
}) => {
  const frame = useCurrentFrame();
  const tema = PALCO_TEMAS[palcoTema];
  const shake = calcularShakePicos(frame);

  // Cortina de cima para baixo nos frames 66..72 revelando o Palco Claro Vivo já iluminado
  const cortinaProgresso =
    frame < 66
      ? 0
      : frame < 72
        ? interpolate(frame, [66, 72], [0, 1], {
            ...CLAMP,
            easing: Easing.inOut(Easing.cubic),
          })
        : 1;

  // Ticks baixinhos do display (frames 4..48, idêntico à v5)
  const ticksDisplay = [4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 45];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: frame < 66 ? '#05070C' : tema.fundoBase,
        overflow: 'hidden',
      }}
    >
      <style>
        {`@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-Regular.ttf')}') format('truetype'); font-weight: 400;}` +
          `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-SemiBold.ttf')}') format('truetype'); font-weight: 600;}` +
          `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-ExtraBold.ttf')}') format('truetype'); font-weight: 800;}`}
      </style>

      {/* Wrapper com tremor de 6 frames SOMENTE nos 3 picos (52, 226, 322) */}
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
            width: LARGURA,
            height: SPLIT_Y,
            overflow: 'hidden',
          }}
        >
          {/* Palco Temático (já iluminado a partir do frame 66 p/ a cortina revelar) */}
          {frame >= 66 ? <PalcoTematico frame={frame} tema={tema} /> : null}

          {/* Cenas 2, 3 e 4 (tempos 100% travados da v5) */}
          {frame >= 72 && frame < 156 ? <Cena2Olho frame={frame} tema={tema} /> : null}
          {frame >= 156 && frame < 258 ? <Cena3Medidor frame={frame} tema={tema} /> : null}
          {frame >= 258 ? <Cena4Colheres frame={frame} tema={tema} /> : null}

          {/* Gancho escuro quente (frames 0..72) com cortina de cima para baixo em 66..72 */}
          {frame < 72 ? (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                clipPath: `inset(${cortinaProgresso * 100}% 0 0 0)`,
                WebkitClipPath: `inset(${cortinaProgresso * 100}% 0 0 0)`,
                zIndex: 15,
              }}
            >
              <PalcoGanchoQuente frame={frame} />
              <Cena1Gancho frame={frame} />
            </div>
          ) : null}

          {/* Filete luminoso acompanhando a borda da cortina (frames 66..71) */}
          {frame >= 66 && frame < 72 ? (
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: cortinaProgresso * SPLIT_Y - 2,
                width: LARGURA,
                height: 4,
                background:
                  'linear-gradient(90deg, rgba(56,189,248,0.3) 0%, #E0F2FE 50%, rgba(56,189,248,0.3) 100%)',
                boxShadow: '0 0 18px rgba(56, 189, 248, 0.75)',
                zIndex: 16,
                pointerEvents: 'none',
              }}
            />
          ) : null}

          <FlashOverlay frame={frame} tema={tema} />
        </div>

        {/* Metade Inferior Intacta (y = 960..1920) */}
        <MetadeInferior frame={frame} />

        {/* Barra RAIO-X na linha 50/50 */}
        <BarraRaioX5050 frame={frame} />
      </div>

      {/* ÁUDIO CC0 LOCAL (100% idêntico à v5) */}
      {ticksDisplay.map((fTick) => (
        <Sequence key={`spin-tick-${fTick}`} from={fTick} durationInFrames={5}>
          <Audio src={staticFile('sfx_banco/08_tique_medidor.mp3')} volume={0.1} />
        </Sequence>
      ))}

      <Sequence from={0} durationInFrames={14}>
        <Audio src={staticFile('sfx_banco/01_impacto_grave.mp3')} volume={0.48} />
      </Sequence>
      <Sequence from={52} durationInFrames={6}>
        <Audio src={staticFile('sfx_banco/09_trava_numero.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={60} durationInFrames={7}>
        <Audio src={staticFile('sfx_banco/07_clique_botao.mp3')} volume={0.32} />
      </Sequence>
      <Sequence from={68} durationInFrames={14}>
        <Audio src={staticFile('sfx_banco/03_ar_corte_curto.mp3')} volume={0.3} />
      </Sequence>
      <Sequence from={80} durationInFrames={6}>
        <Audio src={staticFile('sfx_banco/16_fechamento_cta.mp3')} volume={0.32} />
      </Sequence>
      <Sequence from={108} durationInFrames={6}>
        <Audio src={staticFile('sfx_banco/06_clique_micro.mp3')} volume={0.32} />
      </Sequence>
      <Sequence from={164} durationInFrames={7}>
        <Audio src={staticFile('sfx_banco/07_clique_botao.mp3')} volume={0.32} />
      </Sequence>
      <Sequence from={190} durationInFrames={5}>
        <Audio src={staticFile('sfx_banco/08_tique_medidor.mp3')} volume={0.26} />
      </Sequence>
      <Sequence from={208} durationInFrames={5}>
        <Audio src={staticFile('sfx_banco/08_tique_medidor.mp3')} volume={0.28} />
      </Sequence>
      <Sequence from={226} durationInFrames={8}>
        <Audio src={staticFile('sfx_banco/13_alerta_grave.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={264} durationInFrames={8}>
        <Audio src={staticFile('sfx_banco/14_check_trava.mp3')} volume={0.32} />
      </Sequence>
      <Sequence from={276} durationInFrames={6}>
        <Audio src={staticFile('sfx_banco/16_fechamento_cta.mp3')} volume={0.36} />
      </Sequence>
      <Sequence from={306} durationInFrames={6}>
        <Audio src={staticFile('sfx_banco/16_fechamento_cta.mp3')} volume={0.36} />
      </Sequence>
      <Sequence from={322} durationInFrames={15}>
        <Audio src={staticFile('sfx_banco/11_carimbo_seco.mp3')} volume={0.48} />
      </Sequence>
    </AbsoluteFill>
  );
};
