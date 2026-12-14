import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Loop,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

// Gancho isolado de 6s (180 frames @ 30fps) — Direção editorial sóbria com alto impacto visual.
// Fluxo:
//   0–66f  (0,0–2,2s): Take real tela cheia com título cinético gigante + highlight palavra-a-palavra
//   66–93f (2,2–3,1s): Tensão dramática "SABOTANDO QUASE METADE" + entrada em perspectiva da balança
//   93f    (3,1s):     Explosão / virada escuro -> claro com corte luminoso em y=850 (split 50/50)
//   93–134f:           Palco editorial claro com número -50% gigante + gráfico comparativo de barras
//   134–180f:          Transição rápida para variação diária (colher no olhômetro: 28g / 46g / 19g)

const CLAMP = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const CUBIC_OUT = {...CLAMP, easing: Easing.out(Easing.cubic)};
const CUBIC_IN = {...CLAMP, easing: Easing.in(Easing.cubic)};
const CUBIC_INOUT = {...CLAMP, easing: Easing.inOut(Easing.cubic)};

const FONTE_TEXTO = "'Inter', 'Segoe UI', Arial, sans-serif";
const FONTE_GANCHO = "'Anton', 'Arial Narrow', Impact, sans-serif";

const PALETA = {
  escuro: '#0D1015',
  escuroGrafite: '#16181D',
  claroBase: '#F6F5F1',
  claroCentro: '#FFFFFF',
  claroBorda: '#EAE8E0',
  tinta: '#14171C',
  tintaSuave: '#474D57',
  cinza: '#7D8490',
  vermelho: '#C81E1E',
  vermelhoVivo: '#E11D48',
  azulEstudio: '#1D4EFF',
  verdeEstudio: '#059669',
  verdeBrilho: '#10B981',
  trilho: '#E5E3DA',
} as const;

const TAKE_GANCHO = 'pilotos/01_balanca/takes/01_gancho.mp4';
const TAKE_GRAOS = 'pilotos/01_balanca/takes/03_prato_tara.mp4';
const BALANCA_IMG = 'nova-direcao/balanca.png';
const AUDIO_LOCUCAO = 'pilotos/01_balanca_audio.mp3';

const F_VIRADA_COZINHA = 33;
const F_TENSAO = 66;
const F_EXPLOSAO = 93;
const F_SUBCENA_ROTINA = 134;
const F_FIM = 180;

const PALAVRAS_GANCHO = [
  {texto: 'TEM UM', start: 0, end: 7},
  {texto: 'ERRO', start: 7, end: 14},
  {texto: 'SILENCIOSO', start: 14, end: 33},
  {texto: 'NA SUA', start: 33, end: 42},
  {texto: 'COZINHA', start: 42, end: 56},
  {texto: 'QUE PODE', start: 56, end: 69},
  {texto: 'SABOTAR', start: 69, end: 84},
];

const BARRAS_VARIACAO = [
  {dia: 'SEG', gramas: 28, pct: 0.44, delay: 0},
  {dia: 'TER', gramas: 47, pct: 0.78, delay: 4},
  {dia: 'QUA', gramas: 19, pct: 0.30, delay: 8},
  {dia: 'QUI', gramas: 52, pct: 0.88, delay: 12},
];

const GradeEditorialDiscreta: React.FC<{frame: number; watermarkX: number}> = ({frame, watermarkX}) => {
  const driftX = (frame * 0.16) % 48;
  const driftY = (frame * 0.08) % 48;
  return (
    <>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(20,23,28,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(20,23,28,0.045) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          backgroundPosition: `${driftX}px ${driftY}px`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 48,
          top: 235,
          fontFamily: FONTE_GANCHO,
          fontSize: 210,
          lineHeight: 0.9,
          letterSpacing: 6,
          color: 'rgba(20,23,28,0.045)',
          transform: `translateX(${watermarkX}px)`,
          whiteSpace: 'nowrap',
          userSelect: 'none',
        }}
      >
        ANÁLISE REAL
      </div>
    </>
  );
};

