// Pipeline automatico de SFX reais via Freesound API v2 (apenas CC0).
// Uso banco:   node scripts/baixar-sfx.mjs --banco
// Uso busca:   node scripts/baixar-sfx.mjs --busca "<query>" --saida "<caminho.mp3>" --max-dur <seg>
// Leitura da chave: FREESOUND_API_KEY do .env na raiz (nunca impressa).
// Temporarios: F:\TikTok_Lab_Produtos\tmp_render\ (irmao da raiz do projeto).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tmpDir = path.resolve(raiz, '..', 'tmp_render');
const bancoDir = path.join(raiz, 'public', 'sfx_banco');

const REJEITADOS = ['laser', 'sci-fi', 'cartoon', 'comic', 'boing', '8bit', 'retro', 'game', 'siren', 'music', 'loop', 'voice', 'scream'];

const VOLUME_PADRAO = {
  '01_impacto_grave.mp3': 0.5,
  '02_tensao_curta.mp3': 0.35,
  '03_ar_corte_curto.mp3': 0.3,
  '04_ar_virada_pesada.mp3': 0.35,
  '05_deslize_objeto.mp3': 0.3,
  '06_clique_micro.mp3': 0.3,
  '07_clique_botao.mp3': 0.35,
  '08_tique_medidor.mp3': 0.25,
  '09_trava_numero.mp3': 0.4,
  '10_scanner_raiox.mp3': 0.3,
  '11_carimbo_seco.mp3': 0.45,
  '12_risco_corte.mp3': 0.35,
  '13_alerta_grave.mp3': 0.35,
  '14_check_trava.mp3': 0.35,
  '15_alivio_suave.mp3': 0.3,
  '16_fechamento_cta.mp3': 0.45,
};

const MAPA_ACOES = {
  gancho_impacto: '01_impacto_grave.mp3',
  corte_5050: '03_ar_corte_curto.mp3',
  piscar_olho: '06_clique_micro.mp3',
  pilula_ambar: '06_clique_micro.mp3',
  ponteiro_passo: '08_tique_medidor.mp3',
  ponteiro_trava: '09_trava_numero.mp3',
  objeto_desliza: '05_deslize_objeto.mp3',
  carimbo_diferente: '11_carimbo_seco.mp3',
  risco_texto: '12_risco_corte.mp3',
  raiox_scanner: '10_scanner_raiox.mp3',
  check_prova: '14_check_trava.mp3',
  botao_tara: '07_clique_botao.mp3',
  cta_final: '16_fechamento_cta.mp3',
};

// arquivo -> duracao maxima (s), query principal da especificacao + fallbacks amplos (CC0).
// A busca textual da Freesound combina termos com AND: frases longas costumam retornar 0,
// por isso cada item tem fallbacks curtos de 1-2 palavras ate retornar CC0 limpo.
const BANCO = [
  { arquivo: '01_impacto_grave.mp3', maxDur: 0.9, queries: ['deep cinematic thud impact short', 'deep thud', 'thud'] },
  { arquivo: '02_tensao_curta.mp3', maxDur: 1.2, queries: ['subtle low riser tension short', 'tension riser', 'riser'] },
  { arquivo: '03_ar_corte_curto.mp3', maxDur: 0.6, queries: ['clean short whoosh air swish', 'air whoosh', 'whoosh'] },
  { arquivo: '04_ar_virada_pesada.mp3', maxDur: 0.9, queries: ['deep smooth whoosh transition', 'whoosh transition', 'transition whoosh'] },
  { arquivo: '05_deslize_objeto.mp3', maxDur: 0.5, queries: ['soft paper slide swoosh subtle', 'paper slide', 'swoosh'] },
  { arquivo: '06_clique_micro.mp3', maxDur: 0.3, queries: ['soft camera shutter click subtle', 'shutter click', 'camera click'] },
  { arquivo: '07_clique_botao.mp3', maxDur: 0.3, queries: ['tactile mechanical button click', 'button click', 'mechanical click'] },
  { arquivo: '08_tique_medidor.mp3', maxDur: 0.25, queries: ['watch mechanical tick dry', 'watch tick', 'tick'] },
  { arquivo: '09_trava_numero.mp3', maxDur: 0.35, queries: ['mechanical switch lock snap dry', 'switch snap', 'lock snap', 'switch click'] },
  { arquivo: '10_scanner_raiox.mp3', maxDur: 1.2, queries: ['subtle air sweep tech hum clean', 'air sweep', 'sweep whoosh'] },
  { arquivo: '11_carimbo_seco.mp3', maxDur: 0.45, queries: ['rubber stamp thud punch dry', 'stamp thud', 'stamp'] },
  { arquivo: '12_risco_corte.mp3', maxDur: 0.4, queries: ['marker stroke fast slash dry', 'marker stroke', 'marker'] },
  { arquivo: '13_alerta_grave.mp3', maxDur: 0.5, queries: ['low muted pulse subtle error', 'bass pulse', 'pulse', 'alert'] },
  { arquivo: '14_check_trava.mp3', maxDur: 0.45, queries: ['clean minimal ui confirm soft', 'ui confirm', 'confirm click'] },
  { arquivo: '15_alivio_suave.mp3', maxDur: 1.0, queries: ['warm subtle swell soft transition', 'swell', 'swell transition'] },
  { arquivo: '16_fechamento_cta.mp3', maxDur: 0.7, queries: ['clean soft impact finish subtle', 'soft thud', 'impact finish', 'soft impact'] },
];

