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
import {SOCIAL_SAFE_BOUNDS} from '../safe-zones';
import {SPRING_CARD} from '../tokens';

// Comercial 6s (180 frames @ 30fps) — v2: abertura escuro->claro, fundo vivo, acabamento.
// Chassi: palco superior 0-800, régua RAIO-X 800-900, take 900-1920 (intocado).
// Fontes locais em public/fonts (Anton/Inter, sem dependencia nova): Inter = texto, Anton = gancho.
const CLAMP = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const CUBIC_OUT = {...CLAMP, easing: Easing.out(Easing.cubic)};
const CUBIC_IN = {...CLAMP, easing: Easing.in(Easing.cubic)};
const CUBIC_INOUT = {...CLAMP, easing: Easing.inOut(Easing.cubic)};

const FONTE_TEXTO = "'Inter', 'Segoe UI', Arial, sans-serif";
const FONTE_GANCHO = "'Anton', 'Arial Narrow', Impact, sans-serif";

const COR = {
  base: '#F4F3EE',
  centro: '#FFFFFF',
  fundoEscuro: '#111418',
  tinta: '#16181D',
  tintaSuave: '#454A54',
  cinza: '#7A7F8A',
  azul: '#1D4EFF',
  verde: '#00B84C',
  verdeRegua: '#00E660',
  vermelho: '#E11D48',
  filete: 'rgba(22,24,29,0.10)',
  trilho: '#E8E6DF',
} as const;

const TAKE_SRC = 'pilotos/01_balanca/takes/01_gancho.mp4';
const OBJETO_SRC = 'nova-direcao/balanca.png';

// Marcos da linha do tempo (30fps)
const F_BATIDA = 9; // produto despenca e bate no centro (SFX baque seco)
const F_TITULO = 14; // ERROU A MEDIDA? bate acima do produto
const F_CORTE = 55; // linha luminosa y=900 + metades escuras se abrem (SFX ar limpo)
const F_SPLIT_FIM = 70; // tela cheia -> 50/50 concluído, balança pousada no palco
const F_CARD = 76; // card entra sob a balança pousada
const F_VIRADA = 132; // card vira: erro -> solução (+ camera kick no palco)
const F_SFX_TITULO = 16;

const cartao: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  borderRadius: 20,
  border: '1px solid rgba(22,24,29,0.10)',
  boxShadow:
    '0 34px 64px rgba(22,24,29,0.18), 0 12px 28px rgba(22,24,29,0.12), 0 2px 6px rgba(22,24,29,0.08), inset 0 1px 0 rgba(255,255,255,0.92)',
  overflow: 'hidden',
};

const CRUZES_X = [176, 352, 528, 704, 880];
const CRUZES_Y = [232, 408, 584];

// Grade técnica dupla em movimento contínuo, 100% determinística por frame.
const GradeViva: React.FC<{frame: number}> = ({frame}) => {
  const derivaMainX = (frame * 0.35) % 44;
  const derivaMainY = (frame * 0.22) % 44;
  const derivaSubX = (((-(frame * 0.12)) % 26) + 26) % 26;
  const derivaSubY = (((-(frame * 0.07)) % 26) + 26) % 26;
  return (
    <>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(29,78,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(29,78,255,0.05) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
          backgroundPosition: `${derivaSubX}px ${derivaSubY}px`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(71,85,105,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(71,85,105,0.10) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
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
              top: y - 11,
              width: 18,
              fontSize: 19,
              fontWeight: 300,
              lineHeight: 1,
              textAlign: 'center',
              color: 'rgba(29,78,255,0.30)',
            }}
          >
            +
          </div>
        )),
      )}
      {/* Réguas laterais de moldura (dentro da Safe Zone horizontal 40..920) */}
      <div style={{position: 'absolute', left: 40, top: 208, width: 1, height: 544, backgroundColor: 'rgba(22,24,29,0.18)'}} />
      <div style={{position: 'absolute', left: 916, top: 208, width: 1, height: 544, backgroundColor: 'rgba(22,24,29,0.18)'}} />
      {Array.from({length: 35}, (_, i) => {
        const y = 208 + i * 16;
        const longa = i % 5 === 0;
        const corTick = longa ? 'rgba(0,184,76,0.45)' : 'rgba(29,78,255,0.30)';
        return (
          <React.Fragment key={`regua-lat-${i}`}>
            <div style={{position: 'absolute', left: 40, top: y, width: longa ? 12 : 6, height: 1, backgroundColor: corTick}} />
            <div style={{position: 'absolute', left: 916 - (longa ? 12 : 6), top: y, width: longa ? 12 : 6, height: 1, backgroundColor: corTick}} />
          </React.Fragment>
        );
      })}
      {/* Régua inferior de moldura */}
      <div style={{position: 'absolute', left: 40, top: 764, width: 877, height: 1, backgroundColor: 'rgba(22,24,29,0.18)'}} />
      {Array.from({length: 55}, (_, i) => {
        const longa = i % 5 === 0;
        return (
          <div
            key={`regua-inf-${i}`}
            style={{
              position: 'absolute',
              left: 40 + i * 16,
              top: 764 - (longa ? 12 : 6),
              width: 1,
              height: longa ? 12 : 6,
              backgroundColor: longa ? 'rgba(0,184,76,0.45)' : 'rgba(29,78,255,0.30)',
            }}
          />
        );
      })}
    </>
  );
};

