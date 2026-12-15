/**
 * Ganho de exposição/contraste EXCLUSIVO da camada de vídeo dos takes reais do
 * projetor_hy300. Aplicado somente nos <OffthreadVideo> da metade inferior e
 * das 2 cortinas Raio-X — nunca no topo, nas pílulas, no chassi ou na Balanca01.
 *
 * Sem blur / backdropFilter: filtro de composição barato, determinístico.
 */
export const FILTRO_BRILHO_HY300 = 'brightness(1.18) contrast(1.06)';
