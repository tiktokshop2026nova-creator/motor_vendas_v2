import React from 'react';
import {AbsoluteFill, Img, Loop, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';

// Storyboard V2 — FASE 1 (two-phase workflow): styleframes parados por beat.
// Cada beat (frame/30) e um estado parametrizado dos mesmos componentes;
// a Fase 2 anima estes mesmos elementos sem redesenhar o layout.
// Chassi 50/50: palco claro 0..800, divisoria RAIO-X 800..900, take 900..1920.
// Picos escuros em tela cheia: 01a, 01b, 04a. Fechamento escuro: 06a, 06b.

const FONTE_GANCHO = "'Anton', 'Arial Narrow', Impact, sans-serif";
const FONTE_TEXTO = "'Inter', 'Segoe UI', Arial, sans-serif";

const COR = {
  base: '#F4F0E8',
  baseBorda: '#E9E4D8',
  centro: '#FFFFFF',
  escuro: '#151515',
  escuroDivisoria: '#1D1D1D',
  tinta: '#141414',
  tintaSuave: '#45403A',
  cinza: '#7A746A',
  azul: '#2563EB',
  verde: '#16A34A',
  verdePonto: '#22C55E',
  vermelho: '#E03131',
  ambar: '#F59E0B',
  laranja: '#FF6A00',
  trilho: '#E7E2D6',
} as const;

const TAKE_SRC = 'pilotos/01_balanca/takes/01_gancho.mp4';
const BALANCA_SRC = 'nova-direcao/balanca.png';

// Progresso da divisoria por beat (14 beats, 8% por bloco logico).
const PROGRESSO_BEAT = [0.06, 0.13, 0.2, 0.28, 0.36, 0.44, 0.52, 0.6, 0.66, 0.72, 0.8, 0.88, 1, 1] as const;

const cartaoClaro: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  borderRadius: 22,
  border: '1px solid rgba(20,20,20,0.08)',
  boxShadow: '0 24px 48px rgba(20,20,20,0.13), 0 3px 8px rgba(20,20,20,0.05)',
  boxSizing: 'border-box',
};

const SB2Fontes: React.FC = () => (
  <style>
    {`@font-face {font-family: 'Anton'; src: url('${staticFile('fonts/Anton.ttf')}') format('truetype'); font-weight: 400;}` +
      `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-Regular.ttf')}') format('truetype'); font-weight: 400;}` +
      `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-SemiBold.ttf')}') format('truetype'); font-weight: 600;}` +
      `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-ExtraBold.ttf')}') format('truetype'); font-weight: 800;}` +
      `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-ExtraBold.ttf')}') format('truetype'); font-weight: 700;}`}
  </style>
);

// Palco claro persistente: grade tecnica discreta + reguas laterais verde/azul.
const SB2GradeClara: React.FC = () => (
  <>
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundImage:
          'linear-gradient(rgba(20,20,20,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(20,20,20,0.04) 1px, transparent 1px)',
        backgroundSize: '44px 44px',
      }}
    />
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundImage:
          'linear-gradient(rgba(37,99,235,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(37,99,235,0.07) 1px, transparent 1px)',
        backgroundSize: '176px 176px',
      }}
    />
    <div style={{position: 'absolute', left: 48, top: 176, width: 1, height: 600, backgroundColor: 'rgba(20,20,20,0.16)'}} />
    <div style={{position: 'absolute', left: 916, top: 176, width: 1, height: 600, backgroundColor: 'rgba(20,20,20,0.16)'}} />
    {Array.from({length: 38}, (_, i) => {
      const y = 176 + i * 16;
      const longa = i % 5 === 0;
      const corTick = longa ? 'rgba(22,163,74,0.50)' : 'rgba(37,99,235,0.32)';
      return (
        <React.Fragment key={`sb2-regua-${i}`}>
          <div style={{position: 'absolute', left: 48, top: y, width: longa ? 13 : 7, height: 1, backgroundColor: corTick}} />
          <div style={{position: 'absolute', left: 916 - (longa ? 13 : 7), top: y, width: longa ? 13 : 7, height: 1, backgroundColor: corTick}} />
        </React.Fragment>
      );
    })}
  </>
);