// Linhas de cota/medição que se desenham apontando para a balança pousada.
const CotasBalanca: React.FC<{fracao: number}> = ({fracao}) => (
  <>
    {/* Cota horizontal superior (largura visual da base pousada recortada no PNG) */}
    <div style={{position: 'absolute', left: 370, top: 176, width: 300, height: 2, backgroundColor: 'rgba(29,78,255,0.55)', transform: `scaleX(${fracao})`, transformOrigin: 'center center', opacity: fracao > 0 ? 1 : 0}} />
    <div style={{position: 'absolute', left: 370, top: 168, width: 2, height: 18, backgroundColor: 'rgba(29,78,255,0.55)', opacity: interpolate(fracao, [0.7, 1], [0, 1], CLAMP)}} />
    <div style={{position: 'absolute', left: 668, top: 168, width: 2, height: 18, backgroundColor: 'rgba(29,78,255,0.55)', opacity: interpolate(fracao, [0.7, 1], [0, 1], CLAMP)}} />
    <div
      style={{
        position: 'absolute',
        left: 425,
        top: 160,
        width: 190,
        textAlign: 'center',
        fontSize: 14,
        fontWeight: 800,
        letterSpacing: 3,
        color: 'rgba(22,24,29,0.55)',
        backgroundColor: COR.base,
        padding: '2px 0',
        opacity: interpolate(fracao, [0.35, 1], [0, 1], CLAMP),
      }}
    >
      BASE DIGITAL
    </div>
    {/* Cotas verticais laterais (altura da base pousada: topo 188, base 396) */}
    <div style={{position: 'absolute', left: 352, top: 188, width: 2, height: 208, backgroundColor: 'rgba(0,184,76,0.50)', transform: `scaleY(${fracao})`, transformOrigin: 'top center', opacity: fracao > 0 ? 1 : 0}} />
    <div style={{position: 'absolute', left: 344, top: 188, width: 18, height: 2, backgroundColor: 'rgba(0,184,76,0.50)', opacity: interpolate(fracao, [0.7, 1], [0, 1], CLAMP)}} />
    <div style={{position: 'absolute', left: 344, top: 394, width: 18, height: 2, backgroundColor: 'rgba(0,184,76,0.50)', opacity: interpolate(fracao, [0.85, 1], [0, 1], CLAMP)}} />
    <div style={{position: 'absolute', left: 688, top: 188, width: 2, height: 208, backgroundColor: 'rgba(0,184,76,0.50)', transform: `scaleY(${fracao})`, transformOrigin: 'top center', opacity: fracao > 0 ? 1 : 0}} />
    <div style={{position: 'absolute', left: 680, top: 188, width: 18, height: 2, backgroundColor: 'rgba(0,184,76,0.50)', opacity: interpolate(fracao, [0.7, 1], [0, 1], CLAMP)}} />
    <div style={{position: 'absolute', left: 680, top: 394, width: 18, height: 2, backgroundColor: 'rgba(0,184,76,0.50)', opacity: interpolate(fracao, [0.85, 1], [0, 1], CLAMP)}} />
  </>
);

