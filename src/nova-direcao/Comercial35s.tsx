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

// Comercial 35s (1050 frames @ 30fps) — nova direção completa.
// Gancho invertido 0-75 escuro->claro tela cheia->50/50; palco editorial claro 75-1050.
// Chassi: palco superior 0-800, régua RAIO-X 800-900, take 900-1920. Fontes locais Anton/Inter.
const CLAMP = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const CUBIC_OUT = {...CLAMP, easing: Easing.out(Easing.cubic)};
const CUBIC_IN = {...CLAMP, easing: Easing.in(Easing.cubic)};
const CUBIC_INOUT = {...CLAMP, easing: Easing.inOut(Easing.cubic)};

const FONTE_TEXTO = "'Inter', 'Segoe UI', Arial, sans-serif";
const FONTE_GANCHO = "'Anton', 'Arial Narrow', Impact, sans-serif";

const COR = {
  base: '#F5F4F0',
  bordaPalco: '#EEEDE8',
  centro: '#FFFFFF',
  fundoEscuro: '#111418',
  tinta: '#16181D',
  tintaSuave: '#454A54',
  cinza: '#7A7F8A',
  azul: '#2563EB',
  verde: '#059669',
  verdeRegua: '#00E660',
  vermelho: '#C81E1E',
  filete: 'rgba(22,24,29,0.10)',
  trilho: '#E8E6DF',
} as const;

const TAKE_SRC = 'pilotos/01_balanca/takes/01_gancho.mp4';
const OBJETO_SRC = 'nova-direcao/balanca.png';

// Marcos fixos da estrutura (30fps)
const F_BATIDA = 8;
const F_TITULO = 10;
const F_CORTE = 60;
const F_SPLIT_FIM = 75;
const F_ERRO = 75;
const F_CONS = 270;
const F_COMP = 480;
const F_SOLU = 660;
const F_CTA = 930;
const FIM = 1050;

// Sincronia por palavra (pilotos/01_balanca_timestamps.json) — frames reais das batidas internas.
const PALAVRAS = (timestampsBalancaJson as TimestampsFile).words;
const gatilho = (alvo: string, aPartirDeFrame: number, fallback: number): number =>
  encontrarGatilhoPalavra(PALAVRAS, alvo, {aPartirDeFrame})?.frame ?? fallback;

const F_ERRO_WORD = gatilho('erro', 0, 7);
const F_COLHER = gatilho('colher', F_ERRO, 214);
const F_PRATO1 = gatilho('prato', F_ERRO, 257);
const F_OLHO = gatilho('olhômetro', F_ERRO, 269);
const F_QUARENTA = gatilho('quarenta', F_CONS, 335);
const F_CINCO = gatilho('cinco', F_CONS, 346);
const F_CENTO = gatilho('cento', F_CONS, 358);
const F_PESO_CONS = gatilho('peso', F_CONS, 370);
const F_SEMANA = gatilho('semana', F_CONS, 417);
const F_BALANCA_WORD = gatilho('balança', F_COMP, 536);
const F_DIGITAL = gatilho('digital', F_COMP, 550);
const F_JOGO = gatilho('jogo', F_COMP, 571);
const F_PRATO2 = gatilho('prato', F_SOLU, 739);
const F_ZERA = gatilho('zera', F_SOLU, 776);
const F_TOQUE = gatilho('toque', F_SOLU, 798);
const F_PRECISAO_WORD = gatilho('precisão', F_SOLU, 894);
const F_GRAMA_WORD = gatilho('grama', F_SOLU, 923);
const F_UPGRADE_WORD = gatilho('upgrade', F_CTA, 1042);

const cartao: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  borderRadius: 20,
  border: '1px solid rgba(22,24,29,0.10)',
  boxShadow:
    '0 30px 56px rgba(22,24,29,0.16), 0 10px 24px rgba(22,24,29,0.10), inset 0 1px 0 rgba(255,255,255,0.92)',
  overflow: 'hidden',
  boxSizing: 'border-box',
};

const CRUZES_X = [104, 280, 456, 632, 808];
const CRUZES_Y = [214, 390, 566, 742];

