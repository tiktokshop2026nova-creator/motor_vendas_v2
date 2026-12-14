import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  interpolateColors,
  Loop,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {PalcoClaroVivo3D} from '../components/PalcoClaroVivo3D';
import {PalcoEscuroVivo3D} from '../components/PalcoEscuroVivo3D';
import {TransicaoRaioX} from '../components/TransicaoRaioX';

// Montagem completa 33s a partir das 3 folhas do storyboard (12 quadros).
// Chassi: palco 0..800, divisoria 800..900, take 900..1920. RAIO-X linear 0->100%.
// V2: zero slides parados — mascaras, camera kick, push-in continuo e a
// assinatura TransicaoRaioX (frames 588..648) com scanner em tela cheia.

const FONTE_TITULO = "'Anton', 'Arial Narrow', Impact, sans-serif";
const FONTE_TEXTO = "'Inter', 'Segoe UI', Arial, sans-serif";

const COR = {
  grafite: '#23272F',
  cinza: '#64748B',
  azul: '#2563EB',
  verde: '#16A34A',
  verdePonto: '#22C55E',
  ambar: '#F59E0B',
  vermelho: '#D92D20',
  escuro: '#111418',
  laranja: '#FF6A00',
} as const;

const PRATO_100_SRC = 'nova-direcao/prato_100g.png';
const PRATO_200_SRC = 'nova-direcao/prato_200g.png';
const BALANCA_SRC = 'nova-direcao/balanca_prato.png';
const TAKE_SRC = 'pilotos/01_balanca/takes/01_gancho.mp4';
const ASP_PRATO_100 = 222 / 153;
const ASP_PRATO_200 = 207 / 141;
const ASP_BALANCA = 242 / 182;

const entExpo = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.exp),
  });

const entCubic = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

