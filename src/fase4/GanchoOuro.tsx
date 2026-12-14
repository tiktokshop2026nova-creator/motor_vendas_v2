import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {clampOpt} from '../tokens';

export interface GanchoOuroFrames {
  erro: number;
  silencioso: number;
  sabotando: number;
  metade: number;
}

export interface GanchoOuroProps {
  /** Frames exatos resolvidos de encontrarGatilhoPalavra (timestamps reais). */
  frames: GanchoOuroFrames;
  /** Título do beat 1 (ex.: "ERRO SILENCIOSO"). */
  titulo: string;
}

const VERMELHO = '#E11D48';
const AZUL = '#1D4EFF';
const TINTA = '#0F172A';
const FONTE = "'Inter', 'Montserrat', 'Segoe UI', Arial, sans-serif";

const normalizar = (texto: string): string =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/**
 * Fase 4 — Cena de Ouro: gancho de 0s a 3,5s com Impacto no Frame 0 e
 * coreografia palavra-a-palavra nos frames reais da locução. Tudo
 * determinístico (interpolate + Easing + clamp), sem blur e sem aleatoriedade.
 */
export const GanchoOuro: React.FC<GanchoOuroProps> = ({frames, titulo}) => {
  const frame = useCurrentFrame();

  // Presence imediata: o painel já nasce opaco no frame 0 (sem fade lento).
  // Corte seco no frame 103: o bloco seguinte já está desenhado, sem ghosting.
  const visibilidade = frame < 103 ? 1 : 0;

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
  const progressoSabotagem =
    frame < frames.sabotando - 1
      ? 0
      : interpolate(frame, [frames.sabotando - 1, frames.sabotando + 9], [0.12, 1], clampOpt);
  const segmentosAtivos = Math.ceil(progressoSabotagem * 14 * 0.72);
  // Saída antecipada em 4 frames: a barra nunca cruza com o −50%.
  const barraOp = interpolate(
    frame,
    [frames.metade - 8, frames.metade - 4],
    [1, 0],
    clampOpt,
  );

  const idadeImpacto = frame - frames.metade;
  const noImpacto = idadeImpacto >= 0 && idadeImpacto <= 6;
  const shake = noImpacto
    ? interpolate(idadeImpacto, [0, 1, 2, 3, 4, 5, 6], [0, -2.6, 2.2, -1.8, 1.2, -0.7, 0], clampOpt)
    : 0;
  const carimboEscala =
    idadeImpacto >= 0
      ? interpolate(idadeImpacto, [0, 4], [1.35, 1], {
          ...clampOpt,
          easing: Easing.out(Easing.cubic),
        })
      : 1;
  const carimboOp = interpolate(frame, [frames.metade - 2, frames.metade], [0, 1], clampOpt);

  const palavras = titulo.trim().split(/\s+/);
  const indiceErro = palavras.findIndex((p) => normalizar(p) === 'erro');
  const indiceSilencioso = palavras.findIndex((p) => normalizar(p) === 'silencioso');
  const erroAtivo = frame >= frames.erro;
  const silenciosoAtivo = frame >= frames.silencioso;

  if (visibilidade <= 0) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: 176,
        top: 244,
        width: 728,
        height: 468,
        borderRadius: 24,
        fontFamily: FONTE,
        background: 'linear-gradient(160deg, #FAFCFF 0%, #EEF4FF 100%)',
        border: `2px solid ${VERMELHO}55`,
        boxShadow: `0 24px 64px rgba(15,23,42,0.18), 0 0 34px ${VERMELHO}2E`,
        overflow: 'hidden',
        opacity: visibilidade,
        transform: `translate(${shake}px, ${shake * 0.6}px)`,
        pointerEvents: 'none',
      }}
    >
      {/* Presença imediata no frame 0: kicker + título já legíveis. */}
      <div
        style={{
          position: 'absolute',
          left: 26,
          top: 18,
          color: VERMELHO,
          fontSize: 18,
          fontWeight: 900,
          letterSpacing: 3,
        }}
      >
        ALERTA REAL
      </div>

      <div
        style={{
          position: 'absolute',
          right: 24,
          top: 14,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '8px 16px',
          borderRadius: 999,
          backgroundColor: VERMELHO,
          color: '#FFFFFF',
          fontSize: 16,
          fontWeight: 900,
          letterSpacing: 1.6,
          opacity: badgeOp,
          transform: `scale(${badgeEscala})`,
        }}
      >
        <span style={{fontSize: 18}}>⚠</span> ATENÇÃO
      </div>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 104,
          textAlign: 'center',
          color: TINTA,
          fontSize: 68,
          fontWeight: 900,
          lineHeight: 1.02,
          letterSpacing: -2,
          textTransform: 'uppercase',
        }}
      >
        {palavras.map((palavra, i) => {
          const ehErro = i === indiceErro && erroAtivo;
          const ehSilencioso = i === indiceSilencioso && silenciosoAtivo;
          const destaque = ehErro || ehSilencioso;
          return (
            <span
              key={`gancho-palavra-${i}`}
              style={{
                color: destaque ? VERMELHO : TINTA,
                textShadow: destaque ? `0 0 22px ${VERMELHO}66` : 'none',
                borderBottom: ehSilencioso
                  ? `${Math.round(4 * sublinhado)}px solid ${VERMELHO}`
                  : ehErro
                    ? '4px solid #F59E0B'
                    : 'none',
                paddingBottom: destaque ? 4 : 0,
                marginLeft: i === 0 ? 0 : 14,
              }}
            >
              {palavra}
            </span>
          );
        })}
      </div>

      {/* Impacto em "sabotando": barra/indicador reagindo no frame exato. */}
      <div
        style={{
          position: 'absolute',
          left: 48,
          right: 48,
          top: 322,
          opacity: barraOp,
        }}
      >
        <div
          style={{
            color: AZUL,
            fontSize: 19,
            fontWeight: 900,
            letterSpacing: 3,
            marginBottom: 10,
          }}
        >
          SABOTANDO · {Math.round(progressoSabotagem * 72)}%
        </div>
        <div style={{display: 'flex', gap: 5}}>
          {Array.from({length: 14}, (_, i) => (
            <div
              key={`sab-seg-${i}`}
              style={{
                flex: 1,
                height: 22,
                borderRadius: 5,
                backgroundColor: i < segmentosAtivos ? VERMELHO : 'rgba(15,23,42,0.10)',
                boxShadow: i < segmentosAtivos ? `0 0 12px ${VERMELHO}66` : 'none',
              }}
            />
          ))}
        </div>
      </div>

      {/* Golpe em "metade": quebra visual + micro-shake casado com o boom. */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          right: 60,
          top: 210,
          height: 3,
          backgroundColor: VERMELHO,
          transform: 'rotate(-3deg)',
          opacity: carimboOp * 0.9,
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: 58,
          top: 224,
          color: VERMELHO,
          fontSize: 92,
          fontWeight: 900,
          letterSpacing: -5,
          lineHeight: 1,
          opacity: carimboOp,
          transform: `rotate(-9deg) scale(${carimboEscala})`,
          textShadow: `0 10px 26px ${VERMELHO}66`,
        }}
      >
        −50%
      </div>
    </div>
  );
};
