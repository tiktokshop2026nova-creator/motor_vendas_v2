import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {
  SHOTCRAFT_ASSETS,
  SHOTCRAFT_AUDIO,
  SHOTCRAFT_COR,
  SHOTCRAFT_DURACAO_FRAMES,
  SHOTCRAFT_FPS,
  SHOTCRAFT_H,
  SHOTCRAFT_W,
  ShotcraftFontes,
  shotcraftMix,
  shotcraftOutCubic,
  shotcraftRampa,
} from '../presets/shotcraft/tokens';
import {
  ShotcraftPilula,
  ShotcraftTitulo,
  ShotcraftVideoCamada,
  ShotcraftVinheta,
} from '../presets/shotcraft/componentes';
import {
  ShotcraftGrazeFaceTour,
  ShotcraftMarkerUnderlineTitle,
  ShotcraftBeforeAfterSlider,
  ShotcraftScanBracketSweep,
} from '../presets/shotcraft/receitas-suaves';
import {
  ShotcraftAnimeImpact,
  ShotcraftFreezeAnnotate,
  ShotcraftPaparazziFlash,
  type RenderVideoShotcraft,
} from '../presets/shotcraft/receitas-impacto';
import {CENAS_SHOTCRAFT, type ShotcraftCenaMeta} from '../presets/shotcraft/timeline';

const DURACAO_TAKE_PROVAS_SEG = 52.367;
const DURACAO_TAKE_APRESENTADOR_SEG = 6.338;

const cenaPorId = (id: string): ShotcraftCenaMeta => {
  const cena = CENAS_SHOTCRAFT.find((c) => c.id === id);
  if (!cena) throw new Error(`Cena Shotcraft ausente: ${id}`);
  return cena;
};

/** Vídeo real da cena, com loop apenas quando o trecho gravado é mais curto que a fala. */
const videoDaCena = (cena: ShotcraftCenaMeta, loopFrames?: number): React.ReactNode => (
  <ShotcraftVideoCamada
    src={cena.take === 'apresentador' ? SHOTCRAFT_ASSETS.takeApresentador : SHOTCRAFT_ASSETS.takeProvas}
    startFrom={cena.startFrom}
    duracaoRealSeg={cena.take === 'apresentador' ? DURACAO_TAKE_APRESENTADOR_SEG : DURACAO_TAKE_PROVAS_SEG}
    objectPosition={cena.objectPosition}
    playbackRate={cena.playbackRate}
    loopFrames={loopFrames}
  />
);

/*
 * IMPORTANTE: cada cena usa um componente *interno* à <Sequence> para chamar
 * useCurrentFrame() — assim o hook retorna o frame LOCAL da cena. Se o hook
 * for chamado no componente pai (fora da Sequence), ele retorna o frame
 * global e todas as receitas ficam congeladas no fim da animação.
 */

/* ---------------- Cena 01: graze-face-tour ---------------- */

const CenaGrazeInterna: React.FC = () => {
  const cena = cenaPorId('gancho-rosto');
  return (
    <ShotcraftGrazeFaceTour
      frame={useCurrentFrame()}
      duracao={cena.fim - cena.inicio}
      video={videoDaCena(cena)}
    />
  );
};

const CenaGraze: React.FC = () => {
  const cena = cenaPorId('gancho-rosto');
  return (
    <Sequence from={cena.inicio} durationInFrames={cena.fim - cena.inicio}>
      <CenaGrazeInterna />
    </Sequence>
  );
};

/* ---------------- Cena 02: beat-cut-moves / paparazzi-flash ---------------- */

const CenaPaparazziInterna: React.FC = () => {
  const cena = cenaPorId('tv-aposentada');
  return (
    <ShotcraftPaparazziFlash
      frame={useCurrentFrame()}
      duracao={cena.fim - cena.inicio}
      video={videoDaCena(cena)}
    />
  );
};

const CenaPaparazzi: React.FC = () => {
  const cena = cenaPorId('tv-aposentada');
  return (
    <Sequence from={cena.inicio} durationInFrames={cena.fim - cena.inicio}>
      <CenaPaparazziInterna />
    </Sequence>
  );
};

/* ---------------- Cena 03: before-after-slider-scrub ---------------- */

const CenaSliderInterna: React.FC = () => {
  const cena = cenaPorId('tv-parede-slider');
  return <ShotcraftBeforeAfterSlider frame={useCurrentFrame()} video={videoDaCena(cena)} />;
};

const CenaSlider: React.FC = () => {
  const cena = cenaPorId('tv-parede-slider');
  return (
    <Sequence from={cena.inicio} durationInFrames={cena.fim - cena.inicio}>
      <CenaSliderInterna />
    </Sequence>
  );
};