function lerChave() {
  const envPath = path.join(raiz, '.env');
  if (!fs.existsSync(envPath)) throw new Error('.env nao encontrado na raiz do projeto');
  const linha = fs.readFileSync(envPath, 'utf8').split(/\r?\n/).find((l) => l.startsWith('FREESOUND_API_KEY='));
  if (!linha) throw new Error('FREESOUND_API_KEY ausente no .env');
  const valor = linha.slice(linha.indexOf('=') + 1).trim().replace(/^["']|["']$/g, '');
  if (!valor) throw new Error('FREESOUND_API_KEY vazia no .env');
  return valor;
}

function rejeitado(nome) {
  const n = String(nome || '').toLowerCase();
  return REJEITADOS.some((termo) => n.includes(termo));
}

function rodar(cmd, args) {
  const r = spawnSync(cmd, args, { encoding: 'utf8' });
  if (r.error) throw new Error(`${cmd} nao encontrado: ${r.error.message}`);
  if (r.status !== 0) throw new Error(`${cmd} falhou (codigo ${r.status}): ${(r.stderr || '').slice(-800)}`);
  return r.stdout || '';
}

function sondarDuracao(arquivo, fallback) {
  try {
    const out = rodar('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', arquivo]).trim();
    const d = Number.parseFloat(out);
    if (Number.isFinite(d) && d > 0) return d;
  } catch { /* usa fallback da API */ }
  return fallback;
}

const aguardar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Retry com backoff exponencial para HTTP 429 (rate-limit da Freesound), respeitando Retry-After.
async function fetchComRetry(url, rotulo) {
  let ultimoStatus = 0;
  for (let tentativa = 0; tentativa < 5; tentativa++) {
    const resp = await fetch(url);
    if (resp.ok) return resp;
    ultimoStatus = resp.status;
    if (resp.status !== 429 && resp.status < 500) break;
    const retryAfter = Number(resp.headers.get('retry-after'));
    const espera = Number.isFinite(retryAfter) && retryAfter > 0 ? Math.min(retryAfter * 1000, 60000) : Math.min(2000 * 2 ** tentativa, 60000);
    console.log(`AVISO ${rotulo}: HTTP ${resp.status}, nova tentativa em ${Math.round(espera / 1000)}s`);
    await aguardar(espera);
  }
  throw new Error(`HTTP ${ultimoStatus} em ${rotulo}`);
}

async function buscarFreesound(chave, query) {
  const params = new URLSearchParams({
    token: chave,
    query,
    filter: 'license:"Creative Commons 0" duration:[0.05 TO 2.2]',
    fields: 'id,name,duration,username,license,previews,avg_rating,num_downloads',
    sort: 'downloads_desc',
    page_size: '15',
    format: 'json',
  });
  const url = `https://freesound.org/apiv2/search/text/?${params.toString()}`;
  const resp = await fetchComRetry(url, `busca "${query}"`);
  const json = await resp.json();
  return Array.isArray(json.results) ? json.results : [];
}

// Ordem: prefere duracao <= maxDur; senao aceita <= 2.2s (corte posterior no maxDur).
// Ids ja usados no banco sao excluidos para nenhum arquivo repetir o mesmo som-fonte.
function ordenarCandidatos(resultados, maxDur, idsUsados = new Set()) {
  const validos = resultados.filter((r) => r && r.previews && r.previews['preview-hq-mp3'] && !rejeitado(r.name) && !idsUsados.has(r.id));
  const estritos = validos.filter((r) => Number(r.duration) <= maxDur);
  const relaxados = validos.filter((r) => Number(r.duration) > maxDur && Number(r.duration) <= 2.2);
  return [...estritos, ...relaxados];
}

async function baixarPreview(url, destino) {
  const resp = await fetchComRetry(url, 'download do preview');
  const buf = Buffer.from(await resp.arrayBuffer());
  if (buf.length === 0) throw new Error('Preview vazio (0 bytes)');
  fs.writeFileSync(destino, buf);
}

// Passo 1: remove silencio morto no inicio/fim. Passo 2: corte + fade-out 30ms + loudnorm.
function processarSfx(bruto, destinoFinal, maxDur, duracaoApi) {
  const aparado = bruto.replace(/\.mp3$/i, '_aparado.mp3');
  const trim = 'silenceremove=start_periods=1:start_threshold=-45dB:detection=peak,areverse,silenceremove=start_periods=1:start_threshold=-45dB:detection=peak,areverse,atrim=end=' + maxDur + ',asetpts=PTS-STARTPTS';
  rodar('ffmpeg', ['-y', '-loglevel', 'error', '-i', bruto, '-af', trim, '-ar', '44100', '-ac', '2', '-b:a', '128k', aparado]);
  const dur = sondarDuracao(aparado, Math.min(Number(duracaoApi) || maxDur, maxDur));
  const corte = Math.min(dur, maxDur);
  const fadeInicio = Math.max(0, corte - 0.03).toFixed(3);
  const af = `afade=t=out:st=${fadeInicio}:d=0.03,loudnorm=I=-18:TP=-2:LRA=7`;
  rodar('ffmpeg', ['-y', '-loglevel', 'error', '-i', aparado, '-t', corte.toFixed(3), '-af', af, '-ar', '44100', '-ac', '2', '-codec:a', 'libmp3lame', '-b:a', '128k', destinoFinal]);
  fs.rmSync(aparado, { force: true });
  return sondarDuracao(destinoFinal, corte);
}

async function obterSom(chave, queries, maxDur, destinoFinal, rotulo, idsUsados = new Set()) {
  fs.mkdirSync(path.dirname(destinoFinal), { recursive: true });
  fs.mkdirSync(tmpDir, { recursive: true });
  const erros = [];
  for (const query of queries) {
    let resultados;
    try {
      resultados = await buscarFreesound(chave, query);
    } catch (e) {
      erros.push(`${query}: ${e.message}`);
      continue;
    }
    const candidatos = ordenarCandidatos(resultados, maxDur, idsUsados);
    for (const cand of candidatos) {
      const bruto = path.join(tmpDir, `sfx_bruto_${cand.id}.mp3`);
      try {
        await baixarPreview(cand.previews['preview-hq-mp3'], bruto);
        const durFinal = processarSfx(bruto, destinoFinal, maxDur, cand.duration);
        fs.rmSync(bruto, { force: true });
        const tamanhoKb = Math.round(fs.statSync(destinoFinal).size / 1024);
        console.log(`OK ${rotulo} <- id ${cand.id} "${cand.name}" (${cand.username}) ${durFinal.toFixed(2)}s ${tamanhoKb}KB query="${query}"`);
        return { candidato: cand, query, duracao: Number(durFinal.toFixed(3)) };
      } catch (e) {
        erros.push(`id ${cand.id}: ${e.message}`);
        fs.rmSync(bruto, { force: true });
        fs.rmSync(destinoFinal, { force: true });
      }
    }
    erros.push(`${query}: nenhum candidato CC0 limpo`);
  }
  throw new Error(`Falha em ${rotulo}: ${erros.join(' | ')}`);
}

function parseArgs(argv) {
  const args = { banco: false, busca: null, saida: null, maxDur: 1.0 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--banco') args.banco = true;
    else if (a === '--busca') args.busca = argv[++i];
    else if (a === '--saida') args.saida = argv[++i];
    else if (a === '--max-dur') args.maxDur = Number(argv[++i]);
    else throw new Error(`Argumento desconhecido: ${a}`);
  }
  return args;
}

async function modoBanco(chave) {
  fs.mkdirSync(bancoDir, { recursive: true });
  const sons = [];
  const idsUsados = new Set();
  for (const item of BANCO) {
    const destino = path.join(bancoDir, item.arquivo);
    const { candidato, query, duracao } = await obterSom(chave, item.queries, item.maxDur, destino, item.arquivo, idsUsados);
    idsUsados.add(candidato.id);
    sons.push({
      arquivo: item.arquivo,
      freesound_id: candidato.id,
      nome_original: candidato.name,
      autor: candidato.username,
      licenca: candidato.license,
      duracao_seg: duracao,
      volume_padrao_remotion: VOLUME_PADRAO[item.arquivo] ?? 0.35,
      query_usada: query,
    });
  }
  const catalogo = {
    fonte: 'Freesound API v2 (Creative Commons 0)',
    sons,
    mapa_acoes: MAPA_ACOES,
  };
  const catalogoPath = path.join(bancoDir, 'catalogo_sfx.json');
  fs.writeFileSync(catalogoPath, JSON.stringify(catalogo, null, 2) + '\n', 'utf8');
  console.log(`Catalogo: ${catalogoPath} (${sons.length} sons)`);
}

async function modoBusca(chave, args) {
  if (!args.busca) throw new Error('Modo --busca exige --busca "<query>"');
  if (!args.saida) throw new Error('Modo --busca exige --saida "<caminho>"');
  if (!Number.isFinite(args.maxDur) || args.maxDur <= 0) throw new Error('--max-dur invalido');
  const destino = path.resolve(raiz, args.saida);
  const { candidato, query, duracao } = await obterSom(chave, [args.busca], args.maxDur, destino, path.basename(destino));
  console.log(`Busca concluida: id ${candidato.id} "${candidato.name}" por ${candidato.username} (${candidato.license}) ${duracao}s query="${query}"`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.banco && !args.busca) {
    console.error('Uso: node scripts/baixar-sfx.mjs --banco');
    console.error('Uso: node scripts/baixar-sfx.mjs --busca "<query>" --saida "<caminho>" --max-dur <seg>');
    process.exit(1);
  }
  const chave = lerChave();
  if (args.banco) await modoBanco(chave);
  else await modoBusca(chave, args);
}

main().catch((e) => {
  console.error(`ERRO: ${e.message}`);
  process.exit(1);
});
