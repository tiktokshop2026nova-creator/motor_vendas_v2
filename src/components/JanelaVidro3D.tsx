import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {VarreduraLuzRaioX} from './VarreduraLuzRaioX';

// Padrao oficial de insercao de janelas sobre o palco: vidro fume translucido
// (grade 3D do palco visivel por tras), borda luminosa fina, filete especular,
// sombra fisica profunda + halo ambiente, cantos 26px. Entrada 3D elegante em
// 12 frames + micro-flutuacao continua + varredura Raio-X por dentro.
// Deterministico por frame; nenhum CSS transition/animation.

const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export interface JanelaVidro3DProps {
  children: React.ReactNode;
  /** Frame logico a usar; padrao = frame atual do Remotion. */
  frame?: number;
  /** Frame logico em que a entrada 3D comeca. */
  inicio?: number;
  /** Posicao/tamanho da janela no palco (left/top/width/height). */
  style?: React.CSSProperties;
  /** Cor do halo ambiente sob a janela (hex, ex.: verde/azul do canal). */
  corHalo?: string;
  /** Cor do feixe Raio-X interno. */
  corVarredura?: string;
  /** true = conteudo interno recortado pelas bordas da janela (deslize limpo). */
  conteudoEntradaLateral?: boolean;
  /** Tema escuro harmonizado (palco escuro 3D): vidro rgba(15,23,38,0.58). */
  temaEscuro?: boolean;
  /** Mostrar a varredura Raio-X periodica dentro do vidro. */
  mostrarVarredura?: boolean;
  /** Frames apos o inicio em que a 1a varredura comeca (padrao 50). */
  varreduraApos?: number;
}

export const JanelaVidro3D: React.FC<JanelaVidro3DProps> = ({
  children,
  frame: frameProp,
  inicio = 0,
  style,
  corHalo = '#22C55E',
  corVarredura = '#67E8F9',
  conteudoEntradaLateral = false,
  temaEscuro = false,
  mostrarVarredura = true,
  varreduraApos = 50,
}) => {
  const frameAtual = useCurrentFrame();
  const frame = frameProp ?? frameAtual;
  const entrada = interpolate(frame, [inicio, inicio + 12], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });
  const translateX = (1 - entrada) * 36;
  const rotateY = (1 - entrada) * -8;
  const escala = 0.95 + entrada * 0.05;
  const local = Math.max(0, frame - inicio);
  const flutuarY = local >= 12 ? Math.sin(local * 0.045) * 3 : 0;
  const haloPulso = 0.9 + Math.sin(frame * 0.04) * 0.1;
  const haloAlpha = corHalo.length === 7 ? `${corHalo}2E` : corHalo;
  return (
    <div style={{position: 'absolute', perspective: 1200, ...style}}>
      {/* halo ambiente discreto sob a janela */}
      <div
        style={{
          position: 'absolute',
          left: '6%',
          right: '6%',
          bottom: -30,
          height: 54,
          borderRadius: '50%',
          background: `radial-gradient(ellipse at center, ${haloAlpha} 0%, rgba(0,0,0,0) 72%)`,
          opacity: entrada * haloPulso,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 26,
          overflow: 'hidden',
          transform: `translateX(${translateX}px) translateY(${flutuarY}px) rotateY(${rotateY}deg) scale(${escala})`,
          transformOrigin: '50% 50%',
          opacity: entrada,
          background: temaEscuro
            ? 'rgba(15, 23, 38, 0.58)'
            : 'linear-gradient(160deg, rgba(15, 23, 38, 0.78) 0%, rgba(12, 18, 30, 0.72) 100%)',
          backdropFilter: temaEscuro ? 'blur(12px)' : 'blur(14px)',
          WebkitBackdropFilter: temaEscuro ? 'blur(12px)' : 'blur(14px)',
          border: temaEscuro ? '1px solid rgba(148, 163, 184, 0.18)' : '1.5px solid rgba(255, 255, 255, 0.16)',
          boxShadow: temaEscuro
            ? `0 30px 60px rgba(2, 6, 17, 0.45), 0 14px 30px rgba(2, 6, 17, 0.35), 0 0 40px ${haloAlpha}, inset 0 1px 0 rgba(255, 255, 255, 0.14), inset 0 -18px 36px rgba(0, 0, 0, 0.28)`
            : `0 34px 70px rgba(2, 6, 17, 0.55), 0 16px 34px rgba(2, 6, 17, 0.4), 0 0 46px ${haloAlpha}, inset 0 1px 0 rgba(255, 255, 255, 0.18), inset 0 -22px 40px rgba(0, 0, 0, 0.32)`,
        }}
      >
        {/* filete especular no topo */}
        <div
          style={{
            position: 'absolute',
            left: 28,
            right: 28,
            top: 10,
            height: 3,
            borderRadius: 3,
            background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.55) 22%, rgba(255,255,255,0.85) 50%, rgba(255,255,255,0.55) 78%, transparent 100%)',
            pointerEvents: 'none',
          }}
        />
        {/* conteudo: recortado pelas bordas quando a entrada e lateral */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            overflow: conteudoEntradaLateral ? 'hidden' : 'visible',
          }}
        >
          {children}
        </div>
        {mostrarVarredura ? (
          <VarreduraLuzRaioX
            frame={frame}
            inicio={inicio + varreduraApos}
            periodo={72}
            duracaoVarredura={36}
            cor={corVarredura}
            raio={26}
          />
        ) : null}
      </div>
    </div>
  );
};
