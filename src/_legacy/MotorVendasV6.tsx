import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  useVideoConfig,
  useCurrentFrame,
  interpolate,
  spring,
  OffthreadVideo,
  Audio,
  staticFile,
  Loop,
  Easing,
} from 'remotion';

type SceneProps = { frame: number; fps: number; duration: number };

const C = {
  bg: '#F3F6FA',
  ink: '#0F172A',
  blue: '#1D4EFF',
  green: '#00B84C',
  greenHi: '#00E660',
  red: '#E11D48',
  amber: '#F59E0B',
  white: '#FFFFFF',
  muted: '#64748B',
};

const font = "'Segoe UI', Arial, sans-serif";

const pop = (frame: number, fps: number, delay = 0, config = { damping: 14, stiffness: 180, mass: 0.8 }) =>
  spring({ frame: frame - delay, fps, config });

const slideUp = (frame: number, fps: number, delay = 0, dist = 50) => {
  const p = pop(frame, fps, delay);
  return { opacity: p, transform: `translateY(${(1 - p) * dist}px)` };
};

const Eyebrow: React.FC<{ text: string; color?: string }> = ({ text, color = C.blue }) => (
  <div style={{ fontFamily: font, fontSize: 24, fontWeight: 800, color, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 10, textAlign: 'center' }}>
    {text}
  </div>
);

const Punch: React.FC<{ text: string; color: string; frame: number; fps: number; delay?: number; size?: number }> = ({ text, color, frame, fps, delay = 6, size = 72 }) => {
  const s = pop(frame, fps, delay, { damping: 10, stiffness: 220, mass: 0.7 });
  return (
    <div style={{ fontFamily: font, fontSize: size, fontWeight: 900, color, lineHeight: 1.05, textAlign: 'center', transform: `scale(${0.7 + s * 0.3})`, opacity: s, textShadow: `0 6px 24px ${color}33` }}>
      {text}
    </div>
  );
};

const Beat1: React.FC<SceneProps> = ({ frame, fps }) => {
  const badge = slideUp(frame, fps, 0, 40);
  const title = slideUp(frame, fps, 4, 60);
  const alertPulse = 0.95 + 0.05 * Math.sin(frame * 0.35);
  const lineW = interpolate(frame, [10, 45], [0, 520], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 18 }}>
      <div style={{ ...badge, backgroundColor: C.red, color: C.white, fontFamily: font, fontWeight: 900, fontSize: 26, padding: '12px 28px', borderRadius: 999, letterSpacing: 2, transform: `${badge.transform} scale(${alertPulse})`, boxShadow: `0 0 0 6px ${C.red}22` }}>
        ⚠ ALERTA DIÁRIO
      </div>
      <div style={title}>
        <div style={{ fontFamily: font, fontSize: 34, fontWeight: 800, color: C.ink, textAlign: 'center', marginBottom: 6 }}>UM ERRO SILENCIOSO</div>
        <Punch text="NA SUA COZINHA" color={C.red} frame={frame} fps={fps} delay={8} size={74} />
      </div>
      <div style={{ width: 520, height: 10, backgroundColor: '#E2E8F0', borderRadius: 999, overflow: 'hidden', marginTop: 10 }}>
        <div style={{ width: lineW, height: '100%', backgroundColor: C.red, borderRadius: 999 }} />
      </div>
      <div style={{ fontFamily: font, fontSize: 28, fontWeight: 700, color: C.muted, opacity: interpolate(frame, [30, 45], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}>
        E VOCÊ NEM PERCEBE
      </div>
    </div>
  );
};

