import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  Loop,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {DivisoriaRaioXPadrao, PalcoPadraoLuminoso} from '../components/PalcoPadraoLuminoso';
import {JanelaVidro3D} from '../components/JanelaVidro3D';
import {PulsoRadarPergunta} from '../components/PulsoRadarPergunta';
import {VarreduraLuzRaioX} from '../components/VarreduraLuzRaioX';

// Teste animado isolado 12s (360 frames @30fps, 1080x1920) — padrao visual v1.
// 4 beats: gancho escuro -> olho -> medidor -> colheres. 100% deterministico.

const FONTE_TITULO = "'Anton', 'Arial Narrow', Impact, sans-serif";
const FONTE_TEXTO = "'Inter', 'Segoe UI', Arial, sans-serif";

const COR = {
  tinta: '#0F172A',
  vermelho: '#EF4444',
  ambar: '#F59E0B',
  azul: '#2563EB',
  // Identidade do canal V5: azul + ciano (verde #10B981 reservado p/ acerto/solucao)
  azulProfundo: '#1D4ED8',
  azulRio: '#0284C7',
  ciano: '#06B6D4',
} as const;

const TAKE_SRC = 'pilotos/01_balanca/takes/01_gancho.mp4';
const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const SAIR = Easing.bezier(0.16, 1, 0.3, 1);

const FontesPadrao: React.FC = () => (
  <style>
    {`@font-face {font-family: 'Anton'; src: url('${staticFile('fonts/Anton.ttf')}') format('truetype'); font-weight: 400;}` +
      `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-Regular.ttf')}') format('truetype'); font-weight: 400;}` +
      `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-SemiBold.ttf')}') format('truetype'); font-weight: 600;}` +
      `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-ExtraBold.ttf')}') format('truetype'); font-weight: 800;}`}
  </style>
);

