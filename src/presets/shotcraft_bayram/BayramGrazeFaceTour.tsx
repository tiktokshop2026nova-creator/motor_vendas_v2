import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {BayramTitulo, BayramVideoCamada, BayramVinheta, bayramClamp01} from './bayram-helpers';
import type {BayramCenaMeta} from './bayram-timeline';

/**
 * PORTADO de `shotcraft_biblioteca/demos/camera/graze-face-tour/GrazeFaceTour.tsx`
 * (constantes intactas): `cruise` (A=0.3, inPart quadrática), Plane com
 * `perspective:1050, perspectiveOrigin:'50% 46%'`,
 * `scale(cam.scale) rotateX(rx) rotateY(ry) rotateZ(roll)` com roll=rz+(p-0.5)*2,
 * cam do segmento 1 (rx12 ry30 rz-6 scale0.95) e máscara DOF radial que segue o foco.
 * Adaptação única: o "painel" vira o take T1 em tela cheia (coords x/y do original
 * 1920x1080 reduzidas ao retrato) e o título entra na safe zone, sem cobrir o rosto.
 */
const cruise = (u: number, first: boolean, last: boolean): number => {
  const A = 0.3;
  const k = 1 / (1 - (first ? A / 2 : 0) - (last ? A / 2 : 0));
  const inPart = (x: number) => (x < A ? (x * x) / (2 * A) : x - A / 2);
  if (first && u <= A) return k * inPart(Math.max(0, u));
  if (last && u >= 1 - A) return 1 - k * inPart(Math.max(0, 1 - u));
  return first ? k * inPart(u) : k * u;
};

const CAM = {rx: 12, ry: 30, rz: -6, scale: 0.95, x: [200, 280], y: [120, -380]} as const;

export const BayramGrazeFaceTour: React.FC<{cena: BayramCenaMeta}> = ({cena}) => {
  const frame = useCurrentFrame();
  const duracao = cena.fim - cena.inicio;
  const u = frame / Math.max(1, duracao);
  const p = cruise(u, true, true);
  const x = CAM.x[0] + (CAM.x[1] - CAM.x[0]) * p;
  const y = CAM.y[0] + (CAM.y[1] - CAM.y[0]) * p;
  const roll = CAM.rz + (p - 0.5) * 2; // ±1° de roll lento, como no original
  // Foco DOF: no original FX/FY interpola entre segmentos em janelas de 10f;
  // aqui o foco desliza rosto→caixa ao longo dos 72f do gancho.
  const focusX = 44 + (54 - 44) * bayramClamp01((frame - 20) / 24);
  const focusY = 46 + (58 - 46) * bayramClamp01((frame - 20) / 24);

  // As DUAS cópias (nítida + DOF) vivem no MESMO plano transformado — no original
  // ambas chamam <Stage/> dentro do mesmo Plane; desencontrar os planos quebra o efeito.
  const videoPlano = (
    <AbsoluteFill style={{perspective: 1050, perspectiveOrigin: '50% 46%'}}>
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: 0,
          height: 0,
          transformStyle: 'preserve-3d',
          transform: `scale(${CAM.scale}) rotateX(${CAM.rx}deg) rotateY(${CAM.ry}deg) rotateZ(${roll}deg)`,
        }}
      >
        <div style={{position: 'absolute', transform: `translate3d(${x}px, ${y}px, 0)`}}>
          {/* plano 150% maior que o palco: rotateY(30°) nunca revela a borda no retrato */}
          <div style={{position: 'relative', transform: 'translate(-50%, -50%)', width: 1620, height: 2880}}>
            <BayramVideoCamada
              src={cena.takeSrc}
              startFrom={cena.startFrom}
              duracaoFrames={duracao}
              playbackRate={cena.playbackRate}
              objectPosition={cena.objectPosition}
            />
            <div
              style={{
                position: 'absolute',
                left: -30,
                top: 0,
                width: 10,
                height: '100%',
                borderRadius: 5,
                background: 'linear-gradient(180deg, #ffc2de, #b99bff)',
                filter: 'blur(2px)',
                opacity: 0.5,
              }}
            />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );

  return (
    <AbsoluteFill style={{backgroundColor: '#07060c'}}>
      {videoPlano}
      {/* DOF em espaço de tela do original: blur 15px fora do foco (aqui 9px p/ não borrar o rosto) */}
      <AbsoluteFill
        style={{
          filter: 'blur(9px)',
          WebkitMaskImage: `radial-gradient(ellipse 58% 52% at ${focusX}% ${focusY}%, transparent 34%, rgba(0,0,0,0.85) 72%, black 92%)`,
          maskImage: `radial-gradient(ellipse 58% 52% at ${focusX}% ${focusY}%, transparent 34%, rgba(0,0,0,0.85) 72%, black 92%)`,
        }}
      >
        {videoPlano}
      </AbsoluteFill>
      <BayramVinheta forca={0.4} />
      <BayramTitulo linha1="MENOR QUE UMA" linha2="CAIXA DE" destaque="SAPATO" corDestaque="#F59E0B" />
    </AbsoluteFill>
  );
};
