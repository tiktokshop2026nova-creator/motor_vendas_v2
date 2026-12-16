// Checks de producao (a-f) para as composicoes registradas em src/Root.tsx.
// Uso: npx tsx testes/verificar-producao.ts <a|b|c|d|e|f|all>
// Cada erro e impresso como "FAIL <letra> <arquivo>: <motivo>" e o processo sai com codigo 1.
import * as fs from 'fs';
import * as path from 'path';
import {pathToFileURL} from 'url';

const RAIZ = path.resolve(__dirname, '..');
const ROOT_TSX = path.join(RAIZ, 'src', 'Root.tsx');
const ROOT_LAB_TSX = path.join(RAIZ, 'src', 'RootLab.tsx');
// Vazios legitimos por contrato do chassi (campos opcionais ocultaveis; ver CATALOGO_CHASSI.md):
// seloSuperior '' oculta a pilula do CTA; linha2Prefixo/subtitulo '' = campo opcional nao usado;
// titulo '' ocorre na balanca_01 (cena-06b 'fechamento_conteudo' desenhada pelo overlay do wrapper).
const CAMPOS_VAZIO_PERMITIDO = new Set(['seloSuperior', 'linha2Prefixo', 'subtitulo', 'titulo']);
// Excecao documentada do check e: balanca_01 (pasta travada no AGENTS, nao editar) tem lacuna
// intencional de 735..920 entre cena-05-controle e cena-06b-visor no array `cenas` do chassi —
// a cena 06 vive fora desse array (beat de videoBase). Vira WARN, nao FAIL; demais produtos: FAIL.
const EXCECAO_LACUNA_CENAS = new Set(['balanca_01']);

type ComposicaoProd = {
  id: string;
  componente: string;
  bloco: string;
  arquivoConfig: string | null;
  nomeConfig: string | null;
  slug: string | null;
};

function resolverArquivo(spec: string, deDir: string): string | null {
  if (!spec.startsWith('.')) return null;
  const base = path.resolve(deDir, spec);
  const candidatos = [base, base + '.ts', base + '.tsx', path.join(base, 'index.ts'), path.join(base, 'index.tsx')];
  for (const c of candidatos) {
    try {
      if (fs.statSync(c).isFile()) return c;
    } catch {
      /* proximo */
    }
  }
  return null;
}

function mapaImports(texto: string): Map<string, string> {
  const mapa = new Map<string, string>();
  const re = /import\s+([\s\S]*?)\s+from\s*'([^']+)'/g;
  for (const m of texto.matchAll(re)) {
    const clausula = m[1].replace(/\{|\}/g, ' ');
    for (const parte of clausula.split(',')) {
      let nome = parte.trim().replace(/^type\s+/, '').trim();
      if (!nome) continue;
      const alias = nome.split(/\s+as\s+/);
      nome = (alias[1] ?? alias[0]).trim();
      if (/^[A-Za-z_$][\w$]*$/.test(nome)) mapa.set(nome, m[2]);
    }
  }
  return mapa;
}

function lerRoot(): {composicoes: ComposicaoProd[]; texto: string} {
  const texto = fs.readFileSync(ROOT_TSX, 'utf8');
  const imports = mapaImports(texto);
  const composicoes: ComposicaoProd[] = [];
  for (const m of texto.matchAll(/<Composition\s+([\s\S]*?)\/>/g)) {
    const bloco = m[1];
    const id = (bloco.match(/id="([^"]+)"/) || [])[1] ?? '(sem id)';
    const componente = (bloco.match(/component=\{([A-Za-z_$][\w$]*)\}/) || [])[1] ?? '';
    const nomeConfig = (bloco.match(/config:\s*([A-Za-z_$][\w$]*)/) || [])[1] ?? null;
    let arquivoConfig: string | null = null;
    let slug: string | null = null;
    if (nomeConfig && imports.has(nomeConfig)) {
      arquivoConfig = resolverArquivo(imports.get(nomeConfig)!, path.dirname(ROOT_TSX));
      if (arquivoConfig) {
        const rel = path.relative(RAIZ, arquivoConfig).split(path.sep).join('/');
        const pm = rel.match(/produtos\/([^/]+)/);
        if (pm) slug = pm[1].replace(/\.(ts|tsx)$/, '');
      }
    }
    composicoes.push({id, componente, bloco, arquivoConfig, nomeConfig, slug});
  }
  return {composicoes, texto};
}