// Fundo escuro de estudio: vinheta + grade fina + glow central suave.
const SB2FundoEscuro: React.FC = () => (
  <>
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background:
          'radial-gradient(circle at 50% 44%, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0) 52%), radial-gradient(ellipse at 50% 40%, rgba(37,99,235,0.10) 0%, rgba(21,21,21,0) 62%), linear-gradient(180deg, #1B1B1B 0%, #151515 55%, #111111 100%)',
      }}
    />
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundImage:
          'linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)',
        backgroundSize: '56px 56px',
      }}
    />
  </>
);

// Divisoria central 800..900: progresso azul->verde ponta a ponta + capsula RAIO-X.
const SB2Divisoria: React.FC<{progresso: number; escura?: boolean}> = ({progresso, escura = false}) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      top: 800,
      width: 1080,
      height: 100,
      backgroundColor: escura ? COR.escuroDivisoria : '#EFECE3',
      borderTop: escura ? '1px solid rgba(255,255,255,0.14)' : '1px solid rgba(20,20,20,0.16)',
      boxShadow: '0 10px 24px rgba(20,20,20,0.10)',
      overflow: 'hidden',
    }}
  >
    {Array.from({length: 27}, (_, i) => (
      <div
        key={`sb2-divtick-${i}`}
        style={{
          position: 'absolute',
          left: 8 + i * 40,
          top: 10,
          width: 1,
          height: i % 4 === 0 ? 12 : 7,
          backgroundColor: escura ? 'rgba(255,255,255,0.25)' : 'rgba(20,20,20,0.35)',
        }}
      />
    ))}
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 34,
        width: 1080,
        height: 10,
        backgroundColor: escura ? 'rgba(255,255,255,0.14)' : 'rgba(20,20,20,0.14)',
      }}
    />
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 34,
        width: 1080 * Math.max(0, Math.min(1, progresso)),
        height: 10,
        background: `linear-gradient(90deg, ${COR.azul}, ${COR.verde})`,
      }}
    />
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: 54,
        transform: 'translateX(-50%)',
        padding: '7px 28px',
        borderRadius: 999,
        backgroundColor: '#101010',
        border: '1px solid rgba(255,255,255,0.75)',
        boxShadow: '0 8px 20px rgba(0,0,0,0.35)',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        color: '#FFFFFF',
        fontFamily: FONTE_TEXTO,
        fontSize: 19,
        fontWeight: 800,
        letterSpacing: 4,
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{width: 9, height: 9, borderRadius: 5, backgroundColor: COR.verdePonto, flexShrink: 0}} />
      RAIO-X
    </div>
  </div>
);

// Take real placeholder na metade inferior: limpo, zero texto/pilula por cima.
const SB2TakeInferior: React.FC = () => (
  <div style={{position: 'absolute', left: 0, top: 900, width: 1080, height: 1020, backgroundColor: '#000000', overflow: 'hidden'}}>
    <Loop durationInFrames={113}>
      <OffthreadVideo
        src={staticFile(TAKE_SRC)}
        muted
        style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 35%'}}
      />
    </Loop>
  </div>
);

// Produto com sombra de contato suave (sem cantoneiras/linhas soltas).
const SB2Balanca: React.FC<{left: number; top: number; width: number; sombraForte?: boolean}> = ({left, top, width, sombraForte = false}) => {
  const height = Math.round((width * 521) / 903);
  return (
    <div style={{position: 'absolute', left, top, width, height}}>
      <div
        style={{
          position: 'absolute',
          left: '8%',
          top: '92%',
          width: '84%',
          height: 34,
          borderRadius: '50%',
          background: sombraForte
            ? 'radial-gradient(ellipse at center, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0.12) 55%, rgba(0,0,0,0) 78%)'
            : 'radial-gradient(ellipse at center, rgba(20,20,20,0.30) 0%, rgba(20,20,20,0.10) 55%, rgba(20,20,20,0) 78%)',
        }}
      />
      <Img src={staticFile(BALANCA_SRC)} style={{position: 'absolute', left: 0, top: 0, width, height, objectFit: 'contain'}} />
    </div>
  );
};

