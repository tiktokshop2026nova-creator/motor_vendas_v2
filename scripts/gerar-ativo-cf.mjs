// Gerador reutilizavel via Cloudflare Workers AI Flux (@cf/black-forest-labs/flux-1-schnell).
// Uso: node scripts/gerar-ativo-cf.mjs --nome prato_arroz --objeto "<ingles>" --textura "<ingles>" --pasta public/storyboard_v3
// Le CLOUDFLARE_ACCOUNT_ID e CLOUDFLARE_API_TOKEN de .env na raiz (nunca imprime valores).
// Salva bruto em <pasta>/<nome>_raw.png e recorta com scripts/recortar-branco.py -> <pasta>/<nome>.png
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MODELO = '@cf/black-forest-labs/flux-1-schnell';

const args = process.argv.slice(2);
const arg = (nome) => {
  const i = args.indexOf(nome);
  return i >= 0 && args[i + 1] ? args[i + 1] : null;
};
const nome = arg('--nome');
const objeto = arg('--objeto');
const textura = arg('--textura');
const pastaArg = arg('--pasta') || 'public/storyboard_v3';
if (!nome || !objeto || !textura) {
  console.error('USO: node scripts/gerar-ativo-cf.mjs --nome <arquivo_sem_ext> --objeto "<nome em ingles>" --textura "<textura em ingles>" [--pasta public/storyboard_v3]');
  process.exit(1);
}

const lerEnv = (chave) => {
  const envPath = path.join(raiz, '.env');
  if (!fs.existsSync(envPath)) throw new Error('.env nao encontrado na raiz');
  const linha = fs.readFileSync(envPath, 'utf8').split(/\r?\n/).find((l) => l.startsWith(`${chave}=`));
  if (!linha) throw new Error(`${chave} ausente no .env`);
  const valor = linha.slice(linha.indexOf('=') + 1).trim().replace(/^["']|["']$/g, '');
  if (!valor) throw new Error(`${chave} vazia no .env`);
  return valor;
};

const prompt =
  `${objeto}, ${textura}, commercial studio packshot photography, three-quarter top-down angle, soft diffused studio lighting, crisp focus, full single object centered with generous white margin around all edges, completely isolated on a flat solid pure white background (#FFFFFF), no shadow, no floor shadow, no text, no hands, no extra objects, photorealistic, ultra-sharp.`;

const pixelAlpha = (arquivo, x, y) => {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', arquivo, '-vf', `crop=1:1:${x}:${y},format=rgba`, '-frames:v', '1', '-f', 'rawvideo', '-'], {maxBuffer: 1 << 20});
  if (r.status !== 0 || !r.stdout || r.stdout.length < 4) throw new Error('Falha ao ler pixel de verificacao');
  return r.stdout[3];
};

const main = async () => {
  const accountId = lerEnv('CLOUDFLARE_ACCOUNT_ID');
  const token = lerEnv('CLOUDFLARE_API_TOKEN');
  const pasta = path.isAbsolute(pastaArg) ? pastaArg : path.join(raiz, pastaArg);
  fs.mkdirSync(pasta, {recursive: true});
  const bruto = path.join(pasta, `${nome}_raw.png`);
  const destino = path.join(pasta, `${nome}.png`);

  const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${MODELO}`;
  const resposta = await fetch(url, {
    method: 'POST',
    headers: {Authorization: `Bearer ${token}`, 'Content-Type': 'application/json'},
    body: JSON.stringify({prompt, steps: 4}),
  });

  const ctype = resposta.headers.get('content-type') || '';
  let buffer;
  if (ctype.includes('application/json')) {
    const json = await resposta.json().catch(() => ({}));
    if (!resposta.ok) {
      const msg = json.errors?.map((e) => e.message).filter(Boolean).join('; ') || json.message || JSON.stringify(json).slice(0, 400);
      throw new Error(`HTTP ${resposta.status}: ${msg}`);
    }
    const b64 = json.result?.image;
    if (!b64) throw new Error(`resposta JSON sem result.image: ${JSON.stringify(json).slice(0, 300)}`);
    buffer = Buffer.from(b64, 'base64');
  } else {
    const ab = await resposta.arrayBuffer();
    if (!resposta.ok) {
      throw new Error(`HTTP ${resposta.status}: ${Buffer.from(ab).toString('utf8').slice(0, 400)}`);
    }
    buffer = Buffer.from(ab);
  }
  if (!buffer || buffer.length < 1000) throw new Error(`imagem invalida (buffer curto, ${buffer?.length ?? 0} bytes)`);
  fs.writeFileSync(bruto, buffer);
  console.log(`Bruto salvo: ${path.relative(raiz, bruto)} (${(buffer.length / 1024).toFixed(1)} KB, content-type=${ctype})`);
  console.log(`Prompt usado: ${prompt}`);

  const py = path.join(raiz, 'scripts', 'recortar-branco.py');
  const r = spawnSync('python', [py, bruto, destino], {stdio: 'inherit', cwd: raiz});
  if (r.status !== 0) throw new Error(`recortar-branco.py falhou (exit ${r.status})`);

  const probe = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,codec_name', '-of', 'json', destino], {encoding: 'utf8'});
  const stream = JSON.parse(probe.stdout || '{}').streams?.[0] ?? {};
  const {width = 0, height = 0} = stream;
  const alphaCanto = pixelAlpha(destino, 2, 2);
  const alphaCentro = pixelAlpha(destino, Math.floor(width / 2), Math.floor(height / 2));
  const bytes = fs.statSync(destino).size;
  console.log(`PNG: ${width}x${height} codec=${stream.codec_name} tamanhoKB=${(bytes / 1024).toFixed(1)} alfaCanto=${alphaCanto} alfaCentro=${alphaCentro}`);
  console.log(`Destino: ${path.relative(raiz, destino)}`);
  if (stream.codec_name !== 'png' || alphaCanto !== 0 || alphaCentro < 250) {
    throw new Error('Verificacao de transparencia falhou');
  }
  console.log('OK transparencia real confirmada (canto alfa=0, centro alfa>=250)');
};

main().catch((e) => {
  console.error('ERRO:', e.message);
  process.exit(1);
});