// Linha revelada por mascara vertical (overflow hidden + translateY por frame).
const MascaraLinha: React.FC<{
  frame: number;
  inicio: number;
  duracao?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({frame, inicio, duracao = 10, style, children}) => {
  const p = interpolate(frame, [inicio, inicio + duracao], [0, 1], {
    ...CLAMP,
    easing: SAIR,
  });
  return (
    <div style={{overflow: 'hidden', ...style}}>
      <div style={{transform: `translateY(${(1 - p) * 112}%)`}}>{children}</div>
    </div>
  );
};

// Linha revelada por mascara lateral (overflow hidden + translateX por frame).
const MascaraLateral: React.FC<{
  frame: number;
  inicio: number;
  duracao?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({frame, inicio, duracao = 10, style, children}) => {
  const p = interpolate(frame, [inicio, inicio + duracao], [0, 1], {
    ...CLAMP,
    easing: SAIR,
  });
  return (
    <div style={{overflow: 'hidden', ...style}}>
      <div style={{transform: `translateX(${(1 - p) * -105}%)`}}>{children}</div>
    </div>
  );
};

// Palavra branca sobre caixa vermelha solida (destaque padrao v1).
const CaixaVermelha: React.FC<{children: React.ReactNode; fontSize: number; padding?: string}> = ({
  children,
  fontSize,
  padding,
}) => (
  <span
    style={{
      display: 'inline-block',
      backgroundColor: COR.vermelho,
      color: '#FFFFFF',
      fontFamily: FONTE_TITULO,
      fontSize,
      lineHeight: 1.08,
      padding: padding ?? `4px 22px 10px`,
      borderRadius: 12,
      marginLeft: 18,
      boxShadow: '0 10px 26px rgba(239,68,68,0.45), 0 0 0 1px rgba(185,28,28,0.35) inset',
      verticalAlign: 'baseline',
    }}
  >
    {children}
  </span>
);

// ---------- BEAT 1: gancho escuro (frames 0-85) ----------
const BeatGancho: React.FC<{frame: number}> = ({frame}) => {
  const pushIn = interpolate(frame, [26, 70], [1, 1.04], CLAMP);
  const pulsoAmbar = 0.55 + Math.sin(Math.max(0, frame - 26) * 0.22) * 0.2;
  const derivaGrade = (frame * 0.5) % 64;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundImage:
          'radial-gradient(ellipse 75% 52% at 50% 46%, #23262E 0%, #16181D 52%, #0B0C0F 100%)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: '-25%',
          top: 1180,
          width: '150%',
          height: 760,
          perspective: 900,
          perspectiveOrigin: '50% 0%',
          WebkitMaskImage:
            'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.8) 30%, #000000 62%)',
          maskImage:
            'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.8) 30%, #000000 62%)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: '100%',
            height: 900,
            transform: 'rotateX(62deg)',
            transformOrigin: '50% 0%',
            backgroundImage:
              'linear-gradient(rgba(37,99,235,0.20) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.20) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
            backgroundPosition: `0px ${-derivaGrade}px`,
          }}
        />
      </div>
      {/* pulso radar padrao atras da pergunta (aneis expandindo por frame) */}
      <div style={{position: 'absolute', left: 40, top: 540, width: 1000, height: 460, zIndex: 1}}>
        <PulsoRadarPergunta
          frame={frame}
          tamanho={920}
          opacidadeMaxima={0.69}
          corPrimaria="#2563EB"
          corSecundaria="#06B6D4"
        />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 600,
          width: 1080,
          textAlign: 'center',
          transform: `scale(${pushIn})`,
          zIndex: 2,
        }}
      >
        <MascaraLinha frame={frame} inicio={0} duracao={10}>
          <div
            style={{
              fontFamily: FONTE_TITULO,
              fontSize: 152,
              lineHeight: 1,
              color: '#FFFFFF',
              textShadow: '0 10px 34px rgba(0,0,0,0.55)',
            }}
          >
            QUANTOS
          </div>
        </MascaraLinha>
        <MascaraLinha frame={frame} inicio={3} duracao={10} style={{marginTop: 18}}>
          <div
            style={{
              display: 'inline-block',
              backgroundColor: COR.vermelho,
              padding: '10px 44px 28px',
              boxShadow:
                '0 22px 44px rgba(0,0,0,0.5), 0 0 34px rgba(239,68,68,0.5), 0 0 0 1px rgba(255,255,255,0.14) inset',
            }}
          >
            <span
              style={{
                fontFamily: FONTE_TITULO,
                fontSize: 152,
                lineHeight: 1,
                color: '#FFFFFF',
                textShadow: '0 6px 18px rgba(0,0,0,0.35)',
              }}
            >
              GRAMAS?
            </span>
          </div>
        </MascaraLinha>
        <MascaraLinha frame={frame} inicio={14} duracao={12} style={{marginTop: 54}}>
          <div
            style={{
              display: 'inline-block',
              backgroundColor: COR.ambar,
              color: '#0F172A',
              fontFamily: FONTE_TEXTO,
              fontSize: 34,
              fontWeight: 800,
              letterSpacing: 3,
              padding: '16px 42px 18px',
              borderRadius: 999,
              boxShadow: `0 0 ${30 + pulsoAmbar * 26}px rgba(245,158,11,${0.45 + pulsoAmbar * 0.3}), 0 14px 30px rgba(0,0,0,0.45)`,
            }}
          >
            GUARDA O PALPITE
          </div>
        </MascaraLinha>
      </div>
    </div>
  );
};

// ---------- BEAT 2: olho (frames 85-175) ----------
const piscada = (frame: number, inicio: number, fim: number): number =>
  interpolate(frame, [inicio, inicio + 3, fim - 3, fim], [1, 0.06, 0.06, 1], CLAMP);

const AnelTecnicoOlho: React.FC<{frame: number}> = ({frame}) => {
  const ticks = Array.from({length: 72}, (_, i) => i * 5);
  return (
    <svg
      width={540}
      height={540}
      viewBox="0 0 540 540"
      style={{position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)'}}
    >
      <defs>
        <radialGradient id="halo-olho" cx="50%" cy="50%" r="50%">
          <stop offset="55%" stopColor="#EF4444" stopOpacity="0" />
          <stop offset="78%" stopColor="#EF4444" stopOpacity="0.20" />
          <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={270} cy={270} r={252} fill="url(#halo-olho)" />
      <g transform={`rotate(${frame * 0.25} 270 270)`}>
        <circle cx={270} cy={270} r={238} fill="none" stroke="rgba(100,116,139,0.55)" strokeWidth={1.6} strokeDasharray="90 40" />
      </g>
      <g transform={`rotate(${-frame * 0.18} 270 270)`}>
        {ticks.map((a) => (
          <line
            key={`tick-${a}`}
            x1={270}
            y1={270 - 222}
            x2={270}
            y2={270 - (a % 25 === 0 ? 204 : 214)}
            stroke="rgba(71,85,105,0.6)"
            strokeWidth={1.4}
            transform={`rotate(${a} 270 270)`}
          />
        ))}
        <circle cx={270} cy={270} r={222} fill="none" stroke="rgba(100,116,139,0.4)" strokeWidth={1.2} />
      </g>
      <g transform={`rotate(${frame * 0.12} 270 270)`}>
        <circle
          cx={270}
          cy={270}
          r={196}
          fill="none"
          stroke={COR.azul}
          strokeWidth={2}
          strokeDasharray="70 26 14 26"
          opacity={0.75}
        />
      </g>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <line
          key={`raio-${a}`}
          x1={270}
          y1={270 - 250}
          x2={270}
          y2={270 - 228}
          stroke="rgba(71,85,105,0.7)"
          strokeWidth={2}
          transform={`rotate(${a} 270 270)`}
        />
      ))}
    </svg>
  );
};