// SVG geometrico de percepcao para 01b: olho com iris vermelha e orbita azul.
const SB2OlhoSVG: React.FC = () => (
  <svg width={720} height={440} viewBox="0 0 640 400" role="img" aria-label="Percepção">
    <path d="M36 200 Q320 -30 604 200 Q320 430 36 200 Z" fill="rgba(255,255,255,0.05)" stroke="#FFFFFF" strokeWidth={10} strokeLinejoin="round" />
    <circle cx={320} cy={200} r={84} fill="none" stroke={COR.vermelho} strokeWidth={11} />
    <circle cx={320} cy={200} r={31} fill={COR.vermelho} />
    <circle cx={320} cy={200} r={122} fill="none" stroke={COR.azul} strokeWidth={6} strokeDasharray="4 18" strokeLinecap="round" />
    <circle cx={86} cy={62} r={10} fill="#FFFFFF" />
    <circle cx={556} cy={54} r={10} fill={COR.verdePonto} />
    <path d="M86 62 L238 142" stroke="rgba(255,255,255,0.45)" strokeWidth={4} />
    <path d="M556 54 L404 138" stroke="rgba(255,255,255,0.45)" strokeWidth={4} />
  </svg>
);

const SB2AlvoSVG: React.FC<{tamanho: number}> = ({tamanho}) => (
  <svg width={tamanho} height={tamanho} viewBox="0 0 160 160" role="img" aria-label="Alvo">
    <circle cx={80} cy={80} r={68} fill="none" stroke={COR.verde} strokeWidth={10} />
    <circle cx={80} cy={80} r={44} fill="none" stroke={COR.verde} strokeWidth={10} />
    <circle cx={80} cy={80} r={18} fill={COR.verde} />
  </svg>
);

const SB2OscilacaoSVG: React.FC = () => (
  <svg width={184} height={118} viewBox="0 0 300 192" role="img" aria-label="Oscilação">
    <line x1={16} y1={96} x2={284} y2={96} stroke="rgba(224,49,49,0.35)" strokeWidth={5} strokeDasharray="10 10" />
    <path
      d="M16 96 Q52 22 88 96 T160 96 T232 96 T284 96"
      fill="none"
      stroke={COR.vermelho}
      strokeWidth={12}
      strokeLinecap="round"
    />
    <circle cx={16} cy={96} r={11} fill={COR.vermelho} />
    <circle cx={284} cy={96} r={11} fill={COR.vermelho} />
  </svg>
);

const SB2RelogioSVG: React.FC = () => (
  <svg width={74} height={74} viewBox="0 0 160 160" role="img" aria-label="Relógio">
    <circle cx={80} cy={80} r={66} fill="rgba(22,163,74,0.08)" stroke={COR.verde} strokeWidth={10} />
    <line x1={80} y1={80} x2={80} y2={34} stroke={COR.verde} strokeWidth={11} strokeLinecap="round" />
    <line x1={80} y1={80} x2={114} y2={80} stroke={COR.verde} strokeWidth={11} strokeLinecap="round" />
    <circle cx={80} cy={80} r={9} fill={COR.verde} />
  </svg>
);

