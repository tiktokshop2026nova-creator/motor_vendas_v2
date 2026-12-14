import React from 'react';
import {ChassiRaioX, type ChassiRaioXProps} from '../../layouts/ChassiRaioX';
import {CenaVisorColheres} from './CenaVisorColheres';
import {BALANCA_01_ASSETS, VISOR_COLHERES_BALANCA_01} from './dados';

/**
 * Composicao exclusiva de `balanca_01`: preserva o ChassiRaioX intacto e
 * sobrepoe apenas na metade superior (0..932px, acima da barra RAIO-X)
 * a cena do visor digital 15g -> 35g no trecho final da demonstracao.
 */
export const Balanca01Composicao: React.FC<ChassiRaioXProps> = (props) => {
  return (
    <>
      <ChassiRaioX {...props} />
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
