import React from 'react';
import {AbsoluteFill, Img, Loop, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';

// Storyboard V3 — 14 PNGs parados (frames 0,30,...,390), 1080x1920 @ 30fps.
// Palco branco com grid fino 0..800, divisoria RAIO-X 800..900, take real 900..1920.
// Tela cheia com video real: 01a, 01b. Virada escura em tela cheia: 04a.

const FONTE_GANCHO = "'Anton', 'Arial Narrow', Impact, sans-serif";
const FONTE_TEXTO = "'Inter', 'Segoe UI', Arial, sans-serif";

const COR = {
  branco: '#FFFFFF',
  base: '#F8F9FA',
  tinta: '#111318',
  cinza: '#64748B',
  cinzaClaro: '#CBD5E1',
  azul: '#2563EB',
  verde: '#16A34A',
  verdePonto: '#22C55E',
  vermelho: '#E03131',
  ambar: '#F59E0B',
  laranja: '#FF6A00',
  escuro: '#111418',
  escuroCard: '#141619',
} as const;

const TAKE_SRC = 'pilotos/01_balanca/takes/01_gancho.mp4';
const BALANCA_SRC = 'nova-direcao/balanca.png';
const PRATO_SRC = 'storyboard_v3/prato_arroz.png';
const BATERIA_SRC = 'storyboard_v3/bateria_vazia.png';
const CRONO_SRC = 'storyboard_v3/cronometro_3s.png';

const PROGRESSO_BEAT = [0, 0, 0.2, 0.28, 0.36, 0.44, 0.52, 0.6, 0.66, 0.72, 0.8, 0.88, 1, 1] as const;

// Aspectos (altura = largura / aspecto) medidos dos PNGs reais.
const ASP_BALANCA = 903 / 521;
const ASP_PRATO = 658 / 653;
const ASP_BATERIA = 872 / 596;
const ASP_CRORNO = 511 / 714;

const SB3Fontes: React.FC = () => (
  <style>
    {`@font-face {font-family: 'Anton'; src: url('${staticFile('fonts/Anton.ttf')}') format('truetype'); font-weight: 400;}` +
      `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-Regular.ttf')}') format('truetype'); font-weight: 400;}` +
      `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-SemiBold.ttf')}') format('truetype'); font-weight: 600;}` +
      `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-ExtraBold.ttf')}') format('truetype'); font-weight: 800;}` +
      `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-ExtraBold.ttf')}') format('truetype'); font-weight: 700;}`}
  </style>
);

// Fundo branco limpo: grid fino nitido + micro-cruzes + reguas laterais azul/verde + cantoneiras.
const SB3GradeBranca: React.FC = () => (
  <>
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: COR.branco,
        backgroundImage:
          'linear-gradient(rgba(15,23,42,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,0.055) 1px, transparent 1px)',
        backgroundSize: '44px 44px',
      }}
    />
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundImage:
          'linear-gradient(rgba(37,99,235,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(37,99,235,0.08) 1px, transparent 1px)',
        backgroundSize: '220px 220px',
      }}
    />
    {Array.from({length: 5}, (_, ix) =>
      Array.from({length: 4}, (_, iy) => (
        <div
          key={`sb3-cruz-${ix}-${iy}`}
          style={{
            position: 'absolute',
            left: 64 + ix * 220 - 7,
            top: 150 + iy * 176 - 10,
            fontFamily: FONTE_TEXTO,
            fontSize: 20,
            fontWeight: 600,
            color: 'rgba(100,116,139,0.55)',
            lineHeight: 1,
          }}
        >
          +
        </div>
      )),
    )}
    <div style={{position: 'absolute', left: 48, top: 160, width: 4, height: 620, backgroundColor: COR.azul, borderRadius: 2}} />
    <div style={{position: 'absolute', left: 1028, top: 160, width: 4, height: 620, backgroundColor: COR.verde, borderRadius: 2}} />
    {Array.from({length: 31}, (_, i) => {
      const y = 160 + i * 20;
      const longa = i % 5 === 0;
      return (
        <React.Fragment key={`sb3-regua-${i}`}>
          <div style={{position: 'absolute', left: 48, top: y, width: longa ? 16 : 9, height: 2, backgroundColor: COR.azul}} />
          <div style={{position: 'absolute', left: 1028 - (longa ? 16 : 9) + 4, top: y, width: longa ? 16 : 9, height: 2, backgroundColor: COR.verde}} />
        </React.Fragment>
      );
    })}
    {/* Cantoneiras minimalistas nas extremidades externas */}
    <div style={{position: 'absolute', left: 40, top: 150, width: 34, height: 4, backgroundColor: COR.tinta}} />
    <div style={{position: 'absolute', left: 40, top: 150, width: 4, height: 34, backgroundColor: COR.tinta}} />
    <div style={{position: 'absolute', right: 40, top: 150, width: 34, height: 4, backgroundColor: COR.tinta}} />
    <div style={{position: 'absolute', right: 40, top: 150, width: 4, height: 34, backgroundColor: COR.tinta}} />
    <div style={{position: 'absolute', left: 40, bottom: 24, width: 34, height: 4, backgroundColor: COR.tinta}} />
    <div style={{position: 'absolute', left: 40, bottom: 24, width: 4, height: 34, backgroundColor: COR.tinta}} />
    <div style={{position: 'absolute', right: 40, bottom: 24, width: 34, height: 4, backgroundColor: COR.tinta}} />
    <div style={{position: 'absolute', right: 40, bottom: 24, width: 4, height: 34, backgroundColor: COR.tinta}} />
  </>
);