const BeatOlho: React.FC<{frame: number}> = ({frame}) => {
  const respira = interpolate(frame, [79, 118, 148, 175], [1, 1.06, 1.015, 1.045], CLAMP);
  const focoX = Math.sin((frame - 85) * 0.09) * 3;
  const blink = Math.min(piscada(frame, 112, 120), piscada(frame, 148, 156));
  const haloPulso = 0.65 + Math.sin(frame * 0.18) * 0.35;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 900, zIndex: 10}}>
      <div style={{position: 'absolute', left: 0, top: 148, width: 1080, textAlign: 'center'}}>
        <MascaraLinha frame={frame} inicio={79} duracao={10}>
          <div style={{fontFamily: FONTE_TITULO, fontSize: 90, lineHeight: 1.05, color: COR.tinta}}>
            SEU OLHO NÃO MEDE
          </div>
        </MascaraLinha>
        <MascaraLinha frame={frame} inicio={82} duracao={10} style={{marginTop: 22}}>
          <span style={{fontFamily: FONTE_TITULO, fontSize: 90, lineHeight: 1.05, color: COR.tinta}}>
            ELE
          </span>
          <CaixaVermelha fontSize={90}>ESTIMA</CaixaVermelha>
        </MascaraLinha>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 540,
          top: 612,
          width: 540,
          height: 540,
          transform: `translate(-50%, -50%) translateX(${focoX}px)`,
          opacity: haloPulso * 0.25 + 0.75,
        }}
      >
        <AnelTecnicoOlho frame={frame} />
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 368,
            height: 368,
            transform: `translate(-50%, -50%) scale(${respira}) scaleY(${blink})`,
          }}
        >
          <Img
            src={staticFile('teste_padrao_v1/olho_iris.png')}
            style={{width: '100%', height: '100%', objectFit: 'contain'}}
          />
        </div>
      </div>
    </div>
  );
};

// ---------- BEAT 3: medidor (frames 175-270) — técnica híbrida ----------
// Corpo 3D real recortado de referencias/padrao_v1/03_medidor_muda.jpg
// (public/teste_padrao_v1/medidor_corpo.png, extração Python c/ alfa limpo);
// ponteiros/tags animados por cima acompanhando a geometria do recorte.
// Mapa afim uniforme fonte->palco: centro de palco (540,520) = topo (512,624.5),
// escala 1.02; arco-fonte círculo cx=512 cy=1105.9 R=481.4, ±39° do topo.
const MED_CX_S = 512;
const MED_CY_S = 1105.9;
const MED_R_S = 481.4;
const MED_TOP_S = 624.5;
const MED_K = 1.02;
const MED_GX = 540;
const MED_GTOP = 520;
const MED_CY_STAGE = MED_GTOP + (MED_CY_S - MED_TOP_S) * MED_K;
const MED_R_STAGE = MED_R_S * MED_K;
const MED_THETA_MAX = (39 * Math.PI) / 180;
const PONTO_ARCO = (t: number) => {
  const theta = -MED_THETA_MAX + t * 2 * MED_THETA_MAX;
  const xs = MED_CX_S + MED_R_S * Math.sin(theta);
  const ys = MED_CY_S - MED_R_S * Math.cos(theta);
  return {
    x: MED_GX + (xs - MED_CX_S) * MED_K,
    y: MED_GTOP + (ys - MED_TOP_S) * MED_K,
    theta,
  };
};
const NORMAL_ARCO = (theta: number) => ({x: Math.sin(theta), y: -Math.cos(theta)});
const PONTO_RADIO = (thetaGraus: number, rStage: number) => {
  const th = (thetaGraus * Math.PI) / 180;
  return {x: MED_GX + rStage * Math.sin(th), y: MED_CY_STAGE - rStage * Math.cos(th)};
};
const ARCO_RADIO = (a: number, b: number, r: number): string => {
  const p1 = PONTO_RADIO(a, r);
  const p2 = PONTO_RADIO(b, r);
  return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
};

