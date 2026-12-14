/**
 * Testes unitários do motor de sincronização palavra → frame (Fase 2.2).
 * Roda contra pilotos/01_balanca_timestamps.json real.
 */
import { readFileSync } from 'fs';
import {
  normalizarPalavra,
  converterPalavrasParaFrames,
  encontrarGatilhoPalavra,
  agruparBlocosKaraoke,
  resolverEventosPorPalavra,
} from '../src/audio/sync';

const FPS = 30;
const timestampsPath = './pilotos/01_balanca_timestamps.json';
const raw = JSON.parse(readFileSync(timestampsPath, 'utf-8')) as {
  words: Array<{ text: string; start: number; end: number }>;
};
const words = raw.words;

function pass(nome: string) {
  console.log(`PASS ${nome}`);
}

function fail(nome: string, msg: string) {
  console.error(`FAIL ${nome}: ${msg}`);
  process.exit(1);
}

function assertEqual<T>(actual: T, expected: T, nome: string) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    fail(nome, `esperado ${JSON.stringify(expected)}, obtido ${JSON.stringify(actual)}`);
  }
  pass(nome);
}

function assertTrue(cond: boolean, nome: string) {
  if (!cond) fail(nome, 'condição falsa');
  pass(nome);
}

function assertFalse(cond: boolean, nome: string) {
  if (cond) fail(nome, 'condição deveria ser falsa');
  pass(nome);
}

// --- Testes de normalização ---
const casosNormalizacao = [
  ['Tem', 'tem'],
  ['ERRO', 'erro'],
  ['silencioso', 'silencioso'],
  ['olhômetro', 'olhometro'],
  ['Tem,', 'tem'],
  ['resultado.', 'resultado'],
  ['vinte-e-cinco', 'vinte-e-cinco'],
];

for (const [entrada, esperado] of casosNormalizacao) {
  assertEqual(normalizarPalavra(entrada), esperado, `normalizar "${entrada}"`);
}

// --- Testes converterPalavrasParaFrames ---
const frames = converterPalavrasParaFrames(words, FPS);
assertEqual(frames.length, words.length, 'frames length === words length');
assertTrue(frames[0].startFrame === 0, 'primeira palavra startFrame === 0');
assertTrue(frames[0].endFrame > frames[0].startFrame, 'endFrame > startFrame');
assertTrue(frames.every((f) => f.endFrame >= f.startFrame + 1), 'todos endFrame >= startFrame+1');
assertEqual(frames[0].normalized, 'tem', 'normalized primeira palavra');
assertEqual(frames[1].normalized, 'um', 'normalized segunda palavra');
pass('converterPalavrasParaFrames estrutura');

// --- Testes encontrarGatilhoPalavra ---
// 1. palavra única existente
const r1 = encontrarGatilhoPalavra(words, 'silencioso', { fps: FPS });
assertTrue(r1 !== null, 'encontrar "silencioso"');
if (r1) {
  assertEqual(r1.textoCasado, 'silencioso', 'texto casado "silencioso"');
  assertEqual(r1.startIndex, 3, 'index "silencioso" === 3');
}

// 2. expressão de 2 palavras
const r2 = encontrarGatilhoPalavra(words, 'erro silencioso', { fps: FPS });
assertTrue(r2 !== null, 'encontrar "erro silencioso"');
if (r2) {
  assertEqual(r2.textoCasado, 'erro silencioso', 'texto casado "erro silencioso"');
  assertEqual(r2.startIndex, 2, 'index "erro" === 2');
  assertEqual(r2.endIndex, 3, 'index "silencioso" === 3');
}

// 3. palavra inexistente
const r3 = encontrarGatilhoPalavra(words, 'xyzinexistente', { fps: FPS });
assertEqual(r3, null, 'palavra inexistente retorna null');

// 4. aPartirDeFrame (pula primeiras ocorrências)
const r4a = encontrarGatilhoPalavra(words, 'um', { fps: FPS, aPartirDeFrame: 0 });
const r4b = encontrarGatilhoPalavra(words, 'um', { fps: FPS, aPartirDeFrame: 50 });
assertTrue(r4a !== null && r4b !== null, 'ambas encontram "um"');
if (r4a && r4b) {
  assertTrue(r4b.startIndex > r4a.startIndex, 'aPartirDeFrame pula ocorrência inicial');
}