const SB2SetaBaixoSVG: React.FC = () => (
  <svg width={44} height={76} viewBox="0 0 60 100" role="img" aria-label="Seta para baixo">
    <path d="M30 8 V80" fill="none" stroke={COR.laranja} strokeWidth={15} strokeLinecap="round" />
    <path d="M10 58 L30 84 L50 58" fill="none" stroke={COR.laranja} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// Faixa colorida verde->ambar->vermelho com marcador; reutilizada em 02a/02b.
const SB2FaixaColorida: React.FC<{marcadorPct: number; corMarcador: string}> = ({marcadorPct, corMarcador}) => (
  <div style={{position: 'relative', width: '100%', marginTop: 44}}>
    <div
      style={{
        position: 'absolute',
        left: `${marcadorPct * 100}%`,
        top: -18,
        width: 5,
        height: 82,
        marginLeft: -2,
        borderRadius: 3,
        backgroundColor: corMarcador,
        boxShadow: '0 4px 10px rgba(0,0,0,0.25)',
        zIndex: 2,
      }}
    />
    <div style={{display: 'flex', width: '100%', height: 54, borderRadius: 27, overflow: 'hidden', border: '1px solid rgba(20,20,20,0.08)'}}>
      <div style={{width: '38%', backgroundColor: COR.verde}} />
      <div style={{width: '32%', backgroundColor: COR.ambar}} />
      <div style={{width: '30%', backgroundColor: COR.vermelho}} />
    </div>
    <div style={{position: 'relative', height: 34, marginTop: 12, fontFamily: FONTE_TEXTO}}>
      <span style={{position: 'absolute', left: 0, fontSize: 21, fontWeight: 700, color: COR.cinza}}>0g</span>
      <span
        style={{
          position: 'absolute',
          left: '38%',
          transform: 'translateX(-50%)',
          fontSize: 22,
          fontWeight: 800,
          color: COR.verde,
          whiteSpace: 'nowrap',
        }}
      >
        100g
      </span>
      <span
        style={{
          position: 'absolute',
          right: 0,
          fontSize: 22,
          fontWeight: 800,
          color: marcadorPct > 0.6 ? COR.vermelho : COR.cinza,
          whiteSpace: 'nowrap',
        }}
      >
        ~200g
      </span>
    </div>
  </div>
);

const SB2Etapas: React.FC<{ativo: number}> = ({ativo}) => (
  <div style={{display: 'flex', gap: 14, justifyContent: 'center'}}>
    {[0, 1, 2].map((i) => (
      <div
        key={`sb2-etapa-${i}`}
        style={{
          width: 16,
          height: 16,
          borderRadius: 8,
          backgroundColor: i <= ativo ? COR.verde : '#D8D2C4',
        }}
      />
    ))}
  </div>
);

const SB2Check: React.FC<{tamanho: number; fonte: number}> = ({tamanho, fonte}) => (
  <div
    style={{
      width: tamanho,
      height: tamanho,
      borderRadius: tamanho / 2,
      backgroundColor: COR.verde,
      color: '#FFFFFF',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: FONTE_TEXTO,
      fontSize: fonte,
      fontWeight: 800,
      flexShrink: 0,
      lineHeight: 1,
    }}
  >
    {'✓'}
  </div>
);

// ---------- Beats escuros em tela cheia ----------
const SB2Beat01a: React.FC = () => (
  <>
    <SB2FundoEscuro />
    <div
      style={{
        position: 'absolute',
        left: 90,
        top: 300,
        width: 900,
        textAlign: 'center',
        fontFamily: FONTE_GANCHO,
        fontSize: 154,
        lineHeight: 1,
        letterSpacing: 2,
        color: '#FFFFFF',
      }}
    >
      A OLHO NU
    </div>
    <SB2Balanca left={140} top={760} width={780} sombraForte />
  </>
);

const SB2Beat01b: React.FC = () => (
  <>
    <SB2FundoEscuro />
    <div style={{position: 'absolute', left: 90, top: 282, width: 900, textAlign: 'center'}}>
      <div style={{fontFamily: FONTE_GANCHO, fontSize: 126, lineHeight: 1.06, color: '#FFFFFF'}}>SEU CÉREBRO</div>
      <div style={{fontFamily: FONTE_GANCHO, fontSize: 152, lineHeight: 1.06, color: COR.vermelho}}>TE ENGANA</div>
    </div>
    <div style={{position: 'absolute', left: 180, top: 700, width: 720, height: 440}}>
      <SB2OlhoSVG />
    </div>
  </>
);

const SB2Beat04a: React.FC = () => (
  <>
    <SB2FundoEscuro />
    <div style={{position: 'absolute', left: 90, top: 296, width: 900, textAlign: 'center'}}>
      <div style={{fontFamily: FONTE_GANCHO, fontSize: 138, lineHeight: 1.06, color: '#FFFFFF'}}>PARAR DE IR</div>
      <div style={{fontFamily: FONTE_GANCHO, fontSize: 150, lineHeight: 1.06, color: '#FFFFFF'}}>
        NO <span style={{color: COR.verde}}>CHUTE</span>
      </div>
    </div>
    <SB2Balanca left={120} top={810} width={800} sombraForte />
  </>
);

// ---------- Beats 02: grafico olhometro ----------
const SB2Beat02a: React.FC = () => (
  <div style={{...cartaoClaro, position: 'absolute', left: 90, top: 220, width: 800, height: 470, padding: '42px 48px'}}>
    <div style={{display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between'}}>
      <div>
        <div style={{fontFamily: FONTE_TEXTO, fontSize: 19, fontWeight: 800, letterSpacing: 3, color: COR.cinza}}>NO OLHO</div>
        <div style={{marginTop: 6, fontFamily: FONTE_GANCHO, fontSize: 112, lineHeight: 1, color: COR.tinta}}>
          100<span style={{color: COR.verde}}>g</span>
        </div>
      </div>
      <div
        style={{
          marginTop: 14,
          padding: '12px 22px',
          borderRadius: 999,
          backgroundColor: COR.verde,
          color: '#FFFFFF',
          fontFamily: FONTE_TEXTO,
          fontSize: 24,
          fontWeight: 800,
          whiteSpace: 'nowrap',
        }}
      >
        NO OLHO: 100g
      </div>
    </div>
    <SB2FaixaColorida marcadorPct={0.38} corMarcador={COR.verde} />
    <div style={{marginTop: 26, fontFamily: FONTE_TEXTO, fontSize: 25, fontWeight: 600, color: COR.tintaSuave}}>
      Zona segura, dentro do esperado.
    </div>
  </div>
);

const SB2Beat02b: React.FC = () => (
  <div style={{...cartaoClaro, position: 'absolute', left: 90, top: 220, width: 800, height: 470, padding: '42px 48px'}}>
    <div style={{display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 20}}>
      <div style={{fontFamily: FONTE_GANCHO, fontSize: 86, lineHeight: 1.02, color: COR.vermelho}}>QUASE O DOBRO</div>
      <div
        style={{
          marginTop: 10,
          padding: '12px 22px',
          borderRadius: 999,
          backgroundColor: COR.vermelho,
          color: '#FFFFFF',
          fontFamily: FONTE_TEXTO,
          fontSize: 23,
          fontWeight: 800,
          whiteSpace: 'nowrap',
        }}
      >
        NO PRATO: ~200g
      </div>
    </div>
    <div style={{marginTop: 10, fontFamily: FONTE_TEXTO, fontSize: 25, fontWeight: 600, color: COR.tintaSuave}}>
      100g no olho · ~200g no prato
    </div>
    <SB2FaixaColorida marcadorPct={0.93} corMarcador={COR.vermelho} />
  </div>
);

// ---------- Beats 03: comparativo com reflow ----------
const SB2BlocoComparativo: React.FC<{verde: boolean; titulo: React.ReactNode}> = ({verde, titulo}) => (
  <div
    style={{
      flex: 1,
      height: 344,
      borderRadius: 20,
      padding: '30px 20px',
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: verde ? 'rgba(22,163,74,0.10)' : 'rgba(224,49,49,0.08)',
      border: verde ? '2px solid rgba(22,163,74,0.45)' : '2px solid rgba(224,49,49,0.45)',
    }}
  >
    {verde ? <SB2AlvoSVG tamanho={132} /> : <SB2OscilacaoSVG />}
    <div
      style={{
        marginTop: 24,
        fontFamily: FONTE_GANCHO,
        fontSize: 48,
        lineHeight: 1.08,
        textAlign: 'center',
        color: verde ? COR.verde : COR.vermelho,
      }}
    >
      {titulo}
    </div>
  </div>
);

const SB2CartaoComparativo: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{...cartaoClaro, position: 'absolute', left: 90, top: 185, width: 800, height: 565, padding: '40px 44px'}}>
    {children}
  </div>
);

const SB2Beat03a: React.FC = () => (
  <SB2CartaoComparativo>
    <div style={{height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{fontFamily: FONTE_GANCHO, fontSize: 118, lineHeight: 1.08, color: COR.tinta}}>A DIFERENÇA</div>
      <div style={{marginTop: 34, width: 260, height: 9, borderRadius: 5, background: `linear-gradient(90deg, ${COR.azul}, ${COR.verde})`}} />
    </div>
  </SB2CartaoComparativo>
);

const SB2Beat03b: React.FC = () => (
  <SB2CartaoComparativo>
    <div style={{height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
      <SB2AlvoSVG tamanho={172} />
      <div style={{marginTop: 30, fontFamily: FONTE_GANCHO, fontSize: 76, lineHeight: 1.08, textAlign: 'center', color: COR.verde}}>
        QUEM TEM
        <br />
        CONTROLE
      </div>
    </div>
  </SB2CartaoComparativo>
);

const SB2Beat03c: React.FC = () => (
  <SB2CartaoComparativo>
    <div style={{height: '100%', display: 'flex', alignItems: 'center'}}>
      <div style={{display: 'flex', gap: 28, width: '100%'}}>
        <SB2BlocoComparativo
          verde
          titulo={
            <>
              QUEM TEM
              <br />
              CONTROLE
            </>
          }
        />
        <SB2BlocoComparativo
          verde={false}
          titulo={
            <>
              QUEM FICA
              <br />
              PATINANDO
            </>
          }
        />
      </div>
    </div>
  </SB2CartaoComparativo>
);

const SB2Beat03d: React.FC = () => (
  <SB2CartaoComparativo>
    <div style={{height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{display: 'flex', gap: 28, width: '100%'}}>
        <SB2BlocoComparativo
          verde
          titulo={
            <>
              QUEM TEM
              <br />
              CONTROLE
            </>
          }
        />
        <SB2BlocoComparativo
          verde={false}
          titulo={
            <>
              QUEM FICA
              <br />
              PATINANDO
            </>
          }
        />
      </div>
      <div style={{marginTop: 38, display: 'flex', alignItems: 'center', gap: 18}}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 28,
            border: `4px solid ${COR.vermelho}`,
            backgroundColor: '#FFFFFF',
            color: COR.vermelho,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FONTE_TEXTO,
            fontSize: 34,
            fontWeight: 800,
            lineHeight: 1,
          }}
        >
          ✗
        </div>
        <div style={{position: 'relative', fontFamily: FONTE_GANCHO, fontSize: 54, lineHeight: 1, color: COR.tinta}}>
          FORÇA DE VONTADE
          <div
            style={{
              position: 'absolute',
              left: -6,
              right: -6,
              top: '46%',
              height: 7,
              borderRadius: 4,
              backgroundColor: COR.vermelho,
            }}
          />
        </div>
      </div>
    </div>
  </SB2CartaoComparativo>
);

// ---------- Beats 05: prova em 3 passos ----------
const SB2BalancaEsquerda: React.FC = () => <SB2Balanca left={42} top={372} width={400} />;

const SB2CartaoProva: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{...cartaoClaro, position: 'absolute', left: 470, top: 205, width: 430, height: 525, padding: '36px 36px'}}>
    {children}
  </div>
);

const SB2Beat05a: React.FC = () => (
  <>
    <SB2BalancaEsquerda />
    <SB2CartaoProva>
      <div style={{height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
        <SB2Check tamanho={96} fonte={54} />
        <div style={{marginTop: 32, width: 360, textAlign: 'center', fontFamily: FONTE_GANCHO, fontSize: 64, lineHeight: 1.04, color: COR.tinta}}>
          APOIA O PRATO
        </div>
        <div style={{marginTop: 18, fontFamily: FONTE_TEXTO, fontSize: 30, fontWeight: 700, color: COR.verde}}>Função Tara</div>
        <div style={{marginTop: 44}}>
          <SB2Etapas ativo={0} />
        </div>
      </div>
    </SB2CartaoProva>
  </>
);

const SB2Beat05b: React.FC = () => (
  <>
    <SB2BalancaEsquerda />
    <SB2CartaoProva>
      <div style={{height: '100%', display: 'flex', flexDirection: 'column'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
          <SB2Check tamanho={36} fonte={22} />
          <div style={{fontFamily: FONTE_GANCHO, fontSize: 30, lineHeight: 1, color: COR.tinta}}>APOIA O PRATO</div>
        </div>
        <div style={{marginTop: 30, height: 1, backgroundColor: 'rgba(20,20,20,0.10)'}} />
        <div style={{marginTop: 38, textAlign: 'center', fontFamily: FONTE_GANCHO, fontSize: 152, lineHeight: 1, color: COR.verde}}>1g</div>
        <div style={{marginTop: 12, textAlign: 'center', fontFamily: FONTE_GANCHO, fontSize: 52, lineHeight: 1.06, color: COR.verde}}>
          GRAMA POR GRAMA
        </div>
        <div style={{marginTop: 16, textAlign: 'center', fontFamily: FONTE_TEXTO, fontSize: 28, fontWeight: 800, color: COR.verde}}>
          ✓ Medida exata
        </div>
        <div style={{marginTop: 'auto', paddingBottom: 8}}>
          <SB2Etapas ativo={1} />
        </div>
      </div>
    </SB2CartaoProva>
  </>
);

const SB2LinhaClique: React.FC<{titulo: string; corTitulo: string; direita: React.ReactNode; ultima?: boolean}> = ({
  titulo,
  corTitulo,
  direita,
  ultima = false,
}) => (
  <div
    style={{
      minHeight: ultima ? 162 : 118,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 16,
      borderBottom: ultima ? 'none' : '1px solid rgba(20,20,20,0.10)',
      padding: '14px 0',
      boxSizing: 'border-box',
    }}
  >
    <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
      <SB2Check tamanho={34} fonte={21} />
      <div style={{fontFamily: FONTE_GANCHO, fontSize: 29, lineHeight: 1.05, color: corTitulo, whiteSpace: 'nowrap'}}>{titulo}</div>
    </div>
    <div style={{flexShrink: 0}}>{direita}</div>
  </div>
);

const SB2Beat05c: React.FC = () => (
  <>
    <SB2BalancaEsquerda />
    <SB2CartaoProva>
      <div style={{height: '100%', display: 'flex', flexDirection: 'column'}}>
        <SB2LinhaClique titulo="APOIA O PRATO" corTitulo={COR.tinta} direita={<span />} />
        <SB2LinhaClique
          titulo="GRAMA POR GRAMA"
          corTitulo={COR.verde}
          direita={
            <span style={{fontFamily: FONTE_GANCHO, fontSize: 46, lineHeight: 1, color: COR.verde}}>1g</span>
          }
        />
        <SB2LinhaClique
          ultima
          titulo="EM 3 SEGUNDOS"
          corTitulo={COR.tinta}
          direita={
            <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
              <SB2RelogioSVG />
              <span style={{fontFamily: FONTE_GANCHO, fontSize: 42, lineHeight: 1, color: COR.verde}}>3s</span>
            </div>
          }
        />
        <div style={{marginTop: 'auto', paddingBottom: 6}}>
          <SB2Etapas ativo={2} />
        </div>
      </div>
    </SB2CartaoProva>
  </>
);

// ---------- Fechamento escuro: 06a / 06b ----------
const SB2TituloFechamento: React.FC = () => (
  <div style={{position: 'absolute', left: 90, top: 232, width: 900, textAlign: 'center'}}>
    <div style={{fontFamily: FONTE_GANCHO, fontSize: 112, lineHeight: 1.08, color: '#FFFFFF'}}>CHEGA DE</div>
    <div style={{fontFamily: FONTE_GANCHO, fontSize: 112, lineHeight: 1.08, color: '#FFFFFF'}}>ERRAR NO</div>
    <div style={{fontFamily: FONTE_GANCHO, fontSize: 112, lineHeight: 1.08, color: COR.vermelho}}>OLHÔMETRO</div>
  </div>
);

const SB2Beat06a: React.FC = () => (
  <>
    <SB2FundoEscuro />
    <SB2TituloFechamento />
    <SB2Balanca left={140} top={990} width={800} sombraForte />
  </>
);

const SB2Beat06b: React.FC = () => (
  <>
    <SB2FundoEscuro />
    <SB2TituloFechamento />
    <SB2Balanca left={220} top={965} width={640} sombraForte />
    <div
      style={{
        position: 'absolute',
        left: 210,
        top: 1368,
        width: 660,
        height: 92,
        borderRadius: 20,
        backgroundColor: COR.laranja,
        boxShadow: '0 18px 36px rgba(255,106,0,0.28)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: FONTE_GANCHO,
        fontSize: 44,
        letterSpacing: 1,
        color: '#FFFFFF',
      }}
    >
      CARRINHO LARANJA
    </div>
    <div
      style={{
        position: 'absolute',
        left: 210,
        top: 1476,
        width: 660,
        textAlign: 'center',
        fontFamily: FONTE_TEXTO,
        fontSize: 26,
        fontWeight: 700,
        color: 'rgba(255,255,255,0.88)',
      }}
    >
      Pega a sua
    </div>
    <div style={{position: 'absolute', left: 800, top: 1464, width: 44, height: 76}}>
      <SB2SetaBaixoSVG />
    </div>
  </>
);

// Conteudo do palco superior (0..800) nos beats claros.
const SB2PalcoClaroConteudo: React.FC<{beat: number}> = ({beat}) => {
  switch (beat) {
    case 2:
      return <SB2Beat02a />;
    case 3:
      return <SB2Beat02b />;
    case 4:
      return <SB2Beat03a />;
    case 5:
      return <SB2Beat03b />;
    case 6:
      return <SB2Beat03c />;
    case 7:
      return <SB2Beat03d />;
    case 9:
      return <SB2Beat05a />;
    case 10:
      return <SB2Beat05b />;
    case 11:
      return <SB2Beat05c />;
    default:
      return null;
  }
};

export const MotorVendasStoryboardV2: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = Math.min(13, Math.max(0, Math.floor(frame / 30)));
  const progresso = PROGRESSO_BEAT[beat];

  const telaCheiaEscura = beat === 0 || beat === 1 || beat === 8;
  const fechamentoEscuro = beat === 12 || beat === 13;

  if (telaCheiaEscura) {
    return (
      <AbsoluteFill style={{backgroundColor: COR.escuro, overflow: 'hidden', fontFamily: FONTE_TEXTO}}>
        <SB2Fontes />
        {beat === 0 ? <SB2Beat01a /> : beat === 1 ? <SB2Beat01b /> : <SB2Beat04a />}
      </AbsoluteFill>
    );
  }

  if (fechamentoEscuro) {
    return (
      <AbsoluteFill style={{backgroundColor: COR.escuro, overflow: 'hidden', fontFamily: FONTE_TEXTO}}>
        <SB2Fontes />
        {beat === 12 ? <SB2Beat06a /> : <SB2Beat06b />}
        <SB2Divisoria progresso={progresso} escura />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{backgroundColor: COR.base, overflow: 'hidden', fontFamily: FONTE_TEXTO}}>
      <SB2Fontes />
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 1080,
          height: 800,
          overflow: 'hidden',
          background: `radial-gradient(circle at 50% 40%, ${COR.centro} 0%, ${COR.base} 58%, ${COR.baseBorda} 100%)`,
        }}
      >
        <SB2GradeClara />
        <SB2PalcoClaroConteudo beat={beat} />
      </div>
      <SB2Divisoria progresso={progresso} />
      <SB2TakeInferior />
    </AbsoluteFill>
  );
};