// Tres ponteiros: SEG trava e fica, TER avanca e fica, QUA crava com micro-oscilacao tensa.
const ponteiro1T = (frame: number): number =>
  interpolate(frame, [175, 182, 202, 205], [0.05, 0.05, 0.16, 0.16], CLAMP);
const ponteiro2T = (frame: number): number =>
  interpolate(frame, [202, 208, 228, 232], [0.16, 0.16, 0.5, 0.5], CLAMP);
const ponteiro3T = (frame: number): number => {
  const base = interpolate(frame, [228, 234, 254, 270], [0.5, 0.5, 0.84, 0.84], CLAMP);
  const oscilacao = frame > 254 ? Math.sin((frame - 254) * 1.15) * 0.007 : 0;
  return base + oscilacao;
};

const PonteiroMedidor: React.FC<{t: number; opacidade: number}> = ({t, opacidade}) => {
  const p = PONTO_ARCO(t);
  const n = NORMAL_ARCO(p.theta);
  const tang = {x: Math.cos(p.theta), y: Math.sin(p.theta)};
  const tx = tang.x;
  const ty = tang.y;
  const ponta = {x: p.x + n.x * 118, y: p.y + n.y * 118};
  const ombroL = {x: p.x - tx * 9 + n.x * 10, y: p.y - ty * 9 + n.y * 10};
  const ombroR = {x: p.x + tx * 9 + n.x * 10, y: p.y + ty * 9 + n.y * 10};
  const baseInt = {x: p.x - n.x * 74, y: p.y - n.y * 74};
  const pivo = {x: p.x - n.x * 74, y: p.y - n.y * 74};
  return (
    <g opacity={opacidade}>
      <polygon
        points={`${ponta.x},${ponta.y} ${ombroL.x},${ombroL.y} ${baseInt.x},${baseInt.y} ${ombroR.x},${ombroR.y}`}
        fill="url(#ponteiro-grad)"
        stroke="rgba(15,23,42,0.35)"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <circle cx={pivo.x} cy={pivo.y} r={15} fill="#E2E8F0" stroke="rgba(15,23,42,0.4)" strokeWidth={2.5} />
      <circle cx={pivo.x} cy={pivo.y} r={6.5} fill="#64748B" />
    </g>
  );
};

const EtiquetaMedidor: React.FC<{
  rotulo: string;
  t: number;
  acesa: boolean;
  frame: number;
  chegada: number;
  rotacao: number;
  destaque?: boolean;
}> = ({rotulo, t, acesa, frame, chegada, rotacao, destaque}) => {
  const p = PONTO_ARCO(t);
  const n = NORMAL_ARCO(p.theta);
  const lx = Math.max(122, Math.min(858, p.x + n.x * 132));
  const ly = p.y + n.y * 132;
  const entrada = interpolate(frame, [chegada, chegada + 6], [0, 1], {...CLAMP, easing: SAIR});
  const pulso = destaque && acesa ? 1 + Math.sin(frame * 0.22) * 0.05 : 1;
  const bgTag = destaque && acesa ? '#FEE2E2' : '#FFFFFF';
  const bordaTag = destaque && acesa ? '#EF4444' : acesa ? COR.tinta : 'rgba(100,116,139,0.5)';
  return (
    <>
      {destaque && acesa ? (
        <div
          style={{
            position: 'absolute',
            left: lx,
            top: ly,
            width: 190,
            height: 190,
            borderRadius: '50%',
            transform: `translate(-50%, -50%) scale(${1 + Math.sin(frame * 0.2) * 0.07})`,
            background:
              'radial-gradient(circle, rgba(239,68,68,0.42) 0%, rgba(239,68,68,0.16) 58%, rgba(239,68,68,0) 72%)',
          }}
        />
      ) : null}
      <div
        style={{
          position: 'absolute',
          left: lx,
          top: ly,
          transform: `translate(-50%, -50%) rotate(${rotacao}deg) scale(${entrada * (acesa ? pulso : 1)})`,
          opacity: entrada,
          padding: '8px 20px 11px',
          borderRadius: 14,
          backgroundColor: bgTag,
          border: `2px solid ${bordaTag}`,
          color: destaque && acesa ? '#B91C1C' : COR.tinta,
          fontFamily: FONTE_TITULO,
          fontSize: 36,
          lineHeight: 1,
          boxShadow: acesa ? '0 10px 22px rgba(15,23,42,0.22)' : '0 6px 14px rgba(15,23,42,0.12)',
          whiteSpace: 'nowrap',
        }}
      >
        {rotulo}
        {/* rabo do balao apontando para a ponta do ponteiro */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: -9,
            width: 16,
            height: 16,
            transform: 'translateX(-50%) rotate(45deg)',
            backgroundColor: bgTag,
            borderRight: `2px solid ${bordaTag}`,
            borderBottom: `2px solid ${bordaTag}`,
            borderBottomRightRadius: 4,
          }}
        />
      </div>
    </>
  );
};