const faseOp = (f: number, iniS: number, iniE: number, fimS: number, fimE: number) =>
  interpolate(f, [iniS, iniE], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) *
  interpolate(f, [fimS, fimE], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const FontesBalanca: React.FC = () => (
  <style>
    {`@font-face {font-family: 'Anton'; src: url('${staticFile('fonts/Anton.ttf')}') format('truetype'); font-weight: 400;}` +
      `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-Regular.ttf')}') format('truetype'); font-weight: 400;}` +
      `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-SemiBold.ttf')}') format('truetype'); font-weight: 600;}` +
      `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-ExtraBold.ttf')}') format('truetype'); font-weight: 800;}`}
  </style>
);

// ---------------------------------------------------------------- Bloco 1
const BlocoGanchoEscuro: React.FC = () => {
  const f = useCurrentFrame();
  // Push-in continuo do video em tela cheia; na quebra (104..120) volta a 1.00
  // enquanto o elemento comprime para a metade inferior.
  const pushScale =
    f <= 104
      ? interpolate(f, [0, 104], [1, 1.07], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
      : interpolate(f, [104, 120], [1.07, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const breakT = entExpo(f, 104, 120);
  const breakOut = entExpo(f, 104, 114);
  const videoTop = lerp(0, 900, breakT);
  const videoH = Math.round(lerp(1920, 1020, breakT));
  const linhaT = entExpo(f, 104, 112);
  const linhaOp = interpolate(f, [104, 107, 115, 120], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const kickT = entExpo(f, 104, 120);

  const entrada1 = entExpo(f, 0, 8);
  const escala1 = interpolate(f, [0, 8], [1.12, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.exp),
  });
  const saida1 = entExpo(f, 44, 52);
  const entrada2 = entExpo(f, 48, 58);
  const escala2 = interpolate(f, [48, 56], [1.07, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.exp),
  });
  const wipeBron = entExpo(f, 60, 68);

  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, overflow: 'hidden', backgroundColor: '#000000', zIndex: 10}}>
      {/* Video em tela cheia que comprime para a metade inferior na quebra */}
      <div style={{position: 'absolute', left: 0, top: videoTop, width: 1080, height: videoH, overflow: 'hidden', zIndex: 1}}>
        <Loop durationInFrames={90}>
          <OffthreadVideo
            src={staticFile(TAKE_SRC)}
            muted
            style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 35%', transform: `scale(${pushScale})`}}
          />
        </Loop>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 1080,
          height: 1920,
          zIndex: 2,
          backgroundImage:
            'radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.42) 100%), linear-gradient(180deg, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0) 34%, rgba(0,0,0,0) 68%, rgba(0,0,0,0.42) 100%)',
          opacity: 1 - breakT * 0.35,
        }}
      />
      {/* Palco claro abrindo como cortina de cima para baixo na quebra */}
      {breakT > 0 ? (
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: Math.round(800 * breakT), overflow: 'hidden', zIndex: 3}}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 1080,
              height: 800,
              transform: `translateY(${(1 - kickT) * 24}px) scale(${1.06 - 0.06 * kickT})`,
              transformOrigin: '50% 50%',
            }}
          >
            <PalcoClaroVivo3D frame={f} width={1080} height={800} />
          </div>
        </div>
      ) : null}
      {/* Linha luminosa que rasga o centro na quebra */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 898,
          width: 1080,
          height: 4,
          zIndex: 6,
          background: 'linear-gradient(90deg, #2563EB 0%, #38BDF8 45%, #22C55E 100%)',
          boxShadow: '0 0 18px rgba(56,189,248,0.8), 0 0 8px rgba(34,197,94,0.9)',
          transform: `scaleX(${linhaT})`,
          transformOrigin: '0% 50%',
          opacity: linhaOp,
        }}
      />
      {f >= 104 ? <DivisoriaRaioX /> : null}
      {/* A OLHO NU: mascara vertical rapida + assentamento de escala em 8 frames */}
      <div
        style={{
          position: 'absolute',
          left: 40,
          top: 318,
          width: 880,
          height: 134,
          overflow: 'hidden',
          textAlign: 'center',
          zIndex: 4,
          opacity: 1 - saida1,
          transform: `translateY(${-saida1 * 30 - breakOut * 54}px)`,
        }}
      >
        <div
          style={{
            fontFamily: FONTE_TITULO,
            fontSize: 124,
            lineHeight: 1,
            letterSpacing: 2,
            color: '#FFFFFF',
            textShadow: '0 12px 34px rgba(0,0,0,0.45)',
            transform: `translateY(${(1 - entrada1) * 112}%) scale(${escala1})`,
            transformOrigin: '50% 100%',
          }}
        >
          A OLHO NU
        </div>
      </div>
      {/* SEU CEREBRO por mascara + TE ENGANA em wipe horizontal */}
      <div
        style={{
          position: 'absolute',
          left: 40,
          top: 258,
          width: 880,
          overflow: 'hidden',
          textAlign: 'center',
          zIndex: 4,
          opacity: 1 - breakOut,
          transform: `translateY(${-breakOut * 54}px)`,
        }}
      >
        <div style={{transform: `translateY(${(1 - entrada2) * 108}%)`}}>
          <div
            style={{
              fontFamily: FONTE_TITULO,
              fontSize: 104,
              lineHeight: 1,
              letterSpacing: 1,
              color: '#FFFFFF',
              textShadow: '0 12px 34px rgba(0,0,0,0.45)',
              transform: `scale(${escala2})`,
              transformOrigin: '50% 100%',
            }}
          >
            SEU CÉREBRO
          </div>
          <div style={{marginTop: 18}}>
            <span
              style={{
                display: 'inline-block',
                backgroundColor: COR.vermelho,
                padding: '12px 30px 16px',
                fontFamily: FONTE_TITULO,
                fontSize: 96,
                lineHeight: 1,
                color: '#FFFFFF',
                boxShadow: '0 18px 40px rgba(217,45,32,0.38)',
                clipPath: `inset(0 ${(1 - wipeBron) * 100}% 0 0)`,
              }}
            >
              TE ENGANA
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- Bloco 2
const MedidorOlho: React.FC<{frame: number}> = ({frame}) => {
  const fase1 = entExpo(frame, 26, 54);
  const fase2 = entExpo(frame, 95, 107);
  const marca1 = 0.1 + 0.28 * fase1;
  const marcadorPct = marca1 + (0.93 - marca1) * fase2;
  const corMarcador = interpolateColors(fase2, [0, 1], [COR.verde, COR.vermelho]);
  const opacidade200 = entExpo(frame, 102, 110);
  return (
    <div style={{position: 'relative', width: '100%', marginTop: 6}}>
      <div
        style={{
          position: 'absolute',
          left: `${marcadorPct * 100}%`,
          top: -2,
          width: 6,
          height: 56,
          marginLeft: -3,
          borderRadius: 3,
          backgroundColor: corMarcador,
          boxShadow: '0 5px 12px rgba(15,23,42,0.28)',
          zIndex: 3,
        }}
      />
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: 48,
          borderRadius: 24,
          background: 'linear-gradient(180deg, rgba(15,23,42,0.16) 0%, rgba(15,23,42,0.05) 42%, rgba(255,255,255,0.75) 100%)',
          boxShadow: 'inset 0 2px 5px rgba(15,23,42,0.18), inset 0 -2px 3px rgba(255,255,255,0.65), 0 2px 6px rgba(15,23,42,0.10)',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 4,
            right: 4,
            top: 4,
            height: 40,
            borderRadius: 20,
            overflow: 'hidden',
            background: `linear-gradient(90deg, ${COR.verde} 0%, ${COR.ambar} 54%, ${COR.vermelho} 100%)`,
            boxShadow: 'inset 0 3px 6px rgba(0,0,0,0.22), inset 0 -3px 5px rgba(255,255,255,0.28), inset 0 2px 2px rgba(0,0,0,0.12)',
            border: '1px solid rgba(15,23,42,0.10)',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: '100%',
              height: '42%',
              background: 'linear-gradient(180deg, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0) 100%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: `calc(${marcadorPct * 100}% - 46px)`,
              top: 0,
              width: 92,
              height: '100%',
              background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.28) 50%, rgba(255,255,255,0) 100%)',
            }}
          />
        </div>
      </div>
      <div style={{position: 'relative', height: 36, marginTop: 12, fontFamily: FONTE_TEXTO}}>
        <span style={{position: 'absolute', left: 0, fontSize: 20, fontWeight: 600, color: COR.cinza}}>0g</span>
        <span
          style={{
            position: 'absolute',
            left: '38%',
            transform: 'translateX(-50%)',
            fontSize: 22,
            fontWeight: 800,
            color: fase1 > 0.7 && fase2 < 0.3 ? COR.verde : COR.cinza,
            whiteSpace: 'nowrap',
          }}
        >
          100g
        </span>
        <span
          style={{
            position: 'absolute',
            left: `${marcadorPct * 100}%`,
            transform: 'translateX(-50%)',
            fontSize: 22,
            fontWeight: 800,
            color: COR.vermelho,
            whiteSpace: 'nowrap',
            opacity: opacidade200,
          }}
        >
          ~200g
        </span>
      </div>
    </div>
  );
};

