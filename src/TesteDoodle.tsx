import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
} from 'remotion';
import {
  DOODLE_COLORS,
  DOODLE_FONTS,
  DOODLE_FONT_IMPORT,
  DOODLE_STROKE,
  DOODLE_TIMING,
} from './doodle-tokens';

const useStepFrame = (): number => {
  const frame = useCurrentFrame();
  return Math.round(frame / DOODLE_TIMING.stepFrames) * DOODLE_TIMING.stepFrames;
};

const clamp = {
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
} as const;

interface TracoSVGProps {
  path: string;
  frame: number;
  startFrame: number;
  durationFrames: number;
  color?: string;
  strokeWidth?: number;
}

const TracoSVG: React.FC<TracoSVGProps> = ({
  path,
  frame,
  startFrame,
  durationFrames,
  color = DOODLE_COLORS.ink,
  strokeWidth = DOODLE_STROKE,
}) => {
  const progress = interpolate(
    frame,
    [startFrame, startFrame + durationFrames],
    [0, 1],
    {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    },
  );

  return (
    <path
      d={path}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - progress}
      vectorEffect="non-scaling-stroke"
    />
  );
};

interface TextoManuscritoProps {
  text: string;
  frameEntrada: number;
  fontSize: number;
  color?: string;
  fontFamily?: string;
  letterSpacing?: number;
  lineHeight?: number;
  textAlign?: 'left' | 'center' | 'right';
}

const TextoManuscrito: React.FC<TextoManuscritoProps> = ({
  text,
  frameEntrada,
  fontSize,
  color = DOODLE_COLORS.ink,
  fontFamily = DOODLE_FONTS.title,
  letterSpacing = 0,
  lineHeight = 1,
  textAlign = 'center',
}) => {
  const frame = useStepFrame();
  return (
    <div
      style={{
        width: '100%',
        textAlign,
        fontFamily,
        fontSize,
        lineHeight,
        letterSpacing,
        color,
        fontWeight: 400,
      }}
    >
      {text.split('').map((char, index) => {
        const localFrame = frame - frameEntrada - index * 2;
        const visible = localFrame >= 0;
        const progress = spring({
          frame: Math.max(0, localFrame),
          fps: DOODLE_TIMING.stepFps,
          config: {damping: 12, stiffness: 320, mass: 0.55},
        });
        return (
          <span
            key={`${char}-${index}`}
            style={{
              display: 'inline-block',
              opacity: visible ? 1 : 0,
              transform: `translateY(${(1 - progress) * 18}px) rotate(${(1 - progress) * -7}deg) scale(${0.82 + progress * 0.18})`,
              transformOrigin: 'bottom center',
            }}
          >
            {char === ' ' ? '\u00A0' : char}
          </span>
        );
      })}
    </div>
  );
};

interface MarcatextoProps {
  frameEntrada: number;
  durationFrames: number;
  path: string;
  color: string;
  width: number;
  height: number;
}

const Marcatexto: React.FC<MarcatextoProps> = ({
  frameEntrada,
  durationFrames,
  path,
  color,
  width,
  height,
}) => {
  const frame = useStepFrame();
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{overflow: 'visible'}}
    >
      <TracoSVG
        path={path}
        frame={frame}
        startFrame={frameEntrada}
        durationFrames={durationFrames}
        color={color}
        strokeWidth={18}
      />
    </svg>
  );
};

const PapelFundo: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: DOODLE_COLORS.paper, overflow: 'hidden'}}>
    <svg
      width="1080"
      height="1920"
      viewBox="0 0 1080 1920"
      style={{position: 'absolute', inset: 0}}
    >
      <defs>
        <filter id="paperTexture" x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.72"
            numOctaves="3"
            seed="7"
            result="noise"
          />
          <feColorMatrix in="noise" type="saturate" values="0" result="mono" />
          <feComponentTransfer in="mono" result="soft">
            <feFuncA type="table" tableValues="0 0.14" />
          </feComponentTransfer>
          <feBlend in="SourceGraphic" in2="soft" mode="multiply" />
        </filter>
        <radialGradient id="paperVignette" cx="50%" cy="45%" r="78%">
          <stop offset="0%" stopColor={DOODLE_COLORS.paper} />
          <stop offset="72%" stopColor={DOODLE_COLORS.paper} />
          <stop offset="100%" stopColor={DOODLE_COLORS.ink} stopOpacity="0.14" />
        </radialGradient>
        <pattern
          id="technicalGrid"
          width="196"
          height="196"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 0 98 H196 M98 0 V196"
            fill="none"
            stroke={DOODLE_COLORS.ink}
            strokeWidth="1"
            opacity="0.055"
          />
          <path
            d="M 98 88 V108 M88 98 H108"
            fill="none"
            stroke={DOODLE_COLORS.ink}
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.14"
          />
        </pattern>
      </defs>
      <rect width="1080" height="1920" fill={DOODLE_COLORS.paper} filter="url(#paperTexture)" />
      <rect width="1080" height="960" fill="url(#technicalGrid)" />
      <rect width="1080" height="1920" fill="url(#paperVignette)" opacity="0.72" />
    </svg>
  </AbsoluteFill>
);

