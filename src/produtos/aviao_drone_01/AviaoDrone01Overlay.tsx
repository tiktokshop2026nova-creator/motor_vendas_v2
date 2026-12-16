import React from 'react';
import {loadFont as loadAntonAviaoDrone} from '@remotion/google-fonts/Anton';
import {AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {
  MOVIMENTOS_V6_PRESETS,
  calcularChegadaLateral,
  calcularChegadaVertical,
  calcularFlutuacao,
} from '../../presets/movimentos';
import {
  AVIAO_DRONE_01_BEATS,
  RAIO_X_AVIAO_DRONE_01,
  type AviaoDrone01Beat,
} from './dados';

const {fontFamily: AVIAO_DRONE_ANTON} = loadAntonAviaoDrone('normal', {
  weights: ['400'],
  subsets: ['latin'],
});
const FONT_ANTON_AVIAO_DRONE = `'${AVIAO_DRONE_ANTON}', 'Arial Narrow', Impact, sans-serif`;
const FONT_INTER_AVIAO_DRONE = "'Inter', 'Segoe UI', Arial, sans-serif";
const CLAMP_AVIAO_DRONE = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const CAIXA_VERMELHA_AVIAO_DRONE = {
  gradiente: 'linear-gradient(180deg, #FF5252 0%, #EF4444 50%, #DC2626 100%)',
  contorno: '#450A0A',
  sombraTexto: '0 5px 0 #450A0A, 0 10px 18px rgba(0, 0, 0, 0.45)',
  sombraCaixa:
    '0 8px 0 #7F1D1D, 0 18px 34px rgba(15, 23, 42, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.44)',
} as const;

/** Texto branco contornado (palco escuro), mesmo recurso do chassi/projetor. */
const TextoContornadoAviaoDrone: React.FC<{texto: string; fontSize: number}> = ({texto, fontSize}) => {
  const strokePx = Math.max(7, Math.round(fontSize * 0.095));
  return (
    <span
      style={{
        position: 'relative',
        display: 'inline-block',
        whiteSpace: 'nowrap',
        fontFamily: FONT_ANTON_AVIAO_DRONE,
        fontWeight: 400,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          WebkitTextStroke: `${strokePx}px #050811`,
          color: 'transparent',
          textShadow: '0 6px 0 #03060E, 0 16px 26px rgba(0, 0, 0, 0.72)',
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        {texto}
      </span>
      <span
        style={{
          position: 'relative',
          backgroundImage: 'linear-gradient(180deg, #FFFFFF 0%, #F1F5F9 100%)',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}
      >
        {texto}
      </span>
    </span>
  );
};

const TituloAviaoDrone: React.FC<{texto: string; fontSize: number; escuro: boolean}> = ({texto, fontSize, escuro}) => {
  if (escuro) {
    return <TextoContornadoAviaoDrone texto={texto} fontSize={fontSize} />;
  }
  return (
    <span
      style={{
        display: 'inline-block',
        whiteSpace: 'nowrap',
        fontFamily: FONT_ANTON_AVIAO_DRONE,
        fontWeight: 400,
        lineHeight: 1.08,
        color: '#0F172A',
        textShadow: '0 4px 12px rgba(15, 23, 42, 0.12)',
      }}
    >
      {texto}
    </span>
  );
};

const CaixaDestaqueAviaoDrone: React.FC<{texto: string; fontSize: number}> = ({texto, fontSize}) => {
  const tok = CAIXA_VERMELHA_AVIAO_DRONE;
  return (
    <span
      style={{
        display: 'inline-block',
        whiteSpace: 'nowrap',
        fontFamily: FONT_ANTON_AVIAO_DRONE,
        fontWeight: 400,
        lineHeight: 1.08,
        fontSize,
        color: '#FFFFFF',
        backgroundImage: tok.gradiente,
        borderRadius: 12,
        padding: '2px 20px 8px',
        textShadow: tok.sombraTexto,
        boxShadow: tok.sombraCaixa,
        WebkitTextStroke: `1px ${tok.contorno}`,
      }}
    >
      {texto}
    </span>
  );
};

const alturaCaixaObjetoAviaoDrone = (beat: AviaoDrone01Beat): number => {
  switch (beat.objetoAnim) {
    case 'pulso':
    case 'carimbo':
      return 430;
    case 'subida':
    case 'flexao':
      return 340;
    case 'rotores':
      return 400;
    default:
      return 386;
  }
};

const larguraCaixaObjetoAviaoDrone = (beat: AviaoDrone01Beat): number => {
  switch (beat.objetoAnim) {
    case 'rotores':
    case 'flexao':
      return 700;
    case 'pressao':
      return 620;
    case 'giro':
      return 560;
    case 'subida':
      return 440;
    default:
      return 540;
  }
};

const springAviaoDroneAscende = (frame: number, inicio: number, fps: number): number =>
  frame < inicio ? 0 : spring({frame: frame - inicio, fps, config: {damping: 14, stiffness: 190, mass: 0.8}});

const CenaVisualAviaoDrone: React.FC<{
  beat: AviaoDrone01Beat;
  indice: number;
  frame: number;
  fps: number;
}> = ({beat, indice, frame, fps}) => {
  const presets = MOVIMENTOS_V6_PRESETS;
  const local = Math.max(0, frame - beat.inicio);
  const escuro = beat.palco === 'escuro';
  const marco = beat.destaqueFrame;
  const idadeMarco = frame - marco;

  const t1 = calcularChegadaVertical(frame, beat.linha1Frame, presets.chegadaVerticalQueda);
  const tPref =
    indice % 2 === 0
      ? calcularChegadaLateral(frame, beat.linha2Frame, presets.chegadaLateralSuave)
      : calcularChegadaLateral(frame, beat.linha2Frame, presets.chegadaLateralDireitaCurta);
  const tDest = calcularChegadaLateral(frame, beat.destaqueFrame, presets.chegadaImpactoBateDireita);
  const sufixoOp =
    beat.sufixoFrame !== undefined
      ? interpolate(frame, [beat.sufixoFrame, beat.sufixoFrame + 5], [0, 1], CLAMP_AVIAO_DRONE)
      : 0;

  // Objeto (beats 02-08): entrada spring + movimento específico por beat.
  const spObj =
    beat.objetoFrame < 9000
      ? spring({frame: Math.max(0, frame - beat.objetoFrame), fps, config: {damping: 14, stiffness: 260, mass: 0.62}})
      : 0;
  const opObj = interpolate(frame, [beat.objetoFrame, beat.objetoFrame + 4], [0, 1], CLAMP_AVIAO_DRONE);
  const pulsoMarco =
    idadeMarco >= 0
      ? spring({frame: idadeMarco, fps, config: {damping: 11, stiffness: 240, mass: 0.6}})
      : 0;
  let objTranslateX = 0;
  let objTranslateY = calcularFlutuacao(frame, beat.inicio, 0.11, 4);
  let objScale = interpolate(spObj, [0, 1], [0.84, 1], CLAMP_AVIAO_DRONE);
  let objScaleX = 1;
  let objScaleY = 1;
  let objRotateX = 0;
  let objRotateY = 0;
  let objRotateZ = 0;
  const punchMarco = (amp: number): number =>
    idadeMarco >= 0 ? 1 + Math.sin(Math.min(1, pulsoMarco) * Math.PI) * amp : 1;

  switch (beat.objetoAnim) {
    case 'pulso': {
      objScale *= punchMarco(0.07);
      objTranslateY = calcularFlutuacao(frame, beat.inicio, 0.12, 3);
      break;
    }
    case 'carimbo': {
      objTranslateX = interpolate(local, [0, 6, 9], [-150, 14, 0], {...CLAMP_AVIAO_DRONE, easing: Easing.out(Easing.cubic)});
      objScale = interpolate(local, [0, 6, 9], [1.24, 1.05, 1], CLAMP_AVIAO_DRONE) * punchMarco(0.04);
      objRotateY = interpolate(local, [0, 9], [-13, 0], {...CLAMP_AVIAO_DRONE, easing: Easing.out(Easing.cubic)});
      objRotateX = interpolate(local, [0, 9], [5, 0], {...CLAMP_AVIAO_DRONE, easing: Easing.out(Easing.cubic)});
      objTranslateY = calcularFlutuacao(frame, beat.inicio, 0.09, 2.5);
      break;
    }
    case 'subida': {
      const sobe = springAviaoDroneAscende(frame, marco, fps);
      objTranslateY =
        interpolate(spObj, [0, 1], [36, 0], CLAMP_AVIAO_DRONE) +
        interpolate(sobe, [0, 1], [114, 40], CLAMP_AVIAO_DRONE) +
        calcularFlutuacao(frame, beat.inicio, 0.1, 3.5);
      objScale *= punchMarco(0.04);
      break;
    }
    case 'rotores': {
      objRotateZ = Math.sin(local * 0.09) * 5;
      objScale *= punchMarco(0.05);
      objTranslateY = calcularFlutuacao(frame, beat.inicio, 0.12, 4);
      break;
    }
    case 'pressao': {
      if (idadeMarco >= 0 && idadeMarco < 14) {
        const press = Math.sin((idadeMarco / 14) * Math.PI);
        objScaleY = 1 - press * 0.12;
        objScaleX = 1 + press * 0.05;
        objTranslateY += press * 16;
      }
      objTranslateY += calcularFlutuacao(frame, beat.inicio, 0.08, 2);
      break;
    }
    case 'giro': {
      if (idadeMarco >= 0 && idadeMarco < 24) {
        objRotateY = interpolate(idadeMarco, [0, 24], [0, 360], {...CLAMP_AVIAO_DRONE, easing: Easing.inOut(Easing.cubic)});
      }
      objScale *= punchMarco(0.03);
      objTranslateY = calcularFlutuacao(frame, beat.inicio, 0.11, 4);
      break;
    }
    case 'flexao': {
      if (idadeMarco >= 0 && idadeMarco < 16) {
        objScaleX = interpolate(idadeMarco, [0, 5, 10, 16], [1.12, 0.92, 1.05, 1], CLAMP_AVIAO_DRONE);
        objScaleY = interpolate(idadeMarco, [0, 5, 10, 16], [0.94, 1.07, 0.98, 1], CLAMP_AVIAO_DRONE);
      }
      objTranslateY = 24 + calcularFlutuacao(frame, beat.inicio, 0.1, 3.5);
      break;
    }
    default:
      break;
  }

  const pulsoLoop = 0.5 + 0.5 * Math.sin(local * 0.24);
  const seloDelay = 6;
  const spSelo = spring({frame: Math.max(0, local - seloDelay), fps, config: {damping: 15, stiffness: 260, mass: 0.6}});
  const seloY = interpolate(spSelo, [0, 1], [24, 0], CLAMP_AVIAO_DRONE);
  const seloOp = interpolate(local, [seloDelay, seloDelay + 5], [0, 1], CLAMP_AVIAO_DRONE);
  const idadeSeloGancho = beat.seloFrame !== undefined ? frame - beat.seloFrame : -1;
  const spSeloGancho =
    idadeSeloGancho >= 0
      ? spring({frame: idadeSeloGancho, fps, config: {damping: 11, stiffness: 250, mass: 0.7}})
      : 0;
  const flourishOp =
    idadeSeloGancho >= 0 ? interpolate(idadeSeloGancho, [0, 3, 8, 12], [0, 1, 0.9, 0], CLAMP_AVIAO_DRONE) : 0;

  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 932}}>
      {/* Card da metade superior (mesmo recurso do projetor). */}
      <div
        style={{
          position: 'absolute',
          left: 48,
          top: 192,
          width: 872,
          height: 716,
          borderRadius: 32,
          backgroundColor: escuro ? 'transparent' : '#F5F4F0',
          border: `1.5px solid ${escuro ? 'rgba(255, 255, 255, 0.16)' : 'rgba(15, 23, 42, 0.10)'}`,
          boxShadow: escuro ? 'none' : 'inset 0 1px 0 rgba(255, 255, 255, 0.75)',
          pointerEvents: 'none',
        }}
      />
      {/* Headlines na Safe Zone (x 48..920 a partir do card; título em bloco 760px). */}
      <div
        style={{
          position: 'absolute',
          left: 160,
          width: 760,
          top: 232,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8,
          fontFamily: FONT_ANTON_AVIAO_DRONE,
          lineHeight: 1.02,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 18,
            fontSize: beat.fonteLinha1,
            opacity: beat.inicio === 0 && frame < 4 ? Math.max(0.88, t1.opacity) : t1.opacity,
            transform: `translateY(${t1.y}px) scale(${t1.scale})`,
            transformOrigin: '50% 50%',
          }}
        >
          <TituloAviaoDrone texto={beat.linha1} fontSize={beat.fonteLinha1} escuro={escuro} />
          {beat.destaqueNaLinha1 ? (
            <div
              style={{
                opacity: tDest.opacity,
                transform: `translateX(${tDest.x}px) scale(${tDest.scale})`,
                transformOrigin: '50% 50%',
              }}
            >
              <CaixaDestaqueAviaoDrone texto={beat.destaque} fontSize={beat.fonteLinha1} />
            </div>
          ) : null}
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 18,
            fontSize: beat.fonteLinha2,
          }}
        >
          {beat.linha2Prefixo ? (
            <div
              style={{
                opacity: tPref.opacity,
                transform: `translate3d(${tPref.x}px, 0, 0) scale(${tPref.scale})`,
              }}
            >
              <TituloAviaoDrone texto={beat.linha2Prefixo} fontSize={beat.fonteLinha2} escuro={escuro} />
            </div>
          ) : null}
          {!beat.destaqueNaLinha1 && beat.destaque ? (
            <div
              style={{
                opacity: tDest.opacity,
                transform: `translateX(${tDest.x}px) scale(${tDest.scale})`,
                transformOrigin: '50% 50%',
              }}
            >
              <CaixaDestaqueAviaoDrone texto={beat.destaque} fontSize={beat.fonteLinha2} />
            </div>
          ) : null}
          {beat.sufixoLinha2 ? (
            <div style={{opacity: sufixoOp}}>
              <TituloAviaoDrone texto={beat.sufixoLinha2} fontSize={beat.fonteLinha2} escuro={escuro} />
            </div>
          ) : null}
        </div>
      </div>

      {/* Palco central do objeto (beats 02-08) ou pílula do gancho (beat 01). */}
      <div
        style={{
          position: 'absolute',
          left: 540,
          top: 616,
          width: 780,
          height: 400,
          transform: 'translate(-50%, -50%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            position: 'absolute',
            width: 620,
            height: 360,
            borderRadius: '50%',
            opacity: (beat.objetoSrc ? opObj : spSeloGancho) * (escuro ? 0.34 : 0.2),
            background: `radial-gradient(ellipse at center, ${beat.corDestaqueObjeto}55 0%, ${beat.corDestaqueObjeto}14 55%, transparent 76%)`,
            transform: `scale(${0.96 + pulsoLoop * 0.06})`,
            pointerEvents: 'none',
          }}
        />
        {beat.objetoAnim === 'rotores' || beat.objetoAnim === 'giro' ? (
          <svg
            width={640}
            height={400}
            viewBox="0 0 640 400"
            style={{position: 'absolute', opacity: opObj * (0.5 + pulsoLoop * 0.3), pointerEvents: 'none'}}
          >
            <g transform={`rotate(${(frame * 0.42) % 360} 320 200)`}>
              <circle cx={320} cy={200} r={168} fill="none" stroke={beat.corDestaqueObjeto} strokeWidth={2.5} strokeDasharray="20 14" opacity={0.75} />
            </g>
            <g transform={`rotate(${(-frame * 0.28) % 360} 320 200)`}>
              <circle cx={320} cy={200} r={196} fill="none" stroke={beat.corDestaqueObjeto} strokeWidth={2} strokeDasharray="8 18" opacity={0.5} />
            </g>
          </svg>
        ) : null}
        {beat.objetoAnim === 'pulso' || beat.objetoAnim === 'pressao' ? (
          <div
            style={{
              position: 'absolute',
              width: 560,
              height: 386,
              borderRadius: 28,
              border: `2.5px dashed ${beat.corDestaqueObjeto}`,
              opacity: opObj * (0.35 + pulsoLoop * 0.35),
              transform: `scale(${0.98 + pulsoLoop * 0.03})`,
              pointerEvents: 'none',
            }}
          />
        ) : null}
        {beat.objetoAnim === 'flexao'
          ? [0, 6].map((stagger) => {
              const desdeOnda = idadeMarco - stagger;
              if (desdeOnda < 0 || desdeOnda > 18) return null;
              const tOnda = desdeOnda / 18;
              return (
                <div
                  key={`onda-espuma-${stagger}`}
                  style={{
                    position: 'absolute',
                    width: 620,
                    height: 300,
                    borderRadius: '50%',
                    border: `3px solid ${beat.corDestaqueObjeto}`,
                    opacity: 0.7 * (1 - tOnda),
                    transform: `translate(0, 0) scale(${0.6 + tOnda * 0.55})`,
                    pointerEvents: 'none',
                  }}
                />
              );
            })
          : null}

        {beat.objetoSrc ? (
          <div
            style={{
              position: 'relative',
              width: larguraCaixaObjetoAviaoDrone(beat),
              height: alturaCaixaObjetoAviaoDrone(beat),
              opacity: opObj,
              transform: `translate3d(${objTranslateX}px, ${objTranslateY}px, 0) perspective(1000px) rotateX(${objRotateX.toFixed(2)}deg) rotateY(${objRotateY.toFixed(2)}deg) rotate(${objRotateZ.toFixed(2)}deg) scale(${objScaleX * objScale}, ${objScaleY * objScale})`,
              transformOrigin: '50% 50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Img
              src={staticFile(beat.objetoSrc)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                filter: escuro
                  ? 'drop-shadow(0 18px 28px rgba(0, 0, 0, 0.72))'
                  : 'drop-shadow(0 14px 22px rgba(15, 23, 42, 0.22))',
              }}
            />
          </div>
        ) : beat.seloTexto && idadeSeloGancho >= 0 ? (
          <>
            {flourishOp > 0.01 ? (
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  width: 230,
                  height: 230,
                  borderRadius: 24,
                  border: '3px solid rgba(251, 191, 36, 0.85)',
                  background:
                    'radial-gradient(circle at center, rgba(255, 255, 255, 0.18) 0%, rgba(251, 191, 36, 0.22) 45%, transparent 72%)',
                  opacity: flourishOp,
                  transform: `translate(-50%, -50%) rotate(45deg) scale(${interpolate(idadeSeloGancho, [0, 8, 12], [0.45, 1.15, 1.35], CLAMP_AVIAO_DRONE).toFixed(3)})`,
                  pointerEvents: 'none',
                }}
              />
            ) : null}
            <div
              style={{
                transform: `scale(${interpolate(spSeloGancho, [0, 1], [0.5, 1 + 0.045 * Math.sin(Math.max(0, idadeSeloGancho) * 0.22)], CLAMP_AVIAO_DRONE)})`,
                opacity: interpolate(spSeloGancho, [0, 0.35], [0, 1], CLAMP_AVIAO_DRONE),
                background: 'linear-gradient(180deg, #FBBF24 0%, #F59E0B 55%, #D97706 100%)',
                borderRadius: 999,
                padding: '16px 44px 19px',
                boxShadow:
                  '0 0 0 3px rgba(251,191,36,0.35), 0 14px 34px rgba(217,119,6,0.45), inset 0 2px 0 rgba(255,255,255,0.55)',
              }}
            >
              <span
                style={{
                  fontFamily: FONT_ANTON_AVIAO_DRONE,
                  fontSize: 44,
                  lineHeight: 1,
                  letterSpacing: 2,
                  color: '#451A03',
                  whiteSpace: 'nowrap',
                }}
              >
                {beat.seloTexto}
              </span>
            </div>
          </>
        ) : null}
      </div>

      {/* Pílula inferior do beat (Safe Zone y 836..890) — beats 02-08. */}
      {beat.seloInferior ? (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 836,
            transform: `translate(-50%, ${seloY}px)`,
            opacity: seloOp,
            height: 54,
            padding: '0 28px',
            borderRadius: 999,
            backgroundColor: escuro ? 'rgba(18, 20, 23, 0.92)' : 'rgba(255, 255, 255, 0.94)',
            border: `2px solid ${beat.corDestaqueObjeto}`,
            boxShadow: escuro
              ? `0 10px 26px rgba(0, 0, 0, 0.58), 0 0 22px ${beat.corDestaqueObjeto}44`
              : '0 10px 24px rgba(15, 23, 42, 0.12)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            whiteSpace: 'nowrap',
          }}
        >
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              backgroundColor: beat.corDestaqueObjeto,
              boxShadow: `0 0 12px ${beat.corDestaqueObjeto}`,
              flexShrink: 0,
            }}
          />
          <span
            style={{
              fontFamily: FONT_INTER_AVIAO_DRONE,
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: 2,
              color: escuro ? '#FFFFFF' : '#0F172A',
              whiteSpace: 'nowrap',
            }}
          >
            {beat.seloInferior}
          </span>
        </div>
      ) : null}
    </div>
  );
};