const BlocoErroOlho: React.FC = () => {
  const f = useCurrentFrame();
  const entrada = entExpo(f, 0, 10);
  const kickT = entExpo(f, 0, 12);
  const entradaPrato = entExpo(f, 2, 12);
  const tituloSai = entExpo(f, 95, 103);
  const tituloEntra = entExpo(f, 97, 107);
  const legendaEntra = entExpo(f, 100, 110);
  const trocaPrato = interpolate(f, [96, 101], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const escalaPratoSo = interpolate(f, [0, 95, 98, 102, 106], [0.99, 1.02, 0.9, 1.04, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const seloOp = interpolate(f, [105, 108], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const seloEscala = interpolate(f, [105, 112], [1.55, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.exp),
  });
  const saidaT = entExpo(f, 198, 210);
  const larguraPrato = 330;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 800, overflow: 'hidden', perspective: 1000, backgroundColor: '#EFECE6'}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 1080,
          height: 800,
          transform: `translateY(${(1 - kickT) * 26}px) scale(${1.07 - 0.07 * kickT})`,
          transformOrigin: '50% 50%',
        }}
      >
        <PalcoClaroVivo3D frame={f} width={1080} height={800} />
      </div>
      {/* prato a direita entrando pela direita e assentando na sombra */}
      <div
        style={{
          position: 'absolute',
          left: 590,
          top: 245,
          width: larguraPrato,
          height: Math.round(larguraPrato / ASP_PRATO_100),
          zIndex: 1,
          opacity: entradaPrato * (1 - saidaT),
          transform: `translateX(${(1 - entradaPrato) * 72}px) translateY(${-saidaT * 36}px) scale(${escalaPratoSo})`,
          transformOrigin: '50% 62%',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: '8%',
            top: '88%',
            width: '84%',
            height: 34,
            borderRadius: '50%',
            background:
              'radial-gradient(ellipse at center, rgba(15,23,42,0.38) 0%, rgba(15,23,42,0.16) 52%, rgba(15,23,42,0) 76%)',
            opacity: entradaPrato,
          }}
        />
        <Img src={staticFile(PRATO_100_SRC)} style={{position: 'absolute', left: 0, top: 0, width: larguraPrato, height: Math.round(larguraPrato / ASP_PRATO_100), objectFit: 'contain', opacity: 1 - trocaPrato}} />
        <Img src={staticFile(PRATO_200_SRC)} style={{position: 'absolute', left: 0, top: 0, width: larguraPrato, height: Math.round(larguraPrato / ASP_PRATO_200), objectFit: 'contain', opacity: trocaPrato}} />
        <div
          style={{
            position: 'absolute',
            right: -6,
            top: -22,
            zIndex: 3,
            padding: '10px 22px 12px',
            borderRadius: 999,
            backgroundColor: COR.vermelho,
            color: '#FFFFFF',
            fontFamily: FONTE_TITULO,
            fontSize: 36,
            lineHeight: 1,
            boxShadow: '0 14px 30px rgba(217,45,32,0.38)',
            opacity: seloOp,
            transform: `scale(${seloEscala}) rotate(-3deg)`,
            whiteSpace: 'nowrap',
          }}
        >
          +100%
        </div>
      </div>
      {/* cartao do medidor subindo com inclinacao 3D assentando */}
      <div
        style={{
          position: 'absolute',
          left: 56,
          top: 215,
          width: 500,
          height: 370,
          zIndex: 2,
          backgroundColor: '#FFFFFF',
          border: '1px solid rgba(15,23,42,0.14)',
          borderRadius: 24,
          boxShadow: '0 10px 20px rgba(15,23,42,0.10), 0 28px 56px rgba(15,23,42,0.18), 0 3px 8px rgba(15,23,42,0.10)',
          boxSizing: 'border-box',
          padding: '38px 40px 36px',
          opacity: entrada * (1 - saidaT),
          transform: `translateY(${(1 - entrada) * 48 - saidaT * 44}px) rotateX(${(1 - entrada) * 6}deg)`,
          transformOrigin: '50% 100%',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div style={{position: 'relative', height: 72, width: 420, overflow: 'hidden'}}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              fontFamily: FONTE_TITULO,
              fontSize: 58,
              lineHeight: 1,
              color: COR.grafite,
              whiteSpace: 'nowrap',
              transform: `translateY(${-tituloSai * 108}%)`,
            }}
          >
            NO OLHO: 100g
          </div>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              fontFamily: FONTE_TITULO,
              fontSize: 60,
              lineHeight: 1,
              color: COR.vermelho,
              whiteSpace: 'nowrap',
              transform: `translateY(${(1 - tituloEntra) * 135}%)`,
            }}
          >
            QUASE O DOBRO
          </div>
        </div>
        <div style={{position: 'relative', height: 32, marginTop: 10, width: 420, overflow: 'hidden'}}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              fontFamily: FONTE_TEXTO,
              fontSize: 22,
              fontWeight: 700,
              color: COR.grafite,
              whiteSpace: 'nowrap',
              transform: `translateY(${(1 - legendaEntra) * 110}%)`,
            }}
          >
            NO OLHO: 100g  •  NO PRATO: ~200g
          </div>
        </div>
        <div style={{marginTop: 44}}>
          <MedidorOlho frame={f} />
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- Bloco 3a
const BarraDimensional: React.FC<{
  altura: number;
  corTopo: string;
  corBase: string;
  rotulo: string;
  corRotulo: string;
  rotuloOp: number;
  selo?: string;
  seloOp?: number;
  seloScale?: number;
}> = ({altura, corTopo, corBase, rotulo, corRotulo, rotuloOp, selo, seloOp, seloScale}) => (
  <div style={{position: 'absolute', left: 0, right: 0, bottom: 78, display: 'flex', justifyContent: 'center', zIndex: 2}}>
    <div style={{position: 'relative', width: 96, height: altura}}>
      {selo ? (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: -54,
            transform: `translateX(-50%) scale(${seloScale ?? 1}) rotate(-3deg)`,
            padding: '8px 18px 10px',
            borderRadius: 999,
            backgroundColor: COR.vermelho,
            color: '#FFFFFF',
            fontFamily: FONTE_TITULO,
            fontSize: 30,
            lineHeight: 1,
            whiteSpace: 'nowrap',
            boxShadow: '0 12px 26px rgba(217,45,32,0.35)',
            opacity: seloOp ?? 0,
          }}
        >
          {selo}
        </div>
      ) : null}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: '100%',
          height: '100%',
          borderRadius: '12px 12px 0 0',
          background: `linear-gradient(180deg, ${corTopo} 0%, ${corBase} 100%)`,
          boxShadow: 'inset 0 3px 6px rgba(255,255,255,0.35), inset -10px 0 16px rgba(0,0,0,0.16), 0 10px 22px rgba(15,23,42,0.14)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 10,
            top: 0,
            width: 18,
            height: '100%',
            background: 'linear-gradient(180deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.08) 100%)',
          }}
        />
      </div>
    </div>
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: -56,
        textAlign: 'center',
        fontFamily: FONTE_TITULO,
        fontSize: 34,
        lineHeight: 1,
        letterSpacing: 1,
        color: corRotulo,
        opacity: rotuloOp,
      }}
    >
      {rotulo}
    </div>
  </div>
);

