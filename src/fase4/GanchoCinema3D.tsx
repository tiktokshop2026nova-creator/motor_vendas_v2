import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {cicloFrame, clampOpt} from '../tokens';
import type {GanchoOuroFrames} from './GanchoOuro';

/** Corte seco: o −50% segura até aqui antes de revelar a janela de dados. */
export const GANCHO_FIM_4B = 112;

const VERMELHO = '#E11D48';
const AZUL = '#1D4EFF';
const BRANCO = '#F8FAFF';
const FONTE = "'Inter', 'Montserrat', 'Segoe UI', Arial, sans-serif";

const normalizar = (texto: string): string =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export interface GanchoCinema3DProps {
  frames: GanchoOuroFrames;
  titulo: string;
}

/**
 * Gancho da Fase 4B — explosão tipográfica direta sobre o palco escuro,
 * sem card branco. A barra SABOTANDO sai 4 frames antes do impacto −50%
 * (sem cruzamento) e o número segura com folga até o corte seco.
 */
export const GanchoCinema3D: React.FC<GanchoCinema3DProps> = ({frames, titulo}) => {
  const frame = useCurrentFrame();
  if (frame >= GANCHO_FIM_4B) return null;

  const badgeOp = interpolate(frame, [frames.erro, frames.erro + 3], [0, 1], clampOpt);
  const badgeEscala = interpolate(frame, [frames.erro, frames.erro + 4], [0.7, 1], {
    ...clampOpt,
    easing: Easing.out(Easing.cubic),
  });
  const sublinhado = interpolate(
    frame,
    [frames.silencioso, frames.silencioso + 5],
    [0, 1],
    clampOpt,
  );

  // A barra some em frames.metade - 4 — quatro frames antes do carimbo.
  const barraOp = interpolate(
    frame,
    [frames.metade - 8, frames.metade - 4],
    [1, 0],
    clampOpt,
  );
  const progresso = frame < frames.sabotando - 1
    ? 0
    : interpolate(frame, [frames.sabotando - 1, frames.sabotando + 9], [0.12, 1], clampOpt);
  const segmentos = Math.ceil(progresso * 14 * 0.72);

  const idadeImpacto = frame - frames.metade;
  const shake = idadeImpacto >= 0 && idadeImpacto <= 6
    ? interpolate(idadeImpacto, [0, 1, 2, 3, 4, 5, 6], [0, -3, 2.6, -2, 1.4, -0.8, 0], clampOpt)
    : 0;
  const carimboEscala = idadeImpacto >= 0
    ? interpolate(idadeImpacto, [0, 4], [1.36, 1], {
        ...clampOpt,
        easing: Easing.out(Easing.cubic),
      })
    : 1;
  const carimboOp = interpolate(frame, [frames.metade - 2, frames.metade], [0, 1], clampOpt);
  const halo = interpolate(cicloFrame(frame, 54), [0, 0.5, 1], [0.1, 0.26, 0.1], clampOpt);

  const palavras = titulo.trim().split(/\s+/);
  const indiceErro = palavras.findIndex((p) => normalizar(p) === 'erro');
  const indiceSilencioso = palavras.findIndex((p) => normalizar(p) === 'silencioso');

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: 1080,
        height: 800,
        overflow: 'hidden',
        pointerEvents: 'none',
        background: 'linear-gradient(158deg, rgba(11,18,32,0.95) 0%, rgba(17,28,51,0.91) 60%, rgba(7,13,27,0.94) 100%)',
        transform: `translate(${shake}px, ${shake * 0.6}px)`,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: -40,
          background: `radial-gradient(circle at 62% 46%, ${VERMELHO}${Math.round(halo * 255).toString(16).padStart(2, '0')} 0%, transparent 64%)`,
        }}
      />

      <div
        style={{
          position: 'absolute',
          left: 176,
          top: 166,
          color: VERMELHO,
          fontFamily: FONTE,
          fontSize: 20,
          fontWeight: 900,
          letterSpacing: 4,
        }}
      >
        ALERTA REAL
      </div>

      <div
        style={{
          position: 'absolute',
          right: 168,
          top: 156,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '9px 18px',
          borderRadius: 999,
          backgroundColor: VERMELHO,
          color: '#FFFFFF',
          fontFamily: FONTE,
          fontSize: 16,
          fontWeight: 900,
          letterSpacing: 1.6,
          opacity: badgeOp,
          transform: `scale(${badgeEscala})`,
        }}
      >
        <span style={{fontSize: 19}}>⚠</span> ATENÇÃO
      </div>

      {/* Tipografia gigante direto no palco — nenhum card informativo. */}
      <div
        style={{
          position: 'absolute',
          left: 148,
          right: 148,
          top: 224,
          textAlign: 'center',
          color: BRANCO,
          fontFamily: FONTE,
          fontSize: 84,
          fontWeight: 900,
          lineHeight: 1.02,
          letterSpacing: -3,
          textTransform: 'uppercase',
          textShadow: '0 12px 34px rgba(3,8,20,0.6)',
        }}
      >
        {palavras.map((palavra, i) => {
          const destaque =
            (i === indiceErro && frame >= frames.erro) ||
            (i === indiceSilencioso && frame >= frames.silencioso);
          return (
            <span
              key={`gancho3d-palavra-${i}`}
              style={{
                color: destaque ? VERMELHO : BRANCO,
                textShadow: destaque ? `0 0 28px ${VERMELHO}88` : 'none',
                borderBottom:
                  i === indiceSilencioso
                    ? `${Math.round(5 * sublinhado)}px solid ${VERMELHO}`
                    : i === indiceErro
                      ? '5px solid #F59E0B'
                      : 'none',
                paddingBottom: destaque ? 4 : 0,
                marginLeft: i === 0 ? 0 : 18,
              }}
            >
              {palavra}
            </span>
          );
        })}
      </div>

      {/* Barra SABOTANDO com saída antecipada em 4 frames. */}
      <div
        style={{
          position: 'absolute',
          left: 176,
          right: 176,
          top: 350,
          opacity: barraOp,
        }}
      >
        <div
          style={{
            color: AZUL,
            fontFamily: FONTE,
            fontSize: 21,
            fontWeight: 900,
            letterSpacing: 3,
            marginBottom: 10,
          }}
        >
          SABOTANDO · {Math.round(progresso * 72)}%
        </div>
        <div style={{display: 'flex', gap: 6}}>
          {Array.from({length: 14}, (_, i) => (
            <div
              key={`sab3d-${i}`}
              style={{
                flex: 1,
                height: 20,
                borderRadius: 5,
                backgroundColor: i < segmentos ? VERMELHO : 'rgba(255,255,255,0.14)',
                boxShadow: i < segmentos ? `0 0 12px ${VERMELHO}88` : 'none',
              }}
            />
          ))}
        </div>
      </div>

      {/* Golpe −50%: entra no frame da palavra "metade" e segura até o corte. */}
      <div
        style={{
          position: 'absolute',
          right: 132,
          top: 404,
          color: VERMELHO,
          fontFamily: FONTE,
          fontSize: 148,
          fontWeight: 900,
          letterSpacing: -8,
          lineHeight: 1,
          opacity: carimboOp,
          transform: `rotate(-9deg) scale(${carimboEscala})`,
          textShadow: `0 14px 36px ${VERMELHO}88`,
        }}
      >
        −50%
      </div>
      <div
        style={{
          position: 'absolute',
          left: 176,
          right: 420,
          top: 432,
          color: BRANCO,
          fontFamily: FONTE,
          fontSize: 26,
          fontWeight: 900,
          letterSpacing: 2,
          textTransform: 'uppercase',
          opacity: carimboOp * 0.9,
        }}
      >
        METADE PERDIDA
      </div>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 3,
          background: `linear-gradient(90deg, transparent, ${VERMELHO}, ${AZUL}, transparent)`,
          opacity: 0.6,
          transform: `translateY(${cicloFrame(frame, 90) * 2}px)`,
        }}
      />
    </div>
  );
};