const cacheModulos = new Map<string, Record<string, unknown>>();
async function carregarConfig(comp: ComposicaoProd): Promise<Record<string, any> | null> {
  if (!comp.arquivoConfig || !comp.nomeConfig) return null;
  if (!cacheModulos.has(comp.arquivoConfig)) {
    const mod = (await import(pathToFileURL(comp.arquivoConfig).href)) as Record<string, unknown>;
    cacheModulos.set(comp.arquivoConfig, mod);
  }
  const valor = cacheModulos.get(comp.arquivoConfig)![comp.nomeConfig];
  return valor && typeof valor === 'object' ? (valor as Record<string, any>) : null;
}

function rel(arquivo: string): string {
  return path.relative(RAIZ, arquivo).split(path.sep).join('/');
}

function* stringsDoObjeto(valor: unknown, caminho: string, chave: string): Generator<{caminho: string; chave: string; valor: string}> {
  if (typeof valor === 'string') {
    yield {caminho, chave, valor};
  } else if (Array.isArray(valor)) {
    for (let i = 0; i < valor.length; i++) yield* stringsDoObjeto(valor[i], `${caminho}[${i}]`, chave);
  } else if (valor && typeof valor === 'object') {
    for (const [k, v] of Object.entries(valor as Record<string, unknown>)) {
      yield* stringsDoObjeto(v, caminho ? `${caminho}.${k}` : k, k);
    }
  }
}