/* ---------------- Cena 04: scan-bracket-sweep ---------------- */

const CenaScanInterna: React.FC = () => {
  const cena = cenaPorId('pescoco-scan');
  return (
    <ShotcraftScanBracketSweep
      frame={useCurrentFrame()}
      duracao={cena.fim - cena.inicio}
      video={videoDaCena(cena)}
    />
  );
};

const CenaScan: React.FC = () => {
  const cena = cenaPorId('pescoco-scan');
  return (
    <Sequence from={cena.inicio} durationInFrames={cena.fim - cena.inicio}>
      <CenaScanInterna />
    </Sequence>
  );
};

/* ---------------- Cena 05: speed-ramp-freeze / freeze-annotate ---------------- */

const CenaFreezeInterna: React.FC = () => {
  const cena = cenaPorId('choque-telas-freeze');
  const renderVideo: RenderVideoShotcraft = (startFrom, estilo) => (
    <ShotcraftVideoCamada
      src={SHOTCRAFT_ASSETS.takeProvas}
      startFrom={startFrom}
      duracaoRealSeg={DURACAO_TAKE_PROVAS_SEG}
      objectPosition={cena.objectPosition}
      playbackRate={1}
      estilo={estilo}
    />
  );
  return (
    <ShotcraftFreezeAnnotate
      frame={useCurrentFrame()}
      duracao={cena.fim - cena.inicio}
      startFrom={cena.startFrom}
      renderVideo={renderVideo}
    />
  );
};

const CenaFreeze: React.FC = () => {
  const cena = cenaPorId('choque-telas-freeze');
  return (
    <Sequence from={cena.inicio} durationInFrames={cena.fim - cena.inicio}>
      <CenaFreezeInterna />
    </Sequence>
  );
};

/* ---------------- Cena 06: motion puro — giro 180° ---------------- */

const CenaGiroInterna: React.FC = () => {
  const cena = cenaPorId('giro-180-motion');
  const frame = useCurrentFrame();
  const duracao = cena.fim - cena.inicio;
  const p = shotcraftRampa(frame, 0, duracao, shotcraftOutCubic);
  return (
    <>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${shotcraftMix(1.05, 1.14, p).toFixed(4)}) rotateY(${shotcraftMix(-3, 1, p).toFixed(2)}deg)`, transformOrigin: '50% 52%'}}>
        {videoDaCena(cena)}
      </div>
      <ShotcraftVinheta forca={0.34} />
      <ShotcraftTitulo linha1="GIRA 180" linha2="GRAUS" destaque="NO HY300" corDestaque={SHOTCRAFT_COR.ciano} tamanho={88} />
      <ShotcraftPilula texto="O PROJETOR GIRA NA MÃO" top={884} cor={SHOTCRAFT_COR.ciano} />
    </>
  );
};

const CenaGiro: React.FC = () => {
  const cena = cenaPorId('giro-180-motion');
  return (
    <Sequence from={cena.inicio} durationInFrames={cena.fim - cena.inicio}>
      <CenaGiroInterna />
    </Sequence>
  );
};

/* ---------------- Cena 07: motion puro — teto + correção ---------------- */

const CenaTetoInterna: React.FC = () => {
  const cena = cenaPorId('teto-correcao-motion');
  const frame = useCurrentFrame();
  const duracao = cena.fim - cena.inicio;
  const p = shotcraftRampa(frame, 0, duracao, shotcraftOutCubic);
  const correcao = shotcraftRampa(frame, 40, 22, shotcraftOutCubic);
  return (
    <>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${shotcraftMix(1.02, 1.12, p).toFixed(4)}) translateY(${shotcraftMix(-18, 18, p).toFixed(2)}px)`, transformOrigin: '50% 46%'}}>
        {videoDaCena(cena)}
      </div>
      <ShotcraftVinheta forca={0.38} />
      <ShotcraftTitulo linha1="JOGA NO" linha2="TETO" destaque="E CORRIGE" corDestaque={SHOTCRAFT_COR.verde} tamanho={88} estilo={{opacity: 1 - correcao}} />
      <ShotcraftTitulo linha1="CORRIGE A IMAGEM" linha2="" destaque="SOZINHO" corDestaque={SHOTCRAFT_COR.verde} tamanho={84} estilo={{opacity: correcao}} />
      <ShotcraftPilula texto="KEYSTONE AUTOMÁTICO" top={884} cor={SHOTCRAFT_COR.verde} />
    </>
  );
};

