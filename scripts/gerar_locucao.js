// Locucao automatica via Fish Audio (s3-pro pago padrao), com multi-takes para escolha.
// Uso:
//   node scripts/gerar_locucao.js <produto>              -> 1 take MP3 puro da API s3-pro speed 1.3 (padrao): public/assets/<produto>/locucao.mp3
//   node scripts/gerar_locucao.js <produto> --speed=1.1  -> idem com speed 1.1 (override da esteira)
//   node scripts/gerar_locucao.js <produto> --forcar     -> sobrescreve locucao.mp3 existente (backup em locucao_anterior_<data>.mp3)
//   node scripts/gerar_locucao.js <produto> --takes=3    -> public/assets/<produto>/takes/locucao_v1..v3.mp3
//   node scripts/gerar_locucao.js <produto> --escolher=3 -> copia takes/locucao_v3.mp3 (ou .wav legado) para locucao.mp3
//   node scripts/gerar_locucao.js <produto> --teste-perfis -> 4 velocidades em takes/vel_130..vel_180.wav (legado WAV)
//   node scripts/gerar_locucao.js <produto> --teste-limpo  -> s3_limpo_130/150/160.mp3 (payload limpo MP3)
//   node scripts/gerar_locucao.js <produto> --comparar-pago -> s3pro_pago_130.mp3 e s3pro_pago_140.mp3 em takes/
// Texto: src/produtos/<produto>/locucao.txt (fallback: public/assets/<produto>/locucao.txt) ou --texto "..."
// Chaves no .env da raiz: TTS_PROVIDER=fish_audio, FISH_AUDIO_API_KEY, FISH_AUDIO_VOICE_ID (nunca impressas).
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const RAIZ = path.resolve(__dirname, '..');
const FISH_TTS_URL = 'https://api.fish.audio/v1/tts';
const MAX_TAKES = 20;
const MODELO_PADRAO = 's3-pro'; // pago, padrao DEFINITIVO travado (header HTTP "model")
const SPEED_PADRAO = 1.3; // padrao da esteira; override via --speed=N
// Configuracao limpa validada/travada (MP3 puro direto da API, sem pos-processamento/reencode):
// Sem temperature/top_p no payload: API usa os padroes nativos do s3-pro (iguais ao site).
// latency 'normal' explicita, como na geracao do site.
const CONFIG_LIMPA = { format: 'mp3', mp3_bitrate: 192, sample_rate: 44100, normalize: true, latency: 'normal' };

// Teste de velocidade: so a velocidade (prosody.speed) varia; voz/modelo/temperatura fixos.
const PERFIS = [
  { nome: 'vel_130', speed: 1.3, temperature: 0.7, top_p: 0.7 },
  { nome: 'vel_145', speed: 1.45, temperature: 0.7, top_p: 0.7 },
  { nome: 'vel_160', speed: 1.6, temperature: 0.7, top_p: 0.7 },
  { nome: 'vel_180', speed: 1.8, temperature: 0.7, top_p: 0.7 },
];

// Teste limpo s3-pro (pago): payload limpo travado (MP3 192kbps), so prosody.speed varia.
// Comparacao paga 1.3 vs 1.4 (esteira):
const COMPARAR_PAGO = [
  { nome: 's3pro_pago_130', speed: 1.3 },
  { nome: 's3pro_pago_140', speed: 1.4 },
];
const VELOCIDADES_LIMPO = [
  { nome: 's3_limpo_130', speed: 1.3 },
  { nome: 's3_limpo_150', speed: 1.5 },
  { nome: 's3_limpo_160', speed: 1.6 },
];

