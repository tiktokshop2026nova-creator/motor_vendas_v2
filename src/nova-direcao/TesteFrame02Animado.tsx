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

// Teste de validacao — clone animado do Frame 02 do gabarito (4s, 120 frames).

const FONTE_TITULO = "'Anton', 'Arial Narrow', Impact, sans-serif";
const FONTE_TEXTO = "'Inter', 'Segoe UI', Arial, sans-serif";

const COR = {
  base: '#F5F4F0',
  borda: 'rgba(20,20,20,0.06)',
  grafite: '#23272F',
  cinza: '#64748B',
  azul: '#2563EB',
  verde: '#16A34A',
  verdePonto: '#22C55E',
  ambar: '#F59E0B',
  vermelho: '#D92D20',
  escuro: '#111418',
} as const;

const PRATO_SRC = 'storyboard_v3/prato_arroz.png';
const TAKE_SRC = 'pilotos/01_balanca/takes/01_gancho.mp4';
const ASP_PRATO = 658 / 653;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const FontesTeste: React.FC = () => (
  <style>
    {`@font-face {font-family: 'Anton'; src: url('${staticFile('fonts/Anton.ttf')}') format('truetype'); font-weight: 400;}` +
      `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-Regular.ttf')}') format('truetype'); font-weight: 400;}` +
      `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-SemiBold.ttf')}') format('truetype'); font-weight: 600;}` +
      `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-ExtraBold.ttf')}') format('truetype'); font-weight: 800;}`}
  </style>
);