const BlocoDiferenca: React.FC = () => {
  const f = useCurrentFrame();
  const entradaTitulo = entExpo(f, 0, 14);
  const kickT = entExpo(f, 0, 14);
  const entradaC1 = entExpo(f, 2, 14);
  const entradaC2 = entExpo(f, 6, 18);
  const alturaVerde = 170 * entExpo(f, 20, 50);
  const alturaVermelha = 255 * entExpo(f, 60, 95);
  const rotuloVerdeOp = interpolate(f, [46, 56], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const rotuloVermelhoOp = interpolate(f, [90, 100], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const seloOp = interpolate(f, [92, 96], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const seloEscala = interpolate(f, [92, 100], [1.5, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.exp),
  });
  const saidaT = entExpo(f, 145, 159);
  const estiloCartao = (entrada: number): React.CSSProperties => ({
    position: 'absolute',
    top: 285,
    width: 400,
    height: 410,
    backgroundColor: '#FFFFFF',
    border: '1px solid rgba(15,23,42,0.14)',
    borderRadius: 24,
    boxShadow: '0 10px 20px rgba(15,23,42,0.10), 0 28px 56px rgba(15,23,42,0.18), 0 3px 8px rgba(15,23,42,0.10)',
    opacity: entrada * (1 - saidaT),
    transform: `translateY(${(1 - entrada) * 40 - saidaT * 46}px)`,
    zIndex: 2,
  });
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 800, overflow: 'hidden', backgroundColor: '#EFECE6'}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 1080,
          height: 800,
          transform: `translateY(${(1 - kickT) * 28}px) scale(${1.08 - 0.08 * kickT})`,
          transformOrigin: '50% 50%',
        }}
      >
        <PalcoClaroVivo3D frame={f} width={1080} height={800} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 40,
          top: 168,
          width: 880,
          height: 84,
          overflow: 'hidden',
          textAlign: 'center',
          zIndex: 3,
          opacity: 1 - saidaT,
          transform: `translateY(${-saidaT * 30}px)`,
        }}
      >
        <div
          style={{
            fontFamily: FONTE_TITULO,
            fontSize: 76,
            lineHeight: 1,
            letterSpacing: 1,
            color: COR.grafite,
            transform: `translateY(${(1 - entradaTitulo) * 110}%)`,
          }}
        >
          A DIFERENÇA
        </div>
      </div>
      <div style={{...estiloCartao(entradaC1), left: 56}}>
        <div style={{position: 'absolute', left: 36, right: 36, bottom: 78, height: 2, backgroundColor: 'rgba(15,23,42,0.18)'}} />
        <BarraDimensional altura={alturaVerde} corTopo="#22C55E" corBase="#15803D" rotulo="CONTROLE" corRotulo={COR.verde} rotuloOp={rotuloVerdeOp} />
      </div>
      <div style={{...estiloCartao(entradaC2), left: 480}}>
        <div style={{position: 'absolute', left: 36, right: 36, bottom: 78, height: 2, backgroundColor: 'rgba(15,23,42,0.18)'}} />
        <BarraDimensional
          altura={alturaVermelha}
          corTopo="#F04438"
          corBase="#B42318"
          rotulo="PATINANDO"
          corRotulo={COR.vermelho}
          rotuloOp={rotuloVermelhoOp}
          selo="+45%"
          seloOp={seloOp * (1 - saidaT)}
          seloScale={seloEscala}
        />
      </div>
      {/* linha tracejada continua atravessando os dois cartoes */}
      <div
        style={{
          position: 'absolute',
          left: 56,
          top: 447,
          width: 824,
          height: 0,
          borderTop: '2px dashed rgba(100,116,139,0.6)',
          zIndex: 3,
          opacity: 1 - saidaT,
        }}
      />
    </div>
  );
};