export const AviaoDrone01Overlay: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const indice = AVIAO_DRONE_01_BEATS.findIndex((b) => frame >= b.inicio && frame < b.fim);
  const beat = indice >= 0 ? AVIAO_DRONE_01_BEATS[indice] : null;
  if (!beat || beat.objetoAnim === 'cta') return null;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 932, zIndex: 24, pointerEvents: 'none'}}>
      <CenaVisualAviaoDrone beat={beat} indice={indice} frame={frame} fps={fps} />
    </div>
  );
};

const EtiquetaRaioXAviaoDrone: React.FC<{
  texto: string;
  subtexto: string;
  left: number;
  top: number;
  frame: number;
  frameInicio: number;
  fps: number;
}> = ({texto, subtexto, left, top, frame, frameInicio, fps}) => {
  const entrada =
    frame >= frameInicio
      ? spring({frame: frame - frameInicio, fps, config: {damping: 13, stiffness: 220, mass: 0.75}})
      : 0;
  if (frame < frameInicio) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        transform: `translateY(${interpolate(entrada, [0, 1], [26, 0], CLAMP_AVIAO_DRONE)}px) scale(${interpolate(entrada, [0, 1], [0.8, 1], CLAMP_AVIAO_DRONE)})`,
        opacity: interpolate(entrada, [0, 0.35], [0, 1], CLAMP_AVIAO_DRONE),
        backgroundColor: 'rgba(4, 12, 24, 0.88)',
        border: '2px solid #22D3EE',
        borderRadius: 14,
        padding: '10px 20px 12px',
        boxShadow: '0 0 22px rgba(34, 211, 238, 0.45), 0 12px 28px rgba(0,0,0,0.5)',
        textAlign: 'left',
      }}
    >
      <div style={{fontFamily: FONT_ANTON_AVIAO_DRONE, fontSize: 34, lineHeight: 1.05, color: '#FFFFFF', letterSpacing: 1}}>
        {texto}
      </div>
      <div style={{fontFamily: FONT_INTER_AVIAO_DRONE, fontSize: 17, fontWeight: 700, letterSpacing: 3, color: '#67E8F9'}}>
        {subtexto}
      </div>
    </div>
  );
};

