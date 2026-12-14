import React from 'react';
import {interpolate} from 'remotion';

// Palco Claro de Estudio Vivo 3D — deterministico por frame, sem aleatoriedade.
// Sempre renderizar atras dos cartoes/objetos (zIndex 0).

const AZUL = '#2563EB';
const VERDE = '#16A34A';
const GRAFITE = 'rgba(71,85,105,';

export const PalcoClaroVivo3D: React.FC<{frame: number; height?: number; width?: number}> = ({
  frame,
  height = 810,
  width = 1080,
}) => {
  const t = frame / 119;
  const respiroX = 50 + Math.sin(t * Math.PI * 2) * 1.6;
  const respiroY = 34 + Math.sin(t * Math.PI * 2 + 0.6) * 1.1;
  const gradeY = (frame * 0.85) % 56;
  const gradeXFar = (frame * 0.18) % 44;
  const rotAnel = frame * 0.06;
  const escalaAnel = 1 + Math.sin(frame * 0.021) * 0.012;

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
      {/* Base off-white quente de estudio com foco radial que respira */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: '#EFECE6',
          backgroundImage: `radial-gradient(circle at ${respiroX}% ${respiroY}%, #FAF9F6 0%, #F4F1EB 52%, #EFECE6 100%)`,
        }}
      />

      {/* Aneis concentricos tecnicos sutis */}
      {[360, 560, 780].map((d, i) => (
        <div
          key={`anel-${i}`}
          style={{
            position: 'absolute',
            left: width / 2 - d / 2,
            top: 400 - d / 2,
            width: d,
            height: d,
            borderRadius: '50%',
            border: `1.5px solid ${GRAFITE}${0.22 - i * 0.02})`,
            opacity: 0.9,
            transform: `scale(${escalaAnel}) rotate(${rotAnel + i * 18}deg)`,
          }}
        />
      ))}

      {/* Grade 3D em perspectiva: chao de estudio deslizando para o horizonte */}
      <div
        style={{
          position: 'absolute',
          left: '-25%',
          top: height - 430,
          width: '150%',
          height: 520,
          perspective: 980,
          perspectiveOrigin: '50% 0%',
          opacity: 0.95,
          WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.72) 30%, #000000 62%)',
          maskImage: 'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.72) 30%, #000000 62%)',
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
              'linear-gradient(rgba(71,85,105,0.21) 1px, transparent 1px), linear-gradient(90deg, rgba(71,85,105,0.19) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            backgroundPosition: `0px ${-gradeY}px`,
          }}
        />
      </div>

      {/* Micro-cruzes em 2 profundidades, derivando fora da leitura */}
      {[
        {tam: 14, op: 0.34, desl: frame * 0.1, passoX: 266, passoY: 212, baseX: 96, baseY: 178},
        {tam: 20, op: 0.48, desl: frame * 0.22, passoX: 220, passoY: 176, baseX: 70, baseY: 158},
      ].map((camada, ci) =>
        Array.from({length: 4}, (_, ix) =>
          Array.from({length: 3}, (_, iy) => {
            const drift = ((camada.desl + ix * 37 + iy * 61) % 18) - 9;
            return (
              <div
                key={`cruz-${ci}-${ix}-${iy}`}
                style={{
                  position: 'absolute',
                  zIndex: 0,
                  left: camada.baseX + ix * camada.passoX + drift,
                  top: camada.baseY + iy * camada.passoY - drift * 0.4,
                  fontSize: camada.tam,
                  fontWeight: 600,
                  lineHeight: 1,
                  color: `rgba(100,116,139,${camada.op})`,
                }}
              >
                +
              </div>
            );
          }),
        ),
      )}

      {/* Reguas milimetradas finas nas bordas */}
      <div style={{position: 'absolute', zIndex: 0, left: 48, top: 160, width: 4, height: 560, backgroundColor: AZUL, borderRadius: 2}} />
      <div style={{position: 'absolute', zIndex: 0, left: width - 52, top: 160, width: 4, height: 560, backgroundColor: VERDE, borderRadius: 2}} />
      {Array.from({length: 29}, (_, i) => {
        const y = 160 + i * 20;
        const longa = i % 5 === 0;
        const w = longa ? 16 : 9;
        return (
          <React.Fragment key={`regua-${i}`}>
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
          <linearGradient id="palco-onda-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={AZUL} />
            <stop offset="100%" stopColor={VERDE} />
          </linearGradient>
        </defs>
        <path d={onda(faseOnda + 1.4, 5, 48)} fill="none" stroke="url(#palco-onda-grad)" strokeWidth={1.4} opacity={0.24} />
        <path d={onda(faseOnda, 8, 44)} fill="none" stroke="url(#palco-onda-grad)" strokeWidth={2} opacity={0.5} />
      </svg>

      {/* Vinheta clara suave nas bordas */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 0,
          backgroundImage:
            'radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 58%, rgba(90,100,120,0.11) 100%)',
        }}
      />
      <div style={{position: 'absolute', left: 0, top: 0, width, height: 6, backgroundColor: 'rgba(71,85,105,0.04)'}} />
      {/* grade distante fixa sutil para ancorar profundidade */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 0,
          opacity: 0.65,
          backgroundImage: 'linear-gradient(rgba(71,85,105,0.1) 1px, transparent 1px)',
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
