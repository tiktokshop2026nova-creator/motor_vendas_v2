import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

// OrganismoVivo32s (900 frames @ 30fps = 30,0s)
// Inicia direto na animação Remotion (exclui fala inicial em câmera e exclui áudio de locução).
// Combina:
//   - Padrão gráfico Swiss-Editorial aprovado (#F6F5F1, grade fina, cantoneiras, hairline ANÁLISE REAL)
//   - Câmera Virtual 3D contínua (push-in, pan, zoom no visor LCD 380g -> 0.0g, pull-out)
//   - Profundidade em 3 planos (janelas anteriores recuam no espaço sem desaparecer no vazio)
//   - Micro-elementos brotando em sincronia com cada batida (digitação, riscos, contadores, arcos, carimbos)
//   - Base inferior preenchida com foto limpa de estúdio/produto em movimento discreto até o fechamento full

const CLAMP = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const CUBIC_OUT = {...CLAMP, easing: Easing.out(Easing.cubic)};
const CUBIC_IN = {...CLAMP, easing: Easing.in(Easing.cubic)};
const CUBIC_INOUT = {...CLAMP, easing: Easing.inOut(Easing.cubic)};

const FONTE_TEXTO = "'Inter', 'Segoe UI', Arial, sans-serif";
const FONTE_GANCHO = "'Anton', 'Arial Narrow', Impact, sans-serif";

const COR = {
  escuro: '#0D1015',
  escuroCard: '#14171C',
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
  laranja: '#FF6B00',
  trilho: '#E6E4DC',
} as const;

const BALANCA_IMG = 'nova-direcao/balanca.png';
const ARROZ_IMG = 'nova-direcao/tigela_arroz.jpg';
const BANCADA_IMG = 'nova-direcao/bancada_balanca.jpg';

// Marcos de cena (30fps · total 900 frames = 30s)
const F_SPLIT = 66;       // 2,2s: Explosão tela cheia -> split 50/50
const F_C03 = 66;         // 2,2s–5,2s: Seu cérebro te engana
const F_C04 = 156;        // 5,2s–8,5s: Você jura 100g vs ~200g (+100%)
const F_C05 = 255;        // 8,5s–11,8s: A diferença (Controle x Patinando +45%)
const F_C06 = 354;        // 11,8s–15,4s: Quebra de crença (Força de vontade -> Parar de ir no chute)
const F_C07 = 462;        // 15,4s–19,2s: Apoia o prato / Tara LCD zoom (380g -> 0.0g)
const F_C08 = 576;        // 19,2s–22,8s: Verdade exata 1g em 3 segundos
const F_C09 = 684;        // 22,8s–25,2s: Chega de chute (Sem erro)
const F_C10 = 756;        // 25,2s–27,2s: Link no carrinho laranja
const F_C11 = 816;        // 27,2s–28,6s: Passo final escuro (Entra lá e confere)
const F_C12 = 858;        // 28,6s–30,0s: Fechamento full + seta laranja
const F_FIM = 900;

const CRUZES_X = [108, 496, 868];
const CRUZES_Y = [244, 420, 596, 772];

// Malha Swiss-Editorial com modo claro ou escuro (para a virada da Cena 11)
const MalhaEditorial: React.FC<{frame: number; modoEscuro?: boolean}> = ({frame, modoEscuro = false}) => {
  const driftX = (frame * 0.16) % 44;
  const driftY = (frame * 0.09) % 44;
  const corLinha = modoEscuro ? 'rgba(255,255,255,0.06)' : 'rgba(22,24,29,0.048)';
  const corCruz = modoEscuro ? 'rgba(255,255,255,0.22)' : 'rgba(22,24,29,0.28)';
  const corRegua = modoEscuro ? 'rgba(255,255,255,0.16)' : 'rgba(22,24,29,0.14)';
  return (
    <>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `linear-gradient(${corLinha} 1px, transparent 1px), linear-gradient(90deg, ${corLinha} 1px, transparent 1px)`,
          backgroundSize: '44px 44px',
          backgroundPosition: `${driftX}px ${driftY}px`,
        }}
      />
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
              color: corCruz,
            }}
          >
            +
          </div>
        )),
      )}
      {/* Cantoneiras L-brackets */}
      <div style={{position: 'absolute', left: 42, top: 154, width: 22, height: 22, borderTop: `2.5px solid ${COR.azul}`, borderLeft: `2.5px solid ${COR.azul}`}} />
      <div style={{position: 'absolute', left: 896, top: 154, width: 22, height: 22, borderTop: `2.5px solid ${COR.azul}`, borderRight: `2.5px solid ${COR.azul}`}} />
      <div style={{position: 'absolute', left: 42, top: 804, width: 22, height: 22, borderBottom: `2.5px solid ${COR.azul}`, borderLeft: `2.5px solid ${COR.azul}`}} />
      <div style={{position: 'absolute', left: 896, top: 804, width: 22, height: 22, borderBottom: `2.5px solid ${COR.verde}`, borderRight: `2.5px solid ${COR.verde}`}} />

      {/* Réguas laterais finas */}
      <div style={{position: 'absolute', left: 42, top: 320, width: 1, height: 240, backgroundColor: corRegua}} />
      <div style={{position: 'absolute', left: 917, top: 320, width: 1, height: 240, backgroundColor: corRegua}} />
      {Array.from({length: 25}, (_, i) => {
        const y = 320 + i * 10;
        const longa = i % 5 === 0;
        const cor = i === 0 || i === 24 ? COR.azul : i === 15 ? COR.verde : 'rgba(29,78,255,0.35)';
        return (
          <React.Fragment key={`tick-${i}`}>
            <div style={{position: 'absolute', left: 42, top: y, width: longa ? 12 : 6, height: longa ? 2 : 1, backgroundColor: cor}} />
            <div style={{position: 'absolute', left: 918 - (longa ? 12 : 6), top: y, width: longa ? 12 : 6, height: longa ? 2 : 1, backgroundColor: cor}} />
          </React.Fragment>
        );
      })}
    </>
  );
};

// Barra segmentada verde -> âmbar -> vermelho
const BarraSegmentada: React.FC<{progresso: number}> = ({progresso}) => {
  const pct = Math.max(0, Math.min(1, progresso));
  return (
    <div style={{position: 'relative', width: '100%', height: 10, borderRadius: 5, backgroundColor: COR.trilho, overflow: 'hidden'}}>
      <div
        style={{
          width: `${pct * 100}%`,
          height: '100%',
          background: `linear-gradient(90deg, ${COR.verde} 0%, ${COR.verde} 32%, ${COR.ambar} 32%, ${COR.ambar} 64%, ${COR.vermelho} 64%, ${COR.vermelho} 100%)`,
        }}
      />
      {[16, 32, 48, 64, 82].map((pos) => (
        <div key={`seg-${pos}`} style={{position: 'absolute', left: `${pos}%`, top: 0, width: 2, height: 10, backgroundColor: '#FFFFFF'}} />
      ))}
    </div>
  );
};

