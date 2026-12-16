import React from 'react';
import {Composition} from 'remotion';
import {MotorVendas} from './MotorVendas';
import {TesteDoodle} from './TesteDoodle';
import {motorSpecBalanca} from './adapters/balanca';
import {motorSpecModa, motorSpecUtilidade} from './adapters/previews';
import type {MotorSpec} from './motor-spec';
import type {TimestampsFile} from './types';
import timestampsBalancaJson from '../pilotos/01_balanca_timestamps.json';
import {MotorVendasNovaDirecao} from './nova-direcao/AberturaNovaDirecao';
import {TemplateEditorialProva} from './nova-direcao/TemplateEditorialProva';
import {MotorVendasComercial6s} from './nova-direcao/Comercial6s';
import {MotorVendasDesignCheck} from './nova-direcao/MotorVendasDesignCheck';
import {MotorVendasComercial35s} from './nova-direcao/Comercial35s';
import {MotorVendasRitmo35s} from './nova-direcao/Ritmo35s';
import {MotorVendasStoryboardV2} from './nova-direcao/StoryboardV2';
import {MotorVendasStoryboardV3} from './nova-direcao/StoryboardV3';
import {TesteFrame02Animado} from './nova-direcao/TesteFrame02Animado';
import {BalancaCompleta33s} from './nova-direcao/BalancaCompleta33s';
import {TestePadrao4Frames12s} from './nova-direcao/TestePadrao4Frames12s';
import {TestePonte6s} from './nova-direcao/TestePonte6s';
import {TesteBalanca6s} from './nova-direcao/TesteBalanca6s';
import {TesteStoryboardBalanca8s} from './nova-direcao/TesteStoryboardBalanca8s';
import {TesteStoryboardBalancaV5} from './nova-direcao/TesteStoryboardBalancaV5';
import {TesteStoryboardBalancaV6} from './nova-direcao/TesteStoryboardBalancaV6';
import {
  ChassiRaioX,
  calcularMetadataChassi,
  type ChassiRaioXProps,
} from './layouts/ChassiRaioX';
import {PRODUTO_BALANCA} from './produtos/balanca';
import {PRODUTO_BALANCA_01} from './produtos/balanca_01/dados';
import {Balanca01Composicao} from './produtos/balanca_01/Balanca01Composicao';
import {PRODUTO_PROJETOR_HY300} from './produtos/projetor_hy300/dados';
import {ProjetorHy300Composicao} from './produtos/projetor_hy300/ProjetorHy300Composicao';
import {
  ProjetorHy300Shotcraft,
  SHOTCRAFT_COMPOSITION_DURACAO,
  SHOTCRAFT_COMPOSITION_FPS,
} from './compositions/ProjetorHy300Shotcraft';
import {
  ProjetorHy300Bayram,
  BAYRAM_COMPOSITION_DURACAO,
  BAYRAM_COMPOSITION_FPS,
} from './compositions/ProjetorHy300Bayram';
import {PRODUTO_AVIAO_DRONE_01} from './produtos/aviao_drone_01/dados';
import {AviaoDrone01Composicao} from './produtos/aviao_drone_01/AviaoDrone01Composicao';

const FPS = 30;
const WIDTH = 1080;
const HEIGHT = 1920;

const compositionMetadata = ({props}: {props: {config: MotorSpec}}) => ({
  durationInFrames: Math.max(30, Math.ceil(props.config.duracaoSegundos * FPS)),
  fps: FPS,
  width: WIDTH,
  height: HEIGHT,
});

const timestampsBalanca = timestampsBalancaJson as TimestampsFile;

/** Fase 2: preview com sync ligada somente nesta composição — baseline permanece idêntico. */
const motorSpecBalancaFase2: MotorSpec = {
  ...motorSpecBalanca,
  usarSincronizacaoFase2: true,
  mostrarLegendaKaraoke: true,
  timestamps: timestampsBalanca,
  cenas: motorSpecBalanca.cenas.map((cena) => ({...cena, overlapFrames: 8})),
  eventosSfxPorPalavra: [
    {id: 'sfx_silencioso', palavra: 'silencioso', sfx: 'tick'},
    {id: 'sfx_metade', palavra: 'metade', sfx: 'boom'},
    {id: 'sfx_olhometro', palavra: 'olhômetro', sfx: 'pop'},
    {id: 'sfx_balanca', palavra: 'balança', sfx: 'whoosh'},
    {id: 'sfx_precisao', palavra: 'precisão', sfx: 'tick'},
    {id: 'sfx_upgrade', palavra: 'upgrade', sfx: 'boom'},
  ],
};

/** Fase 3: cards 3D, barra linear sincronizada e overlap espacial. Legenda desligada no preview. */
const motorSpecBalancaFase3: MotorSpec = {
  ...motorSpecBalancaFase2,
  estiloFase3: true,
  mostrarLegendaKaraoke: false,
};

/** Fase 4: Cena de Ouro — herda a Fase 3 e liga apenas o gancho 0–3,5s. */
const motorSpecBalancaFase4: MotorSpec = {
  ...motorSpecBalancaFase3,
  ganchoOuroFase4: true,
};