// Divisoria central 800..900: barra azul->verde + capsula escura RAIO-X.
const SB3Divisoria: React.FC<{progresso: number}> = ({progresso}) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      top: 800,
      width: 1080,
      height: 100,
      backgroundColor: '#FFFFFF',
      borderTop: '1px solid rgba(15,23,42,0.18)',
      boxShadow: '0 10px 24px rgba(15,23,42,0.08)',
      overflow: 'hidden',
    }}
  >
    {Array.from({length: 27}, (_, i) => (
      <div
        key={`sb3-divtick-${i}`}
        style={{
          position: 'absolute',
          left: 8 + i * 40,
          top: 10,
          width: 1,
          height: i % 4 === 0 ? 12 : 7,
          backgroundColor: 'rgba(15,23,42,0.35)',
        }}
      />
    ))}
    <div style={{position: 'absolute', left: 0, top: 34, width: 1080, height: 10, backgroundColor: 'rgba(15,23,42,0.12)'}} />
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
        backgroundColor: COR.tinta,
        border: '1px solid rgba(255,255,255,0.75)',
        boxShadow: '0 8px 20px rgba(15,23,42,0.25)',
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

// Take real na metade inferior: limpo, zero texto por cima.
const SB3TakeInferior: React.FC = () => (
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

// Video real em tela cheia com gradiente leve apenas para legibilidade do texto.
const SB3VideoCheio: React.FC = () => (
  <>
    <div style={{position: 'absolute', inset: 0, backgroundColor: '#000000'}} />
    <Loop durationInFrames={113}>
      <OffthreadVideo
        src={staticFile(TAKE_SRC)}
        muted
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 35%'}}
      />
    </Loop>
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background:
          'linear-gradient(180deg, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.34) 30%, rgba(0,0,0,0.04) 52%, rgba(0,0,0,0.30) 100%)',
      }}
    />
  </>
);

// Produto PNG real com sombra de contato suave.
const SB3Produto: React.FC<{
  src: string;
  left: number;
  top: number;
  width: number;
  aspecto: number;
  sombraForte?: boolean;
  rotacao?: number;
  zIndex?: number;
}> = ({src, left, top, width, aspecto, sombraForte = false, rotacao = 0, zIndex = 1}) => {
  const height = Math.round(width / aspecto);
  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width,
        height,
        zIndex,
        transform: rotacao ? `rotate(${rotacao}deg)` : undefined,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: '10%',
          top: '90%',
          width: '80%',
          height: 30,
          borderRadius: '50%',
          background: sombraForte
            ? 'radial-gradient(ellipse at center, rgba(15,23,42,0.40) 0%, rgba(15,23,42,0.14) 55%, rgba(15,23,42,0) 78%)'
            : 'radial-gradient(ellipse at center, rgba(15,23,42,0.30) 0%, rgba(15,23,42,0.10) 55%, rgba(15,23,42,0) 78%)',
        }}
      />
      <Img src={staticFile(src)} style={{position: 'absolute', left: 0, top: 0, width, height, objectFit: 'contain'}} />
    </div>
  );
};

