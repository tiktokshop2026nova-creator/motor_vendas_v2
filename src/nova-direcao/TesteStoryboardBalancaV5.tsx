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
 * Retorna `0` no início da entrada, `1 + overshoot` no pico (~68%) e `1` ao assentar.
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
// TIPOGRAFIA THUMBNAIL (ANTON COM CONTORNO/SOMBRA 3D + CAIXA VERMELHA)
// ============================================================================

const TextoThumbnail: React.FC<{
  texto: string;
  fontSize: number;
  corContorno?: string;
  gradiente?: string;
  sombra3D?: string;
}> = ({
  texto,
  fontSize,
  corContorno = '#050811',
  gradiente = 'linear-gradient(180deg, #FFFFFF 0%, #E2E8F0 100%)',
  sombra3D = '0 6px 0 #03060E, 0 11px 0 #02040A, 0 20px 30px rgba(0, 0, 0, 0.78)',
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
        '0 8px 0 #7F1D1D, 0 20px 38px rgba(0, 0, 0, 0.62), 0 0 34px rgba(239, 68, 68, 0.44), inset 0 1px 0 rgba(255, 255, 255, 0.42)',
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
// PALCO DARK STUDIO (#0A0F1A + HOLOFOTE SUAVE, ZERO GRADE 3D / FUNDO CLARO)
// ============================================================================

const PalcoDarkStudio: React.FC<{
  frame: number;
  modo: 'gancho_quente' | 'studio_frio';
  holofoteY?: number;
}> = ({frame, modo, holofoteY = 62}) => {
  const respira = Math.sin(frame * 0.06) * 0.04;
  const luzShiftX = 50 + Math.sin(frame * 0.03) * 2.5;
  const luzShiftY = holofoteY + Math.cos(frame * 0.025) * 2;

  if (modo === 'gancho_quente') {
    const pulsoVignette = 0.58 + Math.sin(frame * 0.18) * 0.14;
    const pulsoVermelho = 0.22 + Math.sin(frame * 0.16) * 0.05;
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: '#05070C',
          overflow: 'hidden',
        }}
      >
        {/* Brilho radial vermelho discreto atrás do gancho/display */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `radial-gradient(ellipse 76% 62% at ${luzShiftX}% 56%, rgba(220, 38, 38, ${pulsoVermelho}) 0%, rgba(127, 29, 29, 0.11) 46%, rgba(5, 7, 12, 0) 76%)`,
          }}
        />
        {/* Núcleo sutil para destacar números do display */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `radial-gradient(circle at 50% 62%, rgba(255, 160, 120, ${0.05 + respira * 0.2}) 0%, transparent 52%)`,
          }}
        />
        {/* Vinheta escura pulsando */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `radial-gradient(ellipse 78% 72% at 50% 52%, transparent 40%, rgba(2, 3, 6, ${pulsoVignette}) 100%)`,
          }}
        />
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#0A0F1A',
        overflow: 'hidden',
      }}
    >
      {/* Holofote radial frio/neutro suave atrás do objeto principal, casando com a parede 3D azul inferior */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `radial-gradient(ellipse 74% 62% at ${luzShiftX}% ${luzShiftY}%, rgba(37, 99, 235, ${0.24 + respira}) 0%, rgba(56, 189, 248, 0.10) 38%, rgba(10, 15, 26, 0) 74%)`,
        }}
      />
      {/* Rim-light neutro central suave para destacar PNGs e pó branco */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `radial-gradient(ellipse 56% 46% at 50% ${luzShiftY}%, rgba(226, 232, 240, ${0.075 + respira * 0.25}) 0%, transparent 68%)`,
        }}
      />
      {/* Vinheta suave de estúdio */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'radial-gradient(ellipse 86% 78% at 50% 52%, transparent 52%, rgba(4, 7, 14, 0.62) 100%)',
        }}
      />
    </div>
  );
};

