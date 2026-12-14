import React from 'react';
import {AbsoluteFill, Img, Loop, OffthreadVideo, interpolate, staticFile, useCurrentFrame} from 'remotion';

// Cópia isolada de design-check (NÃO altera MotorVendasComercial6s): 2 stills em 1080x1920.
// frame 35 = gancho take real tela cheia; frame 105 = card creme (palco 0-800, régua 800-900, vídeo 900-1920 intocado).
const CLAMP = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

const FONTE_TEXTO = "'Inter', 'Segoe UI', Arial, sans-serif";
const FONTE_GANCHO = "'Anton', 'Arial Narrow', Impact, sans-serif";

const GRAFITE = '#151515';
const CREME = '#F4F0E8';
const VERMELHO_VIVO = '#E03131';
const AZUL_ELETRICO = '#1D4ED8';
const AZUL_CANAL = '#2563EB';
const VERDE_VIVO = '#16A34A';
const VERDE_CLARO = '#22C55E';
const GRADIENTE_CANAL = 'linear-gradient(90deg, #1D4ED8 0%, #2563EB 45%, #16A34A 100%)';

const TAKE_SRC = 'pilotos/01_balanca/takes/01_gancho.mp4';
const OBJETO_SRC = 'nova-direcao/balanca.png';

const fontFace = (
  <style>
    {`@font-face {font-family: 'Anton'; src: url('${staticFile('fonts/Anton.ttf')}') format('truetype'); font-weight: 400;}` +
      `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-Regular.ttf')}') format('truetype'); font-weight: 400;}` +
      `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-SemiBold.ttf')}') format('truetype'); font-weight: 600;}` +
      `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-ExtraBold.ttf')}') format('truetype'); font-weight: 800;}`}
  </style>
);

// Grade discreta neutra (sem cor): grafite sobre creme.
const gradeClara: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  backgroundImage:
    'linear-gradient(rgba(21,21,21,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(21,21,21,0.055) 1px, transparent 1px)',
  backgroundSize: '44px 44px',
};

const sombraBalanca: React.CSSProperties = {
  position: 'absolute',
  left: '50%',
  transform: 'translateX(-50%)',
  borderRadius: '50%',
  background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.32) 0%, rgba(0,0,0,0.10) 55%, rgba(0,0,0,0) 78%)',
};

// ---------- TELA 1: GANCHO (frame 35) — take real tela cheia, letrão Anton, sem subtítulo ----------
const TelaGancho: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#000000', overflow: 'hidden', fontFamily: FONTE_TEXTO}}>
    {fontFace}
    <OffthreadVideo
      src={staticFile(TAKE_SRC)}
      muted
      style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 35%'}}
    />
    {/* Scrim/vinheta suaves: leitura perfeita do letrão sem apagar o take */}
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background:
          'linear-gradient(180deg, rgba(0,0,0,0.74) 0%, rgba(0,0,0,0.58) 30%, rgba(0,0,0,0.20) 54%, rgba(0,0,0,0.10) 72%, rgba(0,0,0,0.42) 100%)',
      }}
    />
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: 'radial-gradient(ellipse at center 42%, rgba(0,0,0,0) 46%, rgba(0,0,0,0.38) 100%)',
      }}
    />
    {/* Título Anton na Safe Zone (40..920), sombra limpa de legibilidade */}
    <div style={{position: 'absolute', left: 40, top: 190, width: 880, textAlign: 'center'}}>
      <div
        style={{
          fontFamily: FONTE_GANCHO,
          fontSize: 232,
          lineHeight: 0.96,
          letterSpacing: 1,
          color: '#FFFFFF',
          textShadow: '0 6px 24px rgba(0,0,0,0.55), 0 2px 8px rgba(0,0,0,0.65)',
        }}
      >
        ERROU A
      </div>
      <div
        style={{
          fontFamily: FONTE_GANCHO,
          fontSize: 232,
          lineHeight: 0.96,
          letterSpacing: 1,
          color: VERMELHO_VIVO,
          textShadow: '0 6px 24px rgba(0,0,0,0.50), 0 2px 8px rgba(0,0,0,0.60)',
        }}
      >
        MEDIDA?
      </div>
      <div style={{margin: '26px auto 0', width: 560, height: 6, borderRadius: 3, background: GRADIENTE_CANAL}} />
    </div>
  </AbsoluteFill>
);