// Micro-indicador de precisão: 5 segmentos que acendem em sequência determinística.
const MiniIndicador: React.FC<{frame: number; baseFrame: number; corAtiva: string; corInativa: string}> = ({
  frame,
  baseFrame,
  corAtiva,
  corInativa,
}) => (
  <div style={{display: 'flex', gap: 7, alignItems: 'center'}}>
    {Array.from({length: 5}, (_, i) => {
      const op = interpolate(frame, [baseFrame + i * 5, baseFrame + i * 5 + 5], [0.16, 1], CLAMP);
      return (
        <div
          key={`dot-${i}`}
          style={{
            width: 11,
            height: 11,
            borderRadius: 6,
            backgroundColor: corAtiva,
            opacity: op,
            boxShadow: op > 0.6 ? `inset 0 0 0 1px ${corInativa}` : 'none',
          }}
        />
      );
    })}
  </div>
);

const BarraMedicao: React.FC<{fracao: number; corFill: string; rotuloFim: string}> = ({fracao, corFill, rotuloFim}) => (
  <div>
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: 16,
        borderRadius: 8,
        backgroundColor: COR.trilho,
        border: '1px solid rgba(22,24,29,0.08)',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          height: '100%',
          width: `${Math.max(0, Math.min(1, fracao)) * 100}%`,
          borderRadius: 8,
          backgroundColor: corFill,
        }}
      />
      <div style={{position: 'absolute', right: -2, top: -5, width: 3, height: 26, borderRadius: 2, backgroundColor: corFill}} />
    </div>
    <div style={{position: 'relative', height: 20, marginTop: 9}}>
      {Array.from({length: 11}, (_, i) => (
        <div
          key={`tick-${i}`}
          style={{
            position: 'absolute',
            left: `${i * 10}%`,
            top: 0,
            width: 1,
            height: i % 5 === 0 ? 11 : 7,
            backgroundColor: 'rgba(22,24,29,0.35)',
          }}
        />
      ))}
      <div style={{position: 'absolute', left: 0, top: 8, fontSize: 16, fontWeight: 600, color: COR.cinza}}>0</div>
      <div style={{position: 'absolute', right: 0, top: 8, fontSize: 16, fontWeight: 800, color: corFill}}>{rotuloFim}</div>
    </div>
  </div>
);

// Sequência determinística do cabeçalho (01 na abertura, 02 no card) — sem acaso.
const textoSeq = (frame: number): number => (frame < F_CARD ? 1 : 2);