// Helper para profundidade em 3 planos: entrada viva com perspective -> foco -> recuo para o fundo
const usarProfundidadeCena = (frame: number, fps: number, inicio: number, fim: number) => {
  const fRel = frame - inicio;
  const dur = fim - inicio;
  const ent = spring({frame: Math.max(0, fRel), fps, config: {damping: 14, stiffness: 200, mass: 0.62}});
  const sai = interpolate(fRel, [dur - 10, dur + 8], [0, 1], CUBIC_INOUT);
  const visivel = fRel >= -2 && fRel <= dur + 12;
  const escala = interpolate(ent, [0, 1], [0.92, 1], CLAMP) * interpolate(sai, [0, 1], [1, 0.86], CLAMP);
  const rotY = interpolate(ent, [0, 1], [6, 0], CLAMP) - sai * 5;
  const tx = (1 - ent) * 42 - sai * 75;
  const ty = (1 - ent) * 26 - sai * 18;
  const opacidade = interpolate(fRel, [-2, 4], [0, 1], CLAMP) * (1 - interpolate(sai, [0, 0.85], [0, 0.86], CLAMP)) * (1 - interpolate(sai, [0.85, 1], [0, 1], CLAMP));
  return {visivel, escala, rotY, tx, ty, opacidade, fRel, dur};
};

