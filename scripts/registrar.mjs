import {createHash} from 'node:crypto';
import {createReadStream} from 'node:fs';
import fs from 'node:fs';
import path from 'node:path';
import {
  CSV_COLUMNS,
  CSV_HEADER,
  csvEscape,
  ensureClean,
  fail,
  git,
  nearestFabricaTag,
  parseCsv,
  refExists,
  repoRoot,
  tagExists,
  toPosix,
} from './registro-lib.mjs';

function usage() {
  fail('uso: npm run registrar <produto> <versao> --mudanca "texto curto" [--pai <versao>] [--pacote]');
}

function parseArgs(argv) {
  let produto = null;
  let versao = null;
  let mudanca = null;
  let pai = null;
  let pacote = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--mudanca') {
      if (i + 1 >= argv.length) usage();
      mudanca = argv[++i];
    } else if (arg.startsWith('--mudanca=')) {
      mudanca = arg.slice('--mudanca='.length);
    } else if (arg === '--pai') {
      if (i + 1 >= argv.length) usage();
      pai = argv[++i];
    } else if (arg.startsWith('--pai=')) {
      pai = arg.slice('--pai='.length);
    } else if (arg === '--pacote') {
      pacote = true;
    } else if (arg.startsWith('--')) {
      fail(`opção desconhecida: ${arg}`);
    } else if (!produto) {
      produto = arg;
    } else if (!versao) {
      versao = arg;
    } else if (mudanca === null) {
      // Sem o separador "--", o npm descarta "--mudanca" e repassa só o valor.
      mudanca = arg;
    } else if (pai === null) {
      pai = arg;
    } else {
      fail(`argumento extra: ${arg}`);
    }
  }
  if (!produto || !versao || mudanca === null || !mudanca.trim()) usage();
  const nameRe = /^[A-Za-z0-9._-]+$/;
  if (!nameRe.test(produto) || !nameRe.test(versao) || (pai !== null && !nameRe.test(pai))) {
    fail('produto, versao e pai devem conter apenas letras, números, ponto, hífen ou underscore.');
  }
  return {produto, versao, mudanca: mudanca.trim(), pai, pacote};
}

async function hashFile(absPath) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(absPath)) {
    hash.update(chunk);
  }
  return hash.digest('hex');
}

function walkFiles(dirAbs) {
  const out = [];
  const entries = fs.readdirSync(dirAbs, {withFileTypes: true}).sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const full = path.join(dirAbs, entry.name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) out.push(...walkFiles(full));
    else if (stat.isFile()) out.push(full);
  }
  return out;
}

function resolveAudioRef(dadosText, produto) {
  const propMap = new Map();
  for (const match of dadosText.matchAll(/([A-Za-z_$][\w$]*)\s*:\s*['"]([^'"]+\.(?:mp3|wav))['"]/gi)) {
    if (!propMap.has(match[1])) propMap.set(match[1], match[2]);
  }
  const constMap = new Map();
  for (const match of dadosText.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*['"]([^'"]+)['"]/g)) {
    if (!constMap.has(match[1])) constMap.set(match[1], match[2]);
  }

  const direct = dadosText.match(/\baudio\s*:\s*['"]([^'"]+\.(?:mp3|wav))['"]/i);
  if (direct) return direct[1];

  const indirect = dadosText.match(/\baudio\s*:\s*([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)?)/);
  if (indirect) {
    const expr = indirect[1];
    const prop = expr.includes('.') ? expr.split('.')[1] : expr;
    if (propMap.has(prop)) return propMap.get(prop);
    if (constMap.has(expr)) return constMap.get(expr);
    if (constMap.has(prop)) return constMap.get(prop);
  }

  for (const match of dadosText.matchAll(/['"]([^'"]+\.(?:mp3|wav))['"]/gi)) {
    const ref = match[1];
    if (ref.includes(`assets/${produto}/`) && !ref.includes('sfx_banco')) return ref;
  }
  fail(`não encontrei o áudio referenciado em src/produtos/${produto}/dados.ts`);
}

