import React from 'react';
import {ChassiRaioX, type ChassiRaioXProps, type CenaConfig} from '../../layouts/ChassiRaioX';
import {AviaoDrone01Overlay, RaioXAviaoDroneOverlay} from './AviaoDrone01Overlay';

/**
 * Silencia o foreground padrão `objeto_mira` do ChassiRaioX nas cenas 01..08
 * para que `AviaoDrone01Overlay` renderize headlines/objetos exclusivos
 * (mesma direção do `ProjetorHy300Composicao`), mantendo intactos palcos,
 * flashes, tremor, SFX, barra Raio-X, metade inferior e o CTA do chassi.
 */
const silenciarCenasComOverlayAviaoDrone = (cenas: readonly CenaConfig[]): readonly CenaConfig[] =>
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

export const AviaoDrone01Composicao: React.FC<ChassiRaioXProps> = (props) => {
  const configParaChassi = React.useMemo(
    () => ({
      ...props.config,
      cenas: silenciarCenasComOverlayAviaoDrone(props.config.cenas),
    }),
    [props.config],
  );

  return (
    <>
      <ChassiRaioX {...props} config={configParaChassi} />
      <AviaoDrone01Overlay />
      {/* Raio-X exclusivo do produto (353-412): foto de prova em tela cheia,
          grade técnica e feixe scanner, retornando ao 50/50 em seguida. */}
      <RaioXAviaoDroneOverlay />
    </>
  );
};
