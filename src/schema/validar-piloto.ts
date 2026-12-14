import { validarContrato } from './schema';
import raw from '../../pilotos/01_balanca.json';

// Adapter mínimo: converte o JSON antigo para o contrato novo
const extras: Record<string, { valencia: string; energia: string; palavraGatilho: string; conclusao: string }> = {};
try {
  const fs = require('fs');
  const path = require('path');
  const extrasRaw = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../pilotos/01_balanca.extras.json'), 'utf8'));
  Object.assign(extras, extrasRaw);
} catch {
  // sem extras, continua
}

const cenas = (raw as { cenas: any[] }).cenas.map((c) => {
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
    takeSegmento: {
      arquivo: c.takeArquivo || 'pilotos/01_balanca/takes/01_gancho.mp4',
      inicioSeg: c.inicioSeg,
      duracaoSeg: c.duracaoSeg,
    },
  };
});

const contrato = {
  meta: {
    produto: (raw as any).titulo || 'Piloto',
    motor: (raw as any).motor,
    arquetipo: 'TECH_SPEC',
    fps: 30,
    duracaoSegundos: (raw as any).duracaoSegundos,
  },
  cenas,
};

try {
  validarContrato(contrato);
  console.log('PILOTO_OK');
} catch (e) {
  console.error(String(e));
  process.exit(1);
}
