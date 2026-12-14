import React from 'react';
import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {valence} from '../tokens/semantic';

export type WidgetType =
  | 'KineticHeadline'
  | 'FrictionChecklist'
  | 'PerformanceBars'
  | 'BeforeAfter'
  | 'FlowchartCut'
  | 'TimerMetric'
  | 'SingleCTA'
  | 'GradeSemanalCarimbo'
  | 'CurvaBezierImpacto';

type WidgetBaseProps = {
  valence?: keyof typeof valence;
  energy?: number;
};

const font = "'Segoe UI', Arial, sans-serif";
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const resolveValence = (key?: keyof typeof valence) =>
  valence[key ?? 'highlight'] ?? valence.highlight;

const cardStyle: React.CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  borderRadius: 28,
  border: '1px solid rgba(255,255,255,0.16)',
  background:
    'linear-gradient(135deg, rgba(15,23,42,0.94), rgba(2,6,23,0.82))',
  boxShadow: '0 24px 70px rgba(0,0,0,0.38)',
  color: '#FFFFFF',
  fontFamily: font,
};

const getEntry = (frame: number, delay: number, fps: number) =>
  spring({
    frame: frame - delay,
    fps,
    config: {damping: 18, stiffness: 240, mass: 0.8},
  });

export const KineticHeadline: React.FC<
  WidgetBaseProps & {title: string; highlight: string}
> = ({valence: v, title, highlight, energy = 0.5}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const token = resolveValence(v);
  const entry = getEntry(frame, 0, fps);
  const pulse = 1 + Math.sin(frame * 0.16) * 0.018 * energy;

  return (
    <div
      style={{
        ...cardStyle,
        padding: '54px 46px',
        textAlign: 'center',
        opacity: entry,
        transform: `translateY(${interpolate(entry, [0, 1], [34, 0], clamp)}px) scale(${pulse})`,
        borderTop: `6px solid ${token.color}`,
      }}
    >
      <div
        style={{
          fontSize: 22,
          fontWeight: 900,
          letterSpacing: 5,
          color: token.glow,
          textTransform: 'uppercase',
        }}
      >
        RAIO-X NA BANCADA
      </div>
      <div
        style={{
          marginTop: 18,
          fontSize: 66,
          lineHeight: 1.02,
          fontWeight: 900,
          letterSpacing: -2,
        }}
      >
        {title}{' '}
        <span
          style={{
            color: token.color,
            textShadow: `0 0 26px ${token.glow}`,
          }}
        >
          {highlight}
        </span>
      </div>
    </div>
  );
};

export const FrictionChecklist: React.FC<
  WidgetBaseProps & {items: string[]}
