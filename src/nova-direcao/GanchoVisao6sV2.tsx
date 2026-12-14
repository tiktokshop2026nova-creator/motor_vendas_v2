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

// Gancho v2 de 6s (180 frames @ 30fps) — Ritmo dinâmico aprovado na v1 + Padrão gráfico Swiss-Editorial da referência.
// 0–93f: Abertura tela cheia cinética (ERRO SILENCIOSO -> NA SUA COZINHA -> SABOTANDO + balança)
// 93f:   Corte/explosão escuro -> claro com linha fina em y=860
// 93–180f: Palco editorial preciso (grade milimétrica + cantoneiras + balança grande à esquerda +
//          manchete Anton condensada + card flutuante com -50%, comparativo 100g vs ~200g e régua segmentada
//          verde->âmbar->vermelho; troca rápida aos 134f para "TODO DIA NO OLHÔMETRO")

const CLAMP = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const CUBIC_OUT = {...CLAMP, easing: Easing.out(Easing.cubic)};
const CUBIC_IN = {...CLAMP, easing: Easing.in(Easing.cubic)};
const CUBIC_INOUT = {...CLAMP, easing: Easing.inOut(Easing.cubic)};

const FONTE_TEXTO = "'Inter', 'Segoe UI', Arial, sans-serif";
const FONTE_GANCHO = "'Anton', 'Arial Narrow', Impact, sans-serif";

const COR = {
  escuro: '#0D1015',
  papelTopo: '#FAFAF7',
  papelBase: '#F2F1EC',
  papelBorda: '#E7E5DD',
  tinta: '#16181D',
  tintaSuave: '#4A4F5A',
  cinza: '#7B818C',
  vermelho: '#C81E1E',
  vermelhoVivo: '#E11D48',
  azul: '#1D4EFF',
  verde: '#059669',
  verdeBrilho: '#10B981',
  ambar: '#F59E0B',
  trilho: '#E6E4DC',
} as const;

const TAKE_GANCHO = 'pilotos/01_balanca/takes/01_gancho.mp4';
const TAKE_GRAOS = 'pilotos/01_balanca/takes/03_prato_tara.mp4';
const BALANCA_IMG = 'nova-direcao/balanca.png';
const AUDIO_LOCUCAO = 'pilotos/01_balanca_audio.mp3';

const F_VIRADA_COZINHA = 33;
const F_TENSAO = 66;
const F_EXPLOSAO = 93;
const F_SUBCENA_2 = 134;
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

// Cruzes técnicas nos cruzamentos da grade (espaçamento limpo 176px)
const CRUZES_X = [108, 496, 868];
const CRUZES_Y = [244, 420, 596, 772];