const MedidorTeste: React.FC<{frame: number}> = ({frame}) => {
  const corrida = interpolate(frame, [48, 72], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const marcadorPct = 0.38 + (0.93 - 0.38) * corrida;
  const corMarcador = interpolateColors(corrida, [0, 1], ['#27272A', COR.vermelho]);
  const opacidade200 = interpolate(frame, [62, 74], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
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
        <div
          style={{
            position: 'absolute',
            left: 10,
            right: 10,
            top: 2,
            height: 2,
            borderRadius: 1,
            background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.65) 18%, rgba(255,255,255,0.65) 82%, rgba(255,255,255,0) 100%)',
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
            color: corrida < 0.15 ? COR.verde : COR.cinza,
            whiteSpace: 'nowrap',
          }}
        >
          100g
        </span>
        <span
          style={{
            position: 'absolute',
            left: `${marcadorPct * 100}%`,
            transform: `translateX(-50%) translateY(${interpolate(frame, [62, 74], [5, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}px)`,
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

const CartaoTeste: React.FC<{frame: number}> = ({frame}) => {
  const entrada = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const tituloInicialOp = interpolate(frame, [48, 56], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const tituloFinalOp = interpolate(frame, [54, 64], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const tituloFinalY = interpolate(frame, [54, 64], [12, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const legendaInicialOp = interpolate(frame, [48, 56], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const legendaFinalOp = interpolate(frame, [54, 62], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'absolute',
        left: 64,
        top: 182,
        width: 520,
        height: 342,
        zIndex: 2,
        backgroundColor: '#FFFFFF',
        border: '1px solid rgba(20,20,20,0.06)',
        borderRadius: 24,
        boxShadow: '0 8px 16px rgba(15,23,42,0.07), 0 22px 44px rgba(15,23,42,0.12), 0 2px 5px rgba(15,23,42,0.06)',
        boxSizing: 'border-box',
        padding: '38px 42px 36px',
        opacity: entrada,
        transform: `translateX(${(1 - entrada) * -36}px)`,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{position: 'relative', height: 76}}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            fontFamily: FONTE_TITULO,
            fontSize: 62,
            lineHeight: 1,
            color: COR.grafite,
            whiteSpace: 'nowrap',
            opacity: tituloInicialOp,
            transform: `translateY(${interpolate(frame, [48, 58], [0, -10], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}px)`,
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
            fontSize: 64,
            lineHeight: 1,
            color: COR.vermelho,
            whiteSpace: 'nowrap',
            opacity: tituloFinalOp,
            transform: `translateY(${tituloFinalY}px)`,
          }}
        >
          QUASE O DOBRO
        </div>
      </div>
      <div style={{position: 'relative', height: 34, marginTop: 10}}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            fontFamily: FONTE_TEXTO,
            fontSize: 23,
            fontWeight: 600,
            color: COR.cinza,
            whiteSpace: 'nowrap',
            opacity: legendaInicialOp,
          }}
        >
          NO OLHO: 100g  •  ZONA VERDE
        </div>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            fontFamily: FONTE_TEXTO,
            fontSize: 23,
            fontWeight: 700,
            color: COR.grafite,
            whiteSpace: 'nowrap',
            opacity: legendaFinalOp,
          }}
        >
          NO OLHO: 100g  •  NO PRATO: ~200g
        </div>
      </div>
      <div style={{marginTop: 40}}>
        <MedidorTeste frame={frame} />
      </div>
    </div>
  );
};

const PratoTeste: React.FC<{frame: number}> = ({frame}) => {
  const entrada = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const escalaPrato = interpolate(frame, [0, 18, 48, 78, 120], [0.97, 1.0, 1.03, 1.03, 1.03], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const seloEntrada = interpolate(frame, [70, 76], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const escalaSelo = 0.86 + 0.14 * seloEntrada;
  const width = 360;
  const height = Math.round(width / ASP_PRATO);
  return (
    <div
      style={{
        position: 'absolute',
        left: 614,
        top: 208,
        width,
        height,
        zIndex: 1,
        opacity: entrada,
        transform: `translateY(${(1 - entrada) * 16}px) scale(${escalaPrato})`,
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
        }}
      />
      <Img src={staticFile(PRATO_SRC)} style={{position: 'absolute', left: 0, top: 0, width, height, objectFit: 'contain'}} />
      <div
        style={{
          position: 'absolute',
          right: -14,
          top: -26,
          zIndex: 3,
          padding: '11px 24px 13px',
          borderRadius: 999,
          backgroundColor: COR.vermelho,
          color: '#FFFFFF',
          fontFamily: FONTE_TITULO,
          fontSize: 40,
          lineHeight: 1,
          boxShadow: '0 14px 30px rgba(217,45,32,0.38)',
          opacity: seloEntrada,
          transform: `scale(${escalaSelo})`,
          transformOrigin: '50% 50%',
          whiteSpace: 'nowrap',
        }}
      >
        +100%
      </div>
    </div>
  );
};

const DivisoriaTeste: React.FC<{frame: number}> = ({frame}) => {
  const progresso = interpolate(frame, [0, 18, 48, 120], [0.14, 0.18, 0.24, 0.3], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const larguraTrilho = 1080 - 56 - 280;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 810,
        width: 1080,
        height: 90,
        zIndex: 4,
        backgroundColor: COR.escuro,
        borderTop: '1px solid rgba(255,255,255,0.10)',
        boxShadow: '0 -12px 28px rgba(15,23,42,0.16)',
        overflow: 'hidden',
      }}
    >
      {Array.from({length: 27}, (_, i) => (
        <div
          key={`t02-divtick-${i}`}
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
      <div style={{position: 'absolute', left: 56, top: 39, width: larguraTrilho, height: 12, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.14)'}} />
      <div
        style={{
          position: 'absolute',
          left: 56,
          top: 39,
          width: larguraTrilho * clamp01(progresso),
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
          boxShadow: '0 10px 22px rgba(0,0,0,0.38)',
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
        <span style={{width: 10, height: 10, borderRadius: 5, backgroundColor: COR.verdePonto, flexShrink: 0}} />
        RAIO-X
      </div>
    </div>
  );
};

export const TesteFrame02Animado: React.FC = () => {
  const frame = useCurrentFrame();
  void clamp01;
  return (
    <AbsoluteFill style={{backgroundColor: COR.base, overflow: 'hidden', fontFamily: FONTE_TEXTO}}>
      <FontesTeste />
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 810, overflow: 'hidden'}}>
        <PalcoClaroVivo3D frame={frame} width={1080} height={810} />
        <CartaoTeste frame={frame} />
        <PratoTeste frame={frame} />
      </div>
      <DivisoriaTeste frame={frame} />
      <div style={{position: 'absolute', left: 0, top: 900, width: 1080, height: 1020, backgroundColor: '#000000', overflow: 'hidden'}}>
        <Loop durationInFrames={113}>
          <OffthreadVideo
            src={staticFile(TAKE_SRC)}
            muted
            style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 35%'}}
          />
        </Loop>
      </div>
      <Sequence from={48} durationInFrames={18}>
        <Audio src={staticFile('nova-direcao/sfx_clique_mecanico.mp3')} volume={0.32} />
      </Sequence>
      <Sequence from={72} durationInFrames={18}>
        <Audio src={staticFile('nova-direcao/sfx_baque_seco.mp3')} volume={0.38} />
      </Sequence>
    </AbsoluteFill>
  );
};