const BeatMedidor: React.FC<{frame: number}> = ({frame}) => {
  const segAcesa = frame >= 202;
  const terAcesa = frame >= 228;
  const quaAcesa = frame >= 254;
  const op2 = interpolate(frame, [200, 206], [0, 1], CLAMP);
  const op3 = interpolate(frame, [226, 232], [0, 1], CLAMP);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 900, zIndex: 10}}>
      <div style={{position: 'absolute', left: 0, top: 148, width: 1080, textAlign: 'center'}}>
        <MascaraLinha frame={frame} inicio={175} duracao={10}>
          <span style={{fontFamily: FONTE_TITULO, fontSize: 92, lineHeight: 1.05, color: COR.tinta}}>
            A ESTIMATIVA
          </span>
          <CaixaVermelha fontSize={92}>MUDA</CaixaVermelha>
        </MascaraLinha>
        <MascaraLinha frame={frame} inicio={178} duracao={10} style={{marginTop: 20}}>
          <div style={{fontFamily: FONTE_TITULO, fontSize: 54, lineHeight: 1.1, color: COR.tinta}}>
            DE UM DIA PRO OUTRO
          </div>
        </MascaraLinha>
      </div>
      {/* anéis técnicos finos girando atrás + sombra de contato no piso */}
      <svg width={1080} height={900} viewBox="0 0 1080 900" style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <filter id="medidor-sombra" x="-20%" y="-60%" width="140%" height="220%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
        </defs>
        <g transform={`rotate(${frame * 0.05} ${MED_GX} ${MED_CY_STAGE})`}>
          <path d={ARCO_RADIO(-46, 46, MED_R_STAGE + 58)} fill="none" stroke="rgba(29,78,216,0.34)" strokeWidth={1.6} />
          <path d={ARCO_RADIO(-46, 46, MED_R_STAGE + 96)} fill="none" stroke="rgba(2,132,199,0.20)" strokeWidth={1.4} strokeDasharray="42 16" />
        </g>
        <path d={ARCO_RADIO(-38, 38, MED_R_STAGE - 118)} fill="none" stroke="rgba(2,132,199,0.26)" strokeWidth={1.6} />
        <line x1={PONTO_RADIO(0, MED_R_STAGE + 104).x} y1={PONTO_RADIO(0, MED_R_STAGE + 104).y} x2={PONTO_RADIO(0, MED_R_STAGE + 140).x} y2={PONTO_RADIO(0, MED_R_STAGE + 140).y} stroke="rgba(6,182,212,0.42)" strokeWidth={1.6} />
        <line x1={PONTO_RADIO(-1.6, MED_R_STAGE + 122).x} y1={PONTO_RADIO(-1.6, MED_R_STAGE + 122).y} x2={PONTO_RADIO(1.6, MED_R_STAGE + 122).x} y2={PONTO_RADIO(1.6, MED_R_STAGE + 122).y} stroke="rgba(6,182,212,0.42)" strokeWidth={1.6} />
        {/* sombra longa difusa projetada no piso + sombra interna no oco do arco */}
        <ellipse cx={MED_GX} cy={722} rx={370} ry={24} fill="rgba(15,23,42,0.12)" filter="url(#medidor-sombra)" />
        <path d={ARCO_RADIO(-36, 36, MED_R_STAGE - 72)} fill="none" stroke="rgba(15,23,42,0.08)" strokeWidth={40} strokeLinecap="round" filter="url(#medidor-sombra)" />
      </svg>
      {/* corpo 3D real do medidor (recorte do styleframe) com sombra de contato */}
      <div
        style={{
          position: 'absolute',
          left: 146.2,
          top: 434.8,
          width: 788.5,
          height: 280.5,
          filter: 'drop-shadow(0 16px 16px rgba(15,23,42,0.20))',
        }}
      >
        <Img
          src={staticFile('teste_padrao_v1/medidor_corpo.png')}
          style={{width: '100%', height: '100%', objectFit: 'fill'}}
        />
      </div>
      {/* peças móveis por cima do vidro real: ponteiros SEG/TER/QUA */}
      <svg width={1080} height={900} viewBox="0 0 1080 900" style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <linearGradient id="ponteiro-grad" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#94A3B8" />
            <stop offset="55%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#F8FAFC" />
          </linearGradient>
        </defs>
        <PonteiroMedidor t={ponteiro1T(frame)} opacidade={1} />
        <PonteiroMedidor t={ponteiro2T(frame)} opacidade={op2} />
        <PonteiroMedidor t={ponteiro3T(frame)} opacidade={op3} />
      </svg>
      <EtiquetaMedidor rotulo="SEG" t={0.16} acesa={segAcesa} frame={frame} chegada={198} rotacao={-16} />
      <EtiquetaMedidor rotulo="TER" t={0.5} acesa={terAcesa} frame={frame} chegada={224} rotacao={0} />
      <EtiquetaMedidor rotulo="QUA" t={0.84} acesa={quaAcesa} frame={frame} chegada={250} rotacao={16} destaque />
    </div>
  );
};

