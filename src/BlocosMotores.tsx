import React from 'react';
import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {
  Fase3Context,
  fatorEscalaFase3,
  resolverFramePalavraFase3,
  usarFrameCenaFase3,
} from './fase3/contexto';
import type {MotorPreset} from './presets_motores';
import {useMotionPersonality} from './motion-personality';
import {
  SAFE_ZONE_CARRINHO,
  SAFE_ZONE_FULL,
  SAFE_ZONE_SPLIT,
  SAFE_ZONE_TOPO,
} from './safe-zones';
import {
  AMBAR_ATENCAO,
  AZUL_BRILHO,
  AZUL_LUZ,
  AZUL_TECNICO,
  BG_LAB,
  BORDA_CARD,
  cicloFrame,
  clampEaseExpo,
  clampEaseOut,
  clampOpt,
  CONTEXTO,
  CRUZETA_LAB,
  E_EXPO,
  E_OUT,
  FOCO,
  INATIVO,
  INK_ESCURO,
  INK_MUTED,
  LARANJA_VIBRANTE,
  MALHA_LAB,
  pulso,
  T_BRILHO,
  T_CAMERA,
  T_CARIMBO,
  T_FOCO,
  T_POP,
  T_RISCO,
  VERDE_APROVADO,
  VERMELHO_ALERTA,
  VERMELHO_ERRO,
} from './tokens';
import type {
  AlertaEditorialDados,
  AncoraPrecoDados,
  BarraQuebradaDados,
  CadeiaAtravessadorDados,
  ChecklistAtritoDados,
  ComparativoDuploDados,
  CurvaBezierImpactoDados,
  FechamentoCTADados,
  FundoTema,
  GradeSemanalCarimboDados,
  ImpactoDuploDados,
  ListaBlurDados,
  MicroBeatsSequenciaDados,
  NumeroComBarraDados,
  OsciladorNivelDados,
  PrecisaoAnelDados,
  ViradaProdutoDados,
} from './types';

import {
  PALCO_WIDTH,
  PALCO_FULL_HEIGHT,
  PALCO_FPS,
  STAGE_BLOCK_HEIGHT,
} from './safe-zones';

// Aliases para compatibilidade com código existente (valores inalterados)
export const MOTOR_WIDTH = PALCO_WIDTH;
export const MOTOR_FULL_WIDTH = PALCO_WIDTH;
export const MOTOR_FULL_HEIGHT = PALCO_FULL_HEIGHT;
export const MOTOR_FPS = PALCO_FPS;
export const MOTOR_HEIGHT = STAGE_BLOCK_HEIGHT;

export type LayoutPalcoModo = 'split' | 'full' | 'topo_sobre_take';

export const LayoutPalcoContext = React.createContext<LayoutPalcoModo>('split');

/**
 * V4: cabeçalho discreto do card de vidro escuro. null = bloco sem envelope
 * (usado apenas nos beats de produto limpo, onde o card não deve existir).
 */
export const CartaoHeaderContext = React.createContext<string | null>(null);

/**
 * Eixo único da Safe Zone (V5): left 44px / right 155px em 1080px.
 * Legenda superior, elementos centrais e pílula inferior usam a MESMA largura.
 */
export const SAFE_ZONE = SAFE_ZONE_SPLIT;

/** Palco Fase 3: espelha o card centralizado (160..920) com 8px de respiro interno. */
const SAFE_ZONE_FASE3 = {left: 168, top: 224, width: 744, height: 520} as const;

const usoFase3 = (): React.ContextType<typeof Fase3Context> =>
  React.useContext(Fase3Context);

export const FONT_PRIMARY = "'Inter', 'Montserrat', 'Segoe UI', Arial, sans-serif";

/**
 * Palco Claro Técnico do Laboratório Vivo: malha fina, cruzetas discretas e
 * marca d'água tipográfica gigante em opacidade ~0.045. Sem blur, sem aleatoriedade.
 */
export const PalcoLab: React.FC = () => {
  const frame = useCurrentFrame();
  const desloc = interpolate(frame, [0, 300], [0, -14], clampOpt);
  const cruzetas: React.ReactNode[] = [];
  for (let y = 58; y < 1960; y += 196) {
    for (let x = 66; x < 1080; x += 196) {
      cruzetas.push(
        <span
          key={`x-${x}-y-${y}`}
          style={{
            position: 'absolute',
            left: x,
            top: y,
            color: CRUZETA_LAB,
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
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: BG_LAB,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: -32,
          backgroundImage: `linear-gradient(${MALHA_LAB} 1px, transparent 1px), linear-gradient(90deg, ${MALHA_LAB} 1px, transparent 1px)`,
          backgroundSize: '44px 44px',
          transform: `translate(${desloc}px, ${desloc * -0.6}px)`,
        }}
      />
      <div style={{position: 'absolute', inset: 0, fontFamily: FONT_PRIMARY}}>{cruzetas}</div>
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '28%',
          transform: 'translate(-50%, -50%)',
          color: INK_ESCURO,
          opacity: 0.045,
          fontSize: 196,
          fontWeight: 900,
          letterSpacing: -8,
          whiteSpace: 'nowrap',
          fontFamily: FONT_PRIMARY,
        }}
      >
        TESTE REAL
      </div>
    </div>
  );
};

const FILM_GRAIN_SVG = encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='128' height='128'>" +
    "<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='2' stitchTiles='stitch'/></filter>" +
    "<rect width='128' height='128' filter='url(%23n)' opacity='1'/>" +
    '</svg>',
);

const useEntrada = (delay = 0, preset: MotorPreset) => {
  const ctxF3 = usoFase3();
  // Fase 3: entrada alinhada ao início REAL da cena (overlap descontado).
  const frame = usarFrameCenaFase3();
  const {fps} = useVideoConfig();
  const personality = useMotionPersonality();
  // Fase 3: o relógio interno acompanha a entrada do card. Sem isso, o card
  // aparecia vazio no overlap (LAB 03->04 e LAB 08->09) enquanto o conteúdo
  // ainda estava em opacidade zero. Aqui ele já nasce desenhando.
  const atraso = ctxF3.ativo ? Math.min(delay, 2) : delay;
  const f = ctxF3.ativo
    ? Math.max(0, frame + ctxF3.overlapIn - atraso)
    : Math.max(0, frame - atraso);
  const vel = ctxF3.ativo ? 3 : Math.max(1, personality.entryFrames);
  const s = spring({frame: f, fps, config: personality.spring.entry});
  const op = interpolate(f, [0, vel], [0, 1], clampOpt);
  return {s, op, frame};
};

const coresPorFundo = (fundo: FundoTema, preset: MotorPreset) => {
  const escuro = fundo === 'escuro';
  return {
    escuro,
    bg: escuro ? preset.paleta.fundoEscuro : preset.paleta.fundoClaro,
    texto: escuro ? preset.paleta.textoSobreEscuro : preset.paleta.textoSobreClaro,
    suave: escuro ? preset.paleta.textoSuaveEscuro : preset.paleta.textoSuaveClaro,
    borda: escuro ? preset.paleta.bordaEscuro : preset.paleta.bordaClaro,
    superficie: escuro ? 'rgba(255, 255, 255, 0.06)' : 'rgba(255, 255, 255, 0.94)',
  };
};