const MalhaArquitetonica: React.FC<{frame: number}> = ({frame}) => {
  const driftX = (frame * 0.14) % 44;
  const driftY = (frame * 0.08) % 44;
  return (
    <>
      {/* Grade milimétrica sutil sobre papel claro */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(22,24,29,0.048) 1px, transparent 1px), linear-gradient(90deg, rgba(22,24,29,0.048) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
          backgroundPosition: `${driftX}px ${driftY}px`,
        }}
      />

      {/* Cruzes (+) discretas nos pontos da malha */}
      {CRUZES_Y.map((y) =>
        CRUZES_X.map((x) => (
          <div
            key={`cruz-${x}-${y}`}
            style={{
              position: 'absolute',
              left: x - 8,
              top: y - 11,
              width: 16,
              fontSize: 18,
              fontWeight: 300,
              lineHeight: 1,
              textAlign: 'center',
              color: 'rgba(22,24,29,0.28)',
            }}
          >
            +
          </div>
        )),
      )}

      {/* Cantoneiras finas (L-brackets) nos 4 cantos da Safe Zone (42..918 x 154..826) */}
      <div style={{position: 'absolute', left: 42, top: 154, width: 22, height: 22, borderTop: `2.5px solid ${COR.azul}`, borderLeft: `2.5px solid ${COR.azul}`}} />
      <div style={{position: 'absolute', left: 896, top: 154, width: 22, height: 22, borderTop: `2.5px solid ${COR.azul}`, borderRight: `2.5px solid ${COR.azul}`}} />
      <div style={{position: 'absolute', left: 42, top: 804, width: 22, height: 22, borderBottom: `2.5px solid ${COR.azul}`, borderLeft: `2.5px solid ${COR.azul}`}} />
      <div style={{position: 'absolute', left: 896, top: 804, width: 22, height: 22, borderBottom: `2.5px solid ${COR.verde}`, borderRight: `2.5px solid ${COR.verde}`}} />

      {/* Réguas laterais finíssimas na altura central (y=320..560) */}
      <div style={{position: 'absolute', left: 42, top: 320, width: 1, height: 240, backgroundColor: 'rgba(22,24,29,0.14)'}} />
      <div style={{position: 'absolute', left: 917, top: 320, width: 1, height: 240, backgroundColor: 'rgba(22,24,29,0.14)'}} />
      {Array.from({length: 25}, (_, i) => {
        const y = 320 + i * 10;
        const longa = i % 5 === 0;
        const cor = i === 0 || i === 24 ? COR.azul : i === 15 ? COR.verde : 'rgba(29,78,255,0.35)';
        return (
          <React.Fragment key={`tick-side-${i}`}>
            <div style={{position: 'absolute', left: 42, top: y, width: longa ? 12 : 6, height: longa ? 2 : 1, backgroundColor: cor}} />
            <div style={{position: 'absolute', left: 918 - (longa ? 12 : 6), top: y, width: longa ? 12 : 6, height: longa ? 2 : 1, backgroundColor: cor}} />
          </React.Fragment>
        );
      })}
    </>
  );
};

// Barra segmentada elegante (verde -> âmbar -> vermelho) estilo painel de precisão
const BarraSegmentada: React.FC<{progresso: number}> = ({progresso}) => {
  const pct = Math.max(0, Math.min(1, progresso));
  return (
    <div style={{position: 'relative', width: '100%', height: 10, borderRadius: 5, backgroundColor: COR.trilho, overflow: 'hidden'}}>
      {/* Preenchimento contínuo em 3 zonas cromáticas */}
      <div
        style={{
          width: `${pct * 100}%`,
          height: '100%',
          background: `linear-gradient(90deg, ${COR.verde} 0%, ${COR.verde} 32%, ${COR.ambar} 32%, ${COR.ambar} 64%, ${COR.vermelho} 64%, ${COR.vermelho} 100%)`,
        }}
      />
      {/* Divisores brancos verticais criando os segmentos limpos */}
      {[16, 32, 48, 64, 82].map((pos) => (
        <div
          key={`seg-${pos}`}
          style={{
            position: 'absolute',
            left: `${pos}%`,
            top: 0,
            width: 2,
            height: 10,
            backgroundColor: '#FFFFFF',
          }}
        />
      ))}
    </div>
  );
};

