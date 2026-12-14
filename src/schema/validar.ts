import { validarContrato } from './schema';

// Cena válida
const cenaValida = {
  meta: {
    produto: 'Balança Digital',
    motor: 'dor_erro',
    arquetipo: 'TECH_SPEC',
    fps: 30,
    duracaoSegundos: 38,
  },
  cenas: [
    {
      id: 'beat_1',
      widget: 'AlertaEditorial',
      valencia: 'negative',
      energia: 'tense',
      palavraGatilho: 'ERRO',
      conclusao: 'ERRO SILENCIOSO',
      dados: { etiqueta: 'ALERTA', tituloPrincipal: 'ERRO', seloPulsante: 'NA COZINHA' },
      fonteDoDado: { tipo: 'medicao', descricao: 'medicao interna do laboratorio' },
      takeSegmento: { arquivo: 'pilotos/01_balanca/takes/01_gancho.mp4', inicioSeg: 0, duracaoSeg: 2.28 },
    },
  ],
};

function roda(nome: string, data: unknown) {
  console.log(`\n=== ${nome} ===`);
  try {
    validarContrato(data);
    console.log('FALHA: deveria ter rejeitado');
  } catch (e) {
    console.log(String(e));
  }
}

console.log('=== TESTE 1: Cena válida ===');
try {
  validarContrato(cenaValida);
  console.log('OK: validação passou');
} catch (e) {
  console.log('ERRO INESPERADO:', String(e));
}

// 1) conclusao ausente
roda('TESTE 2: conclusao ausente', {
  meta: { produto: 'X', motor: 'dor_erro', arquetipo: 'TECH_SPEC', fps: 30, duracaoSegundos: 10 },
  cenas: [
    {
      id: 'beat_sem_conclusao',
      widget: 'AlertaEditorial',
      valencia: 'negative',
      energia: 'tense',
      palavraGatilho: 'ERRO',
      // conclusao ausente
      dados: { etiqueta: 'ALERTA', tituloPrincipal: 'ERRO', seloPulsante: 'NA COZINHA' },
      fonteDoDado: { tipo: 'medicao', descricao: 'medicao interna do laboratorio' },
      takeSegmento: { arquivo: 'a.mp4', inicioSeg: 0, duracaoSeg: 1 },
    },
  ],
} as unknown);

// 2) conclusao com 5 palavras
roda('TESTE 3: conclusao com 5 palavras', {
  meta: { produto: 'X', motor: 'dor_erro', arquetipo: 'TECH_SPEC', fps: 30, duracaoSegundos: 10 },
  cenas: [
    {
      id: 'beat_conclusao_longa',
      widget: 'AlertaEditorial',
      valencia: 'negative',
      energia: 'tense',
      palavraGatilho: 'ERRO',
      conclusao: 'ISSO É UM ERRO GRAVE',
      dados: { etiqueta: 'ALERTA', tituloPrincipal: 'ERRO', seloPulsante: 'NA COZINHA' },
      fonteDoDado: { tipo: 'medicao', descricao: 'medicao interna do laboratorio' },
      takeSegmento: { arquivo: 'a.mp4', inicioSeg: 0, duracaoSeg: 1 },
    },
  ],
} as unknown);

// 3) widget numérico sem fonteDoDado
roda('TESTE 4: widget numérico sem fonteDoDado', {
  meta: { produto: 'X', motor: 'dor_erro', arquetipo: 'TECH_SPEC', fps: 30, duracaoSegundos: 10 },
  cenas: [
    {
      id: 'beat_sem_fonte',
      widget: 'NumeroComBarra',
      valencia: 'negative',
      energia: 'tense',
      palavraGatilho: 'PERDA',
      conclusao: 'METADE PERDIDA',
      dados: { valorFinal: 50, percentualBarra: 50, subtitulo: 'x' },
      takeSegmento: { arquivo: 'a.mp4', inicioSeg: 0, duracaoSeg: 1 },
    },
  ],
} as unknown);

// 4) dados com tipo errado (valorFinal como texto)
roda('TESTE 5: dados tipo errado (valorFinal texto)', {
  meta: { produto: 'X', motor: 'dor_erro', arquetipo: 'TECH_SPEC', fps: 30, duracaoSegundos: 10 },
  cenas: [
    {
      id: 'beat_tipo_errado',
      widget: 'NumeroComBarra',
      valencia: 'negative',
      energia: 'tense',
      palavraGatilho: 'PERDA',
      conclusao: 'METADE PERDIDA',
      dados: { valorFinal: 'cinquenta', percentualBarra: 50, subtitulo: 'x' },
      fonteDoDado: { tipo: 'medicao', descricao: 'medicao interna do laboratorio' },
      takeSegmento: { arquivo: 'a.mp4', inicioSeg: 0, duracaoSeg: 1 },
    },
  ],
} as unknown);

// 5) widget desconhecido
roda('TESTE 6: widget desconhecido', {
  meta: { produto: 'X', motor: 'dor_erro', arquetipo: 'TECH_SPEC', fps: 30, duracaoSegundos: 10 },
  cenas: [
    {
      id: 'beat_widget_ruim',
      widget: 'WidgetInexistente',
      valencia: 'negative',
      energia: 'tense',
      palavraGatilho: 'ERRO',
      conclusao: 'ERRO SILENCIOSO',
      dados: { qualquer: true },
      fonteDoDado: { tipo: 'medicao', descricao: 'medicao interna do laboratorio' },
      takeSegmento: { arquivo: 'a.mp4', inicioSeg: 0, duracaoSeg: 1 },
    },
  ],
} as unknown);
