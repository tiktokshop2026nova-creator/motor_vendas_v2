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
import {encontrarGatilhoPalavra} from '../audio/sync';
import type {TimestampsFile} from '../types';
import timestampsBalancaJson from '../../pilotos/01_balanca_timestamps.json';

// Ritmo 35s (1050 frames @ 30fps): energia do gancho de 6s estendida ao arco completo.
// Explosoes em tela cheia (0-75, 480-570, 930-1050) intercaladas com palco claro 50/50.
// Curvas firmes: bezier (0.16,1,0.3,1) nas entradas, spring damping 20/stiffness 220 nos impactos.

const CLAMP = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const BEZ_OUT = {...CLAMP, easing: Easing.bezier(0.16, 1, 0.3, 1)};
const CUBIC_IN = {...CLAMP, easing: Easing.in(Easing.cubic)};
const CUBIC_INOUT = {...CLAMP, easing: Easing.inOut(Easing.cubic)};

const FONTE_TEXTO = "'Inter', 'Segoe UI', Arial, sans-serif";
const FONTE_GANCHO = "'Anton', 'Arial Narrow', Impact, sans-serif";

const COR = {
  base: '#F4F0E8',
  centro: '#FFFFFF',
  borda: '#EAE5D9',
  tinta: '#17191D',
  suave: '#4A4F57',
  cinza: '#7C828B',
  vermelho: '#E03131',
  verde: '#16A34A',
  verdePonto: '#22C55E',
  azul: '#2563EB',
  trilho: '#E7E2D6',
  escuro: '#151515',
  filete: 'rgba(23,25,29,0.10)',
} as const;

const TAKE_GANCHO = 'pilotos/01_balanca/takes/01_gancho.mp4';
const TAKE_TARA = 'pilotos/01_balanca/takes/03_prato_tara.mp4';
const OBJETO_SRC = 'nova-direcao/balanca.png';
const VOZ_SRC = 'pilotos/01_balanca_audio.mp3';

// Locucao real de 37,42s encaixada nos 35s: taxa proporcional e gatilhos divididos pela mesma taxa.
const TAXA_VOZ = 37.42 / 35;
const PALAVRAS = (timestampsBalancaJson as TimestampsFile).words;
const gatilho = (alvo: string, aPartirDeFrame: number, fallback: number): number => {
  const raw = encontrarGatilhoPalavra(PALAVRAS, alvo, {
    aPartirDeFrame: Math.round(aPartirDeFrame * TAXA_VOZ),
  })?.frame;
  return raw == null ? fallback : Math.round(raw / TAXA_VOZ);
};

// Marcos do arco (30fps)
const F_CORTE1 = 63;
const F_SPLIT = 75;
const F_A2 = 180;
const F_A3 = 300;
const F_A4 = 390;
const F_VIRADA = 480;
const F_REABRE = 558;
const F_VOLTA = 570;
const F_B2 = 690;
const F_B3 = 810;
const F_CTA = 930;
const FIM = 1050;

// Sincronia palavra -> frame (timestamps reais, escala da taxa da voz)
const F_COLHER = gatilho('colher', F_SPLIT, 200);
const F_PRATO1 = gatilho('prato', F_SPLIT, 240);
const F_OLHO = gatilho('olhômetro', F_SPLIT, 252);
const F_PESO = gatilho('peso', F_A3, 324);
const F_SEMANA = gatilho('semana', F_A3, 365);
const F_BALANCA_W = gatilho('balança', F_VIRADA, 501);
const F_PRATO2 = gatilho('prato', 600, 692);
const F_ZERA = gatilho('zera', 660, 726);
const F_TOQUE = gatilho('toque', 660, 747);
const F_PRECISAO_W = gatilho('precisão', F_B3, 836);
const F_EXATA = gatilho('exata', F_B3, 857);
const F_GRAMA_W = gatilho('grama', F_B3, 863);
const F_UPGRADE_W = gatilho('upgrade', F_CTA, 975);

// Pulso curto deterministico na palavra exata (janela de 14 frames, sem acaso).
const pulsoPalavra = (frame: number, wordFrame: number): number => {
  const idade = frame - wordFrame;
  if (idade < 0 || idade >= 14) return 0;
  return Math.sin((idade / 14) * Math.PI);
};

// Contador que arranca na entrada do bloco e trava em <= 16 frames.
const contar = (frame: number, inicio: number, alvo: number): number =>
  Math.round(interpolate(frame, [inicio, inicio + 16], [0, alvo], BEZ_OUT));

const cartaoBase: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  borderRadius: 20,
  border: '1px solid rgba(23,25,29,0.10)',
  boxShadow:
    '0 28px 52px rgba(23,25,29,0.14), 0 8px 20px rgba(23,25,29,0.08), inset 0 1px 0 rgba(255,255,255,0.95)',
  overflow: 'hidden',
  boxSizing: 'border-box',
};

const Rotulo: React.FC<{texto: string; cor?: string; tamanho?: number}> = ({texto, cor = COR.tinta, tamanho = 25}) => (
  <div style={{fontSize: tamanho, fontWeight: 800, letterSpacing: 3, color: cor, fontFamily: FONTE_TEXTO}}>{texto}</div>
);