interface CamadaTremidaProps {
  frame: number;
  children: React.ReactNode;
}

const CamadaTremida: React.FC<CamadaTremidaProps> = ({frame, children}) => {
  const seed = Math.floor(frame / 3);
  const scale = 2 + (Math.floor(frame / 3) % 3);
  return (
    <>
      <svg width="0" height="0" style={{position: 'absolute'}}>
        <filter id="doodle-boil" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence
            type="turbulence"
            baseFrequency="0.025"
            numOctaves="1"
            seed={seed}
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale={scale}
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          filter: 'url(#doodle-boil)',
          transformOrigin: 'center',
        }}
      >
        {children}
      </div>
    </>
  );
};

const CameraDoodle: React.FC<{frame: number}> = ({frame}) => {
  const shake =
    frame >= 48 && frame < 54 ? Math.sin(frame * 1.9) * 4 : 0;
  const flashProgress = spring({
    frame: Math.max(0, frame - 42),
    fps: DOODLE_TIMING.stepFps,
    config: {damping: 9, stiffness: 380, mass: 0.42},
  });
  const flashVisible = frame >= 42 && frame < 48;

  return (
    <div
      style={{
        position: 'absolute',
        left: 330,
        top: 335,
        width: 420,
        height: 320,
        transform: `translateX(${shake}px)`,
      }}
    >
      <svg width="420" height="320" viewBox="0 0 420 320" style={{overflow: 'visible'}}>
        <TracoSVG
          path="M85 115 L135 115 L160 78 L270 78 L295 115 L340 115 Q365 115 365 140 L365 250 Q365 275 340 275 L85 275 Q60 275 60 250 L60 140 Q60 115 85 115 Z"
          frame={frame}
          startFrame={18}
          durationFrames={18}
        />
        <TracoSVG
          path="M210 142 A70 70 0 1 1 209 142"
          frame={frame}
          startFrame={28}
          durationFrames={12}
        />
        <TracoSVG
          path="M210 165 A45 45 0 1 1 209 165"
          frame={frame}
          startFrame={34}
          durationFrames={10}
        />
        <TracoSVG
          path="M292 135 L322 135 L322 155 L292 155 Z"
          frame={frame}
          startFrame={38}
          durationFrames={6}
        />
        {flashVisible ? (
          <circle
            cx="307"
            cy="145"
            r={18 * flashProgress}
            fill={DOODLE_COLORS.yellow}
            opacity={flashProgress > 0.5 ? 1 : 0}
          />
        ) : null}
        <TracoSVG
          path="M80 90 L370 295"
          frame={frame}
          startFrame={48}
          durationFrames={3}
          color={DOODLE_COLORS.red}
          strokeWidth={9}
        />
        <TracoSVG
          path="M370 90 L80 295"
          frame={frame}
          startFrame={51}
          durationFrames={3}
          color={DOODLE_COLORS.red}
          strokeWidth={9}
        />
      </svg>
    </div>
  );
};

interface IconProps {
  frame: number;
  entryFrame: number;
}

const IconePlay: React.FC<IconProps> = ({frame, entryFrame}) => (
  <svg width="150" height="150" viewBox="0 0 150 150">
    <TracoSVG
      path="M55 28 L55 122 L120 75 Z"
      frame={frame}
      startFrame={entryFrame}
      durationFrames={10}
    />
  </svg>
);

const IconeMusica: React.FC<IconProps> = ({frame, entryFrame}) => (
  <svg width="150" height="150" viewBox="0 0 150 150">
    <TracoSVG
      path="M58 108 V40 L112 28 V94"
      frame={frame}
      startFrame={entryFrame}
      durationFrames={8}
    />
    <TracoSVG
      path="M58 108 A20 16 0 1 1 57 108"
      frame={frame}
      startFrame={entryFrame + 4}
      durationFrames={6}
    />
    <TracoSVG
      path="M112 94 A18 15 0 1 1 111 94"
      frame={frame}
      startFrame={entryFrame + 6}
      durationFrames={6}
    />
  </svg>
);