export const GanchoVisao6s: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // --- Controle de fases e transição escuro -> claro no frame 93 ---
  const emSplit = frame >= F_EXPLOSAO;
  const aberturaSplit = interpolate(frame, [F_EXPLOSAO, F_EXPLOSAO + 8], [0, 1], CUBIC_OUT);
  const desdeExplosao = Math.max(0, frame - F_EXPLOSAO);
  const ampShake = frame >= F_EXPLOSAO && frame < F_EXPLOSAO + 14 ? 14 * Math.exp(-desdeExplosao / 4.2) : 0;
  const shakeX = Math.sin(frame * 2.7) * ampShake;
  const shakeY = Math.cos(frame * 3.1) * ampShake * 0.65;

  // --- Fase 1 & 2 (0..93): take tela cheia + título cinético ---
  const pushInGancho = interpolate(frame, [0, F_TENSAO, F_EXPLOSAO], [1.0, 1.07, 1.15], CUBIC_INOUT);
  const escurecerTensao = interpolate(frame, [F_TENSAO, F_EXPLOSAO], [0, 0.52], CUBIC_IN);

  const springErro = spring({frame: Math.max(0, frame - 6), fps, config: {damping: 13, stiffness: 220, mass: 0.6}});
  const escalaErro = interpolate(springErro, [0, 1], [1.24, 1], CLAMP);

  const springCozinha = spring({
    frame: Math.max(0, frame - F_VIRADA_COZINHA),
    fps,
    config: {damping: 13, stiffness: 220, mass: 0.55},
  });

  const barraTensao = interpolate(frame, [F_TENSAO, F_EXPLOSAO - 2], [0, 0.88], CUBIC_INOUT);
  const escalaBalancaTensao = interpolate(frame, [F_TENSAO, F_EXPLOSAO - 1], [0.84, 1.05], CUBIC_OUT);
  const opBalancaTensao = interpolate(frame, [F_TENSAO, F_TENSAO + 8], [0, 1], CLAMP);

  // Linha luminosa do corte em y=850
  const linhaCorteScale = interpolate(frame, [F_EXPLOSAO, F_EXPLOSAO + 5], [0, 1], CUBIC_OUT);
  const linhaCorteOp = interpolate(frame, [F_EXPLOSAO + 5, F_EXPLOSAO + 14], [1, 0], CLAMP);
  const flashOp = frame >= F_EXPLOSAO && frame <= F_EXPLOSAO + 7 ? (1 - (frame - F_EXPLOSAO) / 7) * 0.72 : 0;

  // --- Fase 3 (93..180): Palco claro editorial vivo ---
  const kickSubcena =
    frame >= F_SUBCENA_ROTINA && frame < F_SUBCENA_ROTINA + 10
      ? 14 * Math.exp(-(frame - F_SUBCENA_ROTINA) / 3)
      : 0;
  const watermarkX = interpolate(frame, [F_EXPLOSAO, F_FIM], [36, -54], CLAMP);

  // Sub-cena 3A (96..134): -50% gigante + barras comparativas (entra logo após o rasgo abrir)
  const ent3A = spring({frame: Math.max(0, frame - (F_EXPLOSAO + 3)), fps, config: {damping: 14, stiffness: 200, mass: 0.6}});
  const sai3A = interpolate(frame, [F_SUBCENA_ROTINA - 8, F_SUBCENA_ROTINA], [0, 1], CUBIC_IN);
  const op3A = (1 - sai3A) * interpolate(frame, [F_EXPLOSAO + 3, F_EXPLOSAO + 7], [0, 1], CLAMP);
  const y3A = (1 - ent3A) * 28 - sai3A * 38;

  const contagem50 = Math.round(interpolate(frame, [F_EXPLOSAO + 4, F_EXPLOSAO + 20], [0, 50], CUBIC_OUT));
  const barraOlho = interpolate(frame, [F_EXPLOSAO + 7, F_EXPLOSAO + 26], [0, 0.86], CUBIC_OUT);
  const barraMeta = interpolate(frame, [F_EXPLOSAO + 11, F_EXPLOSAO + 28], [0, 0.42], CUBIC_OUT);

  // Sub-cena 3B (134..180): variação todo dia (4 barras de gramas) + carimbo SEM CONTROLE
  const ent3B = spring({
    frame: Math.max(0, frame - F_SUBCENA_ROTINA),
    fps,
    config: {damping: 13, stiffness: 200, mass: 0.6},
  });
  const op3B = interpolate(frame, [F_SUBCENA_ROTINA, F_SUBCENA_ROTINA + 5], [0, 1], CLAMP);
  const y3B = (1 - ent3B) * 40;

  const carimboSpring = spring({
    frame: Math.max(0, frame - (F_SUBCENA_ROTINA + 12)),
    fps,
    config: {damping: 10, stiffness: 240, mass: 0.5},
  });
  const carimboScale = interpolate(carimboSpring, [0, 1], [1.75, 1], CLAMP);
  const carimboOp = interpolate(frame, [F_SUBCENA_ROTINA + 12, F_SUBCENA_ROTINA + 16], [0, 1], CLAMP);

  // Balança de apoio dentro da Safe Zone (right <= 905px)
  const balancaTopX = interpolate(frame, [F_EXPLOSAO, F_SUBCENA_ROTINA, F_FIM], [562, 570, 556], CUBIC_INOUT);
  const balancaTopY =
    interpolate(ent3A, [0, 1], [485, 420], CLAMP) + Math.sin(frame * 0.08) * 5;
  const balancaRot = interpolate(ent3A, [0, 1], [6, -3], CLAMP);

  // Progresso na régua central (simula contexto dos 35s nos primeiros 6s)
  const progressoRegua = interpolate(frame, [F_EXPLOSAO, F_FIM], [0.08, 0.24], CLAMP);

  // Palavra ativa na legenda rápida da abertura (0..93)
  const palavraAtivaIdx = PALAVRAS_GANCHO.findIndex((p) => frame >= p.start && frame < p.end);

  return (
    <AbsoluteFill style={{backgroundColor: PALETA.escuro, overflow: 'hidden', fontFamily: FONTE_TEXTO}}>
      <style>
        {`@font-face {font-family: 'Anton'; src: url('${staticFile('fonts/Anton.ttf')}') format('truetype'); font-weight: 400;}` +
          `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-Regular.ttf')}') format('truetype'); font-weight: 400;}` +
          `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-SemiBold.ttf')}') format('truetype'); font-weight: 600;}` +
          `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-ExtraBold.ttf')}') format('truetype'); font-weight: 800;}`}
      </style>

      {/* ===================================================================== */}
      {/* CAMADA 50/50 (REVELADA NA EXPLOSÃO NO FRAME 93)                      */}
      {/* ===================================================================== */}
      <div style={{position: 'absolute', inset: 0, transform: `translate(${shakeX}px, ${shakeY}px)`}}>
        {/* PALCO SUPERIOR EDITORIAL CLARO (0..800px) */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 1080,
            height: 800,
            overflow: 'hidden',
            background: `radial-gradient(circle at 46% 42%, ${PALETA.claroCentro} 0%, ${PALETA.claroBase} 62%, ${PALETA.claroBorda} 100%)`,
          }}
        >
          <GradeEditorialDiscreta frame={frame} watermarkX={watermarkX} />

          {/* Cabeçalho discreto dentro da Safe Zone (top >= 155, left >= 48, right <= 912) */}
          <div
            style={{
              position: 'absolute',
              left: 52,
              top: 158,
              width: 856,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: PALETA.vermelho,
                }}
              />
              <span
                style={{
                  fontSize: 18,
                  fontWeight: 800,
                  letterSpacing: 3,
                  color: PALETA.tinta,
                }}
              >
                RELATÓRIO TÉCNICO
              </span>
            </div>
            <span
              style={{
                fontSize: 16,
                fontWeight: 700,
                letterSpacing: 2.5,
                color: PALETA.cinza,
              }}
            >
              TESTE 01 · BANCADA
            </span>
          </div>
          <div
            style={{
              position: 'absolute',
              left: 52,
              top: 194,
              width: 856,
              height: 1,
              backgroundColor: 'rgba(20,23,28,0.10)',
            }}
          />

          {/* Área cinética principal (ocupando largura útil com depth e balança integrada) */}
          <div style={{position: 'absolute', inset: 0, transform: `translateY(${-kickSubcena}px)`}}>
            {/* Produto flutuando com sombra realista à direita (respeita Safe Zone <= 905) */}
            <div
              style={{
                position: 'absolute',
                left: balancaTopX,
                top: balancaTopY,
                width: 335,
                height: 235,
                transform: `rotate(${balancaRot}deg)`,
                opacity: interpolate(frame, [F_EXPLOSAO + 3, F_EXPLOSAO + 9], [0, 1], CLAMP),
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: '12%',
                  bottom: 10,
                  width: '76%',
                  height: 32,
                  borderRadius: '50%',
                  background:
                    'radial-gradient(ellipse at center, rgba(20,23,28,0.28) 0%, rgba(20,23,28,0.08) 55%, rgba(20,23,28,0) 78%)',
                }}
              />
              <Img
                src={staticFile(BALANCA_IMG)}
                style={{width: '100%', height: '100%', objectFit: 'contain'}}
              />
            </div>

            {/* SUB-CENA 3A (f96..f134): -50% gigante + barras comparativas */}
            {frame < F_SUBCENA_ROTINA + 2 ? (
              <div
                style={{
                  position: 'absolute',
                  left: 52,
                  top: 224,
                  width: 500,
                  opacity: op3A,
                  transform: `translateY(${y3A}px)`,
                }}
              >
                <div
                  style={{
                    display: 'inline-block',
                    padding: '6px 14px',
                    borderRadius: 6,
                    backgroundColor: 'rgba(200,30,30,0.10)',
                    color: PALETA.vermelho,
                    fontSize: 17,
                    fontWeight: 800,
                    letterSpacing: 2.5,
                  }}
                >
                  ERRO ACUMULADO NO OLHÔMETRO
                </div>

                <div
                  style={{
                    marginTop: 12,
                    fontFamily: FONTE_GANCHO,
                    fontSize: 176,
                    lineHeight: 0.92,
                    color: PALETA.vermelho,
                    fontVariantNumeric: 'tabular-nums',
                    letterSpacing: -1,
                  }}
                >
                  -{contagem50}%
                </div>

                <div style={{marginTop: 12, fontSize: 26, fontWeight: 700, color: PALETA.tinta}}>
                  do seu resultado vai pelo ralo
                </div>

                {/* Gráfico de barras grosso estilo template_alvo */}
                <div style={{marginTop: 34, width: 486}}>
                  <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 7}}>
                    <span style={{fontSize: 16, fontWeight: 800, letterSpacing: 1.5, color: PALETA.tinta}}>
                      COLHER NO OLHO
                    </span>
                    <span style={{fontSize: 17, fontWeight: 800, color: PALETA.vermelho}}>±50g DE DESVIO</span>
                  </div>
                  <div
                    style={{
                      width: '100%',
                      height: 26,
                      borderRadius: 13,
                      backgroundColor: PALETA.trilho,
                      border: '2px solid rgba(200,30,30,0.35)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${barraOlho * 100}%`,
                        height: '100%',
                        borderRadius: 11,
                        background: `linear-gradient(90deg, ${PALETA.vermelho}, ${PALETA.vermelhoVivo})`,
                      }}
                    />
                  </div>

                  <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 20, marginBottom: 7}}>
                    <span style={{fontSize: 16, fontWeight: 800, letterSpacing: 1.5, color: PALETA.tintaSuave}}>
                      BALANÇA DIGITAL
                    </span>
                    <span style={{fontSize: 17, fontWeight: 800, color: PALETA.verdeEstudio}}>PRECISÃO 1g</span>
                  </div>
                  <div
                    style={{
                      width: '100%',
                      height: 26,
                      borderRadius: 13,
                      backgroundColor: PALETA.trilho,
                      border: '2px solid rgba(5,150,105,0.35)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${barraMeta * 100}%`,
                        height: '100%',
                        borderRadius: 11,
                        background: `linear-gradient(90deg, ${PALETA.azulEstudio}, ${PALETA.verdeEstudio})`,
                      }}
                    />
                  </div>
                </div>

                {/* Rodapé editorial com peso visual para preencher o palco */}
                <div
                  style={{
                    marginTop: 34,
                    paddingTop: 16,
                    borderTop: '1px solid rgba(20,23,28,0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <div style={{width: 10, height: 10, borderRadius: 2, backgroundColor: PALETA.vermelho}} />
                  <span style={{fontSize: 16, fontWeight: 800, letterSpacing: 1.8, color: PALETA.tintaSuave}}>
                    DIFERENÇA DE ATÉ 45% NA MESMA RECEITA
                  </span>
                </div>
              </div>
            ) : null}

            {/* SUB-CENA 3B (f134..f180): Variação diária em cascata + Carimbo */}
            {frame >= F_SUBCENA_ROTINA - 2 ? (
              <div
                style={{
                  position: 'absolute',
                  left: 52,
                  top: 224,
                  width: 500,
                  opacity: op3B,
                  transform: `translateY(${y3B}px)`,
                }}
              >
                <div
                  style={{
                    display: 'inline-block',
                    padding: '6px 14px',
                    borderRadius: 6,
                    backgroundColor: PALETA.tinta,
                    color: '#FFFFFF',
                    fontSize: 17,
                    fontWeight: 800,
                    letterSpacing: 2.5,
                  }}
                >
                  MESMA COLHER · TODO DIA
                </div>

                <div
                  style={{
                    marginTop: 14,
                    fontFamily: FONTE_GANCHO,
                    fontSize: 70,
                    lineHeight: 0.98,
                    color: PALETA.tinta,
                    letterSpacing: 0.5,
                  }}
                >
                  NUNCA DÁ O <span style={{color: PALETA.vermelho}}>MESMO PESO</span>
                </div>

                {/* 4 barras animadas em cascata (stagger) */}
                <div style={{marginTop: 30, display: 'flex', flexDirection: 'column', gap: 18, width: 486}}>
                  {BARRAS_VARIACAO.map((item) => {
                    const fLocal = frame - (F_SUBCENA_ROTINA + item.delay);
                    const prog = interpolate(fLocal, [0, 14], [0, item.pct], CUBIC_OUT);
                    const gAtual = Math.round(interpolate(fLocal, [0, 14], [0, item.gramas], CUBIC_OUT));
                    const alta = item.gramas >= 45;
                    return (
                      <div key={item.dia} style={{display: 'flex', alignItems: 'center', gap: 14}}>
                        <div
                          style={{
                            width: 48,
                            fontSize: 17,
                            fontWeight: 800,
                            letterSpacing: 1.5,
                            color: PALETA.tintaSuave,
                          }}
                        >
                          {item.dia}
                        </div>
                        <div
                          style={{
                            flex: 1,
                            height: 26,
                            borderRadius: 8,
                            backgroundColor: PALETA.trilho,
                            overflow: 'hidden',
                            border: '1px solid rgba(20,23,28,0.08)',
                          }}
                        >
                          <div
                            style={{
                              width: `${prog * 100}%`,
                              height: '100%',
                              borderRadius: 7,
                              backgroundColor: alta ? PALETA.vermelho : PALETA.tinta,
                            }}
                          />
                        </div>
                        <div
                          style={{
                            width: 60,
                            textAlign: 'right',
                            fontFamily: FONTE_GANCHO,
                            fontSize: 32,
                            color: alta ? PALETA.vermelho : PALETA.tinta,
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {gAtual}g
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div
                  style={{
                    marginTop: 32,
                    paddingTop: 16,
                    borderTop: '1px solid rgba(20,23,28,0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <div style={{width: 10, height: 10, borderRadius: 2, backgroundColor: PALETA.vermelho}} />
                  <span style={{fontSize: 16, fontWeight: 800, letterSpacing: 1.8, color: PALETA.tintaSuave}}>
                    OSCILAÇÃO DE 19g A 52g NO OLHÔMETRO
                  </span>
                </div>

                {/* Selo inclinado batendo por cima do conjunto */}
                <div
                  style={{
                    position: 'absolute',
                    left: 535,
                    top: 30,
                    padding: '10px 22px',
                    borderRadius: 10,
                    border: `4px solid ${PALETA.vermelho}`,
                    backgroundColor: 'rgba(255,255,255,0.95)',
                    color: PALETA.vermelho,
                    fontSize: 23,
                    fontWeight: 800,
                    letterSpacing: 2.5,
                    whiteSpace: 'nowrap',
                    opacity: carimboOp,
                    transform: `rotate(-7deg) scale(${carimboScale})`,
                    boxShadow: '0 10px 24px rgba(200,30,30,0.18)',
                  }}
                >
                  SEM CONTROLE
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* DIVISÓRIA CENTRAL SLEEK ESCURA (800..900px) — ponte discreta azul/verde do estúdio */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 800,
            width: 1080,
            height: 100,
            background: 'linear-gradient(180deg, #161A22 0%, #0D1015 100%)',
            borderTop: '1px solid rgba(255,255,255,0.14)',
            borderBottom: '1px solid rgba(255,255,255,0.10)',
            overflow: 'hidden',
          }}
        >
          {/* Micro-régua discreta */}
          {Array.from({length: 36}, (_, i) => (
            <div
              key={`tick-div-${i}`}
              style={{
                position: 'absolute',
                left: 15 + i * 30,
                top: 10,
                width: 1,
                height: i % 5 === 0 ? 12 : 6,
                backgroundColor: 'rgba(255,255,255,0.20)',
              }}
            />
          ))}

          {/* Trilho e filete fino azul -> esmeralda */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 34,
              width: 1080,
              height: 5,
              backgroundColor: 'rgba(255,255,255,0.10)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 34,
              width: 1080 * progressoRegua,
              height: 5,
              background: `linear-gradient(90deg, ${PALETA.azulEstudio}, ${PALETA.verdeBrilho})`,
              boxShadow: `0 0 12px rgba(16,185,129,0.45)`,
            }}
          />

          {/* Cápsula central ANÁLISE REAL */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 52,
              transform: 'translateX(-50%)',
              padding: '7px 30px',
              borderRadius: 999,
              backgroundColor: '#0A0C10',
              border: '1px solid rgba(255,255,255,0.22)',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              boxShadow: '0 6px 18px rgba(0,0,0,0.45)',
            }}
          >
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: PALETA.verdeBrilho,
              }}
            />
            <span
              style={{
                color: '#FFFFFF',
                fontSize: 19,
                fontWeight: 800,
                letterSpacing: 3.5,
                whiteSpace: 'nowrap',
              }}
            >
              ANÁLISE REAL
            </span>
          </div>
        </div>

        {/* PALCO INFERIOR REAL (900..1920px) — troca real de take no frame 134 */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 900,
            width: 1080,
            height: 1020,
            backgroundColor: '#000000',
            overflow: 'hidden',
          }}
        >
          {frame < F_SUBCENA_ROTINA ? (
            <Loop durationInFrames={113}>
              <OffthreadVideo
                src={staticFile(TAKE_GANCHO)}
                muted
                style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 35%'}}
              />
            </Loop>
          ) : (
            <Sequence from={F_SUBCENA_ROTINA}>
              <OffthreadVideo
                src={staticFile(TAKE_GRAOS)}
                muted
                style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 42%'}}
              />
            </Sequence>
          )}

          {/* Sombra sutil sob a divisória */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 1080,
              height: 64,
              background: 'linear-gradient(180deg, rgba(0,0,0,0.45), rgba(0,0,0,0))',
            }}
          />

          {/* Pílula limpa dentro da Safe Zone (bottom <= 1540) */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 560, // 900 + 560 = 1460px (termina ~1514px <= 1540px)
              transform: 'translateX(-50%)',
              padding: '11px 28px',
              borderRadius: 999,
              backgroundColor: 'rgba(255,255,255,0.94)',
              boxShadow: '0 10px 26px rgba(0,0,0,0.28)',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <div
              style={{
                width: 9,
                height: 9,
                borderRadius: 5,
                backgroundColor: PALETA.vermelho,
              }}
            />
            <span
              style={{
                fontSize: 19,
                fontWeight: 800,
                letterSpacing: 2.5,
                color: PALETA.tinta,
                whiteSpace: 'nowrap',
              }}
            >
              {frame < F_SUBCENA_ROTINA ? 'PORÇÃO NO OLHÔMETRO' : 'DESPEJO SEM CONTROLE'}
            </span>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* CAMADA TELA CHEIA DE ABERTURA (0..93f) — CORTA EM y=850 NO FRAME 93   */}
      {/* ===================================================================== */}
      {aberturaSplit < 1 ? (
        <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
          {/* Metade superior da cortina (sobe na explosão) */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 1080,
              height: 850,
              overflow: 'hidden',
              transform: `translateY(${-860 * aberturaSplit}px)`,
            }}
          >
            <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}}>
              <Loop durationInFrames={113}>
                <OffthreadVideo
                  src={staticFile(TAKE_GANCHO)}
                  muted
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center 35%',
                    transform: `scale(${pushInGancho})`,
                  }}
                />
              </Loop>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: `linear-gradient(180deg, rgba(10,12,16,${0.76 + escurecerTensao * 0.2}) 0%, rgba(10,12,16,${0.42 + escurecerTensao * 0.4}) 48%, rgba(10,12,16,${0.55 + escurecerTensao * 0.35}) 100%)`,
                }}
              />
            </div>
          </div>

          {/* Metade inferior da cortina (desce na explosão) */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 850,
              width: 1080,
              height: 1070,
              overflow: 'hidden',
              transform: `translateY(${1080 * aberturaSplit}px)`,
            }}
          >
            <div style={{position: 'absolute', left: 0, top: -850, width: 1080, height: 1920}}>
              <Loop durationInFrames={113}>
                <OffthreadVideo
                  src={staticFile(TAKE_GANCHO)}
                  muted
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center 35%',
                    transform: `scale(${pushInGancho})`,
                  }}
                />
              </Loop>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: `linear-gradient(180deg, rgba(10,12,16,${0.76 + escurecerTensao * 0.2}) 0%, rgba(10,12,16,${0.42 + escurecerTensao * 0.4}) 48%, rgba(10,12,16,${0.55 + escurecerTensao * 0.35}) 100%)`,
                }}
              />
            </div>
          </div>

          {/* Elementos cinéticos sobre a abertura tela cheia (somem ao abrir) */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              opacity: 1 - interpolate(aberturaSplit, [0, 0.35], [0, 1], CLAMP),
            }}
          >
            {/* Selo discreto no topo seguro (alinhado ao eixo 480 da Safe Zone 40..920) */}
            <div
              style={{
                position: 'absolute',
                left: 480,
                top: 165,
                transform: 'translateX(-50%)',
                padding: '7px 20px',
                borderRadius: 999,
                backgroundColor: 'rgba(13,16,21,0.78)',
                border: '1px solid rgba(255,255,255,0.22)',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <div style={{width: 7, height: 7, borderRadius: 4, backgroundColor: PALETA.verdeBrilho}} />
              <span style={{color: '#FFFFFF', fontSize: 16, fontWeight: 800, letterSpacing: 3}}>
                ALERTA DE ROTINA
              </span>
            </div>

            {/* Bloco 1 (0..33f): ERRO SILENCIOSO */}
            {frame < F_VIRADA_COZINHA + 3 ? (
              <div
                style={{
                  position: 'absolute',
                  left: 40,
                  top: 250,
                  width: 880,
                  textAlign: 'center',
                  opacity: interpolate(frame, [0, 4, F_VIRADA_COZINHA - 3, F_VIRADA_COZINHA + 2], [0, 1, 1, 0], CLAMP),
                  transform: `scale(${escalaErro})`,
                }}
              >
                <div
                  style={{
                    fontFamily: FONTE_GANCHO,
                    fontSize: 204,
                    lineHeight: 0.94,
                    color: '#FFFFFF',
                    textShadow: '0 8px 28px rgba(0,0,0,0.65)',
                  }}
                >
                  ERRO
                </div>
                <div
                  style={{
                    fontFamily: FONTE_GANCHO,
                    fontSize: 166,
                    lineHeight: 0.94,
                    color: PALETA.vermelhoVivo,
                    textShadow: '0 8px 28px rgba(0,0,0,0.65)',
                  }}
                >
                  SILENCIOSO
                </div>
                <div
                  style={{
                    margin: '22px auto 0',
                    width: 460 * interpolate(frame, [7, 22], [0, 1], CUBIC_OUT),
                    height: 5,
                    borderRadius: 3,
                    background: `linear-gradient(90deg, ${PALETA.azulEstudio}, ${PALETA.verdeBrilho})`,
                  }}
                />
              </div>
            ) : null}

            {/* Bloco 2 (33..66f): NA SUA COZINHA */}
            {frame >= F_VIRADA_COZINHA - 2 && frame < F_TENSAO + 3 ? (
              <div
                style={{
                  position: 'absolute',
                  left: 40,
                  top: 265,
                  width: 880,
                  textAlign: 'center',
                  opacity: interpolate(
                    frame,
                    [F_VIRADA_COZINHA - 2, F_VIRADA_COZINHA + 4, F_TENSAO - 3, F_TENSAO + 2],
                    [0, 1, 1, 0],
                    CLAMP,
                  ),
                  transform: `scale(${interpolate(springCozinha, [0, 1], [1.18, 1], CLAMP)})`,
                }}
              >
                <div
                  style={{
                    fontFamily: FONTE_GANCHO,
                    fontSize: 184,
                    lineHeight: 0.95,
                    color: '#FFFFFF',
                    textShadow: '0 8px 28px rgba(0,0,0,0.65)',
                  }}
                >
                  NA SUA
                </div>
                <div
                  style={{
                    fontFamily: FONTE_GANCHO,
                    fontSize: 196,
                    lineHeight: 0.95,
                    color: '#FFFFFF',
                    textShadow: '0 8px 28px rgba(0,0,0,0.65)',
                  }}
                >
                  COZINHA
                </div>
              </div>
            ) : null}

            {/* Bloco 3 (66..93f): Tensão SABOTANDO + Balança surgindo */}
            {frame >= F_TENSAO ? (
              <div style={{position: 'absolute', inset: 0}}>
                <div
                  style={{
                    position: 'absolute',
                    left: 48,
                    top: 250,
                    width: 864,
                    textAlign: 'center',
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONTE_GANCHO,
                      fontSize: 158,
                      lineHeight: 0.95,
                      color: PALETA.vermelhoVivo,
                      textShadow: '0 8px 28px rgba(0,0,0,0.75)',
                    }}
                  >
                    SABOTANDO
                  </div>
                  <div
                    style={{
                      margin: '18px auto 0',
                      width: 560,
                      height: 14,
                      borderRadius: 7,
                      backgroundColor: 'rgba(255,255,255,0.16)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${barraTensao * 100}%`,
                        height: '100%',
                        backgroundColor: PALETA.vermelhoVivo,
                      }}
                    />
                  </div>
                </div>

                {/* Balança surge grande alinhada ao eixo central da Safe Zone (480px) */}
                <div
                  style={{
                    position: 'absolute',
                    left: 140,
                    top: 560,
                    width: 680,
                    height: 400,
                    opacity: opBalancaTensao,
                    transform: `scale(${escalaBalancaTensao})`,
                  }}
                >
                  <Img
                    src={staticFile(BALANCA_IMG)}
                    style={{width: '100%', height: '100%', objectFit: 'contain'}}
                  />
                </div>
              </div>
            ) : null}

            {/* Legenda cinética palavra-a-palavra na Safe Zone inferior (y=1380) */}
            {palavraAtivaIdx >= 0 ? (
              <div
                style={{
                  position: 'absolute',
                  left: 40,
                  top: 1380,
                  width: 880,
                  display: 'flex',
                  justifyContent: 'center',
                }}
              >
                <div
                  style={{
                    padding: '10px 28px',
                    borderRadius: 12,
                    backgroundColor: 'rgba(13,16,21,0.88)',
                    border: '2px solid rgba(255,255,255,0.85)',
                    boxShadow: '0 10px 28px rgba(0,0,0,0.55)',
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONTE_GANCHO,
                      fontSize: 54,
                      letterSpacing: 1.5,
                      color: '#FFFFFF',
                    }}
                  >
                    {PALAVRAS_GANCHO[palavraAtivaIdx].texto}
                  </span>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* Clarão e linha de corte da explosão (frame 93) */}
      {flashOp > 0 ? (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 850,
            width: 960,
            height: 420,
            transform: 'translate(-50%, -50%)',
            background:
              'radial-gradient(ellipse at center, rgba(255,255,255,0.88) 0%, rgba(29,78,255,0.28) 45%, rgba(0,0,0,0) 75%)',
            opacity: flashOp,
            pointerEvents: 'none',
          }}
        />
      ) : null}

      {emSplit && linhaCorteOp > 0 ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 848,
            width: 1080,
            height: 5,
            transform: `scaleX(${linhaCorteScale})`,
            transformOrigin: 'center center',
            background: `linear-gradient(90deg, ${PALETA.azulEstudio}, #FFFFFF, ${PALETA.verdeBrilho})`,
            opacity: linhaCorteOp,
          }}
        />
      ) : null}

      {/* ===================================================================== */}
      {/* ÁUDIO REAL DA LOCUÇÃO (COM FADE-OUT SUAVE NO FINAL) + SFX SECOS       */}
      {/* ===================================================================== */}
      <Audio
        src={staticFile(AUDIO_LOCUCAO)}
        volume={(f) => interpolate(f, [F_FIM - 12, F_FIM], [1, 0], CLAMP)}
      />
      <Sequence from={7} durationInFrames={10}>
        <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.45} />
      </Sequence>
      <Sequence from={F_VIRADA_COZINHA} durationInFrames={10}>
        <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={F_EXPLOSAO} durationInFrames={18}>
        <Audio src={staticFile('nova-direcao/sfx_baque_seco.mp3')} volume={0.85} />
      </Sequence>
      <Sequence from={F_EXPLOSAO} durationInFrames={16}>
        <Audio src={staticFile('nova-direcao/sfx_ar_limpo.mp3')} volume={0.45} />
      </Sequence>
      <Sequence from={F_SUBCENA_ROTINA} durationInFrames={12}>
        <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.55} />
      </Sequence>
    </AbsoluteFill>
  );
};