// Malha arquitetônica em deriva contínua lenta + cruzes + réguas millimétricas nas bordas.
const GradeTecnica: React.FC<{frame: number}> = ({frame}) => {
  const derivaSubX = (frame * 0.12) % 22;
  const derivaSubY = (frame * 0.06) % 22;
  const derivaMainX = ((-(frame * 0.05)) % 88 + 88) % 88;
  const derivaMainY = ((-(frame * 0.025)) % 88 + 88) % 88;
  return (
    <>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(20,20,20,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(20,20,20,0.04) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
          backgroundPosition: `${derivaSubX}px ${derivaSubY}px`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(37,99,235,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(37,99,235,0.08) 1px, transparent 1px)',
          backgroundSize: '88px 88px',
          backgroundPosition: `${derivaMainX}px ${derivaMainY}px`,
        }}
      />
      {CRUZES_Y.map((y) =>
        CRUZES_X.map((x) => (
          <div
            key={`cruz-${x}-${y}`}
            style={{
              position: 'absolute',
              left: x - 9,
              top: y - 13,
              width: 18,
              fontSize: 22,
              fontWeight: 300,
              lineHeight: 1,
              textAlign: 'center',
              color: 'rgba(37,99,235,0.30)',
            }}
          >
            +
          </div>
        )),
      )}
      <div style={{position: 'absolute', left: 40, top: 176, width: 1, height: 584, backgroundColor: 'rgba(20,20,20,0.14)'}} />
      <div style={{position: 'absolute', left: 912, top: 176, width: 1, height: 584, backgroundColor: 'rgba(20,20,20,0.14)'}} />
      {Array.from({length: 37}, (_, i) => {
        const y = 176 + i * 16;
        const longa = i % 5 === 0;
        const corTick = longa ? 'rgba(5,150,105,0.40)' : 'rgba(37,99,235,0.26)';
        return (
          <React.Fragment key={`regua-${i}`}>
            <div style={{position: 'absolute', left: 40, top: y, width: longa ? 12 : 6, height: 1, backgroundColor: corTick}} />
            <div style={{position: 'absolute', left: 912 - (longa ? 12 : 6), top: y, width: longa ? 12 : 6, height: 1, backgroundColor: corTick}} />
          </React.Fragment>
        );
      })}
    </>
  );
};

// Pulso curto e determinístico disparado na palavra exata (sem acaso, sem congelar).
const pulsoPalavra = (frame: number, wordFrame: number): number => {
  const idade = frame - wordFrame;
  if (idade < 0 || idade >= 16) return 0;
  return Math.sin((idade / 16) * Math.PI);
};

const Rotulo: React.FC<{texto: string; cor?: string; tamanho?: number}> = ({texto, cor = COR.tinta, tamanho = 22}) => (
  <div style={{fontSize: tamanho, fontWeight: 800, letterSpacing: 3, color: cor, fontFamily: FONTE_TEXTO}}>{texto}</div>
);