// 5. ocorrencia 2 ("um" aparece 3 vezes no roteiro da balança)
const r5 = encontrarGatilhoPalavra(words, 'um', { fps: FPS, ocorrencia: 2 });
assertTrue(r5 !== null, 'segunda ocorrência de "um"');
if (r5) {
  assertEqual(r5.textoCasado, 'um', 'texto casado "um"');
}

// 6. offsetFrames
const r6 = encontrarGatilhoPalavra(words, 'silencioso', { fps: FPS, offsetFrames: 5 });
if (r6) {
  const r6base = encontrarGatilhoPalavra(words, 'silencioso', { fps: FPS });
  assertEqual(r6.frame, (r6base?.frame ?? 0) + 5, 'offsetFrames aplicado');
}

pass('encontrarGatilhoPalavra casos');

// --- Testes agruparBlocosKaraoke ---
const blocos = agruparBlocosKaraoke(words, { fps: FPS, maxPalavras: 4, maxCaracteres: 26, maxPausaSec: 0.45 });
assertTrue(blocos.length > 0, 'gera pelo menos 1 bloco');

// cobertura: todas as palavras aparecem exatamente uma vez
const palavrasEmBlocos = blocos.flatMap((b) => b.palavras.map((p) => p.index));
assertEqual(palavrasEmBlocos.length, words.length, 'todas as 147 palavras cobertas');
assertEqual(new Set(palavrasEmBlocos).size, words.length, 'sem duplicatas de índice');
assertTrue(palavrasEmBlocos.every((v, i) => v === i), 'ordem crescente de índices');

// limites
assertTrue(blocos.every((b) => b.palavras.length <= 4), 'max 4 palavras por bloco');
assertTrue(blocos.every((b) => b.texto.length <= 26), 'max 26 chars por bloco (aprox)');

// frames crescentes
for (let i = 1; i < blocos.length; i++) {
  assertTrue(blocos[i].startFrame >= blocos[i - 1].startFrame, `bloco ${i} startFrame >= anterior`);
}

pass('agruparBlocosKaraoke cobertura e limites');

// --- Testes resolverEventosPorPalavra ---
const eventosTeste = [
  { id: 'e1', palavra: 'balança', sfx: 'whoosh' },
  { id: 'e2', palavra: 'precisão', sfx: 'tick', offsetFrames: 2 },
  { id: 'e3', palavra: 'upgrade', sfx: 'boom' },
  { id: 'e4', palavra: 'inexistente', sfx: 'pop' },
];

const resultado = resolverEventosPorPalavra(words, eventosTeste, FPS);
assertEqual(resultado.resolvidos.length, 3, '3 eventos resolvidos');
assertEqual(resultado.naoEncontrados.length, 1, '1 evento não encontrado');
assertEqual(resultado.naoEncontrados[0].id, 'e4', 'não encontrado é e4');

const e1 = resultado.resolvidos.find((e) => e.id === 'e1');
const e2 = resultado.resolvidos.find((e) => e.id === 'e2');
const e3 = resultado.resolvidos.find((e) => e.id === 'e3');
assertTrue(e1 !== undefined, 'e1 resolvido');
assertTrue(e2 !== undefined, 'e2 resolvido');
assertTrue(e3 !== undefined, 'e3 resolvido');

if (e1) assertEqual(e1.textoCasado, 'balança', 'e1 texto "balança"');
if (e2) {
  assertEqual(e2.textoCasado, 'precisão', 'e2 texto "precisão"');
  // offsetFrames aplicado
  const base = encontrarGatilhoPalavra(words, 'precisão', { fps: FPS });
  if (base) assertEqual(e2.frame, base.frame + 2, 'e2 offsetFrames 2');
}
if (e3) assertEqual(e3.textoCasado, 'upgrade', 'e3 texto "upgrade"');

pass('resolverEventosPorPalavra com gatilhos reais');

console.log('\n=== TODOS OS TESTES DE SYNC PASSARAM ===');
process.exit(0);