/** Fase 4B: Palco Cinema 3D sobre a Cena de Ouro (baseline intacto). */
const motorSpecBalancaFase4B: MotorSpec = {
  ...motorSpecBalancaFase4,
  estiloCinema3D: true,
  usarTakesPorCena: false,
  mostrarLegendaKaraoke: false,
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="TesteDoodle"
      component={TesteDoodle}
      durationInFrames={150}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{}}
    />
    <Composition
      id="MotorVendas"
      component={MotorVendas}
      durationInFrames={1140}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{config: motorSpecBalanca}}
      calculateMetadata={compositionMetadata}
    />
    <Composition
      id="BalancaFase2Preview"
      component={MotorVendas}
      durationInFrames={1140}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{config: motorSpecBalancaFase2}}
      calculateMetadata={compositionMetadata}
    />
    <Composition
      id="BalancaFase3Preview"
      component={MotorVendas}
      durationInFrames={1140}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{config: motorSpecBalancaFase3}}
      calculateMetadata={compositionMetadata}
    />
    <Composition
      id="BalancaFase4Preview"
      component={MotorVendas}
      durationInFrames={1140}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{config: motorSpecBalancaFase4}}
      calculateMetadata={compositionMetadata}
    />
    <Composition
      id="BalancaFase4BPreview"
      component={MotorVendas}
      durationInFrames={1140}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{config: motorSpecBalancaFase4B}}
      calculateMetadata={compositionMetadata}
    />
    <Composition
      id="MotorVendas-Moda"
      component={MotorVendas}
      durationInFrames={360}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{config: motorSpecModa}}
      calculateMetadata={compositionMetadata}
    />
    <Composition
      id="MotorVendas-Utilidade"
      component={MotorVendas}
      durationInFrames={360}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{config: motorSpecUtilidade}}
      calculateMetadata={compositionMetadata}
    />
    <Composition
      id="MotorVendasNovaDirecao"
      component={MotorVendasNovaDirecao}
      durationInFrames={76}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{}}
    />
    <Composition
      id="MotorVendasComercial6s"
      component={MotorVendasComercial6s}
      durationInFrames={180}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{}}
    />
    <Composition
      id="MotorVendasDesignCheck"
      component={MotorVendasDesignCheck}
      durationInFrames={180}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{}}
    />
    <Composition
      id="MotorVendasComercial35s"
      component={MotorVendasComercial35s}
      durationInFrames={1050}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{}}
    />
    <Composition
      id="MotorVendasRitmo35s"
      component={MotorVendasRitmo35s}
      durationInFrames={1050}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{}}
    />
    <Composition
      id="MotorVendasStoryboardV2"
      component={MotorVendasStoryboardV2}
      durationInFrames={420}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{}}
    />
    <Composition
      id="MotorVendasStoryboardV3"
      component={MotorVendasStoryboardV3}
      durationInFrames={420}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{}}
    />
    <Composition
      id="TesteFrame02Animado"
      component={TesteFrame02Animado}
      durationInFrames={120}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{}}
    />
    <Composition
      id="BalancaCompleta33s"
      component={BalancaCompleta33s}
      durationInFrames={990}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{}}
    />
    <Composition
      id="TestePadrao4Frames12s"
      component={TestePadrao4Frames12s}
      durationInFrames={360}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{}}
    />
    <Composition
      id="TestePonte6s"
      component={TestePonte6s}
      durationInFrames={180}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{}}
    />
    <Composition
      id="TesteBalanca6s"
      component={TesteBalanca6s}
      durationInFrames={180}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{}}
    />
    <Composition
      id="TesteStoryboardBalanca8s"
      component={TesteStoryboardBalanca8s}
      durationInFrames={360}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{}}
    />
    <Composition
      id="TesteStoryboardBalancaV5"
      component={TesteStoryboardBalancaV5}
      durationInFrames={345}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{}}
    />
    <Composition
      id="TesteStoryboardBalancaV6"
      component={TesteStoryboardBalancaV6}
      durationInFrames={345}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{palcoTema: 'claro'}}
    />
    <Composition
      id="ChassiBalancaV1"
      component={ChassiRaioX}
      durationInFrames={PRODUTO_BALANCA.duracaoTotalFrames}
      fps={PRODUTO_BALANCA.fps ?? FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{config: PRODUTO_BALANCA, palcoTema: 'claroColorido'}}
      calculateMetadata={calcularMetadataChassi}
    />
    <Composition
      id="Balanca01"
      component={Balanca01Composicao}
      durationInFrames={PRODUTO_BALANCA_01.duracaoTotalFrames}
      fps={PRODUTO_BALANCA_01.fps ?? FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{config: PRODUTO_BALANCA_01, palcoTema: 'claroColorido'}}
      calculateMetadata={calcularMetadataChassi}
    />
    <Composition
      id="TemplateEditorialProva"
      component={TemplateEditorialProva}
      durationInFrames={150}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{}}
    />
    <Composition
      id="ProjetorHy300"
      component={ProjetorHy300Composicao}
      durationInFrames={PRODUTO_PROJETOR_HY300.duracaoTotalFrames}
      fps={PRODUTO_PROJETOR_HY300.fps ?? FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{config: PRODUTO_PROJETOR_HY300, palcoTema: 'claroColorido'}}
      calculateMetadata={calcularMetadataChassi}
    />
    <Composition
      id="ProjetorHy300Shotcraft"
      component={ProjetorHy300Shotcraft}
      durationInFrames={SHOTCRAFT_COMPOSITION_DURACAO}
      fps={SHOTCRAFT_COMPOSITION_FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{}}
    />
    <Composition
      id="ProjetorHy300Bayram"
      component={ProjetorHy300Bayram}
      durationInFrames={BAYRAM_COMPOSITION_DURACAO}
      fps={BAYRAM_COMPOSITION_FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{}}
    />
    <Composition
      id="AviaoDrone01"
      component={AviaoDrone01Composicao}
      durationInFrames={PRODUTO_AVIAO_DRONE_01.duracaoTotalFrames}
      fps={PRODUTO_AVIAO_DRONE_01.fps ?? FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{config: PRODUTO_AVIAO_DRONE_01, palcoTema: 'claroColorido'}}
      calculateMetadata={calcularMetadataChassi}
    />
  </>
);
