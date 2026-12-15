import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

export interface Cena02EstimaOverlayProps {
  readonly inicio: number;
  readonly fim: number;
  readonly frameAlerta: number;
  readonly frameBadge: number;
  readonly centroX?: number;
  readonly centroY?: number;
}

const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const FONT_ANTON = "'Anton', 'Arial Narrow', Impact, sans-serif";

/**
 * Segundo beat visual da Cena 02 ("Ele não mede — ele estima") exclusivo de `balanca_01`:
 * - Pulso e tremor vermelho (#DC2626) na mira ao redor do olho a partir de `frameAlerta`
 * - Badge de destaque `ELE ESTIMA` com entrada spring abaixo do olho em `frameBadge`
 */
export const Cena02EstimaOverlay: React.FC<Cena02EstimaOverlayProps> = ({
  inicio,
  fim,
  frameAlerta,
  frameBadge,
  centroX = 540,
  centroY = 620,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  if (frame < inicio || frame >= fim || frame < frameAlerta) {
    return null;
  }

  const localAlerta = frame - frameAlerta;
  const pulso = 0.5 + 0.5 * Math.sin(localAlerta * 0.65);
  const entradaAlerta = interpolate(localAlerta, [0, 4], [0, 1], CLAMP);

  // Tremor leve na mira do olho em alerta vermelho
  const tremorX = Math.sin(localAlerta * 1.95) * 3.8 + Math.cos(localAlerta * 3.1) * 1.4;
  const tremorY = Math.cos(localAlerta * 2.25) * 2.8;
  const escalaAnelAlerta = 1 + pulso * 0.045;

  // Entrada spring do badge "ELE ESTIMA" abaixo do olho
  const badgeVisivel = frame >= frameBadge;
  const springBadge = badgeVisivel
    ? spring({
        frame: frame - frameBadge,
        fps,
        config: {damping: 12, stiffness: 250, mass: 0.72},
      })
    : 0;
  const badgeScale = interpolate(springBadge, [0, 1], [0.55, 1], CLAMP);
  const badgeY = interpolate(springBadge, [0, 1], [28, 0], CLAMP);
  const badgeOpacity = interpolate(springBadge, [0, 0.35], [0, 1], CLAMP);

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: 1080,
        height: 932,
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 24,
      }}
    >
      {/* Pulso vermelho radial suave na mira do olho */}
      <div
        style={{
          position: 'absolute',
          left: centroX,
          top: centroY,
          width: 470,
          height: 470,
          borderRadius: '50%',
          transform: `translate(-50%, -50%) translate3d(${tremorX * 0.5}px, ${tremorY * 0.5}px, 0) scale(${escalaAnelAlerta})`,
          opacity: entradaAlerta * (0.28 + pulso * 0.34),
          background:
            'radial-gradient(circle, rgba(220, 38, 38, 0.28) 0%, rgba(220, 38, 38, 0.14) 48%, transparent 74%)',
          border: '2px solid rgba(220, 38, 38, 0.48)',
          boxShadow: `0 0 ${Math.round(28 + pulso * 24)}px rgba(220, 38, 38, 0.36)`,
        }}
      />

      {/* Mira vermelha com tremor sutil reforçando o estado de alerta */}
      <svg
        width={560}
        height={420}
        viewBox="0 0 560 420"
        style={{
          position: 'absolute',
          left: centroX,
          top: centroY,
          transform: `translate(-50%, -50%) translate3d(${tremorX}px, ${tremorY}px, 0)`,
          opacity: entradaAlerta * (0.45 + pulso * 0.5),
          overflow: 'visible',
          filter: 'drop-shadow(0 0 10px rgba(220, 38, 38, 0.65))',
        }}
      >
        <g stroke="#DC2626" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M 105 150 L 76 150 L 76 270 L 105 270" strokeWidth={3.5} />
          <path d="M 455 150 L 484 150 L 484 270 L 455 270" strokeWidth={3.5} />
          <line x1={30} y1={210} x2={198} y2={210} strokeWidth={3.2} />
          <line x1={530} y1={210} x2={362} y2={210} strokeWidth={3.2} />
          <circle
            cx={280}
            cy={210}
            r={168}
            strokeWidth={2.2}
            strokeDasharray="18 14"
            opacity={0.78}
          />
        </g>
      </svg>

      {/* Badge de destaque abaixo do olho: ELE ESTIMA */}
      {badgeVisivel ? (
        <div
          style={{
            position: 'absolute',
            left: centroX,
            top: 814,
            transform: `translate(-50%, ${badgeY}px) scale(${badgeScale})`,
            opacity: badgeOpacity,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 14,
            padding: '10px 34px 12px',
            borderRadius: 14,
            background: 'linear-gradient(180deg, #EF4444 0%, #DC2626 55%, #B91C1C 100%)',
            border: '2px solid rgba(254, 202, 202, 0.88)',
            boxShadow: `0 7px 0 #7F1D1D, 0 18px 34px rgba(220, 38, 38, ${0.38 + pulso * 0.24})`,
          }}
        >
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              backgroundColor: '#FEF2F2',
              boxShadow: '0 0 12px #FFFFFF',
              opacity: 0.72 + pulso * 0.28,
              flexShrink: 0,
            }}
          />
          <span
            style={{
              fontFamily: FONT_ANTON,
              fontSize: 44,
              lineHeight: 1,
              letterSpacing: 2.4,
              color: '#FFFFFF',
              textShadow: '0 3px 0 #7F1D1D',
              whiteSpace: 'nowrap',
            }}
          >
            ELE ESTIMA
          </span>
        </div>
      ) : null}
    </div>
  );
};