const Beat2: React.FC<SceneProps> = ({ frame, fps }) => {
  const p = pop(frame, fps, 0, { damping: 12, stiffness: 140, mass: 0.9 });
  const fill = interpolate(frame, [8, 70], [100, 50], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  const num = Math.round(interpolate(frame, [10, 55], [0, 50], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const shake = frame > 18 && frame < 34 ? Math.sin(frame * 1.8) * 4 : 0;
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 18, transform: `translateX(${shake}px)` }}>
      <Eyebrow text="SEU RESULTADO NA SEMANA" color={C.red} />
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12 }}>
        <div style={{ fontFamily: font, fontSize: 120, fontWeight: 900, color: C.red, lineHeight: 1, transform: `scale(${0.7 + p * 0.3})` }}>-{num}%</div>
        <div style={{ fontFamily: font, fontSize: 34, fontWeight: 800, color: C.ink, marginBottom: 16 }}>DO RESULTADO</div>
      </div>
      <div style={{ width: 860, marginTop: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: font, fontSize: 24, fontWeight: 800, color: C.ink, marginBottom: 10 }}>
          <span>O QUE DEVERIA SER</span>
          <span style={{ color: C.red }}>{100 - Math.round(fill)}% PERDIDO</span>
        </div>
        <div style={{ width: '100%', height: 64, borderRadius: 18, backgroundColor: '#E2E8F0', overflow: 'hidden', border: '3px solid #CBD5E1', position: 'relative' }}>
          <div style={{ width: `${fill}%`, height: '100%', background: 'linear-gradient(90deg, #1D4EFF, #00B84C)', borderRadius: 14 }} />
          <div style={{ position: 'absolute', left: `${fill}%`, top: 0, bottom: 0, width: 6, backgroundColor: C.red, boxShadow: `0 0 18px ${C.red}` }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, fontFamily: font, fontSize: 22, fontWeight: 700 }}>
          <span style={{ color: C.green }}>O QUE SOBRA</span>
          <span style={{ color: C.red, opacity: interpolate(frame, [50, 70], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}>METADE JOGADA FORA</span>
        </div>
      </div>
    </div>
  );
};

const Beat3: React.FC<SceneProps> = ({ frame, fps }) => {
  const needle = Math.sin(frame * 0.28) * 38 + Math.sin(frame * 0.67) * 10;
  const drift = Math.round(18 + Math.abs(Math.sin(frame * 0.22)) * 22);
  const enter = slideUp(frame, fps, 0, 40);
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 16, ...enter }}>
      <Eyebrow text="COLHER CHEIA NO PRATO" color={C.amber} />
      <div style={{ fontFamily: font, fontSize: 64, fontWeight: 900, color: C.ink, textAlign: 'center', lineHeight: 1.1 }}>
        NO <span style={{ color: C.amber }}>OLHÔMETRO</span>
      </div>
      <div style={{ width: 760, height: 120, backgroundColor: C.white, borderRadius: 24, border: '3px solid #E2E8F0', boxShadow: '0 8px 24px rgba(15,23,42,0.06)', position: 'relative', marginTop: 10, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: '10%', right: '10%', top: 56, height: 8, backgroundColor: '#E2E8F0', borderRadius: 99 }} />
        <div style={{ position: 'absolute', left: '50%', top: 20, bottom: 20, width: 4, backgroundColor: C.green, transform: 'translateX(-2px)', borderRadius: 99 }} />
        <div style={{ position: 'absolute', left: `calc(50% + ${needle}px)`, top: 28, width: 28, height: 28, marginLeft: -14, borderRadius: 99, backgroundColor: C.red, boxShadow: `0 0 0 8px ${C.red}22` }} />
        <div style={{ position: 'absolute', left: 30, bottom: 10, fontFamily: font, fontSize: 18, fontWeight: 800, color: C.muted }}>MENOS</div>
        <div style={{ position: 'absolute', right: 30, bottom: 10, fontFamily: font, fontSize: 18, fontWeight: 800, color: C.muted }}>MAIS</div>
      </div>
      <div style={{ display: 'flex', gap: 18, alignItems: 'center', marginTop: 8 }}>
        <div style={{ fontFamily: font, fontSize: 30, fontWeight: 800, color: C.ink }}>DESVIO NO OLHO:</div>
        <div style={{ fontFamily: font, fontSize: 56, fontWeight: 900, color: C.red, minWidth: 140, textAlign: 'center' }}>~{drift}%</div>
      </div>
      <div style={{ fontFamily: font, fontSize: 28, fontWeight: 700, color: C.muted }}>Parece igual, mas nunca tem o mesmo peso.</div>
    </div>
  );
};