// ---------- BEAT 4: colheres + ≠ (frames 270-360) ----------
const ColherLado: React.FC<{
  frame: number;
  src: string;
  largura: number;
  proporcao: number;
  esquerda: boolean;
  chegada: number;
  aproximacao: number;
  posX: number;
  posY: number;
  escala: number;
}> = ({frame, src, largura, proporcao, esquerda, chegada, aproximacao, posX, posY, escala}) => {
  const p = interpolate(frame, [chegada, chegada + 16], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });
  const deslize = (1 - p) * (esquerda ? -240 : 240);
  const altura = Math.round(largura * proporcao);
  // 100% invisível antes do frame exato de entrada (sem pontas vazando)
  const opacidade = interpolate(frame, [chegada, chegada + 4], [0, 1], CLAMP);
  return (
    <div
      style={{
        position: 'absolute',
        left: posX,
        top: posY,
        width: largura,
        height: altura,
        opacity: opacidade,
        transform: `translateX(${deslize + aproximacao}px) scale(${escala})`,
        transformOrigin: '50% 50%',
      }}
    >
      {/* sombra suave de contato sob a colher */}
      <div
        style={{
          position: 'absolute',
          left: '14%',
          top: '86%',
          width: '72%',
          height: 30,
          borderRadius: '50%',
          background:
            'radial-gradient(ellipse at center, rgba(0,0,0,0.40) 0%, rgba(0,0,0,0.16) 55%, rgba(0,0,0,0) 78%)',
          opacity: p * 0.9,
        }}
      />
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
    </div>
  );
};

// Rotulo discreto sob cada colher (entra apos a colher pousar, sem som proprio)
const RotuloColher: React.FC<{
  frame: number;
  texto: string;
  centroX: number;
  chegada: number;
  corTexto: string;
  corBorda: string;
}> = ({frame, texto, centroX, chegada, corTexto, corBorda}) => {
  const p = interpolate(frame, [chegada, chegada + 10], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });
  return (
    <div
      style={{
        position: 'absolute',
        left: centroX,
        top: 292,
        transform: `translate(-50%, ${(1 - p) * 10}px)`,
        opacity: p,
        padding: '8px 22px 11px',
        borderRadius: 999,
        backgroundColor: 'rgba(15, 23, 38, 0.55)',
        border: `1.5px solid ${corBorda}`,
        color: corTexto,
        fontFamily: FONTE_TEXTO,
        fontSize: 25,
        fontWeight: 800,
        letterSpacing: 4,
        lineHeight: 1,
        whiteSpace: 'nowrap',
      }}
    >
      {texto}
    </div>
  );
};

