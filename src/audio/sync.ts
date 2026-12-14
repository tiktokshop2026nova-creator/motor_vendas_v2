/**
 * Motor de sincronização palavra → frame (Fase 2.2).
 * Módulo puro, sem React/DOM. Reutilizável para qualquer produto.
 */

export interface TimestampWord {
  text: string;
  start: number;
  end: number;
}

export interface TimestampsFile {
  voice?: string;
  rate?: string;
  rawDurationSec?: number;
  durationSec?: number;
  cutsSec?: Array<[number, number]>;
  wordCount?: number;
  words: TimestampWord[];
}

export interface WordFrame {
  index: number;
  text: string;
  normalized: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
}

export interface EncontrarGatilhoOpcoes {
  fps?: number;
  aPartirDeFrame?: number;
  ocorrencia?: number;
  offsetFrames?: number;
}

export interface GatilhoEncontrado {
  frame: number;
  endFrame: number;
  startIndex: number;
  endIndex: number;
  textoCasado: string;
}

export interface BlocoKaraokeOpcoes {
  maxPalavras?: number;
  maxCaracteres?: number;
  maxPausaSec?: number;
  fps?: number;
}

export interface BlocoKaraoke {
  startFrame: number;
  endFrame: number;
  startSec: number;
  endSec: number;
  texto: string;
  palavras: WordFrame[];
}

export interface EventoPorPalavra {
  id: string;
  palavra: string;
  sfx?: 'boom' | 'pop' | 'tick' | 'whoosh';
  volume?: number;
  offsetFrames?: number;
  aPartirDeFrame?: number;
  ocorrencia?: number;
}

export interface EventoResolvido extends EventoPorPalavra {
  frame: number;
  endFrame: number;
  startIndex: number;
  endIndex: number;
  textoCasado: string;
}

export interface ResolverEventosResultado {
  resolvidos: EventoResolvido[];
  naoEncontrados: EventoPorPalavra[];
}

const FPS_PADRAO = 30;

/** Lowercase, remove acentos (NFD) e pontuação nas bordas. */
export function normalizarPalavra(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
}

function secParaFrame(sec: number, fps: number): number {
  return Math.max(0, Math.round(sec * fps));
}

/** Converte palavras com timestamps (segundos) para frames determinísticos. */
export function converterPalavrasParaFrames(
  words: TimestampWord[],
  fps = FPS_PADRAO,
): WordFrame[] {
  return words.map((w, index) => {
    const startFrame = secParaFrame(w.start, fps);
    const endFrameRaw = secParaFrame(w.end, fps);
    const endFrame = Math.max(startFrame + 1, endFrameRaw);
    return {
      index,
      text: w.text,
      normalized: normalizarPalavra(w.text),
      startSec: w.start,
      endSec: w.end,
      startFrame,
      endFrame,
    };
  });
}

function tokenizarAlvo(alvo: string): string[] {
  return alvo
    .trim()
    .split(/\s+/)
    .map((t) => normalizarPalavra(t))
    .filter((t) => t.length > 0);
}

/**
 * Encontra a primeira (ou N-ésima) ocorrência de uma palavra ou sequência.
 * Retorna null se não achar (nunca lança).
 */