// ---------------------------------------------------------------- Bloco 3b
const BlocoVirada: React.FC = () => {
  const f = useCurrentFrame();
  const wipeT = entExpo(f, 0, 14);
  const kickT = entExpo(f, 0, 14);
  const entradaForca = entExpo(f, 7, 21);
  const risca = entExpo(f, 24, 32);
  const recuo = interpolate(f, [32, 42], [1, 0.55], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const entradaBaixo1 = entExpo(f, 35, 51);
  const entradaBaixo2 = entExpo(f, 47, 63);
  const pushBaixo = interpolate(f, [35, 113], [1, 1.045], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 800, overflow: 'hidden'}}>
      {/* Cortina vertical do palco escuro sobre a cena clara, com camera kick */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 800, clipPath: `inset(0 0 ${(1 - wipeT) * 100}% 0)`, zIndex: 1}}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 1080,
            height: 800,
            transform: `translateY(${(1 - kickT) * 28}px) scale(${1.07 - 0.07 * kickT})`,
            transformOrigin: '50% 50%',
          }}
        >
          <PalcoEscuroVivo3D frame={f} width={1080} height={800} />
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 40,
          top: 252,
          width: 880,
          textAlign: 'center',
          zIndex: 2,
        }}
      >
        <div style={{height: 72, overflow: 'hidden'}}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 18,
              opacity: entradaForca * recuo,
              transform: `translateY(${(1 - entradaForca) * 112}%)`,
            }}
          >
            <div
              style={{
                width: 58,
                height: 58,
                borderRadius: '50%',
                backgroundColor: COR.vermelho,
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONTE_TITULO,
                fontSize: 34,
                lineHeight: 1,
                boxShadow: '0 12px 26px rgba(217,45,32,0.35)',
                flexShrink: 0,
              }}
            >
              ✕
            </div>
            <div style={{position: 'relative'}}>
              <span style={{fontFamily: FONTE_TITULO, fontSize: 62, lineHeight: 1, letterSpacing: 1, color: '#E5E7EB', textShadow: '0 10px 28px rgba(0,0,0,0.45)'}}>
                FORÇA DE VONTADE
              </span>
              <div
                style={{
                  position: 'absolute',
                  left: -6,
                  top: '52%',
                  width: `${risca * 104}%`,
                  height: 7,
                  marginTop: -3,
                  borderRadius: 4,
                  backgroundColor: COR.vermelho,
                }}
              />
            </div>
          </div>
        </div>
        <div style={{marginTop: 58, transform: `scale(${pushBaixo})`, transformOrigin: '50% 50%'}}>
          <div style={{height: 120, overflow: 'hidden'}}>
            <div
              style={{
                fontFamily: FONTE_TITULO,
                fontSize: 108,
                lineHeight: 1.08,
                color: '#FFFFFF',
                textShadow: '0 12px 32px rgba(0,0,0,0.45)',
                transform: `translateY(${(1 - entradaBaixo1) * 112}%)`,
              }}
            >
              É PARAR DE IR
            </div>
          </div>
          <div style={{height: 120, overflow: 'hidden'}}>
            <div
              style={{
                fontFamily: FONTE_TITULO,
                fontSize: 108,
                lineHeight: 1.08,
                color: '#22C55E',
                textShadow: '0 12px 32px rgba(0,0,0,0.45)',
                transform: `translateY(${(1 - entradaBaixo2) * 112}%)`,
              }}
            >
              NO CHUTE
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- Bloco 4
const CheckItem: React.FC<{texto: string; tamanho?: number; cor?: string; negrito?: boolean}> = ({
  texto,
  tamanho = 28,
  cor = COR.grafite,
  negrito = false,
}) => (
  <div style={{display: 'flex', alignItems: 'baseline', gap: 12, fontFamily: FONTE_TEXTO, fontSize: tamanho, lineHeight: 1.25, color: cor}}>
    <span style={{color: '#22C55E', fontWeight: 800, flexShrink: 0}}>✓</span>
    <span style={{fontWeight: negrito ? 800 : 600}}>{texto}</span>
  </div>
);

