import React from 'react';
import {Easing, interpolate} from 'remotion';

// Palco claro de estudio 3D (padrao v1) — deterministico por frame.
// Gradiente radial perola #F8FAFC -> azulado #DCE6F2 nas bordas, luzes
// ambiente azuis/cianos em deriva lenta, malha tecnica + reguas laterais,
// piso em perspectiva com contraste real. Divisoria • RAIO-X em y=900.
// `progressoEscuro` (0 claro -> 1 escuro 3D #0D131F/#06090F) vira o palco
// inteiro p/ objetos claros sem bloco escuro colado sobre fundo branco.

const GRADE_PRINCIPAL = 'rgba(71,85,105,0.24)';
const GRADE_SECUNDARIA = 'rgba(71,85,105,0.13)';
const LINHA_ARCO = 'rgba(71,85,105,0.20)';

const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const PalcoPadraoLuminoso: React.FC<{frame: number; progressoEscuro?: number}> = ({
  frame,
  progressoEscuro = 0,
}) => {
  const escuro = Math.max(0, Math.min(1, progressoEscuro));
  // camera kick da virada (frames 268-278): empurrao na deriva do piso
  const kick = interpolate(frame, [268, 273, 278], [0, 1, 0], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });
  const deriva = (frame * 0.55) % 224;
  const rotArcos = frame * 0.05;
  const brilho = 0.82 + Math.sin(frame * 0.021) * 0.05;
  const glowEsqX = Math.sin(frame * 0.008) * 46;
  const glowEsqY = Math.cos(frame * 0.006) * 30;
  const glowDirX = Math.cos(frame * 0.007 + 2) * 46;
  const glowDirY = Math.sin(frame * 0.005 + 1) * 30;
  const paralaxeRegua = Math.sin(frame * 0.015) * 4;
  const cruzes: Array<{x: number; y: number; tam: number; fase: number}> = [
    {x: 120, y: 300, tam: 22, fase: 0},
    {x: 905, y: 250, tam: 18, fase: 2},
    {x: 180, y: 560, tam: 16, fase: 4},
    {x: 880, y: 610, tam: 24, fase: 1},
    {x: 300, y: 170, tam: 14, fase: 3},
    {x: 740, y: 800, tam: 16, fase: 5},
    {x: 430, y: 185, tam: 15, fase: 2},
    {x: 660, y: 150, tam: 13, fase: 4},
  ];
  const ticksRegua = Array.from({length: 26}, (_, i) => 150 + i * 28);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 900, overflow: 'hidden', zIndex: 0}}>
      {/* base fria nas bordas + centro perola */}
      <div style={{position: 'absolute', inset: 0, backgroundColor: '#DCE6F2'}} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'radial-gradient(ellipse 92% 78% at 50% 42%, #F8FAFC 0%, #EEF3F9 52%, rgba(220,230,242,0) 100%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `radial-gradient(ellipse 62% 46% at 50% 44%, rgba(255,255,255,${brilho}) 0%, rgba(255,255,255,0) 70%)`,
        }}
      />
      {/* luz ambiente azul esquerda / ciano direita, deriva lenta continua */}
      <div
        style={{
          position: 'absolute',
          left: -190 + glowEsqX,
          top: 150 + glowEsqY,
          width: 640,
          height: 640,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(219,234,254,0.55) 0%, rgba(219,234,254,0) 68%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 640 + glowDirX,
          top: 130 + glowDirY,
          width: 640,
          height: 640,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(103,232,249,0.40) 0%, rgba(103,232,249,0) 68%)',
        }}
      />
      {/* malha tecnica vertical + horizontal ultra sutil (metade superior) */}
      <svg
        width={1080}
        height={900}
        viewBox="0 0 1080 900"
        style={{position: 'absolute', left: 0, top: 0}}
      >
        {Array.from({length: 12}, (_, i) => 45 + i * 90).map((x) => (
          <line key={`mv-${x}`} x1={x} y1={60} x2={x} y2={560} stroke="rgba(71,85,105,0.06)" strokeWidth={1.2} />
        ))}
        {Array.from({length: 5}, (_, i) => 110 + i * 95).map((y) => (
          <line key={`mh-${y}`} x1={40} y1={y} x2={1040} y2={y} stroke="rgba(71,85,105,0.045)" strokeWidth={1.2} />
        ))}
        {/* reguas milimetradas laterais com leve paralaxe */}
        <g transform={`translate(0 ${paralaxeRegua})`}>
          {ticksRegua.map((y, i) => (
            <line
              key={`reg-e-${y}`}
              x1={26}
              y1={y}
              x2={26 + (i % 5 === 0 ? 24 : 12)}
              y2={y}
              stroke="#1D4ED8"
              strokeWidth={i % 5 === 0 ? 2.4 : 1.6}
              opacity={0.4}
            />
          ))}
        </g>
        <g transform={`translate(0 ${-paralaxeRegua})`}>
          {ticksRegua.map((y, i) => (
            <line
              key={`reg-d-${y}`}
              x1={1054}
              y1={y}
              x2={1054 - (i % 5 === 0 ? 24 : 12)}
              y2={y}
              stroke="#0284C7"
              strokeWidth={i % 5 === 0 ? 2.4 : 1.6}
              opacity={0.4}
            />
          ))}
        </g>
      </svg>
      {/* arcos tecnicos de fundo girando devagar */}
      <svg
        width={1080}
        height={900}
        viewBox="0 0 1080 900"
        style={{position: 'absolute', left: 0, top: 0}}
      >
        <g transform={`rotate(${rotArcos} 540 470)`}>
          {[300, 375, 455].map((r, i) => (
            <circle
              key={`arco-${r}`}
              cx={540}
              cy={470}
              r={r}
              fill="none"
              stroke={LINHA_ARCO}
              strokeWidth={1.4}
              strokeDasharray={i === 1 ? '3 14' : undefined}
              opacity={0.8 - i * 0.13}
            />
          ))}
        </g>
        <g transform={`rotate(${-rotArcos * 0.6} 540 470)`}>
          <circle cx={540} cy={470} r={335} fill="none" stroke="rgba(29,78,216,0.20)" strokeWidth={1.4} strokeDasharray="60 26" />
        </g>
      </svg>
      {/* piso de grid tecnico em perspectiva (metade inferior do palco) */}
      <div
        style={{
          position: 'absolute',
          left: '-25%',
          top: 470,
          width: '150%',
          height: 480,
          perspective: 900,
          perspectiveOrigin: '50% 0%',
          WebkitMaskImage:
            'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.75) 34%, #000000 68%)',
          maskImage:
            'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.75) 34%, #000000 68%)',
        }}
      >
        {/* linha de horizonte suave */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: '100%',
            height: 2,
            backgroundImage:
              'linear-gradient(90deg, rgba(71,85,105,0) 0%, rgba(71,85,105,0.38) 50%, rgba(71,85,105,0) 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: '100%',
            height: 700,
            transform: 'rotateX(62deg)',
            transformOrigin: '50% 0%',
            backgroundImage: `linear-gradient(${GRADE_PRINCIPAL} 2px, transparent 2px), linear-gradient(90deg, ${GRADE_PRINCIPAL} 2px, transparent 2px), linear-gradient(${GRADE_SECUNDARIA} 1px, transparent 1px), linear-gradient(90deg, ${GRADE_SECUNDARIA} 1px, transparent 1px)`,
            backgroundSize: '56px 224px, 224px 56px, 56px 56px, 56px 56px',
            backgroundPosition: `0px ${-deriva - kick * 34}px, 0px ${-deriva - kick * 34}px, 0px ${-deriva - kick * 34}px, 0px ${-deriva - kick * 34}px`,
          }}
        />
      </div>
      {/* micro-cruzes discretas derivando */}
      {cruzes.map((c, i) => (
        <div
          key={`cruz-${i}`}
          style={{
            position: 'absolute',
            left: c.x + Math.sin(frame * 0.02 + c.fase) * 5,
            top: c.y + Math.cos(frame * 0.017 + c.fase) * 4,
            fontSize: c.tam,
            fontWeight: 300,
            lineHeight: 1,
            color: 'rgba(51,65,85,0.16)',
          }}
        >
          +
        </div>
      ))}
      {/* virada p/ palco escuro 3D de estudio (progressoEscuro 0..1):
          mesma grade em perspectiva em ciano sutil + arcos tecnicos + glow */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: escuro,
          backgroundImage:
            'radial-gradient(ellipse 95% 85% at 50% 42%, #0D131F 0%, #0A0F18 55%, #06090F 100%)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: '-25%',
            top: 470,
            width: '150%',
            height: 480,
            perspective: 900,
            perspectiveOrigin: '50% 0%',
            WebkitMaskImage:
              'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.75) 34%, #000000 68%)',
            maskImage:
              'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.75) 34%, #000000 68%)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: '100%',
              height: 2,
              backgroundImage:
                'linear-gradient(90deg, rgba(6,182,212,0) 0%, rgba(6,182,212,0.35) 50%, rgba(6,182,212,0) 100%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: '100%',
              height: 700,
              transform: 'rotateX(62deg)',
              transformOrigin: '50% 0%',
              backgroundImage:
                'linear-gradient(rgba(6, 182, 212, 0.14) 2px, transparent 2px), linear-gradient(90deg, rgba(6, 182, 212, 0.14) 2px, transparent 2px), linear-gradient(rgba(6, 182, 212, 0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(6, 182, 212, 0.07) 1px, transparent 1px)',
              backgroundSize: '56px 224px, 224px 56px, 56px 56px, 56px 56px',
              backgroundPosition: `0px ${-deriva - kick * 34}px, 0px ${-deriva - kick * 34}px, 0px ${-deriva - kick * 34}px, 0px ${-deriva - kick * 34}px`,
            }}
          />
        </div>
        <svg
          width={1080}
          height={900}
          viewBox="0 0 1080 900"
          style={{position: 'absolute', left: 0, top: 0}}
        >
          <g transform={`rotate(${rotArcos} 540 470)`}>
            {[300, 375, 455].map((r, i) => (
              <circle
                key={`arco-esc-${r}`}
                cx={540}
                cy={470}
                r={r}
                fill="none"
                stroke="rgba(6, 182, 212, 0.14)"
                strokeWidth={1.4}
                strokeDasharray={i === 1 ? '3 14' : undefined}
                opacity={0.8 - i * 0.13}
              />
            ))}
          </g>
          <g transform={`rotate(${-rotArcos * 0.6} 540 470)`}>
            <circle cx={540} cy={470} r={335} fill="none" stroke="rgba(6, 182, 212, 0.16)" strokeWidth={1.4} strokeDasharray="60 26" />
          </g>
        </svg>
        {/* brilho radial suave central */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 470,
            width: 900,
            height: 620,
            transform: 'translate(-50%, -50%)',
            borderRadius: '50%',
            background:
              'radial-gradient(ellipse at center, rgba(2,132,199,0.12) 0%, rgba(2,132,199,0.05) 45%, rgba(2,132,199,0) 72%)',
          }}
        />
        {/* vinheta escura cinematografica */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'radial-gradient(ellipse 82% 76% at 50% 45%, rgba(6,9,15,0) 58%, rgba(6,9,15,0.55) 100%)',
          }}
        />
      </div>
      {/* vinheta fria sutil nas bordas */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'radial-gradient(ellipse 78% 72% at 50% 45%, rgba(148,163,184,0) 62%, rgba(148,163,184,0.16) 100%)',
        }}
      />
    </div>
  );
};