export const MotorVendasComercial6s: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // --- Abertura escuro->claro (0-70): queda, batida, gancho e corte 50/50 ---
  const quedaY = interpolate(frame, [2, F_BATIDA], [-1050, 0], CUBIC_IN);
  const desdeBatida = Math.max(0, frame - F_BATIDA);
  const squashOsc = frame >= F_BATIDA ? Math.sin(Math.min(desdeBatida * 0.9, Math.PI)) * Math.exp(-desdeBatida / 5) : 0;

  let escalaBase: number;
  if (frame <= F_BATIDA) {
    escalaBase = 1.03;
  } else if (frame <= F_CORTE) {
    escalaBase = interpolate(frame, [F_BATIDA, F_CORTE], [1.03, 1.18], CUBIC_INOUT);
  } else {
    escalaBase = 1.18 * interpolate(frame, [F_CORTE, F_SPLIT_FIM], [1, 0.4], CUBIC_INOUT);
  }
  const escalaXProduto = escalaBase * (1 + 0.07 * squashOsc);
  const escalaYProduto = escalaBase * (1 - 0.1 * squashOsc);

  const tituloIn = interpolate(frame, [F_TITULO, F_TITULO + 5], [0, 1], CUBIC_OUT);
  const tituloOut = 1 - interpolate(frame, [F_CORTE, F_CORTE + 5], [0, 1], CUBIC_INOUT);
  const tituloOp = tituloIn * tituloOut;
  const subOp = interpolate(frame, [F_TITULO + 10, F_TITULO + 20], [0, 1], CLAMP) * tituloOut;
  const fileteTitulo = interpolate(frame, [F_TITULO + 4, F_TITULO + 16], [0, 1], CUBIC_OUT) * tituloOut;

  const idadeFlash = frame - F_BATIDA;
  const flashOp = idadeFlash >= 0 && idadeFlash <= 6 ? (1 - idadeFlash / 6) * 0.8 : 0;
  const flashEscala = interpolate(frame, [F_BATIDA, F_BATIDA + 6], [0.4, 1.6], CLAMP);

  const ampShake = frame >= F_BATIDA && frame < 32 ? 22 * Math.exp(-desdeBatida / 6) : 0;
  const shakeX = Math.sin(frame * 2.3) * ampShake;
  const shakeY = Math.cos(frame * 2.9) * ampShake * 0.7;

  const focoOp = Math.min(0.85, (1 - interpolate(frame, [6, F_BATIDA], [0, 1], CLAMP)) * (0.45 + 0.15 * Math.sin(frame * 1.4 + 1)));

  const sombraEscala = interpolate(frame, [2, F_BATIDA + 1], [0.6, 1], CUBIC_IN);
  const sombraOp = interpolate(frame, [2, F_BATIDA + 1], [0.35, 0.9], CUBIC_IN);

  const aberturaSplit = interpolate(frame, [F_CORTE, F_SPLIT_FIM], [0, 1], CUBIC_INOUT);
  const splitY = interpolate(frame, [F_CORTE, F_SPLIT_FIM], [0, -668], CUBIC_INOUT);
  const reguaAltura = 100 * aberturaSplit;
  const linhaCorteOp = interpolate(frame, [F_SPLIT_FIM - 4, F_SPLIT_FIM + 2], [1, 0], CLAMP);
  const linhaCorteEscala = interpolate(frame, [F_CORTE, F_CORTE + 3], [0, 1], CLAMP);
  const springSeloRegua = spring({frame: Math.max(0, frame - (F_CORTE + 10)), fps, config: {damping: 12, stiffness: 180, mass: 0.55}});
  const escalaSeloRegua = interpolate(springSeloRegua, [0, 1], [0.6, 1], CLAMP);

  // --- Palco claro vivo (55-180): luz reativa, camera kick na virada, cotas ---
  const virada = interpolate(frame, [F_VIRADA, F_VIRADA + 14], [0, 1], CUBIC_INOUT);
  const calorOp = interpolate(frame, [F_CORTE, 80], [0.35, 1], CLAMP) * (1 - virada);
  const frescorOp = virada * interpolate(frame, [F_VIRADA, F_VIRADA + 18], [0.35, 1], CLAMP);
  const desdeVirada = Math.max(0, frame - F_VIRADA);
  const kickY = frame >= F_VIRADA ? -Math.sin(Math.min(desdeVirada * 0.55, Math.PI)) * Math.exp(-desdeVirada / 7) * 22 : 0;
  const cotaFracao = interpolate(frame, [62, 80], [0, 1], CUBIC_OUT);

  // --- Card com virada (76-180) ---
  const cardSpring = spring({frame: Math.max(0, frame - F_CARD), fps, config: SPRING_CARD});
  const cardIn = interpolate(cardSpring, [0, 1], [0, 1], CLAMP);
  const cardOp = interpolate(frame, [F_CARD, F_CARD + 8], [0, 1], CLAMP);
  const cardX = 32 * (1 - cardIn);
  const cardFloatY =
    frame >= F_VIRADA + 16 ? Math.sin((frame - (F_VIRADA + 16)) * 0.09) * 3.5 : 0;

  const barraErro = interpolate(frame, [F_CARD + 14, F_VIRADA - 10], [0, 0.78], CUBIC_OUT);
  const erroOp = 1 - interpolate(frame, [F_VIRADA, F_VIRADA + 8], [0, 1], CLAMP);
  const solucaoOp = interpolate(frame, [F_VIRADA, F_VIRADA + 10], [0, 1], CUBIC_OUT);
  const solucaoX = 24 * (1 - solucaoOp);
  const faixaFracao = interpolate(frame, [F_VIRADA, F_VIRADA + 16], [0, 1], CUBIC_OUT);
  const faixaX = interpolate(frame, [F_VIRADA, F_VIRADA + 16], [-60, 920], CUBIC_OUT);
  const barraSolucao = interpolate(frame, [F_VIRADA + 8, 176], [0, 0.96], CUBIC_OUT);
  const carimboSpring = spring({frame: Math.max(0, frame - (F_VIRADA + 16)), fps, config: {damping: 11, stiffness: 210, mass: 0.5}});
  const carimboEscala = interpolate(carimboSpring, [0, 1], [1.6, 1], CLAMP);
  const carimboOp = interpolate(frame, [F_VIRADA + 16, F_VIRADA + 20], [0, 1], CLAMP);

  // Régua RAIO-X: progresso azul -> verde ao longo dos 180 frames.
  const progresso = interpolate(frame, [0, 179], [0, 1], CLAMP);

  // Pílula inferior: nasce com o split, desce leve (topo 1480, termina em 1534 <= 1540), troca na virada.
  const pilulaRevealOp = interpolate(frame, [66, 76], [0, 1], CLAMP);
  const pilulaErroOp = pilulaRevealOp * (1 - interpolate(frame, [F_VIRADA - 4, F_VIRADA + 4], [0, 1], CLAMP));
  const pilulaOkOp = pilulaRevealOp * interpolate(frame, [F_VIRADA, F_VIRADA + 8], [0, 1], CLAMP);

  const rotulo = (texto: string, cor: string, tamanho = 22): React.ReactNode => (
    <div style={{fontSize: tamanho, fontWeight: 800, letterSpacing: 3, color: cor, fontFamily: FONTE_TEXTO}}>{texto}</div>
  );

  const fundoEscuroUni: React.CSSProperties = {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 1144,
    height: 2048,
    background:
      'radial-gradient(circle at 50% 46%, rgba(29,78,255,0.12), rgba(17,20,24,0) 58%), radial-gradient(circle at 50% 50%, #1B1F26 0%, #111418 55%, #0B0D10 100%)',
  };
  const gradeEscuraUni: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    backgroundImage:
      'linear-gradient(rgba(148,163,184,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.05) 1px, transparent 1px)',
    backgroundSize: '56px 56px',
    backgroundPosition: `${((frame * 0.4) % 56 + 56) % 56}px ${(frame * 0.25) % 56}px`,
  };

  return (
    <AbsoluteFill style={{backgroundColor: COR.fundoEscuro, overflow: 'hidden', fontFamily: FONTE_TEXTO}}>
      <style>
        {`@font-face {font-family: 'Anton'; src: url('${staticFile('fonts/Anton.ttf')}') format('truetype'); font-weight: 400;}` +
          `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-Regular.ttf')}') format('truetype'); font-weight: 400;}` +
          `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-SemiBold.ttf')}') format('truetype'); font-weight: 600;}` +
          `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-ExtraBold.ttf')}') format('truetype'); font-weight: 800;}`}
      </style>

      {/* Layout final revelado pelo corte: palco claro 0-800 sob a régua (kick de câmera na virada) */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 1080,
          height: 900,
          overflow: 'hidden',
          background: `radial-gradient(circle at 50% 42%, ${COR.centro} 0%, ${COR.base} 55%, #ECEAE3 100%)`,
        }}
      >
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${kickY}px)`}}>
          <GradeViva frame={frame} />

          {/* Luz radial viva reativa ao estado do card */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'radial-gradient(circle at 50% 30%, rgba(225,29,48,0.34) 0%, rgba(245,158,11,0.15) 45%, rgba(245,158,11,0) 68%)',
              opacity: calorOp * 0.5,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'radial-gradient(circle at 50% 30%, rgba(0,184,76,0.30) 0%, rgba(29,78,255,0.13) 45%, rgba(29,78,255,0) 68%)',
              opacity: frescorOp * 0.5,
            }}
          />

          {/* Cabeçalho sóbrio, dentro da Safe Zone */}
          <div style={{position: 'absolute', left: 56, top: 162, width: 864, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 13}}>
              <div style={{width: 12, height: 12, backgroundColor: COR.azul}} />
              <div style={{width: 12, height: 12, backgroundColor: COR.verde}} />
              {rotulo('PROVA REAL', COR.tinta, 23)}
            </div>
            <div style={{fontSize: 17, fontWeight: 600, letterSpacing: 2, color: 'rgba(22,24,29,0.5)'}}>0{textoSeq(frame)}</div>
          </div>
          <div style={{position: 'absolute', left: 56, top: 198, width: 864, height: 1, backgroundColor: COR.filete}} />

          <CotasBalanca fracao={cotaFracao} />

          {/* CARD COM VIRADA 76-180: um cartão só, erro (vermelho) vira solução (verde), sob a balança pousada */}
          <div
            style={{
              ...cartao,
              position: 'absolute',
              left: 56,
              top: 340,
              width: 864,
              height: 400,
              padding: '30px 44px',
              boxSizing: 'border-box',
              opacity: cardOp,
              transform: `translate(${cardX}px, ${cardFloatY}px)`,
            }}
          >
            <div style={{position: 'absolute', left: 0, top: 0, width: 864, height: 8, backgroundColor: erroOp > 0.5 ? COR.vermelho : COR.verde}} />
            <div style={{position: 'absolute', left: 0, top: 8, width: 864, height: 2, backgroundColor: 'rgba(255,255,255,0.55)'}} />

            {/* Fase erro */}
            <div style={{position: 'absolute', left: 44, right: 44, top: 30, opacity: erroOp}}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
                {rotulo('SEM TARAR', COR.tinta, 26)}
                <div style={{fontSize: 17, fontWeight: 800, color: 'rgba(225,29,72,0.75)'}}>01</div>
              </div>
              <div style={{marginTop: 18, display: 'flex', alignItems: 'baseline', gap: 22}}>
                <div style={{fontFamily: FONTE_GANCHO, fontSize: 128, lineHeight: 1, color: COR.vermelho}}>±50g</div>
                <div style={{fontSize: 27, fontWeight: 600, color: COR.tintaSuave}}>chutando o peso no olho</div>
              </div>
              <div style={{marginTop: 20, height: 1, backgroundColor: COR.filete}} />
              <div style={{marginTop: 14, display: 'flex', alignItems: 'center', gap: 18}}>
                {rotulo('DIFERENÇA', COR.cinza, 16)}
                <MiniIndicador frame={frame} baseFrame={F_CARD + 200} corAtiva={COR.vermelho} corInativa="rgba(225,29,72,0.35)" />
              </div>
              <div style={{marginTop: 10}}>{<BarraMedicao fracao={barraErro} corFill={COR.vermelho} rotuloFim="ERRO" />}</div>
              <div style={{marginTop: 16, fontSize: 24, fontWeight: 600, color: COR.tintaSuave}}>O prato pesou junto — e ninguém descontou.</div>
            </div>

            {/* Fase solução (sobre a mesma área, após a faixa da virada) */}
            <div style={{position: 'absolute', left: 44, right: 44, top: 30, opacity: solucaoOp, transform: `translateX(${solucaoX}px)`, clipPath: `inset(0 ${(1 - faixaFracao) * 100}% 0 0)`}}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
                {rotulo('COM TARA', COR.tinta, 26)}
                <div style={{fontSize: 17, fontWeight: 800, color: COR.verde}}>02</div>
              </div>
              <div style={{marginTop: 18, display: 'flex', alignItems: 'baseline', gap: 22}}>
                <div style={{fontFamily: FONTE_GANCHO, fontSize: 148, lineHeight: 1, color: COR.verde}}>1g</div>
                <div style={{fontSize: 27, fontWeight: 600, color: COR.tintaSuave}}>medida exata, sem chute</div>
              </div>
              <div style={{marginTop: 16, height: 1, backgroundColor: COR.filete}} />
              <div style={{marginTop: 12, display: 'flex', alignItems: 'center', gap: 18}}>
                {rotulo('PRECISÃO', COR.cinza, 16)}
                <MiniIndicador frame={frame} baseFrame={F_VIRADA + 18} corAtiva={COR.verde} corInativa="rgba(0,184,76,0.30)" />
              </div>
              <div style={{marginTop: 10}}>{<BarraMedicao fracao={barraSolucao} corFill={COR.verde} rotuloFim="CERTO" />}</div>
              <div style={{marginTop: 14, fontSize: 24, fontWeight: 600, color: COR.tintaSuave}}>Tara desconta o prato. Só o ingrediente conta.</div>
            </div>

            {/* Faixa da virada: varre o card da esquerda para a direita */}
            <div
              style={{
                position: 'absolute',
                left: faixaX - 70,
                top: 0,
                width: 90,
                height: 400,
                backgroundColor: COR.verde,
                opacity: virada > 0 && virada < 1 ? 0.9 : 0,
                transform: 'skewX(-12deg)',
              }}
            />

            {/* Carimbo da solução */}
            <div
              style={{
                position: 'absolute',
                right: 36,
                top: 242,
                padding: '9px 22px',
                borderRadius: 10,
                border: `4px solid ${COR.verde}`,
                color: COR.verde,
                fontSize: 28,
                fontWeight: 800,
                letterSpacing: 3,
                backgroundColor: 'rgba(255,255,255,0.94)',
                opacity: carimboOp,
                transform: `rotate(-8deg) scale(${carimboEscala})`,
              }}
            >
              RESOLVIDO
            </div>
          </div>
        </div>

        {/* Vinheta de estúdio (não acompanha o kick) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(ellipse at 50% 42%, rgba(22,24,29,0) 55%, rgba(22,24,29,0.07) 100%)',
          }}
        />
      </div>

      {/* Régua central 800-900 nascendo da linha do corte */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 900 - reguaAltura,
          width: 1080,
          height: reguaAltura,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            bottom: 0,
            width: 1080,
            height: 100,
            background: 'linear-gradient(180deg, #EFEEE8 0%, #E3E0D6 100%)',
            borderTop: '1px solid rgba(22,24,29,0.18)',
            boxShadow: '0 10px 24px rgba(22,24,29,0.10)',
          }}
        >
          {Array.from({length: 25}, (_, i) => (
            <div
              key={`micro-${i}`}
              style={{
                position: 'absolute',
                left: 56 + i * 36,
                top: 10,
                width: 1,
                height: i % 4 === 0 ? 12 : 7,
                backgroundColor: 'rgba(22,24,29,0.35)',
              }}
            />
          ))}
          <div style={{position: 'absolute', left: 56, top: 30, width: 864, height: 8, borderRadius: 4, backgroundColor: 'rgba(22,24,29,0.14)'}} />
          <div
            style={{
              position: 'absolute',
              left: 56,
              top: 30,
              width: 864 * progresso,
              height: 8,
              borderRadius: 4,
              background: `linear-gradient(90deg, ${COR.azul}, ${COR.verdeRegua})`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 52,
              transform: `translateX(-50%) scale(${escalaSeloRegua})`,
              padding: '8px 34px',
              borderRadius: 999,
              backgroundColor: '#16181D',
              border: '1px solid rgba(255,255,255,0.8)',
              boxShadow: '0 8px 20px rgba(22,24,29,0.22)',
              color: '#FFFFFF',
              fontSize: 21,
              fontWeight: 800,
              letterSpacing: 4,
              whiteSpace: 'nowrap',
            }}
          >
            RAIO-X
          </div>
        </div>
      </div>

      {/* Palco inferior 900-1920: take real placeholder intocado (roda desde o frame 0, revelado pelo corte) */}
      <div style={{position: 'absolute', left: 0, top: 900, width: 1080, height: 1020, backgroundColor: '#000000', overflow: 'hidden'}}>
        <Loop durationInFrames={113}>
          <OffthreadVideo src={staticFile(TAKE_SRC)} muted style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 35%'}} />
        </Loop>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 70, background: 'linear-gradient(180deg, rgba(0,0,0,0.28), rgba(0,0,0,0))'}} />
      </div>

      {/* Camada explosão tela cheia: metades escuras (overscan 1.06), título, foco, clarão e produto contínuo */}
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

        {/* Linha/foco sutil da calma tensa inicial */}
        {frame < F_BATIDA + 1 ? (
          <>
            <div
              style={{
                position: 'absolute',
                left: 370,
                top: 958,
                width: 340,
                height: 2,
                background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.85), rgba(255,255,255,0))',
                opacity: focoOp,
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: 537,
                top: 957,
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: '#FFFFFF',
                opacity: focoOp,
              }}
            />
          </>
        ) : null}

        {/* Clarão sutil de estúdio no impacto */}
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
              background: 'radial-gradient(circle, rgba(255,255,255,0.9), rgba(29,78,255,0.4) 45%, transparent 70%)',
              opacity: flashOp,
            }}
          />
        ) : null}

        {/* Título do gancho acima do produto (Anton gigante) */}
        {tituloOp > 0 ? (
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 322,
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
            <div style={{margin: '20px auto 0', width: 300 * fileteTitulo, height: 7, borderRadius: 4, backgroundColor: COR.azul}} />
            <div style={{marginTop: 18, fontSize: 21, fontWeight: 600, letterSpacing: 4, color: 'rgba(255,255,255,0.65)', opacity: subOp}}>
              SEM TARAR, ±50g NO OLHO
            </div>
          </div>
        ) : null}

        {/* Produto contínuo: despenca, zoom lento, pousa no palco superior com sombra em duas camadas */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 760,
            height: 455,
            marginLeft: -380,
            marginTop: -228,
            transform: `translateY(${quedaY + splitY}px) scale(${escalaXProduto}, ${escalaYProduto})`,
          }}
        >
          <div style={{position: 'absolute', left: '50%', top: 418, width: 560, height: 64, transform: `translateX(-50%) scale(${sombraEscala}, 1)`, borderRadius: '50%', background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.30) 0%, rgba(0,0,0,0.10) 55%, rgba(0,0,0,0) 75%)', opacity: sombraOp * 0.75}} />
          <div style={{position: 'absolute', left: '50%', top: 430, width: 380, height: 42, transform: `translateX(-50%) scale(${sombraEscala}, 1)`, borderRadius: '50%', background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.14) 55%, rgba(0,0,0,0) 78%)', opacity: sombraOp}} />
          <Img src={staticFile(OBJETO_SRC)} style={{position: 'absolute', left: 0, top: 0, width: 760, height: 439, objectFit: 'contain'}} />
        </div>
      </div>

      {/* Linha luminosa limpa do corte em y=900 */}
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

      {/* Pílula dentro da Safe Zone (topo 1480, termina em 1534 <= 1540) */}
      <div
        style={{
          position: 'absolute',
          left: SOCIAL_SAFE_BOUNDS.left,
          top: 1480,
          width: 1080 - SOCIAL_SAFE_BOUNDS.left - SOCIAL_SAFE_BOUNDS.right,
          height: SOCIAL_SAFE_BOUNDS.bottom - 1480,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 470,
            height: 54,
            borderRadius: 27,
            backgroundColor: 'rgba(255,255,255,0.92)',
            border: '1px solid rgba(22,24,29,0.10)',
            boxShadow: '0 14px 32px rgba(0,0,0,0.22)',
            opacity: pilulaRevealOp,
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              fontSize: 21,
              fontWeight: 800,
              letterSpacing: 3,
              color: COR.tinta,
              opacity: pilulaErroOp,
            }}
          >
            <span style={{width: 11, height: 11, borderRadius: 6, backgroundColor: COR.vermelho, display: 'inline-block'}} />
            TESTE NA BANCADA
          </div>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              fontSize: 21,
              fontWeight: 800,
              letterSpacing: 3,
              color: COR.tinta,
              opacity: pilulaOkOp,
            }}
          >
            <span style={{width: 11, height: 11, borderRadius: 6, backgroundColor: COR.verde, display: 'inline-block'}} />
            MEDIDA EXATA
          </div>
        </div>
      </div>

      {/* SFX físicos secos já existentes no repo, em volume discreto */}
      <Sequence from={F_BATIDA} durationInFrames={18}>
        <Audio src={staticFile('nova-direcao/sfx_baque_seco.mp3')} volume={0.85} />
      </Sequence>
      <Sequence from={F_SFX_TITULO} durationInFrames={10}>
        <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.35} />
      </Sequence>
      <Sequence from={F_CORTE} durationInFrames={16}>
        <Audio src={staticFile('nova-direcao/sfx_ar_limpo.mp3')} volume={0.45} />
      </Sequence>
      <Sequence from={F_VIRADA} durationInFrames={14}>
        <Audio src={staticFile('nova-direcao/sfx_baque_seco.mp3')} volume={0.3} />
      </Sequence>
    </AbsoluteFill>
  );
};