const cartaoBranco: React.CSSProperties = {
  backgroundColor: COR.branco,
  borderRadius: 22,
  border: '1px solid rgba(15,23,42,0.10)',
  boxShadow: '0 24px 48px rgba(15,23,42,0.13), 0 3px 8px rgba(15,23,42,0.05)',
  boxSizing: 'border-box',
};

const SB3Check: React.FC<{tamanho: number; fonte: number}> = ({tamanho, fonte}) => (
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

// Faixa verde->ambar->vermelho com marcador; aprovada em 02a/02b.
const SB3FaixaColorida: React.FC<{marcadorPct: number; corMarcador: string}> = ({marcadorPct, corMarcador}) => (
  <div style={{position: 'relative', width: '100%', marginTop: 40}}>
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
        boxShadow: '0 4px 10px rgba(15,23,42,0.25)',
        zIndex: 2,
      }}
    />
    <div style={{display: 'flex', width: '100%', height: 50, borderRadius: 25, overflow: 'hidden', border: '1px solid rgba(15,23,42,0.10)'}}>
      <div style={{width: '38%', backgroundColor: COR.verde}} />
      <div style={{width: '32%', backgroundColor: COR.ambar}} />
      <div style={{width: '30%', backgroundColor: COR.vermelho}} />
    </div>
    <div style={{position: 'relative', height: 32, marginTop: 10, fontFamily: FONTE_TEXTO}}>
      <span style={{position: 'absolute', left: 0, fontSize: 20, fontWeight: 700, color: COR.cinza}}>0g</span>
      <span style={{position: 'absolute', left: '38%', transform: 'translateX(-50%)', fontSize: 21, fontWeight: 800, color: COR.verde, whiteSpace: 'nowrap'}}>
        100g
      </span>
      <span style={{position: 'absolute', right: 0, fontSize: 21, fontWeight: 800, color: marcadorPct > 0.6 ? COR.vermelho : COR.cinza, whiteSpace: 'nowrap'}}>
        ~200g
      </span>
    </div>
  </div>
);

// ---------- Tela cheia: 01a / 01b (video real + letra gigante) ----------
const SB3Beat01a: React.FC = () => (
  <>
    <SB3VideoCheio />
    <div
      style={{
        position: 'absolute',
        left: 90,
        top: 288,
        width: 900,
        textAlign: 'center',
        fontFamily: FONTE_GANCHO,
        fontSize: 152,
        lineHeight: 1,
        letterSpacing: 2,
        color: '#FFFFFF',
        textShadow: '0 8px 32px rgba(0,0,0,0.55)',
      }}
    >
      A OLHO NU
    </div>
  </>
);

const SB3Beat01b: React.FC = () => (
  <>
    <SB3VideoCheio />
    <div style={{position: 'absolute', left: 90, top: 270, width: 900, textAlign: 'center'}}>
      <div
        style={{
          fontFamily: FONTE_GANCHO,
          fontSize: 122,
          lineHeight: 1.08,
          color: '#FFFFFF',
          textShadow: '0 8px 32px rgba(0,0,0,0.55)',
        }}
      >
        SEU CÉREBRO
      </div>
      <div style={{marginTop: 26}}>
        <span
          style={{
            display: 'inline-block',
            padding: '10px 34px 16px',
            backgroundColor: COR.vermelho,
            borderRadius: 10,
            fontFamily: FONTE_GANCHO,
            fontSize: 138,
            lineHeight: 1,
            color: '#FFFFFF',
            boxShadow: '0 14px 36px rgba(0,0,0,0.40)',
          }}
        >
          TE ENGANA
        </span>
      </div>
    </div>
  </>
);

