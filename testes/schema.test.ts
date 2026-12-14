import { validarContrato } from '../src/schema/schema';

function assertFail(name: string, data: unknown, expectedId: string, expectedField: string) {
  try {
    validarContrato(data);
    console.error(`FAIL ${name}: deveria ter lançado erro`);
    process.exit(1);
  } catch (e) {
    const msg = String(e);
    if (!msg.includes(expectedId)) {
      console.error(`FAIL ${name}: mensagem não contém id '${expectedId}'\n${msg}`);
      process.exit(1);
    }
    if (!msg.includes(expectedField)) {
      console.error(`FAIL ${name}: mensagem não contém campo '${expectedField}'\n${msg}`);
      process.exit(1);
    }
    console.log(`PASS ${name}`);
  }
}

function assertPass(name: string, data: unknown) {
  try {
    validarContrato(data);
    console.log(`PASS ${name}`);
  } catch (e) {
    console.error(`FAIL ${name}: não deveria lançar erro\n${e}`);
    process.exit(1);
  }
}

// Válido
const valido = {
  meta: { produto: 'X', motor: 'dor_erro', arquetipo: 'TECH_SPEC', fps: 30, duracaoSegundos: 10 },
  cenas: [
    {
      id: 'beat_ok',
      widget: 'AlertaEditorial',
      valencia: 'negative',
      energia: 'tense',
      palavraGatilho: 'ERRO',
      conclusao: 'ERRO SILENCIOSO',
      dados: { etiqueta: 'ALERTA', tituloPrincipal: 'ERRO', seloPulsante: 'NA COZINHA' },
      fonteDoDado: { tipo: 'medicao', descricao: 'medicao interna do laboratorio' },
      takeSegmento: { arquivo: 'a.mp4', inicioSeg: 0, duracaoSeg: 1 },
    },
  ],
};
assertPass('valido', valido);

// Inválido: conclusao ausente
assertFail('conclusao ausente', {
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
}, 'beat_sem_conclusao', 'conclusao');

// Inválido: conclusao 5 palavras
assertFail('conclusao 5 palavras', {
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
}, 'beat_conclusao_longa', 'conclusao');

// Inválido: widget numérico sem fonteDoDado
assertFail('sem fonteDoDado', {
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
}, 'beat_sem_fonte', 'fonteDoDado');

// Inválido: dados tipo errado
assertFail('tipo errado', {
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
}, 'beat_tipo_errado', 'dados.valorFinal');

// Inválido: widget desconhecido
assertFail('widget desconhecido', {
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
}, 'beat_widget_ruim', 'widget');

console.log('\nTodos os testes de schema passaram.');
process.exit(0);