// ============================================================================
// CENA 1 — GANCHO (frames 0 a 72)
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

  // Frame 60: Pílula "GUARDA O PALPITE" (440x90 px, texto 40 px) sobe de baixo com overshoot leve
  const pPilula = progressoComOvershoot(frame, 60, 6, 0.07);
  const pilulaY = interpolate(pPilula, [0, 1, 1.07], [96, 0, -8], CLAMP);
  const pilulaOp = interpolate(frame, [60, 62], [0, 1], CLAMP);
  const pilulaPulso =
    frame >= 66 ? 1 + Math.sin((frame - 66) * 0.32) * 0.028 : 1;
  const pilulaScale =
    interpolate(pPilula, [0, 1, 1.07], [0.9, 1, 1.06], CLAMP) * pilulaPulso;

  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: LARGURA, height: SPLIT_Y}}>
      {/* Título do gancho: 110 px, 2 linhas, área útil y=262..498 */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 262,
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
            fontSize: 110,
            opacity: quantosOp,
            transform: `translateX(${quantosX}px) scale(${quantosScale})`,
            transformOrigin: '50% 50%',
          }}
        >
          <TextoThumbnail texto="QUANTOS" fontSize={110} />
        </div>
        <div
          style={{
            fontSize: 110,
            opacity: gramasOp,
            transform: `translateX(${gramasX}px) scale(${gramasScale})`,
            transformOrigin: '50% 50%',
          }}
        >
          <CaixaVermelha texto="GRAMAS?" fontSize={110} padding="8px 34px 14px" />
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
            ? '2.5px solid rgba(239, 68, 68, 0.85)'
            : '2px solid rgba(56, 189, 248, 0.36)',
          boxShadow: travado
            ? '0 22px 46px rgba(0, 0, 0, 0.72), 0 0 42px rgba(239, 68, 68, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.16)'
            : '0 22px 46px rgba(0, 0, 0, 0.68), 0 0 28px rgba(56, 189, 248, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.14)',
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
              : 'radial-gradient(ellipse 78% 72% at 50% 50%, #0C1829 0%, #050A12 100%)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            boxShadow: 'inset 0 8px 20px rgba(0, 0, 0, 0.75)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Reflexo vítreo sutil */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 0,
              height: '44%',
              background:
                'linear-gradient(180deg, rgba(255, 255, 255, 0.07) 0%, rgba(255, 255, 255, 0) 100%)',
              pointerEvents: 'none',
            }}
          />
          {/* Marcador técnico lateral do visor */}
          <span
            style={{
              position: 'absolute',
              left: 26,
              top: 20,
              fontFamily: FONT_INTER,
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: 2.2,
              color: travado ? '#FCA5A5' : '#38BDF8',
              opacity: 0.75,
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
              color: travado ? '#EF4444' : '#F8FAFC',
              textShadow: travado
                ? '0 0 28px rgba(239, 68, 68, 0.85), 0 4px 12px rgba(0, 0, 0, 0.75)'
                : '0 0 24px rgba(56, 189, 248, 0.45), 0 4px 12px rgba(0, 0, 0, 0.75)',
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

const Cena2Olho: React.FC<{frame: number}> = ({frame}) => {
  // Frame 72: "SEU OLHO NÃO MEDE" cai do alto (8 frames, overshoot 6%)
  const pTitulo1 = progressoComOvershoot(frame, 72, 8, 0.06);
  const t1Y = interpolate(pTitulo1, [0, 1, 1.06], [-120, 0, 10], CLAMP);
  const t1Scale = interpolate(pTitulo1, [0, 1, 1.06], [0.94, 1, 1.06], CLAMP);
  const t1Op = interpolate(frame, [72, 74], [0, 1], CLAMP);

  // "ELE" entra suavemente antes/junto de "ESTIMA" (frame 100..107)
  const pEle = progressoComOvershoot(frame, 100, 7, 0.06);
  const eleX = interpolate(pEle, [0, 1, 1.06], [-180, 0, 12], CLAMP);
  const eleOp = interpolate(frame, [100, 102], [0, 1], CLAMP);

  // Frame 108: "ESTIMA" desliza da direita para a caixa vermelha (overshoot 7%)
  const pEstima = progressoComOvershoot(frame, 108, 7, 0.07);
  const estimaX = interpolate(pEstima, [0, 1, 1.07], [380, 0, -24], CLAMP);
  const estimaScale = interpolate(pEstima, [0, 1, 1.07], [0.92, 1, 1.07], CLAMP);
  const estimaOp = interpolate(frame, [108, 110], [0, 1], CLAMP);

  // Frame 80: olho abre de linha fina horizontal até 100% (escala final 400 px)
  const pOlhoAbre = progressoComOvershoot(frame, 80, 8, 0.07);
  const olhoVisivel = frame >= 80;
  const olhoAbreY = olhoVisivel
    ? interpolate(pOlhoAbre, [0, 1, 1.07], [0.03, 1, 1.07], CLAMP)
    : 0;
  const olhoAbreX = olhoVisivel
    ? interpolate(pOlhoAbre, [0, 1, 1.07], [0.88, 1, 1.05], CLAMP)
    : 0;

  // Frame 132: pisca uma vez (fecha em 3 frames 132..135, abre em 4 frames 135..139)
  const piscadaY = interpolate(
    frame,
    [132, 135, 139],
    [1, 0.04, 1],
    CLAMP,
  );

  // Frames 80..156: olho respira (100% a 103%) e anel externo gira devagar
  const respiraOlho =
    frame >= 80 ? 1.015 + Math.sin((frame - 80) * 0.14) * 0.015 : 1;
  const rotAnelExterno = (frame - 80) * 0.42;
  const rotAnelInterno = -(frame - 80) * 0.28;

  // Frame 96: fios de mira entram pelas laterais, tentam alinhar e falham (hesitação)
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
      ? '#EF4444'
      : '#38BDF8';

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
          top: 270,
          width: LARGURA,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 12,
          fontFamily: FONT_ANTON,
          lineHeight: 0.96,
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
          <TextoThumbnail texto="SEU OLHO NÃO MEDE" fontSize={100} />
        </div>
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
              opacity: eleOp,
              transform: `translateX(${eleX}px)`,
            }}
          >
            <TextoThumbnail texto="ELE" fontSize={100} />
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

      {/* Palco do Olho: centro em (540, 690), olho 400 px, halo/anéis até 520 px */}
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
              'radial-gradient(circle, rgba(239, 68, 68, 0.22) 0%, rgba(56, 189, 248, 0.14) 48%, transparent 74%)',
            pointerEvents: 'none',
          }}
        />

        {/* Anéis técnicos girando devagar (diâmetro máximo 520 px) */}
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
              stroke="rgba(56, 189, 248, 0.34)"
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
                stroke="rgba(148, 163, 184, 0.55)"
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
              stroke="rgba(239, 68, 68, 0.42)"
              strokeWidth={2}
              strokeDasharray="64 26 16 26"
            />
          </g>
        </svg>

        {/* Olho PNG real (400 px) — abre de linha fina e pisca uma vez no frame 132 */}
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
              filter: 'drop-shadow(0 18px 34px rgba(0, 0, 0, 0.68))',
            }}
          />
        </div>

        {/* Fios de mira laterais: entram no frame 96, tentam alinhar e falham (hesitação) */}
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
          {/* Fio esquerdo */}
          <g transform={`translate(${-miraEntra + hesitaX}, ${hesitaY})`}>
            <line
              x1={10}
              y1={210}
              x2={212}
              y2={210}
              stroke={corMira}
              strokeWidth={3}
              strokeLinecap="round"
            />
            <polyline
              points="196,198 212,210 196,222"
              fill="none"
              stroke={corMira}
              strokeWidth={3}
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
          {/* Fio direito */}
          <g transform={`translate(${miraEntra + hesitaX}, ${-hesitaY})`}>
            <line
              x1={550}
              y1={210}
              x2={348}
              y2={210}
              stroke={corMira}
              strokeWidth={3}
              strokeLinecap="round"
            />
            <polyline
              points="364,198 348,210 364,222"
              fill="none"
              stroke={corMira}
              strokeWidth={3}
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
const MED_TOP = 576;

