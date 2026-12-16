const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

let failed = 0;
let skipped = 0;
let warned = 0;

function run(name, fn) {
  try {
    const result = fn();
    if (result && result.startsWith('SKIP')) {
      console.log(`SKIP ${name}: ${result.slice(5)}`);
      skipped++;
    } else if (result && result.startsWith('WARN')) {
      console.log(`WARN ${name}: ${result.slice(5)}`);
      warned++;
    } else {
      console.log(`PASS ${name}` + (result ? `: ${result}` : ''));
    }
  } catch (e) {
    console.log(`FAIL ${name}: ${e.message}`);
    failed++;
  }
}

// 1. tipos
run('1. tsc --noEmit', () => {
  execSync('npx tsc --noEmit', { stdio: 'pipe' });
  return 'sem erros';
});

// 2. schema
run('2. schema tests', () => {
  execSync('npx tsx testes/schema.test.ts', { stdio: 'pipe' });
  return 'OK';
});

// 3. piloto
run('3. validar:piloto', () => {
  const out = execSync('npm run validar:piloto', { encoding: 'utf8', stdio: 'pipe' });
  if (!out.includes('PILOTO_OK')) throw new Error('piloto não passou (marcador PILOTO_OK ausente)');
  return 'PILOTO_OK';
});

// 5. folha
run('5. safe-zones folha', () => {
  const content = fs.readFileSync('src/safe-zones.ts', 'utf8');
  if (/^\s*import\s/m.test(content)) throw new Error('safe-zones.ts tem import');
  if (/export\s+.*\s+from\s+['"]/m.test(content)) throw new Error('safe-zones.ts tem export from');
  if (/require\(/.test(content)) throw new Error('safe-zones.ts tem require');
  return 'sem imports/exports from/require';
});

// 6. nomes duplicados (ignora re-exports/aliases simples)
run('6. nomes exportados duplicados', () => {
  const files = [];
  function walk(dir) {
    for (const f of fs.readdirSync(dir)) {
      const p = path.join(dir, f);
      const stat = fs.statSync(p);
      if (stat.isDirectory()) {
        if (f === '_legacy') continue;
        walk(p);
      } else if (f.endsWith('.ts') || f.endsWith('.tsx')) files.push(p);
    }
  }
  walk('src');
  const names = {};
  const simpleAliasRe = /export\s+(?:const|function|class|type|enum|interface)\s+(\w+)\s*=\s*([\w\.]+)\s*;/g;
  const reExportRe = /export\s+\{\s*(\w+)\s*\}\s+from/g;
  for (const f of files) {
    const content = fs.readFileSync(f, 'utf8');
    // simple alias: export const X = Module.X;
    for (const m of content.matchAll(simpleAliasRe)) {
      const name = m[1];
      names[name] = names[name] || [];
      names[name].push(f + ' (alias)');
    }
    // re-export: export { X } from '...'
    for (const m of content.matchAll(reExportRe)) {
      const name = m[1];
      names[name] = names[name] || [];
      names[name].push(f + ' (re-export)');
    }
    // other exports
    const regex = /export\s+(?:const|function|class|type|enum|interface)\s+(\w+)/g;
    for (const m of content.matchAll(regex)) {
      const name = m[1];
      // skip if it's already marked as alias/re-export for this file
      const existing = names[name]?.find(v => v.includes(f));
      if (!existing || existing.includes('(alias)') || existing.includes('(re-export)')) continue;
      names[name] = names[name] || [];
      names[name].push(f);
    }
  }
  const dupes = Object.entries(names)
    .filter(([, fs]) => fs.filter(v => !v.includes('(alias)') && !v.includes('(re-export)')).length > 1);
  if (dupes.length > 0) {
    const detail = dupes.map(([n, fs]) => `${n} (${fs.join(', ')})`).join('; ');
    throw new Error('nomes duplicados: ' + detail);
  }
  return 'sem duplicatas (aliases/re-exports ignorados)';
});

// 7. proibidos
run('7. proibidos (AO VIVO)', () => {
  const files = [];
  function walk(dir) {
    for (const f of fs.readdirSync(dir)) {
      const p = path.join(dir, f);
      const stat = fs.statSync(p);
      if (stat.isDirectory()) {
        if (f === '_legacy' || f === 'compliance') continue;
        walk(p);
      } else if (f.endsWith('.ts') || f.endsWith('.tsx')) files.push(p);
    }
  }
  walk('src');
  for (const f of files) {
    const content = fs.readFileSync(f, 'utf8');
    if (/AO VIVO/i.test(content)) throw new Error('AO VIVO encontrado em ' + f);
  }
  return 'zero ocorrências';
});

// 8. compliance
run('8. compliance', () => {
  if (!fs.existsSync('src/compliance')) return 'SKIP (etapa 6 pendente)';
  const out = execSync('npx tsx src/compliance/lint.ts', { encoding: 'utf8', stdio: 'pipe' });
  if (!out.includes('COMPLIANCE OK')) throw new Error('compliance falhou: ' + out);
  return 'COMPLIANCE OK';
});

// 9-14. producao a-f (src/Root.tsx): helper testes/verificar-producao.ts imprime arquivo+motivo e sai != 0
for (const [num, letra, rotulo] of [
  [9, 'a', 'ChassiRaioX+calcularMetadataChassi'],
  [10, 'b', '<Composition> so em Root.tsx/RootLab.tsx'],
  [11, 'c', 'locucao.txt sem placeholder/colchetes'],
  [12, 'd', 'assets referenciados existem'],
  [13, 'e', 'cenas sem lacuna/sobreposicao'],
  [14, 'f', 'dados.ts sem TODO/vazio'],
]) {
  run(`${num}. producao-${letra} (${rotulo})`, () => {
    execSync(`npx tsx testes/verificar-producao.ts ${letra}`, { stdio: 'inherit', timeout: 180000 });
    return 'OK';
  });
}

// 15. sincronia palavra -> frame (testes/sync.test.ts contra o piloto real)
run('15. validar:sync', () => {
  execSync('npx tsx testes/sync.test.ts', { stdio: 'pipe' });
  return 'OK';
});

// 16. safe zone estatica: literais x > 920 ou y < 270 em src/produtos/.
// Produto novo (sem baseline visual aprovado) FALHA; legado aprovado so avisa.
run('16. safe-zone estatica (src/produtos)', () => {
  const LEGADOS_APROVADOS = ['balanca_01', 'projetor_hy300'];
  const X_MAX = 920;
  const Y_MIN = 270;
  const arquivos = [];
  function walk(dir) {
    for (const f of fs.readdirSync(dir)) {
      const p = path.join(dir, f);
      const stat = fs.statSync(p);
      if (stat.isDirectory()) walk(p);
      else if (f.endsWith('.ts') || f.endsWith('.tsx')) arquivos.push(p);
    }
  }
  walk('src/produtos');
  const violacoes = [];
  for (const f of arquivos) {
    const linhas = fs.readFileSync(f, 'utf8').split(/\r?\n/);
    linhas.forEach((linha, i) => {
      for (const m of linha.matchAll(/\b([xy])\s*:\s*(-?\d+(?:\.\d+)?)\b/g)) {
        const valor = Number.parseFloat(m[2]);
        const fora = m[1] === 'x' ? valor > X_MAX : valor < Y_MIN;
        if (fora) violacoes.push({ arquivo: f.replace(/\\/g, '/'), linha: i + 1, texto: `${m[1]}: ${m[2]}` });
      }
    });
  }
  if (violacoes.length === 0) return 'nenhum literal suspeito';
  const detalhe = violacoes.map((v) => `${v.arquivo}:${v.linha} (${v.texto})`).join('; ');
  const legado = violacoes.filter((v) => LEGADOS_APROVADOS.some((p) => v.arquivo.includes(`src/produtos/${p}/`)));
  const novos = violacoes.filter((v) => !legado.includes(v));
  if (novos.length > 0) throw new Error(`fora da safe zone em produto novo: ${novos.map((v) => `${v.arquivo}:${v.linha} (${v.texto})`).join('; ')}`);
  return `WARN legado aprovado no baseline: ${detalhe}`;
});

// 4. visual (por último) - renderiza sempre
// Baseline inclui os frames 386 (subida) e 466 (descida) da cortina Raio-X do
// HY300. Regenerar com `node testes/atualizar-baseline.js` após mudança visual intencional.
run('4. visual ProjetorHy300 (SHA256)', () => {
  const baselineDir = 'testes/baseline';
  const outDir = 'out/depois-verificar';
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  const frames = [0, 100, 200, 386, 420, 466, 700, 900];
  for (const fr of frames) {
    const out = path.join(outDir, `frame_${String(fr).padStart(3, '0')}.png`);
    // Still pode falhar por timeout/flake de render: tentar 2 vezes antes de reprovar.
    const MAX_TENTATIVAS_STILL = 2;
    let renderOk = false;
    let ultimoErro = null;
    for (let tentativa = 1; tentativa <= MAX_TENTATIVAS_STILL; tentativa++) {
      try {
        execSync(`npx remotion still ProjetorHy300 ${out} --frame=${fr}`, { stdio: 'pipe', timeout: 60000 });
        renderOk = true;
        break;
      } catch (e) {
        ultimoErro = e;
      }
    }
    if (!renderOk) {
      throw new Error(`render frame ${fr} falhou apos ${MAX_TENTATIVAS_STILL} tentativas: ${ultimoErro.message}`);
    }
  }
  for (const fr of frames) {
    const baseline = path.join(baselineDir, `frame_${String(fr).padStart(3, '0')}.png`);
    const current = path.join(outDir, `frame_${String(fr).padStart(3, '0')}.png`);
    if (!fs.existsSync(baseline)) throw new Error('baseline ausente: ' + baseline);
    if (!fs.existsSync(current)) throw new Error('still ausente: ' + current);
    const h1 = crypto.createHash('sha256').update(fs.readFileSync(baseline)).digest('hex');
    const h2 = crypto.createHash('sha256').update(fs.readFileSync(current)).digest('hex');
    if (h1 !== h2) throw new Error(`frame ${fr} difere: ${h1} vs ${h2}`);
  }
  return 'idêntico';
});

console.log(`\n${failed} falharam, ${skipped} puladas, ${warned} avisos.`);
process.exit(failed > 0 ? 1 : 0);