// ---------- TELA 2: CARD (frame 105) — creme, balança grande sem encostar no card, card limpo ----------
const TelaCard: React.FC<{frame: number}> = ({frame}) => {
  const progresso = interpolate(frame, [0, 179], [0, 1], CLAMP);
  return (
    <AbsoluteFill style={{backgroundColor: CREME, overflow: 'hidden', fontFamily: FONTE_TEXTO}}>
      {fontFace}
      {/* Palco superior 0-800 */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 800, overflow: 'hidden'}}>
        <div style={gradeClara} />
        {/* Assinatura do canal no topo do palco creme: filete 5px azul elétrico → verde */}
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 5, background: GRADIENTE_CANAL, zIndex: 2}} />
        {/* Moldura técnica: cantoneiras 3px nos 4 cantos (196..884 × 132..508, sem encostar no card em 522) */}
        <div style={{position: 'absolute', left: 196, top: 132, width: 56, height: 56, boxSizing: 'border-box', borderTop: `3px solid ${AZUL_CANAL}`, borderLeft: `3px solid ${AZUL_CANAL}`}} />
        <div style={{position: 'absolute', left: 828, top: 132, width: 56, height: 56, boxSizing: 'border-box', borderTop: `3px solid ${VERDE_VIVO}`, borderRight: `3px solid ${VERDE_VIVO}`}} />
        <div style={{position: 'absolute', left: 196, top: 452, width: 56, height: 56, boxSizing: 'border-box', borderBottom: `3px solid ${AZUL_CANAL}`, borderLeft: `3px solid ${AZUL_CANAL}`}} />
        <div style={{position: 'absolute', left: 828, top: 452, width: 56, height: 56, boxSizing: 'border-box', borderBottom: `3px solid ${VERDE_VIVO}`, borderRight: `3px solid ${VERDE_VIVO}`}} />
        {/* Ticks de medição no meio da moldura */}
        <div style={{position: 'absolute', left: 539, top: 132, width: 3, height: 14, backgroundColor: VERDE_VIVO}} />
        <div style={{position: 'absolute', left: 196, top: 319, width: 14, height: 3, backgroundColor: AZUL_CANAL}} />
        <div style={{position: 'absolute', left: 870, top: 319, width: 14, height: 3, backgroundColor: VERDE_VIVO}} />
        {/* Linhas de cota finas: horizontal azul elétrica acima da balança, vertical verde à esquerda */}
        <div style={{position: 'absolute', left: 240, top: 152, width: 600, height: 2, backgroundColor: AZUL_ELETRICO}} />
        <div style={{position: 'absolute', left: 240, top: 144, width: 2, height: 18, backgroundColor: AZUL_ELETRICO}} />
        <div style={{position: 'absolute', left: 838, top: 144, width: 2, height: 18, backgroundColor: AZUL_ELETRICO}} />
        <div style={{position: 'absolute', left: 539, top: 145, width: 2, height: 14, backgroundColor: AZUL_CANAL}} />
        <div style={{position: 'absolute', left: 216, top: 168, width: 2, height: 332, backgroundColor: VERDE_VIVO}} />
        <div style={{position: 'absolute', left: 208, top: 168, width: 18, height: 2, backgroundColor: VERDE_VIVO}} />
        <div style={{position: 'absolute', left: 208, top: 332, width: 12, height: 2, backgroundColor: VERDE_VIVO}} />
        <div style={{position: 'absolute', left: 208, top: 498, width: 18, height: 2, backgroundColor: VERDE_VIVO}} />
        {/* Balança inteira e grande, com sombra de contato; termina em 500, card começa em 522 (sem encostar) */}
        <div style={{position: 'absolute', left: 240, top: 168, width: 600, height: 346}}>
          <div style={{...sombraBalanca, top: 316, width: 460, height: 34}} />
          <Img src={staticFile(OBJETO_SRC)} style={{position: 'absolute', left: 0, top: 0, width: 600, height: 346, objectFit: 'contain'}} />
        </div>
        {/* Card limpo: apenas rótulo curto, número enorme e 1 frase curta (textos já existentes no vídeo) */}
        <div
          style={{
            position: 'absolute',
            left: 56,
            top: 522,
            width: 848,
            height: 253,
            boxSizing: 'border-box',
            padding: '24px 44px',
            borderRadius: 20,
            backgroundColor: '#FFFFFF',
            border: '1px solid rgba(21,21,21,0.12)',
            boxShadow: '0 24px 48px rgba(21,21,21,0.14), 0 8px 20px rgba(21,21,21,0.08)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
          }}
        >
          <div style={{position: 'absolute', left: 0, top: 0, width: 848, height: 7, backgroundColor: VERMELHO_VIVO}} />
          <div style={{fontSize: 25, fontWeight: 800, letterSpacing: 4, color: '#151515', fontFamily: FONTE_TEXTO}}>SEM TARAR</div>
          <div style={{marginTop: 8, fontFamily: FONTE_GANCHO, fontSize: 142, lineHeight: 1, color: VERMELHO_VIVO}}>±50g</div>
          <div style={{marginTop: 6, fontSize: 29, fontWeight: 600, color: 'rgba(21,21,21,0.64)', fontFamily: FONTE_TEXTO}}>chutando o peso no olho</div>
        </div>
      </div>

      {/* Régua divisória 800-900: progresso 10px no gradiente azul/verde do canal */}
      <div style={{position: 'absolute', left: 0, top: 800, width: 1080, height: 100, overflow: 'hidden'}}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 1080,
            height: 100,
            background: 'linear-gradient(180deg, #EFEEE8 0%, #E3E0D6 100%)',
            borderTop: '1px solid rgba(21,21,21,0.18)',
            boxShadow: '0 10px 24px rgba(21,21,21,0.10)',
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
                backgroundColor: 'rgba(21,21,21,0.35)',
              }}
            />
          ))}
          <div style={{position: 'absolute', left: 56, top: 30, width: 864, height: 10, borderRadius: 5, backgroundColor: 'rgba(21,21,21,0.14)'}} />
          <div
            style={{
              position: 'absolute',
              left: 56,
              top: 30,
              width: 864 * progresso,
              height: 10,
              borderRadius: 5,
              background: GRADIENTE_CANAL,
            }}
          />
        </div>
      </div>

      {/* Parte de baixo EXATAMENTE igual à atual: take 900-1920 intocado + pílula na Safe Zone */}
      <div style={{position: 'absolute', left: 0, top: 900, width: 1080, height: 1020, backgroundColor: '#000000', overflow: 'hidden'}}>
        <Loop durationInFrames={113}>
          <OffthreadVideo src={staticFile(TAKE_SRC)} muted style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 35%'}} />
        </Loop>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 70, background: 'linear-gradient(180deg, rgba(0,0,0,0.28), rgba(0,0,0,0))'}} />
      </div>
      {/* RAIO-X centrado exatamente na junção (topo do take, y=900), conectando régua e vídeo */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 900,
          transform: 'translate(-50%, -50%)',
          zIndex: 5,
          padding: '9px 44px',
          borderRadius: 999,
          backgroundColor: GRAFITE,
          border: `2px solid ${AZUL_CANAL}`,
          boxShadow: `0 0 0 1px ${VERDE_VIVO}, 0 10px 24px rgba(21,21,21,0.30)`,
          color: CREME,
          fontSize: 29,
          fontWeight: 800,
          letterSpacing: 5,
          whiteSpace: 'nowrap',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <span style={{width: 11, height: 11, borderRadius: '50%', backgroundColor: VERDE_CLARO, flexShrink: 0}} />
        <span style={{marginRight: -5}}>RAIO-X</span>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 40,
          top: 1480,
          width: 1080 - 40 - 160,
          height: 1540 - 1480,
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
              color: '#16181D',
            }}
          >
            <span style={{width: 11, height: 11, borderRadius: 6, backgroundColor: VERMELHO_VIVO, display: 'inline-block'}} />
            TESTE NA BANCADA
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const MotorVendasDesignCheck: React.FC = () => {
  const frame = useCurrentFrame();
  // frame <76: abertura (gancho); frame >=76: card — mesmos marcos da composição original, só para os 2 stills.
  return frame < 76 ? <TelaGancho /> : <TelaCard frame={frame} />;
};