function toRepoRel(ref) {
  const clean = ref.replaceAll('\\', '/').replace(/^\.\//, '');
  if (clean.startsWith('/')) fail(`referência de áudio inválida (caminho absoluto): ${ref}`);
  return clean.startsWith('public/') ? clean : `public/${clean}`;
}

const {produto, versao, mudanca, pai, pacote} = parseArgs(process.argv.slice(2));
const root = repoRoot();

ensureClean();

// Branch atual fotografa o vídeo; o registro é gravado na branch de registro
// (master por padrão; REGISTRO_BRANCH permite simular outra branch principal).
const originalBranch = git(['branch', '--show-current']);
const commitHead = git(['rev-parse', 'HEAD']);
const originalRef = originalBranch || commitHead;
const registryBranch = (process.env.REGISTRO_BRANCH || 'master').trim() || 'master';
if (!/^[A-Za-z0-9._/-]+$/.test(registryBranch) || registryBranch.startsWith('-')) {
  fail(`branch de registro inválida: ${registryBranch}`);
}
if (!refExists(`refs/heads/${registryBranch}`)) {
  fail(`branch de registro ${registryBranch} não existe localmente`);
}
const baseFabrica = nearestFabricaTag();

const produtoDirRel = `src/produtos/${produto}`;
if (!fs.existsSync(path.join(root, produtoDirRel)) || !fs.statSync(path.join(root, produtoDirRel)).isDirectory()) {
  fail(`produto não existe em ${produtoDirRel}`);
}
const dadosRel = `${produtoDirRel}/dados.ts`;
const locucaoRel = `${produtoDirRel}/locucao.txt`;
if (!fs.existsSync(path.join(root, dadosRel))) fail(`arquivo não encontrado: ${dadosRel}`);
if (!fs.existsSync(path.join(root, locucaoRel))) fail(`arquivo não encontrado: ${locucaoRel}`);

const tag = `post/${produto}/${versao}`;
if (tagExists(tag)) fail(`tag ${tag} já existe`);

const jsonRel = `registro/${produto}/${versao}.json`;
if (fs.existsSync(path.join(root, jsonRel))) fail(`registro já existe: ${jsonRel}`);

// Arquivos a fotografar (antes de criar tag/arquivos de registro).
const dadosText = fs.readFileSync(path.join(root, dadosRel), 'utf8');
const audioRel = toRepoRel(resolveAudioRef(dadosText, produto));
if (!fs.existsSync(path.join(root, audioRel))) fail(`áudio referenciado não existe: ${audioRel}`);

const files = new Map();
const addFile = (repoRel) => {
  if (!files.has(repoRel)) files.set(repoRel, path.join(root, repoRel));
};
addFile(dadosRel);
addFile(locucaoRel);
addFile(audioRel);
const assetsRel = `public/assets/${produto}`;
const assetsAbs = path.join(root, assetsRel);
if (fs.existsSync(assetsAbs) && fs.statSync(assetsAbs).isDirectory()) {
  for (const abs of walkFiles(assetsAbs)) {
    addFile(toPosix(path.relative(root, abs)));
  }
}
const hashes = {};
for (const repoRel of [...files.keys()].sort()) {
  hashes[repoRel] = await hashFile(files.get(repoRel));
}

const registroDirRel = 'registro';
const csvRel = `${registroDirRel}/registro_videos.csv`;
const csvAbs = path.join(root, csvRel);
const now = new Date();
const dataHora = now.toISOString();
const dataPost = dataHora.slice(0, 10);

let id = null;
let registryCommit = null;
let tagCreated = false;
let commitDone = false;
const switchBack = () => {
  const currentBranch = git(['branch', '--show-current']);
  const currentRef = currentBranch || git(['rev-parse', 'HEAD']);
  if (currentRef !== originalRef) git(['switch', originalRef]);
};

// Tag antes do commit do registro: fotografa o código exato do vídeo na branch atual.
try {
  git(['tag', tag, commitHead]);
  tagCreated = true;
} catch (error) {
  fail(`não foi possível criar a tag ${tag}: ${String(error.message || error).trim()}`);
}

try {
  if (originalRef !== registryBranch) {
    git(['switch', registryBranch]);
  }

  if (fs.existsSync(path.join(root, jsonRel))) {
    throw new Error(`registro já existe na branch ${registryBranch}: ${jsonRel}`);
  }
  let maxId = 0;
  if (fs.existsSync(csvAbs)) {
    const existing = fs.readFileSync(csvAbs, 'utf8');
    if (existing.trim()) {
      for (const row of parseCsv(existing)) {
        if (row[1] === produto && row[2] === versao) {
          throw new Error(`produto/versao já registrado na branch ${registryBranch}: ${produto} ${versao}`);
        }
        if (/^\d+$/.test(row[0] ?? '')) maxId = Math.max(maxId, Number.parseInt(row[0], 10));
      }
    }
  }
  id = String(maxId + 1).padStart(3, '0');

  const registro = {
    id,
    produto,
    versao,
    data_hora: dataHora,
    commit: commitHead,
    base_fabrica: baseFabrica,
    mudanca,
    versao_pai: pai,
    pacote,
    hashes,
  };

  fs.mkdirSync(path.join(root, registroDirRel, produto), {recursive: true});
  fs.writeFileSync(path.join(root, jsonRel), `${JSON.stringify(registro, null, 2)}\n`, 'utf8');

  if (!fs.existsSync(csvAbs) || fs.statSync(csvAbs).size === 0) {
    fs.writeFileSync(csvAbs, `${CSV_HEADER}\n`, 'utf8');
  } else {
    const current = fs.readFileSync(csvAbs, 'utf8');
    if (current && !current.endsWith('\n')) fs.appendFileSync(csvAbs, '\n', 'utf8');
  }
  const values = {
    id,
    produto,
    versao,
    data_post: dataPost,
    tag,
    commit: commitHead,
    base_fabrica: baseFabrica ?? '',
    mudanca,
    views: '',
    passou_3s_pct: '',
    tempo_medio_s: '',
    completo_pct: '',
    cliques_carrinho_por_mil: '',
    origem_trafego: '',
    leitura_apos_horas: '',
    notas: '',
  };
  const line = CSV_COLUMNS.map((col) => csvEscape(values[col] ?? '')).join(',');
  fs.appendFileSync(csvAbs, `${line}\n`, 'utf8');

  git(['add', '--', registroDirRel]);
  const staged = git(['diff', '--cached', '--name-only']).split('\n').filter(Boolean);
  if (staged.some((file) => !file.startsWith(`${registroDirRel}/`))) {
    throw new Error('há arquivos fora de registro/ preparados para commit; abortando.');
  }
  git(['commit', '-m', `registro: ${produto} ${versao} (${id})`]);
  commitDone = true;
  registryCommit = git(['rev-parse', 'HEAD']);
} catch (error) {
  if (tagCreated && !commitDone) {
    try {
      git(['tag', '-d', tag]);
    } catch {
      // Mantém apenas a mensagem original do erro.
    }
  }
  try {
    switchBack();
  } catch {
    // Se nem voltar for possível, a mensagem abaixo preserva o erro original.
  }
  fail(`falha ao gravar/commitar o registro: ${String(error.message || error).trim()}`);
}

try {
  switchBack();
} catch (error) {
  fail(
    `registro commitado na branch ${registryBranch} (${registryCommit}), mas falha ao voltar para ${originalRef}: ${String(error.message || error).trim()}`,
  );
}

console.log(`id: ${id}`);
console.log(`tag: ${tag}`);
console.log(`json: ${jsonRel}`);
console.log(`commit do registro: ${registryCommit}`);
console.log(`branch atual: ${git(['branch', '--show-current']) || originalRef}`);