export const MotorVendasComercial35s: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // --- Gancho invertido (0-75): queda, batida, título e corte escuro->claro ---
  const quedaY = interpolate(frame, [1, F_BATIDA], [-1050, 0], CUBIC_IN);
  const desdeBatida = Math.max(0, frame - F_BATIDA);
  const squashOsc = frame >= F_BATIDA ? Math.sin(Math.min(desdeBatida * 0.9, Math.PI)) * Math.exp(-desdeBatida / 5) : 0;

  const aberturaSplit = interpolate(frame, [F_CORTE, F_SPLIT_FIM], [0, 1], CUBIC_INOUT);
  let escalaZoom: number;
  if (frame <= F_BATIDA) {
    escalaZoom = 1.03;
  } else if (frame <= F_CORTE) {
    escalaZoom = interpolate(frame, [F_BATIDA, F_CORTE], [1.03, 1.18], CUBIC_INOUT);
  } else {
    escalaZoom = interpolate(aberturaSplit, [0, 1], [1.18, 1], CLAMP);
  }
  const escalaXProduto = escalaZoom * (1 + 0.07 * squashOsc);
  const escalaYProduto = escalaZoom * (1 - 0.1 * squashOsc);

  // Produto contínuo: centro tela cheia -> pousado à esquerda no palco claro.
  const prodW = interpolate(aberturaSplit, [0, 1], [760, 404], CLAMP);
  const prodH = prodW * (439 / 760);
  const prodLeft = interpolate(aberturaSplit, [0, 1], [160, 52], CUBIC_INOUT);
  const prodTop = interpolate(aberturaSplit, [0, 1], [741, 318], CUBIC_INOUT) + quedaY;

  const tituloIn = interpolate(frame, [F_TITULO, F_TITULO + 6], [0, 1], CUBIC_OUT);
  const tituloOut = 1 - interpolate(frame, [F_CORTE, F_CORTE + 5], [0, 1], CUBIC_INOUT);
  const tituloOp = tituloIn * tituloOut;

  const idadeFlash = frame - F_BATIDA;
  const flashOp = idadeFlash >= 0 && idadeFlash <= 6 ? (1 - idadeFlash / 6) * 0.8 : 0;
  const flashEscala = interpolate(frame, [F_BATIDA, F_BATIDA + 6], [0.4, 1.6], CLAMP);

  const ampShake = frame >= F_BATIDA && frame < 32 ? 22 * Math.exp(-desdeBatida / 6) : 0;
  const shakeX = Math.sin(frame * 2.3) * ampShake;
  const shakeY = Math.cos(frame * 2.9) * ampShake * 0.7;

  const sombraOp = interpolate(frame, [1, F_BATIDA + 1], [0.35, 0.92], CUBIC_IN);
  const linhaCorteOp = interpolate(frame, [F_SPLIT_FIM - 4, F_SPLIT_FIM + 2], [1, 0], CLAMP);
  const linhaCorteEscala = interpolate(frame, [F_CORTE, F_CORTE + 3], [0, 1], CLAMP);
  const springSeloRegua = spring({frame: Math.max(0, frame - (F_CORTE + 8)), fps, config: {damping: 12, stiffness: 180, mass: 0.55}});
  const escalaSeloRegua = interpolate(springSeloRegua, [0, 1], [0.6, 1], CLAMP);

  // --- Janelas dos cards (transição curta de entrada/saída, sem flash vazio) ---
  const janela = (inicio: number, fim: number) => {
    const entrada = interpolate(frame, [inicio, inicio + 10], [0, 1], CUBIC_OUT);
    const saida = fim >= FIM ? 0 : interpolate(frame, [fim - 10, fim], [0, 1], CUBIC_INOUT);
    return {
      opacidade: Math.min(entrada, 1 - saida),
      x: 36 * (1 - entrada) - 36 * saida,
    };
  };
  const faseErro = janela(F_ERRO, F_CONS);
  const faseCons = janela(F_CONS, F_COMP);
  const faseComp = janela(F_COMP, F_SOLU);
  const faseSolu = janela(F_SOLU, F_CTA);
  const faseCta = janela(F_CTA, FIM);

  // --- Vida interna por fase (nada parado: filetes, pulsos de palavra e contagem contínua) ---
  const fileteErro = interpolate(frame, [F_ERRO + 10, F_PRATO1], [0, 1], CUBIC_OUT);
  const pulsoErro = Math.max(pulsoPalavra(frame, F_COLHER), pulsoPalavra(frame, F_PRATO1), pulsoPalavra(frame, F_OLHO));
  const pulsoErroWord = pulsoPalavra(frame, F_ERRO_WORD);

  const contagemCons = Math.round(interpolate(frame, [F_CENTO, F_PESO_CONS], [0, 45], CLAMP));
  const fileteCons = interpolate(frame, [F_PESO_CONS, F_CONS + 200], [0, 1], CUBIC_OUT);
  const pulsoCons = Math.max(pulsoPalavra(frame, F_QUARENTA), pulsoPalavra(frame, F_CINCO), pulsoPalavra(frame, F_SEMANA));

  const fileteOlho = interpolate(frame, [F_COMP + 8, F_BALANCA_WORD], [0, 0.45], CUBIC_OUT);
  const filetePrecisao = interpolate(frame, [F_BALANCA_WORD, F_SOLU - 30], [0, 1], CUBIC_OUT);
  const pulsoComp = Math.max(pulsoPalavra(frame, F_BALANCA_WORD), pulsoPalavra(frame, F_DIGITAL), pulsoPalavra(frame, F_JOGO));

  const fileteSolu = interpolate(frame, [F_ZERA, F_PRECISAO_WORD], [0, 1], CUBIC_OUT);
  const pulsoSolu = Math.max(pulsoPalavra(frame, F_PRATO2), pulsoPalavra(frame, F_ZERA), pulsoPalavra(frame, F_PRECISAO_WORD), pulsoPalavra(frame, F_GRAMA_WORD));
  const carimboSpring = spring({frame: Math.max(0, frame - F_TOQUE), fps, config: {damping: 11, stiffness: 210, mass: 0.5}});
  const carimboEscala = interpolate(carimboSpring, [0, 1], [1.6, 1], CLAMP);
  const carimboOp = interpolate(frame, [F_TOQUE, F_TOQUE + 4], [0, 1], CLAMP);
  const carimboFloat = frame >= F_TOQUE + 18 ? Math.sin((frame - (F_TOQUE + 18)) * 0.09) * 3 : 0;

  const pulsoCta = 1 + 0.014 * Math.sin(frame * 0.11) + 0.05 * pulsoPalavra(frame, F_UPGRADE_WORD);
  const fileteCta = interpolate(frame, [F_CTA + 8, F_UPGRADE_WORD], [0, 1], CUBIC_OUT);

  // Régua RAIO-X: progresso azul -> verde ponta a ponta (borda esquerda à direita) nos 1050 frames.
  const progresso = interpolate(frame, [0, FIM - 1], [0, 1], CLAMP);
  // Marcador da régua milimétrica do produto: varredura contínua determinística.
  const varredura = 0.5 + 0.5 * Math.sin(frame * 0.045);

  const fundoEscuroUni: React.CSSProperties = {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 1144,
    height: 2048,
    background:
      'radial-gradient(circle at 50% 46%, rgba(37,99,235,0.12), rgba(17,20,24,0) 58%), radial-gradient(circle at 50% 50%, #1B1F26 0%, #111418 55%, #0B0D10 100%)',
  };
  const gradeEscuraUni: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    backgroundImage:
      'linear-gradient(rgba(148,163,184,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.05) 1px, transparent 1px)',
    backgroundSize: '56px 56px',
    backgroundPosition: `${((frame * 0.4) % 56 + 56) % 56}px ${(frame * 0.25) % 56}px`,
  };

  const estiloCardFase = (fase: {opacidade: number; x: number}, escalaExtra = 1): React.CSSProperties => ({
    ...cartao,
    position: 'absolute',
    left: 480,
    top: 260,
    width: 440,
    height: 400,
    padding: '36px 40px',
    opacity: fase.opacidade,
    transform: `translateX(${fase.x}px) scale(${escalaExtra})`,
  });

  return (
    <AbsoluteFill style={{backgroundColor: COR.fundoEscuro, overflow: 'hidden', fontFamily: FONTE_TEXTO}}>
      <style>
        {`@font-face {font-family: 'Anton'; src: url('${staticFile('fonts/Anton.ttf')}') format('truetype'); font-weight: 400;}` +
          `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-Regular.ttf')}') format('truetype'); font-weight: 400;}` +
          `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-SemiBold.ttf')}') format('truetype'); font-weight: 600;}` +
          `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-ExtraBold.ttf')}') format('truetype'); font-weight: 800;}`}
      </style>

      {/* Palco superior claro 0-800 (revelado pelo corte) */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 1080,
          height: 800,
          overflow: 'hidden',
          background: `radial-gradient(circle at 50% 42%, ${COR.centro} 0%, ${COR.base} 55%, ${COR.bordaPalco} 100%)`,
        }}
      >
        <GradeTecnica frame={frame} />

        {/* Cabeçalho dentro da Safe Zone */}
        <div style={{position: 'absolute', left: 56, top: 162, width: 864, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 13}}>
            <div style={{width: 12, height: 12, backgroundColor: COR.azul}} />
            <div style={{width: 12, height: 12, backgroundColor: COR.verde}} />
            {<Rotulo texto="MEDIÇÃO TÉCNICA" tamanho={23} />}
          </div>
          <div style={{fontSize: 17, fontWeight: 600, letterSpacing: 2, color: 'rgba(22,24,29,0.5)'}}>REF. 01</div>
        </div>
        <div style={{position: 'absolute', left: 56, top: 198, width: 864, height: 1, backgroundColor: COR.filete}} />

        {/* Cotas da balança pousada à esquerda */}
        <div style={{position: 'absolute', left: 52, top: 284, width: 404, height: 2, backgroundColor: 'rgba(37,99,235,0.45)'}} />
        <div style={{position: 'absolute', left: 52, top: 276, width: 2, height: 18, backgroundColor: 'rgba(37,99,235,0.45)'}} />
        <div style={{position: 'absolute', left: 454, top: 276, width: 2, height: 18, backgroundColor: 'rgba(37,99,235,0.45)'}} />
        <div
          style={{
            position: 'absolute',
            left: 154,
            top: 256,
            width: 200,
            textAlign: 'center',
            fontSize: 15,
            fontWeight: 800,
            letterSpacing: 3,
            color: 'rgba(22,24,29,0.55)',
            backgroundColor: COR.base,
            padding: '2px 0',
          }}
        >
          BASE DIGITAL
        </div>
        <div style={{position: 'absolute', left: 468, top: 318, width: 2, height: 233, backgroundColor: 'rgba(5,150,105,0.45)'}} />
        <div style={{position: 'absolute', left: 460, top: 318, width: 18, height: 2, backgroundColor: 'rgba(5,150,105,0.45)'}} />
        <div style={{position: 'absolute', left: 460, top: 549, width: 18, height: 2, backgroundColor: 'rgba(5,150,105,0.45)'}} />

        {/* Régua milimétrica sob o produto, com varredura contínua */}
        <div style={{position: 'absolute', left: 52, top: 640, width: 404, height: 2, backgroundColor: 'rgba(22,24,29,0.28)'}} />
        {Array.from({length: 26}, (_, i) => (
          <div
            key={`tick-prod-${i}`}
            style={{
              position: 'absolute',
              left: 52 + i * 16,
              top: 640 - (i % 5 === 0 ? 12 : 6),
              width: 1,
              height: i % 5 === 0 ? 12 : 6,
              backgroundColor: i % 5 === 0 ? 'rgba(5,150,105,0.55)' : 'rgba(37,99,235,0.40)',
            }}
          />
        ))}
        <div
          style={{
            position: 'absolute',
            left: 48 + varredura * 404,
            top: 632,
            width: 10,
            height: 10,
            borderRadius: 5,
            backgroundColor: COR.verde,
            opacity: 0.75,
          }}
        />
        <div style={{position: 'absolute', left: 52, top: 652, fontSize: 15, fontWeight: 700, color: COR.cinza}}>0</div>
        <div style={{position: 'absolute', left: 428, top: 652, width: 28, textAlign: 'right', fontSize: 15, fontWeight: 800, color: COR.verde}}>1g</div>

        {/* FASE 1 — Erro (2,5s-9,0s): SEM TARAR / ±50g */}
        <div style={estiloCardFase(faseErro)}>
          <div style={{position: 'absolute', left: 0, top: 0, width: 440, height: 8, backgroundColor: COR.vermelho}} />
          <Rotulo texto="SEM TARAR" tamanho={27} />
          <div
            style={{
              marginTop: 38,
              fontFamily: FONTE_GANCHO,
              fontSize: 140,
              lineHeight: 1,
              color: COR.vermelho,
              transform: `scale(${1 + 0.06 * pulsoErro + 0.05 * pulsoErroWord})`,
              transformOrigin: 'left center',
            }}
          >
            ±50g
          </div>
          <div style={{marginTop: 30, fontSize: 27, fontWeight: 600, color: COR.tintaSuave, whiteSpace: 'nowrap'}}>Chutando o peso no olho</div>
          <div style={{marginTop: 38, width: 360, height: 6, borderRadius: 3, backgroundColor: COR.trilho}}>
            <div style={{height: '100%', width: `${fileteErro * 100}%`, borderRadius: 3, backgroundColor: COR.vermelho}} />
          </div>
        </div>

        {/* FASE 2 — Consequência (9,0s-16,0s): +45% / DIFERENÇA */}
        <div style={estiloCardFase(faseCons)}>
          <div style={{position: 'absolute', left: 0, top: 0, width: 440, height: 8, backgroundColor: COR.vermelho}} />
          <Rotulo texto="DIFERENÇA" cor={COR.vermelho} tamanho={24} />
          <div
            style={{
              marginTop: 40,
              fontFamily: FONTE_GANCHO,
              fontSize: 148,
              lineHeight: 1,
              fontVariantNumeric: 'tabular-nums',
              color: COR.vermelho,
              transform: `scale(${1 + 0.06 * pulsoCons})`,
              transformOrigin: 'left center',
            }}
          >
            +{contagemCons}%
          </div>
          <div style={{marginTop: 30, fontSize: 28, fontWeight: 600, color: COR.tintaSuave, whiteSpace: 'nowrap'}}>O prato pesou junto</div>
          <div style={{marginTop: 38, width: 360, height: 6, borderRadius: 3, backgroundColor: COR.trilho}}>
            <div style={{height: '100%', width: `${fileteCons * 100}%`, borderRadius: 3, backgroundColor: COR.vermelho}} />
          </div>
        </div>

        {/* FASE 3 — Comparativo (16,0s-22,0s): A OLHO x PRECISÃO 1g */}
        <div style={estiloCardFase(faseComp)}>
          <div style={{position: 'absolute', left: 0, top: 0, width: 440, height: 8, backgroundColor: COR.azul}} />
          <div style={{display: 'flex', gap: 0}}>
            <div style={{width: 180, paddingRight: 18, boxSizing: 'border-box'}}>
              <Rotulo texto="A OLHO" cor={COR.tintaSuave} tamanho={26} />
              <div style={{marginTop: 8, fontSize: 19, fontWeight: 600, color: COR.cinza}}>(estimativa)</div>
              <div
                style={{
                  marginTop: 58,
                  fontFamily: FONTE_GANCHO,
                  fontSize: 76,
                  lineHeight: 1,
                  color: COR.cinza,
                  transform: `scale(${1 + 0.04 * pulsoComp})`,
                  transformOrigin: 'left center',
                }}
              >
                ±50g
              </div>
              <div style={{marginTop: 30, width: 150, height: 6, borderRadius: 3, backgroundColor: COR.trilho}}>
                <div style={{height: '100%', width: `${fileteOlho * 100}%`, borderRadius: 3, backgroundColor: COR.cinza}} />
              </div>
            </div>
            <div style={{width: 1, height: 300, backgroundColor: COR.filete}} />
            <div style={{width: 179, paddingLeft: 18, boxSizing: 'border-box'}}>
              <div style={{fontSize: 24, fontWeight: 800, letterSpacing: 2, color: COR.verde, whiteSpace: 'nowrap'}}>PRECISÃO 1g</div>
              <div style={{marginTop: 8, fontSize: 19, fontWeight: 600, color: COR.cinza}}>medição com tara</div>
              <div
                style={{
                  marginTop: 52,
                  fontFamily: FONTE_GANCHO,
                  fontSize: 96,
                  lineHeight: 1,
                  color: COR.verde,
                  transform: `scale(${1 + 0.05 * pulsoComp})`,
                  transformOrigin: 'left center',
                }}
              >
                1g
              </div>
              <div style={{marginTop: 30, width: 150, height: 6, borderRadius: 3, backgroundColor: COR.trilho}}>
                <div style={{height: '100%', width: `${filetePrecisao * 100}%`, borderRadius: 3, backgroundColor: COR.verde}} />
              </div>
            </div>
          </div>
        </div>

        {/* FASE 4 — Verificação / Solução (22,0s-31,0s): COM TARA / 1g + carimbo RESOLVIDO */}
        <div style={estiloCardFase(faseSolu)}>
          <div style={{position: 'absolute', left: 0, top: 0, width: 440, height: 8, backgroundColor: COR.verde}} />
          <Rotulo texto="COM TARA" tamanho={27} />
          <div
            style={{
              marginTop: 26,
              fontFamily: FONTE_GANCHO,
              fontSize: 158,
              lineHeight: 1,
              color: COR.verde,
              transform: `scale(${1 + 0.05 * pulsoSolu})`,
              transformOrigin: 'left center',
            }}
          >
            1g
          </div>
          <div style={{marginTop: 18, fontSize: 27, fontWeight: 600, color: COR.tintaSuave, whiteSpace: 'nowrap'}}>Medida exata, sem chute</div>
          <div style={{marginTop: 32, width: 150, height: 6, borderRadius: 3, backgroundColor: COR.trilho}}>
            <div style={{height: '100%', width: `${fileteSolu * 100}%`, borderRadius: 3, backgroundColor: COR.verde}} />
          </div>
          <div
            style={{
              position: 'absolute',
              right: 36,
              bottom: 10,
              padding: '10px 24px',
              borderRadius: 10,
              border: `4px solid ${COR.verde}`,
              color: COR.verde,
              fontSize: 29,
              fontWeight: 800,
              letterSpacing: 3,
              backgroundColor: 'rgba(255,255,255,0.96)',
              opacity: carimboOp,
              transform: `translateY(${carimboFloat}px) rotate(-8deg) scale(${carimboEscala})`,
            }}
          >
            RESOLVIDO
          </div>
        </div>

        {/* FASE 5 — CTA único (31,0s-35,0s): PASSO FINAL / DÊ ESSE UPGRADE, pulso suave até o fim */}
        <div
          style={{
            ...estiloCardFase(faseCta, pulsoCta),
            backgroundColor: COR.tinta,
            border: '1px solid rgba(22,24,29,0.35)',
            boxShadow: '0 30px 56px rgba(22,24,29,0.32), 0 10px 24px rgba(22,24,29,0.22)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 440,
              height: 8,
              background: `linear-gradient(90deg, ${COR.azul}, ${COR.verdeRegua})`,
            }}
          />
          <div
            style={{
              display: 'inline-block',
              padding: '8px 20px',
              borderRadius: 999,
              border: `2px solid ${COR.verde}`,
              color: COR.verde,
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: 3,
            }}
          >
            PASSO FINAL
          </div>
          <div style={{marginTop: 44, fontFamily: FONTE_GANCHO, fontSize: 90, lineHeight: 1.02, color: '#FFFFFF'}}>DÊ ESSE</div>
          <div style={{fontFamily: FONTE_GANCHO, fontSize: 90, lineHeight: 1.02, color: '#FFFFFF'}}>UPGRADE</div>
          <div style={{marginTop: 38, width: 360, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.18)'}}>
            <div
              style={{
                height: '100%',
                width: `${fileteCta * 100}%`,
                borderRadius: 3,
                background: `linear-gradient(90deg, ${COR.azul}, ${COR.verdeRegua})`,
              }}
            />
          </div>
        </div>

        {/* Vinheta de estúdio sobre o palco claro */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(ellipse at 50% 42%, rgba(22,24,29,0) 55%, rgba(22,24,29,0.07) 100%)',
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* Divisória central 800-900: progresso ponta a ponta + cápsula RAIO-X */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 800,
          width: 1080,
          height: 100,
          background: 'linear-gradient(180deg, #EFEEE8 0%, #E3E0D6 100%)',
          borderTop: '1px solid rgba(22,24,29,0.18)',
          boxShadow: '0 10px 24px rgba(22,24,29,0.10)',
          overflow: 'hidden',
        }}
      >
        {Array.from({length: 27}, (_, i) => (
          <div
            key={`micro-regua-${i}`}
            style={{
              position: 'absolute',
              left: 8 + i * 40,
              top: 10,
              width: 1,
              height: i % 4 === 0 ? 12 : 7,
              backgroundColor: 'rgba(22,24,29,0.35)',
            }}
          />
        ))}
        <div style={{position: 'absolute', left: 0, top: 34, width: 1080, height: 10, backgroundColor: 'rgba(22,24,29,0.14)'}} />
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 34,
            width: 1080 * progresso,
            height: 10,
            background: `linear-gradient(90deg, ${COR.azul}, ${COR.verdeRegua})`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 54,
            transform: `translateX(-50%) scale(${escalaSeloRegua})`,
            padding: '7px 34px',
            borderRadius: 999,
            backgroundColor: '#16181D',
            border: '1px solid rgba(255,255,255,0.8)',
            boxShadow: '0 8px 20px rgba(22,24,29,0.22)',
            color: '#FFFFFF',
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: 4,
            whiteSpace: 'nowrap',
          }}
        >
          RAIO-X
        </div>
      </div>

      {/* Palco inferior 900-1920: take real limpo, rodando continuamente, sem selo */}
      <div style={{position: 'absolute', left: 0, top: 900, width: 1080, height: 1020, backgroundColor: '#000000', overflow: 'hidden'}}>
        <Loop durationInFrames={113}>
          <OffthreadVideo src={staticFile(TAKE_SRC)} muted style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 35%'}} />
        </Loop>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 70, background: 'linear-gradient(180deg, rgba(0,0,0,0.28), rgba(0,0,0,0))'}} />
      </div>

      {/* Camada tela cheia do gancho: metades escuras com overscan, título, clarão e produto contínuo */}
      <div style={{position: 'absolute', inset: 0, transform: `translate(${shakeX}px, ${shakeY}px)`}}>
        <div style={{position: 'absolute', left: -32, top: -32, width: 1144, height: 932, transform: `translateY(${-932 * aberturaSplit}px)`, overflow: 'hidden'}}>
          <div style={{...fundoEscuroUni, top: 0}}>
            <div style={gradeEscuraUni} />
          </div>
        </div>
        <div style={{position: 'absolute', left: -32, top: 868, width: 1144, height: 1084, transform: `translateY(${1084 * aberturaSplit}px)`, overflow: 'hidden'}}>
          <div style={{...fundoEscuroUni, top: -900}}>
            <div style={gradeEscuraUni} />
          </div>
        </div>

        {flashOp > 0 ? (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: 520,
              height: 520,
              transform: `translate(-50%,-50%) scale(${flashEscala})`,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(255,255,255,0.9), rgba(37,99,235,0.4) 45%, transparent 70%)',
              opacity: flashOp,
            }}
          />
        ) : null}

        {/* Título gigante Anton, limpo, sem filete solto */}
        {tituloOp > 0 ? (
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 300,
              width: 1080,
              textAlign: 'center',
              opacity: tituloOp,
              transform: `translateY(${46 * (1 - tituloIn) - 60 * (1 - tituloOut)}px) scale(${1.14 - 0.14 * tituloIn})`,
            }}
          >
            <div style={{fontFamily: FONTE_GANCHO, fontSize: 138, lineHeight: 0.98, letterSpacing: 1, color: '#FFFFFF'}}>ERROU A</div>
            <div style={{fontFamily: FONTE_GANCHO, fontSize: 138, lineHeight: 0.98, letterSpacing: 1, color: '#FFFFFF'}}>
              <span style={{color: COR.vermelho}}>MEDIDA</span>?
            </div>
          </div>
        ) : null}

        {/* Produto contínuo: despenca, zoom, pousa à esquerda com sombra de contato */}
        <div
          style={{
            position: 'absolute',
            left: prodLeft,
            top: prodTop,
            width: prodW,
            height: prodH + 46,
            transform: `scale(${escalaXProduto}, ${escalaYProduto})`,
            transformOrigin: 'center center',
          }}
        >
          <div style={{position: 'absolute', left: '50%', top: '100%', width: '72%', height: 46, transform: 'translateX(-50%)', marginTop: -68, borderRadius: '50%', background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.30) 0%, rgba(0,0,0,0.10) 55%, rgba(0,0,0,0) 75%)', opacity: sombraOp * 0.75}} />
          <div style={{position: 'absolute', left: '50%', top: '100%', width: '50%', height: 32, transform: 'translateX(-50%)', marginTop: -60, borderRadius: '50%', background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.14) 55%, rgba(0,0,0,0) 78%)', opacity: sombraOp}} />
          <Img src={staticFile(OBJETO_SRC)} style={{position: 'absolute', left: 0, top: 0, width: prodW, height: prodH, objectFit: 'contain'}} />
        </div>
      </div>

      {/* Linha luminosa do corte em y=900 */}
      {frame >= F_CORTE ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 898,
            width: 1080,
            height: 4,
            transform: `scaleX(${linhaCorteEscala})`,
            transformOrigin: 'center center',
            background: `linear-gradient(90deg, ${COR.azul}, #FFFFFF, ${COR.verdeRegua})`,
            boxShadow: `0 0 22px ${COR.azul}, 0 0 8px #FFFFFF`,
            opacity: linhaCorteOp,
          }}
        />
      ) : null}

      {/* SFX físicos secos existentes no repo */}
      <Sequence from={F_BATIDA} durationInFrames={18}>
        <Audio src={staticFile('nova-direcao/sfx_baque_seco.mp3')} volume={0.85} />
      </Sequence>
      <Sequence from={F_TITULO + 4} durationInFrames={10}>
        <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.3} />
      </Sequence>
      <Sequence from={F_CORTE} durationInFrames={16}>
        <Audio src={staticFile('nova-direcao/sfx_ar_limpo.mp3')} volume={0.45} />
      </Sequence>
      <Sequence from={F_TOQUE} durationInFrames={12}>
        <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.6} />
      </Sequence>
    </AbsoluteFill>
  );
};
