import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {cicloFrame, clampOpt} from '../tokens';

export interface MicroHudContadorProps {
  totalFrames: number;
  fps?: number;
}

/**
 * Micro-HUD técnico no canto superior seguro do palco (top 154, left 44).
 * Contagem regressiva real em tabular-nums e indicador de ritmo — sem
 * qualquer simulação de transmissão.
 */
export const MicroHudContador: React.FC<MicroHudContadorProps> = ({
  totalFrames,
  fps = 30,
}) => {
  const frame = useCurrentFrame();
  const restante = Math.max(0, Math.floor(Math.max(0, totalFrames - 1 - frame) / fps));
  const relogio = `00:${String(restante).padStart(2, '0')}`;
  const pulso = interpolate(cicloFrame(frame, 30), [0, 0.5, 1], [0.42, 1, 0.42], clampOpt);

  return (
    <div
      style={{
        position: 'absolute',
        left: 44,
        top: 154,
        height: 28,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '5px 12px',
        borderRadius: 999,
        backgroundColor: 'rgba(7, 14, 32, 0.82)',
        border: '1px solid rgba(29,78,255,0.55)',
        boxShadow: '0 6px 18px rgba(3,10,24,0.35)',
        pointerEvents: 'none',
      }}
    >
      <span
        style={{
          color: '#FFFFFF',
          fontFamily: "'Inter', 'Montserrat', 'Segoe UI', Arial, sans-serif",
          fontSize: 15,
          fontWeight: 900,
          letterSpacing: 1.2,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {relogio}
      </span>
      <span style={{display: 'flex', alignItems: 'flex-end', gap: 2}}>
        {[0, 1, 2].map((i) => (
          <span
            key={`ritmo-${i}`}
            style={{
              width: 3,
              height: 6 + i * 4,
              borderRadius: 2,
              backgroundColor: i === 2 ? '#00E660' : '#1D4EFF',
              opacity: interpolate(
                cicloFrame(frame, 21 + i * 7),
                [0, 0.5, 1],
                [0.3, 1, 0.3],
                clampOpt,
              ),
            }}
          />
        ))}
      </span>
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          backgroundColor: '#00E660',
          opacity: pulso,
          boxShadow: '0 0 8px #00E660',
        }}
      />
    </div>
  );
};
