import React from 'react';
import {ChassiRaioX, type ChassiRaioXProps, type CenaConfig} from '../../layouts/ChassiRaioX';
import {CenaHy300Overlay} from './CenaHy300Overlay';
import {FILTRO_BRILHO_HY300} from './estiloHy300';
import {RaioXHy300Overlay} from './RaioXSegundoHy300Overlay';
import {PilulasInferioresHy300} from './PilulasInferioresHy300';
import {RAIO_X_HY300} from './raioXHy300';

/**
 * Silencia o foreground padrão `objeto_mira` dentro do ChassiRaioX nas cenas 01..09
 * para que `CenaHy300Overlay` renderize os motion graphics exclusivos sem duplicação,
 * mantendo intactos os palcos (#121417 / #F5F4F0), cortina, flashes, áudio, SFX,
 * checagem de PNGs, Barra RAIO-X e Cena 10 (`cta_fechamento` CARRINHO LARANJA).
 */
const silenciarCenasComOverlay = (cenas: readonly CenaConfig[]): readonly CenaConfig[] =>
  cenas.map((cena) => {
    if (cena.tipo !== 'objeto_mira') {
      return cena;
    }
    return {
      ...cena,
      titulo: {
        ...cena.titulo,
        linha1: '',
        linha1Frame: 9999,
        linha2Prefixo: '',
        linha2PrefixoFrame: 9999,
        linha2Destaque: '',
        linha2DestaqueFrame: 9999,
      },
      objeto: {
        ...cena.objeto,
        frameAbertura: 9999,
        framePiscada: undefined,
      },
      mira: {
        frameEntrada: 9999,
        frameHesitacao: 9999,
        frameAlerta: 9999,
      },
    };
  });

export const ProjetorHy300Composicao: React.FC<ChassiRaioXProps> = (props) => {
  const configParaChassi = React.useMemo(
    () => ({
      ...props.config,
      cenas: silenciarCenasComOverlay(props.config.cenas),
      filtroTakesInferiores: FILTRO_BRILHO_HY300,
    }),
    [props.config],
  );

  return (
    <>
      <ChassiRaioX {...props} config={configParaChassi} />
      <CenaHy300Overlay config={props.config} />
      {/* Raio-X #1: o chassi desenha a cortina nativa; o overlay replica-a com
          o filtro e mascara a original. Raio-X #2 é exclusivo do produto. */}
      <RaioXHy300Overlay momento={RAIO_X_HY300.primeiro} />
      <RaioXHy300Overlay momento={RAIO_X_HY300.segundo} />
      <PilulasInferioresHy300 />
    </>
  );
};
