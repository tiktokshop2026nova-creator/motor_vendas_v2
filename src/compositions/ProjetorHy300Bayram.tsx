import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {BAYRAM_AUDIO, BAYRAM_DURACAO_FRAMES, BAYRAM_FPS, BAYRAM_H, BAYRAM_W, BayramFontes} from '../presets/shotcraft_bayram/bayram-helpers';
import {bayramCenaPorId} from '../presets/shotcraft_bayram/bayram-timeline';
import {BayramGrazeFaceTour} from '../presets/shotcraft_bayram/BayramGrazeFaceTour';
import {BayramScoreSlam} from '../presets/shotcraft_bayram/BayramScoreSlam';
import {BayramBeforeAfterSlider} from '../presets/shotcraft_bayram/BayramBeforeAfterSlider';
import {BayramScanBracketSweep} from '../presets/shotcraft_bayram/BayramScanBracketSweep';
import {BayramVersusSlam} from '../presets/shotcraft_bayram/BayramVersusSlam';
import {BayramKanadaPerspectiveSnap} from '../presets/shotcraft_bayram/BayramKanadaPerspectiveSnap';
import {BayramTiltReveal} from '../presets/shotcraft_bayram/BayramTiltReveal';
import {BayramCarousel3D} from '../presets/shotcraft_bayram/BayramCarousel3D';
import {BayramPaparazziFlash} from '../presets/shotcraft_bayram/BayramPaparazziFlash';
import {BayramMagicianCardFlourish} from '../presets/shotcraft_bayram/BayramMagicianCardFlourish';

/*
 * Composição isolada `ProjetorHy300Bayram` — NÃO usa ChassiRaioX e não altera
 * Balanca01 / ProjetorHy300 / ProjetorHy300Shotcraft.
 * Cada cena é um componente *interno* à <Sequence> para que useCurrentFrame()
 * retorne o frame LOCAL (as receitas portadas são fórmulas de frame local).
 */

const Cena01Interna: React.FC = () => <BayramGrazeFaceTour cena={bayramCenaPorId('cena-01-gancho')} />;
const Cena02Interna: React.FC = () => <BayramScoreSlam cena={bayramCenaPorId('cena-02-score-slam')} />;
const Cena03Interna: React.FC = () => <BayramBeforeAfterSlider cena={bayramCenaPorId('cena-03-slider')} />;
const Cena04Interna: React.FC = () => <BayramScanBracketSweep cena={bayramCenaPorId('cena-04-scan')} />;
const Cena05Interna: React.FC = () => <BayramVersusSlam cena={bayramCenaPorId('cena-05-versus-slam')} />;
const Cena06Interna: React.FC = () => <BayramKanadaPerspectiveSnap cena={bayramCenaPorId('cena-06-kanada-giro')} />;
const Cena07Interna: React.FC = () => <BayramTiltReveal cena={bayramCenaPorId('cena-07-tilt-teto')} />;
const Cena08Interna: React.FC = () => <BayramCarousel3D cena={bayramCenaPorId('cena-08-carousel-apps')} />;
const Cena09Interna: React.FC = () => <BayramPaparazziFlash cena={bayramCenaPorId('cena-09-paparazzi-play')} />;
const Cena10Interna: React.FC = () => <BayramMagicianCardFlourish cena={bayramCenaPorId('cena-10-magician-cta')} />;

const pacote = (id: string, Interna: React.FC) => {
  const cena = bayramCenaPorId(id);
  const Cena: React.FC = () => (
    <Sequence from={cena.inicio} durationInFrames={cena.fim - cena.inicio}>
      <Interna />
    </Sequence>
  );
  return Cena;
};

const Cena01 = pacote('cena-01-gancho', Cena01Interna);
const Cena02 = pacote('cena-02-score-slam', Cena02Interna);
const Cena03 = pacote('cena-03-slider', Cena03Interna);
const Cena04 = pacote('cena-04-scan', Cena04Interna);
const Cena05 = pacote('cena-05-versus-slam', Cena05Interna);
const Cena06 = pacote('cena-06-kanada-giro', Cena06Interna);
const Cena07 = pacote('cena-07-tilt-teto', Cena07Interna);
const Cena08 = pacote('cena-08-carousel-apps', Cena08Interna);
const Cena09 = pacote('cena-09-paparazzi-play', Cena09Interna);
const Cena10 = pacote('cena-10-magician-cta', Cena10Interna);

export const ProjetorHy300Bayram: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#0B0D12', width: BAYRAM_W, height: BAYRAM_H}}>
    <BayramFontes />
    <Audio src={staticFile(BAYRAM_AUDIO)} volume={1} />
    <Cena01 />
    <Cena02 />
    <Cena03 />
    <Cena04 />
    <Cena05 />
    <Cena06 />
    <Cena07 />
    <Cena08 />
    <Cena09 />
    <Cena10 />
  </AbsoluteFill>
);

export const BAYRAM_COMPOSITION_ID = 'ProjetorHy300Bayram';
export const BAYRAM_COMPOSITION_DURACAO = BAYRAM_DURACAO_FRAMES;
export const BAYRAM_COMPOSITION_FPS = BAYRAM_FPS;