// ---------- 04a: virada escura grafite, balanca enorme em diagonal ----------
const SB3Beat04a: React.FC = () => (
  <>
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background:
          'radial-gradient(circle at 50% 68%, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0) 55%), linear-gradient(180deg, #1A1E24 0%, #111418 60%, #0C0F12 100%)',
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
    <div style={{position: 'absolute', left: 90, top: 280, width: 900, textAlign: 'center'}}>
      <div style={{fontFamily: FONTE_GANCHO, fontSize: 136, lineHeight: 1.06, color: '#FFFFFF'}}>PARAR DE IR</div>
      <div style={{fontFamily: FONTE_GANCHO, fontSize: 150, lineHeight: 1.06, color: '#FFFFFF'}}>
        NO <span style={{color: COR.verde}}>CHUTE</span>
      </div>
    </div>
    <SB3Produto src={BALANCA_SRC} left={30} top={1020} width={1020} aspecto={ASP_BALANCA} sombraForte rotacao={-7} />
  </>
);

// ---------- 02a / 02b: prato real + medidor aprovado ----------
const SB3Beat02a: React.FC = () => (
  <>
    <SB3Produto src={PRATO_SRC} left={612} top={225} width={318} aspecto={ASP_PRATO} sombraForte />
    <div style={{...cartaoBranco, position: 'absolute', left: 70, top: 185, width: 512, height: 480, padding: '40px 44px', zIndex: 2}}>
      <div style={{fontFamily: FONTE_TEXTO, fontSize: 19, fontWeight: 800, letterSpacing: 3, color: COR.cinza}}>NO OLHO</div>
      <div style={{marginTop: 8, fontFamily: FONTE_GANCHO, fontSize: 116, lineHeight: 1, color: COR.tinta}}>
        100<span style={{color: COR.verde}}>g</span>
      </div>
      <div style={{marginTop: 16}}>
        <span
          style={{
            display: 'inline-block',
            padding: '10px 22px',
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
        </span>
      </div>
      <SB3FaixaColorida marcadorPct={0.38} corMarcador={COR.verde} />
      <div style={{marginTop: 22, fontFamily: FONTE_TEXTO, fontSize: 24, fontWeight: 600, color: '#334155'}}>Zona segura, dentro do esperado.</div>
    </div>
  </>
);

const SB3Beat02b: React.FC = () => (
  <>
    <SB3Produto src={PRATO_SRC} left={596} top={185} width={360} aspecto={ASP_PRATO} sombraForte zIndex={1} />
    <div
      style={{
        position: 'absolute',
        left: 828,
        top: 168,
        zIndex: 3,
        padding: '12px 26px',
        borderRadius: 999,
        backgroundColor: COR.vermelho,
        color: '#FFFFFF',
        fontFamily: FONTE_GANCHO,
        fontSize: 44,
        lineHeight: 1,
        boxShadow: '0 12px 28px rgba(224,49,49,0.35)',
      }}
    >
      +100%
    </div>
    <div style={{...cartaoBranco, position: 'absolute', left: 70, top: 185, width: 492, height: 480, padding: '40px 44px', zIndex: 2}}>
      <div style={{fontFamily: FONTE_GANCHO, fontSize: 80, lineHeight: 1.02, color: COR.vermelho}}>QUASE O DOBRO</div>
      <div style={{marginTop: 14, fontFamily: FONTE_TEXTO, fontSize: 26, fontWeight: 700, color: COR.tinta}}>NO PRATO: ~200g</div>
      <div style={{marginTop: 8, fontFamily: FONTE_TEXTO, fontSize: 24, fontWeight: 600, color: '#334155'}}>100g no olho · ~200g no prato</div>
      <SB3FaixaColorida marcadorPct={0.93} corMarcador={COR.vermelho} />
    </div>
  </>
);

// ---------- 03a / 03b / 03c: barras limpas, zero SVG ilustrativo ----------
// Area de barras: baseline fixa e linha tracejada de referencia.
const SB3Barra: React.FC<{cor: string; altura: number; valor: string}> = ({cor, altura, valor}) => (
  <div
    style={{
      width: 118,
      height: altura,
      borderRadius: '12px 12px 0 0',
      backgroundColor: cor,
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'center',
      paddingTop: 14,
      boxSizing: 'border-box',
      fontFamily: FONTE_TEXTO,
      fontSize: 26,
      fontWeight: 800,
      color: '#FFFFFF',
      whiteSpace: 'nowrap',
    }}
  >
    {valor}
  </div>
);

const SB3Beat03a: React.FC = () => (
  <>
    <div
      style={{
        position: 'absolute',
        left: 120,
        top: 175,
        width: 840,
        height: 225,
        borderRadius: 18,
        backgroundColor: COR.azul,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 24px 48px rgba(37,99,235,0.28)',
      }}
    >
      <span style={{fontFamily: FONTE_GANCHO, fontSize: 116, lineHeight: 1, color: '#FFFFFF', letterSpacing: 2}}>A DIFERENÇA</span>
    </div>
    <div style={{position: 'absolute', left: 180, top: 440, width: 720, height: 330}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 118, borderTop: '4px dashed rgba(17,19,24,0.55)'}} />
      <div style={{position: 'absolute', left: 120, bottom: 56}}>
        <SB3Barra cor={COR.azul} altura={156} valor="100g" />
      </div>
      <div style={{position: 'absolute', left: 470, bottom: 56}}>
        <SB3Barra cor={COR.vermelho} altura={238} valor="~200g" />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 56, height: 5, backgroundColor: COR.tinta, borderRadius: 3}} />
      <div style={{position: 'absolute', left: 99, bottom: 6, width: 160, textAlign: 'center', fontFamily: FONTE_TEXTO, fontSize: 24, fontWeight: 800, color: COR.azul, whiteSpace: 'nowrap', lineHeight: 1.1}}>
        NO OLHO
      </div>
      <div style={{position: 'absolute', left: 449, bottom: 6, width: 160, textAlign: 'center', fontFamily: FONTE_TEXTO, fontSize: 24, fontWeight: 800, color: COR.vermelho, whiteSpace: 'nowrap', lineHeight: 1.1}}>
        NO PRATO
      </div>
    </div>
  </>
);