export const DivisoriaRaioXPadrao: React.FC<{progresso: number}> = ({progresso}) => {
  const pct = Math.max(0, Math.min(1, progresso)) * 100;
  return (
    <div style={{position: 'absolute', left: 0, top: 868, width: 1080, height: 64, zIndex: 30}}>
      {/* trilho + preenchimento azul -> ciano ponta a ponta */}
      <div style={{position: 'absolute', left: 0, top: 29, width: 1080, height: 6, backgroundColor: 'rgba(15,23,42,0.14)'}} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 29,
          width: `${pct}%`,
          height: 6,
          backgroundImage: 'linear-gradient(90deg, #1D4ED8 0%, #0284C7 55%, #06B6D4 100%)',
          boxShadow: '0 0 10px rgba(6,182,212,0.45)',
        }}
      />
      {/* capsula escura • RAIO-X centralizada */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '9px 26px 10px',
          borderRadius: 999,
          backgroundColor: '#111827',
          border: '1px solid rgba(255,255,255,0.22)',
          boxShadow: '0 8px 20px rgba(15,23,42,0.35)',
          color: '#FFFFFF',
          fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif",
          fontSize: 19,
          fontWeight: 800,
          letterSpacing: 4,
          whiteSpace: 'nowrap',
        }}
      >
        <span style={{width: 10, height: 10, borderRadius: 5, backgroundColor: '#06B6D4', flexShrink: 0}} />
        RAIO-X
      </div>
    </div>
  );
};