const Cena3Medidor: React.FC<{frame: number}> = ({frame}) => {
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

  // Frame 170: medidor.png (920 px) revelado da esquerda p/ direita via clipPath em 18 frames (170..188)
  const reveal = interpolate(frame, [170, 188], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT,
  });
  const pMed = progressoComOvershoot(frame, 170, 12, 0.06);
  const medScale = interpolate(pMed, [0, 1, 1.06], [0.95, 1, 1.04], CLAMP);
  const medFloatY = Math.sin((frame - 170) * 0.1) * 3;

  // Brilho deslizando sobre o arco após o reveal (frames 186..206)
  const brilhoX = interpolate(frame, [186, 206], [-18, 112], CLAMP);
  const brilhoOp =
    interpolate(frame, [186, 190], [0, 0.85], CLAMP) *
    interpolate(frame, [201, 206], [1, 0], CLAMP);

  // Tags SEG (190), TER (208), QUA (226)
  const tags = [
    {
      rotulo: 'SEG',
      inicio: 190,
      x: MED_LEFT + MED_W * 0.21,
      y: MED_TOP + 22,
      rotate: -14,
      corBorda: '#10B981',
      corTexto: '#ECFDF5',
      corFundo: 'linear-gradient(180deg, #065F46 0%, #064E3B 100%)',
      alerta: false,
    },
    {
      rotulo: 'TER',
      inicio: 208,
      x: MED_LEFT + MED_W * 0.5,
      y: MED_TOP - 28,
      rotate: 0,
      corBorda: '#F59E0B',
      corTexto: '#FFFBEB',
      corFundo: 'linear-gradient(180deg, #92400E 0%, #78350F 100%)',
      alerta: false,
    },
    {
      rotulo: 'QUA',
      inicio: 226,
      x: MED_LEFT + MED_W * 0.79,
      y: MED_TOP + 22,
      rotate: 14,
      corBorda: '#EF4444',
      corTexto: '#FFFFFF',
      corFundo: 'linear-gradient(180deg, #EF4444 0%, #B91C1C 100%)',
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
            <TextoThumbnail texto="A ESTIMATIVA" fontSize={100} />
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
          <TextoThumbnail
            texto="DE UM DIA PRO OUTRO"
            fontSize={52}
            gradiente="linear-gradient(180deg, #F8FAFC 0%, #CBD5E1 100%)"
          />
        </div>
      </div>

      {/* Sombra de contato suave sob o medidor */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: MED_TOP + MED_H - 18,
          width: 780,
          height: 36,
          borderRadius: '50%',
          transform: 'translateX(-50%)',
          opacity: reveal * 0.75,
          background:
            'radial-gradient(ellipse at center, rgba(0, 0, 0, 0.7) 0%, transparent 74%)',
          pointerEvents: 'none',
        }}
      />

      {/* Medidor PNG (920 px) com reveal esquerda->direita via clipPath + brilho deslizante */}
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
            filter: 'drop-shadow(0 16px 26px rgba(0, 0, 0, 0.65))',
          }}
        />
        {/* Brilho especular deslizando sobre o arco após revelação */}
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

      {/* Tags SEG (190), TER (208), QUA (226) com 44 px */}
      {tags.map((tag) => {
        if (frame < tag.inicio) return null;
        const p = progressoComOvershoot(frame, tag.inicio, 8, 0.08);
        const dropY = interpolate(p, [0, 1, 1.08], [-90, 0, 10], CLAMP);
        const scaleTag = interpolate(p, [0, 1, 1.08], [0.85, 1, 1.08], CLAMP);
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
                  top: tag.y + 8,
                  width: 240,
                  height: 240,
                  borderRadius: '50%',
                  transform: `translate(-50%, -50%) scale(${0.95 + pulsoHalo * 0.16})`,
                  opacity: opTag * pulsoHalo,
                  background:
                    'radial-gradient(circle, rgba(239, 68, 68, 0.56) 0%, rgba(239, 68, 68, 0.18) 52%, transparent 74%)',
                  pointerEvents: 'none',
                }}
              />
            ) : null}
            <div
              style={{
                position: 'absolute',
                left: tag.x,
                top: tag.y,
                opacity: opTag,
                transform: `translate(-50%, -50%) translateY(${dropY}px) rotate(${tag.rotate}deg) scale(${scaleTag * pulsoAlerta})`,
                transformOrigin: '50% 100%',
                zIndex: tag.alerta ? 5 : 3,
              }}
            >
              <div
                style={{
                  padding: '8px 24px 10px',
                  borderRadius: 16,
                  background: tag.corFundo,
                  border: `2.5px solid ${tag.corBorda}`,
                  boxShadow: tag.alerta
                    ? '0 0 32px rgba(239, 68, 68, 0.68), 0 12px 24px rgba(0, 0, 0, 0.55)'
                    : '0 10px 22px rgba(0, 0, 0, 0.52)',
                  color: tag.corTexto,
                  fontFamily: FONT_ANTON,
                  fontSize: 44,
                  lineHeight: 1,
                  letterSpacing: 1.5,
                  whiteSpace: 'nowrap',
                }}
              >
                {tag.rotulo}
              </div>
              {/* Haste apontando para o arco */}
              <div
                style={{
                  width: 4,
                  height: 36,
                  margin: '0 auto',
                  backgroundColor: tag.corBorda,
                  borderRadius: 999,
                  boxShadow: `0 0 10px ${tag.corBorda}`,
                }}
              />
              <div
                style={{
                  width: 14,
                  height: 14,
                  margin: '-5px auto 0',
                  borderRadius: '50%',
                  backgroundColor: '#FFFFFF',
                  border: `3px solid ${tag.corBorda}`,
                  boxShadow: `0 0 12px ${tag.corBorda}`,
                }}
              />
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

