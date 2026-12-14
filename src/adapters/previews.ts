import rawModa from '../../pilotos/02_conjunto_moda.json';
import rawUtilidade from '../../pilotos/03_esponja_cozinha.json';
import {adaptMotorSpec} from './balanca';

export const motorSpecModa = adaptMotorSpec(
  rawModa,
  'pilotos/01_balanca/takes/01_gancho.mp4',
  'EDITORIAL_FASHION',
);

export const motorSpecUtilidade = adaptMotorSpec(
  rawUtilidade,
  'pilotos/01_balanca/takes/01_gancho.mp4',
  'DIRECT_UTILITY',
);