const IconeMicrofone: React.FC<IconProps> = ({frame, entryFrame}) => (
  <svg width="150" height="150" viewBox="0 0 150 150">
    <TracoSVG
      path="M75 24 Q46 24 46 56 V82 Q46 112 75 112 Q104 112 104 82 V56 Q104 24 75 24 Z"
      frame={frame}
      startFrame={entryFrame}
      durationFrames={9}
    />
    <TracoSVG
      path="M28 72 Q28 124 75 124 Q122 124 122 72 M75 124 V136 M52 136 H98"
      frame={frame}
      startFrame={entryFrame + 5}
      durationFrames={8}
    />
  </svg>
);

const IconeLetraT: React.FC<IconProps> = ({frame, entryFrame}) => (
  <svg width="150" height="150" viewBox="0 0 150 150">
    <TracoSVG
      path="M30 35 H120 M75 35 V122"
      frame={frame}
      startFrame={entryFrame}
      durationFrames={11}
    />
  </svg>
);

const IconeTesoura: React.FC<IconProps> = ({frame, entryFrame}) => (
  <svg width="150" height="150" viewBox="0 0 150 150">
    <TracoSVG
      path="M52 80 L118 28 M52 80 L118 122"
      frame={frame}
      startFrame={entryFrame}
      durationFrames={8}
    />
    <TracoSVG
      path="M52 80 A22 22 0 1 1 51 80"
      frame={frame}
      startFrame={entryFrame + 3}
      durationFrames={7}
    />
    <TracoSVG
      path="M52 80 A22 22 0 1 1 51 80"
      frame={frame}
      startFrame={entryFrame + 6}
      durationFrames={7}
    />
  </svg>
);

const IconeImagem: React.FC<IconProps> = ({frame, entryFrame}) => (
  <svg width="150" height="150" viewBox="0 0 150 150">
    <TracoSVG
      path="M24 30 H126 V120 H24 Z"
      frame={frame}
      startFrame={entryFrame}
      durationFrames={9}
    />
    <TracoSVG
      path="M24 104 L62 70 L84 92 L102 78 L126 104"
      frame={frame}
      startFrame={entryFrame + 4}
      durationFrames={8}
    />
    <TracoSVG
      path="M100 48 A10 10 0 1 1 99 48"
      frame={frame}
      startFrame={entryFrame + 7}
      durationFrames={5}
    />
  </svg>
);

const IconeLetraW: React.FC<IconProps> = ({frame, entryFrame}) => (
  <svg width="150" height="150" viewBox="0 0 150 150">
    <TracoSVG
      path="M24 32 L48 118 L75 60 L102 118 L126 32"
      frame={frame}
      startFrame={entryFrame}
      durationFrames={12}
    />
  </svg>
);

const IconeCC: React.FC<IconProps> = ({frame, entryFrame}) => (
  <svg width="150" height="150" viewBox="0 0 150 150">
    <TracoSVG
      path="M66 44 Q38 44 38 75 Q38 106 66 106"
      frame={frame}
      startFrame={entryFrame}
      durationFrames={8}
    />
    <TracoSVG
      path="M112 44 Q84 44 84 75 Q84 106 112 106"
      frame={frame}
      startFrame={entryFrame + 5}
      durationFrames={8}
    />
  </svg>
);

const IconeBrilho: React.FC<IconProps> = ({frame, entryFrame}) => (
  <svg width="150" height="150" viewBox="0 0 150 150">
    <TracoSVG
      path="M75 20 V55 M75 95 V130 M20 75 H55 M95 75 H130 M38 38 L62 62 M88 88 L112 112 M112 38 L88 62 M62 88 L38 112"
      frame={frame}
      startFrame={entryFrame}
      durationFrames={12}
    />
  </svg>
);

const IconeLapiz: React.FC<IconProps> = ({frame, entryFrame}) => (
  <svg width="150" height="150" viewBox="0 0 150 150">
    <TracoSVG
      path="M32 118 L50 74 L104 20 L130 46 L76 100 Z"
      frame={frame}
      startFrame={entryFrame}
      durationFrames={10}
    />
    <TracoSVG
      path="M50 74 L76 100 M104 20 L130 46"
      frame={frame}
      startFrame={entryFrame + 5}
      durationFrames={7}
    />
  </svg>
);

