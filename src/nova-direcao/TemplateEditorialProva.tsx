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
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {SOCIAL_SAFE_BOUNDS} from '../safe-zones';

// Prova isolada 5s (150 frames @ 30fps) do template editorial técnico claro.
// Geometria: palco superior 0-800, divisória 800-900, take inferior 900-1920.
// Conteúdo dentro da Safe Zone TikTok Shop (40..920 x 150..1540); vídeo é fundo cheio.
const CLAMP = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const CUBIC_OUT = {...CLAMP, easing: Easing.out(Easing.cubic)};
const CUBIC_INOUT = {...CLAMP, easing: Easing.inOut(Easing.cubic)};

const COR = {
  base: '#F6F5F1',
  centro: '#FFFFFF',
  bordaPalco: '#EEEDE8',
  tinta: '#141414',
  tintaSuave: '#3F3F46',
  cinza: '#71717A',
  cinzaClaro: '#A1A1AA',
  azul: '#2563EB',
  verde: '#059669',
  vermelho: '#C81E1E',
  capsula: '#27272A',
  trilho: '#E7E5DE',
} as const;

const TAKE_SRC = 'pilotos/01_balanca/takes/01_gancho.mp4';
const OBJETO_SRC = 'nova-direcao/balanca.png';
const SFX_CLIQUE = 'nova-direcao/sfx_clique_mecanico.mp3';
const SFX_AR = 'nova-direcao/sfx_ar_limpo.mp3';

const CRUZES_X = [104, 280, 456, 632, 808];
const CRUZES_Y = [214, 390, 566, 742];

const cartao: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  borderRadius: 16,
  border: '1px solid rgba(20,20,20,0.08)',
  boxShadow: '0 24px 48px rgba(20,20,20,0.14), 0 3px 8px rgba(20,20,20,0.06)',
};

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
      {/* Réguas milimétricas das bordas do conteúdo (dentro da safe zone horizontal). */}
      <div style={{position: 'absolute', left: 36, top: 176, width: 1, height: 584, backgroundColor: 'rgba(20,20,20,0.14)'}} />
      <div style={{position: 'absolute', left: 912, top: 176, width: 1, height: 584, backgroundColor: 'rgba(20,20,20,0.14)'}} />
      {Array.from({length: 37}, (_, i) => {
        const y = 176 + i * 16;
        const longa = i % 5 === 0;
        const corTick = i % 5 === 0 ? 'rgba(5,150,105,0.40)' : 'rgba(37,99,235,0.26)';
        return (
          <React.Fragment key={`regua-${i}`}>
            <div style={{position: 'absolute', left: 36, top: y, width: longa ? 12 : 6, height: 1, backgroundColor: corTick}} />
            <div style={{position: 'absolute', left: 912 - (longa ? 12 : 6), top: y, width: longa ? 12 : 6, height: 1, backgroundColor: corTick}} />
          </React.Fragment>
        );
      })}
    </>
  );
};

const Rotulo: React.FC<{texto: string; cor?: string; tamanho?: number}> = ({texto, cor = COR.tinta, tamanho = 21}) => (
  <div style={{fontSize: tamanho, fontWeight: 800, letterSpacing: 3, color: cor}}>{texto}</div>
);

const BarraMedicao: React.FC<{
  fracao: number;
  corFill: string;
  corEscala?: string;
  rotuloFim?: string;
}> = ({fracao, corFill, corEscala = 'rgba(20,20,20,0.35)', rotuloFim}) => (
  <div>
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: 14,
        borderRadius: 7,
        backgroundColor: COR.trilho,
        border: '1px solid rgba(20,20,20,0.06)',
        overflow: 'visible',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          height: '100%',
          width: `${Math.max(0, Math.min(1, fracao)) * 100}%`,
          borderRadius: 7,
          background: `linear-gradient(90deg, ${corFill}, ${corFill})`,
        }}
      />
      <div style={{position: 'absolute', right: -2, top: -5, width: 3, height: 24, borderRadius: 2, backgroundColor: corFill}} />
    </div>
    <div style={{position: 'relative', height: 18, marginTop: 8}}>
      {Array.from({length: 11}, (_, i) => (
        <div
          key={`tick-${i}`}
          style={{
            position: 'absolute',
            left: `${i * 10}%`,
            top: 0,
            width: 1,
            height: i % 5 === 0 ? 10 : 6,
            backgroundColor: corEscala,
          }}
        />
      ))}
      <div style={{position: 'absolute', left: 0, top: 7, fontSize: 15, fontWeight: 700, color: COR.cinza}}>0</div>
      {rotuloFim ? (
        <div style={{position: 'absolute', right: 0, top: 7, fontSize: 15, fontWeight: 700, color: corFill}}>{rotuloFim}</div>
      ) : null}
    </div>
  </div>
);