const BeatColheres: React.FC<{frame: number}> = ({frame}) => {
  const aproximacao = interpolate(frame, [325, 360], [0, 8], CLAMP);
  const carimbo = interpolate(frame, [314, 324], [1.25, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.exp),
  });
  const carimboOp = interpolate(frame, [314, 318], [0, 1], CLAMP);
  const brilhoNe = 0.5 + Math.sin(frame * 0.18) * 0.18;
  // Colunas simetricas: centros x=242 (cheia) e x=726 (rasa) na janela de 968px.
  // Base de 492px com escala contida de 0.78 -> ~384px visuais por colher,
  // com respiro claro ao centro para o ≠.
  const ESCALA_COLHER = 0.78;
  const LARGURA_BASE_COLHER = 492;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 900, zIndex: 10}}>
      {/* janela de vidro unificada sobre o palco escuro 3D (progressoEscuro=1):
          titulo no topo + duas colunas limpas de colheres, sem caixa dupla */}
      <JanelaVidro3D
        frame={frame}
        inicio={270}
        conteudoEntradaLateral
        temaEscuro
        corHalo={COR.azulRio}
        corVarredura={COR.ciano}
        style={{left: 56, top: 88, width: 968, height: 692}}
      >
        <div style={{position: 'absolute', left: 0, top: 32, width: 968, textAlign: 'center'}}>
          <MascaraLateral frame={frame} inicio={274} duracao={10}>
            <div style={{fontFamily: FONTE_TITULO, fontSize: 86, lineHeight: 1.06, color: '#FFFFFF'}}>
              HOJE CHEIA
            </div>
          </MascaraLateral>
          <MascaraLateral frame={frame} inicio={277} duracao={10} style={{marginTop: 18}}>
            <span style={{fontFamily: FONTE_TITULO, fontSize: 86, lineHeight: 1.06, color: '#FFFFFF'}}>
              AMANHÃ
            </span>
            <CaixaVermelha fontSize={86}>RASA</CaixaVermelha>
          </MascaraLateral>
        </div>
        {/* palco das colheres recortado estrito (overflow hidden): nada vaza no frame 270 */}
        <div style={{position: 'absolute', left: 0, top: 282, width: 968, height: 356, overflow: 'hidden'}}>
          <ColherLado
            frame={frame}
            src="teste_padrao_v1/colher_cheia.png"
            largura={LARGURA_BASE_COLHER}
            proporcao={284 / 458}
            escala={ESCALA_COLHER}
            esquerda
            chegada={282}
            aproximacao={aproximacao}
            posX={242 - LARGURA_BASE_COLHER / 2}
            posY={-7}
          />
          <ColherLado
            frame={frame}
            src="teste_padrao_v1/colher_rasa.png"
            largura={LARGURA_BASE_COLHER}
            proporcao={289 / 453}
            escala={ESCALA_COLHER}
            esquerda={false}
            chegada={296}
            aproximacao={-aproximacao}
            posX={726 - LARGURA_BASE_COLHER / 2}
            posY={-15}
          />
          <RotuloColher frame={frame} texto="CHEIA" centroX={242} chegada={296} corTexto="#67E8F9" corBorda="rgba(6,182,212,0.55)" />
          <RotuloColher frame={frame} texto="RASA" centroX={726} chegada={310} corTexto="#FCA5A5" corBorda="rgba(239,68,68,0.55)" />
          {/* halo vermelho suave atras do ≠ */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '60%',
              width: 280,
              height: 280,
              borderRadius: '50%',
              transform: 'translate(-50%, -50%)',
              opacity: carimboOp * (0.45 + brilhoNe * 0.35),
              background:
                'radial-gradient(circle, rgba(239,68,68,0.34) 0%, rgba(239,68,68,0.12) 55%, rgba(239,68,68,0) 72%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '60%',
              transform: `translate(-50%, -50%) rotate(-8deg) scale(${carimbo})`,
              opacity: carimboOp,
              fontFamily: FONTE_TEXTO,
              fontSize: 158,
              fontWeight: 800,
              lineHeight: 1,
              color: COR.vermelho,
              textShadow: `0 7px 0 #B91C1C, 0 0 ${22 + brilhoNe * 26}px rgba(239,68,68,${0.4 + brilhoNe * 0.3}), 0 16px 30px rgba(0,0,0,0.5)`,
            }}
          >
            ≠
          </div>
        </div>
      </JanelaVidro3D>
    </div>
  );
};

