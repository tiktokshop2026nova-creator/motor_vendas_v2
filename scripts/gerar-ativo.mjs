// Gerador de ativo via Nano Banana (Gemini Image) para balanca.png com alfa real.
// Uso: node scripts/gerar-ativo.mjs  (le GEMINI_API_KEY de .env na raiz; nunca imprime a chave)
// Fundo branco puro removido por scripts/recortar-branco.py (flood conectado + feather/decontaminacao).
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// 1-shot (Abertura V3): exatamente 1 modelo, 1 chamada, sem retry/loop.
const MODELO_UNICO = process.env.GEMINI_IMAGE_MODEL || 'gemini-2.5-flash-image';

const lerChave = () => {
  const envPath = path.join(raiz, '.env');
  if (!fs.existsSync(envPath)) throw new Error('.env não encontrado na raiz');
  const linha = fs.readFileSync(envPath, 'utf8').split(/\r?\n/).find((l) => l.startsWith('GEMINI_API_KEY='));
  if (!linha) throw new Error('GEMINI_API_KEY ausente no .env');
  let valor = linha.slice(linha.indexOf('=') + 1).trim().replace(/^["']|["']$/g, '');
  const legado = valor.match(/^AIzaSy(AQ\..*)$/);
  if (legado) valor = legado[1];
  if (!valor) throw new Error('GEMINI_API_KEY vazia no .env');
  return valor;
};

const PROMPT =
  'Fotografia de estúdio comercial ultra-realista de uma balança digital de cozinha moderna em aço inoxidável escovado com visor LCD aceso mostrando 0g, vista frontal levemente em 3/4, iluminação limpa de comercial de TV, centralizada e inteira sem cortar bordas, sobre fundo sólido branco puro #FFFFFF liso sem sombras nas bordas.';

const erroHttp = (resposta, json, modelo) =>
  new Error(`${modelo} HTTP ${resposta.status}: ${json.error?.message ?? JSON.stringify(json).slice(0, 300)}`);

const gerarViaGemini = async (chave, modelo) => {
  const resposta = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`,
    {
      method: 'POST',
      headers: {'x-goog-api-key': chave, 'Content-Type': 'application/json'},
      body: JSON.stringify({
        contents: [{parts: [{text: PROMPT}]}],
        generationConfig: {responseModalities: ['IMAGE']},
      }),
    },
  );
  const json = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw erroHttp(resposta, json, modelo);
  const parte = (json.candidates?.[0]?.content?.parts ?? []).find((p) => p.inlineData?.data);
  if (!parte) throw new Error(`${modelo}: resposta sem inlineData de imagem`);
  return Buffer.from(parte.inlineData.data, 'base64');
};

const gerarViaImagen = async (chave, modelo) => {
  const resposta = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:predict`,
    {
      method: 'POST',
      headers: {'x-goog-api-key': chave, 'Content-Type': 'application/json'},
      body: JSON.stringify({instances: [{prompt: PROMPT}], parameters: {sampleCount: 1}}),
    },
  );
  const json = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw erroHttp(resposta, json, modelo);
  const b64 = json.predictions?.[0]?.bytesBase64Encoded;
  if (!b64) throw new Error(`${modelo}: resposta sem bytesBase64Encoded`);
  return Buffer.from(b64, 'base64');
};

const gerarBruto = async (chave) => {
  // 1-shot: uma unica chamada em MODELO_UNICO, sem retry nem varredura de modelos.
  const buffer = MODELO_UNICO.startsWith('imagen')
    ? await gerarViaImagen(chave, MODELO_UNICO)
    : await gerarViaGemini(chave, MODELO_UNICO);
  if (!buffer || buffer.length < 1000) throw new Error(`${MODELO_UNICO}: imagem invalida (buffer curto)`);
  console.log(`Modelo usado: ${MODELO_UNICO}`);
  return {buffer, modelo: MODELO_UNICO};
};

const rodar = (cmd, args) => {
  const r = spawnSync(cmd, args, {stdio: 'inherit'});
  if (r.status !== 0) throw new Error(`${cmd} falhou (exit ${r.status})`);
};

const pixelAlpha = (arquivo, x, y) => {
  const r = spawnSync(
    'ffmpeg',
    ['-v', 'error', '-i', arquivo, '-vf', `crop=1:1:${x}:${y},format=rgba`, '-frames:v', '1', '-f', 'rawvideo', '-'],
    {maxBuffer: 1 << 20},
  );
  if (r.status !== 0 || !r.stdout || r.stdout.length < 4) throw new Error('Falha ao ler pixel de verificacao');
  return r.stdout[3];
};

const recortarBranco = (bruto, destino) => {
  const py = path.join(raiz, 'scripts', 'recortar-branco.py');
  const r = spawnSync('python', [py, bruto, destino], {stdio: 'inherit'});
  if (r.status === 0) return 'python flood-fill';
  console.log('Python falhou; usando fallback ffmpeg chromakey branco.');
  rodar('ffmpeg', [
    '-y', '-v', 'error', '-i', bruto,
    '-vf', 'chromakey=0xFFFFFF:0.22:0.05,format=rgba',
    '-frames:v', '1', destino,
  ]);
  return 'ffmpeg chromakey';
};

const main = async () => {
  const chave = lerChave();
  const tmpDir = process.env.TMP || process.env.TEMP || path.join(raiz, 'tmp_render');
  fs.mkdirSync(tmpDir, {recursive: true});
  const bruto = path.join(tmpDir, 'balanca-bruto.png');
  const destinoDir = path.join(raiz, 'public', 'nova-direcao');
  fs.mkdirSync(destinoDir, {recursive: true});
  const destino = path.join(destinoDir, 'balanca.png');

  let modelo = process.env.GEMINI_IMAGE_MODEL || 'reuso-bruto-local';
  if (process.env.NOVA_DIRECAO_REUSAR_BRUTO === '1' && fs.existsSync(bruto)) {
    console.log(`Reusando bruto local: ${bruto}`);
  } else {
    const gerado = await gerarBruto(chave);
    modelo = gerado.modelo;
    fs.writeFileSync(bruto, gerado.buffer);
  }

  console.log(`Removendo fundo branco de ${bruto}...`);
  const metodo = recortarBranco(bruto, destino);

  const probe = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,codec_name', '-of', 'json', destino], {encoding: 'utf8'});
  const stream = JSON.parse(probe.stdout).streams?.[0] ?? {};
  const {width = 0, height = 0} = stream;
  const alphaCanto = pixelAlpha(destino, 2, 2);
  const alphaCentro = pixelAlpha(destino, Math.floor(width / 2), Math.floor(height / 2));
  const bytes = fs.statSync(destino).size;
  console.log(`Modelo: ${modelo} | metodo: ${metodo}`);
  console.log(`PNG: ${width}x${height} codec=${stream.codec_name} tamanhoKB=${(bytes / 1024).toFixed(1)} alfaCanto=${alphaCanto} alfaCentro=${alphaCentro}`);
  console.log(`Destino: ${path.relative(raiz, destino)}`);
  if (stream.codec_name !== 'png' || alphaCanto !== 0 || alphaCentro < 250) {
    throw new Error('Verificacao de transparencia falhou');
  }
  console.log('OK transparencia real confirmada (canto alfa=0, centro alfa=255)');
};

main().catch((e) => {
  console.error('ERRO:', e.message);
  process.exit(1);
});
