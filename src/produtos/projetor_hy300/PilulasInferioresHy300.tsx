import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {calcularBarraRaioXHy300} from './raioXHy300';

const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const FONT_INTER = "'Inter', 'Segoe UI', Arial, sans-serif";

interface FaixaPilula {
  readonly inicio: number;
  readonly fim: number;
  readonly texto: string;
  readonly cor: string;
}

/**
 * Pílulas discretas sobre a metade inferior real (y > barra 50/50).
 * Mesmo estilo do chassi: fundo escuro translúcido, ponto luminoso, Inter 800,
 * entrada suave por spring — sem fade-out (os cortes entre cenas são secos).
 * Seguem a barra `• RAIO-X` quando ela sobe/varre nos 2 momentos de tela cheia.
 */
const FAIXAS: readonly FaixaPilula[] = [
  {inicio: 0, fim: 73, texto: 'TAMANHO REAL', cor: '#22D3EE'},
  {inicio: 73, fim: 165, texto: 'IMAGEM 4K REAL', cor: '#EF4444'},
  {inicio: 165, fim: 224, texto: 'ZERO PAREDE FIXA', cor: '#F59E0B'},
  {inicio: 224, fim: 303, texto: 'SEM DOR NO PESCOÇO', cor: '#F59E0B'},
  {inicio: 303, fim: 470, texto: 'ATÉ 130" · 4K REAL', cor: '#2563EB'},
  {inicio: 470, fim: 550, texto: 'GIRO 180° REAL', cor: '#0284C7'},
  {inicio: 550, fim: 668, texto: 'PROJEÇÃO NO TETO', cor: '#059669'},
  {inicio: 668, fim: 750, texto: 'ANDROID • NETFLIX • YT', cor: '#2563EB'},
  {inicio: 750, fim: 843, texto: 'PLAY NA HORA', cor: '#059669'},
  // Cena 10 (843–930): sem pílula — foco total no CTA e na seta laranja.
];

export const PilulasInferioresHy300: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const faixa = FAIXAS.find((f) => frame >= f.inicio && frame < f.fim);
  if (!faixa) return null;

  const local = frame - faixa.inicio;
  const entrada = spring({
    frame: Math.max(0, local - 2),
    fps,
    config: {damping: 15, stiffness: 260, mass: 0.6},
  });
  const opacity = interpolate(local, [2, 9], [0, 1], CLAMP);
  const translateY = interpolate(entrada, [0, 1], [18, 0], CLAMP);
  const top = calcularBarraRaioXHy300(frame) + 36;

  return (
    <div
      style={{
        position: 'absolute',
        left: 48,
        top,
        height: 46,
        padding: '0 20px',
        borderRadius: 999,
        backgroundColor: 'rgba(7, 13, 31, 0.90)',
        border: '1.5px solid rgba(56, 189, 248, 0.48)',
        boxShadow: '0 8px 20px rgba(0, 0, 0, 0.35), 0 0 14px rgba(6, 182, 212, 0.18)',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 11,
        opacity,
        transform: `translateY(${translateY}px)`,
        whiteSpace: 'nowrap',
        zIndex: 46,
        pointerEvents: 'none',
      }}
    >
      <span
        style={{
          width: 10,
          height: 10,
          borderRadius: '50%',
          backgroundColor: faixa.cor,
          boxShadow: `0 0 10px ${faixa.cor}`,
          flexShrink: 0,
        }}
      />
      <span
        style={{
          fontFamily: FONT_INTER,
          fontSize: 24,
          fontWeight: 800,
          letterSpacing: 1.4,
          color: '#F8FAFC',
          textTransform: 'uppercase',
        }}
      >
        {faixa.texto}
      </span>
    </div>
  );
};