const Beat4: React.FC<SceneProps> = ({ frame, fps }) => {
  const p = pop(frame, fps, 0, { damping: 12, stiffness: 140, mass: 0.9 });
  const lineH = interpolate(frame, [8, 55], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  const peakPulse = 1 + 0.08 * Math.sin(frame * 0.5);
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 18, transform: `scale(${p})`, opacity: p }}>
      <Eyebrow text="VARIAÇÃO DO PESO REAL" color={C.amber} />
      <div style={{ width: 760, height: 300, position: 'relative', backgroundColor: C.white, borderRadius: 24, border: '3px solid #E2E8F0', boxShadow: '0 8px 24px rgba(15,23,42,0.06)', padding: 24 }}>
        <div style={{ position: 'absolute', bottom: 60, left: 24, right: 24, height: 140, borderTop: '2px dashed #CBD5E1' }} />
        <div style={{ position: 'absolute', bottom: 60, left: 24, width: 200, fontFamily: font, fontSize: 18, fontWeight: 800, color: C.muted }}>PESO REAL</div>
        <div style={{ position: 'absolute', bottom: 200 + lineH * 1.1, left: 'calc(50% - 10px)', width: 20, height: `${lineH * 1.1}px`, background: `linear-gradient(90deg, ${C.red}, ${C.amber})`, borderRadius: 999, transform: `scaleY(${peakPulse})`, transformOrigin: 'bottom', boxShadow: `0 0 24px ${C.red}44` }} />
        <div style={{ position: 'absolute', bottom: 170, left: 'calc(50% - 120px)', width: 240, fontFamily: font, fontSize: 20, fontWeight: 800, color: C.red, textAlign: 'center', opacity: interpolate(frame, [40, 55], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}>
          PICO +45%
        </div>
      </div>
      <Punch text="+45% DE DESVIO" color={C.red} frame={frame} fps={fps} delay={8} size={80} />
      <div style={{ fontFamily: font, fontSize: 28, fontWeight: 700, color: C.muted }}>De um dia pro outro</div>
    </div>
  );
};

const Beat5: React.FC<SceneProps> = ({ frame, fps }) => {
  const dia = Math.min(Math.max(frame - 18, 0), 6);
  const entries = [0, 4, 8, 12, 16, 20, 24].map((d, i) => {
    const show = i <= dia;
    const s = pop(frame, fps, d * 2, { damping: 14, stiffness: 160, mass: 0.8 });
    return (
      <div key={i} style={{ opacity: show ? s : 0, transform: `scale(${0.6 + s * 0.4})`, fontFamily: font, fontSize: 40, fontWeight: 900, color: i <= dia ? (i < 5 ? C.red : C.green) : '#CBD5E1', textAlign: 'center' }}>
        {['S', 'T', 'Q', 'Q', 'S', 'S', 'D'][i]}
      </div>
    );
  });
  const stamp = interpolate(frame, [40, 55], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const stampRotate = (1 - stamp) * 12;
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 18 }}>
      <Eyebrow text="SUA SEMANA NÃO FECHA" color={C.red} />
      <div style={{ fontFamily: font, fontSize: 40, fontWeight: 900, color: C.ink, textAlign: 'center', lineHeight: 1.15 }}>VOCÊ JURA QUE FEZ TUDO CERTO</div>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', alignItems: 'flex-end', height: 120 }}>{entries}</div>
      <div style={{ position: 'relative', width: 260, height: 260, marginTop: 10 }}>
        <div style={{ position: 'absolute', inset: 0, borderRadius: 130, border: `8px double ${C.red}`, opacity: stamp, transform: `rotate(${stampRotate}deg)`, transformOrigin: 'center center' }} />
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: font, fontSize: 30, fontWeight: 900, color: C.red, opacity: stamp, lineHeight: 1.1 }}>
          CONTA NÃO<br/>FECHA
        </div>
      </div>
    </div>
  );
};