// ---------- Composicao ----------
export const TestePadrao4Frames12s: React.FC = () => {
  const frame = useCurrentFrame();
  const progresso = interpolate(frame, [70, 85, 360], [0, 0.05, 0.38], CLAMP);
  const revelaClaro = interpolate(frame, [70, 85], [0, 1], {
    ...CLAMP,
    easing: Easing.inOut(Easing.cubic),
  });
  // virada de palco claro -> escuro 3D (frames 268-278)
  const progressoEscuro = interpolate(frame, [268, 278], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });
  return (
    <AbsoluteFill style={{backgroundColor: '#0B0C0F', overflow: 'hidden'}}>
      <FontesPadrao />
      {/* metade inferior: video placeholder limpo (y 900-1920) */}
      <div style={{position: 'absolute', left: 0, top: 900, width: 1080, height: 1020, backgroundColor: '#000000', overflow: 'hidden'}}>
        <Loop durationInFrames={300}>
          <OffthreadVideo
            src={staticFile(TAKE_SRC)}
            muted
            style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 35%'}}
          />
        </Loop>
      </div>
      {/* metade superior: palco claro de estudio */}
      <PalcoPadraoLuminoso frame={frame} progressoEscuro={progressoEscuro} />
      {frame >= 79 && frame < 175 ? <BeatOlho frame={frame} /> : null}
      {frame >= 175 && frame < 270 ? <BeatMedidor frame={frame} /> : null}
      {frame >= 270 ? <BeatColheres frame={frame} /> : null}
      {/* varredura luminosa da virada claro -> escuro (frames 268-278) */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 900, zIndex: 20}}>
        <VarreduraLuzRaioX
          frame={frame}
          inicio={268}
          duracaoVarredura={10}
          repetir={false}
          cor="#67E8F9"
          opacidadeMaxima={0.22}
          raio={0}
        />
      </div>
      <DivisoriaRaioXPadrao progresso={progresso} />
      {/* camada escura do gancho sobre tudo ate o corte 70-85 */}
      {frame < 85 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 40,
            clipPath: `inset(${revelaClaro * 100}% 0 0 0)`,
          }}
        >
          <BeatGancho frame={frame} />
        </div>
      ) : null}
      {/* Economia sonora V5: SFX reais CC0 (public/sfx_banco/) so nos marcos principais */}
      {/* Beat 1 (gancho): impacto na abertura, clique baixo na pilula ambar, ar no corte 100% -> 50/50 */}
      <Sequence from={0} durationInFrames={16}>
        <Audio src={staticFile('sfx_banco/01_impacto_grave.mp3')} volume={0.5} />
      </Sequence>
      <Sequence from={14} durationInFrames={10}>
        <Audio src={staticFile('sfx_banco/06_clique_micro.mp3')} volume={0.25} />
      </Sequence>
      <Sequence from={70} durationInFrames={14}>
        <Audio src={staticFile('sfx_banco/03_ar_corte_curto.mp3')} volume={0.3} />
      </Sequence>
      {/* Beat 2 (olho): clique sutil apenas nas piscadas principais */}
      <Sequence from={120} durationInFrames={10}>
        <Audio src={staticFile('sfx_banco/06_clique_micro.mp3')} volume={0.24} />
      </Sequence>
      <Sequence from={156} durationInFrames={10}>
        <Audio src={staticFile('sfx_banco/06_clique_micro.mp3')} volume={0.24} />
      </Sequence>
      {/* Beat 3 (medidor): tique em SEG/TER, trava seca ao cravar em QUA */}
      <Sequence from={202} durationInFrames={10}>
        <Audio src={staticFile('sfx_banco/08_tique_medidor.mp3')} volume={0.25} />
      </Sequence>
      <Sequence from={228} durationInFrames={10}>
        <Audio src={staticFile('sfx_banco/08_tique_medidor.mp3')} volume={0.25} />
      </Sequence>
      <Sequence from={254} durationInFrames={12}>
        <Audio src={staticFile('sfx_banco/09_trava_numero.mp3')} volume={0.4} />
      </Sequence>
      {/* Beat 4 (colheres): apenas 2 impactos limpos — ar da virada + carimbo do ≠ central */}
      <Sequence from={268} durationInFrames={12}>
        <Audio src={staticFile('sfx_banco/04_ar_virada_pesada.mp3')} volume={0.35} />
      </Sequence>
      <Sequence from={314} durationInFrames={14}>
        <Audio src={staticFile('sfx_banco/11_carimbo_seco.mp3')} volume={0.45} />
      </Sequence>
    </AbsoluteFill>
  );
};
