import { validarContrato } from '../schema/schema';
import raw from '../../pilotos/01_balanca.json';

export const MINUTOS_BANIDOS = [
  'aparelhinho', 'bloquinho', 'botãozinho', 'produtinho', 'aqui na minha mão',
];

export interface LintIssue {
  cenaId?: string;
  campo?: string;
  mensagem: string;
}

export function lintContrato(
  contrato: unknown,
): { ok: boolean; erros: LintIssue[]; avisos: LintIssue[] } {
  const erros: LintIssue[] = [];
  const avisos: LintIssue[] = [];

  const data = contrato as any;
  const cenas = Array.isArray(data?.cenas) ? data.cenas : [];

  for (let idx = 0; idx < cenas.length; idx++) {
    const cena = cenas[idx];
    const id = cena?.id ?? `cena[${idx}]`;

    // AO VIVO ou simulação de transmissão em qualquer campo de texto
    const textos: string[] = [];
    const add = (v: unknown) => {
      if (typeof v === 'string') textos.push(v);
      else if (Array.isArray(v)) v.forEach(add);
      else if (v && typeof v === 'object') Object.values(v).forEach(add);
    };
    add(cena?.dados);
    add(cena?.legendaTopo);
    add(cena?.punchline);

    for (const t of textos) {
      if (/ao\s*vivo/i.test(t)) {
        erros.push({ cenaId: id, campo: 'texto', mensagem: 'proibido: "AO VIVO" ou simulação de transmissão na cena' });
      }
      for (const m of MINUTOS_BANIDOS) {
        if (t.toLowerCase().includes(m)) {
          erros.push({ cenaId: id, campo: 'texto', mensagem: `proibido: diminutivo/muleta "${m}"` });
        }
      }
      // preço fixo em R$ na locução ou nos painéis
      if (/R\$/.test(t)) {
        erros.push({ cenaId: id, campo: 'texto', mensagem: 'proibido: preço fixo em R$ nos painéis' });
      }
    }

    // calloutPin ativo quando câmera na mão
    if (cena?.modoCamera === 'na_mao' && cena?.calloutPin === true) {
      erros.push({ cenaId: id, campo: 'calloutPin', mensagem: 'proibido: calloutPin ativo em modo câmera na mão' });
    }
  }

  // mais de um CTA no fechamento
  const ctas = cenas.filter((c: any) => c?.tipo === 'FechamentoCTA' || c?.widget === 'FechamentoCTA');
  if (ctas.length > 1) {
    erros.push({ campo: 'cenas', mensagem: 'proibido: mais de um CTA no fechamento' });
  }

  // aviso: fonte pendente (estimativa_propria com PENDENTE)
  for (const cena of cenas) {
    const id = cena?.id ?? 'cena?';
    const fd = cena?.fonteDoDado;
    if (fd && fd.tipo === 'estimativa_propria' && String(fd.descricao).includes('PENDENTE')) {
      avisos.push({ cenaId: id, campo: 'fonteDoDado', mensagem: 'fonte de dado pendente de confirmação humana' });
    }
  }

  // schema validation (cobre fonteDoDado obrigatório etc)
  try {
    validarContrato(contrato);
  } catch (e) {
    erros.push({ mensagem: `schema inválido: ${String(e).split('\n')[0]}` });
  }

  return { ok: erros.length === 0, erros, avisos };
}

export function relatar(contrato: unknown): string {
  const res = lintContrato(contrato);
  if (res.ok) {
    if (res.avisos.length > 0) {
      return 'COMPLIANCE OK\nAVISOS:\n' + res.avisos.map((a) => `  - ${a.cenaId ? `cena '${a.cenaId}' ` : ''}${a.campo ? `${a.campo}: ` : ''}${a.mensagem}`).join('\n');
    }
    return 'COMPLIANCE OK';
  }
  return 'COMPLIANCE FALHOU:\n' + res.erros.map((e) => `  - ${e.cenaId ? `cena '${e.cenaId}' ` : ''}${e.campo ? `${e.campo}: ` : ''}${e.mensagem}`).join('\n');
}

// CLI
if (require.main === module) {
  // carrega piloto via validar-piloto logic
  const fs = require('fs');
  const path = require('path');
  const extrasPath = path.resolve(__dirname, '../../pilotos/01_balanca.extras.json');
  const extras = fs.existsSync(extrasPath) ? JSON.parse(fs.readFileSync(extrasPath, 'utf8')) : {};
  const cenas = (raw as any).cenas.map((c: any) => {
    const ex = extras[c.id] || {};
    return {
      id: c.id,
      widget: c.tipo,
      valencia: ex.valencia || 'neutral',
      energia: ex.energia || 'clinical',
      palavraGatilho: ex.palavraGatilho || 'PALAVRA',
      conclusao: ex.conclusao || 'CONCLUSAO TESTE',
      dados: c.dados,
      fonteDoDado: { tipo: 'estimativa_propria', descricao: 'PENDENTE: confirmar origem do dado com o responsável pelo produto' },
      takeSegmento: { arquivo: c.takeArquivo || 'pilotos/01_balanca/takes/01_gancho.mp4', inicioSeg: c.inicioSeg, duracaoSeg: c.duracaoSeg },
    };
  });
  const contrato = {
    meta: { produto: (raw as any).titulo || 'Piloto', motor: (raw as any).motor, arquetipo: 'TECH_SPEC', fps: 30, duracaoSegundos: (raw as any).duracaoSegundos },
    cenas,
  };
  const out = relatar(contrato);
  console.log(out);
  if (!out.startsWith('COMPLIANCE OK')) process.exit(1);
}
