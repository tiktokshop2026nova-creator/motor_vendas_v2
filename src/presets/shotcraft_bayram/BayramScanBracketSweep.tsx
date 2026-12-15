import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {
  BAYRAM_EASE,
  BayramTitulo,
  BayramVideoCamada,
  BayramVinheta,
  bayramClamp01,
  bayramLerp,
  bayramSeg,
  bayramSoftShadow,
} from './bayram-helpers';
import type {BayramCenaMeta} from './bayram-timeline';

/**
 * PORTADO de `shotcraft_biblioteca/demos/effects/scan-bracket-sweep/ScanBracketSweep.tsx`
 * Fórmulas intactas: `scanAt` (passes=5, seg(t,0.17,0.95,linear), pausa 12% por passe,
 * inOutSin), `tail = TAIL*pow(sNorm,0.75)` (TAIL=82), `lit(cy)=clipOp*exp(-((y-cy)/7)^2)`,
 * cantos com `EASE.overshoot` em janela 0.055 e off=(1-p)*8.
 * Adaptação: canvas 440x240 (DesignStage 480x270) → caixa 760x560 no retrato;
 * a "planilha" vira o take T8 com linhas de diagnóstico do pescoço sob o feixe.
 */
const SCAN_RGB = '91,99,211';
const PASSES = 5;
const TAIL = 82;
const K = 3.1; // escala DesignStage→retrato (480x270 → palco útil)

const inOutSin = (x: number) => 0.5 - Math.cos(Math.PI * bayramClamp01(x)) / 2;
const scanAt = (t: number) => {
  const sp = bayramSeg(t, 0.17, 0.95, linearEase);
  const raw = sp * PASSES;
  const pi = Math.min(PASSES - 1, Math.floor(raw));
  const local = bayramClamp01((raw - pi) / 0.88); // 12% finais de cada passe = pausa total
  const dir = pi % 2 === 0 ? 1 : -1;
  const prog = inOutSin(local);
  return {y: dir === 1 ? prog : 1 - prog, dir};
};
const linearEase = (x: number) => x;

const BOX = {left: 110, top: 500, width: 760, height: 560} as const;
const CORNERS = [
  {dx: -1, dy: -1},
  {dx: 1, dy: -1},
  {dx: -1, dy: 1},
  {dx: 1, dy: 1},
] as const;
const ROWS = ['DEITADO NA CAMA', 'TELA SÓ NA PAREDE', 'PESCOÇO TRAVADO', 'SEM AJUSTE — ALERTA'] as const;