const SB3Beat03b: React.FC = () => (
  <>
    <div style={{position: 'absolute', left: 80, top: 280, width: 500}}>
      <div style={{fontFamily: FONTE_GANCHO, fontSize: 96, lineHeight: 1.04, color: COR.tinta}}>QUEM TEM</div>
      <div style={{fontFamily: FONTE_GANCHO, fontSize: 96, lineHeight: 1.04, color: COR.verde}}>CONTROLE</div>
      <div style={{marginTop: 34, display: 'flex', alignItems: 'center', gap: 14}}>
        <SB3Check tamanho={40} fonte={25} />
        <span style={{fontFamily: FONTE_TEXTO, fontSize: 28, fontWeight: 800, color: COR.verde}}>Na linha certa, todo dia</span>
      </div>
    </div>
    <div style={{position: 'absolute', left: 640, top: 210, width: 320, height: 480}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 130, borderTop: '4px dashed rgba(17,19,24,0.55)'}} />
      <div style={{position: 'absolute', left: 96, bottom: 58}}>
        <SB3Barra cor={COR.verde} altura={292} valor="CERTO" />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 58, height: 5, backgroundColor: COR.tinta, borderRadius: 3}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, textAlign: 'center', fontFamily: FONTE_TEXTO, fontSize: 26, fontWeight: 800, color: COR.verde}}>
        NA LINHA
      </div>
    </div>
  </>
);

const SB3ColunaComparativa: React.FC<{verde: boolean; titulo: React.ReactNode; alturaBarra: number; rotuloBarra: string}> = ({
  verde,
  titulo,
  alturaBarra,
  rotuloBarra,
}) => (
  <div
    style={{
      flex: 1,
      height: 500,
      borderRadius: 20,
      padding: '34px 24px 24px',
      boxSizing: 'border-box',
      backgroundColor: verde ? 'rgba(22,163,74,0.10)' : 'rgba(224,49,49,0.08)',
      border: verde ? '3px solid rgba(22,163,74,0.50)' : '3px solid rgba(224,49,49,0.50)',
      display: 'flex',
      flexDirection: 'column',
    }}
  >
    <div style={{position: 'relative', height: 290}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 118, borderTop: '4px dashed rgba(17,19,24,0.55)'}} />
      <div style={{position: 'absolute', left: '50%', transform: 'translateX(-50%)', bottom: 34}}>
        <SB3Barra cor={verde ? COR.verde : COR.vermelho} altura={alturaBarra} valor={rotuloBarra} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 34, height: 5, backgroundColor: COR.tinta, borderRadius: 3}} />
    </div>
    <div
      style={{
        marginTop: 26,
        textAlign: 'center',
        fontFamily: FONTE_GANCHO,
        fontSize: 50,
        lineHeight: 1.08,
        color: verde ? COR.verde : COR.vermelho,
      }}
    >
      {titulo}
    </div>
  </div>
);