function lerEnv() {
  const env = {};
  const envPath = path.join(RAIZ, '.env');
  if (fs.existsSync(envPath)) {
    for (const linha of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
      const i = linha.indexOf('=');
      if (i <= 0) continue;
      const chave = linha.slice(0, i).trim();
      const valor = linha.slice(i + 1).trim().replace(/^["']|["']$/g, '');
      if (chave) env[chave] = valor;
    }
  }
  return { ...env, ...process.env };
}

function mostrarUso() {
  console.log('Uso: node scripts/gerar_locucao.js <produto> [--takes=N] [--speed=1.3] [--escolher=N] [--texto "..."]');
  console.log('  <produto>        ex.: balanca_01, oculos_01 (le src/produtos/<produto>/locucao.txt)');
  console.log('  --speed=N        velocidade da esteira (padrao 1.3; ex.: --speed=1.1)');
  console.log('  --forcar         sobrescreve locucao.mp3 existente (copia o anterior para locucao_anterior_<data>.mp3 antes)');
  console.log('  --takes=N        gera N versoes MP3 limpas (padrao 1). N=1 -> locucao.mp3; N>1 -> takes/locucao_v1..vN.mp3');
  console.log('  --escolher=N     copia takes/locucao_vN.mp3 (ou .wav legado) para public/assets/<produto>/locucao.mp3 (nao chama a API)');
  console.log('  --teste-perfis   gera 4 velocidades (vel_130, vel_145, vel_160, vel_180) em takes/vel_XXX.wav (legado)');
  console.log('  --teste-limpo    gera s3_limpo_130/150/160.mp3 (limpo: MP3 192kbps 44100Hz, header model s3-pro)');
  console.log('  --comparar-pago  gera s3pro_pago_130.mp3 (speed 1.3) e s3pro_pago_140.mp3 (speed 1.4) em takes/');
  console.log('  --texto "..."    usa este texto em vez do locucao.txt');
}

// Duracao (s) lida do cabecalho WAV (dataBytes / byteRate), sem dependencias.
function duracaoWavDeArquivo(caminho) {
  const buf = fs.readFileSync(caminho);
  if (buf.length < 44 || buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') {
    throw new Error(`Arquivo nao e WAV valido: ${caminho}`);
  }
  let byteRate = 0;
  let dataBytes = 0;
  let dataOffset = -1;
  let off = 12;
  while (off + 8 <= buf.length) {
    const id = buf.toString('ascii', off, off + 4);
    const size = buf.readUInt32LE(off + 4);
    if (id === 'fmt ' && size >= 12) byteRate = buf.readUInt32LE(off + 8 + 8);
    if (id === 'data') { dataBytes = size; dataOffset = off + 8; break; }
    off += 8 + size + (size % 2);
  }
  if (!byteRate || dataOffset < 0) throw new Error(`WAV sem fmt/data utilizavel: ${caminho}`);
  // WAV em streaming do Fish pode trazer tamanho de data invalido; nesse caso valem os bytes restantes.
  const restantes = buf.length - dataOffset;
  const efetivos = dataBytes > 0 && dataBytes <= restantes ? dataBytes : restantes;
  return efetivos / byteRate;
}

// Duracao (s) via ffprobe (MP3 nao tem header WAV); null se ffprobe falhar/inexistir.
function duracaoViaFfprobe(caminho) {
  const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', caminho], { encoding: 'utf8' });
  if (r.error || r.status !== 0) return null;
  const d = Number.parseFloat(String(r.stdout || '').trim());
  return Number.isFinite(d) && d > 0 ? d : null;
}

// Pos-processamento padrao: corta apenas silencios maiores que 0.25s, preservando
// ~0.18s de pausa natural (sem alterar velocidade/pitch/timbre), aplica o respiro
// inicial de 167 ms e sai em MP3 192kbps.
// O ffmpeg local (9.0.2) nao aceita a opcao `leave_silence`; nesse caso o fallback
// abaixo aplica a MESMA especificacao (detecta silencios a -40dB e concatena os
// trechos mantidos, removendo so o excesso de cada pausa longa).
const FILTRO_SILENCIO_PADRAO =
  'silenceremove=start_periods=1:start_silence=0.05:start_threshold=-40dB:stop_periods=-1:stop_duration=0.25:stop_threshold=-40dB:leave_silence=0.18';

// Respiro inicial obrigatorio (AGENTS.md §3): 167 ms (~5 frames a 30 fps) de silencio
// limpo no inicio do audio final, para o feed do TikTok nao engolir a primeira silaba.
// Aplicado SEMPRE por ultimo (depois do corte de silencios, que removeria o respiro).
const RESPIRO_INICIAL_MS = 167;
const FILTRO_RESPIRO_INICIAL = `adelay=${RESPIRO_INICIAL_MS}:all=1`;
const CODECS_MP3 = ['-c:a', 'libmp3lame', '-b:a', '192k', '-ar', '44100', '-ac', '1'];

// Caminho de excecao do corte de silencios (nada a cortar / ffmpeg sem suporte):
// garante o respiro inicial mesmo quando nao ha filtro de silencio a aplicar.
function aplicarRespiroInicialMp3(bufferEntrada) {
  const dirTmp = fs.mkdtempSync(path.join(os.tmpdir(), 'locucao-respiro-'));
  const entrada = path.join(dirTmp, 'entrada.mp3');
  const saida = path.join(dirTmp, 'saida.mp3');
  try {
    fs.writeFileSync(entrada, bufferEntrada);
    const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', entrada, '-af', FILTRO_RESPIRO_INICIAL, ...CODECS_MP3, saida], { encoding: 'utf8' });
    if (r.error || r.status !== 0) {
      throw new Error(`FFmpeg falhou ao aplicar respiro inicial de ${RESPIRO_INICIAL_MS} ms: ${String(r.stderr || r.error || '').trim()}`);
    }
    return fs.readFileSync(saida);
  } finally {
    fs.rmSync(dirTmp, { recursive: true, force: true });
  }
}

function aplicarCorteSilenciosLocucao(bufferEntrada) {
  const dirTmp = fs.mkdtempSync(path.join(os.tmpdir(), 'locucao-silence-'));
  const entrada = path.join(dirTmp, 'entrada.mp3');
  const saidaExata = path.join(dirTmp, 'saida_exata.mp3');
  const saida = path.join(dirTmp, 'saida.mp3');
  try {
    fs.writeFileSync(entrada, bufferEntrada);
    const codecsMp3 = CODECS_MP3;
    // O respiro inicial entra no FIM da cadeia: o silenceremove removeria um silencio
    // adicionado antes dele.
    const exato = spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', entrada, '-af', `${FILTRO_SILENCIO_PADRAO},${FILTRO_RESPIRO_INICIAL}`, ...codecsMp3, saidaExata], { encoding: 'utf8' });
    if (!exato.error && exato.status === 0 && fs.existsSync(saidaExata)) {
      return fs.readFileSync(saidaExata);
    }
    console.log('AVISO silenceremove com leave_silence indisponivel neste ffmpeg; usando corte equivalente (>0.25s -> mantem 0.18s).');
    const det = spawnSync('ffmpeg', ['-i', entrada, '-af', 'silencedetect=noise=-40dB:d=0.05', '-f', 'null', '-'], { encoding: 'utf8' });
    const textoDet = String((det.stderr || '') + (det.stdout || ''));
    const inicios = [...textoDet.matchAll(/silence_start:\s*([0-9.]+)/g)].map((m) => Number.parseFloat(m[1]));
    const fins = [...textoDet.matchAll(/silence_end:\s*([0-9.]+)\s*\|\s*silence_duration:\s*([0-9.]+)/g)]
      .map((m) => ({ fim: Number.parseFloat(m[1]), dur: Number.parseFloat(m[2]) }));
    const durTotal = duracaoViaFfprobe(entrada);
    if (!Number.isFinite(durTotal) || inicios.length === 0 || fins.length === 0) return aplicarRespiroInicialMp3(bufferEntrada);
    const removidos = [];
    for (let i = 0; i < Math.min(inicios.length, fins.length); i++) {
      const ini = inicios[i];
      const { fim, dur } = fins[i];
      if (dur > 0.25) removidos.push([ini + (ini === 0 ? 0.05 : 0.18), fim]);
    }
    if (removidos.length === 0) return aplicarRespiroInicialMp3(bufferEntrada);
    const mantidos = [];
    let cursor = 0;
    for (const [rIni, rFim] of removidos) {
      if (rIni > cursor) mantidos.push([cursor, rIni]);
      cursor = Math.max(cursor, rFim);
    }
    if (cursor < durTotal) mantidos.push([cursor, durTotal]);
    const partes = mantidos.map(([a, b], i) => `[0:a]atrim=start=${a.toFixed(6)}:end=${b.toFixed(6)},asetpts=PTS-STARTPTS[a${i}]`);
    const filtroComplexo = `${partes.join(';')};${mantidos.map((_, i) => `[a${i}]`).join('')}concat=n=${mantidos.length}:v=0:a=1[aout];[aout]${FILTRO_RESPIRO_INICIAL}[afinal]`;
    const res = spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', entrada, '-filter_complex', filtroComplexo, '-map', '[afinal]', ...codecsMp3, saida], { encoding: 'utf8' });
    if (res.error || res.status !== 0) throw new Error(`FFmpeg falhou no corte de silencios: ${String(res.stderr || res.error || '').trim()}`);
    return fs.readFileSync(saida);
  } finally {
    fs.rmSync(dirTmp, { recursive: true, force: true });
  }
}

// Remove notas visuais entre colchetes ([...]) e normaliza espacos; o resto e falado.
function limparTextoDoRoteiro(texto) {
  return texto.replace(/\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim();
}

function resolverTexto(produto, args) {
  if (args.texto) return limparTextoDoRoteiro(args.texto);
  const candidatos = [
    path.join(RAIZ, 'src', 'produtos', produto, 'locucao.txt'),
    path.join(RAIZ, 'public', 'assets', produto, 'locucao.txt'),
  ];
  for (const p of candidatos) {
    if (fs.existsSync(p)) return limparTextoDoRoteiro(fs.readFileSync(p, 'utf8'));
  }
  throw new Error(`locucao.txt nao encontrado para "${produto}". Tentado:\n  ${candidatos.join('\n  ')}`);
}

// Um provedor por vez atras de TTS_PROVIDER: trocar de provedor nao muda o CLI nem as pastas.
async function gerarUmTakeFishAudio(texto, cfg, indiceTake, perfil = null, limpo = false) {
  if (!cfg.modelo) throw new Error('Modelo ausente: defina FISH_AUDIO_MODEL (header HTTP model e obrigatorio)');
  const corpo = limpo
    ? {
        text: texto,
        format: 'mp3',
        mp3_bitrate: 192,
        sample_rate: 44100,
        normalize: true,
        latency: 'normal',
        reference_id: cfg.voiceId,
        prosody: { speed: perfil ? perfil.speed : SPEED_PADRAO, volume: 0 },
      }
    : {
        text: texto,
        format: 'wav',
        sample_rate: 44100,
        language: 'pt-BR',
        normalize: true,
        latency: 'normal',
        temperature: perfil ? perfil.temperature : Math.min(0.9, 0.7 + indiceTake * 0.05),
        top_p: perfil ? perfil.top_p : 0.7,
        prosody: { speed: perfil ? perfil.speed : 1, volume: 0, normalize_loudness: true },
      };
  if (!limpo && cfg.voiceId) corpo.reference_id = cfg.voiceId;
  const init = {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.apiKey}`,
      'Content-Type': 'application/json',
      model: MODELO_PADRAO, // "s3-pro" travado no header HTTP "model"
    },
    body: JSON.stringify(corpo),
  };
  let ultimoStatus = 0;
  for (let tentativa = 0; tentativa < 3; tentativa++) {
    const resp = await fetch(FISH_TTS_URL, init);
    if (resp.ok) {
      const buf = Buffer.from(await resp.arrayBuffer());
      if (buf.length === 0) throw new Error('Fish Audio retornou audio vazio (0 bytes)');
      if (limpo) {
        if (buf[0] === 0x7b || buf[0] === 0x5b) {
          throw new Error(`Fish Audio nao retornou MP3 (inicio: ${buf.toString('utf8', 0, 200).trim()})`);
        }
      } else if (buf.toString('ascii', 0, 4) !== 'RIFF') {
        throw new Error(`Fish Audio nao retornou WAV (inicio: ${buf.toString('utf8', 0, 120).trim()})`);
      }
      return buf;
    }
    ultimoStatus = resp.status;
    const detalhe = (await resp.text().catch(() => '')).slice(0, 300).trim();
    if (resp.status !== 429 && resp.status < 500) {
      throw new Error(`Fish Audio HTTP ${resp.status}: ${detalhe || 'sem detalhe'}`);
    }
    const espera = Math.min(2000 * 2 ** tentativa, 60000);
    console.log(`AVISO take ${indiceTake + 1}: HTTP ${resp.status}, nova tentativa em ${espera / 1000}s`);
    await new Promise((r) => setTimeout(r, espera));
  }
  throw new Error(`Fish Audio falhou apos 3 tentativas (ultimo HTTP ${ultimoStatus})`);
}

// Teste limpo: payload limpo travado, MP3 puro direto da API (sem pos-processamento); erro 400/422 de uma velocidade nao interrompe as demais.
async function gerarTesteLimpo(texto, cfg, pastaProduto) {
  const sucessos = [];
  const rejeitadas = [];
  for (const vel of VELOCIDADES_LIMPO) {
    const destino = path.join(pastaProduto, 'takes', `${vel.nome}.mp3`);
    try {
      const buf = await gerarUmTakeFishAudio(texto, cfg, 0, vel, true);
      fs.mkdirSync(path.dirname(destino), { recursive: true });
      fs.writeFileSync(destino, buf);
      const dur = duracaoViaFfprobe(destino);
      sucessos.push({ nome: vel.nome, arquivo: destino, duracao: dur });
      console.log(`OK ${vel.nome}.mp3 (speed ${vel.speed}): ${dur === null ? 'ffprobe indisponivel' : `${dur.toFixed(2)}s`} -> ${destino}`);
    } catch (e) {
      if (!/HTTP (400|422)\b/.test(e.message)) throw e;
      rejeitadas.push({ nome: vel.nome, speed: vel.speed, erro: e.message });
      console.error(`ERRO ${vel.nome}.mp3 (speed ${vel.speed}): ${e.message}`);
    }
  }
  console.log(`\nResumo teste limpo (${cfg.modelo}):`);
  for (const s of sucessos) console.log(`  ${s.nome}.mp3: ${s.duracao === null ? 'duracao indisponivel (ffprobe)' : `${s.duracao.toFixed(2)}s`}`);
  for (const r of rejeitadas) console.log(`  ${r.nome}.mp3 REJEITADO speed ${r.speed}: ${r.erro}`);
  if (rejeitadas.length === 0) console.log('  nenhuma velocidade rejeitada pela API');
}

// Comparacao paga: s3pro_pago_130.mp3 (speed 1.3) vs s3pro_pago_140.mp3 (speed 1.4), config limpa travada.
async function gerarCompararPago(texto, cfg, pastaProduto) {
  const resultados = [];
  for (const vel of COMPARAR_PAGO) {
    const buf = await gerarUmTakeFishAudio(texto, cfg, 0, vel, true);
    const destino = path.join(pastaProduto, 'takes', `${vel.nome}.mp3`);
    fs.mkdirSync(path.dirname(destino), { recursive: true });
    fs.writeFileSync(destino, buf);
    const dur = duracaoViaFfprobe(destino);
    resultados.push({ nome: vel.nome, arquivo: destino, duracao: dur });
    console.log(`OK ${vel.nome}.mp3 (speed ${vel.speed}): ${dur === null ? 'ffprobe indisponivel' : `${dur.toFixed(2)}s`} -> ${destino}`);
  }
  console.log(`\nResumo comparar-pago (${cfg.modelo}):`);
  for (const r of resultados) console.log(`  ${r.nome}.mp3: ${r.duracao === null ? 'duracao indisponivel (ffprobe)' : `${r.duracao.toFixed(2)}s`}`);
}

function escolherTake(produto, n) {
  const dirTakes = path.join(RAIZ, 'public', 'assets', produto, 'takes');
  const origemMp3 = path.join(dirTakes, `locucao_v${n}.mp3`);
  const origemWav = path.join(dirTakes, `locucao_v${n}.wav`);
  const origem = fs.existsSync(origemMp3) ? origemMp3 : origemWav;
  if (!fs.existsSync(origem)) {
    const lista = fs.existsSync(dirTakes)
      ? fs.readdirSync(dirTakes).filter((f) => /^locucao_v\d+\.(wav|mp3)$/.test(f)).sort()
      : [];
    throw new Error(`Take nao encontrado: ${origemMp3} (nem ${origemWav})\nTakes disponiveis: ${lista.length ? lista.join(', ') : '(nenhum)'}`);
  }
  const ehMp3 = origem.toLowerCase().endsWith('.mp3');
  const destino = path.join(RAIZ, 'public', 'assets', produto, ehMp3 ? 'locucao.mp3' : 'locucao.wav');
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.copyFileSync(origem, destino);
  const dur = ehMp3 ? duracaoViaFfprobe(destino) : duracaoWavDeArquivo(destino);
  console.log(`OK escolhido v${n}: ${dur === null ? 'duracao indisponivel (ffprobe)' : `${dur.toFixed(2)}s`}`);
  console.log(`Destino: ${destino}`);
}

async function gerar(produto, args) {
  const env = lerEnv();
  const provider = (env.TTS_PROVIDER || 'fish_audio').trim().toLowerCase();
  if (provider !== 'fish_audio') {
    throw new Error(`TTS_PROVIDER="${provider}" nao implementado neste script. Configure TTS_PROVIDER=fish_audio no .env`);
  }
  const apiKey = (env.FISH_AUDIO_API_KEY || env.FISH_API_KEY || '').trim();
  if (!apiKey) throw new Error('FISH_AUDIO_API_KEY ausente no .env');
  const modeloEnv = (env.FISH_AUDIO_MODEL || '').trim();
  if (modeloEnv && modeloEnv !== MODELO_PADRAO) {
    console.log(`AVISO modelo travado em ${MODELO_PADRAO} (header HTTP model); FISH_AUDIO_MODEL=${modeloEnv} ignorado`);
  }
  const cfg = {
    apiKey,
    voiceId: (env.FISH_AUDIO_VOICE_ID || '').trim(),
    modelo: MODELO_PADRAO, // 's3-pro' TRAVADO DEFINITIVO, enviado no header HTTP "model"
  };
  if (!cfg.voiceId) console.log('AVISO FISH_AUDIO_VOICE_ID ausente no .env; usando a voz padrao da conta');

  const texto = resolverTexto(produto, args);
  if (!texto) throw new Error('Texto da locução vazio após limpar notas visuais ([...])');
  if (typeof fetch !== 'function') throw new Error('Node sem fetch global; use Node 18+');

  const pastaProduto = path.join(RAIZ, 'public', 'assets', produto);

  if (args.testeLimpo) {
    await gerarTesteLimpo(texto, cfg, pastaProduto);
    return;
  }

  if (args.compararPago) {
    await gerarCompararPago(texto, cfg, pastaProduto);
    return;
  }

  if (args.testePerfis) {
    const resultados = [];
    for (const perfil of PERFIS) {
      const buf = await gerarUmTakeFishAudio(texto, cfg, 0, perfil);
      const destino = path.join(pastaProduto, 'takes', `${perfil.nome}.wav`);
      fs.mkdirSync(path.dirname(destino), { recursive: true });
      fs.writeFileSync(destino, buf);
      const dur = duracaoWavDeArquivo(destino);
      resultados.push({ perfil: perfil.nome, arquivo: destino, duracao: dur });
      console.log(`OK perfil ${perfil.nome}: ${dur.toFixed(2)}s -> ${destino}`);
    }
    console.log(`\n${resultados.length} perfis gerados:`);
    for (const r of resultados) console.log(`  ${r.perfil}.wav: ${r.duracao.toFixed(2)}s`);
    return;
  }

  // Esteira padrao: config limpa travada (MP3), speed 1.3 (override via --speed=1.4).
  const takes = args.takes;
  const speed = typeof args.speed === 'number' && Number.isFinite(args.speed) ? args.speed : SPEED_PADRAO;
  // Guarda: nunca sobrescrever locucao.mp3 existente sem --forcar (checagem antes de qualquer chamada a API).
  if (takes === 1) {
    const destinoPadrao = path.join(pastaProduto, 'locucao.mp3');
    if (fs.existsSync(destinoPadrao)) {
      if (!args.forcar) {
        throw new Error(`locucao.mp3 ja existe em ${destinoPadrao}; rode com --forcar para sobrescrever (o anterior sera copiado para locucao_anterior_<data>.mp3)`);
      }
      const carimbo = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      const backup = path.join(pastaProduto, `locucao_anterior_${carimbo}.mp3`);
      fs.copyFileSync(destinoPadrao, backup);
      console.log(`Backup da locucao anterior: ${backup}`);
    }
  }
  const resultados = [];
  for (let i = 0; i < takes; i++) {
    const bufBruto = await gerarUmTakeFishAudio(texto, cfg, i, { speed }, true);
    const buf = aplicarCorteSilenciosLocucao(bufBruto);
    const destino = takes === 1
      ? path.join(pastaProduto, 'locucao.mp3')
      : path.join(pastaProduto, 'takes', `locucao_v${i + 1}.mp3`);
    fs.mkdirSync(path.dirname(destino), { recursive: true });
    fs.writeFileSync(destino, buf);
    const dur = duracaoViaFfprobe(destino);
    resultados.push({ arquivo: destino, duracao: dur });
    console.log(`OK ${takes === 1 ? 'locucao' : `take v${i + 1}/${takes}`} (speed ${speed}): ${dur === null ? 'ffprobe indisponivel' : `${dur.toFixed(2)}s`} -> ${destino}`);
  }
  if (takes > 1) {
    console.log(`\n${takes} takes gerados (speed ${speed}):`);
    for (const r of resultados) console.log(`  ${path.basename(r.arquivo)}: ${r.duracao === null ? 'duracao indisponivel (ffprobe)' : `${r.duracao.toFixed(2)}s`}`);
    console.log(`Escolha um com: node scripts/gerar_locucao.js ${produto} --escolher=N`);
  }
}

function parseArgs(argv) {
  const args = { produto: null, takes: 1, speed: SPEED_PADRAO, escolher: null, texto: null, ajuda: false, testePerfis: false, testeLimpo: false, compararPago: false, forcar: false };
  const inteiroPositivo = (v, flag) => {
    const n = Number.parseInt(v, 10);
    if (!Number.isInteger(n) || n < 1) throw new Error(`${flag} exige inteiro positivo (recebido: ${v})`);
    return n;
  };
  const velocidadePositiva = (v, flag) => {
    const n = Number.parseFloat(v);
    if (!Number.isFinite(n) || n <= 0) throw new Error(`${flag} exige numero positivo (recebido: ${v})`);
    return n;
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const [flag, inline] = a.includes('=') ? a.split(/=(.*)/s).slice(0, 2) : [a, null];
    const valor = () => {
      if (inline !== null && inline !== '') return inline;
      const prox = argv[++i];
      if (prox === undefined) throw new Error(`${flag} exige um valor`);
      return prox;
    };
    if (a === '--ajuda' || a === '-h') args.ajuda = true;
    else if (flag === '--takes' || flag === '--take') args.takes = inteiroPositivo(valor(), flag);
    else if (flag === '--escolher') args.escolher = inteiroPositivo(valor(), flag);
    else if (flag === '--texto') args.texto = valor();
    else if (flag === '--speed') args.speed = velocidadePositiva(valor(), flag);
    else if (a === '--forcar' || a === '--force') args.forcar = true;
    else if (a === '--teste-perfis') args.testePerfis = true;
    else if (a === '--teste-limpo' || a === '--s3-limpo') args.testeLimpo = true;
    else if (a === '--comparar-pago') args.compararPago = true;
    else if (a.startsWith('--')) throw new Error(`Argumento desconhecido: ${a}`);
    else if (!args.produto) args.produto = a;
    else throw new Error(`Argumento posicional duplicado: ${a}`);
  }
  if (args.takes > MAX_TAKES) throw new Error(`--takes maximo ${MAX_TAKES} (recebido: ${args.takes})`);
  if (args.produto && !/^[A-Za-z0-9_-]+$/.test(args.produto)) {
    throw new Error(`Nome de produto invalido: ${args.produto} (use apenas letras, numeros, _ e -)`);
  }
  return args;
}

async function main() {
  let args;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (e) {
    console.error(`ERRO: ${e.message}`);
    mostrarUso();
    process.exit(1);
  }
  if (args.ajuda || !args.produto) {
    mostrarUso();
    process.exit(args.ajuda ? 0 : 1);
  }
  if (args.escolher !== null && args.testePerfis) {
    console.error('ERRO: --escolher e --teste-perfis sao mutuamente exclusivos');
    process.exit(1);
  }
  if (args.testeLimpo && (args.testePerfis || args.escolher !== null)) {
    console.error('ERRO: --teste-limpo e mutuamente exclusivo com --teste-perfis/--escolher');
    process.exit(1);
  }
  if (args.compararPago && (args.testePerfis || args.testeLimpo || args.escolher !== null)) {
    console.error('ERRO: --comparar-pago e mutuamente exclusivo com --teste-perfis/--teste-limpo/--escolher');
    process.exit(1);
  }
  if (args.escolher !== null) escolherTake(args.produto, args.escolher);
  else await gerar(args.produto, args);
}

if (require.main === module) {
  main().catch((e) => {
    console.error(`ERRO: ${e.message}`);
    process.exit(1);
  });
}

module.exports = { duracaoWavDeArquivo, duracaoViaFfprobe, limparTextoDoRoteiro, parseArgs, PERFIS, VELOCIDADES_LIMPO, COMPARAR_PAGO, CONFIG_LIMPA, MODELO_PADRAO, SPEED_PADRAO, FILTRO_SILENCIO_PADRAO, RESPIRO_INICIAL_MS, FILTRO_RESPIRO_INICIAL, aplicarRespiroInicialMp3, aplicarCorteSilenciosLocucao };
