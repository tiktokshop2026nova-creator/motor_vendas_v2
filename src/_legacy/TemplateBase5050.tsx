import React from 'react';
import {
  AbsoluteFill,
  Loop,
  OffthreadVideo,
  staticFile,
  interpolate,
  useCurrentFrame,
  Easing,
} from 'remotion';
import {cicloFrame, pulso} from '../tokens';

const TOTAL_FRAMES = 300;

export const TemplateBase5050: React.FC = () => {
  const frame = useCurrentFrame();

  // -----------------------
  // METADE SUPERIOR
  // -----------------------
  const topSectionStyle: React.CSSProperties = {
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#F3F6FA',
    paddingTop: 220,
    height: 800,
    fontFamily: "'Segoe UI', Arial, sans-serif",
  };

  const watermarkStyle: React.CSSProperties = {
    position: 'absolute',
    inset: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 160,
    fontWeight: 900,
    color: 'rgba(15, 23, 42, 0.045)',
    textTransform: 'uppercase',
    pointerEvents: 'none',
    transform: 'translate(-50%, -50%)',
  };

  const titleStyle: React.CSSProperties = {
    marginTop: 0,
    fontFamily: "'Segoe UI', Arial, sans-serif",
    fontSize: 52,
    fontWeight: 900,
    color: '#0F172A',
    letterSpacing: -0.5,
    textAlign: 'center',
    width: '100%',
  };

  // -----------------------
  // COLUNA ESQUERDA: 3 barras
  // -----------------------
  const leftColumnStyle: React.CSSProperties = {
    width: 580,
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
    alignItems: 'flex-start',
  };

  const barBlockStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    width: '100%',
  };

  const barRowStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  };

  const labelStyle: React.CSSProperties = {
    fontFamily: "'Segoe UI', Arial, sans-serif",
    fontSize: 30,
    fontWeight: 900,
    color: '#0F172A',
  };

  const percentStyle: React.CSSProperties = {
    fontFamily: "'Segoe UI', Arial, sans-serif",
    fontSize: 30,
    fontWeight: 900,
    color: '',
  };

  const barBoxStyle: React.CSSProperties = {
    width: '100%',
    height: 38,
    borderRadius: 14,
    border: '3px solid',
    backgroundColor: '#FFFFFF',
    padding: 4,
    marginTop: 4,
    overflow: 'hidden',
  };

  // Bug 1: fillStyle now uses percentage-based width with interpolate and extrapolateRight: 'clamp'
  const fillStyle = (cor: string, targetPct: number) => ({
    height: '100%',
    borderRadius: 9,
    background: `linear-gradient(90deg, ${cor}, rgba(255,255,255,0.3))`,
    width: `${interpolate(frame, [0, 45], [0, targetPct], { extrapolateRight: 'clamp' })}%`,
  });

  // -----------------------
  // COLUNA DIREITA: carimbo
  // -----------------------
  const rightColumnStyle: React.CSSProperties = {
    width: 340,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  };

  // Stamp container - transparent background, correct dimensions, border, flex layout
  const stampContainerStyle: React.CSSProperties = {
    width: 245,
    height: 245,
    borderRadius: '50%',
    border: '6px double #1E40AF',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '24px 0',
    transform: 'rotate(-12deg)',
    // No backgroundColor - transparent fundo
  };

  // Stars style: "★ ★ ★" fontSize 28, color #0D9488
  const starStyle: React.CSSProperties = {
    fontSize: 28,
    color: '#0D9488',
    fontFamily: "'Segoe UI', Arial, sans-serif",
  };

  // Central stripe: white background with double border, centered text
  const stripeStyle: React.CSSProperties = {
    backgroundColor: '#FFFFFF',
    border: '4px double #1E40AF',
    borderRadius: 12,
    padding: '10px 18px',
    width: 310,
    textAlign: 'center',
  };

  const aprovadoStyle: React.CSSProperties = {
    fontSize: 28,
    fontWeight: 900,
    color: '#1E40AF',
    fontFamily: "'Segoe UI', Arial, sans-serif",
  };

  const valeStyle: React.CSSProperties = {
    fontSize: 17,
    fontWeight: 900,
    color: '#1E40AF',
    fontFamily: "'Segoe UI', Arial, sans-serif",
  };

  // -----------------------
  // RÉGUA CENTRAL
  // -----------------------
  const rulerStyle: React.CSSProperties = {
    position: 'absolute',
    top: 800,
    left: 0,
    width: 1080,
    height: 100,
    zIndex: 30,
    pointerEvents: 'none',
    background: 'linear-gradient(180deg, #071120, #0D1E36, #071120)',
  };

  const topBorderStyle: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 1080,
    height: 4,
    background: 'linear-gradient(90deg, #1D63ED, #10B981, #1D63ED)',
    pointerEvents: 'none',
  };

  const bottomBorderStyle: React.CSSProperties = {
    position: 'absolute',
    top: 96,
    left: 0,
    width: 1080,
    height: 4,
    background: 'linear-gradient(90deg, #1D63ED, #10B981, #1D63ED)',
    pointerEvents: 'none',
  };

  // Tick marks with alternating heights, color rgba(148,163,184,0.55)
  const tickMarks = Array.from({ length: 72 }).map((_, i) => {
    const x = 36 + (i * 1080) / 71;
    return (
      <div
        key={i}
        style={{
          position: 'absolute',
          left: `${x}px`,
          top: 0,
          width: 2,
          height: i % 2 === 0 ? 10 : 18,
          backgroundColor: 'rgba(148, 163, 184, 0.55)',
          pointerEvents: 'none',
        }}
      />
    );
  });

  // -----------------------
  // LUMINOUS BAR AND CURSOR
  // -----------------------
  const barW = interpolate(frame, [0, 299], [0, 1008], { extrapolateRight: 'clamp' });

  const luminousBarStyle: React.CSSProperties = {
    position: 'absolute',
    left: 36,
    top: '50%',
    transform: 'translateY(-50%)',
    height: 16,
    borderRadius: 8,
    width: barW,
    background: 'linear-gradient(90deg, #2563EB, #10B981)',
    boxShadow: '0 0 22px #10B981',
    zIndex: 2,
  };

  const cursorStyle: React.CSSProperties = {
    position: 'absolute',
    left: 36 + barW - 4,
    top: '50%',
    transform: 'translateY(-50%)',
    width: 8,
    height: 50,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
    boxShadow: '0 0 18px #34D399, 0 0 8px #FFFFFF',
    zIndex: 3,
  };

  // Pill ● ANÁLISE REAL centralizada na base
  const pillBaseStyle: React.CSSProperties = {
    position: 'absolute',
    bottom: -22,
    left: '50%',
    transform: 'translateX(-50%)',
    backgroundColor: '#091426',
    border: '2px solid #10B981',
    borderRadius: 999,
    padding: '8px 28px',
    pointerEvents: 'none',
    zIndex: 4,
  };

  const pillBolliStyle: React.CSSProperties = {
    width: 12,
    height: 12,
    borderRadius: 999,
    backgroundColor: '#10B981',
    flexShrink: 0,
    marginRight: 8,
  };

  const pillTextoStyle: React.CSSProperties = {
    color: '#FFFFFF',
    fontWeight: 800,
    fontSize: 24,
    letterSpacing: 1.5,
    fontFamily: "'Segoe UI', Arial, sans-serif",
  };

  // -----------------------
  // METADE INFERIOR
  // -----------------------
  const bottomSectionStyle: React.CSSProperties = {
    position: 'absolute',
    top: 900,
    left: 0,
    width: 1080,
    height: 1020,
    overflow: 'hidden',
  };

  const videoSrc = staticFile('pilotos/01_balanca/takes/01_gancho.mp4');

  // Bug 4: Loop uses real clip duration (90 frames for 3s video)
  const videoLoop = (
    <Loop durationInFrames={90}>
      <OffthreadVideo
        src={videoSrc}
        muted
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center 35%',
        }}
      />
    </Loop>
  );

  // Vinheta suave no rodapé (área do TikTok Shop)
  const vignetteStyle: React.CSSProperties = {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: '100%',
    height: 360,
    background: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.48) 100%)',
    zIndex: 10,
    pointerEvents: 'none',
  };

  // Callout completo (acima do carrinho e fora dos ícones da direita, zIndex: 25)
  const calloutSvgStyle: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 1080,
    height: 1020,
    pointerEvents: 'none',
    zIndex: 25,
  };

  // Ponto azul concêntrico
  const blueDotStyle: React.CSSProperties = {
    position: 'absolute',
    left: 480,
    top: 410,
    width: 40,
    height: 40,
    borderRadius: '50%',
    backgroundColor: 'rgba(59,130,246,0.35)',
    border: '3px solid #60A5FA',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 26,
  };

  const dotInnerStyle: React.CSSProperties = {
    width: 16,
    height: 16,
    borderRadius: 999,
    backgroundColor: '#2563EB',
  };

  // Etiqueta branca
  const labelStyleBottom: React.CSSProperties = {
    position: 'absolute',
    left: 70,
    top: 180,
    zIndex: 27,
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#FFFFFF',
    padding: '14px 22px',
    borderRadius: 16,
    boxShadow: '0 10px 28px rgba(0,0,0,0.28)',
  };

  const labelTextStyle: React.CSSProperties = {
    color: '#0F172A',
    fontWeight: 800,
    fontSize: 24,
    fontFamily: "'Segoe UI', Arial, sans-serif",
  };

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: 1080,
        height: 1920,
        overflow: 'hidden',
        backgroundColor: '#F3F6FA',
        fontFamily: "'Segoe UI', 'Inter', Arial, Helvetica, sans-serif",
      }}
    >
      {/* --- METADE SUPERIOR --- */}
      <div style={topSectionStyle}>
        <div style={watermarkStyle}>TESTE REAL</div>
        <h1 style={titleStyle}>DESEMPENHO REAL NO TESTE</h1>
        <div style={{ display: 'flex', padding: '44px 48px 0', gap: 36, alignItems: 'center' }}>
          <div style={leftColumnStyle}>
            {['BATERIA', 'ACABAMENTO', 'CABO CURTO'].map((rotulo, idx) => {
              const cores = ['#1D63ED', '#10B981', '#F59E0B'];
              const pcts = [95, 92, 72];
              const cor = cores[idx];
              return (
                <div key={rotulo} style={barBlockStyle}>
                  <div style={barRowStyle}>
                    <span style={{...labelStyle, width: 260}}>{rotulo}</span>
                    <span style={{...percentStyle, color: cor, width: 80}}>{pcts[idx]}%</span>
                  </div>
                  <div style={barBoxStyle}>
                    <div style={fillStyle(cor, pcts[idx])} />
                  </div>
                </div>
              );
            })}
          </div>
          <div style={rightColumnStyle}>
            <div style={stampContainerStyle}>
              <div style={starStyle}>★ ★ ★</div>
              <div style={stripeStyle}>
                <div style={aprovadoStyle}>APROVADO • 9.4</div>
                <div style={valeStyle}>VALE CADA CENTAVO</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* --- RÉGUA CENTRAL --- */}
      <div style={rulerStyle}>
        <div style={topBorderStyle} />
        {tickMarks}
        <div style={luminousBarStyle} />
        <div style={cursorStyle} />
        <div style={bottomBorderStyle} />
        <div style={pillBaseStyle}>
          <span style={pillBolliStyle} />
          <span style={pillTextoStyle}>ANÁLISE REAL</span>
        </div>
      </div>

      {/* --- METADE INFERIOR --- */}
      <div style={bottomSectionStyle}>
        {videoLoop}
        <div style={vignetteStyle} />
        <svg style={calloutSvgStyle} width={1080} height={1020} viewBox="0 0 1080 1020">
          <line
            strokeDasharray="10 8"
            stroke="#3B82F6"
            strokeWidth={5}
            x1={500}
            y1={430}
            x2={300}
            y2={250}
            pointerEvents="none"
          />
          <div style={blueDotStyle}>
            <div style={dotInnerStyle} />
          </div>
          <div style={labelStyleBottom}>
            <span style={labelTextStyle}>ACABAMENTO</span>
            <span style={labelTextStyle}>ABS FOSCO</span>
          </div>
        </svg>
      </div>
    </AbsoluteFill>
  );
};