// Grade cinza discreta em deriva continua + cruzes + reguas cinzas sutis nas bordas.
const GradeClara: React.FC<{frame: number}> = ({frame}) => {
  const derivaX = (frame * 0.14) % 44;
  const derivaY = (frame * 0.07) % 44;
  const cruzesX = [128, 304, 480, 656, 832];
  const cruzesY = [208, 384, 560, 736];
  return (
    <>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(23,25,29,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(23,25,29,0.045) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
          backgroundPosition: `${derivaX}px ${derivaY}px`,
        }}
      />
      {cruzesY.map((y) =>
        cruzesX.map((x) => (
          <div
            key={`cruz-${x}-${y}`}
            style={{
              position: 'absolute',
              left: x - 8,
              top: y - 12,
              width: 16,
              fontSize: 20,
              fontWeight: 300,
              lineHeight: 1,
              textAlign: 'center',
              color: 'rgba(23,25,29,0.26)',
            }}
          >
            +
          </div>
        )),
      )}
      <div style={{position: 'absolute', left: 44, top: 176, width: 1, height: 588, backgroundColor: 'rgba(23,25,29,0.16)'}} />
      <div style={{position: 'absolute', left: 916, top: 176, width: 1, height: 588, backgroundColor: 'rgba(23,25,29,0.16)'}} />
      {Array.from({length: 20}, (_, i) => {
        const y = 176 + i * 30;
        const longa = i % 5 === 0;
        const corTick = 'rgba(23,25,29,0.30)';
        return (
          <React.Fragment key={`regua-${i}`}>
            <div style={{position: 'absolute', left: 44, top: y, width: longa ? 11 : 6, height: 1, backgroundColor: corTick}} />
            <div style={{position: 'absolute', left: 916 - (longa ? 11 : 6), top: y, width: longa ? 11 : 6, height: 1, backgroundColor: corTick}} />
          </React.Fragment>
        );
      })}
    </>
  );
};

// Balanca pousada a esquerda do palco claro, com sombra de contato e flutuacao continua.
const ProdutoPalco: React.FC<{frame: number; top?: number; width?: number}> = ({frame, top = 348, width = 404}) => {
  const h = width * (439 / 760);
  const flutua = Math.sin(frame * 0.055) * 5;
  const rot = Math.sin(frame * 0.04) * 0.7;
  return (
    <div style={{position: 'absolute', left: 52, top: top + flutua, width, height: h + 40, transform: `rotate(${rot}deg)`}}>
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '100%',
          width: '78%',
          height: 38,
          transform: 'translateX(-50%)',
          marginTop: -54,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse at center, rgba(23,25,29,0.28) 0%, rgba(23,25,29,0.08) 55%, rgba(23,25,29,0) 78%)',
        }}
      />
      <Img src={staticFile(OBJETO_SRC)} style={{width: '100%', height: h, objectFit: 'contain'}} />
    </div>
  );
};

const SombraProduto: React.FC<{largura: number}> = ({largura}) => (
  <>
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: '100%',
        width: '76%',
        height: 46,
        transform: 'translateX(-50%)',
        marginTop: -64,
        borderRadius: '50%',
        background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.34) 0%, rgba(0,0,0,0.12) 55%, rgba(0,0,0,0) 78%)',
      }}
    />
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: '100%',
        width: '52%',
        height: 30,
        transform: 'translateX(-50%)',
        marginTop: -54,
        borderRadius: '50%',
        background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.46) 0%, rgba(0,0,0,0.16) 55%, rgba(0,0,0,0) 80%)',
      }}
    />
    <span style={{display: 'none'}}>{largura}</span>
  </>
);

const DIAS_VARIA = [
  {dia: 'SEG', gramas: 28, pct: 0.44, delay: 0},
  {dia: 'TER', gramas: 47, pct: 0.78, delay: 2},
  {dia: 'QUA', gramas: 19, pct: 0.3, delay: 4},
  {dia: 'QUI', gramas: 52, pct: 0.88, delay: 6},
];

const COLUNAS_SEMANA = [
  {dia: 'SEG', pct: 0.22, delay: 0},
  {dia: 'TER', pct: 0.38, delay: 1},
  {dia: 'QUA', pct: 0.34, delay: 2},
  {dia: 'QUI', pct: 0.55, delay: 3},
  {dia: 'SEX', pct: 0.68, delay: 4},
  {dia: 'SÁB', pct: 0.62, delay: 5},
  {dia: 'DOM', pct: 0.84, delay: 6},
];