async function main() {
  const letra = (process.argv[2] ?? 'all').toLowerCase();
  const {composicoes} = lerRoot();
  const erros: string[] = [];

  if (letra === 'b' || letra === 'all') {
    const arquivos: string[] = [];
    const walk = (dir: string) => {
      for (const f of fs.readdirSync(dir)) {
        const p = path.join(dir, f);
        if (fs.statSync(p).isDirectory()) walk(p);
        else if (f.endsWith('.ts') || f.endsWith('.tsx')) arquivos.push(p);
      }
    };
    walk(path.join(RAIZ, 'src'));
    for (const arq of arquivos) {
      if (arq === ROOT_TSX || arq === ROOT_LAB_TSX) continue;
      const linhas = fs.readFileSync(arq, 'utf8').split(/\r?\n/);
      linhas.forEach((linha, i) => {
        if (/<Composition[\s>]/.test(linha)) erros.push(`${rel(arq)}:${i + 1}: <Composition> fora de src/Root.tsx e src/RootLab.tsx`);
      });
    }
  }

  for (const comp of composicoes) {
    const arqConfigRel = comp.arquivoConfig ? rel(comp.arquivoConfig) : 'src/Root.tsx';

    if (letra === 'a' || letra === 'all') {
      if (!/calculateMetadata=\{calcularMetadataChassi\}/.test(comp.bloco)) {
        erros.push(`src/Root.tsx: composicao ${comp.id} sem calculateMetadata={calcularMetadataChassi}`);
      }
      if (comp.componente !== 'ChassiRaioX') {
        const textoRoot = fs.readFileSync(ROOT_TSX, 'utf8');
        const imports = mapaImports(textoRoot);
        const spec = imports.get(comp.componente);
        const arqComp = spec ? resolverArquivo(spec, path.dirname(ROOT_TSX)) : null;
        if (!arqComp) {
          erros.push(`src/Root.tsx: composicao ${comp.id}: componente ${comp.componente} nao resolvido para arquivo`);
        } else if (!/<ChassiRaioX[\s>]/.test(fs.readFileSync(arqComp, 'utf8'))) {
          erros.push(`${rel(arqComp)}: composicao ${comp.id}: componente ${comp.componente} nao renderiza <ChassiRaioX>`);
        }
      }
    }

    if (letra === 'c' || letra === 'all') {
      if (comp.slug) {
        const candidatos = [
          path.join(RAIZ, 'src', 'produtos', comp.slug, 'locucao.txt'),
          path.join(RAIZ, 'public', 'assets', comp.slug, 'locucao.txt'),
        ];
        for (const cand of candidatos) {
          if (!fs.existsSync(cand)) continue;
          const txt = fs.readFileSync(cand, 'utf8');
          const motivo = /\[[^\]]*\]/.test(txt)
            ? 'texto entre colchetes (inclui placeholder [X]/[Y])'
            : /\bTODO\b/.test(txt)
              ? 'placeholder TODO'
              : null;
          if (motivo) erros.push(`${rel(cand)}: locucao.txt da composicao ${comp.id} com ${motivo}`);
        }
      }
    }

    const precisaConfig = ['d', 'e', 'f'].includes(letra) || letra === 'all';
    if (!precisaConfig) continue;
    const config = await carregarConfig(comp);
    if (!config) {
      erros.push(`${arqConfigRel}: composicao ${comp.id}: config ${comp.nomeConfig ?? '(ausente)'} nao carregada`);
      continue;
    }

    if (letra === 'd' || letra === 'all') {
      for (const s of stringsDoObjeto(config, '', '')) {
        if (!/\.(png|jpe?g|gif|mp3|wav|mov|mp4|webm)$/i.test(s.valor)) continue;
        if (/^(https?:|data:|blob:)/.test(s.valor)) continue;
        const destino = path.join(RAIZ, 'public', s.valor);
        if (!fs.existsSync(destino)) {
          erros.push(`${arqConfigRel}: composicao ${comp.id}: asset referenciado nao existe em public/${s.valor} (${s.caminho})`);
        }
      }
    }

    if (letra === 'e' || letra === 'all') {
      const cenas = config.cenas as Array<Record<string, any>> | undefined;
      const total = config.duracaoTotalFrames as number | undefined;
      if (!Array.isArray(cenas) || cenas.length === 0) {
        erros.push(`${arqConfigRel}: composicao ${comp.id}: campo cenas ausente/vazio`);
      } else if (typeof total !== 'number' || !Number.isFinite(total)) {
        erros.push(`${arqConfigRel}: composicao ${comp.id}: duracaoTotalFrames ausente/nao numerico`);
      } else {
        if (cenas[0].inicio !== 0) {
          erros.push(`${arqConfigRel}: composicao ${comp.id}: primeira cena comeca em ${cenas[0].inicio} (esperado 0)`);
        }
        for (let i = 1; i < cenas.length; i++) {
          if (cenas[i].inicio !== cenas[i - 1].fim) {
            const msg = `${arqConfigRel}: composicao ${comp.id}: lacuna/sobreposicao entre cena ${String(cenas[i - 1].id)} (fim ${cenas[i - 1].fim}) e cena ${String(cenas[i].id)} (inicio ${cenas[i].inicio})`;
            if (EXCECAO_LACUNA_CENAS.has(String(config.id))) console.log(`WARN e ${msg} [excecao documentada]`);
            else erros.push(msg);
          }
        }
        const ultima = cenas[cenas.length - 1];
        if (ultima.fim > total) {
          erros.push(`${arqConfigRel}: composicao ${comp.id}: ultima cena termina em ${ultima.fim} > duracaoTotalFrames ${total}`);
        }
      }
    }

    if (letra === 'f' || letra === 'all') {
      for (const campo of ['id', 'nomeProduto'] as const) {
        const v = config[campo];
        if (typeof v !== 'string' || v.trim() === '') {
          erros.push(`${arqConfigRel}: composicao ${comp.id}: campo obrigatorio ${campo} vazio/ausente`);
        }
      }
      if (!(typeof config.duracaoTotalFrames === 'number' && config.duracaoTotalFrames > 0)) {
        erros.push(`${arqConfigRel}: composicao ${comp.id}: campo duracaoTotalFrames vazio/invalido (${String(config.duracaoTotalFrames)})`);
      }
      if (!Array.isArray(config.cenas) || config.cenas.length === 0) {
        erros.push(`${arqConfigRel}: composicao ${comp.id}: campo cenas vazio/ausente`);
      }
      for (const s of stringsDoObjeto(config, '', '')) {
        const t = s.valor.trim();
        if (t === 'TODO' || t.startsWith('TODO:') || t.startsWith('TODO ')) {
          erros.push(`${arqConfigRel}: composicao ${comp.id}: campo ${s.caminho} com TODO`);
        } else if (t === '' && !CAMPOS_VAZIO_PERMITIDO.has(s.chave)) {
          erros.push(`${arqConfigRel}: composicao ${comp.id}: campo ${s.caminho} vazio`);
        }
      }
    }
  }

  if (erros.length > 0) {
    for (const e of erros) console.log(`FAIL ${letra} ${e}`);
    process.exit(1);
  }
  console.log(`OK producao-${letra}: ${composicoes.length} composicoes em src/Root.tsx verificadas`);
}

main().catch((e) => {
  console.error(`FAIL ${process.argv[2] ?? 'all'} erro interno: ${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
});
