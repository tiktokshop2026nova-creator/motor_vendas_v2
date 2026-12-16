import {execFileSync} from 'node:child_process';
import path from 'node:path';

export const CSV_COLUMNS = [
  'id',
  'produto',
  'versao',
  'data_post',
  'tag',
  'commit',
  'base_fabrica',
  'mudanca',
  'views',
  'passou_3s_pct',
  'tempo_medio_s',
  'completo_pct',
  'cliques_carrinho_por_mil',
  'origem_trafego',
  'leitura_apos_horas',
  'notas',
];
export const CSV_HEADER = CSV_COLUMNS.join(',');

let cachedRoot = null;

export function repoRoot() {
  if (!cachedRoot) {
    try {
      cachedRoot = execFileSync('git', ['rev-parse', '--show-toplevel'], {encoding: 'utf8'}).trim();
    } catch {
      cachedRoot = process.cwd();
    }
  }
  return cachedRoot;
}

export function git(args) {
  return execFileSync('git', args, {cwd: repoRoot(), encoding: 'utf8'}).trim();
}

export function gitOk(args) {
  try {
    execFileSync('git', args, {cwd: repoRoot(), encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']});
    return true;
  } catch {
    return false;
  }
}

export function fail(message) {
  console.error(`erro: ${message}`);
  process.exit(1);
}

export function ensureClean() {
  if (git(['status', '--porcelain'])) {
    fail('working tree sujo; commite ou descarte as alterações antes de continuar.');
  }
}

export function refExists(ref) {
  return gitOk(['rev-parse', '--verify', '--quiet', ref]);
}

export function tagExists(tag) {
  return refExists(`refs/tags/${tag}`);
}

export function branchExists(branch) {
  return refExists(`refs/heads/${branch}`);
}

export function toPosix(filePath) {
  return filePath.split(path.sep).join('/');
}

export function csvEscape(value) {
  const text = String(value ?? '');
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\r') {
      if (text[i + 1] !== '\n') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      }
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => !(r.length === 1 && r[0] === ''));
}

export function normalizeId(raw) {
  return /^\d+$/.test(String(raw ?? '')) ? String(raw).padStart(3, '0') : null;
}

export function nearestFabricaTag() {
  try {
    return git(['describe', '--tags', '--match', 'fabrica-*', '--abbrev=0', 'HEAD']) || null;
  } catch {
    return null;
  }
}