export const MotorVendasRitmo35s: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // --- Janelas de bloco: especiais, sem texto sobre texto (transicao deslizante de 8 frames) ---
  const janela = (inicio: number, fim: number) => {
    const entrada = interpolate(frame, [inicio, inicio + 8], [0, 1], BEZ_OUT);
    const saida = fim >= FIM ? 0 : interpolate(frame, [fim - 8, fim], [0, 1], CUBIC_IN);
    return {
      opacidade: Math.min(entrada, 1 - saida),
      x: 48 * (1 - entrada) - 48 * saida,
      escala: 0.96 + 0.04 * entrada - 0.03 * saida,
    };
  };
  const estiloCard = (fase: {opacidade: number; x: number; escala: number}, faseExtra = 0): React.CSSProperties => ({
    ...cartaoBase,
    position: 'absolute',
    left: 480,
    top: 260,
    width: 440,
    height: 400,
    padding: '34px 38px',
    opacity: fase.opacidade,
    transform: `translate(${fase.x}px, ${Math.sin(frame * 0.07 + faseExtra) * 2.5}px) scale(${fase.escala})`,
  });

  const faseA1 = janela(F_SPLIT, F_A2);
  const faseA2 = janela(F_A2, F_A3);
  const faseA3 = janela(F_A3, F_A4);
  const faseA4 = janela(F_A4, F_VIRADA);
  const faseB1 = janela(F_VOLTA, F_B2);
  const faseB2 = janela(F_B2, F_B3);
  const faseB3 = janela(F_B3, F_CTA);

  // --- EXPLOSAO 1 (0-75): take tela cheia, impacto seco, titulo, corte para o 50/50 ---
  const split1 = interpolate(frame, [F_CORTE1, F_SPLIT], [0, 1], CUBIC_IN);
  const springTitulo = spring({frame, fps, config: {damping: 20, stiffness: 220, mass: 0.6}});
  const escalaTitulo = interpolate(springTitulo, [0, 1], [1.22, 1], CLAMP);
  const yTitulo = interpolate(springTitulo, [0, 1], [36, 0], CLAMP);
  const ampShake1 = frame < 16 ? 10 * Math.exp(-frame / 4) : 0;
  const shakeX1 = Math.sin(frame * 2.6) * ampShake1;
  const shakeY1 = Math.cos(frame * 3.0) * ampShake1 * 0.65;
  const pushIn = interpolate(frame, [0, F_SPLIT], [1, 1.09], CUBIC_INOUT);
  const flash1 = frame < 7 ? (1 - frame / 7) * 0.55 : 0;

  // --- EXPLOSAO 2 (480-570): tela cheia escura, erro -> precisao, reabertura limpa ---
  const idadeVirada = Math.max(0, frame - F_VIRADA);
  const springVirada = spring({frame: idadeVirada, fps, config: {damping: 20, stiffness: 210, mass: 0.6}});
  const escalaVirada = interpolate(springVirada, [0, 1], [1.18, 1], CLAMP);
  const saidaVirada = interpolate(frame, [F_REABRE, F_VOLTA], [0, 1], CUBIC_IN);
  const ampShake2 = frame >= F_VIRADA && frame < F_VIRADA + 14 ? 12 * Math.exp(-idadeVirada / 4.5) : 0;
  const shakeX2 = Math.sin(frame * 2.5) * ampShake2;
  const opErroVirada = 1 - interpolate(frame, [F_BALANCA_W - 4, F_BALANCA_W + 2], [0, 1], CLAMP);
  const springPrecisao = spring({frame: Math.max(0, frame - F_BALANCA_W), fps, config: {damping: 20, stiffness: 220, mass: 0.55}});
  const escalaPrecisao = interpolate(springPrecisao, [0, 1], [1.24, 1], CLAMP);
  const glowVermelho = 1 - interpolate(frame, [F_BALANCA_W - 6, F_BALANCA_W + 10], [0, 1], BEZ_OUT);
  const flash2 = frame >= F_VIRADA && frame < F_VIRADA + 7 ? (1 - idadeVirada / 7) * 0.5 : 0;

  // --- EXPLOSAO 3 (930-1050): heroi escuro, selo e CTA unico com pulso limpo ---
  const idadeCta = Math.max(0, frame - F_CTA);
  const springCtaProd = spring({frame: idadeCta, fps, config: {damping: 20, stiffness: 200, mass: 0.65}});
  const escalaCtaProd = interpolate(springCtaProd, [0, 1], [1.16, 1], CLAMP);
  const pulsoCta = 1 + 0.018 * Math.sin(frame * 0.11) + 0.045 * pulsoPalavra(frame, F_UPGRADE_W);
  const nudgeSeta = Math.sin(frame * 0.13) * 9;

  // --- Vida interna dos blocos de erro ---
  const n50 = contar(frame, F_SPLIT, 50);
  const fileteA1 = interpolate(frame, [F_SPLIT + 8, F_A2 - 10], [0, 1], BEZ_OUT);
  const pulsoA2 = Math.max(pulsoPalavra(frame, F_COLHER), pulsoPalavra(frame, F_PRATO1), pulsoPalavra(frame, F_OLHO));
  const n45 = contar(frame, F_A3, 45);
  const pulsoA3 = pulsoPalavra(frame, F_PESO);
  const desvioA4 = interpolate(frame, [F_A4, F_A4 + 16], [0, 0.88], BEZ_OUT);
  const pulsoA4 = pulsoPalavra(frame, F_SEMANA);

  // --- Vida interna da solucao ---
  const barraOlho = interpolate(frame, [F_VOLTA, F_VOLTA + 16], [0, 0.45], BEZ_OUT);
  const barraPrecisao = interpolate(frame, [F_VOLTA + 2, F_VOLTA + 16], [0, 1], BEZ_OUT);
  const estabilidade = interpolate(frame, [F_B2, F_B2 + 16], [2.4, 0], BEZ_OUT);
  const marcadorEstavel = interpolate(frame, [F_B2, F_B2 + 16], [0.06, 0.5], BEZ_OUT);
  const pulsoB2 = Math.max(pulsoPalavra(frame, F_ZERA), pulsoPalavra(frame, F_PRATO2));
  const springCarimbo = spring({frame: Math.max(0, frame - F_TOQUE), fps, config: {damping: 20, stiffness: 220, mass: 0.5}});
  const carimboEscala = interpolate(springCarimbo, [0, 1], [1.55, 1], CLAMP);
  const carimboOp = interpolate(frame, [F_TOQUE, F_TOQUE + 4], [0, 1], CLAMP);
  const pulsoB3 = Math.max(pulsoPalavra(frame, F_PRECISAO_W), pulsoPalavra(frame, F_EXATA), pulsoPalavra(frame, F_GRAMA_W));

  // Regua central: progresso linear ponta a ponta nos 1050 frames + selo nascendo do corte.
  const progresso = interpolate(frame, [0, FIM - 1], [0, 1], CLAMP);
  const springSelo = spring({frame: Math.max(0, frame - F_CORTE1), fps, config: {damping: 18, stiffness: 200, mass: 0.55}});
  const escalaSelo = interpolate(springSelo, [0, 1], [0.6, 1], CLAMP);
  const pulsoPonto = 1 + 0.22 * Math.sin(frame * 0.14);

  const emExplosao2 = frame >= F_VIRADA && frame < F_VOLTA;
  const emExplosao3 = frame >= F_CTA;
  const mostrarPalco50 = frame >= F_SPLIT && !emExplosao2 && !emExplosao3;

  return (
    <AbsoluteFill style={{backgroundColor: COR.escuro, overflow: 'hidden', fontFamily: FONTE_TEXTO}}>
      <style>
        {`@font-face {font-family: 'Anton'; src: url('${staticFile('fonts/Anton.ttf')}') format('truetype'); font-weight: 400;}` +
          `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-Regular.ttf')}') format('truetype'); font-weight: 400;}` +
          `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-SemiBold.ttf')}') format('truetype'); font-weight: 600;}` +
          `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-SemiBold.ttf')}') format('truetype'); font-weight: 700;}` +
          `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-ExtraBold.ttf')}') format('truetype'); font-weight: 800;}`}
      </style>

      {/* ============ PALCO 50/50 CLARO (revelado nos cortes) ============ */}
      {mostrarPalco50 ? (
        <>
          {/* Palco superior claro 0-800 */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 1080,
              height: 800,
              overflow: 'hidden',
              background: `radial-gradient(circle at 50% 42%, ${COR.centro} 0%, ${COR.base} 58%, ${COR.borda} 100%)`,
            }}
          >
            <GradeClara frame={frame} />
            <ProdutoPalco frame={frame} />

            {/* A1 — Erro imediato */}
            <div style={estiloCard(faseA1, 0)}>
              <div style={{position: 'absolute', left: 0, top: 0, width: 440, height: 8, backgroundColor: COR.vermelho}} />
              <Rotulo texto="SEM TARAR" cor={COR.tinta} tamanho={27} />
              <div
                style={{
                  marginTop: 54,
                  fontFamily: FONTE_GANCHO,
                  fontSize: 136,
                  lineHeight: 1,
                  color: COR.vermelho,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                ±{n50}g
              </div>
              <div style={{marginTop: 36, fontSize: 27, fontWeight: 600, color: COR.suave}}>Chutando o peso no olho</div>
              <div style={{marginTop: 52, width: 360, height: 6, borderRadius: 3, backgroundColor: COR.trilho}}>
                <div style={{height: '100%', width: `${fileteA1 * 100}%`, borderRadius: 3, backgroundColor: COR.vermelho}} />
              </div>
            </div>

            {/* A2 — Variacao diaria em cascata curta */}
            <div style={estiloCard(faseA2, 1)}>
              <div style={{position: 'absolute', left: 0, top: 0, width: 440, height: 8, backgroundColor: COR.vermelho}} />
              <Rotulo texto="A MESMA COLHER" cor={COR.vermelho} tamanho={24} />
              <div
                style={{
                  marginTop: 12,
                  fontFamily: FONTE_GANCHO,
                  fontSize: 46,
                  lineHeight: 1.02,
                  color: COR.tinta,
                  transform: `scale(${1 + 0.035 * pulsoA2})`,
                  transformOrigin: 'left center',
                }}
              >
                NUNCA É O <span style={{color: COR.vermelho}}>MESMO PESO</span>
              </div>
              <div style={{marginTop: 20, display: 'flex', flexDirection: 'column', gap: 10, width: 364}}>
                {DIAS_VARIA.map((item) => {
                  const ini = F_A2 + item.delay;
                  const prog = interpolate(frame, [ini, ini + 12], [0, item.pct], BEZ_OUT);
                  const g = Math.round(interpolate(frame, [ini, ini + 12], [0, item.gramas], BEZ_OUT));
                  const alta = item.gramas >= 45;
                  return (
                    <div key={item.dia} style={{display: 'flex', alignItems: 'center', gap: 12}}>
                      <div style={{width: 46, fontSize: 16, fontWeight: 800, letterSpacing: 1.5, color: COR.suave}}>{item.dia}</div>
                      <div style={{flex: 1, height: 22, borderRadius: 7, backgroundColor: COR.trilho, overflow: 'hidden'}}>
                        <div style={{width: `${prog * 100}%`, height: '100%', borderRadius: 6, backgroundColor: alta ? COR.vermelho : COR.tinta}} />
                      </div>
                      <div
                        style={{
                          width: 58,
                          textAlign: 'right',
                          fontFamily: FONTE_GANCHO,
                          fontSize: 29,
                          fontVariantNumeric: 'tabular-nums',
                          color: alta ? COR.vermelho : COR.tinta,
                        }}
                      >
                        {g}g
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* A3 — Acumulo na semana */}
            <div style={estiloCard(faseA3, 2)}>
              <div style={{position: 'absolute', left: 0, top: 0, width: 440, height: 8, backgroundColor: COR.vermelho}} />
              <Rotulo texto="NO FIM DA SEMANA" cor={COR.vermelho} tamanho={24} />
              <div
                style={{
                  marginTop: 20,
                  fontFamily: FONTE_GANCHO,
                  fontSize: 118,
                  lineHeight: 1,
                  color: COR.vermelho,
                  fontVariantNumeric: 'tabular-nums',
                  transform: `scale(${1 + 0.04 * pulsoA3})`,
                  transformOrigin: 'left center',
                }}
              >
                +{n45}%
              </div>
              <div style={{marginTop: 34, display: 'flex', alignItems: 'flex-end', gap: 10, height: 128, width: 364}}>
                {COLUNAS_SEMANA.map((col, i) => {
                  const ini = F_A3 + col.delay;
                  const prog = interpolate(frame, [ini, ini + 12], [0, 1], BEZ_OUT);
                  const altura = Math.max(4, col.pct * 104 * prog);
                  const brilho = 0.55 + 0.45 * (i / (COLUNAS_SEMANA.length - 1));
                  return (
                    <div key={col.dia} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', width: 38}}>
                      <div style={{height: altura, width: 38, borderRadius: '6px 6px 0 0', backgroundColor: COR.vermelho, opacity: brilho}} />
                    </div>
                  );
                })}
              </div>
              <div style={{marginTop: 8, display: 'flex', gap: 10, width: 364}}>
                {COLUNAS_SEMANA.map((col) => (
                  <div key={`lbl-${col.dia}`} style={{width: 38, textAlign: 'center', fontSize: 13, fontWeight: 800, letterSpacing: 0.5, color: COR.suave}}>
                    {col.dia}
                  </div>
                ))}
              </div>
            </div>

            {/* A4 — Consequencia: a conta nao fecha */}
            <div style={estiloCard(faseA4, 3)}>
              <div style={{position: 'absolute', left: 0, top: 0, width: 440, height: 8, backgroundColor: COR.vermelho}} />
              <Rotulo texto="DIFERENÇA ACUMULADA" cor={COR.vermelho} tamanho={24} />
              <div
                style={{
                  marginTop: 40,
                  fontFamily: FONTE_GANCHO,
                  fontSize: 82,
                  lineHeight: 1.04,
                  color: COR.vermelho,
                  transform: `scale(${1 + 0.045 * pulsoA4})`,
                  transformOrigin: 'left center',
                }}
              >
                A CONTA
                <br />
                NÃO FECHA
              </div>
              <div style={{marginTop: 44, width: 360, height: 26, borderRadius: 13, backgroundColor: COR.trilho, overflow: 'hidden'}}>
                <div
                  style={{
                    width: `${desvioA4 * 100}%`,
                    height: '100%',
                    borderRadius: 12,
                    background: `linear-gradient(90deg, ${COR.vermelho}, #FF6B6B)`,
                  }}
                />
              </div>
              <div style={{marginTop: 24, fontSize: 25, fontWeight: 600, color: COR.suave}}>O erro vira desperdício</div>
            </div>

            {/* B1 — Comparativo animado */}
            <div style={estiloCard(faseB1, 4)}>
              <div style={{position: 'absolute', left: 0, top: 0, width: 440, height: 8, backgroundColor: COR.azul}} />
              <div style={{display: 'flex'}}>
                <div style={{width: 180, paddingRight: 18, boxSizing: 'border-box'}}>
                  <Rotulo texto="A OLHO" cor={COR.suave} tamanho={26} />
                  <div style={{marginTop: 8, fontSize: 19, fontWeight: 600, color: COR.cinza}}>(estimativa)</div>
                  <div style={{marginTop: 64, fontFamily: FONTE_GANCHO, fontSize: 72, lineHeight: 1, color: COR.cinza}}>±50g</div>
                  <div style={{marginTop: 38, width: 150, height: 8, borderRadius: 4, backgroundColor: COR.trilho, overflow: 'hidden'}}>
                    <div style={{height: '100%', width: `${barraOlho * 100}%`, backgroundColor: COR.cinza}} />
                  </div>
                </div>
                <div style={{width: 1, height: 296, backgroundColor: COR.filete}} />
                <div style={{width: 179, paddingLeft: 18, boxSizing: 'border-box'}}>
                  <div style={{fontSize: 24, fontWeight: 800, letterSpacing: 2, color: COR.verde}}>PRECISÃO 1g</div>
                  <div style={{marginTop: 8, fontSize: 19, fontWeight: 600, color: COR.cinza}}>medição com tara</div>
                  <div style={{marginTop: 58, fontFamily: FONTE_GANCHO, fontSize: 98, lineHeight: 1, color: COR.verde}}>1g</div>
                  <div style={{marginTop: 38, width: 150, height: 8, borderRadius: 4, backgroundColor: COR.trilho, overflow: 'hidden'}}>
                    <div style={{height: '100%', width: `${barraPrecisao * 100}%`, backgroundColor: COR.verde}} />
                  </div>
                </div>
              </div>
            </div>

            {/* B2 — Solucao com tara + medidor de estabilidade + carimbo */}
            <div style={estiloCard(faseB2, 5)}>
              <div style={{position: 'absolute', left: 0, top: 0, width: 440, height: 8, backgroundColor: COR.verde}} />
              <Rotulo texto="COM TARA" tamanho={27} />
              <div style={{marginTop: 22, display: 'flex', alignItems: 'flex-end', gap: 26}}>
                <div
                  style={{
                    fontFamily: FONTE_GANCHO,
                    fontSize: 128,
                    lineHeight: 1,
                    color: COR.verde,
                    transform: `scale(${1 + 0.04 * pulsoB2})`,
                    transformOrigin: 'left center',
                  }}
                >
                  1g
                </div>
                <div style={{paddingBottom: 12}}>
                  <div style={{fontSize: 16, fontWeight: 800, letterSpacing: 2.5, color: COR.suave}}>ESTÁVEL</div>
                  <div style={{fontFamily: FONTE_GANCHO, fontSize: 46, lineHeight: 1.05, color: COR.tinta, fontVariantNumeric: 'tabular-nums'}}>
                    {estabilidade.toFixed(1)}g
                  </div>
                </div>
              </div>
              <div style={{marginTop: 26, fontSize: 27, fontWeight: 600, color: COR.suave}}>Medida exata, sem chute</div>
              <div style={{marginTop: 30, width: 330, height: 8, borderRadius: 4, backgroundColor: COR.trilho, position: 'relative'}}>
                <div
                  style={{
                    position: 'absolute',
                    left: `${marcadorEstavel * 100}%`,
                    top: -5,
                    width: 18,
                    height: 18,
                    marginLeft: -9,
                    borderRadius: 9,
                    backgroundColor: COR.verde,
                  }}
                />
              </div>
              <div
                style={{
                  position: 'absolute',
                  right: 30,
                  bottom: 20,
                  padding: '10px 24px',
                  borderRadius: 10,
                  border: `4px solid ${COR.verde}`,
                  color: COR.verde,
                  fontSize: 28,
                  fontWeight: 800,
                  letterSpacing: 3,
                  backgroundColor: 'rgba(255,255,255,0.96)',
                  opacity: carimboOp,
                  transform: `rotate(-8deg) scale(${carimboEscala})`,
                }}
              >
                RESOLVIDO
              </div>
            </div>

            {/* B3 — Precisao exata, grama por grama */}
            <div style={estiloCard(faseB3, 6)}>
              <div style={{position: 'absolute', left: 0, top: 0, width: 440, height: 8, backgroundColor: COR.verde}} />
              <Rotulo texto="PRECISÃO EXATA" cor={COR.verde} tamanho={25} />
              <div
                style={{
                  marginTop: 22,
                  fontFamily: FONTE_GANCHO,
                  fontSize: 70,
                  lineHeight: 1.04,
                  color: COR.verde,
                  transform: `scale(${1 + 0.04 * pulsoB3})`,
                  transformOrigin: 'left center',
                }}
              >
                GRAMA POR
                <br />
                GRAMA
              </div>
              <div style={{marginTop: 26, display: 'flex', alignItems: 'flex-end', gap: 12, height: 64}}>
                {[0, 1, 2, 3, 4].map((i) => {
                  const ini = F_B3 + i;
                  const prog = interpolate(frame, [ini, ini + 12], [0, 1], BEZ_OUT);
                  const altura = Math.max(6, 56 * prog + Math.sin(frame * 0.09 + i) * 1.5 * prog);
                  return <div key={`estavel-${i}`} style={{width: 52, height: altura, borderRadius: '8px 8px 0 0', backgroundColor: COR.verde}} />;
                })}
              </div>
              <div style={{marginTop: 16, fontSize: 26, fontWeight: 600, color: COR.suave}}>Sem chute, sem olho</div>
            </div>

            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'radial-gradient(ellipse at 50% 42%, rgba(23,25,29,0) 58%, rgba(23,25,29,0.06) 100%)',
                pointerEvents: 'none',
              }}
            />
          </div>

          {/* Divisoria central 800-900: progresso ponta a ponta + capsula */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 800,
              width: 1080,
              height: 100,
              background: 'linear-gradient(180deg, #EFEAE0 0%, #E2DCCB 100%)',
              borderTop: '1px solid rgba(23,25,29,0.18)',
              boxShadow: '0 10px 24px rgba(23,25,29,0.10)',
              overflow: 'hidden',
            }}
          >
            {Array.from({length: 27}, (_, i) => (
              <div
                key={`micro-${i}`}
                style={{
                  position: 'absolute',
                  left: 8 + i * 40,
                  top: 10,
                  width: 1,
                  height: i % 4 === 0 ? 12 : 7,
                  backgroundColor: 'rgba(23,25,29,0.32)',
                }}
              />
            ))}
            <div style={{position: 'absolute', left: 0, top: 34, width: 1080, height: 10, backgroundColor: 'rgba(23,25,29,0.14)'}} />
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 34,
                width: 1080 * progresso,
                height: 10,
                background: `linear-gradient(90deg, ${COR.azul}, ${COR.verde})`,
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: 52,
                transform: `translateX(-50%) scale(${escalaSelo})`,
                padding: '7px 32px',
                borderRadius: 999,
                backgroundColor: '#17191D',
                border: '1px solid rgba(255,255,255,0.75)',
                boxShadow: '0 8px 20px rgba(23,25,29,0.24)',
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
                  backgroundColor: COR.verdePonto,
                  transform: `scale(${pulsoPonto})`,
                }}
              />
              <span style={{color: '#FFFFFF', fontSize: 20, fontWeight: 800, letterSpacing: 4}}>RAIO-X</span>
            </div>
          </div>

          {/* Metade inferior 900-1920: take real limpo, sem texto por cima */}
          <div style={{position: 'absolute', left: 0, top: 900, width: 1080, height: 1020, backgroundColor: '#000000', overflow: 'hidden'}}>
            {frame < F_VIRADA ? (
              <Loop durationInFrames={113}>
                <OffthreadVideo
                  src={staticFile(TAKE_GANCHO)}
                  muted
                  style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 35%'}}
                />
              </Loop>
            ) : (
              <Loop durationInFrames={113}>
                <OffthreadVideo
                  src={staticFile(TAKE_TARA)}
                  muted
                  style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 35%'}}
                />
              </Loop>
            )}
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: 1080,
                height: 70,
                background: 'linear-gradient(180deg, rgba(0,0,0,0.30), rgba(0,0,0,0))',
              }}
            />
          </div>
        </>
      ) : null}

      {/* ============ EXPLOSAO 1: take tela cheia + titulo + corte em duas metades ============ */}
      {frame < F_SPLIT ? (
        <div style={{position: 'absolute', inset: 0, overflow: 'hidden', transform: `translate(${shakeX1}px, ${shakeY1}px)`}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 900, overflow: 'hidden', transform: `translateY(${-910 * split1}px)`}}>
            <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}}>
              <OffthreadVideo
                src={staticFile(TAKE_GANCHO)}
                muted
                style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 35%', transform: `scale(${pushIn})`}}
              />
            </div>
          </div>
          <div style={{position: 'absolute', left: 0, top: 900, width: 1080, height: 1020, overflow: 'hidden', transform: `translateY(${1030 * split1}px)`}}>
            <div style={{position: 'absolute', left: 0, top: -900, width: 1080, height: 1920}}>
              <OffthreadVideo
                src={staticFile(TAKE_GANCHO)}
                muted
                style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 35%', transform: `scale(${pushIn})`}}
              />
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, rgba(10,10,10,0.52) 0%, rgba(10,10,10,0.16) 42%, rgba(10,10,10,0.30) 78%, rgba(10,10,10,0.58) 100%)',
              opacity: 1 - split1,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'radial-gradient(ellipse at 50% 36%, rgba(0,0,0,0) 46%, rgba(0,0,0,0.42) 100%)',
              opacity: 1 - split1,
            }}
          />

          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 248,
              width: 1080,
              textAlign: 'center',
              opacity: 1 - interpolate(split1, [0, 0.4], [0, 1], CLAMP),
              transform: `translateY(${yTitulo}px) scale(${escalaTitulo})`,
            }}
          >
            <div style={{fontFamily: FONTE_GANCHO, fontSize: 150, lineHeight: 0.98, color: '#FFFFFF', textShadow: '0 10px 34px rgba(0,0,0,0.60)'}}>
              ERROU A
            </div>
            <div style={{fontFamily: FONTE_GANCHO, fontSize: 150, lineHeight: 0.98, color: COR.vermelho, textShadow: '0 10px 34px rgba(0,0,0,0.60)'}}>
              MEDIDA?
            </div>
          </div>

          {flash1 > 0 ? (
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '36%',
                width: 620,
                height: 620,
                transform: 'translate(-50%,-50%)',
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(255,255,255,0.85), rgba(224,49,49,0.30) 45%, transparent 70%)',
                opacity: flash1,
              }}
            />
          ) : null}
        </div>
      ) : null}

      {/* ============ EXPLOSAO 2: virada escura em tela cheia ============ */}
      {emExplosao2 ? (
        <div
          style={{
            position: 'absolute',
            left: -32,
            top: 0,
            width: 1144,
            height: 1920,
            overflow: 'hidden',
            backgroundColor: COR.escuro,
            transform: `translate(${shakeX2}px, ${-1920 * saidaVirada}px)`,
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `radial-gradient(circle at 50% 52%, rgba(224,49,49,0.20) 0%, rgba(21,21,21,0) 52%), radial-gradient(circle at 50% 50%, #1E2126 0%, #151515 58%, #0C0C0C 100%)`,
              opacity: glowVermelho,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `radial-gradient(circle at 50% 52%, rgba(22,163,74,0.24) 0%, rgba(21,21,21,0) 54%), radial-gradient(circle at 50% 50%, #1E2126 0%, #151515 58%, #0C0C0C 100%)`,
              opacity: 1 - glowVermelho,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage:
                'linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)',
              backgroundSize: '56px 56px',
              backgroundPosition: `${(frame * 0.3) % 56}px ${(frame * 0.18) % 56}px`,
            }}
          />

          <div style={{position: 'absolute', left: 0, top: 330, width: 1144, textAlign: 'center', transform: `scale(${escalaVirada})`}}>
            {opErroVirada > 0 ? (
              <div style={{opacity: opErroVirada, fontFamily: FONTE_GANCHO, fontSize: 148, lineHeight: 1, color: COR.vermelho}}>ERRO</div>
            ) : (
              <div style={{fontFamily: FONTE_GANCHO, fontSize: 128, lineHeight: 1, color: COR.verde, transform: `scale(${escalaPrecisao})`}}>PRECISÃO</div>
            )}
            {opErroVirada <= 0 ? (
              <div style={{marginTop: 18, fontSize: 28, fontWeight: 700, color: '#C9CDD3', letterSpacing: 2}}>1 grama, sem chute</div>
            ) : null}
          </div>

          <div
            style={{
              position: 'absolute',
              left: 142,
              top: 680 + Math.sin(frame * 0.06) * 6,
              width: 860,
              height: 497,
              transform: `scale(${escalaVirada})`,
            }}
          >
            <SombraProduto largura={860} />
            <Img src={staticFile(OBJETO_SRC)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
          </div>

          {flash2 > 0 ? (
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: 560,
                height: 560,
                transform: 'translate(-50%,-50%)',
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(255,255,255,0.8), rgba(224,49,49,0.35) 45%, transparent 70%)',
                opacity: flash2,
              }}
            />
          ) : null}
        </div>
      ) : null}

      {/* ============ EXPLOSAO 3: CTA unico em tela cheia escura ============ */}
      {emExplosao3 ? (
        <div style={{position: 'absolute', left: -32, top: 0, width: 1144, height: 1920, overflow: 'hidden', backgroundColor: COR.escuro}}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'radial-gradient(circle at 50% 44%, rgba(22,163,74,0.20) 0%, rgba(21,21,21,0) 52%), radial-gradient(circle at 50% 50%, #1E2126 0%, #151515 58%, #0C0C0C 100%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage:
                'linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)',
              backgroundSize: '56px 56px',
              backgroundPosition: `${(frame * 0.3) % 56}px ${(frame * 0.18) % 56}px`,
            }}
          />

          <div style={{position: 'absolute', left: 0, top: 268, width: 1144, display: 'flex', justifyContent: 'center'}}>
            <div
              style={{
                padding: '10px 30px',
                borderRadius: 999,
                border: `2px solid ${COR.verde}`,
                color: COR.verde,
                fontSize: 24,
                fontWeight: 800,
                letterSpacing: 4,
                backgroundColor: 'rgba(21,21,21,0.72)',
              }}
            >
              PASSO FINAL
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              left: 142,
              top: 500 + Math.sin(frame * 0.06) * 5,
              width: 860,
              height: 497,
              transform: `scale(${escalaCtaProd})`,
            }}
          >
            <SombraProduto largura={860} />
            <Img src={staticFile(OBJETO_SRC)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
          </div>

          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 1090,
              width: 1144,
              textAlign: 'center',
              transform: `scale(${pulsoCta})`,
            }}
          >
            <div style={{fontFamily: FONTE_GANCHO, fontSize: 138, lineHeight: 1.02, color: '#FFFFFF'}}>DÊ ESSE</div>
            <div style={{fontFamily: FONTE_GANCHO, fontSize: 138, lineHeight: 1.02, color: '#FFFFFF'}}>UPGRADE</div>
          </div>

          <div
            style={{
              position: 'absolute',
              left: 92,
              top: 1560,
              fontSize: 104,
              lineHeight: 1,
              color: '#FF6B00',
              fontWeight: 800,
              transform: `translate(${nudgeSeta}px, ${Math.cos(frame * 0.13) * 7}px)`,
              textShadow: '0 8px 24px rgba(0,0,0,0.55)',
            }}
          >
            ↙
          </div>
        </div>
      ) : null}

      {/* ============ AUDIO: locucao real + SFX secos em todas as trocas ============ */}
      <Audio src={staticFile(VOZ_SRC)} volume={1} playbackRate={TAXA_VOZ} />

      <Sequence from={0} durationInFrames={12}>
        <Audio src={staticFile('nova-direcao/sfx_baque_seco.mp3')} volume={0.8} />
      </Sequence>
      <Sequence from={14} durationInFrames={10}>
        <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.3} />
      </Sequence>
      <Sequence from={F_CORTE1} durationInFrames={16}>
        <Audio src={staticFile('nova-direcao/sfx_ar_limpo.mp3')} volume={0.45} />
      </Sequence>
      <Sequence from={F_SPLIT} durationInFrames={10}>
        <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.35} />
      </Sequence>
      <Sequence from={F_A2} durationInFrames={10}>
        <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={F_COLHER} durationInFrames={8}>
        <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.25} />
      </Sequence>
      <Sequence from={F_A3} durationInFrames={10}>
        <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.45} />
      </Sequence>
      <Sequence from={F_A4} durationInFrames={12}>
        <Audio src={staticFile('nova-direcao/sfx_baque_seco.mp3')} volume={0.55} />
      </Sequence>
      <Sequence from={F_VIRADA} durationInFrames={14}>
        <Audio src={staticFile('nova-direcao/sfx_baque_seco.mp3')} volume={0.85} />
      </Sequence>
      <Sequence from={F_BALANCA_W} durationInFrames={10}>
        <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.5} />
      </Sequence>
      <Sequence from={F_REABRE} durationInFrames={16}>
        <Audio src={staticFile('nova-direcao/sfx_ar_limpo.mp3')} volume={0.45} />
      </Sequence>
      <Sequence from={F_VOLTA} durationInFrames={10}>
        <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={F_B2} durationInFrames={10}>
        <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.45} />
      </Sequence>
      <Sequence from={F_TOQUE} durationInFrames={12}>
        <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.55} />
      </Sequence>
      <Sequence from={F_B3} durationInFrames={10}>
        <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.45} />
      </Sequence>
      <Sequence from={F_PRECISAO_W} durationInFrames={8}>
        <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.3} />
      </Sequence>
      <Sequence from={F_CTA} durationInFrames={14}>
        <Audio src={staticFile('nova-direcao/sfx_baque_seco.mp3')} volume={0.85} />
      </Sequence>
      <Sequence from={F_UPGRADE_W} durationInFrames={10}>
        <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.4} />
      </Sequence>
    </AbsoluteFill>
  );
};
