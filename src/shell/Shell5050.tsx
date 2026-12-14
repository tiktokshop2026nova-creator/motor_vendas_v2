import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate, Loop, OffthreadVideo, staticFile } from 'remotion';
import { surface } from '../tokens/semantic';

interface CalloutProps {
  dotX: number; dotY: number; labelX: number; labelY: number; line1: string; line2: string;
}

interface Shell5050Props {
  videoSrc: string;
  rulerLabel: string;
  callout?: CalloutProps;
  children: React.ReactNode;
  width: number;
  height: number;
}

/**
 * Shell5050 Dark HUD — Estrutura 42/5/53 (Top | Régua | Bottom)
 */
export const Shell5050: React.FC<Shell5050Props> = ({ videoSrc, rulerLabel, callout, children, width, height }) => {
  const frame = useCurrentFrame();
  const barW = interpolate(frame, [0, 1140], [0, 1008], { extrapolateRight: 'clamp' });
  const isClosing = frame >= 950;
  const arrowPulse = 1 + Math.sin(frame * 0.22) * 0.12;

  const getVideoSrc = () => {
    if (frame < 510) return 'pilotos/01_balanca/takes/01_gancho.mp4';
    if (frame < 580) return 'pilotos/01_balanca/takes/02_entrada.mp4';
    if (frame < 830) return 'pilotos/01_balanca/takes/03_prato_tara.mp4';
    if (frame < 950) return 'pilotos/01_balanca/takes/04_precisao.mp4';
    return 'pilotos/01_balanca/takes/05_fechamento.mp4';
  };

  return (
    <AbsoluteFill style={{ width, height, backgroundColor: '#020617', fontFamily: "'Segoe UI', sans-serif" }}>
      {/* PALCO VIVO 2.5D */}
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 0%, #1E293B, #020617)', zIndex: 0 }} />
      <div style={{ position: 'absolute', inset: 0, opacity: 0.15, background: 'linear-gradient(transparent 50%, #ffffff 50%), linear-gradient(90deg, transparent 50%, #ffffff 50%)', backgroundSize: '100px 100px', transform: 'perspective(500px) rotateX(60deg) scale(2)', marginTop: '20%', backgroundPositionY: frame * 0.5, zIndex: 1 }} />

      {!isClosing && (
        <>
          <div style={{ position: 'relative', height: 800, padding: '220px 48px 24px', display: 'flex', flexDirection: 'column', zIndex: 2 }}>
            {children}
          </div>
          <div style={{ position: 'absolute', top: 800, width: 1080, height: 100, background: 'linear-gradient(180deg, #071120, #0D1E36)', zIndex: 30, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ position: 'absolute', left: 36, width: 1008, height: 16, borderRadius: 8, background: 'rgba(255,255,255,0.1)' }} />
            <div style={{ position: 'absolute', left: 36, width: barW, height: 16, borderRadius: 8, background: 'linear-gradient(90deg, #1D4EFF, #00E660)', boxShadow: '0 0 22px #00E660' }} />
            <div style={{ position: 'absolute', bottom: -22, backgroundColor: '#0F172A', border: '2px solid #00E660', borderRadius: 999, padding: '8px 28px', color: '#FFF', fontWeight: 800, fontSize: 24 }}>
              {rulerLabel}
            </div>
          </div>
        </>
      )}

      {/* Inferior (Vídeo) */}
      <div style={{ position: 'absolute', top: isClosing ? 0 : 900, width: 1080, height: isClosing ? 1920 : 1020, overflow: 'hidden' }}>
        <Loop durationInFrames={90}>
          <OffthreadVideo src={staticFile(getVideoSrc())} style={{ width: '100%', height: '100%', objectFit: 'cover' }} muted />
        </Loop>
        {isClosing && (
            <div style={{ position: 'absolute', top: 200, width: '100%', textAlign: 'center', color: '#FFF', fontSize: 72, fontWeight: 900 }}>DÊ ESSE UPGRADE</div>
        )}
        {isClosing && (
            <div style={{ position: 'absolute', bottom: 100, left: 40, fontSize: 80, color: '#FF6B00', transform: `rotate(-45deg) scale(${arrowPulse})` }}>⬃</div>
        )}
      </div>
    </AbsoluteFill>
  );
};