const CenaTeto: React.FC = () => {
  const cena = cenaPorId('teto-correcao-motion');
  return (
    <Sequence from={cena.inicio} durationInFrames={cena.fim - cena.inicio}>
      <CenaTetoInterna />
    </Sequence>
  );
};

/* ---------------- Cena 08: marker-underline-title ---------------- */

const CenaAppsInterna: React.FC = () => {
  const cena = cenaPorId('apps-marker');
  return (
    <ShotcraftMarkerUnderlineTitle
      frame={useCurrentFrame()}
      duracao={cena.fim - cena.inicio}
      video={videoDaCena(cena, 66)}
      linha1="JÁ VEM COM"
      linha2="NATIVOS:"
      destaque="ANDROID"
      corDestaque={SHOTCRAFT_COR.ambar}
    />
  );
};

const CenaApps: React.FC = () => {
  const cena = cenaPorId('apps-marker');
  return (
    <Sequence from={cena.inicio} durationInFrames={cena.fim - cena.inicio}>
      <CenaAppsInterna />
    </Sequence>
  );
};

/* ---------------- Cena 09: motion puro — ligar / conectar / play ---------------- */

const CenaPlayInterna: React.FC = () => {
  const cena = cenaPorId('play-titulo');
  const frame = useCurrentFrame();
  const duracao = cena.fim - cena.inicio;
  const p = shotcraftRampa(frame, 0, duracao, shotcraftOutCubic);
  const liga = shotcraftRampa(frame, 6, 18, shotcraftOutCubic);
  const conecta = shotcraftRampa(frame, 32, 18, shotcraftOutCubic);
  const play = shotcraftRampa(frame, 58, 18, shotcraftOutCubic);
  return (
    <>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${shotcraftMix(1.04, 1.1, p).toFixed(4)})`, transformOrigin: '50% 48%'}}>
        {videoDaCena(cena, 82)}
      </div>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(6,8,14,0.66), rgba(6,8,14,0.08) 48%, rgba(6,8,14,0.55))'}} />
      <ShotcraftTitulo linha1="LIGA" linha2="CONECTA" destaque="E DÁ PLAY" corDestaque={SHOTCRAFT_COR.verde} tamanho={90} />
      <ShotcraftPilula texto="TOMADA • WI-FI • PLAY" top={884} cor={SHOTCRAFT_COR.verde} estilo={{opacity: liga}} />
      <div style={{position: 'absolute', left: 48, top: 1010, width: 780, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.2)'}}>
        <div style={{width: `${Math.round(shotcraftMix(0, 100, (liga + conecta + play) / 3))}%`, height: '100%', background: SHOTCRAFT_COR.verde}} />
      </div>
    </>
  );
};

const CenaPlay: React.FC = () => {
  const cena = cenaPorId('play-titulo');
  return (
    <Sequence from={cena.inicio} durationInFrames={cena.fim - cena.inicio}>
      <CenaPlayInterna />
    </Sequence>
  );
};

/* ---------------- Cena 10: impact-feedback / anime-impact + CTA ---------------- */

const CenaCtaInterna: React.FC = () => {
  const cena = cenaPorId('cta-anime-impact');
  return (
    <ShotcraftAnimeImpact
      frame={useCurrentFrame()}
      duracao={cena.fim - cena.inicio}
      video={videoDaCena(cena, 92)}
    />
  );
};

const CenaCta: React.FC = () => {
  const cena = cenaPorId('cta-anime-impact');
  return (
    <Sequence from={cena.inicio} durationInFrames={cena.fim - cena.inicio}>
      <CenaCtaInterna />
    </Sequence>
  );
};

/** Composição A/B isolada — não usa ChassiRaioX e não altera nenhum produto existente. */
export const ProjetorHy300Shotcraft: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: SHOTCRAFT_COR.fundoEscuro, width: SHOTCRAFT_W, height: SHOTCRAFT_H}}>
    <ShotcraftFontes />
    <Audio src={staticFile(SHOTCRAFT_AUDIO)} volume={1} />
    <CenaGraze />
    <CenaPaparazzi />
    <CenaSlider />
    <CenaScan />
    <CenaFreeze />
    <CenaGiro />
    <CenaTeto />
    <CenaApps />
    <CenaPlay />
    <CenaCta />
  </AbsoluteFill>
);

export const SHOTCRAFT_COMPOSITION_ID = 'ProjetorHy300Shotcraft';
export const SHOTCRAFT_COMPOSITION_DURACAO = SHOTCRAFT_DURACAO_FRAMES;
export const SHOTCRAFT_COMPOSITION_FPS = SHOTCRAFT_FPS;