const SB3Beat03c: React.FC = () => (
  <div style={{position: 'absolute', left: 70, top: 200, width: 940, display: 'flex', gap: 28}}>
    <SB3ColunaComparativa
      verde
      alturaBarra={150}
      rotuloBarra="CERTO"
      titulo={
        <>
          CONTROLE
        </>
      }
    />
    <SB3ColunaComparativa
      verde={false}
      alturaBarra={238}
      rotuloBarra="~200g"
      titulo={
        <>
          PATINANDO
        </>
      }
    />
  </div>
);

const SB3Beat03d: React.FC = () => (
  <>
    <div style={{position: 'absolute', left: 90, top: 168, fontFamily: FONTE_GANCHO, fontSize: 58, lineHeight: 1, color: COR.vermelho}}>NÃO É</div>
    <SB3Produto src={BATERIA_SRC} left={230} top={215} width={620} aspecto={ASP_BATERIA} sombraForte />
    <div style={{position: 'absolute', left: 140, top: 668, width: 800, zIndex: 5, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20}}>
      <div
        style={{
          width: 62,
          height: 62,
          borderRadius: 31,
          border: `5px solid ${COR.vermelho}`,
          backgroundColor: '#FFFFFF',
          color: COR.vermelho,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONTE_TEXTO,
          fontSize: 38,
          fontWeight: 800,
          lineHeight: 1,
          flexShrink: 0,
        }}
      >
        ✗
      </div>
      <div style={{position: 'relative', fontFamily: FONTE_GANCHO, fontSize: 62, lineHeight: 1, color: COR.tinta, whiteSpace: 'nowrap'}}>
        FORÇA DE VONTADE
        <div style={{position: 'absolute', left: -8, right: -8, top: '46%', height: 8, borderRadius: 4, backgroundColor: COR.vermelho}} />
      </div>
    </div>
  </>
);

// ---------- 05a / 05b / 05c: prova com balanca protagonista grande ----------
const SB3CenaProvaBase: React.FC = () => (
  <>
    <SB3Produto src={PRATO_SRC} left={328} top={168} width={238} aspecto={ASP_PRATO} sombraForte zIndex={2} />
    <SB3Produto src={BALANCA_SRC} left={56} top={392} width={516} aspecto={ASP_BALANCA} sombraForte zIndex={1} />
  </>
);

const SB3CartaoProva: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{...cartaoBranco, position: 'absolute', left: 600, top: 185, width: 400, height: 520, padding: '38px 36px', zIndex: 3}}>{children}</div>
);

const SB3Etapas: React.FC<{ativo: number}> = ({ativo}) => (
  <div style={{display: 'flex', gap: 14, justifyContent: 'center'}}>
    {[0, 1, 2].map((i) => (
      <div key={`sb3-etapa-${i}`} style={{width: 16, height: 16, borderRadius: 8, backgroundColor: i <= ativo ? COR.verde : COR.cinzaClaro}} />
    ))}
  </div>
);