const BlocoProvaBalanca: React.FC = () => {
  const f = useCurrentFrame();
  const op1 = faseOp(f, 0, 1, 74, 82);
  const op2 = faseOp(f, 82, 92, 159, 167);
  const op3 = faseOp(f, 167, 177, 234, 242);
  const op4 = faseOp(f, 242, 256, 9999, 10000);
  const mascara2 = entExpo(f, 82, 92);
  const mascara3 = entExpo(f, 167, 177);
  const flip4 = entExpo(f, 242, 254);
  const precisao = entCubic(f, 98, 158);
  const cardIn = entExpo(f, 0, 10);
  const check1 = entExpo(f, 175, 183);
  const check2 = entExpo(f, 181, 189);
  const brilhoBotao = interpolate(f, [242, 341], [0.35, 0.85], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const varreduraX = interpolate(f, [258, 324], [-180, 430], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const setaY = f >= 242 ? Math.sin(((f - 242) * Math.PI * 2) / 28) * 3.5 : 0;
  const alturaCartao = interpolate(f, [0, 74, 82, 159, 167, 234, 242, 341], [240, 240, 282, 282, 278, 278, 320, 320], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const pulso = (s: number) => interpolate(f, [s, s + 3, s + 10], [0, 0.035, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const escalaBalanca = interpolate(f, [0, 341], [1, 1.04], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) + pulso(82) + pulso(167) + pulso(242);
  const larguraBalanca = 430;
  const etapa: React.CSSProperties = {position: 'absolute', left: 36, right: 36, top: 38, zIndex: 2};
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 800, overflow: 'hidden'}}>
      <PalcoClaroVivo3D frame={648 + f} width={1080} height={800} />
      {/* foco azul-ardosia atras de balanca+cartao: separa o branco do prato do palco */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 110,
          width: 1080,
          height: 640,
          backgroundImage:
            'radial-gradient(ellipse 62% 58% at 44% 54%, rgba(37,99,235,0.13) 0%, rgba(37,99,235,0.05) 55%, rgba(37,99,235,0) 80%)',
        }}
      />
      {/* balanca grande a esquerda com respiracao continua e micro-pulso por troca */}
      <div
        style={{
          position: 'absolute',
          left: 44,
          top: 335,
          width: larguraBalanca,
          height: Math.round(larguraBalanca / ASP_BALANCA),
          zIndex: 1,
          transform: `scale(${escalaBalanca})`,
          transformOrigin: '50% 62%',
        }}
      >
        <Img
          src={staticFile(BALANCA_SRC)}
          style={{position: 'absolute', left: 0, top: 0, width: larguraBalanca, height: Math.round(larguraBalanca / ASP_BALANCA), objectFit: 'contain', filter: 'drop-shadow(0 14px 14px rgba(15,23,42,0.20))'}}
        />
      </div>
      {/* cartao tatico a direita evoluindo sem texto solto */}
      <div
        style={{
          position: 'absolute',
          left: 506,
          top: 275,
          width: 404,
          height: alturaCartao,
          zIndex: 2,
          backgroundColor: '#121A24',
          border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: 24,
          boxShadow: '0 2px 6px rgba(15,23,42,0.28), 0 10px 20px rgba(15,23,42,0.24), 0 28px 56px rgba(15,23,42,0.34), 0 4px 12px rgba(0,0,0,0.30)',
          overflow: 'hidden',
          perspective: 1000,
          opacity: cardIn,
          transform: `translateY(${(1 - cardIn) * 30}px)`,
        }}
      >
        <div style={{...etapa, opacity: op1}}>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 12, fontFamily: FONTE_TITULO, fontSize: 52, lineHeight: 1.05, color: '#FFFFFF'}}>
            <span style={{color: '#22C55E', fontSize: 44}}>✓</span>
            <span>APOIA O PRATO</span>
          </div>
          <div style={{marginTop: 16, fontFamily: FONTE_TEXTO, fontSize: 28, fontWeight: 600, color: '#CBD5E1'}}>Função Tara</div>
        </div>
        <div style={{...etapa, opacity: op2, overflow: 'hidden'}}>
          <div style={{transform: `translateY(${(1 - mascara2) * 108}%)`}}>
            <CheckItem texto="Apoia o prato" tamanho={32} cor="#FFFFFF" />
            <div style={{marginTop: 28, display: 'flex', alignItems: 'baseline', gap: 12, fontFamily: FONTE_TITULO, fontSize: 40, lineHeight: 1.05, color: '#22C55E', whiteSpace: 'nowrap'}}>
              <span style={{fontSize: 32}}>✓</span>
              <span>GRAMA POR GRAMA</span>
            </div>
            <div style={{marginTop: 22, width: '100%', height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.18)', overflow: 'hidden'}}>
              <div
                style={{
                  width: `${precisao * 100}%`,
                  height: '100%',
                  borderRadius: 5,
                  background: `linear-gradient(90deg, ${COR.verde} 0%, ${COR.ambar} 78%, #EA580C 100%)`,
                }}
              />
            </div>
          </div>
        </div>
        <div style={{...etapa, opacity: op3, overflow: 'hidden'}}>
          <div style={{transform: `translateY(${(1 - mascara3) * 108}%)`}}>
            <div style={{fontFamily: FONTE_TITULO, fontSize: 54, lineHeight: 1.05, color: '#FFFFFF', whiteSpace: 'nowrap'}}>
              EM <span style={{color: '#22C55E'}}>3 SEGUNDOS</span>
            </div>
            <div style={{marginTop: 26, display: 'flex', flexDirection: 'column', gap: 16}}>
              <div style={{overflow: 'hidden'}}>
                <div style={{opacity: check1, transform: `translateY(${(1 - check1) * 26}px)`}}>
                  <CheckItem texto="Apoia o prato" tamanho={28} cor="#FFFFFF" />
                </div>
              </div>
              <div style={{overflow: 'hidden'}}>
                <div style={{opacity: check2, transform: `translateY(${(1 - check2) * 26}px)`}}>
                  <CheckItem texto="Grama por grama" tamanho={28} cor="#FFFFFF" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div style={{...etapa, opacity: op4, transform: `rotateY(${(1 - flip4) * 26}deg) translateY(${(1 - flip4) * 18}px)`, transformOrigin: '50% 50%'}}>
          <div style={{fontFamily: FONTE_TITULO, fontSize: 50, lineHeight: 1.12, color: '#FFFFFF'}}>
            CHEGA DE ERRAR
            <br />
            NO OLHÔMETRO
          </div>
          <div
            style={{
              marginTop: 28,
              position: 'relative',
              width: '100%',
              boxSizing: 'border-box',
              borderRadius: 14,
              overflow: 'hidden',
              boxShadow: `0 14px 34px rgba(255,106,0,${brilhoBotao})`,
              transform: `scale(${0.96 + 0.04 * flip4})`,
            }}
          >
            <div
              style={{
                padding: '19px 10px 21px',
                backgroundColor: '#FF6A00',
                color: '#FFFFFF',
                textAlign: 'center',
                fontFamily: FONTE_TITULO,
                fontSize: 34,
                lineHeight: 1,
                letterSpacing: 1,
              }}
            >
              CARRINHO LARANJA <span style={{display: 'inline-block', transform: `translateY(${setaY}px)`}}>↓</span>
            </div>
            <div
              style={{
                position: 'absolute',
                left: varreduraX,
                top: '-25%',
                width: 90,
                height: '150%',
                transform: 'skewX(-18deg)',
                background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.38) 50%, rgba(255,255,255,0) 100%)',
                pointerEvents: 'none',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- divisoria
const DivisoriaRaioX: React.FC = () => {
  const f = useCurrentFrame();
  const progresso = Math.max(0, Math.min(1, f / 989));
  const brilhoFim = entExpo(f, 930, 989);
  const larguraTrilho = 1080 - 56 - 280;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 800,
        width: 1080,
        height: 100,
        zIndex: 4,
        backgroundColor: COR.escuro,
        borderTop: '1px solid rgba(255,255,255,0.10)',
        boxShadow: '0 -12px 28px rgba(15,23,42,0.16)',
        overflow: 'hidden',
      }}
    >
      {Array.from({length: 27}, (_, i) => (
        <div
          key={`divtick-33s-${i}`}
          style={{
            position: 'absolute',
            left: 8 + i * 40,
            top: 8,
            width: 1,
            height: i % 4 === 0 ? 11 : 7,
            backgroundColor: 'rgba(255,255,255,0.22)',
          }}
        />
      ))}
      <div style={{position: 'absolute', left: 56, top: 44, width: larguraTrilho, height: 12, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.14)'}} />
      <div
        style={{
          position: 'absolute',
          left: 56,
          top: 44,
          width: larguraTrilho * progresso,
          height: 12,
          borderRadius: 6,
          background: `linear-gradient(90deg, ${COR.azul}, ${COR.verde})`,
          boxShadow: '0 0 14px rgba(34,197,94,0.35)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: 56,
          top: '50%',
          transform: 'translateY(-50%)',
          padding: '10px 30px 11px',
          borderRadius: 999,
          backgroundColor: '#1B1F24',
          border: '1px solid rgba(255,255,255,0.20)',
          boxShadow: `0 10px 22px rgba(0,0,0,0.38), 0 0 ${20 * brilhoFim}px rgba(34,197,94,${0.5 * brilhoFim})`,
          display: 'flex',
          alignItems: 'center',
          gap: 11,
          color: '#FFFFFF',
          fontFamily: FONTE_TEXTO,
          fontSize: 20,
          fontWeight: 800,
          letterSpacing: 4,
          whiteSpace: 'nowrap',
        }}
      >
        <span style={{width: 10, height: 10, borderRadius: 5, backgroundColor: COR.verdePonto, flexShrink: 0}} />• RAIO-X
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- composicao
export const BalancaCompleta33s: React.FC = () => {
  const f = useCurrentFrame();
  return (
  <AbsoluteFill style={{backgroundColor: COR.escuro, overflow: 'hidden', fontFamily: FONTE_TEXTO}}>
    <FontesBalanca />
    <Sequence from={0} durationInFrames={120}>
      <BlocoGanchoEscuro />
    </Sequence>
    <Sequence from={120} durationInFrames={210}>
      <BlocoErroOlho />
    </Sequence>
    <Sequence from={330} durationInFrames={159}>
      <BlocoDiferenca />
    </Sequence>
    <Sequence from={475} durationInFrames={125}>
      <BlocoVirada />
    </Sequence>
    {f >= 120 ? <DivisoriaRaioX /> : null}
    <div style={{position: 'absolute', left: 0, top: 900, width: 1080, height: 1020, backgroundColor: '#000000', overflow: 'hidden', zIndex: 3}}>
      <Loop durationInFrames={90}>
        <OffthreadVideo
          src={staticFile(TAKE_SRC)}
          muted
          style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 35%'}}
        />
      </Loop>
    </div>
    <Sequence from={588} durationInFrames={60}>
      <TransicaoRaioX />
    </Sequence>
    <Sequence from={648} durationInFrames={342}>
      <BlocoProvaBalanca />
    </Sequence>
    <Sequence from={62} durationInFrames={16}>
      <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.3} />
    </Sequence>
    <Sequence from={215} durationInFrames={16}>
      <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.32} />
    </Sequence>
    <Sequence from={226} durationInFrames={18}>
      <Audio src={staticFile('nova-direcao/sfx_baque_seco.mp3')} volume={0.34} />
    </Sequence>
    <Sequence from={376} durationInFrames={16}>
      <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.26} />
    </Sequence>
    <Sequence from={420} durationInFrames={18}>
      <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.3} />
    </Sequence>
    <Sequence from={475} durationInFrames={20}>
      <Audio src={staticFile('nova-direcao/sfx_ar_limpo.mp3')} volume={0.2} />
    </Sequence>
    <Sequence from={500} durationInFrames={14}>
      <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.3} />
    </Sequence>
    <Sequence from={588} durationInFrames={12}>
      <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.3} />
    </Sequence>
    <Sequence from={602} durationInFrames={24}>
      <Audio src={staticFile('nova-direcao/sfx_ar_limpo.mp3')} volume={0.18} />
    </Sequence>
    <Sequence from={634} durationInFrames={14}>
      <Audio src={staticFile('nova-direcao/sfx_ar_limpo.mp3')} volume={0.15} />
    </Sequence>
    <Sequence from={730} durationInFrames={16}>
      <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.28} />
    </Sequence>
    <Sequence from={815} durationInFrames={18}>
      <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.26} />
    </Sequence>
    <Sequence from={890} durationInFrames={18}>
      <Audio src={staticFile('nova-direcao/sfx_baque_seco.mp3')} volume={0.3} />
    </Sequence>
  </AbsoluteFill>
  );
};