/** Fundo vivo com luz radial/volumétrica animada e grade arquitetônica em parallax. */
export const FundoCena: React.FC<{
  fundo: FundoTema;
  preset: MotorPreset;
  tomLuz?: 'neutro' | 'alerta' | 'produto' | 'primaria';
}> = ({fundo, preset, tomLuz = 'neutro'}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const {escuro, bg} = coresPorFundo(fundo, preset);

  const corGlow =
    tomLuz === 'alerta'
      ? preset.paleta.alerta
      : tomLuz === 'produto'
        ? preset.paleta.produto
        : tomLuz === 'primaria'
          ? preset.paleta.primaria
          : preset.paleta.produto;

  const prog = durationInFrames > 1 ? frame / durationInFrames : 0;
  const luzX = interpolate(prog, [0, 0.5, 1], [43, 49, 43], clampOpt);
  const luzY = interpolate(prog, [0, 0.5, 1], [48, 44, 48], clampOpt);
  const gridShiftX = interpolate(frame, [0, durationInFrames], [0, -18], clampOpt);
  const gridShiftY = interpolate(frame, [0, durationInFrames], [0, -12], clampOpt);

  const brilho = escuro
    ? `radial-gradient(circle at ${luzX}% ${luzY}%, ${corGlow}2E 0%, ${corGlow}0D 38%, transparent 72%)`
    : `radial-gradient(circle at ${luzX}% ${luzY}%, ${corGlow}1E 0%, rgba(255,255,255,0.75) 55%, transparent 78%)`;

  const corGrade = escuro ? 'rgba(255, 255, 255, 0.032)' : 'rgba(17, 24, 39, 0.032)';

  return (
    <div style={{position: 'absolute', inset: 0, backgroundColor: bg, overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          inset: -40,
          backgroundImage: `linear-gradient(${corGrade} 1px, transparent 1px), linear-gradient(90deg, ${corGrade} 1px, transparent 1px)`,
          backgroundSize: '56px 56px',
          transform: `translate(${gridShiftX}px, ${gridShiftY}px)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: brilho,
        }}
      />
    </div>
  );
};

/** Camada de cinema global: textura de film grain sutil (opacity 0.04) e vinheta suave. */
export const CinemaOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const offsetX = (frame * 37) % 128;
  const offsetY = (frame * 53) % 128;

  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at 46% 52%, transparent 68%, rgba(15, 23, 42, 0.055) 100%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.022,
          backgroundImage: `url("data:image/svg+xml,${FILM_GRAIN_SVG}")`,
          backgroundRepeat: 'repeat',
          backgroundPosition: `${offsetX}px ${offsetY}px`,
          mixBlendMode: 'multiply',
        }}
      />
    </div>
  );
};

/**
 * V5: elementos SOLTOS diretamente sobre a malha clara BG_LAB.
 * Sem card único engessado — moldura/card só onde faz sentido real (visor 1g).
 * Câmera e entrada usam apenas interpolate/Easing com clamp e spring determinístico.
 */
export const SafeBox: React.FC<{
  children: React.ReactNode;
  direcaoParallax?: 1 | -1;
  /** Libera o container interno contra cortes (olhômetro sem corte). */
  semCorte?: boolean;
}> = ({children, direcaoParallax = 1, semCorte = false}) => {
  const frame = useCurrentFrame();
  const frameCenaF3 = usarFrameCenaFase3();
  const ctxF3 = usoFase3();
  const {fps} = useVideoConfig();
  const modo = React.useContext(LayoutPalcoContext);
  const personality = useMotionPersonality();

  // Micro-inclinação 3D determinística por frame (somente Fase 3).
  const tiltXF3 = ctxF3.ativo
    ? interpolate(cicloFrame(frameCenaF3, 168), [0, 0.5, 1], [1.4, -1.2, 1.4], clampOpt)
    : 0;
  const tiltYF3 = ctxF3.ativo
    ? interpolate(cicloFrame(frameCenaF3, 214), [0, 0.5, 1], [-1.8, 1.6, -1.8], clampOpt)
    : 0;

  // Câmera assenta em T_CAMERA frames e congela (clamp nas duas pontas).
  const cam = interpolate(
    frame,
    [0, personality.camera.frames],
    [0, 1],
    clampEaseExpo,
  );
  const camX = interpolate(
    cam,
    [0, 1],
    [-personality.camera.travelX * direcaoParallax, personality.camera.travelX * direcaoParallax],
    clampOpt,
  );
  const camY = interpolate(
    cam,
    [0, 1],
    [personality.camera.travelY, -personality.camera.travelY],
    clampOpt,
  );
  const escalaCam = 1 + cam * personality.camera.scale;

  const entrada = spring({frame, fps, config: personality.spring.card});
  const escalaEntrada = 0.97 + entrada * 0.03;

  const zona = ctxF3.ativo
    ? SAFE_ZONE_FASE3
    : modo === 'full'
      ? SAFE_ZONE_FULL
      : modo === 'topo_sobre_take'
        ? SAFE_ZONE_TOPO
        : SAFE_ZONE;
  const escalaBase = 1.0;

  return (
    <div
      style={{
        position: 'absolute',
        left: zona.left,
        top: zona.top,
        width: zona.width,
        height: zona.height,
        overflow: semCorte ? 'visible' : 'hidden',
        boxSizing: 'border-box',
        fontFamily: personality.typography.fontFamily,
        transform: ctxF3.ativo
          ? `rotateX(${tiltXF3}deg) rotateY(${tiltYF3}deg)`
          : undefined,
        transformStyle: ctxF3.ativo ? 'preserve-3d' : undefined,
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
          gap: 14,
          boxSizing: 'border-box',
          transform: `translate(${camX}px, ${camY}px) scale(${
            escalaCam * escalaEntrada * escalaBase
          })`,
        }}
      >
        {children}
      </div>
    </div>
  );
};

/** Ícone geométrico limpo 2px — Alerta minimalista */
const IconeAlerta2px: React.FC<{cor: string; size?: number}> = ({cor, size = 38}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M12 3.5L21 19.5H3L12 3.5Z"
      stroke={cor}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <line x1="12" y1="9.5" x2="12" y2="14" stroke={cor} strokeWidth={2} strokeLinecap="round" />
    <circle cx="12" cy="17" r="1" fill={cor} />
  </svg>
);

/** Ícone geométrico limpo 2px — Check ou X */
const IconeStatus2px: React.FC<{tipo: 'erro' | 'solucao'; cor: string; size?: number}> = ({
  tipo,
  cor,
  size = 24,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    {tipo === 'solucao' ? (
      <path
        d="M5 12.5L9.5 17L19 7.5"
        stroke={cor}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ) : (
      <>
        <line x1="6.5" y1="6.5" x2="17.5" y2="17.5" stroke={cor} strokeWidth={2.4} strokeLinecap="round" />
        <line x1="17.5" y1="6.5" x2="6.5" y2="17.5" stroke={cor} strokeWidth={2.4} strokeLinecap="round" />
      </>
    )}
  </svg>
);

/** Beat 1: Alerta editorial seco + selo pulsante */
export const BlocoAlertaEditorial: React.FC<{
  dados: AlertaEditorialDados;
  fundo: FundoTema;
  preset: MotorPreset;
}> = ({dados, fundo, preset}) => {
  const {suave, borda} = coresPorFundo(fundo, preset);
  const personality = useMotionPersonality();
  const ctxF3 = usoFase3();
  const {s: s1, op: op1, frame} = useEntrada(0, preset);
  const {s: s2, op: op2} = useEntrada(T_POP, preset);

  const corSelo =
    dados.corDestaque === 'solucao'
      ? preset.paleta.solucao
      : dados.corDestaque === 'primaria'
        ? preset.paleta.primaria
        : preset.paleta.alerta;

  const pulse = pulso(frame, 22, 1, 1.035);
  const linhaLargura = interpolate(frame, [0, T_CAMERA], [0, 160], clampEaseOut);
  const entradaPilula = interpolate(frame, [T_POP, T_POP + T_BRILHO], [0, 1], clampEaseExpo);

  return (
    <SafeBox direcaoParallax={1}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '10px 22px',
          borderRadius: personality.container.pillRadius,
          border: `1.5px solid ${borda}`,
          backgroundColor: fundo === 'escuro' ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.8)',
          opacity: op1,
          transform: `translateY(${(1 - s1) * 14}px)`,
        }}
      >
        <IconeAlerta2px cor={corSelo} size={26} />
        <span
          style={{
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: 2.2,
            textTransform: 'uppercase',
            color: suave,
          }}
        >
          {dados.etiqueta ?? 'ATENÇÃO NA ROTINA'}
        </span>
      </div>

      <div
        style={{
          marginTop: 22,
          width: linhaLargura,
          height: 2,
          backgroundColor: corSelo,
          borderRadius: 2,
        }}
      />

      {/* Tipografia de hook: UM [ERRO SILENCIOSO] */}
      <div
        style={{
          marginTop: 18,
          fontSize: 24,
          fontWeight: 800,
          letterSpacing: 4,
          color: suave,
          textTransform: 'uppercase',
          textAlign: 'center',
          opacity: op1,
        }}
      >
        UM
      </div>
      <div
        style={{
          marginTop: 8,
          backgroundColor: corSelo,
          color: '#FFFFFF',
          fontSize: fatorEscalaFase3(ctxF3, 60),
          fontWeight: 900,
          lineHeight: 1,
          letterSpacing: -1.4,
          textAlign: 'center',
          textTransform: 'uppercase',
          padding: '18px 28px',
          borderRadius: personality.container.cardRadius,
          boxShadow: `0 18px 44px ${corSelo}66`,
          opacity: op1,
          transform: `scale(${0.92 + entradaPilula * 0.08})`,
        }}
      >
        {dados.tituloPrincipal}
      </div>

      <div
        style={{
          marginTop: 24,
          backgroundColor: corSelo,
          color: '#FFFFFF',
          fontSize: fatorEscalaFase3(ctxF3, 32),
          fontWeight: 900,
          letterSpacing: 0.8,
          textTransform: 'uppercase',
          padding: '16px 36px',
          borderRadius: personality.container.pillRadius,
          boxShadow: `0 16px 38px ${corSelo}4D`,
          opacity: op2,
          transform: `scale(${(0.88 + s2 * 0.12) * pulse})`,
        }}
      >
        {dados.seloPulsante}
      </div>
    </SafeBox>
  );
};

/** Beat 2: Barra de resultado cheia quebrando/caindo pela metade com -50% gigante */
export const BlocoBarraQuebrada: React.FC<{
  dados: BarraQuebradaDados;
  fundo: FundoTema;
  preset: MotorPreset;
}> = ({dados, fundo, preset}) => {
  const {texto, suave, borda} = coresPorFundo(fundo, preset);
  const personality = useMotionPersonality();
  const ctxF3 = usoFase3();
  const {s, op, frame} = useEntrada(0, preset);

  // Fase 3: quebra e preenchimento travados na palavra real "metade".
  const frameQuebra = resolverFramePalavraFase3(ctxF3, 'metade', 16);
  const dominioPreenchimento = [0, Math.max(1, frameQuebra)] as const;
  const fillProg = ctxF3.ativo
    ? interpolate(frame, dominioPreenchimento, [0, 1], {...clampOpt, easing: Easing.linear})
    : interpolate(frame, [0, 12], [0, 1], clampEaseExpo);
  const quebra = interpolate(frame, [frameQuebra, frameQuebra + T_POP], [0, 1], clampEaseOut);

  const numMatch = ctxF3.ativo
    ? Math.round(interpolate(frame, dominioPreenchimento, [0, 50], {...clampOpt, easing: Easing.linear}))
    : Math.round(interpolate(frame, [8, 28], [0, 50], clampEaseOut));
  const corAlerta = preset.paleta.alerta;
  const dropY = quebra * 42 + pulso(frame, 52, 0, 3);
  const rotDeg = quebra * 8.5;
  const opacityDireita = interpolate(quebra, [0, 1], [0.95, 0.28], clampOpt);

  // Regra de vida: nova novidade visual a cada ~1s após o pouso do número.
  const subtituloOp = interpolate(frame, [34, 34 + T_FOCO], [0, FOCO], clampEaseExpo);
  const chipOp = interpolate(frame, [64, 64 + T_FOCO], [0, FOCO], clampEaseExpo);
  const pulsoNumero = pulso(frame, 40, 1, 1.025);

  return (
    <SafeBox direcaoParallax={-1}>
      <div
        style={{
          fontSize: 176,
          fontWeight: preset.pesoTipografico.numero,
          lineHeight: 0.9,
          letterSpacing: -6,
          color: corAlerta,
          fontVariantNumeric: 'tabular-nums',
          opacity: op,
          transform: `scale(${(0.86 + s * 0.14) * pulsoNumero})`,
          textShadow: `0 16px 46px ${corAlerta}55`,
        }}
      >
        {frame >= frameQuebra ? dados.numeroGigante : `-${numMatch}%`}
      </div>

      <div style={{marginTop: 26, width: '100%', maxWidth: 740}}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: 1.6,
            textTransform: 'uppercase',
            color: suave,
            marginBottom: 12,
          }}
        >
          <span
            style={
              ctxF3.cinema3D
                ? {paddingLeft: 24, fontSize: 17, letterSpacing: 1}
                : undefined
            }
          >
            {dados.etiquetaBarra}
          </span>
          <span style={{color: corAlerta}}>METADE PERDIDA</span>
        </div>

        <div style={{position: 'relative', height: 24, width: '100%', display: 'flex', gap: 6}}>
          {/* Metade esquerda intacta */}
          <div
            style={{
              width: `${50 * Math.min(1, fillProg * 2)}%`,
              height: '100%',
              borderRadius: `${personality.container.barRadius}px 4px 4px ${personality.container.barRadius}px`,
              background: `linear-gradient(90deg, ${preset.paleta.produto} 0%, ${preset.paleta.primaria} 100%)`,
              border: `1.5px solid ${borda}`,
            }}
          />
          {/* Metade direita que estala e cai */}
          {fillProg > 0.48 ? (
            <div
              style={{
                width: `${50 * interpolate(fillProg, [0.48, 1], [0, 1], clampOpt)}%`,
                height: '100%',
                borderRadius: `4px ${personality.container.barRadius}px ${personality.container.barRadius}px 4px`,
                backgroundColor: corAlerta,
                opacity: opacityDireita,
                transformOrigin: 'left top',
                transform: `translateY(${dropY}px) rotate(${rotDeg}deg)`,
                border: `1.5px solid ${corAlerta}`,
              }}
            />
          ) : null}
        </div>
      </div>

      <div
        style={{
          marginTop: 54,
          color: texto,
          fontSize: 34,
          fontWeight: 800,
          lineHeight: 1.18,
          textAlign: 'center',
          maxWidth: 740,
          opacity: subtituloOp,
        }}
      >
        {dados.subtitulo}
      </div>

      <div
        style={{
          marginTop: 20,
          padding: '10px 26px',
          borderRadius: 999,
          border: `1.5px solid ${corAlerta}`,
          backgroundColor: `${corAlerta}1A`,
          color: corAlerta,
          fontSize: 22,
          fontWeight: 900,
          letterSpacing: 1.4,
          textTransform: 'uppercase',
          opacity: chipOp,
        }}
      >
        DESVIO ACUMULADO · ±45%
      </div>
    </SafeBox>
  );
};

/** Beat 3: medidor/termômetro vivo (verde → âmbar → vermelho) solto na malha. */
export const BlocoOsciladorNivel: React.FC<{
  dados: OsciladorNivelDados;
  fundo: FundoTema;
  preset: MotorPreset;
}> = ({dados, fundo, preset}) => {
  const {texto, suave, borda} = coresPorFundo(fundo, preset);
  const {op, frame} = useEntrada(0, preset);

  // Oscilação determinística fora do centro: nunca estabiliza em 0.
  const ida = interpolate(cicloFrame(frame, 84), [0, 0.5, 1], [-1, 1, -1], clampOpt);
  const volta = interpolate(cicloFrame(frame, 31), [0, 0.5, 1], [1, -1, 1], clampOpt);
  const osc = ida * 0.78 + volta * 0.22;
  const gramasDesvio = Math.round(osc * 34);
  const percentual = interpolate(osc, [-1, 1], [16, 84], clampOpt);
  const ponteiroX = interpolate(percentual, [0, 100], [0, 620], clampOpt);
  const corPonteiro =
    percentual < 42 ? VERDE_APROVADO : percentual < 68 ? AMBAR_ATENCAO : VERMELHO_ERRO;

  const entradaGauge = interpolate(frame, [0, T_CAMERA], [0, 1], clampEaseExpo);
  const entradaPilula = interpolate(frame, [0, T_POP], [0, 1], clampEaseExpo);
  const pulsoPonteiro = pulso(frame, 26, 1, 1.12);

  return (
    <SafeBox direcaoParallax={1} semCorte>
      {/* Kicker NO OLHÔMETRO — cor de dados */}
      <div
        style={{
          fontSize: 22,
          fontWeight: 900,
          letterSpacing: 3.2,
          textTransform: 'uppercase',
          color: AZUL_TECNICO,
          marginBottom: 10,
          opacity: op,
          flexShrink: 0,
        }}
      >
        {dados.titulo}
      </div>

      {/* COLHER CHEIA NO PRATO: entra no frame 0, 100% sem corte */}
      <div
        style={{
          backgroundColor: AMBAR_ATENCAO,
          color: '#FFFFFF',
          fontSize: 46,
          fontWeight: 900,
          lineHeight: 1.05,
          letterSpacing: -0.8,
          textTransform: 'uppercase',
          textAlign: 'center',
          padding: '14px 34px',
          borderRadius: 18,
          boxShadow: `0 16px 40px ${AMBAR_ATENCAO}59`,
          opacity: 0.4 + entradaPilula * 0.6,
          transform: `scale(${0.94 + entradaPilula * 0.06})`,
          flexShrink: 0,
        }}
      >
        {dados.rotuloCentro ?? 'COLHER CHEIA NO PRATO'}
      </div>

      {/* Termômetro colorido vivo, solto na malha técnica */}
      <div
        style={{
          position: 'relative',
          width: 680,
          height: 116,
          marginTop: 16,
          opacity: op,
          transform: `scale(${0.95 + entradaGauge * 0.05})`,
          flexShrink: 0,
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 30,
            top: 30,
            width: 620,
            height: 34,
            borderRadius: 999,
            background: `linear-gradient(90deg, ${VERDE_APROVADO} 0%, ${VERDE_APROVADO} 30%, ${AMBAR_ATENCAO} 62%, ${VERMELHO_ERRO} 100%)`,
            border: `2px solid ${borda}`,
            boxShadow: `0 10px 28px ${AMBAR_ATENCAO}33`,
          }}
        />
        {/* Centro ideal (0g) */}
        <div
          style={{
            position: 'absolute',
            left: 30 + 310 - 2,
            top: 18,
            width: 4,
            height: 58,
            borderRadius: 2,
            backgroundColor: '#FFFFFF',
            boxShadow: '0 2px 8px rgba(15,23,42,0.28)',
          }}
        />
        {/* Escala milimetrada */}
        <div
          style={{
            position: 'absolute',
            left: 30,
            top: 72,
            width: 620,
            height: 10,
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(15,23,42,0.28) 0 2px, transparent 2px 31px)',
          }}
        />
        {/* Ponteiro luminoso animado */}
        <div
          style={{
            position: 'absolute',
            left: 30 + ponteiroX - 10,
            top: 14,
            width: 20,
            height: 66,
            borderRadius: 10,
            backgroundColor: '#FFFFFF',
            border: `3px solid ${corPonteiro}`,
            boxShadow: `0 0 18px 5px ${corPonteiro}88, 0 8px 18px rgba(15,23,42,0.22)`,
            transform: `scale(${pulsoPonteiro})`,
          }}
        />
      </div>

      <div
        style={{
          marginTop: 6,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          padding: '10px 26px',
          borderRadius: 999,
          backgroundColor: `${VERMELHO_ERRO}12`,
          border: `2px solid ${VERMELHO_ERRO}`,
          color: VERMELHO_ERRO,
          fontSize: 28,
          fontWeight: 900,
          fontVariantNumeric: 'tabular-nums',
          flexShrink: 0,
        }}
      >
        <span>{dados.desvioLabel ?? 'DESVIO NO OLHO:'}</span>
        <span>{gramasDesvio >= 0 ? `+${gramasDesvio}g` : `${gramasDesvio}g`}</span>
      </div>

      <div
        style={{
          marginTop: 14,
          color: texto,
          fontSize: 28,
          fontWeight: 700,
          textAlign: 'center',
          maxWidth: 720,
          lineHeight: 1.16,
          opacity: FOCO,
          flexShrink: 0,
        }}
      >
        {dados.subtitulo}
      </div>
    </SafeBox>
  );
};

/** Beat 4: Gráfico de curva bezier animado (strokeDashoffset + gradiente + glow) até +45% pulsante */
export const BlocoCurvaBezierImpacto: React.FC<{
  dados: CurvaBezierImpactoDados;
  fundo: FundoTema;
  preset: MotorPreset;
}> = ({dados, fundo, preset}) => {
  const {texto, suave, borda} = coresPorFundo(fundo, preset);
  const ctxF3 = usoFase3();
  const {op, frame} = useEntrada(0, preset);

  // A curva desenha diretamente sobre a malha clara a partir do frame 0.
  const drawProg = ctxF3.ativo
    ? interpolate(frame, [0, 44], [0.04, 1], {...clampOpt, easing: Easing.linear})
    : interpolate(frame, [0, 44], [0.04, 1], clampOpt);
  const pathLen = 780;
  const dashOffset = pathLen * (1 - drawProg);

  const picoAlvo = drawProg >= 0.85;
  const pulse = picoAlvo ? pulso(frame, 26, 1, 1.055) : 1;
  const valorAtual = Math.round(45 * drawProg);

  const corAlerta = VERMELHO_ERRO;

  return (
    <SafeBox direcaoParallax={-1}>
      <div
        style={{
          width: '100%',
          maxWidth: ctxF3.ativo ? '100%' : 760,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          paddingLeft: ctxF3.ativo ? 20 : 0,
          marginBottom: 14,
          opacity: op,
        }}
      >
        <div>
          <div
            style={{
              fontSize: ctxF3.ativo ? 17 : 20,
              fontWeight: 800,
              letterSpacing: 1.6,
              textTransform: 'uppercase',
              color: suave,
            }}
          >
            {dados.etiquetaEixo ?? 'OSCILAÇÃO DE PESO'}
          </div>
          <div
            style={{
              fontSize: ctxF3.ativo ? 24 : 32,
              fontWeight: 900,
              color: texto,
              marginTop: 4,
            }}
          >
            {dados.subtitulo}
          </div>
        </div>

        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6}}>
          {/* Tipografia de hook: ATÉ [+45%] */}
          <div
            style={{
              backgroundColor: corAlerta,
              color: '#FFFFFF',
              fontSize: 22,
              fontWeight: 900,
              letterSpacing: 2.6,
              textTransform: 'uppercase',
              padding: '7px 22px',
              borderRadius: 999,
              boxShadow: `0 10px 26px ${corAlerta}59`,
              opacity: op,
            }}
          >
            ATÉ
          </div>
          <div
            style={{
              fontSize: ctxF3.ativo ? 84 : 104,
              fontWeight: 900,
              lineHeight: 0.9,
              letterSpacing: -4,
              color: corAlerta,
              fontVariantNumeric: 'tabular-nums',
              textShadow: `0 12px 38px ${corAlerta}70`,
              transform: `scale(${pulse})`,
            }}
          >
            {picoAlvo ? dados.valorPico : `+${valorAtual}%`}
          </div>
        </div>
      </div>

      {/* Gráfico Bezier de estúdio */}
      <div
        style={{
          width: '100%',
          maxWidth: ctxF3.ativo ? '100%' : 760,
          padding: ctxF3.ativo ? '18px 16px' : '22px 24px',
          borderRadius: 24,
          backgroundColor: 'rgba(255, 255, 255, 0.04)',
          border: `1.5px solid ${borda}`,
          boxShadow: `0 20px 55px ${corAlerta}24`,
        }}
      >
        <svg
          width={ctxF3.ativo ? 680 : 700}
          height={ctxF3.ativo ? 282 : 290}
          viewBox="0 0 700 290"
          fill="none"
        >
          <defs>
            <linearGradient id="curvaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={corAlerta} stopOpacity="0.48" />
              <stop offset="100%" stopColor={corAlerta} stopOpacity="0.02" />
            </linearGradient>
            <filter id="curvaGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Eixos e linha de referência 0% */}
          <line x1="36" y1="24" x2="36" y2="256" stroke={borda} strokeWidth="2" />
          <line x1="36" y1="256" x2="672" y2="256" stroke={borda} strokeWidth="2" />
          <line
            x1="36"
            y1="214"
            x2="672"
            y2="214"
            stroke={preset.paleta.produto}
            strokeWidth="1.5"
            strokeDasharray="6 6"
            opacity="0.7"
          />
          <text x="48" y="204" fill={preset.paleta.produto} fontSize="14" fontWeight="700">
            {dados.linhaReferencia ?? 'PESO REAL'}
          </text>

          {/* Área preenchida sob a curva */}
          <path
            d="M 36 214 C 160 212, 220 198, 320 165 C 430 128, 510 74, 654 44 L 654 256 L 36 256 Z"
            fill="url(#curvaFill)"
            opacity={drawProg}
          />

          {/* Curva Bezier com strokeDashoffset */}
          <path
            d="M 36 214 C 160 212, 220 198, 320 165 C 430 128, 510 74, 654 44"
            stroke={corAlerta}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={pathLen}
            strokeDashoffset={dashOffset}
            filter="url(#curvaGlow)"
          />

          {/* Pico pulsante no topo */}
          {drawProg > 0.9 ? (
            <>
              <circle
                cx="654"
                cy="44"
                r={14 + Math.sin(frame * 0.3) * 4}
                fill={corAlerta}
                opacity="0.28"
              />
              <circle cx="654" cy="44" r="8" fill="#FFFFFF" stroke={corAlerta} strokeWidth="4" />
            </>
          ) : null}
        </svg>
      </div>
    </SafeBox>
  );
};

/** Beat 5: Mini-grade semanal S T Q Q S S D piscando e carimbando CONTA NÃO FECHA */
export const BlocoGradeSemanalCarimbo: React.FC<{
  dados: GradeSemanalCarimboDados;
  fundo: FundoTema;
  preset: MotorPreset;
}> = ({dados, fundo, preset}) => {
  const {texto, suave, borda} = coresPorFundo(fundo, preset);
  const ctxF3 = usoFase3();
  const {op, frame} = useEntrada(0, preset);
  const {durationInFrames} = useVideoConfig();
  const duracaoBarraFase3 = ctxF3.ativo
    ? Math.max(1, durationInFrames - ctxF3.overlapIn)
    : durationInFrames;

  const frameCarimbo = Math.round((dados.carimboSegRel ?? 3.1) * MOTOR_FPS);
  const carimboAtivo = frame >= frameCarimbo;
  const dias = dados.dias.length > 0 ? dados.dias : ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];

  // S T Q Q S acendem em verde (✓) em sequência. S D disparam a virada vermelha.
  const verdeAte = Math.min(5, Math.max(0, dias.length - 2));
  const framePorDia = Math.max(4, Math.floor((frameCarimbo - 4) / Math.max(1, verdeAte)));
  const diasVerdes = Math.min(verdeAte, Math.floor(Math.max(0, frame - 4) / framePorDia) + 1);

  // T_FOCO: a grade recua suavemente para CONTEXTO (0.5) + escala 0.94.
  const focoGrade = interpolate(
    frame,
    [frameCarimbo, frameCarimbo + T_FOCO],
    [FOCO, CONTEXTO],
    clampEaseOut,
  );
  const escalaGrade = interpolate(
    frame,
    [frameCarimbo, frameCarimbo + T_FOCO],
    [1, 0.94],
    clampEaseExpo,
  );

  // Carimbo físico: 4 frames de entrada (1.25 -> 1.0, 0.3 -> 1.0) + 2 de assentamento.
  const tCarimbo = frame - frameCarimbo;
  const entradaCarimbo = interpolate(tCarimbo, [0, T_CARIMBO], [0, 1], clampEaseOut);
  const assentamento = interpolate(
    tCarimbo,
    [T_CARIMBO, T_CARIMBO + 2],
    [0, 1],
    clampEaseExpo,
  );
  const escalaCarimbo =
    tCarimbo <= T_CARIMBO ? 1.25 - 0.25 * entradaCarimbo : 0.98 + 0.02 * assentamento;
  const opCarimbo = interpolate(tCarimbo, [0, T_CARIMBO], [INATIVO, FOCO], clampEaseOut);

  return (
    <SafeBox direcaoParallax={1}>
      <div
        style={{
          fontSize: 28,
          fontWeight: 800,
          letterSpacing: 1.5,
          textTransform: 'uppercase',
          color: suave,
          marginBottom: 26,
          opacity: op,
          textAlign: 'center',
        }}
      >
        {dados.titulo}
      </div>

      <div style={{position: 'relative', width: '100%', maxWidth: 780}}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${dias.length}, 1fr)`,
            gap: 12,
            opacity: focoGrade,
            transform: `scale(${escalaGrade})`,
          }}
        >
          {dias.map((dia, idx) => {
            const verde = !carimboAtivo && idx < diasVerdes;
            const corCard = carimboAtivo ? VERMELHO_ALERTA : verde ? preset.paleta.produto : borda;
            const piscando = verde && idx === diasVerdes - 1;

            return (
              <div
                key={`${dia}-${idx}`}
                style={{
                  height: 138,
                  borderRadius: 18,
                  border: `2px solid ${corCard}`,
                  backgroundColor: carimboAtivo
                    ? `${VERMELHO_ALERTA}24`
                    : verde
                      ? 'rgba(16, 185, 129, 0.16)'
                      : 'rgba(255, 255, 255, 0.04)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 12,
                  transform: piscando ? 'scale(1.05)' : 'scale(1)',
                  flexShrink: 0,
                }}
              >
                <span style={{fontSize: 30, fontWeight: 900, color: texto}}>{dia}</span>
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 999,
                    border: `2px solid ${corCard}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {verde || carimboAtivo ? (
                    <IconeStatus2px
                      tipo={carimboAtivo ? 'erro' : 'solucao'}
                      cor={corCard}
                      size={20}
                    />
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>

        {/* Carimbo físico de impacto: rotação fixa -5° */}
        {carimboAtivo ? (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                backgroundColor: VERMELHO_ALERTA,
                color: '#FFFFFF',
                border: '4px solid #FFFFFF',
                borderRadius: 20,
                padding: '20px 42px',
                fontSize: 50,
                fontWeight: 900,
                letterSpacing: 1.2,
                textTransform: 'uppercase',
                textAlign: 'center',
                boxShadow: `0 24px 60px ${VERMELHO_ALERTA}AA, 0 0 32px ${VERMELHO_ALERTA}80`,
                transform: `rotate(-5deg) scale(${escalaCarimbo})`,
                opacity: opCarimbo,
              }}
            >
              {dados.seloCarimbo}
            </div>
          </div>
        ) : null}
      </div>

      {/* Indicador de progresso sutil na base */}
      <div
        style={{
          marginTop: 30,
          width: 240,
          height: 3,
          borderRadius: 999,
          backgroundColor: borda,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${interpolate(frame, [0, duracaoBarraFase3], [0, 100], clampOpt)}%`,
            height: '100%',
            backgroundColor: carimboAtivo ? VERMELHO_ALERTA : preset.paleta.produto,
          }}
        />
      </div>
    </SafeBox>
  );
};

/** Beat 6: Virada limpa de energia com cor do produto + A VIRADA / BALANÇA DIGITAL */
export const BlocoViradaProduto: React.FC<{
  dados: ViradaProdutoDados;
  fundo: FundoTema;
  preset: MotorPreset;
}> = ({dados, fundo, preset}) => {
  const {texto, suave} = coresPorFundo(fundo, preset);
  const ctxF3 = usoFase3();
  const {s, op, frame} = useEntrada(0, preset);

  const corProd = preset.paleta.produto;
  const rotacao = interpolate(frame, [0, 90], [0, 65], clampOpt);
  const barraW = interpolate(frame, [4, 20], [0, 320], clampOpt);

  return (
    <SafeBox direcaoParallax={-1}>
      {/* Anel duplo geométrico girando */}
      <div style={{position: 'relative', width: 120, height: 120, marginBottom: 18, opacity: op}}>
        <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
          <circle
            cx="60"
            cy="60"
            r="50"
            stroke={corProd}
            strokeWidth="2.5"
            strokeDasharray="16 10"
            transform={`rotate(${rotacao} 60 60)`}
          />
          <circle cx="60" cy="60" r="36" stroke={corProd} strokeWidth="2" opacity="0.55" />
          <path
            d="M45 61L55 71L76 49"
            stroke={corProd}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <div
        style={{
          backgroundColor: corProd,
          color: '#FFFFFF',
          fontSize: 24,
          fontWeight: 900,
          letterSpacing: 2.4,
          textTransform: 'uppercase',
          padding: '10px 28px',
          borderRadius: 999,
          boxShadow: `0 14px 34px ${corProd}4D`,
          opacity: op,
          transform: `scale(${0.86 + s * 0.14})`,
        }}
      >
        {dados.kicker}
      </div>

      <div
        style={{
          marginTop: 22,
          color: texto,
          fontSize: fatorEscalaFase3(ctxF3, 78),
          fontWeight: 900,
          lineHeight: 0.98,
          letterSpacing: -2.2,
          textAlign: 'center',
          textTransform: 'uppercase',
          opacity: op,
          transform: `translateY(${(1 - s) * 16}px)`,
        }}
      >
        {dados.tituloProduto}
      </div>

      <div
        style={{
          marginTop: 18,
          width: barraW,
          height: 5,
          borderRadius: 999,
          backgroundColor: corProd,
        }}
      />

      {dados.subtitulo ? (
        <div
          style={{
            marginTop: 18,
            color: suave,
            fontSize: 28,
            fontWeight: 700,
            textAlign: 'center',
          }}
        >
          {dados.subtitulo}
        </div>
      ) : null}
    </SafeBox>
  );
};

/** Beat 7: 3 micro-beats rápidos em sequência com barra contínua (zero tela congelada) */
export const BlocoMicroBeatsSequencia: React.FC<{
  dados: MicroBeatsSequenciaDados;
  fundo: FundoTema;
  preset: MotorPreset;
}> = ({dados, fundo, preset}) => {
  const {texto, suave, superficie, borda} = coresPorFundo(fundo, preset);
  const personality = useMotionPersonality();
  const ctxF3 = usoFase3();
  const frame = usarFrameCenaFase3();
  const {durationInFrames} = useVideoConfig();
  const duracaoBarraFase3 = ctxF3.ativo
    ? Math.max(1, durationInFrames - ctxF3.overlapIn)
    : durationInFrames;

  const progressoGeral = interpolate(
    frame,
    [0, duracaoBarraFase3],
    [0, 100],
    {...clampOpt, easing: Easing.linear},
  );

  // Fase 4B: surgimento casado com as palavras reais da locução e presença
  // viva desde o frame 0 (nunca tela branca parada esperando o segundo item).
  const fPotinho = ctxF3.cinema3D
    ? resolverFramePalavraFase3(ctxF3, 'potinho', 68)
    : 0;
  const fSujar = ctxF3.cinema3D
    ? resolverFramePalavraFase3(ctxF3, 'sujar', 86)
    : 0;
  const fZera = ctxF3.cinema3D
    ? resolverFramePalavraFase3(ctxF3, 'zera', 192)
    : 0;
  // Todos os itens entram vivos desde o frame 0 (escada de 9 frames);
  // as palavras reais comandam os golpes/acentos, não a espera em tela vazia.
  const iniciosCinema = [0, 9, 18];
  const momentosPalavra = [fPotinho, fSujar, fZera];

  return (
    <SafeBox direcaoParallax={1}>
      {ctxF3.cinema3D ? (
        <div style={{display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12}}>
          {[0, 1, 2].map((i) => (
            <span
              key={`batida-${i}`}
              style={{
                width: i === 0 ? 38 : 10,
                height: 6,
                borderRadius: 3,
                backgroundColor: i === 2 ? preset.paleta.produto : VERMELHO_ALERTA,
                opacity: interpolate(
                  cicloFrame(frame, 24 + i * 7),
                  [0, 0.5, 1],
                  [0.32, 1, 0.32],
                  clampOpt,
                ),
              }}
            />
          ))}
        </div>
      ) : null}

      {dados.titulo ? (
        <div
          style={{
            marginBottom: 14,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: 1.8,
            textTransform: 'uppercase',
            color: suave,
          }}
        >
          {dados.titulo}
        </div>
      ) : null}

      {/* Barra contínua de progresso */}
      <div
        style={{
          width: '100%',
          maxWidth: 760,
          height: 4,
          borderRadius: 999,
          backgroundColor: borda,
          overflow: 'hidden',
          marginBottom: 24,
        }}
      >
        <div
          style={{
            width: `${progressoGeral}%`,
            height: '100%',
            backgroundColor: preset.paleta.produto,
          }}
        />
      </div>

      <div
        style={{
          width: '100%',
          maxWidth: 760,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        {dados.itens.map((item, idx) => {
          const frameInicio = ctxF3.cinema3D
            ? iniciosCinema[Math.min(idx, iniciosCinema.length - 1)]
            : Math.round(item.inicioSegRel * MOTOR_FPS);
          const momento = momentosPalavra[Math.min(idx, momentosPalavra.length - 1)];
          const falaCinema =
            Boolean(ctxF3.cinema3D) &&
            frame >= momento &&
            frame <= momento + 18;
          const isSolucao = item.icone === 'solucao';
          const revelado = frame >= frameInicio;
          const tLocal = frame - frameInicio;

          const entrada = interpolate(tLocal, [0, T_POP], [0, 1], clampEaseExpo);
          const tRisco = ctxF3.cinema3D ? frame - momento : tLocal - T_POP;
          const risco = isSolucao ? 0 : interpolate(tRisco, [0, T_RISCO], [0, 1], clampEaseOut);

          // Errados: ✗ desenhado na palavra real e queda para INATIVO em T_FOCO.
          // Fase 4B: visível em FOCO desde o frame 0 até o golpe da palavra.
          const opItem = isSolucao
            ? ctxF3.cinema3D
              ? interpolate(frame, [momento - 3, momento + T_BRILHO], [0.55, 1], clampEaseOut)
              : interpolate(tLocal, [0, T_BRILHO], [0, FOCO], clampEaseOut)
            : interpolate(tRisco, [T_RISCO, T_RISCO + T_FOCO], [FOCO, INATIVO], clampEaseOut);

          // Certo: acende no frame exato da palavra "zera".
          const brilho = isSolucao
            ? ctxF3.cinema3D
              ? interpolate(frame, [momento, momento + T_BRILHO], [0, 1], clampEaseOut)
              : interpolate(tLocal, [0, T_BRILHO], [0, 1], clampEaseOut)
            : 0;
          const alphaBrilho = Math.round(30 + brilho * 200)
            .toString(16)
            .padStart(2, '0');

          const corItem = isSolucao ? preset.paleta.produto : VERMELHO_ALERTA;
          const riscado = !isSolucao && risco >= 1;

          return (
            <div
              key={`${item.texto}-${idx}`}
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                padding: '22px 28px',
                borderRadius: personality.container.cardRadius,
                backgroundColor: isSolucao
                  ? superficie
                  : riscado
                    ? 'transparent'
                    : 'rgba(255,255,255,0.45)',
                border: `2px solid ${revelado ? (falaCinema ? preset.paleta.produto : corItem) : borda}`,
                boxShadow: falaCinema
                  ? `0 0 24px ${preset.paleta.produto}66`
                  : isSolucao
                    ? `0 0 ${18 + brilho * 26}px ${preset.paleta.produto}${alphaBrilho}`
                    : riscado
                      ? 'none'
                      : `0 12px 30px ${VERMELHO_ALERTA}26`,
                opacity: revelado ? opItem : 0,
                transform: `scale(${0.96 + entrada * 0.04}) translateY(${(1 - entrada) * 12}px)`,
              }}
            >
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: personality.container.badgeRadius,
                  backgroundColor: revelado ? corItem : 'rgba(148, 163, 184, 0.25)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <IconeStatus2px tipo={item.icone} cor="#FFFFFF" size={28} />
              </div>

              <div style={{minWidth: 0}}>
                <div
                  style={{
                    color: isSolucao ? texto : suave,
                    fontSize: 38,
                    fontWeight: 900,
                    lineHeight: 1.1,
                    letterSpacing: -0.6,
                    textTransform: 'uppercase',
                  }}
                >
                  {item.texto}
                </div>
                {item.detalhe ? (
                  <div
                    style={{
                      marginTop: 5,
                      color: isSolucao ? preset.paleta.produto : suave,
                      fontSize: 22,
                      fontWeight: 700,
                    }}
                  >
                    {item.detalhe}
                  </div>
                ) : null}
              </div>

              {/* Risco vermelho desenhado em T_RISCO sobre os itens errados */}
              {!isSolucao && risco > 0 ? (
                <svg
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    pointerEvents: 'none',
                  }}
                  viewBox="0 0 1000 100"
                  preserveAspectRatio="none"
                >
                  <line
                    x1="36"
                    y1="50"
                    x2={36 + 928 * risco}
                    y2="50"
                    stroke={VERMELHO_ALERTA}
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                </svg>
              ) : null}
            </div>
          );
        })}
      </div>
    </SafeBox>
  );
};