const SB3Beat05a: React.FC = () => (
  <>
    <SB3CenaProvaBase />
    <SB3CartaoProva>
      <div style={{height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
        <SB3Check tamanho={96} fonte={54} />
        <div style={{marginTop: 30, width: 330, textAlign: 'center', fontFamily: FONTE_GANCHO, fontSize: 62, lineHeight: 1.04, color: COR.tinta}}>
          APOIA O PRATO
        </div>
        <div style={{marginTop: 18, fontFamily: FONTE_TEXTO, fontSize: 30, fontWeight: 800, color: COR.verde}}>Função Tara</div>
        <div style={{marginTop: 42}}>
          <SB3Etapas ativo={0} />
        </div>
      </div>
    </SB3CartaoProva>
  </>
);

const SB3Beat05b: React.FC = () => (
  <>
    <SB3CenaProvaBase />
    <SB3CartaoProva>
      <div style={{height: '100%', display: 'flex', flexDirection: 'column'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
          <SB3Check tamanho={36} fonte={22} />
          <div style={{fontFamily: FONTE_GANCHO, fontSize: 30, lineHeight: 1, color: COR.tinta}}>APOIA O PRATO</div>
        </div>
        <div style={{marginTop: 28, height: 1, backgroundColor: 'rgba(15,23,42,0.12)'}} />
        <div style={{marginTop: 30, textAlign: 'center', fontFamily: FONTE_GANCHO, fontSize: 138, lineHeight: 1, color: COR.verde}}>1g</div>
        <div style={{marginTop: 10, textAlign: 'center', fontFamily: FONTE_GANCHO, fontSize: 50, lineHeight: 1.06, color: COR.verde}}>GRAMA POR GRAMA</div>
        <div style={{marginTop: 14, marginBottom: 22, textAlign: 'center', fontFamily: FONTE_TEXTO, fontSize: 27, fontWeight: 800, color: COR.verde}}>✓ Medida exata</div>
        <div style={{marginTop: 'auto', paddingBottom: 6}}>
          <SB3Etapas ativo={1} />
        </div>
      </div>
    </SB3CartaoProva>
  </>
);

const SB3LinhaProva: React.FC<{titulo: string; corTitulo: string; direita: React.ReactNode; ultima?: boolean}> = ({
  titulo,
  corTitulo,
  direita,
  ultima = false,
}) => (
  <div
    style={{
      minHeight: ultima ? 150 : 112,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 14,
      borderBottom: ultima ? 'none' : '1px solid rgba(15,23,42,0.12)',
      padding: '12px 0',
      boxSizing: 'border-box',
    }}
  >
    <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
      <SB3Check tamanho={34} fonte={21} />
      <div style={{fontFamily: FONTE_GANCHO, fontSize: 29, lineHeight: 1.05, color: corTitulo}}>{titulo}</div>
    </div>
    <div style={{flexShrink: 0}}>{direita}</div>
  </div>
);

const SB3Beat05c: React.FC = () => (
  <>
    <SB3Produto src={BALANCA_SRC} left={52} top={410} width={492} aspecto={ASP_BALANCA} sombraForte zIndex={1} />
    <SB3Produto src={CRONO_SRC} left={352} top={158} width={196} aspecto={ASP_CRORNO} sombraForte zIndex={2} />
    <div
      style={{
        position: 'absolute',
        left: 402,
        top: 418,
        zIndex: 4,
        padding: '10px 24px',
        borderRadius: 999,
        backgroundColor: COR.verde,
        color: '#FFFFFF',
        fontFamily: FONTE_GANCHO,
        fontSize: 40,
        lineHeight: 1,
        boxShadow: '0 12px 28px rgba(22,163,74,0.35)',
        whiteSpace: 'nowrap',
      }}
    >
      3 SEG
    </div>
    <SB3CartaoProva>
      <div style={{height: '100%', display: 'flex', flexDirection: 'column'}}>
        <SB3LinhaProva titulo="Apoia o prato" corTitulo={COR.tinta} direita={<span />} />
        <SB3LinhaProva
          titulo="1g exato"
          corTitulo={COR.verde}
          direita={<span style={{fontFamily: FONTE_GANCHO, fontSize: 46, lineHeight: 1, color: COR.verde}}>1g</span>}
        />
        <SB3LinhaProva
          ultima
          titulo="Em 3 segundos"
          corTitulo={COR.tinta}
          direita={<span style={{fontFamily: FONTE_GANCHO, fontSize: 44, lineHeight: 1, color: COR.verde}}>3s</span>}
        />
        <div style={{marginTop: 'auto', paddingBottom: 6}}>
          <SB3Etapas ativo={2} />
        </div>
      </div>
    </SB3CartaoProva>
  </>
);

// ---------- Fechamento: 06a no palco claro, 06b hero escuro sobre o palco ----------
const SB3Beat06a: React.FC = () => (
  <>
    <div
      style={{
        position: 'absolute',
        left: 110,
        top: 175,
        width: 860,
        height: 240,
        borderRadius: 20,
        backgroundColor: COR.escuroCard,
        boxShadow: '0 24px 48px rgba(15,23,42,0.28)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div style={{fontFamily: FONTE_GANCHO, fontSize: 82, lineHeight: 1.08, color: '#FFFFFF'}}>CHEGA DE ERRAR</div>
      <div style={{fontFamily: FONTE_GANCHO, fontSize: 82, lineHeight: 1.08, color: COR.vermelho}}>NO OLHÔMETRO</div>
      <div style={{marginTop: 16, width: 220, height: 8, borderRadius: 4, backgroundColor: COR.verde}} />
    </div>
    <SB3Produto src={BALANCA_SRC} left={225} top={438} width={610} aspecto={ASP_BALANCA} sombraForte />
  </>
);

const SB3Beat06b: React.FC = () => (
  <>
    <div style={{position: 'absolute', inset: 0, backgroundColor: COR.escuroCard}} />
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundImage:
          'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
        backgroundSize: '56px 56px',
      }}
    />
    <div style={{position: 'absolute', left: 90, top: 185, width: 900, textAlign: 'center'}}>
      <div style={{fontFamily: FONTE_GANCHO, fontSize: 96, lineHeight: 1, color: COR.laranja}}>CARRINHO LARANJA</div>
    </div>
    <SB3Produto src={BALANCA_SRC} left={215} top={325} width={650} aspecto={ASP_BALANCA} sombraForte />
    <div
      style={{
        position: 'absolute',
        left: 240,
        top: 712,
        width: 600,
        textAlign: 'center',
        fontFamily: FONTE_TEXTO,
        fontSize: 34,
        fontWeight: 700,
        color: 'rgba(255,255,255,0.92)',
      }}
    >
      Pega a sua
    </div>
  </>
);

const SB3PalcoClaroConteudo: React.FC<{beat: number}> = ({beat}) => {
  switch (beat) {
    case 2:
      return <SB3Beat02a />;
    case 3:
      return <SB3Beat02b />;
    case 4:
      return <SB3Beat03a />;
    case 5:
      return <SB3Beat03b />;
    case 6:
      return <SB3Beat03c />;
    case 7:
      return <SB3Beat03d />;
    case 9:
      return <SB3Beat05a />;
    case 10:
      return <SB3Beat05b />;
    case 11:
      return <SB3Beat05c />;
    case 12:
      return <SB3Beat06a />;
    default:
      return null;
  }
};

export const MotorVendasStoryboardV3: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = Math.min(13, Math.max(0, Math.floor(frame / 30)));
  const progresso = PROGRESSO_BEAT[beat];

  if (beat === 0 || beat === 1) {
    return (
      <AbsoluteFill style={{backgroundColor: '#000000', overflow: 'hidden', fontFamily: FONTE_TEXTO}}>
        <SB3Fontes />
        {beat === 0 ? <SB3Beat01a /> : <SB3Beat01b />}
      </AbsoluteFill>
    );
  }

  if (beat === 8) {
    return (
      <AbsoluteFill style={{backgroundColor: COR.escuro, overflow: 'hidden', fontFamily: FONTE_TEXTO}}>
        <SB3Fontes />
        <SB3Beat04a />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{backgroundColor: COR.base, overflow: 'hidden', fontFamily: FONTE_TEXTO}}>
      <SB3Fontes />
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 800, overflow: 'hidden'}}>
        {beat === 13 ? (
          <SB3Beat06b />
        ) : (
          <>
            <SB3GradeBranca />
            <SB3PalcoClaroConteudo beat={beat} />
          </>
        )}
      </div>
      <SB3Divisoria progresso={progresso} />
      <SB3TakeInferior />
      {beat === 13 ? (
        <div
          style={{
            position: 'absolute',
            left: 82,
            top: 1330,
            zIndex: 5,
            fontFamily: FONTE_TEXTO,
            fontSize: 170,
            fontWeight: 800,
            lineHeight: 1,
            color: COR.laranja,
            textShadow: '0 8px 28px rgba(0,0,0,0.55)',
          }}
        >
          {'↙'}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
