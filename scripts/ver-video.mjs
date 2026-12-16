import fs from 'node:fs';
import path from 'node:path';
import {CSV_COLUMNS, fail, normalizeId, parseCsv, repoRoot} from './registro-lib.mjs';

const rawId = process.argv[2];
if (!rawId || process.argv.length > 3) {
  fail('uso: npm run ver-video <id>');
}
const id = normalizeId(rawId);
if (!id) fail(`id inválido: ${rawId} (use apenas números, ex.: 001)`);

const root = repoRoot();
const csvAbs = path.join(root, 'registro/registro_videos.csv');
if (!fs.existsSync(csvAbs)) {
  fail('registro não encontrado (registro/registro_videos.csv); nenhum vídeo registrado.');
}

const rows = parseCsv(fs.readFileSync(csvAbs, 'utf8'));
if (rows.length < 2) fail(`id ${id} não existe no registro.`);
const header = rows[0].length === CSV_COLUMNS.length ? rows[0] : CSV_COLUMNS;
const records = rows.slice(1).map((row) => {
  const record = {};
  header.forEach((col, index) => {
    record[col] = row[index] ?? '';
  });
  return record;
});
const record = records.find((entry) => entry.id === id);
if (!record) fail(`id ${id} não existe no registro.`);

const produto = record.produto;
const versao = record.versao;
if (!produto || !versao) fail(`linha do id ${id} no CSV está incompleta (sem produto/versao).`);

const jsonRel = `registro/${produto}/${versao}.json`;
const jsonAbs = path.join(root, jsonRel);
if (!fs.existsSync(jsonAbs)) fail(`JSON do id ${id} não encontrado em ${jsonRel}.`);
let ficha;
try {
  ficha = JSON.parse(fs.readFileSync(jsonAbs, 'utf8'));
} catch (error) {
  fail(`JSON inválido em ${jsonRel}: ${String(error.message || error).trim()}`);
}

const show = (label, value) => {
  const text = value === null || value === undefined || value === '' ? '(vazio)' : String(value);
  console.log(`${label}: ${text}`);
};

console.log(`id: ${ficha.id ?? record.id}`);
show('produto', ficha.produto ?? produto);
show('versao', ficha.versao ?? versao);
show('tag', record.tag);
show('commit', ficha.commit ?? record.commit);
show('base_fabrica', ficha.base_fabrica ?? record.base_fabrica);
show('data_hora', ficha.data_hora);
show('data_post', record.data_post);
show('mudanca', ficha.mudanca ?? record.mudanca);
console.log(`versao_pai: ${ficha.versao_pai ?? '(vazio)'}`);
console.log(`pacote: ${ficha.pacote === undefined ? '(vazio)' : ficha.pacote ? 'sim' : 'não'}`);
console.log('métricas:');
for (const col of [
  'views',
  'passou_3s_pct',
  'tempo_medio_s',
  'completo_pct',
  'cliques_carrinho_por_mil',
  'origem_trafego',
  'leitura_apos_horas',
  'notas',
]) {
  show(`  ${col}`, record[col]);
}
console.log(`json: ${jsonRel}`);