/** Beat 8A: Visor digital de precisão — contador rápido travando em 1g, sem anel Neural */
export const BlocoPrecisaoAnel: React.FC<{
  dados: PrecisaoAnelDados;
  fundo: FundoTema;
  preset: MotorPreset;
}> = ({dados, fundo, preset}) => {
  const {suave} = coresPorFundo(fundo, preset);
  const ctxF3 = usoFase3();
  const {op, frame} = useEntrada(0, preset);

  const corProd = preset.paleta.produto;
  const alvo = Number.parseFloat(dados.valorCentro) || 1;
  const unidade = (dados.valorCentro.replace(/[0-9.,-]/g, '') || 'g').trim();

  // Contador rápido com E_OUT cravando em 1g.
  const contagem = ctxF3.ativo
    ? interpolate(frame, [2, 18], [0, 1], {...clampOpt, easing: Easing.linear})
    : interpolate(frame, [2, 18], [0, 1], clampEaseOut);
  const travado = frame >= 18;
  const valorVisor = travado ? dados.valorCentro : `${(alvo * contagem).toFixed(1)}${unidade}`;
  const pulsoTravado = travado ? 1 + Math.max(0, Math.sin((frame - 18) * 0.26)) * 0.02 : 1;

  const microLabels = ['GRAMA POR GRAMA', dados.etiqueta || 'EM 3 SEG', 'ZERO CHUTE'];

  return (
    <SafeBox direcaoParallax={-1}>
      {/* Display digital de precisão — nenhum anel circular */}
      <div
        style={{
          width: '100%',
          maxWidth: 700,
          padding: '26px 34px 30px',
          borderRadius: 26,
          backgroundColor: 'rgba(6, 10, 18, 0.92)',
          border: `2px solid ${corProd}66`,
          boxShadow: `0 26px 60px ${corProd}30, inset 0 0 42px ${corProd}12`,
          opacity: op,
        }}
      >
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <span
            style={{
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: 2.6,
              color: corProd,
              textTransform: 'uppercase',
            }}
          >
            MEDIÇÃO DIGITAL
          </span>
          <span
            style={{
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: 1.6,
              color: suave,
              textTransform: 'uppercase',
            }}
          >
            RESOLUÇÃO 0,01g
          </span>
        </div>
        <div
          style={{
            marginTop: 10,
            fontFamily: "'Roboto Mono', 'Consolas', 'Courier New', monospace",
            fontSize: fatorEscalaFase3(ctxF3, 132),
            fontWeight: 700,
            lineHeight: 1,
            letterSpacing: -4,
            color: corProd,
            fontVariantNumeric: 'tabular-nums',
            textShadow: `0 0 30px ${corProd}80`,
            textAlign: 'center',
            transform: `scale(${pulsoTravado})`,
          }}
        >
          {valorVisor}
        </div>
      </div>

      {/* 3 micro-etiquetas entrando em sequência */}
      <div
        style={{
          marginTop: 22,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 12,
          justifyContent: 'center',
        }}
      >
        {microLabels.map((label, idx) => {
          const inicio = 20 + idx * 9;
          const entrada = interpolate(
            frame,
            [inicio, inicio + T_BRILHO],
            [0, 1],
            clampEaseExpo,
          );
          return (
            <span
              key={label}
              style={{
                padding: '9px 18px',
                borderRadius: 999,
                border: `1.5px solid ${corProd}`,
                backgroundColor: `${corProd}18`,
                color: corProd,
                fontSize: 20,
                fontWeight: 900,
                letterSpacing: 1.2,
                textTransform: 'uppercase',
                opacity: entrada,
                transform: `translateY(${(1 - entrada) * 10}px)`,
              }}
            >
              {label}
            </span>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 20,
          color: suave,
          fontSize: 28,
          fontWeight: 700,
          textAlign: 'center',
          maxWidth: 720,
          opacity: op,
        }}
      >
        {dados.subtitulo}
      </div>
    </SafeBox>
  );
};

/** 1) ImpactoDuplo */
export const BlocoImpactoDuplo: React.FC<{
  dados: ImpactoDuploDados;
  fundo: FundoTema;
  preset: MotorPreset;
}> = ({dados, fundo, preset}) => {
  const {texto} = coresPorFundo(fundo, preset);
  const personality = useMotionPersonality();
  const {s: s1, op: op1} = useEntrada(0, preset);
  const {s: s2, op: op2} = useEntrada(Math.max(4, preset.velocidadeEntradaFrames + 2), preset);

  const corPilula =
    dados.corPilula === 'solucao'
      ? preset.paleta.solucao
      : dados.corPilula === 'primaria'
        ? preset.paleta.primaria
        : preset.paleta.alerta;

  return (
    <SafeBox>
      <div
        style={{
          color: texto,
          fontSize: 72,
          fontWeight: personality.typography.titleWeight,
          lineHeight: 1.04,
          letterSpacing: -1.8,
          textAlign: 'center',
          textTransform: 'uppercase',
          opacity: op1,
          transform: `translateY(${(1 - s1) * 20}px) scale(${0.94 + s1 * 0.06})`,
        }}
      >
        {dados.frasePrincipal}
      </div>

      <div
        style={{
          marginTop: 30,
          backgroundColor: corPilula,
          color: '#FFFFFF',
          fontSize: 32,
          fontWeight: personality.typography.pillWeight,
          lineHeight: 1.15,
          letterSpacing: 0.4,
          textTransform: 'uppercase',
          padding: '16px 34px',
          borderRadius: personality.container.pillRadius,
          boxShadow: `0 14px 34px ${corPilula}44`,
          opacity: op2,
          transform: `scale(${0.86 + s2 * 0.14}) translateY(${(1 - s2) * 14}px)`,
        }}
      >
        {dados.pilula}
      </div>
    </SafeBox>
  );
};

/** 2) NumeroComBarra */
export const BlocoNumeroComBarra: React.FC<{
  dados: NumeroComBarraDados;
  fundo: FundoTema;
  preset: MotorPreset;
}> = ({dados, fundo, preset}) => {
  const {texto, suave, borda} = coresPorFundo(fundo, preset);
  const ctxF3 = usoFase3();
  const {s, op, frame} = useEntrada(0, preset);
  const {durationInFrames} = useVideoConfig();

  const fimContagem = Math.min(Math.max(24, Math.round(durationInFrames * 0.42)), 54);
  const progresso = ctxF3.ativo
    ? interpolate(frame, [0, fimContagem], [0, 1], {...clampOpt, easing: Easing.linear})
    : interpolate(frame, [4, fimContagem], [0, 1], clampOpt);
  const valorAtual = Math.round(dados.valorFinal * progresso);
  const larguraBarra = Math.max(4, Math.min(100, dados.percentualBarra * progresso));

  return (
    <SafeBox>
      <div
        style={{
          fontSize: 180,
          fontWeight: preset.pesoTipografico.numero,
          lineHeight: 0.94,
          letterSpacing: -6,
          color: preset.paleta.alerta,
          fontVariantNumeric: 'tabular-nums',
          opacity: op,
          transform: `scale(${0.86 + s * 0.14})`,
          textShadow: fundo === 'escuro' ? `0 12px 40px ${preset.paleta.alerta}40` : 'none',
        }}
      >
        {dados.prefixo ?? ''}
        {valorAtual}
        {dados.sufixo ?? ''}
      </div>

      <div
        style={{
          marginTop: 22,
          width: '100%',
          maxWidth: 740,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        {dados.etiquetaBarra ? (
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: 1.2,
              textTransform: 'uppercase',
              color: suave,
            }}
          >
            <span>{dados.etiquetaBarra}</span>
            <span style={{color: preset.paleta.alerta}}>
              {dados.prefixo ?? ''}
              {valorAtual}
              {dados.sufixo ?? ''}
            </span>
          </div>
        ) : null}

        <div
          style={{
            width: '100%',
            height: 28,
            borderRadius: 999,
            border: `1px solid ${borda}`,
            backgroundColor: fundo === 'escuro' ? 'rgba(255,255,255,0.08)' : 'rgba(17,24,39,0.08)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${larguraBarra}%`,
              height: '100%',
              borderRadius: 999,
              background: `linear-gradient(90deg, ${preset.paleta.primaria} 0%, ${preset.paleta.alerta} 100%)`,
            }}
          />
        </div>
      </div>

      <div
        style={{
          marginTop: 26,
          color: texto,
          fontSize: 34,
          fontWeight: 800,
          lineHeight: 1.2,
          textAlign: 'center',
          maxWidth: 740,
          opacity: op,
        }}
      >
        {dados.subtitulo}
      </div>
    </SafeBox>
  );
};

/** 3) ListaBlur */
export const BlocoListaBlur: React.FC<{
  dados: ListaBlurDados;
  fundo: FundoTema;
  preset: MotorPreset;
}> = ({dados, fundo, preset}) => {
  const {texto, suave, superficie, borda} = coresPorFundo(fundo, preset);
  const personality = useMotionPersonality();
  const {frame} = useEntrada(0, preset);
  const {durationInFrames, fps} = useVideoConfig();

  const total = Math.max(1, dados.itens.length);
  const porItem = Math.max(1, durationInFrames / total);
  const ativoIndex = Math.min(total - 1, Math.floor(frame / porItem));

  return (
    <SafeBox>
      {dados.titulo ? (
        <div
          style={{
            marginBottom: 24,
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: 1.6,
            textTransform: 'uppercase',
            color: suave,
          }}
        >
          {dados.titulo}
        </div>
      ) : null}

      <div
        style={{
          width: '100%',
          maxWidth: 780,
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        {dados.itens.map((item, idx) => {
          const ativo = idx === ativoIndex;
          const corItem = idx === total - 1 ? preset.paleta.solucao : preset.paleta.primaria;
          const entradaItem = spring({
            frame: Math.max(0, frame - idx * 3),
            fps,
            config: personality.spring.micro,
          });

          return (
            <div
              key={item.numero}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 22,
                padding: '22px 28px',
                borderRadius: personality.container.cardRadius,
                backgroundColor: ativo ? superficie : 'transparent',
                border: `2px solid ${ativo ? corItem : borda}`,
                boxShadow: ativo ? `0 16px 36px ${corItem}22` : 'none',
                opacity: ativo ? FOCO : INATIVO,
                transform: `scale(${(ativo ? 1.02 : 0.96) * (0.9 + entradaItem * 0.1)})`,
              }}
            >
              <div
                style={{
                  minWidth: 68,
                  height: 68,
                  borderRadius: personality.container.badgeRadius,
                  backgroundColor: ativo ? corItem : 'rgba(148, 163, 184, 0.25)',
                  color: '#FFFFFF',
                  fontSize: 30,
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {item.numero}
              </div>
              <div style={{minWidth: 0}}>
                <div
                  style={{
                    color: ativo ? texto : suave,
                    fontSize: 38,
                    fontWeight: 900,
                    lineHeight: 1.12,
                    letterSpacing: -0.6,
                  }}
                >
                  {item.texto}
                </div>
                {item.detalhe ? (
                  <div
                    style={{
                      marginTop: 6,
                      color: suave,
                      fontSize: 24,
                      fontWeight: 600,
                    }}
                  >
                    {item.detalhe}
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </SafeBox>
  );
};

/** 4) ComparativoDuplo */
export const BlocoComparativoDuplo: React.FC<{
  dados: ComparativoDuploDados;
  fundo: FundoTema;
  preset: MotorPreset;
}> = ({dados, fundo, preset}) => {
  const {texto, suave, superficie} = coresPorFundo(fundo, preset);
  const {s: s1, op: op1} = useEntrada(0, preset);
  const {s: s2, op: op2} = useEntrada(Math.max(8, preset.velocidadeEntradaFrames * 2), preset);

  return (
    <SafeBox>
      {dados.titulo ? (
        <div
          style={{
            marginBottom: 24,
            fontSize: 30,
            fontWeight: 800,
            letterSpacing: 1.4,
            textTransform: 'uppercase',
            color: suave,
          }}
        >
          {dados.titulo}
        </div>
      ) : null}

      <div
        style={{
          width: '100%',
          maxWidth: 820,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 22,
        }}
      >
        <div
          style={{
            backgroundColor: fundo === 'escuro' ? 'rgba(127, 29, 29, 0.28)' : '#FEF2F2',
            border: `2px solid ${preset.paleta.alerta}`,
            borderRadius: 24,
            padding: '32px 24px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 14,
            opacity: op1,
            transform: `translateY(${(1 - s1) * 18}px) scale(${0.94 + s1 * 0.06})`,
          }}
        >
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 999,
              backgroundColor: preset.paleta.alerta,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <IconeStatus2px tipo="erro" cor="#FFFFFF" size={30} />
          </div>
          <div style={{fontSize: 38, fontWeight: 900, color: texto, lineHeight: 1.1}}>
            {dados.ruimTitulo}
          </div>
          <div style={{fontSize: 28, fontWeight: 700, color: preset.paleta.alerta}}>
            {dados.ruimDetalhe}
          </div>
        </div>

        <div
          style={{
            backgroundColor: fundo === 'escuro' ? 'rgba(20, 83, 45, 0.32)' : superficie,
            border: `2px solid ${preset.paleta.solucao}`,
            borderRadius: 24,
            padding: '32px 24px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 14,
            boxShadow: `0 18px 40px ${preset.paleta.solucao}28`,
            opacity: op2,
            transform: `translateY(${(1 - s2) * 18}px) scale(${0.94 + s2 * 0.06})`,
          }}
        >
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 999,
              backgroundColor: preset.paleta.solucao,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <IconeStatus2px tipo="solucao" cor="#FFFFFF" size={30} />
          </div>
          <div style={{fontSize: 38, fontWeight: 900, color: texto, lineHeight: 1.1}}>
            {dados.bomTitulo}
          </div>
          <div style={{fontSize: 28, fontWeight: 800, color: preset.paleta.solucao}}>
            {dados.bomDetalhe}
          </div>
        </div>
      </div>
    </SafeBox>
  );
};

/** 5) CadeiaAtravessador */
export const BlocoCadeiaAtravessador: React.FC<{
  dados: CadeiaAtravessadorDados;
  fundo: FundoTema;
  preset: MotorPreset;
}> = ({dados, fundo, preset}) => {
  const {texto, suave, superficie, borda} = coresPorFundo(fundo, preset);
  const {frame, s} = useEntrada(0, preset);
  const {durationInFrames} = useVideoConfig();

  const corteAtivo = frame >= Math.round(durationInFrames * 0.36);

  return (
    <SafeBox>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 14,
          maxWidth: 820,
          transform: `scale(${0.92 + s * 0.08})`,
        }}
      >
        {dados.etapas.map((etapa, idx) => {
          const intermediario = dados.intermediariosIndices.includes(idx);
          const riscado = intermediario && corteAtivo;
          return (
            <React.Fragment key={`${etapa}-${idx}`}>
              <div
                style={{
                  padding: '16px 24px',
                  borderRadius: 16,
                  backgroundColor: riscado
                    ? 'transparent'
                    : !intermediario && corteAtivo
                      ? preset.paleta.solucao
                      : superficie,
                  border: `2px solid ${
                    riscado
                      ? preset.paleta.alerta
                      : !intermediario && corteAtivo
                        ? preset.paleta.solucao
                        : borda
                  }`,
                  color: !intermediario && corteAtivo ? '#FFFFFF' : riscado ? suave : texto,
                  fontSize: 32,
                  fontWeight: 900,
                  textDecoration: riscado ? 'line-through' : 'none',
                  opacity: riscado ? 0.35 : 1,
                }}
              >
                {etapa}
              </div>
              {idx < dados.etapas.length - 1 ? (
                <span style={{fontSize: 28, fontWeight: 900, color: suave}}>→</span>
              ) : null}
            </React.Fragment>
          );
        })}
      </div>

      {corteAtivo ? (
        <div
          style={{
            marginTop: 34,
            backgroundColor: preset.paleta.primaria,
            color: '#FFFFFF',
            fontSize: 34,
            fontWeight: 900,
            padding: '14px 30px',
            borderRadius: 999,
            textTransform: 'uppercase',
          }}
        >
          {dados.destaqueFinal}
        </div>
      ) : null}
    </SafeBox>
  );
};

/** 6) AncoraPreco */
export const BlocoAncoraPreco: React.FC<{
  dados: AncoraPrecoDados;
  fundo: FundoTema;
  preset: MotorPreset;
}> = ({dados, fundo, preset}) => {
  const {suave, texto} = coresPorFundo(fundo, preset);
  const {s: s1, op: op1} = useEntrada(0, preset);
  const {s: s2, op: op2} = useEntrada(Math.max(8, preset.velocidadeEntradaFrames * 2), preset);

  return (
    <SafeBox>
      {dados.titulo ? (
        <div
          style={{
            marginBottom: 14,
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: 1.5,
            textTransform: 'uppercase',
            color: suave,
          }}
        >
          {dados.titulo}
        </div>
      ) : null}

      <div
        style={{
          fontSize: 54,
          fontWeight: 800,
          color: preset.paleta.alerta,
          textDecoration: 'line-through',
          opacity: op1 * 0.72,
          transform: `scale(${0.92 + s1 * 0.08})`,
        }}
      >
        {dados.precoAntigo}
      </div>

      <div
        style={{
          marginTop: 10,
          fontSize: 124,
          fontWeight: preset.pesoTipografico.numero,
          lineHeight: 1,
          letterSpacing: -3,
          color: texto,
          opacity: op2,
          transform: `scale(${0.8 + s2 * 0.2})`,
        }}
      >
        {dados.precoAtual}
      </div>

      <div
        style={{
          marginTop: 22,
          backgroundColor: preset.paleta.solucao,
          color: '#FFFFFF',
          fontSize: 30,
          fontWeight: 900,
          padding: '14px 30px',
          borderRadius: 999,
          textTransform: 'uppercase',
          opacity: op2,
        }}
      >
        {dados.seloEconomia}
      </div>
    </SafeBox>
  );
};

/** 7) ChecklistAtrito */
export const BlocoChecklistAtrito: React.FC<{
  dados: ChecklistAtritoDados;
  fundo: FundoTema;
  preset: MotorPreset;
}> = ({dados, fundo, preset}) => {
  const {texto, superficie} = coresPorFundo(fundo, preset);
  const {frame, s} = useEntrada(0, preset);
  const {durationInFrames} = useVideoConfig();
  const resolvido = frame >= Math.round(durationInFrames * 0.48);

  return (
    <SafeBox>
      <div
        style={{
          marginBottom: 22,
          fontSize: 44,
          fontWeight: preset.pesoTipografico.titulo,
          color: texto,
          textAlign: 'center',
          textTransform: 'uppercase',
          transform: `scale(${0.94 + s * 0.06})`,
        }}
      >
        {dados.titulo}
      </div>

      <div
        style={{
          width: '100%',
          maxWidth: 760,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        {dados.itens.map((item, idx) => {
          const cor = resolvido ? preset.paleta.solucao : preset.paleta.alerta;
          return (
            <div
              key={`${item}-${idx}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                padding: '16px 24px',
                borderRadius: 18,
                backgroundColor: superficie,
                border: `2px solid ${cor}`,
              }}
            >
              <span
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 999,
                  backgroundColor: cor,
                  color: '#FFFFFF',
                  fontSize: 22,
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {resolvido ? '✓' : '!'}
              </span>
              <span style={{fontSize: 32, fontWeight: 800, color: texto}}>{item}</span>
            </div>
          );
        })}
      </div>

      {resolvido ? (
        <div
          style={{
            marginTop: 22,
            backgroundColor: preset.paleta.solucao,
            color: '#FFFFFF',
            fontSize: 30,
            fontWeight: 900,
            padding: '12px 28px',
            borderRadius: 999,
            textTransform: 'uppercase',
          }}
        >
          {dados.viradaTexto}
        </div>
      ) : null}
    </SafeBox>
  );
};

/** 8) FechamentoCTA V3: chamada seca no topo seguro. Sem botão/card falso. */
export const BlocoFechamentoCTA: React.FC<{
  dados: FechamentoCTADados;
  fundo: FundoTema;
  preset: MotorPreset;
}> = ({dados, fundo, preset}) => {
  const {texto, suave} = coresPorFundo(fundo, preset);
  const ctxF3 = usoFase3();
  const {s, op, frame} = useEntrada(0, preset);

  const entradaFrase = interpolate(frame, [T_POP, T_POP + T_BRILHO], [0, 1], clampEaseExpo);

  return (
    <SafeBox direcaoParallax={1}>
      {dados.subtexto ? (
        <div
          style={{
            marginBottom: 14,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: 2,
            textTransform: 'uppercase',
            color: suave,
            opacity: op,
          }}
        >
          {dados.subtexto}
        </div>
      ) : null}

      <div
        style={{
          color: texto,
          fontSize: fatorEscalaFase3(ctxF3, 66),
          fontWeight: preset.pesoTipografico.titulo,
          lineHeight: 1.02,
          letterSpacing: -1.8,
          textAlign: 'center',
          textTransform: 'uppercase',
          opacity: op,
          transform: `translateY(${(1 - s) * 18}px) scale(${0.96 + entradaFrase * 0.04})`,
        }}
      >
        {dados.frase}
      </div>
      {ctxF3.ativo ? (
        <div
          style={{
            marginTop: 22,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 12,
          }}
        >
          <span
            style={{
              padding: '10px 22px',
              borderRadius: 999,
              border: '2px solid #00B84C',
              backgroundColor: 'rgba(0,184,76,0.14)',
              color: '#047857',
              fontSize: 20,
              fontWeight: 900,
              letterSpacing: 1.2,
              textTransform: 'uppercase',
              opacity: entradaFrase,
            }}
          >
            ✓ 1G DE PRECISÃO
          </span>
          <span
            style={{
              padding: '10px 22px',
              borderRadius: 999,
              border: '2px solid #1D4EFF',
              backgroundColor: 'rgba(29,78,255,0.12)',
              color: '#1D4EFF',
              fontSize: 20,
              fontWeight: 900,
              letterSpacing: 1.2,
              textTransform: 'uppercase',
              opacity: entradaFrase,
            }}
          >
            GRAMA POR GRAMA
          </span>
        </div>
      ) : null}
      {/* A seta real vive fora do SafeBox (ver SetaCarrinho em MotorVendas). */}
    </SafeBox>
  );
};

/**
 * Seta laranja vibrante no quadrante inferior esquerdo, apontando em diagonal
 * para baixo-esquerda (↙), direto ao carrinho nativo do TikTok Shop.
 */
export const SetaCarrinho: React.FC = () => {
  const frame = useCurrentFrame();
  const ciclo = (frame % 36) / 36;
  // Movimento elástico contínuo e determinístico, clamp nas duas pontas.
  const salto = interpolate(ciclo, [0, 0.45, 1], [0, 18, 0], clampEaseExpo);
  const pulso = interpolate(ciclo, [0, 0.45, 1], [1, 1.08, 1], clampEaseOut);

  return (
    <div
      style={{
        position: 'absolute',
        left: SAFE_ZONE_CARRINHO.left,
        top: SAFE_ZONE_CARRINHO.top,
        width: SAFE_ZONE_CARRINHO.width,
        height: SAFE_ZONE_CARRINHO.height,
        pointerEvents: 'none',
        transform: `translate(${-salto * 0.7}px, ${salto}px) scale(${pulso})`,
        filter: `drop-shadow(0 0 16px ${LARANJA_VIBRANTE}) drop-shadow(0 8px 18px rgba(0,0,0,0.45))`,
      }}
    >
      <svg width="96" height="96" viewBox="0 0 96 96" fill="none">
        <line
          x1="72"
          y1="16"
          x2="24"
          y2="64"
          stroke={LARANJA_VIBRANTE}
          strokeWidth="11"
          strokeLinecap="round"
        />
        <path
          d="M20 32 L20 68 L56 68"
          stroke={LARANJA_VIBRANTE}
          strokeWidth="11"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