const Beat6: React.FC<SceneProps> = ({ frame, fps }) => {
  const spin = interpolate(frame, [0, 24], [0, 360], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const glowPulse = 1 + 0.1 * Math.sin(frame * 0.4);
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 22 }}>
      <div style={{ width: 150, height: 150, borderRadius: 999, border: `6px double ${C.blue}`, background: `radial-gradient(circle at 40% 40%, ${C.blue}, ${C.blue}44)`, opacity: glowPulse, boxShadow: `0 0 40px ${C.blue}55`, animation: `spin ${2}s linear infinite`, transform: `rotate(${spin}deg)` }} />
      <div style={{ fontFamily: font, fontSize: 24, fontWeight: 800, color: C.blue, textTransform: 'uppercase', letterSpacing: 2, textAlign: 'center' }}>A VIRADA NA BANCADA</div>
      <Punch text="BALANÇA DIGITAL" color={C.blue} frame={frame} fps={fps} delay={4} size={84} />
      <div style={{ fontFamily: font, fontSize: 32, fontWeight: 900, color: C.green }}>✓ DESIGN COMPACTO</div>
      <div style={{ fontFamily: font, fontSize: 28, fontWeight: 700, color: C.muted }}>Muda o jogo na hora.</div>
    </div>
  );
};

const Beat7: React.FC<SceneProps> = ({ frame, fps }) => {
  const items = [
    { texto: 'POTINHOS', detalhe: 'Nada de virar escravo de medida separada', inicioRel: 0, icone: '✕', cor: C.red },
    { texto: 'SUJAR 10 VASILHAS', detalhe: 'Usa o seu próprio prato normal', inicioRel: 80, icone: '✕', cor: C.red },
    { texto: '1 TOQUE ZERA O PRATO', detalhe: 'Função tara automática — serve normal', inicioRel: 192, icone: '✓', cor: C.green },
  ];
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 20 }}>
      <Eyebrow text="ROTINA ZERO ATRITO" color={C.amber} />
      <div style={{ fontFamily: font, fontSize: 40, fontWeight: 900, color: C.ink, textAlign: 'center', lineHeight: 1.15 }}>{items.map((it, i) => {
        const show = frame >= it.inicioRel;
        const s = pop(frame, fps, it.inicioRel, { damping: 12, stiffness: 160, mass: 0.8 });
        return (
          <div key={i} style={{ opacity: show ? s : 0, transform: `translateX(${(1 - s) * 40}px)`, fontFamily: font, fontSize: 28, fontWeight: 900, color: it.cor, textAlign: 'center' }}>
            {it.icone} {it.texto}
          </div>
        );
      })}</div>
      <div style={{ fontFamily: font, fontSize: 22, fontWeight: 700, color: C.muted, textAlign: 'center', lineHeight: 1.4 }}>
        {items.map((it, i) => frame >= it.inicioRel ? <div key={i} style={{ marginTop: 4 }}>{it.detalhe}</div> : null)}
      </div>
    </div>
  );
};

const Beat8: React.FC<SceneProps> = ({ frame, fps }) => {
  const grams = Math.round(interpolate(frame, [10, 55], [0, 1000], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const fill = interpolate(frame, [10, 60], [0, 92], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const pulse = 1 + 0.15 * Math.sin(frame * 0.35);
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 18 }}>
      <Eyebrow text="DE CHUTE PRA 1G DE PRECISÃO" color={C.green} />
      <div style={{ fontFamily: font, fontSize: 110, fontWeight: 900, color: C.green, lineHeight: 1, transform: `scale(${pulse})`, textShadow: `0 0 30px ${C.green}44` }}>
        {grams}g
      </div>
      <div style={{ width: 700, height: 64, borderRadius: 20, backgroundColor: '#E2E8F0', overflow: 'hidden', border: '3px solid #CBD5E1' }}>
        <div style={{ width: `${fill}%`, height: '100%', background: `linear-gradient(90deg, ${C.green}, ${C.greenHi})`, borderRadius: 16, boxShadow: `0 0 24px ${C.green}55` }} />
      </div>
      <div style={{ fontFamily: font, fontSize: 30, fontWeight: 800, color: C.ink }}>EM 3 SEG</div>
      <Punch text="GRAMA POR GRAMA" color={C.green} frame={frame} fps={fps} delay={8} size={78} />
      <div style={{ fontFamily: font, fontSize: 28, fontWeight: 700, color: C.muted }}>Do chute pra precisão exata.</div>
    </div>
  );
};