type EntryKind =
  | 'jump'
  | 'drop'
  | 'stamp'
  | 'spin'
  | 'squash'
  | 'pop'
  | 'slide'
  | 'tilt'
  | 'bounce'
  | 'carve';

interface IconeEntradaProps {
  frame: number;
  entryFrame: number;
  index: number;
  kind: EntryKind;
  background: string;
  children: React.ReactNode;
}

const IconeEntrada: React.FC<IconeEntradaProps> = ({
  frame,
  entryFrame,
  index,
  kind,
  background,
  children,
}) => {
  const localFrame = frame - entryFrame;
  const progress = spring({
    frame: Math.max(0, localFrame),
    fps: DOODLE_TIMING.stepFps,
    config: {damping: 10, stiffness: 320, mass: 0.55},
  });
  const seedRotation = ((index * 37) % 9) - 4;
  let translateX = 0;
  let translateY = 0;
  let scaleX = 1;
  let scaleY = 1;
  let rotate = seedRotation;

  if (kind === 'jump') {
    translateY = (1 - progress) * 82 - Math.sin(progress * Math.PI) * 16;
    scaleX = 1 + Math.sin(progress * Math.PI) * 0.08;
    scaleY = 1 - Math.sin(progress * Math.PI) * 0.08;
  } else if (kind === 'drop') {
    translateY = (1 - progress) * -72;
  } else if (kind === 'stamp') {
    scaleX = progress;
    scaleY = progress;
    rotate += (1 - progress) * -12;
  } else if (kind === 'spin') {
    rotate += (1 - progress) * -180;
  } else if (kind === 'squash') {
    scaleX = 0.55 + progress * 0.45;
    scaleY = 1.35 - progress * 0.35;
  } else if (kind === 'pop') {
    scaleX = 0.2 + progress * 0.8;
    scaleY = 0.2 + progress * 0.8;
  } else if (kind === 'slide') {
    translateX = (1 - progress) * -105;
  } else if (kind === 'tilt') {
    rotate += (1 - progress) * 25;
  } else if (kind === 'bounce') {
    translateY = (1 - progress) * 92;
  } else {
    translateY = (1 - progress) * 38;
    rotate += (1 - progress) * 12;
  }

  return (
    <div
      style={{
        position: 'absolute',
        width: 150,
        height: 150,
        borderRadius: 18,
        backgroundColor: background,
        border: `4px solid ${DOODLE_COLORS.ink}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: localFrame >= 0 ? 1 : 0,
        transform: `translate(${translateX}px, ${translateY}px) scale(${scaleX}, ${scaleY}) rotate(${rotate}deg)`,
        transformOrigin: 'center',
      }}
    >
      {children}
    </div>
  );
};

const IconeGrid: React.FC<{frame: number}> = ({frame}) => {
  const icons: Array<{
    component: React.FC<IconProps>;
    background: string;
    kind: EntryKind;
  }> = [
    {component: IconePlay, background: DOODLE_COLORS.yellow, kind: 'jump'},
    {component: IconeMusica, background: DOODLE_COLORS.blue, kind: 'drop'},
    {component: IconeMicrofone, background: DOODLE_COLORS.red, kind: 'stamp'},
    {component: IconeLetraT, background: DOODLE_COLORS.yellow, kind: 'spin'},
    {component: IconeTesoura, background: DOODLE_COLORS.blue, kind: 'squash'},
    {component: IconeImagem, background: DOODLE_COLORS.red, kind: 'pop'},
    {component: IconeLetraW, background: DOODLE_COLORS.yellow, kind: 'slide'},
    {component: IconeCC, background: DOODLE_COLORS.blue, kind: 'tilt'},
    {component: IconeBrilho, background: DOODLE_COLORS.red, kind: 'bounce'},
    {component: IconeLapiz, background: DOODLE_COLORS.yellow, kind: 'carve'},
  ];

  return (
    <div style={{position: 'absolute', inset: 0}}>
      {icons.map((icon, index) => {
        const entryFrame = DOODLE_TIMING.cameraEnd + index * 4;
        const col = index % 5;
        const row = Math.floor(index / 5);
        const IconComponent = icon.component;
        return (
          <div
            key={`icon-${index}`}
            style={{
              position: 'absolute',
              left: 42 + col * 205,
              top: 320 + row * 180,
            }}
          >
            <IconeEntrada
              frame={frame}
              entryFrame={entryFrame}
              index={index}
              kind={icon.kind}
              background={icon.background}
            >
              <IconComponent frame={frame} entryFrame={entryFrame} />
            </IconeEntrada>
          </div>
        );
      })}
    </div>
  );
};

const PilulaLegenda: React.FC<{frameEntrada: number}> = ({frameEntrada}) => {
  const frame = useStepFrame();
  const localFrame = frame - frameEntrada;
  const progress = spring({
    frame: Math.max(0, localFrame),
    fps: DOODLE_TIMING.stepFps,
    config: {damping: 9, stiffness: 330, mass: 0.52},
  });
  if (localFrame < 0) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: 820,
        transform: `translateX(-50%) scale(${0.8 + progress * 0.2}) rotate(${(1 - progress) * -4}deg)`,
        transformOrigin: 'center',
        padding: '14px 34px',
        borderRadius: 999,
        border: `4px solid ${DOODLE_COLORS.ink}`,
        backgroundColor: DOODLE_COLORS.paper,
        color: DOODLE_COLORS.ink,
        fontFamily: DOODLE_FONTS.caption,
        fontSize: 34,
        fontWeight: 400,
        whiteSpace: 'nowrap',
      }}
    >
      <span
        style={{
          borderBottom: `4px solid ${DOODLE_COLORS.red}`,
          paddingBottom: 2,
        }}
      >
        aplicativos
      </span>{' '}
      diferentes
    </div>
  );
};

export const TesteDoodle: React.FC = () => {
  const frame = useStepFrame();
  return (
    <AbsoluteFill style={{backgroundColor: DOODLE_COLORS.paper}}>
      <style>{DOODLE_FONT_IMPORT}</style>
      <PapelFundo />
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 1080,
          height: 960,
          overflow: 'hidden',
        }}
      >
        <CamadaTremida frame={frame}>
          <div style={{position: 'absolute', inset: 0}}>
            {frame >= 0 && frame < DOODLE_TIMING.finalTextStart ? (
              <div style={{position: 'absolute', left: 120, top: 210, width: 840}}>
                <TextoManuscrito
                  text="SEM GRAVAR"
                  frameEntrada={0}
                  fontSize={78}
                  color={DOODLE_COLORS.ink}
                />
              </div>
            ) : null}
            {frame >= 0 && frame < DOODLE_TIMING.finalTextStart ? (
              <div style={{position: 'absolute', left: 150, top: 290}}>
                <Marcatexto
                  frameEntrada={0}
                  durationFrames={18}
                  path="M 20 20 C 180 8 340 26 740 14"
                  color={DOODLE_COLORS.yellow}
                  width={780}
                  height={40}
                />
              </div>
            ) : null}
            {frame >= DOODLE_TIMING.titleEnd &&
            frame < DOODLE_TIMING.finalTextStart ? (
              <CameraDoodle frame={frame} />
            ) : null}
            {frame >= DOODLE_TIMING.cameraEnd &&
            frame < DOODLE_TIMING.finalTextStart ? (
              <IconeGrid frame={frame} />
            ) : null}
            {frame >= DOODLE_TIMING.finalTextStart ? (
              <>
                <div style={{position: 'absolute', left: 120, top: 220, width: 840}}>
                  <TextoManuscrito
                    text="SEM PAGAR"
                    frameEntrada={DOODLE_TIMING.finalTextStart}
                    fontSize={68}
                    color={DOODLE_COLORS.ink}
                  />
                </div>
                <div style={{position: 'absolute', left: 120, top: 330, width: 840}}>
                  <TextoManuscrito
                    text="10 APPS"
                    frameEntrada={DOODLE_TIMING.finalTextStart + 8}
                    fontSize={94}
                    color={DOODLE_COLORS.red}
                  />
                </div>
                <div style={{position: 'absolute', left: 180, top: 430}}>
                  <Marcatexto
                    frameEntrada={DOODLE_TIMING.finalTextStart + 10}
                    durationFrames={18}
                    path="M 40 18 C 220 6 470 28 690 12"
                    color={DOODLE_COLORS.red}
                    width={720}
                    height={40}
                  />
                </div>
              </>
            ) : null}
            <PilulaLegenda frameEntrada={DOODLE_TIMING.pillStart} />
          </div>
        </CamadaTremida>
      </div>
    </AbsoluteFill>
  );
};