export const OrganismoVivo32s: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // --- Transição tela cheia -> split 50/50 (f66) & fechamento full (f858) ---
  const aberturaSplit = interpolate(frame, [F_SPLIT, F_SPLIT + 9], [0, 1], CUBIC_OUT);
  const desdeSplit = Math.max(0, frame - F_SPLIT);
  const shakeSplit = frame >= F_SPLIT && frame < F_SPLIT + 12 ? 12 * Math.exp(-desdeSplit / 3.8) : 0;
  const shakeX = Math.sin(frame * 2.8) * shakeSplit;
  const shakeY = Math.cos(frame * 3.2) * shakeSplit * 0.65;

  const fechaFull = interpolate(frame, [F_C12, F_C12 + 10], [0, 1], CUBIC_INOUT);

  // --- Rig de Câmera Virtual Contínua sobre o Palco Superior (0..860) ---
  // Dá push-in no card -50%/+100%, pan nas comparações e zoom dramático no visor LCD na Cena 07!
  let camZoom = 1 + 0.012 * Math.sin(frame * 0.04);
  let camX = Math.sin(frame * 0.03) * 6;
  let camY = Math.cos(frame * 0.035) * 4;

  if (frame >= F_C04 && frame < F_C05) {
    // Zoom suave dentro do card +100% e pull-out
    const zoomCard = interpolate(frame, [F_C04 + 18, F_C04 + 46, F_C04 + 78, F_C05 - 6], [1, 1.13, 1.13, 1], CUBIC_INOUT);
    const panCardX = interpolate(frame, [F_C04 + 18, F_C04 + 46, F_C04 + 78, F_C05 - 6], [0, -76, -76, 0], CUBIC_INOUT);
    const panCardY = interpolate(frame, [F_C04 + 18, F_C04 + 46, F_C04 + 78, F_C05 - 6], [0, -24, -24, 0], CUBIC_INOUT);
    camZoom *= zoomCard;
    camX += panCardX;
    camY += panCardY;
  } else if (frame >= F_C07 && frame < F_C08) {
    // Câmera Virtual entra direto no visor LCD (380g -> TARE -> 0.0g) e recua!
    const zoomVisor = interpolate(frame, [F_C07 + 20, F_C07 + 44, F_C07 + 84, F_C08 - 6], [1, 1.36, 1.36, 1], CUBIC_INOUT);
    const panVisorX = interpolate(frame, [F_C07 + 20, F_C07 + 44, F_C07 + 84, F_C08 - 6], [0, -145, -145, 0], CUBIC_INOUT);
    const panVisorY = interpolate(frame, [F_C07 + 20, F_C07 + 44, F_C07 + 84, F_C08 - 6], [0, -32, -32, 0], CUBIC_INOUT);
    camZoom *= zoomVisor;
    camX += panVisorX;
    camY += panVisorY;
  } else if (frame >= F_C11 && frame < F_C12) {
    camZoom *= interpolate(frame, [F_C11, F_C12], [1.0, 1.08], CUBIC_OUT);
  }

  // Câmera de abertura (0..66)
  const pushInAbertura = interpolate(frame, [0, F_SPLIT], [1.0, 1.14], CUBIC_INOUT);
  const spring2X = spring({frame: Math.max(0, frame - 8), fps, config: {damping: 11, stiffness: 240, mass: 0.55}});
  const badge2XScale = interpolate(spring2X, [0, 1], [1.65, 1], CLAMP);

  // Flash + linha laser na explosão (f66)
  const flashOp = frame >= F_SPLIT && frame <= F_SPLIT + 7 ? (1 - (frame - F_SPLIT) / 7) * 0.72 : 0;
  const linhaLaserScale = interpolate(frame, [F_SPLIT, F_SPLIT + 5], [0, 1], CUBIC_OUT);
  const linhaLaserOp = interpolate(frame, [F_SPLIT + 5, F_SPLIT + 14], [1, 0], CLAMP);

  // Progresso na régua central & relógio vivo (30s -> 00s)
  const segundosRestantes = Math.max(0, 30 - Math.floor(frame / 30));
  const progressoRegua = interpolate(frame, [F_SPLIT, F_C12], [0.06, 1.0], CLAMP);

  // Estados de cada beat
  const c03 = usarProfundidadeCena(frame, fps, F_C03, F_C04);
  const c04 = usarProfundidadeCena(frame, fps, F_C04, F_C05);
  const c05 = usarProfundidadeCena(frame, fps, F_C05, F_C06);
  const c06 = usarProfundidadeCena(frame, fps, F_C06, F_C07);
  const c07 = usarProfundidadeCena(frame, fps, F_C07, F_C08);
  const c08 = usarProfundidadeCena(frame, fps, F_C08, F_C09);
  const c09 = usarProfundidadeCena(frame, fps, F_C09, F_C10);
  const c10 = usarProfundidadeCena(frame, fps, F_C10, F_C11);
  const c11 = usarProfundidadeCena(frame, fps, F_C11, F_C12);

  // C03: texto digitando na barra de busca + badge -50%
  const textoBusca = '100g de arroz no olho...';
  const charsDigitados = Math.floor(interpolate(c03.fRel, [6, 36], [0, textoBusca.length], CLAMP));
  const cursorPisca = Math.floor(frame / 8) % 2 === 0;

  // C04: contagem +100% e barra
  const pctC04 = Math.round(interpolate(c04.fRel, [10, 34], [0, 100], CUBIC_OUT));
  const barC04 = interpolate(c04.fRel, [12, 42], [0.1, 0.94], CUBIC_OUT);

  // C05: barras comparativas 3D
  const barControle = interpolate(c05.fRel, [10, 34], [0, 0.56], CUBIC_OUT);
  const barPatinando = interpolate(c05.fRel, [14, 42], [0, 0.88], CUBIC_OUT);
  const pctPatinando = Math.round(interpolate(c05.fRel, [16, 40], [0, 45], CUBIC_OUT));

  // C06: risco na "Força de vontade" e ativação do card escuro
  const riscoC06 = interpolate(c06.fRel, [22, 34], [0, 1], CUBIC_OUT);
  const focaEscuro = interpolate(c06.fRel, [30, 44], [0, 1], CUBIC_OUT);

  // C07: prato pousa + botão TARE aperta + LCD vai de 380g -> 0.0g
  const pratoDropY = interpolate(c07.fRel, [4, 20], [-90, 0], CUBIC_OUT);
  const pratoOp = interpolate(c07.fRel, [4, 10], [0, 1], CLAMP);
  const cotaProg = interpolate(c07.fRel, [14, 30], [0, 1], CUBIC_OUT);
  const tareClicado = c07.fRel >= 48;
  const tarePulse = c07.fRel >= 44 && c07.fRel <= 54 ? Math.sin(((c07.fRel - 44) / 10) * Math.PI) : 0;

  // C08: arco 3 segundos + checklist focado
  const segArco = interpolate(c08.fRel, [10, 62], [0, 1], CUBIC_OUT);
  const segDisplay = interpolate(c08.fRel, [10, 62], [0, 3], CLAMP).toFixed(1);
  const check1 = c08.fRel >= 22;
  const check2 = c08.fRel >= 42;
  const seloVerdade = spring({frame: Math.max(0, c08.fRel - 56), fps, config: {damping: 11, stiffness: 230, mass: 0.5}});

  // C09: carimbo SEM ERRO
  const riscoC09 = interpolate(c09.fRel, [8, 22], [0, 1], CUBIC_OUT);
  const carimboC09 = spring({frame: Math.max(0, c09.fRel - 26), fps, config: {damping: 10, stiffness: 240, mass: 0.5}});

  // C12: Fechamento full seta laranja pulsante
  const setaBounce = Math.sin(frame * 0.25) * 10;

  const emModoEscuroPalco = frame >= F_C11;

  return (
    <AbsoluteFill style={{backgroundColor: COR.escuro, overflow: 'hidden', fontFamily: FONTE_TEXTO}}>
      <style>
        {`@font-face {font-family: 'Anton'; src: url('${staticFile('fonts/Anton.ttf')}') format('truetype'); font-weight: 400;}` +
          `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-Regular.ttf')}') format('truetype'); font-weight: 400;}` +
          `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-SemiBold.ttf')}') format('truetype'); font-weight: 600;}` +
          `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-ExtraBold.ttf')}') format('truetype'); font-weight: 800;}`}
      </style>

      {/* ===================================================================== */}
      {/* CAMADA PRINCIPAL 50/50 (REVELADA NO FRAME 66)                         */}
      {/* ===================================================================== */}
      <div style={{position: 'absolute', inset: 0, transform: `translate(${shakeX}px, ${shakeY}px)`}}>
        {/* PALCO SUPERIOR EDITORIAL VIVO (0..860px) */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 1080,
            height: 860,
            overflow: 'hidden',
            background: emModoEscuroPalco
              ? 'radial-gradient(circle at 50% 45%, #1E2430 0%, #11141A 70%, #0A0C10 100%)'
              : `radial-gradient(circle at 40% 45%, ${COR.papelTopo} 0%, ${COR.papelBase} 62%, ${COR.papelBorda} 100%)`,
          }}
        >
          {/* Filete fino azul->esmeralda no topo na Cena 11 */}
          {emModoEscuroPalco ? (
            <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 6, background: `linear-gradient(90deg, ${COR.azul}, ${COR.verdeBrilho})`, zIndex: 4}} />
          ) : null}

          <MalhaEditorial frame={frame} modoEscuro={emModoEscuroPalco} />

          {/* Micro-HUD Top-Left fixo na Safe Zone */}
          <div style={{position: 'absolute', left: 74, top: 168, zIndex: 5}}>
            <div style={{fontSize: 15, fontWeight: 800, letterSpacing: 2.4, color: emModoEscuroPalco ? 'rgba(255,255,255,0.65)' : COR.tintaSuave}}>
              RELATÓRIO TÉCNICO · LAB
            </div>
            <div
              style={{
                marginTop: 7,
                display: 'inline-block',
                padding: '3px 12px',
                borderRadius: 6,
                border: `1.5px solid ${emModoEscuroPalco ? 'rgba(255,255,255,0.28)' : 'rgba(22,24,29,0.28)'}`,
                backgroundColor: emModoEscuroPalco ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.72)',
                fontSize: 15,
                fontWeight: 700,
                letterSpacing: 1.5,
                fontVariantNumeric: 'tabular-nums',
                color: emModoEscuroPalco ? '#FFFFFF' : COR.tinta,
              }}
            >
              00:{String(segundosRestantes).padStart(2, '0')}
            </div>
          </div>

          {/* RIG DE CÂMERA VIRTUAL 3D (envolve todas as cenas do palco!) */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              transform: `translate(${camX}px, ${camY}px) scale(${camZoom})`,
              transformOrigin: 'center center',
            }}
          >
            {/* ---------------- CENA 03: SEU CÉREBRO TE ENGANA ---------------- */}
            {c03.visivel ? (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  opacity: c03.opacidade,
                  transform: `perspective(1200px) translate(${c03.tx}px, ${c03.ty}px) scale(${c03.escala}) rotateY(${c03.rotY}deg)`,
                }}
              >
                {/* Esquerda: Barra de digitação viva + Manchete + Tag -50% */}
                <div style={{position: 'absolute', left: 74, top: 244, width: 470}}>
                  {/* Janela de busca/cálculo digitando em tempo real */}
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '10px 18px',
                      borderRadius: 12,
                      backgroundColor: '#FFFFFF',
                      border: '1px solid rgba(22,24,29,0.12)',
                      boxShadow: '0 10px 24px rgba(22,24,29,0.08)',
                      marginBottom: 18,
                    }}
                  >
                    <div style={{width: 9, height: 9, borderRadius: 5, backgroundColor: COR.azul}} />
                    <span style={{fontSize: 18, fontWeight: 700, color: COR.tinta, fontFamily: FONTE_TEXTO}}>
                      {textoBusca.slice(0, charsDigitados)}
                      {cursorPisca && charsDigitados < textoBusca.length ? '|' : ''}
                    </span>
                  </div>

                  <div style={{fontFamily: FONTE_GANCHO, fontSize: 96, lineHeight: 0.92, color: COR.tinta}}>
                    <div>SEU CÉREBRO</div>
                    <div>TE ENGANA</div>
                  </div>

                  <div
                    style={{
                      marginTop: 20,
                      display: 'inline-block',
                      padding: '10px 22px',
                      borderRadius: 10,
                      backgroundColor: COR.vermelho,
                      color: '#FFFFFF',
                      fontSize: 22,
                      fontWeight: 800,
                      letterSpacing: 1.8,
                      transform: `scale(${interpolate(spring({frame: Math.max(0, c03.fRel - 24), fps, config: {damping: 11, stiffness: 220, mass: 0.5}}), [0, 1], [0.75, 1], CLAMP)})`,
                      opacity: interpolate(c03.fRel, [24, 30], [0, 1], CLAMP),
                      boxShadow: '0 12px 26px rgba(200,30,30,0.28)',
                    }}
                  >
                    -50% NO OLHÔMETRO
                  </div>
                </div>

                {/* Direita: Tigela de arroz realista + anel técnico giratório */}
                <div style={{position: 'absolute', left: 545, top: 278, width: 350, height: 350}}>
                  <div
                    style={{
                      position: 'absolute',
                      inset: -14,
                      borderRadius: '50%',
                      border: '2px dashed rgba(200,30,30,0.32)',
                      transform: `rotate(${frame * 0.8}deg)`,
                    }}
                  />
                  <Img
                    src={staticFile(ARROZ_IMG)}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      mixBlendMode: 'multiply',
                      transform: `translateY(${Math.sin(frame * 0.08) * 5}px)`,
                    }}
                  />
                </div>
              </div>
            ) : null}

            {/* ---------------- CENA 04: VOCÊ JURA 100g VS ~200g ---------------- */}
            {c04.visivel ? (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  opacity: c04.opacidade,
                  transform: `perspective(1200px) translate(${c04.tx}px, ${c04.ty}px) scale(${c04.escala}) rotateY(${c04.rotY}deg)`,
                }}
              >
                {/* Balança à esquerda */}
                <div style={{position: 'absolute', left: 60, top: 325 + Math.sin(frame * 0.075) * 4, width: 400, height: 290}}>
                  <div
                    style={{
                      position: 'absolute',
                      left: '10%',
                      bottom: 18,
                      width: '80%',
                      height: 36,
                      borderRadius: '50%',
                      background: 'radial-gradient(ellipse at center, rgba(22,24,29,0.30) 0%, rgba(22,24,29,0) 75%)',
                    }}
                  />
                  <Img src={staticFile(BALANCA_IMG)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
                </div>

                {/* Direita: Manchete + Card flutuante com +100% */}
                <div style={{position: 'absolute', left: 486, top: 205, width: 414}}>
                  <div style={{fontFamily: FONTE_GANCHO, fontSize: 82, lineHeight: 0.92, color: COR.tinta}}>
                    <div>VOCÊ JURA</div>
                    <div>100 GRAMAS</div>
                  </div>

                  <div
                    style={{
                      marginTop: 20,
                      width: 414,
                      padding: '24px 26px',
                      borderRadius: 18,
                      backgroundColor: '#FFFFFF',
                      border: '1px solid rgba(22,24,29,0.08)',
                      boxShadow: '0 24px 48px rgba(22,24,29,0.13), 0 6px 16px rgba(22,24,29,0.06)',
                      boxSizing: 'border-box',
                    }}
                  >
                    <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between'}}>
                      <div>
                        <div style={{fontSize: 13, fontWeight: 700, letterSpacing: 1.2, color: COR.cinza}}>NO OLHO:</div>
                        <div style={{fontSize: 28, fontWeight: 800, color: COR.tintaSuave, fontVariantNumeric: 'tabular-nums'}}>100g</div>
                      </div>
                      <div style={{fontSize: 15, fontWeight: 800, color: COR.cinza}}>VS</div>
                      <div style={{textAlign: 'right'}}>
                        <div style={{fontSize: 13, fontWeight: 700, letterSpacing: 1.2, color: COR.vermelho}}>NO PRATO:</div>
                        <div style={{fontSize: 28, fontWeight: 800, color: COR.vermelho, fontVariantNumeric: 'tabular-nums'}}>~200g</div>
                      </div>
                    </div>

                    <div
                      style={{
                        marginTop: 10,
                        fontFamily: FONTE_GANCHO,
                        fontSize: 94,
                        lineHeight: 0.9,
                        color: COR.vermelho,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      +{pctC04}%
                    </div>

                    <div style={{margin: '14px 0', height: 1, backgroundColor: 'rgba(22,24,29,0.10)'}} />
                    <BarraSegmentada progresso={barC04} />
                  </div>
                </div>
              </div>
            ) : null}

            {/* ---------------- CENA 05: A DIFERENÇA (DUELO 3D) ---------------- */}
            {c05.visivel ? (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  opacity: c05.opacidade,
                  transform: `perspective(1200px) translate(${c05.tx}px, ${c05.ty}px) scale(${c05.escala}) rotateY(${c05.rotY}deg)`,
                }}
              >
                <div style={{position: 'absolute', left: 48, top: 198, width: 864, textAlign: 'center', fontFamily: FONTE_GANCHO, fontSize: 88, lineHeight: 0.94, color: COR.tinta}}>
                  A DIFERENÇA
                </div>

                {/* Linha de referência tracejada atravessando os dois gráficos */}
                <div style={{position: 'absolute', left: 100, top: 446, width: 760, borderTop: '2px dashed rgba(22,24,29,0.25)', zIndex: 2}} />

                {/* Card Esquerdo: CONTROLE */}
                <div
                  style={{
                    position: 'absolute',
                    left: 96,
                    top: 306,
                    width: 364,
                    height: 410,
                    borderRadius: 20,
                    backgroundColor: '#FFFFFF',
                    border: '1px solid rgba(22,24,29,0.08)',
                    boxShadow: '0 24px 44px rgba(22,24,29,0.10)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    padding: '28px 24px',
                    boxSizing: 'border-box',
                  }}
                >
                  <div style={{width: 96, height: 220, display: 'flex', alignItems: 'flex-end', justifyContent: 'center'}}>
                    <div
                      style={{
                        width: 84,
                        height: `${barControle * 220}px`,
                        borderRadius: '14px 14px 6px 6px',
                        background: `linear-gradient(180deg, ${COR.verdeBrilho}, ${COR.verde})`,
                        boxShadow: '0 12px 24px rgba(5,150,105,0.28)',
                      }}
                    />
                  </div>
                  <div style={{marginTop: 22, fontFamily: FONTE_GANCHO, fontSize: 42, color: COR.verde}}>CONTROLE</div>
                  <div style={{marginTop: 4, fontSize: 16, fontWeight: 700, color: COR.tintaSuave}}>PRECISÃO REAL</div>
                </div>

                {/* Card Direito: PATINANDO +45% */}
                <div
                  style={{
                    position: 'absolute',
                    left: 500,
                    top: 306,
                    width: 364,
                    height: 410,
                    borderRadius: 20,
                    backgroundColor: '#FFFFFF',
                    border: '1px solid rgba(200,30,30,0.16)',
                    boxShadow: '0 24px 44px rgba(200,30,30,0.12)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    padding: '28px 24px',
                    boxSizing: 'border-box',
                  }}
                >
                  <div style={{fontFamily: FONTE_GANCHO, fontSize: 44, color: COR.vermelho, marginBottom: 6}}>+{pctPatinando}%</div>
                  <div style={{width: 96, height: 185, display: 'flex', alignItems: 'flex-end', justifyContent: 'center'}}>
                    <div
                      style={{
                        width: 84,
                        height: `${barPatinando * 185}px`,
                        borderRadius: '14px 14px 6px 6px',
                        background: `linear-gradient(180deg, ${COR.vermelhoVivo}, ${COR.vermelho})`,
                        boxShadow: '0 12px 26px rgba(200,30,30,0.32)',
                      }}
                    />
                  </div>
                  <div style={{marginTop: 22, fontFamily: FONTE_GANCHO, fontSize: 42, color: COR.vermelho}}>PATINANDO</div>
                  <div style={{marginTop: 4, fontSize: 16, fontWeight: 700, color: COR.tintaSuave}}>SEM MEDIDA</div>
                </div>
              </div>
            ) : null}

            {/* ---------------- CENA 06: QUEBRA DE CRENÇA ---------------- */}
            {c06.visivel ? (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  opacity: c06.opacidade,
                  transform: `perspective(1200px) translate(${c06.tx}px, ${c06.ty}px) scale(${c06.escala}) rotateY(${c06.rotY}deg)`,
                }}
              >
                {/* Topo: ✕ FORÇA DE VONTADE sendo cortada por risco vermelho */}
                <div
                  style={{
                    position: 'absolute',
                    left: 140,
                    top: 290,
                    width: 680,
                    padding: '28px 36px',
                    borderRadius: 18,
                    backgroundColor: '#FFFFFF',
                    border: '1px solid rgba(22,24,29,0.10)',
                    boxShadow: '0 18px 36px rgba(22,24,29,0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 20,
                    opacity: interpolate(riscoC06, [0, 1], [1, 0.45], CLAMP),
                    transform: `scale(${interpolate(riscoC06, [0, 1], [1, 0.94], CLAMP)})`,
                    boxSizing: 'border-box',
                  }}
                >
                  <div style={{fontSize: 38, fontWeight: 800, color: COR.vermelho}}>✕</div>
                  <div style={{fontFamily: FONTE_GANCHO, fontSize: 64, color: COR.tinta, letterSpacing: 1}}>
                    FORÇA DE VONTADE
                  </div>
                  {/* Risco diagonal animado */}
                  <div
                    style={{
                      position: 'absolute',
                      left: 24,
                      top: '50%',
                      width: `${riscoC06 * 92}%`,
                      height: 6,
                      borderRadius: 3,
                      backgroundColor: COR.vermelho,
                      transform: 'rotate(-2.2deg)',
                    }}
                  />
                </div>

                {/* Baixo: Card escuro hero ✓ PARAR DE IR NO CHUTE */}
                <div
                  style={{
                    position: 'absolute',
                    left: 110,
                    top: 465,
                    width: 740,
                    padding: '34px 40px',
                    borderRadius: 20,
                    backgroundColor: COR.escuroCard,
                    border: `2px solid rgba(16,185,129,${0.25 + 0.65 * focaEscuro})`,
                    boxShadow: `0 28px 54px rgba(13,16,21,${0.25 + 0.15 * focaEscuro})`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: interpolate(focaEscuro, [0, 0.2], [0.4, 1], CLAMP),
                    transform: `scale(${interpolate(focaEscuro, [0, 1], [0.92, 1.02], CLAMP)})`,
                    boxSizing: 'border-box',
                  }}
                >
                  <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 24,
                        backgroundColor: 'rgba(16,185,129,0.16)',
                        border: `2px solid ${COR.verdeBrilho}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: COR.verdeBrilho,
                        fontSize: 28,
                        fontWeight: 800,
                      }}
                    >
                      ✓
                    </div>
                    <div style={{fontFamily: FONTE_GANCHO, fontSize: 66, color: '#FFFFFF', letterSpacing: 1}}>
                      PARAR DE IR NO CHUTE
                    </div>
                  </div>
                  {/* Alvo pulsante */}
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: 28,
                      border: `3px solid ${COR.verdeBrilho}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transform: `scale(${1 + 0.08 * Math.sin(frame * 0.2)})`,
                    }}
                  >
                    <div style={{width: 24, height: 24, borderRadius: 12, backgroundColor: COR.verdeBrilho}} />
                  </div>
                </div>
              </div>
            ) : null}

            {/* ---------------- CENA 07: APOIA O PRATO / TARA ZOOM ---------------- */}
            {c07.visivel ? (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  opacity: c07.opacidade,
                  transform: `perspective(1200px) translate(${c07.tx}px, ${c07.ty}px) scale(${c07.escala}) rotateY(${c07.rotY}deg)`,
                }}
              >
                {/* Balança grande centro-esquerda */}
                <div style={{position: 'absolute', left: 95, top: 340, width: 430, height: 300}}>
                  <Img src={staticFile(BALANCA_IMG)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />

                  {/* Prato branco pousando sobre a balança */}
                  <div
                    style={{
                      position: 'absolute',
                      left: 105,
                      top: -12 + pratoDropY,
                      width: 230,
                      height: 110,
                      borderRadius: '50%',
                      background: 'radial-gradient(ellipse at 45% 38%, #FFFFFF 0%, #EFECE4 72%, #D8D4C9 100%)',
                      border: '2px solid rgba(22,24,29,0.12)',
                      boxShadow: '0 14px 24px rgba(22,24,29,0.22)',
                      opacity: pratoOp,
                    }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        left: 28,
                        top: 18,
                        width: 170,
                        height: 68,
                        borderRadius: '50%',
                        border: '1.5px solid rgba(22,24,29,0.08)',
                      }}
                    />
                  </div>

                  {/* Cotas finas azuis se desenhando */}
                  <div
                    style={{
                      position: 'absolute',
                      left: 20,
                      top: -26,
                      width: 390,
                      height: 2,
                      backgroundColor: 'rgba(29,78,255,0.55)',
                      transform: `scaleX(${cotaProg})`,
                    }}
                  />
                </div>

                {/* Janela Zoom LCD à direita: 380g -> TARE -> 0.0g */}
                <div
                  style={{
                    position: 'absolute',
                    left: 530,
                    top: 325,
                    width: 370,
                    padding: '22px 26px',
                    borderRadius: 18,
                    backgroundColor: '#FFFFFF',
                    border: `2px solid ${tareClicado ? COR.verdeBrilho : 'rgba(22,24,29,0.14)'}`,
                    boxShadow: '0 24px 50px rgba(22,24,29,0.16)',
                    boxSizing: 'border-box',
                  }}
                >
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14}}>
                    <span style={{fontSize: 14, fontWeight: 800, letterSpacing: 2, color: COR.tintaSuave}}>VISOR DIGITAL</span>
                    <span
                      style={{
                        padding: '4px 12px',
                        borderRadius: 6,
                        backgroundColor: tareClicado ? COR.verde : COR.azul,
                        color: '#FFFFFF',
                        fontSize: 13,
                        fontWeight: 800,
                        letterSpacing: 1.5,
                        transform: `scale(${1 - 0.12 * tarePulse})`,
                      }}
                    >
                      {tareClicado ? 'TARA OK' : 'TARE'}
                    </span>
                  </div>

                  {/* Tela LCD escura contrastada */}
                  <div
                    style={{
                      padding: '20px 24px',
                      borderRadius: 12,
                      backgroundColor: '#151B18',
                      border: '2px solid #2A352F',
                      display: 'flex',
                      alignItems: 'baseline',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: FONTE_GANCHO,
                        fontSize: 82,
                        lineHeight: 0.9,
                        color: tareClicado ? COR.verdeBrilho : '#E5E7EB',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {tareClicado ? '0.0g' : '380g'}
                    </span>
                    <span style={{fontSize: 16, fontWeight: 800, color: tareClicado ? COR.verdeBrilho : COR.cinza}}>
                      {tareClicado ? 'ZERADO' : 'PRATO'}
                    </span>
                  </div>

                  <div style={{marginTop: 14, fontSize: 17, fontWeight: 700, color: COR.tinta}}>
                    {tareClicado ? '✓ Peso do prato descontado' : 'Apoia o seu próprio prato'}
                  </div>
                </div>
              </div>
            ) : null}

            {/* ---------------- CENA 08: VERDADE EXATA 1g EM 3s ---------------- */}
            {c08.visivel ? (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  opacity: c08.opacidade,
                  transform: `perspective(1200px) translate(${c08.tx}px, ${c08.ty}px) scale(${c08.escala}) rotateY(${c08.rotY}deg)`,
                }}
              >
                {/* Balança à esquerda */}
                <div style={{position: 'absolute', left: 58, top: 325 + Math.sin(frame * 0.08) * 4, width: 395, height: 285}}>
                  <Img src={staticFile(BALANCA_IMG)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
                </div>

                {/* Card Hero à direita */}
                <div
                  style={{
                    position: 'absolute',
                    left: 482,
                    top: 230,
                    width: 420,
                    padding: '28px 30px',
                    borderRadius: 20,
                    backgroundColor: '#FFFFFF',
                    border: '1px solid rgba(22,24,29,0.08)',
                    boxShadow: '0 24px 48px rgba(22,24,29,0.13)',
                    boxSizing: 'border-box',
                  }}
                >
                  <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                    <div>
                      <div style={{fontFamily: FONTE_GANCHO, fontSize: 116, lineHeight: 0.88, color: COR.verde}}>1g</div>
                      <div style={{marginTop: 6, fontSize: 22, fontWeight: 800, color: COR.tinta}}>EM {segDisplay} SEGUNDOS</div>
                    </div>
                    {/* Cronômetro SVG circular */}
                    <svg width="84" height="84" viewBox="0 0 84 84">
                      <circle cx="42" cy="42" r="34" fill="none" stroke={COR.trilho} strokeWidth="7" />
                      <circle
                        cx="42"
                        cy="42"
                        r="34"
                        fill="none"
                        stroke={COR.verde}
                        strokeWidth="7"
                        strokeDasharray={213.6}
                        strokeDashoffset={213.6 * (1 - segArco)}
                        strokeLinecap="round"
                        transform="rotate(-90 42 42)"
                      />
                    </svg>
                  </div>

                  <div style={{margin: '18px 0 14px', height: 1, backgroundColor: 'rgba(22,24,29,0.10)'}} />

                  {/* Checklist em cascata com foco */}
                  <div style={{display: 'flex', flexDirection: 'column', gap: 10}}>
                    <div style={{fontSize: 20, fontWeight: 700, color: check1 ? COR.tinta : COR.cinza, opacity: check1 ? 1 : 0.45}}>
                      <span style={{color: COR.verde, marginRight: 8}}>✓</span> Apoia o próprio prato
                    </div>
                    <div style={{fontSize: 20, fontWeight: 700, color: check2 ? COR.tinta : COR.cinza, opacity: check2 ? 1 : 0.45}}>
                      <span style={{color: COR.verde, marginRight: 8}}>✓</span> Grama por grama
                    </div>
                  </div>

                  <div
                    style={{
                      marginTop: 18,
                      display: 'inline-block',
                      padding: '8px 20px',
                      borderRadius: 999,
                      backgroundColor: COR.verde,
                      color: '#FFFFFF',
                      fontSize: 16,
                      fontWeight: 800,
                      letterSpacing: 2,
                      transform: `scale(${interpolate(seloVerdade, [0, 1], [1.4, 1], CLAMP)})`,
                      opacity: interpolate(c08.fRel, [56, 60], [0, 1], CLAMP),
                    }}
                  >
                    VERDADE EXATA
                  </div>
                </div>
              </div>
            ) : null}

            {/* ---------------- CENA 09: CHEGA DE CHUTE ---------------- */}
            {c09.visivel ? (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  opacity: c09.opacidade,
                  transform: `perspective(1200px) translate(${c09.tx}px, ${c09.ty}px) scale(${c09.escala}) rotateY(${c09.rotY}deg)`,
                }}
              >
                <div style={{position: 'absolute', left: 48, top: 220, width: 864, textAlign: 'center', fontFamily: FONTE_GANCHO, fontSize: 94, color: COR.tinta}}>
                  CHEGA DE CHUTE
                </div>

                <div
                  style={{
                    position: 'absolute',
                    left: 140,
                    top: 345,
                    width: 680,
                    padding: '30px 34px',
                    borderRadius: 20,
                    backgroundColor: '#FFFFFF',
                    border: '1px solid rgba(22,24,29,0.10)',
                    boxShadow: '0 24px 48px rgba(22,24,29,0.12)',
                    boxSizing: 'border-box',
                  }}
                >
                  {/* Linha riscada */}
                  <div style={{position: 'relative', padding: '14px 20px', borderRadius: 12, backgroundColor: 'rgba(200,30,30,0.08)', opacity: interpolate(riscoC09, [0, 1], [1, 0.45], CLAMP)}}>
                    <div style={{fontSize: 28, fontWeight: 800, color: COR.vermelho, textAlign: 'center'}}>NO OLHÔMETRO · ±50g</div>
                    <div style={{position: 'absolute', left: 40, top: '50%', width: `${riscoC09 * 86}%`, height: 4, backgroundColor: COR.vermelho}} />
                  </div>

                  {/* Linha ativa */}
                  <div style={{marginTop: 18, padding: '16px 20px', borderRadius: 12, backgroundColor: 'rgba(5,150,105,0.12)', border: `2px solid ${COR.verde}`}}>
                    <div style={{fontSize: 30, fontWeight: 800, color: COR.verde, textAlign: 'center'}}>MEDIDA REAL · 1g</div>
                  </div>

                  {/* Carimbo SEM ERRO */}
                  <div
                    style={{
                      position: 'absolute',
                      right: 26,
                      bottom: -20,
                      padding: '8px 22px',
                      borderRadius: 10,
                      border: `4px solid ${COR.verde}`,
                      backgroundColor: '#FFFFFF',
                      color: COR.verde,
                      fontSize: 24,
                      fontWeight: 800,
                      letterSpacing: 2.5,
                      transform: `rotate(-7deg) scale(${interpolate(carimboC09, [0, 1], [1.6, 1], CLAMP)})`,
                      opacity: interpolate(c09.fRel, [26, 30], [0, 1], CLAMP),
                    }}
                  >
                    SEM ERRO
                  </div>
                </div>
              </div>
            ) : null}

            {/* ---------------- CENA 10: LINK NO CARRINHO LARANJA ---------------- */}
            {c10.visivel ? (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  opacity: c10.opacidade,
                  transform: `perspective(1200px) translate(${c10.tx}px, ${c10.ty}px) scale(${c10.escala}) rotateY(${c10.rotY}deg)`,
                }}
              >
                <div style={{position: 'absolute', left: 58, top: 325, width: 395, height: 285}}>
                  <Img src={staticFile(BALANCA_IMG)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
                </div>

                <div
                  style={{
                    position: 'absolute',
                    left: 482,
                    top: 240,
                    width: 420,
                    padding: '28px 30px',
                    borderRadius: 20,
                    backgroundColor: '#FFFFFF',
                    border: '1px solid rgba(22,24,29,0.10)',
                    boxShadow: '0 24px 48px rgba(22,24,29,0.14)',
                    boxSizing: 'border-box',
                  }}
                >
                  <div style={{fontFamily: FONTE_GANCHO, fontSize: 64, lineHeight: 0.94, color: COR.tinta}}>
                    <div>LINK NO</div>
                    <div>CARRINHO</div>
                    <div style={{color: COR.laranja}}>LARANJA</div>
                  </div>
                  <div style={{marginTop: 14, fontSize: 19, fontWeight: 700, color: COR.tintaSuave}}>
                    <span style={{color: COR.verde}}>✓</span> Prático e rápido
                  </div>
                  <div style={{marginTop: 6, fontSize: 19, fontWeight: 700, color: COR.tintaSuave}}>
                    <span style={{color: COR.verde}}>✓</span> Direto na sua rotina
                  </div>
                  <div
                    style={{
                      marginTop: 20,
                      display: 'inline-block',
                      padding: '10px 22px',
                      borderRadius: 999,
                      backgroundColor: COR.laranja,
                      color: '#FFFFFF',
                      fontSize: 17,
                      fontWeight: 800,
                      letterSpacing: 1.5,
                      transform: `scale(${1 + 0.04 * Math.sin(frame * 0.25)})`,
                    }}
                  >
                    CARRINHO LARANJA ↙
                  </div>
                </div>
              </div>
            ) : null}

            {/* ---------------- CENA 11: PASSO FINAL ESCURO ---------------- */}
            {c11.visivel ? (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  opacity: c11.opacidade,
                  transform: `perspective(1200px) translate(${c11.tx}px, ${c11.ty}px) scale(${c11.escala})`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div
                  style={{
                    padding: '8px 24px',
                    borderRadius: 999,
                    backgroundColor: COR.verde,
                    color: '#FFFFFF',
                    fontSize: 19,
                    fontWeight: 800,
                    letterSpacing: 3,
                  }}
                >
                  PASSO FINAL
                </div>
                <div
                  style={{
                    marginTop: 22,
                    fontFamily: FONTE_GANCHO,
                    fontSize: 126,
                    lineHeight: 0.94,
                    color: '#FFFFFF',
                    textAlign: 'center',
                    width: 864,
                  }}
                >
                  <div>ENTRA LÁ</div>
                  <div>E CONFERE</div>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* PALCO INFERIOR (860..1920px): Imagem do produto em bancada preenchendo limpo */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 860,
            width: 1080,
            height: 1060,
            backgroundColor: '#111418',
            overflow: 'hidden',
          }}
        >
          <Img
            src={staticFile(BANCADA_IMG)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 68%',
              transform: `scale(${interpolate(frame, [F_SPLIT, F_C12], [1.0, 1.05], CLAMP)})`,
            }}
          />
          <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 60, background: 'linear-gradient(180deg, rgba(0,0,0,0.35), rgba(0,0,0,0))'}} />
          {/* Pílula discreta dentro da Safe Zone (bottom <= 1540) */}
          <div
            style={{
              position: 'absolute',
              left: 480,
              top: 605,
              transform: 'translateX(-50%)',
              padding: '9px 26px',
              borderRadius: 999,
              backgroundColor: 'rgba(246,245,241,0.88)',
              border: '1px solid rgba(22,24,29,0.16)',
              boxShadow: '0 8px 22px rgba(0,0,0,0.18)',
            }}
          >
            <span style={{fontSize: 16, fontWeight: 700, letterSpacing: 1.8, color: COR.tinta, whiteSpace: 'nowrap'}}>
              IMAGEM DO PRODUTO · PREENCHIMENTO
            </span>
          </div>
        </div>

        {/* DIVISÓRIA FINA EM y=860: linha arquitetônica + pílula ANÁLISE REAL */}
        <div style={{position: 'absolute', left: 42, top: 859, width: 876, height: 2, backgroundColor: emModoEscuroPalco ? 'rgba(255,255,255,0.28)' : COR.tinta}}>
          <div style={{position: 'absolute', left: 0, top: -5, width: 2, height: 12, backgroundColor: emModoEscuroPalco ? 'rgba(255,255,255,0.28)' : COR.tinta}} />
          <div style={{position: 'absolute', right: 0, top: -5, width: 2, height: 12, backgroundColor: emModoEscuroPalco ? 'rgba(255,255,255,0.28)' : COR.tinta}} />
          <div style={{position: 'absolute', left: 0, top: 0, width: `${progressoRegua * 100}%`, height: 2, background: `linear-gradient(90deg, ${COR.azul}, ${COR.verdeBrilho})`}} />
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
            border: '1.5px solid rgba(255,255,255,0.24)',
            boxShadow: '0 8px 20px rgba(0,0,0,0.32)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <div style={{width: 7, height: 7, borderRadius: 4, backgroundColor: COR.verdeBrilho}} />
          <span style={{color: '#FFFFFF', fontSize: 18, fontWeight: 800, letterSpacing: 3, whiteSpace: 'nowrap'}}>ANÁLISE REAL</span>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* CAMADA TELA CHEIA DE ABERTURA (0..66f): QUASE O DOBRO 2X -> EXPLOSÃO  */}
      {/* ===================================================================== */}
      {aberturaSplit < 1 ? (
        <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
          {/* Metade superior */}
          <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 860, overflow: 'hidden', transform: `translateY(${-870 * aberturaSplit}px)`}}>
            <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}}>
              <Img src={staticFile(BANCADA_IMG)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 58%', transform: `scale(${pushInAbertura})`}} />
              <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(10,12,16,0.78) 0%, rgba(10,12,16,0.42) 50%, rgba(10,12,16,0.62) 100%)'}} />
            </div>
          </div>
          {/* Metade inferior */}
          <div style={{position: 'absolute', left: 0, top: 860, width: 1080, height: 1060, overflow: 'hidden', transform: `translateY(${1070 * aberturaSplit}px)`}}>
            <div style={{position: 'absolute', left: 0, top: -860, width: 1080, height: 1920}}>
              <Img src={staticFile(BANCADA_IMG)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 58%', transform: `scale(${pushInAbertura})`}} />
              <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(10,12,16,0.78) 0%, rgba(10,12,16,0.42) 50%, rgba(10,12,16,0.62) 100%)'}} />
            </div>
          </div>

          {/* Título explosivo na Safe Zone */}
          <div style={{position: 'absolute', inset: 0, opacity: 1 - interpolate(aberturaSplit, [0, 0.35], [0, 1], CLAMP)}}>
            <div style={{position: 'absolute', left: 48, top: 240, width: 864, textAlign: 'center'}}>
              <div style={{fontFamily: FONTE_GANCHO, fontSize: 168, lineHeight: 0.94, color: '#FFFFFF', textShadow: '0 10px 30px rgba(0,0,0,0.65)'}}>
                QUASE O DOBRO
              </div>
              <div style={{marginTop: 12, display: 'inline-flex', alignItems: 'center', gap: 18}}>
                <span style={{fontFamily: FONTE_GANCHO, fontSize: 82, color: '#FFFFFF', textShadow: '0 8px 24px rgba(0,0,0,0.65)'}}>
                  DO QUE VOCÊ ACHA
                </span>
                <span
                  style={{
                    padding: '6px 22px',
                    borderRadius: 12,
                    backgroundColor: COR.vermelhoVivo,
                    fontFamily: FONTE_GANCHO,
                    fontSize: 82,
                    color: '#FFFFFF',
                    transform: `scale(${badge2XScale})`,
                    boxShadow: '0 10px 28px rgba(225,29,72,0.45)',
                  }}
                >
                  2X
                </span>
              </div>
              <div
                style={{
                  margin: '24px auto 0',
                  width: 540 * interpolate(frame, [6, 36], [0, 1], CUBIC_OUT),
                  height: 5,
                  borderRadius: 3,
                  background: `linear-gradient(90deg, ${COR.azul}, ${COR.verdeBrilho})`,
                }}
              />
            </div>

            {/* Pílula foco na base segura */}
            <div style={{position: 'absolute', left: 480, top: 1380, transform: 'translateX(-50%)', padding: '10px 26px', borderRadius: 12, backgroundColor: 'rgba(13,16,21,0.88)', border: '2px solid rgba(255,255,255,0.82)'}}>
              <span style={{fontFamily: FONTE_GANCHO, fontSize: 48, letterSpacing: 1.5, color: '#FFFFFF'}}>
                {frame < 34 ? 'PROVA VISUAL' : 'NA BALANÇA'}
              </span>
            </div>
          </div>
        </div>
      ) : null}

      {/* Clarão e linha de corte da explosão (frame 66) */}
      {flashOp > 0 ? (
        <div style={{position: 'absolute', left: '50%', top: 860, width: 980, height: 360, transform: 'translate(-50%, -50%)', background: 'radial-gradient(ellipse at center, rgba(255,255,255,0.88) 0%, rgba(29,78,255,0.25) 45%, rgba(0,0,0,0) 75%)', opacity: flashOp, pointerEvents: 'none'}} />
      ) : null}
      {frame >= F_SPLIT && linhaLaserOp > 0 ? (
        <div style={{position: 'absolute', left: 0, top: 858, width: 1080, height: 4, transform: `scaleX(${linhaLaserScale})`, background: `linear-gradient(90deg, ${COR.azul}, #FFFFFF, ${COR.verdeBrilho})`, opacity: linhaLaserOp}} />
      ) : null}

      {/* ===================================================================== */}
      {/* CENA 12: FECHAMENTO FULL (858..900f) + SETA LARANJA #FF6B00           */}
      {/* ===================================================================== */}
      {fechaFull > 0 ? (
        <div style={{position: 'absolute', inset: 0, opacity: fechaFull, backgroundColor: '#0D1015'}}>
          <Img
            src={staticFile(BANCADA_IMG)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 62%',
              transform: `scale(${interpolate(fechaFull, [0, 1], [1.08, 1.0], CUBIC_OUT)})`,
            }}
          />
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(10,12,16,0.82) 0%, rgba(10,12,16,0.22) 45%, rgba(10,12,16,0.72) 100%)'}} />

          <div style={{position: 'absolute', left: 48, top: 220, width: 864, textAlign: 'center'}}>
            <div style={{fontFamily: FONTE_GANCHO, fontSize: 138, lineHeight: 0.94, color: '#FFFFFF', textShadow: '0 8px 26px rgba(0,0,0,0.65)'}}>
              PEGA A SUA
            </div>
            <div style={{fontFamily: FONTE_GANCHO, fontSize: 146, lineHeight: 0.94, color: COR.verdeBrilho, textShadow: '0 8px 26px rgba(0,0,0,0.65)'}}>
              AGORA
            </div>
          </div>

          {/* Seta laranja #FF6B00 animada apontando para baixo-esquerda (carrinho nativo TikTok Shop) */}
          <div
            style={{
              position: 'absolute',
              left: 64 + setaBounce * 0.4,
              top: 1410 - setaBounce * 0.4,
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <svg width="86" height="86" viewBox="0 0 86 86">
              <path d="M70 16 L20 66 M20 66 L54 66 M20 66 L20 32" stroke={COR.laranja} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
          </div>
        </div>
      ) : null}

      {/* APENAS SFX FÍSICOS SECOS (SEM ÁUDIO DE LOCUÇÃO) */}
      <Sequence from={8} durationInFrames={10}>
        <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.45} />
      </Sequence>
      <Sequence from={F_SPLIT} durationInFrames={18}>
        <Audio src={staticFile('nova-direcao/sfx_baque_seco.mp3')} volume={0.85} />
      </Sequence>
      <Sequence from={F_SPLIT} durationInFrames={16}>
        <Audio src={staticFile('nova-direcao/sfx_ar_limpo.mp3')} volume={0.45} />
      </Sequence>
      <Sequence from={F_C04} durationInFrames={10}>
        <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.45} />
      </Sequence>
      <Sequence from={F_C05} durationInFrames={12}>
        <Audio src={staticFile('nova-direcao/sfx_ar_limpo.mp3')} volume={0.35} />
      </Sequence>
      <Sequence from={F_C06 + 30} durationInFrames={10}>
        <Audio src={staticFile('nova-direcao/sfx_baque_seco.mp3')} volume={0.55} />
      </Sequence>
      <Sequence from={F_C07 + 48} durationInFrames={10}>
        <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.65} />
      </Sequence>
      <Sequence from={F_C09 + 26} durationInFrames={12}>
        <Audio src={staticFile('nova-direcao/sfx_baque_seco.mp3')} volume={0.65} />
      </Sequence>
      <Sequence from={F_C12} durationInFrames={14}>
        <Audio src={staticFile('nova-direcao/sfx_ar_limpo.mp3')} volume={0.45} />
      </Sequence>
    </AbsoluteFill>
  );
};