export const BayramScanBracketSweep: React.FC<{cena: BayramCenaMeta}> = ({cena}) => {
  const frame = useCurrentFrame();
  const duracao = cena.fim - cena.inicio;
  const t = Math.min(1, frame / Math.max(1, duracao - 1));
  const dt = 1 / Math.max(1, duracao - 1);

  const dp = bayramSeg(t, 0, 0.11, BAYRAM_EASE.snappy);
  const elev = bayramLerp(dp, 22, 6);
  const {y, dir} = scanAt(t);
  const speed = Math.abs(scanAt(t + dt / 2).y - scanAt(t - dt / 2).y);
  const PEAK = (0.5 * Math.PI) / (((0.78 * 1) / PASSES) * 0.88);
  const sNorm = bayramClamp01(speed / PEAK);
  const tail = TAIL * Math.pow(sNorm, 0.75) * K;
  const clipOp = bayramSeg(t, 0.16, 0.2) * (1 - bayramSeg(t, 0.93, 0.99));
  const scanY = BOX.top + y * BOX.height;
  const lit = (cy: number) => clipOp * Math.exp(-Math.pow((scanY - cy) / (7 * K), 2));

  return (
    <AbsoluteFill style={{backgroundColor: '#0B0D12'}}>
      <BayramVideoCamada
        src={cena.takeSrc}
        startFrom={cena.startFrom}
        duracaoFrames={duracao}
        playbackRate={cena.playbackRate}
        objectPosition={cena.objectPosition}
        estilo={{opacity: 0.65, transform: 'scale(1.5)'}}
      />
      <BayramVinheta forca={0.36} />
      <BayramTitulo linha1="VER DEITADO" linha2="TRAVA O" destaque="PESCOÇO" corDestaque="#EF4444" />
      {/* documento/take sob o feixe */}
      <div
        style={{
          position: 'absolute',
          left: BOX.left,
          top: BOX.top,
          width: BOX.width,
          height: BOX.height,
          borderRadius: 28,
          overflow: 'hidden',
          background: 'rgba(13,16,24,0.72)',
          border: '1px solid rgba(255,255,255,0.14)',
          boxShadow: `${bayramSoftShadow(elev, {strength: 1.4, color: '#000000'})}, inset 0 1px 0 rgba(255,255,255,0.5)`,
          transform: `scale(${bayramLerp(dp, 0.86, 1)})`,
          opacity: bayramClamp01(dp * 3),
        }}
      >
        <div style={{position: 'absolute', inset: 0, opacity: 0.85}}>
          <BayramVideoCamada
            src={cena.takeSrc}
            startFrom={cena.startFrom}
            duracaoFrames={duracao}
            playbackRate={cena.playbackRate}
            objectPosition={cena.objectPosition}
            estilo={{transform: 'scale(1.55)'}}
          />
        </div>
        {ROWS.map((label, r) => {
          const cy = BOX.top + 90 + r * 118;
          const L = lit(cy);
          return (
            <div
              key={label}
              style={{
                position: 'absolute',
                left: 36,
                top: 58 + r * 118,
                padding: '14px 24px',
                borderRadius: 16,
                background: `rgba(91,99,211,${(0.12 + L * 0.5).toFixed(3)})`,
                border: `2px solid rgba(91,99,211,${(0.35 + L * 0.65).toFixed(3)})`,
                color: '#FFFFFF',
                fontFamily: "'Inter', sans-serif",
                fontSize: 38,
                fontWeight: 800,
                letterSpacing: '0.03em',
                textShadow: L > 0.03 ? `0 0 ${Math.round(L * 18)}px rgba(${SCAN_RGB},0.9)` : undefined,
              }}
            >
              {label}
            </div>
          );
        })}
        {/* feixe de varredura: núcleo + halo + cauda direcional */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 0, transform: `translateY(${(y * BOX.height).toFixed(3)}px)`, opacity: clipOp}}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: dir === 1 ? -tail : 0,
              height: tail,
              background: `linear-gradient(${dir === 1 ? '180deg' : '0deg'}, rgba(${SCAN_RGB},0), rgba(${SCAN_RGB},0.20) 70%, rgba(${SCAN_RGB},0.34))`,
              mixBlendMode: 'screen',
            }}
          />
          <div style={{position: 'absolute', left: 0, right: 0, top: -12, height: 24, background: `linear-gradient(180deg, rgba(${SCAN_RGB},0), rgba(${SCAN_RGB},0.30), rgba(${SCAN_RGB},0))`, filter: 'blur(6px)'}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: -1.5, height: 3, background: '#EEF0FF', boxShadow: `0 0 14px rgba(${SCAN_RGB},0.95)`}} />
        </div>
      </div>
      {/* cantos de enquadramento: overshoot de 8px (escalado) ao fechar */}
      {CORNERS.map((c, i) => {
        const t0 = 0.08 + i * 0.022;
        const a = bayramSeg(t, t0, t0 + 0.03);
        const p = BAYRAM_EASE.overshoot(bayramClamp01((t - t0) / 0.055));
        const off = (1 - p) * 8 * K;
        const arm = 64;
        const border = '8px solid #FFFFFF';
        const base: React.CSSProperties = {
          position: 'absolute',
          width: arm,
          height: arm,
          opacity: a,
          filter: `drop-shadow(0 0 10px rgba(${SCAN_RGB},0.8))`,
          transform: `translate(${(-off * c.dx).toFixed(3)}px, ${(-off * c.dy).toFixed(3)}px)`,
        };
        const style: React.CSSProperties = {
          ...base,
          left: c.dx < 0 ? BOX.left - 26 : BOX.left + BOX.width - arm + 26,
          top: c.dy < 0 ? BOX.top - 26 : BOX.top + BOX.height - arm + 26,
          borderTop: c.dy < 0 ? border : undefined,
          borderBottom: c.dy > 0 ? border : undefined,
          borderLeft: c.dx < 0 ? border : undefined,
          borderRight: c.dx > 0 ? border : undefined,
        };
        return <div key={i} style={style} />;
      })}
    </AbsoluteFill>
  );
};