const Cena4Colheres: React.FC<{frame: number}> = ({frame}) => {
  // Frames 258..264: "HOJE CHEIA" entra (overshoot 7%)
  const pTitulo1 = progressoComOvershoot(frame, 258, 6, 0.07);
  const t1X = interpolate(pTitulo1, [0, 1, 1.07], [-340, 0, 22], CLAMP);
  const t1Op = interpolate(frame, [258, 260], [0, 1], CLAMP);

  // Frames 292..298: "AMANHÃ RASA" ("RASA" na caixa vermelha) entra (overshoot 7%)
  const pTitulo2 = progressoComOvershoot(frame, 292, 6, 0.07);
  const t2X = interpolate(pTitulo2, [0, 1, 1.07], [340, 0, -22], CLAMP);
  const t2Op = interpolate(frame, [292, 294], [0, 1], CLAMP);

  // Colher cheia: desliza da esquerda (frames 258..270) com rastro suave
  const calcColherCheiaX = (f: number): number => {
    const p = progressoComOvershoot(f, 258, 12, 0.07);
    return interpolate(p, [0, 1, 1.07], [-480, 0, 28], CLAMP);
  };
  const cheiaX = calcColherCheiaX(frame);
  const cheiaOp = interpolate(frame, [258, 261], [0, 1], CLAMP);
  const floatCheia = Math.sin((frame - 258) * 0.11) * 4;

  // Frame 276: destaque / assentamento do pó na colher cheia
  const assentaPo =
    frame >= 276
      ? interpolate(frame, [276, 279, 284], [0, 7, 0], CLAMP)
      : 0;
  const brilhoPo =
    frame >= 276
      ? interpolate(frame, [276, 280, 290], [0, 1, 0.15], CLAMP)
      : 0;

  // Colher rasa: desliza da direita (frames 294..306) com rastro suave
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

  // Frame 322 (PICO 3): "≠" vermelho (150 px) bate no centro + pulsa até o final
  const neVisivel = frame >= 322;
  const pNe = progressoComOvershoot(frame, 322, 6, 0.08);
  const neEntradaScale = neVisivel
    ? interpolate(pNe, [0, 1, 1.08], [1.9, 1, 1.08], CLAMP)
    : 0;
  const nePulso =
    frame >= 328 ? 1 + Math.sin((frame - 328) * 0.24) * 0.055 : 1;
  const neOp = interpolate(frame, [322, 324], [0, 1], CLAMP);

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
          top: 270,
          width: LARGURA,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 12,
          fontFamily: FONT_ANTON,
          lineHeight: 0.96,
        }}
      >
        <div
          style={{
            fontSize: 100,
            opacity: t1Op,
            transform: `translateX(${t1X}px)`,
          }}
        >
          <TextoThumbnail texto="HOJE CHEIA" fontSize={100} />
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
          <TextoThumbnail texto="AMANHÃ" fontSize={100} />
          <CaixaVermelha texto="RASA" fontSize={100} padding="6px 26px 10px" />
        </div>
      </div>

      {/* Colher CHEIA (esquerda, 440 px, espelhada p/ o cabo inteiro ir p/ cima-esquerda sem corte) */}
      <div
        style={{
          position: 'absolute',
          left: 42,
          top: 508,
          width: LARGURA_COLHER,
          height: ALT_COLHER_CHEIA,
          overflow: 'visible',
        }}
      >
        {/* Rastro suave durante o deslize (frames 258..272) */}
        {frame >= 258 && frame <= 272
          ? [2, 4].map((lag, i) => (
              <div
                key={`trail-cheia-${lag}`}
                style={{
                  position: 'absolute',
                  inset: 0,
                  overflow: 'visible',
                  opacity: (i === 0 ? 0.24 : 0.11) * interpolate(frame, [268, 272], [1, 0], CLAMP),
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
          {/* Sombra de contato */}
          <div
            style={{
              position: 'absolute',
              left: '26%',
              top: '86%',
              width: '66%',
              height: 30,
              borderRadius: '50%',
              background:
                'radial-gradient(ellipse at center, rgba(0, 0, 0, 0.65) 0%, transparent 74%)',
            }}
          />
          {/* Destaque radial no pó branco (frame 276) */}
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
                  'radial-gradient(circle, rgba(255, 255, 255, 0.55) 0%, rgba(56, 189, 248, 0.18) 48%, transparent 76%)',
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
              filter: 'drop-shadow(0 18px 26px rgba(0, 0, 0, 0.65))',
            }}
          />
        </div>
      </div>

      {/* Colher RASA (direita, 440 px, cabo inteiro indo p/ cima-direita sem corte) */}
      <div
        style={{
          position: 'absolute',
          left: 598,
          top: 494,
          width: LARGURA_COLHER,
          height: ALT_COLHER_RASA,
          overflow: 'visible',
        }}
      >
        {/* Rastro suave durante o deslize (frames 294..308) */}
        {frame >= 294 && frame <= 308
          ? [2, 4].map((lag, i) => (
              <div
                key={`trail-rasa-${lag}`}
                style={{
                  position: 'absolute',
                  inset: 0,
                  overflow: 'visible',
                  opacity: (i === 0 ? 0.24 : 0.11) * interpolate(frame, [304, 308], [1, 0], CLAMP),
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
          {/* Sombra de contato */}
          <div
            style={{
              position: 'absolute',
              left: '8%',
              top: '86%',
              width: '66%',
              height: 30,
              borderRadius: '50%',
              background:
                'radial-gradient(ellipse at center, rgba(0, 0, 0, 0.65) 0%, transparent 74%)',
            }}
          />
          <Img
            src={staticFile('assets/balanca/colher_rasa.png')}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              filter: 'drop-shadow(0 18px 26px rgba(0, 0, 0, 0.65))',
            }}
          />
        </div>
      </div>

      {/* Tags CHEIA e RASA: 44 px dentro de y=820..888 */}
      <div
        style={{
          position: 'absolute',
          left: 300,
          top: 822,
          transform: `translate(-50%, ${tagCheiaY}px)`,
          opacity: tagCheiaOp,
          padding: '8px 26px 10px',
          borderRadius: 999,
          backgroundColor: 'rgba(8, 15, 30, 0.90)',
          border: '2px solid rgba(56, 189, 248, 0.72)',
          boxShadow: '0 8px 20px rgba(0, 0, 0, 0.45)',
          color: '#7DD3FC',
          fontFamily: FONT_ANTON,
          fontSize: 44,
          lineHeight: 1,
          letterSpacing: 2,
        }}
      >
        CHEIA
      </div>
      <div
        style={{
          position: 'absolute',
          left: 780,
          top: 822,
          transform: `translate(-50%, ${tagRasaY}px)`,
          opacity: tagRasaOp,
          padding: '8px 26px 10px',
          borderRadius: 999,
          backgroundColor: 'rgba(30, 10, 14, 0.90)',
          border: '2px solid rgba(239, 68, 68, 0.78)',
          boxShadow: '0 8px 20px rgba(0, 0, 0, 0.45)',
          color: '#FCA5A5',
          fontFamily: FONT_ANTON,
          fontSize: 44,
          lineHeight: 1,
          letterSpacing: 2,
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
              top: 590,
              width: 240,
              height: 240,
              borderRadius: '50%',
              transform: `translate(-50%, -50%) scale(${nePulso})`,
              opacity: neOp * 0.85,
              background:
                'radial-gradient(circle, rgba(239, 68, 68, 0.36) 0%, rgba(239, 68, 68, 0.12) 48%, transparent 74%)',
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 540,
              top: 590,
              width: 150,
              height: 150,
              opacity: neOp,
              transform: `translate(-50%, -50%) scale(${neEntradaScale * nePulso})`,
              transformOrigin: '50% 50%',
              filter:
                'drop-shadow(0 12px 24px rgba(0, 0, 0, 0.72)) drop-shadow(0 0 22px rgba(239, 68, 68, 0.52))',
              zIndex: 6,
            }}
          >
            <svg width={150} height={150} viewBox="0 0 150 150" fill="none">
              <defs>
                <linearGradient
                  id="ne-v5-grad"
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
              {/* Extrusão 3D limpa */}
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
              {/* Corpo principal */}
              <rect
                x="20"
                y="44"
                width="110"
                height="20"
                rx="8"
                fill="url(#ne-v5-grad)"
              />
              <rect
                x="20"
                y="86"
                width="110"
                height="20"
                rx="8"
                fill="url(#ne-v5-grad)"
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
                stroke="url(#ne-v5-grad)"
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
// BARRA RAIO-X NA LINHA 50/50 (PÍLULA ESCURA + TEXTO >= 30 PX)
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
      {/* Progresso contínuo */}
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

      {/* Pílula escura com texto >= 30 px */}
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
        <span>
          RAIO-X | {pctTexto}%
        </span>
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

      {/* Vinheta sutil de topo na metade inferior */}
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

const FlashOverlay: React.FC<{frame: number}> = ({frame}) => {
  // Frame 0..1: flash branco de 2 frames
  const flash0 =
    frame >= 0 && frame <= 1 ? (frame === 0 ? 0.42 : 0.20) : 0;
  // Frame 52..55: flash no PICO 1
  const flash52 =
    frame >= 52 && frame <= 55
      ? interpolate(frame, [52, 53, 55], [0.46, 0.22, 0], CLAMP)
      : 0;
  // Frame 68..72: flash rápido de corte para Cena 2
  const flash68 =
    frame >= 68 && frame <= 72
      ? interpolate(frame, [68, 70, 72], [0, 0.34, 0], CLAMP)
      : 0;
  // Frame 226..229: flash vermelho no PICO 2
  const flash226 =
    frame >= 226 && frame <= 229
      ? interpolate(frame, [226, 227, 229], [0.38, 0.18, 0], CLAMP)
      : 0;
  // Frame 322..325: flash vermelho no PICO 3
  const flash322 =
    frame >= 322 && frame <= 325
      ? interpolate(frame, [322, 323, 325], [0.42, 0.2, 0], CLAMP)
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
// COMPOSIÇÃO PRINCIPAL — 11,5s | 345 frames | 30 fps
// ============================================================================

export const TesteStoryboardBalancaV5: React.FC = () => {
  const frame = useCurrentFrame();
  const shake = calcularShakePicos(frame);

  // Ticks baixinhos do display (frames 4..48, acompanhando desaceleração)
  const ticksDisplay = [4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 45];

  return (
    <AbsoluteFill style={{backgroundColor: '#0A0F1A', overflow: 'hidden'}}>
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
        {/* Metade Superior Dark Studio (y = 0..960) */}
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
          <PalcoDarkStudio
            frame={frame}
            modo={frame < 72 ? 'gancho_quente' : 'studio_frio'}
            holofoteY={frame < 156 ? 70 : frame < 258 ? 72 : 68}
          />
          {frame < 72 ? <Cena1Gancho frame={frame} /> : null}
          {frame >= 72 && frame < 156 ? <Cena2Olho frame={frame} /> : null}
          {frame >= 156 && frame < 258 ? <Cena3Medidor frame={frame} /> : null}
          {frame >= 258 ? <Cena4Colheres frame={frame} /> : null}
          <FlashOverlay frame={frame} />
        </div>

        {/* Metade Inferior Intacta (y = 960..1920) */}
        <MetadeInferior frame={frame} />

        {/* Barra RAIO-X na linha 50/50 */}
        <BarraRaioX5050 frame={frame} />
      </div>

      {/* ÁUDIO CC0 LOCAL (public/sfx_banco/) */}
      {/* Ticks contínuos baixinhos durante giro do display (frames 0..52) */}
      {ticksDisplay.map((fTick) => (
        <Sequence key={`spin-tick-${fTick}`} from={fTick} durationInFrames={5}>
          <Audio src={staticFile('sfx_banco/08_tique_medidor.mp3')} volume={0.1} />
        </Sequence>
      ))}

      {/* 14 eventos exatos (intervalo mínimo >= 8 frames entre si) */}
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