> = ({valence: v, items, energy = 0.5}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const token = resolveValence(v);
  const safeItems = items.length > 0 ? items : ['Sem atrito', 'Fluxo direto', 'Resultado claro'];

  return (
    <div style={{...cardStyle, padding: '42px 44px'}}>
      <div
        style={{
          marginBottom: 26,
          color: token.glow,
          fontSize: 22,
          fontWeight: 900,
          letterSpacing: 4,
          textTransform: 'uppercase',
        }}
      >
        CHECKLIST DE ATRITO
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 18}}>
        {safeItems.map((item, index) => {
          const entry = getEntry(frame, index * 7, fps);
          const isPositive = index === 0;
          const color = isPositive ? '#00B84C' : '#E11D48';
          const icon = isPositive ? '✓' : '✕';
          return (
            <div
              key={`${item}-${index}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 18,
                padding: '18px 22px',
                borderRadius: 18,
                background: 'rgba(255,255,255,0.055)',
                border: `1px solid ${isPositive ? '#00B84C55' : '#E11D4855'}`,
                opacity: entry,
                transform: `translateX(${interpolate(entry, [0, 1], [34, 0], clamp)}px)`,
              }}
            >
              <div
                style={{
                  width: 52,
                  height: 52,
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '50%',
                  background: `${color}22`,
                  border: `2px solid ${color}`,
                  color,
                  fontSize: 34,
                  fontWeight: 900,
                  boxShadow: `0 0 18px ${color}55`,
                }}
              >
                {icon}
              </div>
              <div style={{fontSize: 30, fontWeight: 800, lineHeight: 1.12}}>
                {item}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const PerformanceBars: React.FC<
  WidgetBaseProps & {
    barData: Array<{label: string; value: number; color?: string}>;
    heroNumber: string;
    heroLabel?: string;
  }
> = ({valence: v, barData, heroNumber, heroLabel = 'APROVADO', energy = 0.5}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const token = resolveValence(v);
  const entry = getEntry(frame, 0, fps);
  const safeBars =
    barData.length > 0
      ? barData
      : [
          {label: 'RESULTADO', value: 90, color: '#00B84C'},
          {label: 'PRECISÃO', value: 84, color: '#1D4EFF'},
          {label: 'ROTINA', value: 76, color: '#F59E0B'},
        ];

  return (
    <div
      style={{
        ...cardStyle,
        padding: '38px 42px',
        opacity: entry,
        transform: `scale(${interpolate(entry, [0, 1], [0.94, 1], clamp)})`,
      }}
    >
      <div style={{display: 'flex', gap: 34, alignItems: 'center'}}>
        <div style={{flex: 1, minWidth: 0}}>
          {safeBars.map((bar, index) => {
            const color = bar.color ?? ['#1D4EFF', '#00B84C', '#F59E0B'][index] ?? token.color;
            const fill = interpolate(frame, [10 + index * 8, 48 + index * 8], [0, bar.value], {
              ...clamp,
              easing: Easing.bezier(0.2, 0.8, 0.2, 1),
            });
            return (
              <div key={`${bar.label}-${index}`} style={{marginBottom: index === safeBars.length - 1 ? 0 : 22}}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: 8,
                    color: '#FFFFFF',
                    fontSize: 24,
                    fontWeight: 900,
                  }}
                >
                  <span>{bar.label}</span>
                  <span style={{color}}>{bar.value}%</span>
                </div>
                <div
                  style={{
                    height: 30,
                    borderRadius: 999,
                    background: 'rgba(255,255,255,0.09)',
                    border: '1px solid rgba(255,255,255,0.14)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${fill}%`,
                      height: '100%',
                      borderRadius: 999,
                      background: `linear-gradient(90deg, ${color}, ${color}CC)`,
                      boxShadow: `0 0 18px ${color}`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div
          style={{
            width: 210,
            height: 210,
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '50%',
            border: `8px double ${token.color}`,
            background: 'rgba(2,6,23,0.72)',
            boxShadow: `0 0 35px ${token.glow}55`,
            transform: `rotate(-7deg) scale(${1 + Math.sin(frame * 0.12) * 0.012 * energy})`,
          }}
        >
          <div style={{fontSize: 20, fontWeight: 900, letterSpacing: 2, color: token.glow}}>
            {heroLabel}
          </div>
          <div style={{fontSize: 64, lineHeight: 1, fontWeight: 900, color: '#FFFFFF'}}>
            {heroNumber}
          </div>
        </div>
      </div>
    </div>
  );
};

export const BeforeAfter: React.FC<
  WidgetBaseProps & {leftLabel: string; rightLabel: string}
> = ({valence: v, leftLabel, rightLabel}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const token = resolveValence(v);
  const cards = [
    {label: leftLabel, color: '#E11D48', icon: '✕'},
    {label: rightLabel, color: '#00B84C', icon: '✓'},
  ];

  return (
    <div style={{display: 'flex', gap: 24, width: '100%'}}>
      {cards.map((card, index) => {
        const entry = getEntry(frame, index * 9, fps);
        return (
          <div
            key={card.label}
            style={{
              ...cardStyle,
              flex: 1,
              minHeight: 260,
              padding: '38px 32px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              textAlign: 'center',
              opacity: entry,
              transform: `translateY(${interpolate(entry, [0, 1], [42, 0], clamp)}px)`,
              borderTop: `8px solid ${card.color}`,
              boxShadow: `0 24px 70px ${card.color}22`,
            }}
          >
            <div
              style={{
                width: 74,
                height: 74,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '50%',
                background: `${card.color}22`,
                border: `3px solid ${card.color}`,
                color: card.color,
                fontSize: 44,
                fontWeight: 900,
              }}
            >
              {card.icon}
            </div>
            <div style={{marginTop: 22, fontSize: 34, lineHeight: 1.08, fontWeight: 900}}>
              {card.label}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const FlowchartCut: React.FC<
  WidgetBaseProps & {stages: string[]; intermediateIndex: number}
> = ({stages, intermediateIndex}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const safeStages =
    stages.length > 0 ? stages : ['FÁBRICA', 'LOJA', 'VOCÊ'];

  return (
    <div
      style={{
        ...cardStyle,
        padding: '42px 46px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 16,
      }}
    >
      {safeStages.map((stage, index) => {
        const entry = getEntry(frame, index * 8, fps);
        const cut = index === intermediateIndex;
        const color = cut ? '#E11D48' : index === safeStages.length - 1 ? '#00B84C' : '#1D4EFF';
        return (
          <React.Fragment key={`${stage}-${index}`}>
            <div
              style={{
                width: '82%',
                padding: '20px 28px',
                borderRadius: 18,
                border: `2px solid ${color}`,
                background: `${color}18`,
                color: cut ? '#FFB3C1' : '#FFFFFF',
                fontSize: 30,
                fontWeight: 900,
                textAlign: 'center',
                textDecoration: cut ? 'line-through' : 'none',
                textDecorationThickness: 5,
                opacity: entry,
                transform: `scale(${interpolate(entry, [0, 1], [0.84, 1], clamp)})`,
                boxShadow: cut ? `0 0 26px ${color}55` : 'none',
              }}
            >
              {stage}
            </div>
            {index < safeStages.length - 1 && (
              <div style={{color: '#94A3B8', fontSize: 34, fontWeight: 900}}>↓</div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export const TimerMetric: React.FC<
  WidgetBaseProps & {current: number; total?: number; label: string}
> = ({valence: v, current, total = 100, label, energy = 0.5}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const token = resolveValence(v);
  const entry = getEntry(frame, 0, fps);
  const progress = interpolate(frame, [0, 45], [0, Math.min(1, current / Math.max(1, total))], {
    ...clamp,
    easing: Easing.bezier(0.2, 0.8, 0.2, 1),
  });

  return (
    <div
      style={{
        ...cardStyle,
        padding: '46px 48px',
        textAlign: 'center',
        opacity: entry,
        transform: `scale(${interpolate(entry, [0, 1], [0.92, 1], clamp)})`,
      }}
    >
      <div
        style={{
          fontSize: 138,
          lineHeight: 0.9,
          fontWeight: 900,
          color: token.color,
          textShadow: `0 0 34px ${token.glow}`,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {current}
      </div>
      <div
        style={{
          marginTop: 18,
          fontSize: 30,
          fontWeight: 800,
          letterSpacing: 2,
          color: '#FFFFFF',
          textTransform: 'uppercase',
        }}
      >
        {label}
      </div>
      <div
        style={{
          height: 28,
          marginTop: 34,
          borderRadius: 999,
          overflow: 'hidden',
          background: 'rgba(255,255,255,0.09)',
          border: '1px solid rgba(255,255,255,0.16)',
        }}
      >
        <div
          style={{
            width: `${progress * 100}%`,
            height: '100%',
            borderRadius: 999,
            background: `linear-gradient(90deg, ${token.color}, ${token.glow})`,
            boxShadow: `0 0 26px ${token.glow}`,
          }}
        />
      </div>
    </div>
  );
};

export const SingleCTA: React.FC<
  WidgetBaseProps & {phrase: string; ctaText?: string}
> = ({phrase, ctaText = 'DÊ ESSE UPGRADE', energy = 0.5}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const entry = getEntry(frame, 0, fps);
  const arrow = 1 + Math.sin(frame * 0.18) * 0.08 * energy;

  return (
    <div
      style={{
        ...cardStyle,
        padding: '48px 44px',
        textAlign: 'center',
        opacity: entry,
        transform: `scale(${interpolate(entry, [0, 1], [0.9, 1], clamp)})`,
        border: '2px solid #FF6B00',
      }}
    >
      <div style={{fontSize: 38, fontWeight: 900, lineHeight: 1.1}}>{phrase}</div>
      <div
        style={{
          marginTop: 30,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 16,
          padding: '18px 32px',
          borderRadius: 18,
          background: '#FF6B00',
          color: '#FFFFFF',
          fontSize: 34,
          fontWeight: 900,
          textTransform: 'uppercase',
          boxShadow: '0 0 30px #FF6B0077',
        }}
      >
        <span>{ctaText}</span>
        <span
          style={{
            display: 'inline-block',
            fontSize: 44,
            transform: `rotate(-45deg) scale(${arrow})`,
          }}
        >
          ↓
        </span>
      </div>
    </div>
  );
};

export const GradeSemanalCarimbo: React.FC<
  WidgetBaseProps & {dias: string[]; seloCarimbo: string}
> = ({dias, seloCarimbo}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const safeDias = dias.length > 0 ? dias : ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
  const stampEntry = getEntry(frame, 22, fps);

  return (
    <div
      style={{
        ...cardStyle,
        padding: '42px 36px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${safeDias.length}, 1fr)`,
          gap: 10,
          width: '100%',
        }}
      >
        {safeDias.map((day, index) => {
          const active = index < 5;
          const color = active ? '#00B84C' : '#E11D48';
          const entry = getEntry(frame, index * 5, fps);
          return (
            <div
              key={`${day}-${index}`}
              style={{
                height: 86,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                borderRadius: 16,
                border: `2px solid ${color}`,
                background: `${color}18`,
                opacity: entry,
                transform: `scale(${interpolate(entry, [0, 1], [0.78, 1], clamp)})`,
              }}
            >
              <span style={{fontSize: 26, fontWeight: 900}}>{day}</span>
              <span style={{color, fontSize: 26, fontWeight: 900}}>
                {active ? '✓' : '✕'}
              </span>
            </div>
          );
        })}
      </div>
      <div
        style={{
          marginTop: 34,
          padding: '16px 34px',
          border: '6px dashed #E11D48',
          borderRadius: 12,
          color: '#E11D48',
          fontSize: 54,
          lineHeight: 1,
          fontWeight: 900,
          textTransform: 'uppercase',
          opacity: stampEntry,
          transform: `rotate(-7deg) scale(${interpolate(stampEntry, [0, 1], [1.26, 1], clamp)})`,
          boxShadow: '0 0 28px #E11D4855',
        }}
      >
        {seloCarimbo}
      </div>
    </div>
  );
};

export const CurvaBezierImpacto: React.FC<
  WidgetBaseProps & {valorPico: string}
> = ({valorPico}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const blue = '#1D4EFF';
  const blueGlow = '#3B82F6';
  const progress = interpolate(frame, [0, 48], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.16, 0.8, 0.24, 1),
  });
  const entry = getEntry(frame, 0, fps);
  const pulse = progress > 0.9 ? 1 + Math.sin(frame * 0.22) * 0.12 : 1;
  const path =
    'M 42 238 C 116 238 132 220 196 208 C 286 192 326 138 382 112 C 432 88 484 72 558 42';

  return (
    <div
      style={{
        ...cardStyle,
        padding: '36px 42px',
        opacity: entry,
        transform: `scale(${interpolate(entry, [0, 1], [0.94, 1], clamp)})`,
      }}
    >
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end'}}>
        <div>
          <div
            style={{
              color: blue,
              fontSize: 20,
              fontWeight: 900,
              letterSpacing: 3,
              textTransform: 'uppercase',
            }}
          >
            IMPACTO REAL
          </div>
          <div style={{marginTop: 8, color: '#FFFFFF', fontSize: 28, fontWeight: 800}}>
            CURVA DE RESULTADO
          </div>
        </div>
        <div
          style={{
            color: blue,
            fontSize: 86,
            lineHeight: 1,
            fontWeight: 900,
            textShadow: `0 0 28px ${blueGlow}88`,
            transform: `scale(${pulse})`,
          }}
        >
          {valorPico}
        </div>
      </div>
      <svg
        viewBox="0 0 600 280"
        width="100%"
        height="280"
        role="img"
        aria-label="Curva animada de impacto"
        style={{marginTop: 18, overflow: 'visible'}}
      >
        <defs>
          <linearGradient id="impactGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1D4EFF" />
            <stop offset="58%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#1D4EFF" />
          </linearGradient>
          <filter id="impactGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          d="M 42 238 L 558 238 M 42 178 L 558 178 M 42 118 L 558 118 M 42 58 L 558 58"
          fill="none"
          stroke="rgba(255,255,255,0.11)"
          strokeWidth="2"
        />
        <path
          d={path}
          fill="none"
          stroke="url(#impactGradient)"
          strokeWidth="12"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - progress}
          filter="url(#impactGlow)"
        />
        <circle
          cx="558"
          cy="42"
          r={10 * pulse}
          fill="#FFFFFF"
          stroke={blue}
          strokeWidth="5"
          opacity={progress > 0.9 ? 1 : 0}
        />
      </svg>
    </div>
  );
};

export const WIDGET_REGISTRY: Record<WidgetType, React.FC<any>> = {
  KineticHeadline,
  FrictionChecklist,
  PerformanceBars,
  BeforeAfter,
  FlowchartCut,
  TimerMetric,
  SingleCTA,
  GradeSemanalCarimbo,
  CurvaBezierImpacto,
};