/** Ativação Raio-X exclusiva: foto de prova em tela cheia + grade técnica + scanner. */
export const RaioXAviaoDroneOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {inicio, fim, src, seloSuperior} = RAIO_X_AVIAO_DRONE_01;
  if (frame < inicio || frame >= fim) return null;
  const durSubida = 10;
  const durDescida = 10;
  const pIn = interpolate(frame, [inicio, inicio + durSubida], [0, 1], {...CLAMP_AVIAO_DRONE, easing: Easing.out(Easing.cubic)});
  const pOut = interpolate(frame, [fim - durDescida, fim], [1, 0], {...CLAMP_AVIAO_DRONE, easing: Easing.inOut(Easing.cubic)});
  const progresso = Math.min(pIn, pOut);
  const scannerY = interpolate(frame, [inicio + durSubida, fim - durDescida], [150, 1720], CLAMP_AVIAO_DRONE);
  const seloEntrada =
    frame >= inicio + 4
      ? spring({frame: frame - (inicio + 4), fps, config: {damping: 13, stiffness: 230, mass: 0.75}})
      : 0;
  return (
    <AbsoluteFill
      style={{
        zIndex: 30,
        backgroundColor: '#E9E6DF',
        clipPath: `inset(${((1 - progresso) * 100).toFixed(2)}% 0 0 0)`,
        overflow: 'hidden',
      }}
    >
      <Img
        src={staticFile(src)}
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'center 45%'}}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(34,211,238,0.16) 2px, transparent 2px), linear-gradient(90deg, rgba(34,211,238,0.16) 2px, transparent 2px)',
          backgroundSize: '60px 60px',
          backgroundColor: 'rgba(3, 10, 20, 0.18)',
        }}
      />
      <div style={{position: 'absolute', inset: 28, border: '2px solid rgba(34,211,238,0.55)', borderRadius: 24, pointerEvents: 'none'}} />
      {/* Feixe scanner horizontal varrendo a tela */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: scannerY,
          width: '100%',
          height: 54,
          background:
            'linear-gradient(180deg, rgba(34,211,238,0) 0%, rgba(56,189,248,0.14) 55%, rgba(103,232,249,0.30) 100%)',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            bottom: 0,
            width: '100%',
            height: 3,
            background: 'linear-gradient(90deg, rgba(34,211,238,0.5) 0%, #22D3EE 18%, #FFFFFF 50%, #22D3EE 82%, rgba(34,211,238,0.5) 100%)',
            boxShadow: '0 0 10px rgba(255,255,255,0.9), 0 0 22px rgba(34,211,238,0.85)',
          }}
        />
      </div>
      {frame >= inicio + 4 ? (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 236,
            transform: `translate(-50%, ${interpolate(seloEntrada, [0, 1], [20, 0], CLAMP_AVIAO_DRONE)}px)`,
            opacity: interpolate(seloEntrada, [0, 0.35], [0, 1], CLAMP_AVIAO_DRONE),
            backgroundColor: 'rgba(4, 12, 24, 0.88)',
            border: '2px solid #22D3EE',
            borderRadius: 999,
            padding: '12px 30px 14px',
            boxShadow: '0 0 24px rgba(34,211,238,0.5), 0 12px 28px rgba(0,0,0,0.5)',
            whiteSpace: 'nowrap',
          }}
        >
          <span style={{fontFamily: FONT_ANTON_AVIAO_DRONE, fontSize: 34, letterSpacing: 2, color: '#FFFFFF'}}>
            {seloSuperior}
          </span>
        </div>
      ) : null}
      <EtiquetaRaioXAviaoDrone texto="4 MOTORES" subtexto="DE DRONE" left={96} top={430} frame={frame} frameInicio={inicio + 12} fps={fps} />
      <EtiquetaRaioXAviaoDrone texto="PROVA REAL" subtexto="VISUAL DE CAÇA" left={600} top={1540} frame={frame} frameInicio={inicio + 20} fps={fps} />
    </AbsoluteFill>
  );
};