const Beat9: React.FC<SceneProps> = ({ frame, fps }) => {
  const pulse = 1 + 0.08 * Math.sin(frame * 0.28);
  const ctaPulse = 1 + 0.05 * Math.sin(frame * 0.4);
  const ctaWiggle = Math.sin(frame * 0.5) * 2;
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 22, transform: `scale(${pulse})` }}>
      <Eyebrow text="CHEGA DE SE PERDER NA ROTINA" color={C.red} />
      <Punch text="DÊ ESSE UPGRADE" color={C.red} frame={frame} fps={fps} delay={6} size={92} />
      <div style={{ width: 640, borderRadius: 22, border: `3px solid #FF6B00`, background: C.white, boxShadow: `0 10px 30px rgba(255,107,0,0.18)`, padding: '30px 24px', transform: `scale(${ctaPulse}) rotate(${ctaWiggle}deg)` }}>
        <div style={{ fontFamily: font, fontSize: 28, fontWeight: 800, color: C.ink, textAlign: 'center', marginBottom: 20 }}>
          Compre agora e pague à vista com desconto.
        </div>
        <button style={{ width: '100%', padding: '20px', backgroundColor: '#FF6B00', color: C.white, fontFamily: font, fontSize: 34, fontWeight: 900, textTransform: 'uppercase', border: 'none', borderRadius: 18, cursor: 'pointer', boxShadow: `0 8px 20px rgba(255,107,0,0.45)` }}>
          IR PARA O CARRINHO
        </button>
      </div>
    </div>
  );
};

const BEATS: Record<number, React.FC<SceneProps>> = {
  0: Beat1,
  68: Beat2,
  198: Beat3,
  285: Beat4,
  389: Beat5,
  517: Beat6,
  584: Beat7,
  832: Beat8,
  948: Beat9,
};

export const MotorVendasV6: React.FC<{ fps?: number; width?: number; height?: number; duration?: number; durationSec?: number }> = ({
  fps = 30, width = 1080, height = 1920, duration = 1140, durationSec = 37.994,
}) => {
  const { fps: cfgFps, width: cfgW, height: cfgH } = useVideoConfig();
  const frame = useCurrentFrame();
  const activeBeat = Object.keys(BEATS).map(Number).sort((a, b) => b - a).find((start) => frame >= start);
  const BeatComp = activeBeat ? BEATS[activeBeat] : Beat1;

  const barW = interpolate(frame, [0, 1140], [0, 1008], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ width: cfgW, height: cfgH, backgroundColor: C.bg, fontFamily: font }}>
      <Audio src={staticFile('pilotos/01_balanca_audio.mp3')} />
      <div style={{ position: 'relative', height: 800, padding: '220px 48px 24px', display: 'flex', flexDirection: 'column', zIndex: 2 }}>
        <Sequence from={0} durationInFrames={duration}>
          <BeatComp frame={frame} fps={cfgFps} duration={durationSec} />
        </Sequence>
      </div>
      <div style={{ position: 'absolute', top: 800, width: cfgW, height: 100, background: C.bg, zIndex: 30, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ position: 'absolute', left: 36, width: 1008, height: 16, borderRadius: 8, background: 'rgba(0,0,0,0.1)' }} />
        <div style={{ position: 'absolute', left: 36, width: barW, height: 16, borderRadius: 8, background: 'linear-gradient(90deg, #1D4EFF, #00E660)', boxShadow: '0 0 22px #00E660' }} />
        <div style={{ position: 'absolute', bottom: -22, backgroundColor: '#0F172A', border: '2px solid #00E660', borderRadius: 999, padding: '8px 28px', color: '#FFF', fontWeight: 800, fontSize: 24 }}>
          ANÁLISE REAL
        </div>
      </div>
      <div style={{ position: 'absolute', top: 900, width: cfgW, height: 1020, overflow: 'hidden' }}>
        <Loop durationInFrames={duration}>
          <OffthreadVideo src={staticFile('v5_bottom.mp4')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 35%' }} muted />
        </Loop>
      </div>
    </AbsoluteFill>
  );
};

export const RemotionRoot = MotorVendasV6;
export default MotorVendasV6;
