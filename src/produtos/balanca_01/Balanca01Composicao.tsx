import React from 'react';
import {ChassiRaioX, type ChassiRaioXProps} from '../../layouts/ChassiRaioX';
import {Cena02EstimaOverlay} from './Cena02EstimaOverlay';
import {CenaVisorColheres} from './CenaVisorColheres';
import {
  BALANCA_01_ASSETS,
  CENA_02_BEAT_BALANCA_01,
  VISOR_COLHERES_BALANCA_01,
} from './dados';

/**
 * Composicao exclusiva de `balanca_01`: preserva o ChassiRaioX intacto e
 * sobrepoe apenas na metade superior (acima da barra RAIO-X):
 * - o segundo beat da Cena 02 ("Ele não mede — ele estima") com badge spring + pulso vermelho na mira
 * - a cena do visor digital 15g -> 35g segurando limpa ate o corte direto para o fechamento
 */
export const Balanca01Composicao: React.FC<ChassiRaioXProps> = (props) => {
  return (
    <>
      <ChassiRaioX {...props} />
      <Cena02EstimaOverlay
        inicio={CENA_02_BEAT_BALANCA_01.inicio}
        fim={CENA_02_BEAT_BALANCA_01.fim}
        frameAlerta={CENA_02_BEAT_BALANCA_01.frameAlerta}
        frameBadge={CENA_02_BEAT_BALANCA_01.frameBadge}
        centroX={CENA_02_BEAT_BALANCA_01.centroX}
        centroY={CENA_02_BEAT_BALANCA_01.centroY}
      />
      <CenaVisorColheres
        inicio={VISOR_COLHERES_BALANCA_01.inicio}
        fim={VISOR_COLHERES_BALANCA_01.fim}
        framePeso15={VISOR_COLHERES_BALANCA_01.framePeso15}
        framePeso35={VISOR_COLHERES_BALANCA_01.framePeso35}
        colherRasaSrc={BALANCA_01_ASSETS.colherRasa}
        colherCheiaSrc={BALANCA_01_ASSETS.colherCheia}
        pesoInicial={VISOR_COLHERES_BALANCA_01.pesoInicial}
        pesoFinal={VISOR_COLHERES_BALANCA_01.pesoFinal}
      />
    </>
  );
};