export const TemplateEditorialProva: React.FC = () => {
  const frame = useCurrentFrame();

  // Cena 1: cartão entra com easing cúbico firme, sem quique.
  const entradaCartao = interpolate(frame, [6, 26], [0, 1], CUBIC_OUT);
  const numeroOpacidade = interpolate(frame, [20, 30], [0, 1], CLAMP);
  const barraErro = interpolate(frame, [24, 64], [0, 0.78], CUBIC_OUT);
  const objetoOpacidade = interpolate(frame, [0, 12], [0, 1], CLAMP);
  const objetoEscala = interpolate(frame, [0, 75], [1.03, 1], CUBIC_OUT);

  // Transição editorial limpa centrada no frame 75: deslize curto + crossfade.
  const troca = interpolate(frame, [71, 83], [0, 1], CUBIC_INOUT);
  const cena1Opacidade = 1 - troca;
  const cena1X = -28 * troca;
  const cena2Opacidade = troca;
  const cena2X = 28 * (1 - troca);

  // Cena 2: barras sobem com firmeza após a troca.
  const barraOlho = interpolate(frame, [82, 106], [0, 0.22], CUBIC_OUT);
  const barraPrecisao = interpolate(frame, [88, 128], [0, 0.94], CUBIC_OUT);

  // Régua central: progresso contínuo 0% -> 100% ao longo dos 150 frames.
  const progresso = interpolate(frame, [0, 149], [0, 1], CLAMP);

  // Pílula inferior: troca o texto na Cena 2 com crossfade curto.
  const pilula1Opacidade = 1 - interpolate(frame, [72, 78], [0, 1], CLAMP);
  const pilula2Opacidade = interpolate(frame, [74, 80], [0, 1], CLAMP);

  return (
    <AbsoluteFill style={{backgroundColor: COR.base, overflow: 'hidden', fontFamily: 'Arial, Helvetica, sans-serif'}}>
      {/* Palco superior claro 0-800 */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 1080,
          height: 800,
          overflow: 'hidden',
          background: `radial-gradient(circle at 50% 42%, ${COR.centro} 0%, ${COR.base} 48%, ${COR.bordaPalco} 100%)`,
        }}
      >
        <GradeTecnica frame={frame} />

        {/* Cabeçalho editorial com retículos azul/verde discretos */}
        <div style={{position: 'absolute', left: 56, top: 158, width: 844, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
            <div style={{width: 13, height: 13, border: `2px solid ${COR.azul}`, opacity: 0.75}} />
            <div style={{width: 13, height: 13, backgroundColor: COR.verde, opacity: 0.85}} />
            <Rotulo texto="RELATÓRIO TÉCNICO" tamanho={25} />
          </div>
          <div style={{fontSize: 18, fontWeight: 700, letterSpacing: 2, color: 'rgba(20,20,20,0.55)'}}>REF. 01</div>
        </div>
        <div style={{position: 'absolute', left: 56, top: 198, width: 864, height: 1, backgroundColor: 'rgba(20,20,20,0.12)'}} />

        {/* CENA 1: balança à esquerda + cartão do erro à direita */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 1080,
            height: 800,
            opacity: cena1Opacidade,
            transform: `translateX(${cena1X}px)`,
          }}
        >
          <div style={{position: 'absolute', left: 50, top: 336, width: 442, height: 360, opacity: objetoOpacidade}}>
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: 272,
                width: 372,
                height: 44,
                transform: `translateX(-50%) scale(${objetoEscala}, 1)`,
                borderRadius: '50%',
                background: 'radial-gradient(ellipse at center, rgba(20,20,20,0.34) 0%, rgba(20,20,20,0.12) 55%, rgba(20,20,20,0) 75%)',
              }}
            />
            <Img
              src={staticFile(OBJETO_SRC)}
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: 442,
                height: 300,
                objectFit: 'contain',
                transform: `scale(${objetoEscala})`,
                transformOrigin: '50% 85%',
              }}
            />
            <div style={{position: 'absolute', left: 0, top: 330, width: 442, textAlign: 'center', fontSize: 16, fontWeight: 700, letterSpacing: 3, color: 'rgba(20,20,20,0.50)'}}>
              BASE · SEM TARA
            </div>
          </div>

          <div
            style={{
              ...cartao,
              position: 'absolute',
              left: 510,
              top: 256,
              width: 410,
              height: 448,
              padding: '36px 38px',
              boxSizing: 'border-box',
              opacity: entradaCartao,
              transform: `translate(${44 * (1 - entradaCartao)}px, ${18 * (1 - entradaCartao)}px)`,
            }}
          >
            <div style={{display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between'}}>
              <div>
                <Rotulo texto="ERRO COMUM" cor={COR.tinta} tamanho={22} />
                <div style={{marginTop: 8, width: 148, height: 4, backgroundColor: COR.vermelho}} />
              </div>
              <div style={{fontSize: 18, fontWeight: 800, color: 'rgba(37,99,235,0.65)'}}>01</div>
            </div>
            <div style={{marginTop: 38, fontSize: 104, fontWeight: 900, lineHeight: 1, letterSpacing: -3, color: COR.vermelho, opacity: numeroOpacidade}}>
              -50%
            </div>
            <div style={{marginTop: 14, fontSize: 29, fontWeight: 600, color: COR.tintaSuave}}>na precisão sem tara</div>
            <div style={{marginTop: 36, height: 1, backgroundColor: 'rgba(20,20,20,0.10)'}} />
            <div style={{marginTop: 26, marginBottom: 14}}>
              <Rotulo texto="DIFERENÇA CRÍTICA" cor={COR.cinza} tamanho={16} />
            </div>
            <BarraMedicao fracao={barraErro} corFill={COR.vermelho} rotuloFim="-50%" />
          </div>
        </div>

        {/* CENA 2: comparativo adulto A OLHO x PRECISÃO 1g */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 1080,
            height: 800,
            opacity: cena2Opacidade,
            transform: `translateX(${cena2X}px)`,
            pointerEvents: 'none',
          }}
        >
          <div style={{position: 'absolute', left: 56, top: 260, width: 864, display: 'flex', gap: 24}}>
            <div style={{...cartao, width: 420, height: 464, padding: '34px 36px', boxSizing: 'border-box', overflow: 'hidden'}}>
              <div style={{height: 6, margin: '-34px -36px 28px', backgroundColor: COR.cinzaClaro}} />
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
                <Rotulo texto="A OLHO" cor={COR.tintaSuave} tamanho={27} />
                <div style={{fontSize: 17, fontWeight: 800, color: 'rgba(20,20,20,0.40)'}}>01</div>
              </div>
              <div style={{marginTop: 10, fontSize: 22, fontWeight: 600, color: COR.cinza}}>estimativa visual</div>
              <div style={{marginTop: 92, fontSize: 54, fontWeight: 900, letterSpacing: -1, color: COR.tintaSuave}}>±50g</div>
              <div style={{marginTop: 20, height: 1, backgroundColor: 'rgba(20,20,20,0.10)'}} />
              <div style={{marginTop: 30, marginBottom: 14}}>
                <Rotulo texto="VARIAÇÃO" cor={COR.cinza} tamanho={15} />
              </div>
              <BarraMedicao fracao={barraOlho} corFill={COR.cinzaClaro} rotuloFim="alta" />
            </div>

            <div style={{...cartao, width: 420, height: 464, padding: '34px 36px', boxSizing: 'border-box', overflow: 'hidden'}}>
              <div style={{height: 6, margin: '-34px -36px 28px', backgroundColor: COR.verde}} />
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
                <Rotulo texto="PRECISÃO 1g" cor={COR.tinta} tamanho={27} />
                <div style={{fontSize: 17, fontWeight: 800, color: 'rgba(5,150,105,0.80)'}}>02</div>
              </div>
              <div style={{marginTop: 10, fontSize: 22, fontWeight: 600, color: COR.cinza}}>medição com tara</div>
              <div style={{marginTop: 92, fontSize: 54, fontWeight: 900, letterSpacing: -1, color: COR.verde}}>1g</div>
              <div style={{marginTop: 20, height: 1, backgroundColor: 'rgba(20,20,20,0.10)'}} />
              <div style={{marginTop: 30, marginBottom: 14}}>
                <Rotulo texto="PRECISÃO" cor={COR.cinza} tamanho={15} />
              </div>
              <BarraMedicao fracao={barraPrecisao} corFill={COR.verde} corEscala="rgba(37,99,235,0.45)" rotuloFim="1g" />
            </div>
          </div>
        </div>
      </div>

      {/* Divisória central 800-900: linha fina, micro-escalas, progresso e cápsula ANÁLISE REAL */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 800,
          width: 1080,
          height: 100,
          background: 'linear-gradient(180deg, #F1EFE9 0%, #E9E7E0 100%)',
          borderTop: '1px solid rgba(20,20,20,0.18)',
          boxShadow: '0 10px 24px rgba(20,20,20,0.10)',
        }}
      >
        {Array.from({length: 25}, (_, i) => (
          <div
            key={`microescala-${i}`}
            style={{
              position: 'absolute',
              left: 56 + i * 36,
              top: 10,
              width: 1,
              height: i % 4 === 0 ? 12 : 7,
              backgroundColor: 'rgba(20,20,20,0.35)',
            }}
          />
        ))}
        <div style={{position: 'absolute', left: 56, top: 30, width: 864, height: 8, borderRadius: 4, backgroundColor: 'rgba(20,20,20,0.14)'}} />
        <div
          style={{
            position: 'absolute',
            left: 56,
            top: 30,
            width: 864 * progresso,
            height: 8,
            borderRadius: 4,
            background: `linear-gradient(90deg, ${COR.azul}, ${COR.verde})`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 52,
            transform: 'translateX(-50%)',
            padding: '8px 30px',
            borderRadius: 999,
            backgroundColor: COR.capsula,
            border: '1px solid rgba(255,255,255,0.75)',
            boxShadow: '0 8px 20px rgba(20,20,20,0.22), inset 0 1px 0 rgba(255,255,255,0.18)',
            color: '#FFFFFF',
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: 3,
            whiteSpace: 'nowrap',
          }}
        >
          ANÁLISE REAL
        </div>
      </div>

      {/* Palco inferior 900-1920: take real em tela cheia */}
      <div style={{position: 'absolute', left: 0, top: 900, width: 1080, height: 1020, backgroundColor: '#000000', overflow: 'hidden'}}>
        <Loop durationInFrames={113}>
          <OffthreadVideo
            src={staticFile(TAKE_SRC)}
            muted
            style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 35%'}}
          />
        </Loop>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 70, background: 'linear-gradient(180deg, rgba(0,0,0,0.28), rgba(0,0,0,0))'}} />
      </div>

      {/* Pílula editorial dentro da Safe Zone (termina acima de 1540px) */}
      <div
        style={{
          position: 'absolute',
          left: SOCIAL_SAFE_BOUNDS.left,
          top: 1452,
          width: 1080 - SOCIAL_SAFE_BOUNDS.left - SOCIAL_SAFE_BOUNDS.right,
          height: SOCIAL_SAFE_BOUNDS.bottom - 1452,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 470,
            height: 56,
            borderRadius: 28,
            backgroundColor: 'rgba(255,255,255,0.92)',
            border: '1px solid rgba(20,20,20,0.10)',
            boxShadow: '0 14px 32px rgba(0,0,0,0.22)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 21,
              fontWeight: 800,
              letterSpacing: 3,
              color: COR.tinta,
              opacity: pilula1Opacidade,
            }}
          >
            TESTE EM BANCADA
          </div>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 21,
              fontWeight: 800,
              letterSpacing: 3,
              color: COR.tinta,
              opacity: pilula2Opacidade,
            }}
          >
            DEMONSTRAÇÃO
          </div>
        </div>
      </div>

      {/* SFX físicos secos existentes, em volume discreto */}
      <Sequence from={24} durationInFrames={10}>
        <Audio src={staticFile(SFX_CLIQUE)} volume={0.45} />
      </Sequence>
      <Sequence from={75} durationInFrames={18}>
        <Audio src={staticFile(SFX_AR)} volume={0.35} />
      </Sequence>
    </AbsoluteFill>
  );
};
