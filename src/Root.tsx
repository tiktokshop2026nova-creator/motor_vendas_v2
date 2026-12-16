import React from 'react';
import {Composition} from 'remotion';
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
import {PRODUTO_AVIAO_DRONE_01} from './produtos/aviao_drone_01/dados';
import {AviaoDrone01Composicao} from './produtos/aviao_drone_01/AviaoDrone01Composicao';

const FPS = 30;
const WIDTH = 1080;
const HEIGHT = 1920;

export const RemotionRoot: React.FC = () => (
  <>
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