export const GanchoVisao6sV2: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // --- Abertura e explosão escuro -> claro no frame 93 ---
  const emSplit = frame >= F_EXPLOSAO;
  const aberturaSplit = interpolate(frame, [F_EXPLOSAO, F_EXPLOSAO + 8], [0, 1], CUBIC_OUT);
  const desdeExplosao = Math.max(0, frame - F_EXPLOSAO);
  const ampShake = frame >= F_EXPLOSAO && frame < F_EXPLOSAO + 12 ? 12 * Math.exp(-desdeExplosao / 4) : 0;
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

  const linhaCorteScale = interpolate(frame, [F_EXPLOSAO, F_EXPLOSAO + 5], [0, 1], CUBIC_OUT);
  const linhaCorteOp = interpolate(frame, [F_EXPLOSAO + 5, F_EXPLOSAO + 14], [1, 0], CLAMP);
  const flashOp = frame >= F_EXPLOSAO && frame <= F_EXPLOSAO + 6 ? (1 - (frame - F_EXPLOSAO) / 6) * 0.65 : 0;

  // --- Fase 3 (93..180): Palco Swiss-Editorial idêntico ao padrão da referência ---
  const segundosRestantes = Math.max(31, 37 - Math.floor(frame / 30));
  const entBalanca = spring({frame: Math.max(0, frame - (F_EXPLOSAO + 2)), fps, config: {damping: 14, stiffness: 185, mass: 0.7}});
  const balancaX = interpolate(entBalanca, [0, 1], [-80, 56], CLAMP);
  const balancaFloatY = Math.sin(frame * 0.075) * 4;
  const balancaRot = interpolate(entBalanca, [0, 1], [-4, 0], CLAMP);

  // Sub-cena 3A (95..134): "VOCÊ ERRA A MEDIDA TODO DIA" + card "-50% / NA PRECISÃO SEM TARA / 100g vs ~200g"
  const ent3A = spring({frame: Math.max(0, frame - (F_EXPLOSAO + 3)), fps, config: {damping: 14, stiffness: 205, mass: 0.6}});
  const sai3A = interpolate(frame, [F_SUBCENA_2 - 7, F_SUBCENA_2], [0, 1], CUBIC_IN);
  const op3A = (1 - sai3A) * interpolate(frame, [F_EXPLOSAO + 3, F_EXPLOSAO + 7], [0, 1], CLAMP);
  const y3A = (1 - ent3A) * 28 - sai3A * 28;
  const contagem50 = Math.round(interpolate(frame, [F_EXPLOSAO + 4, F_EXPLOSAO + 18], [0, 50], CUBIC_OUT));
  const segProg3A = interpolate(frame, [F_EXPLOSAO + 6, F_EXPLOSAO + 26], [0, 0.92], CUBIC_OUT);

  // Sub-cena 3B (134..180): "METADE DO RESULTADO NO LIXO" + card "+45% / DESVIO NO OLHÔMETRO / REAL 100g vs PRATO 145g"
  const ent3B = spring({frame: Math.max(0, frame - F_SUBCENA_2), fps, config: {damping: 13, stiffness: 205, mass: 0.6}});
  const op3B = interpolate(frame, [F_SUBCENA_2, F_SUBCENA_2 + 5], [0, 1], CLAMP);
  const y3B = (1 - ent3B) * 32;
  const contagem45 = Math.round(interpolate(frame, [F_SUBCENA_2 + 2, F_SUBCENA_2 + 18], [0, 45], CUBIC_OUT));
  const segProg3B = interpolate(frame, [F_SUBCENA_2 + 4, F_SUBCENA_2 + 24], [0.2, 0.96], CUBIC_OUT);

  const palavraAtivaIdx = PALAVRAS_GANCHO.findIndex((p) => frame >= p.start && frame < p.end);

  return (
    <AbsoluteFill style={{backgroundColor: COR.escuro, overflow: 'hidden', fontFamily: FONTE_TEXTO}}>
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
        {/* PALCO SUPERIOR EDITORIAL CLARO (0..860px) */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 1080,
            height: 860,
            overflow: 'hidden',
            background: `radial-gradient(circle at 38% 45%, ${COR.papelTopo} 0%, ${COR.papelBase} 62%, ${COR.papelBorda} 100%)`,
          }}
        >
          <MalhaArquitetonica frame={frame} />

          {/* Cabeçalho minimalista top-left dentro da Safe Zone (top >= 165, left >= 68) */}
          <div style={{position: 'absolute', left: 74, top: 168}}>
            <div
              style={{
                fontSize: 16,
                fontWeight: 700,
                letterSpacing: 2.2,
                color: COR.tintaSuave,
              }}
            >
              RELATÓRIO TÉCNICO · LAB 01
            </div>
            <div
              style={{
                marginTop: 8,
                display: 'inline-block',
                padding: '3px 12px',
                borderRadius: 6,
                border: '1.5px solid rgba(22,24,29,0.28)',
                backgroundColor: 'rgba(255,255,255,0.65)',
                fontSize: 16,
                fontWeight: 700,
                letterSpacing: 1.5,
                fontVariantNumeric: 'tabular-nums',
                color: COR.tinta,
              }}
            >
              00:{String(segundosRestantes).padStart(2, '0')}
            </div>
          </div>

          {/* Produto grande à esquerda com sombra realista de estúdio */}
          <div
            style={{
              position: 'absolute',
              left: balancaX,
              top: 325 + balancaFloatY,
              width: 410,
              height: 300,
              transform: `rotate(${balancaRot}deg)`,
              opacity: interpolate(frame, [F_EXPLOSAO + 2, F_EXPLOSAO + 7], [0, 1], CLAMP),
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: '10%',
                bottom: 20,
                width: '80%',
                height: 38,
                borderRadius: '50%',
                background:
                  'radial-gradient(ellipse at center, rgba(22,24,29,0.34) 0%, rgba(22,24,29,0.12) 55%, rgba(22,24,29,0) 78%)',
              }}
            />
            <Img src={staticFile(BALANCA_IMG)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
          </div>

          {/* COLUNA DIREITA (x=488..900 dentro da Safe Zone <= 920): Manchete + Card Flutuante */}
          {/* SUB-CENA 3A (f96..f134) */}
          {frame < F_SUBCENA_2 + 2 ? (
            <div
              style={{
                position: 'absolute',
                left: 488,
                top: 205,
                width: 412,
                opacity: op3A,
                transform: `translateY(${y3A}px)`,
              }}
            >
              {/* Manchete condensada direto na malha (sem caixa) */}
              <div
                style={{
                  fontFamily: FONTE_GANCHO,
                  fontSize: 82,
                  lineHeight: 0.92,
                  letterSpacing: 0.5,
                  color: COR.tinta,
                }}
              >
                <div>VOCÊ ERRA</div>
                <div>A MEDIDA</div>
                <div>TODO DIA</div>
              </div>

              {/* Card flutuante branco limpo com sombra suave */}
              <div
                style={{
                  marginTop: 22,
                  width: 412,
                  padding: '24px 26px',
                  borderRadius: 18,
                  backgroundColor: '#FFFFFF',
                  border: '1px solid rgba(22,24,29,0.08)',
                  boxShadow:
                    '0 22px 44px rgba(22,24,29,0.12), 0 6px 14px rgba(22,24,29,0.06)',
                  boxSizing: 'border-box',
                }}
              >
                <div
                  style={{
                    fontFamily: FONTE_GANCHO,
                    fontSize: 96,
                    lineHeight: 0.9,
                    color: COR.vermelho,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  -{contagem50}%
                </div>
                <div
                  style={{
                    marginTop: 6,
                    fontSize: 18,
                    fontWeight: 800,
                    letterSpacing: 0.8,
                    color: COR.tinta,
                  }}
                >
                  NA PRECISÃO SEM TARA
                </div>

                <div style={{margin: '16px 0 14px', height: 1, backgroundColor: 'rgba(22,24,29,0.10)'}} />

                {/* Comparativo limpo em 3 colunas */}
                <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14}}>
                  <div>
                    <div style={{fontSize: 13, fontWeight: 700, letterSpacing: 1.2, color: COR.cinza}}>NO OLHO:</div>
                    <div style={{fontSize: 23, fontWeight: 800, color: COR.tintaSuave, fontVariantNumeric: 'tabular-nums'}}>
                      100g
                    </div>
                  </div>
                  <div style={{fontSize: 14, fontWeight: 800, letterSpacing: 1.5, color: COR.cinza}}>VS</div>
                  <div style={{textAlign: 'right'}}>
                    <div style={{fontSize: 13, fontWeight: 700, letterSpacing: 1.2, color: COR.vermelho}}>NO PRATO:</div>
                    <div style={{fontSize: 23, fontWeight: 800, color: COR.vermelho, fontVariantNumeric: 'tabular-nums'}}>
                      ~200g
                    </div>
                  </div>
                </div>

                <BarraSegmentada progresso={segProg3A} />
              </div>
            </div>
          ) : null}

          {/* SUB-CENA 3B (f134..f180) — troca rápida acompanhando a fala */}
          {frame >= F_SUBCENA_2 - 2 ? (
            <div
              style={{
                position: 'absolute',
                left: 488,
                top: 205,
                width: 412,
                opacity: op3B,
                transform: `translateY(${y3B}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: FONTE_GANCHO,
                  fontSize: 80,
                  lineHeight: 0.92,
                  letterSpacing: 0.5,
                  color: COR.tinta,
                }}
              >
                <div>SABOTANDO</div>
                <div>METADE DO</div>
                <div style={{color: COR.vermelho}}>RESULTADO</div>
              </div>

              <div
                style={{
                  marginTop: 22,
                  width: 412,
                  padding: '24px 26px',
                  borderRadius: 18,
                  backgroundColor: '#FFFFFF',
                  border: '1px solid rgba(22,24,29,0.08)',
                  boxShadow:
                    '0 22px 44px rgba(22,24,29,0.12), 0 6px 14px rgba(22,24,29,0.06)',
                  boxSizing: 'border-box',
                }}
              >
                <div
                  style={{
                    fontFamily: FONTE_GANCHO,
                    fontSize: 96,
                    lineHeight: 0.9,
                    color: COR.vermelho,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  +{contagem45}%
                </div>
                <div
                  style={{
                    marginTop: 6,
                    fontSize: 18,
                    fontWeight: 800,
                    letterSpacing: 0.8,
                    color: COR.tinta,
                  }}
                >
                  VARIAÇÃO DE UM DIA PRO OUTRO
                </div>

                <div style={{margin: '16px 0 14px', height: 1, backgroundColor: 'rgba(22,24,29,0.10)'}} />

                <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14}}>
                  <div>
                    <div style={{fontSize: 13, fontWeight: 700, letterSpacing: 1.2, color: COR.cinza}}>COLHER CHEIA:</div>
                    <div style={{fontSize: 23, fontWeight: 800, color: COR.tintaSuave, fontVariantNumeric: 'tabular-nums'}}>
                      28g → 52g
                    </div>
                  </div>
                  <div style={{fontSize: 14, fontWeight: 800, letterSpacing: 1.5, color: COR.cinza}}>VS</div>
                  <div style={{textAlign: 'right'}}>
                    <div style={{fontSize: 13, fontWeight: 700, letterSpacing: 1.2, color: COR.verde}}>META EXATA:</div>
                    <div style={{fontSize: 23, fontWeight: 800, color: COR.verde, fontVariantNumeric: 'tabular-nums'}}>
                      1g
                    </div>
                  </div>
                </div>

                <BarraSegmentada progresso={segProg3B} />
              </div>
            </div>
          ) : null}
        </div>

        {/* PALCO INFERIOR REAL (860..1920px) — troca de take no frame 134 */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 860,
            width: 1080,
            height: 1060,
            backgroundColor: '#000000',
            overflow: 'hidden',
          }}
        >
          {frame < F_SUBCENA_2 ? (
            <Loop durationInFrames={113}>
              <OffthreadVideo
                src={staticFile(TAKE_GANCHO)}
                muted
                style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 35%'}}
              />
            </Loop>
          ) : (
            <Sequence from={F_SUBCENA_2}>
              <OffthreadVideo
                src={staticFile(TAKE_GRAOS)}
                muted
                style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 42%'}}
              />
            </Sequence>
          )}

          {/* Vinheta suave sob a divisória */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 1080,
              height: 54,
              background: 'linear-gradient(180deg, rgba(0,0,0,0.28), rgba(0,0,0,0))',
            }}
          />

          {/* Pílula translúcida elegante dentro da Safe Zone (bottom <= 1540px) */}
          <div
            style={{
              position: 'absolute',
              left: 480,
              top: 605, // 860 + 605 = 1465px (termina ~1515px <= 1540px)
              transform: 'translateX(-50%)',
              padding: '10px 28px',
              borderRadius: 999,
              backgroundColor: 'rgba(246,245,241,0.86)',
              border: '1px solid rgba(22,24,29,0.16)',
              boxShadow: '0 8px 22px rgba(0,0,0,0.18)',
            }}
          >
            <span
              style={{
                fontSize: 17,
                fontWeight: 700,
                letterSpacing: 1.8,
                color: COR.tinta,
                whiteSpace: 'nowrap',
              }}
            >
              {frame < F_SUBCENA_2 ? 'TESTE EM BANCADA · DEMONSTRAÇÃO' : 'MEDIÇÃO REAL · SEM TARA'}
            </span>
          </div>
        </div>

        {/* DIVISÓRIA FINA EM y=860: linha arquitetônica + pílula escura ANÁLISE REAL */}
        <div
          style={{
            position: 'absolute',
            left: 42,
            top: 859,
            width: 876,
            height: 2,
            backgroundColor: COR.tinta,
          }}
        >
          <div style={{position: 'absolute', left: 0, top: -5, width: 2, height: 12, backgroundColor: COR.tinta}} />
          <div style={{position: 'absolute', right: 0, top: -5, width: 2, height: 12, backgroundColor: COR.tinta}} />
          {/* Filete fino de progresso azul -> esmeralda sobre a linha */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: `${interpolate(frame, [F_EXPLOSAO, F_FIM], [10, 26], CLAMP)}%`,
              height: 2,
              background: `linear-gradient(90deg, ${COR.azul}, ${COR.verdeBrilho})`,
            }}
          />
        </div>
        <div
          style={{
            position: 'absolute',
            left: 480,
            top: 860,
            transform: 'translate(-50%, -50%)',
            padding: '8px 28px',
            borderRadius: 999,
            backgroundColor: COR.tinta,
            border: '1.5px solid rgba(255,255,255,0.22)',
            boxShadow: '0 8px 20px rgba(0,0,0,0.28)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <div style={{width: 7, height: 7, borderRadius: 4, backgroundColor: '#FFFFFF'}} />
          <span
            style={{
              color: '#FFFFFF',
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: 3,
              whiteSpace: 'nowrap',
            }}
          >
            ANÁLISE REAL
          </span>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* CAMADA TELA CHEIA DE ABERTURA (0..93f) — RITMO APROVADO               */}
      {/* ===================================================================== */}
      {aberturaSplit < 1 ? (
        <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
          {/* Metade superior */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 1080,
              height: 860,
              overflow: 'hidden',
              transform: `translateY(${-870 * aberturaSplit}px)`,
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

          {/* Metade inferior */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 860,
              width: 1080,
              height: 1060,
              overflow: 'hidden',
              transform: `translateY(${1070 * aberturaSplit}px)`,
            }}
          >
            <div style={{position: 'absolute', left: 0, top: -860, width: 1080, height: 1920}}>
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

          {/* Elementos cinéticos de abertura */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              opacity: 1 - interpolate(aberturaSplit, [0, 0.35], [0, 1], CLAMP),
            }}
          >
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
              <div style={{width: 7, height: 7, borderRadius: 4, backgroundColor: COR.verdeBrilho}} />
              <span style={{color: '#FFFFFF', fontSize: 16, fontWeight: 800, letterSpacing: 3}}>
                ALERTA DE ROTINA
              </span>
            </div>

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
                    color: COR.vermelhoVivo,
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
                    background: `linear-gradient(90deg, ${COR.azul}, ${COR.verdeBrilho})`,
                  }}
                />
              </div>
            ) : null}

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

            {frame >= F_TENSAO ? (
              <div style={{position: 'absolute', inset: 0}}>
                <div style={{position: 'absolute', left: 48, top: 250, width: 864, textAlign: 'center'}}>
                  <div
                    style={{
                      fontFamily: FONTE_GANCHO,
                      fontSize: 158,
                      lineHeight: 0.95,
                      color: COR.vermelhoVivo,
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
                        backgroundColor: COR.vermelhoVivo,
                      }}
                    />
                  </div>
                </div>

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
                  <Img src={staticFile(BALANCA_IMG)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
                </div>
              </div>
            ) : null}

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
                  <span style={{fontFamily: FONTE_GANCHO, fontSize: 54, letterSpacing: 1.5, color: '#FFFFFF'}}>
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
            top: 860,
            width: 960,
            height: 360,
            transform: 'translate(-50%, -50%)',
            background:
              'radial-gradient(ellipse at center, rgba(255,255,255,0.85) 0%, rgba(29,78,255,0.22) 45%, rgba(0,0,0,0) 75%)',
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
            top: 858,
            width: 1080,
            height: 4,
            transform: `scaleX(${linhaCorteScale})`,
            transformOrigin: 'center center',
            background: `linear-gradient(90deg, ${COR.azul}, #FFFFFF, ${COR.verdeBrilho})`,
            opacity: linhaCorteOp,
          }}
        />
      ) : null}

      {/* ÁUDIO REAL + SFX */}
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
      <Sequence from={F_SUBCENA_2} durationInFrames={12}>
        <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.55} />
      </Sequence>
    </AbsoluteFill>
  );
};
