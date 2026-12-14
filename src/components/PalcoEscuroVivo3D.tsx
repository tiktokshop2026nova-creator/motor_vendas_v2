import React from 'react';
import {interpolate} from 'remotion';

// Palco Escuro Vivo 3D — invertido do palco claro: azul-grafite profundo,
// grade tecnica em perspectiva deslizando e aneis concentricos (#121A24).
// Deterministico por frame, sem aleatoriedade. Renderizar atras (zIndex 0).

const AZUL = '#3D7BFF';
const VERDE = '#2FBF71';

export const PalcoEscuroVivo3D: React.FC<{frame: number; height?: number; width?: number}> = ({
  frame,
  height = 800,
  width = 1080,
}) => {
  const t = frame / 119;
  const respiroX = 50 + Math.sin(t * Math.PI * 2) * 1.6;
  const respiroY = 42 + Math.sin(t * Math.PI * 2 + 0.6) * 1.1;
  const gradeY = (frame * 0.85) % 56;
  const gradeXFar = (frame * 0.18) % 44;

  const onda = (fase: number, amp: number, baseY: number) => {
    const pts: string[] = [];
    for (let x = -20; x <= width + 20; x += 20) {
      const y = baseY + Math.sin(x * 0.014 + fase) * amp + Math.sin(x * 0.005 + fase * 0.6) * amp * 0.45;
      pts.push(`${x === -20 ? 'M' : 'L'}${x},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  };
  const faseOnda = frame * 0.07;

  return (
    <div style={{position: 'absolute', inset: 0, width, height, overflow: 'hidden', zIndex: 0}}>
      {/* Base azul-grafite profunda com foco radial que respira */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: '#121A24',
          backgroundImage: `radial-gradient(circle at ${respiroX}% ${respiroY}%, #223146 0%, #121A24 48%, #0B1119 100%)`,
        }}
      />

      {/* Mira central tecnica: cruz + aneis concentricos */}
      <div style={{position: 'absolute', left: 0, top: 400, width, height: 1, backgroundColor: 'rgba(190,210,240,0.09)'}} />
      <div style={{position: 'absolute', left: width / 2, top: 0, width: 1, height, backgroundColor: 'rgba(190,210,240,0.07)'}} />
      {[320, 520, 740].map((d, i) => (
        <div
          key={`anel-escuro-${i}`}
          style={{
            position: 'absolute',
            left: width / 2 - d / 2,
            top: 400 - d / 2,
            width: d,
            height: d,
            borderRadius: '50%',
            border: `1px solid rgba(190,210,240,${0.15 - i * 0.02})`,
          }}
        />
      ))}

      {/* Grade 3D em perspectiva: chao tecnico deslizando para o horizonte */}
      <div
        style={{
          position: 'absolute',
          left: '-25%',
          top: height - 430,
          width: '150%',
          height: 520,
          perspective: 980,
          perspectiveOrigin: '50% 0%',
          opacity: 0.9,
          WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.5) 34%, #000000 68%)',
          maskImage: 'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.5) 34%, #000000 68%)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: '100%',
            height: 760,
            transform: 'rotateX(63deg)',
            transformOrigin: '50% 0%',
            backgroundImage:
              'linear-gradient(rgba(148,183,255,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(148,183,255,0.14) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            backgroundPosition: `0px ${-gradeY}px`,
          }}
        />
      </div>

      {/* Micro-cruzes em 2 profundidades, derivando fora da leitura */}
      {[
        {tam: 14, op: 0.34, desl: frame * 0.1, passoX: 266, passoY: 212, baseX: 96, baseY: 178},
        {tam: 20, op: 0.5, desl: frame * 0.22, passoX: 220, passoY: 176, baseX: 70, baseY: 158},
      ].map((camada, ci) =>
        Array.from({length: 4}, (_, ix) =>
          Array.from({length: 3}, (_, iy) => {
            const drift = ((camada.desl + ix * 37 + iy * 61) % 18) - 9;
            return (
              <div
                key={`cruz-escura-${ci}-${ix}-${iy}`}
                style={{
                  position: 'absolute',
                  zIndex: 0,
                  left: camada.baseX + ix * camada.passoX + drift,
                  top: camada.baseY + iy * camada.passoY - drift * 0.4,
                  fontSize: camada.tam,
                  fontWeight: 600,
                  lineHeight: 1,
                  color: `rgba(190,210,240,${camada.op})`,
                }}
              >
                +
              </div>
            );
          }),
        ),
      )}

      {/* Reguas milimetradas finas nas bordas */}
      <div style={{position: 'absolute', zIndex: 0, left: 48, top: 160, width: 4, height: 520, backgroundColor: AZUL, borderRadius: 2}} />
      <div style={{position: 'absolute', zIndex: 0, left: width - 52, top: 160, width: 4, height: 520, backgroundColor: VERDE, borderRadius: 2}} />
      {Array.from({length: 27}, (_, i) => {
        const y = 160 + i * 20;
        const w = i % 5 === 0 ? 16 : 9;
        return (
          <React.Fragment key={`regua-escura-${i}`}>
            <div style={{position: 'absolute', zIndex: 0, left: 48, top: y, width: w, height: 2, backgroundColor: AZUL}} />
            <div style={{position: 'absolute', zIndex: 0, left: width - 52 + 4 - w, top: y, width: w, height: 2, backgroundColor: VERDE}} />
          </React.Fragment>
        );
      })}

      {/* Onda vetorial viva na base do palco superior */}
      <svg
        width={width}
        height={90}
        viewBox={`0 0 ${width} 90`}
        style={{position: 'absolute', zIndex: 0, left: 0, top: height - 96}}
      >
        <defs>
          <linearGradient id="palco-escuro-onda-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={AZUL} />
            <stop offset="100%" stopColor={VERDE} />
          </linearGradient>
        </defs>
        <path d={onda(faseOnda + 1.4, 5, 48)} fill="none" stroke="url(#palco-escuro-onda-grad)" strokeWidth={1.4} opacity={0.22} />
        <path d={onda(faseOnda, 8, 44)} fill="none" stroke="url(#palco-escuro-onda-grad)" strokeWidth={2} opacity={0.45} />
      </svg>

      {/* Vinheta escura cinematografica */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 0,
          backgroundImage:
            'radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 52%, rgba(2,6,12,0.42) 100%)',
        }}
      />
      {/* grade distante fixa sutil para ancorar profundidade */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 0,
          opacity: 0.6,
          backgroundImage: 'linear-gradient(rgba(148,183,255,0.06) 1px, transparent 1px)',
          backgroundSize: '100% 220px',
          backgroundPosition: `0px ${gradeXFar * 0.3}px`,
          WebkitMaskImage: 'linear-gradient(180deg, #000 0%, transparent 55%)',
          maskImage: 'linear-gradient(180deg, #000 0%, transparent 55%)',
        }}
      />
      <span style={{display: 'none'}}>{interpolate(frame, [0, 119], [0, 1])}</span>
    </div>
  );
};