export function encontrarGatilhoPalavra(
  words: TimestampWord[],
  alvo: string,
  opcoes: EncontrarGatilhoOpcoes = {},
): GatilhoEncontrado | null {
  const fps = opcoes.fps ?? FPS_PADRAO;
  const aPartirDeFrame = opcoes.aPartirDeFrame ?? 0;
  const ocorrenciaDesejada = Math.max(1, opcoes.ocorrencia ?? 1);
  const offsetFrames = opcoes.offsetFrames ?? 0;

  const frames = converterPalavrasParaFrames(words, fps);
  const tokens = tokenizarAlvo(alvo);
  if (tokens.length === 0) return null;

  let ocorrencias = 0;
  for (let i = 0; i <= frames.length - tokens.length; i++) {
    if (frames[i].startFrame < aPartirDeFrame) continue;
    let casa = true;
    for (let j = 0; j < tokens.length; j++) {
      if (frames[i + j].normalized !== tokens[j]) {
        casa = false;
        break;
      }
    }
    if (!casa) continue;
    ocorrencias += 1;
    if (ocorrencias < ocorrenciaDesejada) continue;

    const inicio = frames[i];
    const fim = frames[i + tokens.length - 1];
    const frameBase = inicio.startFrame + offsetFrames;
    return {
      frame: Math.max(0, frameBase),
      endFrame: Math.max(0, fim.endFrame + offsetFrames),
      startIndex: inicio.index,
      endIndex: fim.index,
      textoCasado: frames
        .slice(i, i + tokens.length)
        .map((w) => w.text)
        .join(' '),
    };
  }

  return null;
}

function terminaPontuacaoForte(texto: string): boolean {
  return /[.!?]$/.test(texto.trim());
}

/**
 * Agrupa palavras em blocos curtos para legenda estilo karaoke.
 * Quebra por limite de palavras, caracteres, pausa longa ou pontuação forte.
 */
export function agruparBlocosKaraoke(
  words: TimestampWord[],
  opcoes: BlocoKaraokeOpcoes = {},
): BlocoKaraoke[] {
  const maxPalavras = opcoes.maxPalavras ?? 4;
  const maxCaracteres = opcoes.maxCaracteres ?? 26;
  const maxPausaSec = opcoes.maxPausaSec ?? 0.45;
  const fps = opcoes.fps ?? FPS_PADRAO;

  const frames = converterPalavrasParaFrames(words, fps);
  const blocos: BlocoKaraoke[] = [];
  let atual: WordFrame[] = [];

  const flush = () => {
    if (atual.length === 0) return;
    const primeiro = atual[0];
    const ultimo = atual[atual.length - 1];
    blocos.push({
      startFrame: primeiro.startFrame,
      endFrame: ultimo.endFrame,
      startSec: primeiro.startSec,
      endSec: ultimo.endSec,
      texto: atual.map((w) => w.text).join(' '),
      palavras: atual,
    });
    atual = [];
  };

  for (let i = 0; i < frames.length; i++) {
    const w = frames[i];
    const prev = atual[atual.length - 1];

    if (prev) {
      const pausa = w.startSec - prev.endSec;
      const textoAtual = atual.map((x) => x.text).join(' ');
      const excedePalavras = atual.length >= maxPalavras;
      const excedeChars = textoAtual.length + 1 + w.text.length > maxCaracteres;
      const pausaLonga = pausa > maxPausaSec;
      const prevPontuacao = terminaPontuacaoForte(prev.text);
      if (excedePalavras || excedeChars || pausaLonga || prevPontuacao) {
        flush();
      }
    }

    atual.push(w);
  }

  flush();
  return blocos;
}

/**
 * Resolve eventos declarativos por palavra para frames exatos.
 * Nunca lança: eventos não encontrados vão para `naoEncontrados`.
 */
export function resolverEventosPorPalavra(
  words: TimestampWord[],
  eventos: EventoPorPalavra[],
  fps = FPS_PADRAO,
): ResolverEventosResultado {
  const resolvidos: EventoResolvido[] = [];
  const naoEncontrados: EventoPorPalavra[] = [];

  for (const evento of eventos) {
    const encontrado = encontrarGatilhoPalavra(words, evento.palavra, {
      fps,
      aPartirDeFrame: evento.aPartirDeFrame,
      ocorrencia: evento.ocorrencia,
      offsetFrames: evento.offsetFrames,
    });
    if (!encontrado) {
      naoEncontrados.push(evento);
      continue;
    }
    resolvidos.push({
      ...evento,
      frame: encontrado.frame,
      endFrame: encontrado.endFrame,
      startIndex: encontrado.startIndex,
      endIndex: encontrado.endIndex,
      textoCasado: encontrado.textoCasado,
    });
  }

  return { resolvidos, naoEncontrados };
}
