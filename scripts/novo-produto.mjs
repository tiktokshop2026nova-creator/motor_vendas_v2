// Scaffold de produto novo pelo chassi.
// Uso: npm run novo-produto <nome>   (nome: minusculas, numeros e underscore)
// Cria src/produtos/<nome>/dados.ts (TODO em todos os campos de texto) e locucao.txt,
// public/assets/<nome>/.gitkeep, e registra a composicao em src/Root.tsx com
// ChassiRaioX + calcularMetadataChassi. Nunca sobrescreve nada existente.
import * as fs from 'node:fs';
import * as path from 'node:path';
import {fileURLToPath} from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const nome = process.argv[2];

function falhar(msg) {
  console.error(`ERRO: ${msg}`);
  process.exit(1);
}

if (!nome) falhar('uso: npm run novo-produto <nome>');
if (!/^[a-z0-9_]+$/.test(nome)) {
  falhar(`nome invalido "${nome}": use apenas minusculas, numeros e underscore (ex.: meu_produto_01)`);
}

const pascal = nome
  .split('_')
  .filter(Boolean)
  .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
  .join('');
const upper = nome.toUpperCase();
const dirProduto = path.join(RAIZ, 'src', 'produtos', nome);
const dirAssets = path.join(RAIZ, 'public', 'assets', nome);
const rootPath = path.join(RAIZ, 'src', 'Root.tsx');
const rootTexto = fs.readFileSync(rootPath, 'utf8');

if (fs.existsSync(dirProduto)) falhar(`${path.relative(RAIZ, dirProduto)} ja existe; nada foi criado/sobrescrito`);
if (fs.existsSync(dirAssets)) falhar(`${path.relative(RAIZ, dirAssets)} ja existe; nada foi criado/sobrescrito`);
if (rootTexto.includes(`produtos/${nome}/`) || rootTexto.includes(`id="${pascal}"`)) {
  falhar(`Root.tsx ja referencia o produto "${nome}"; nada foi criado/sobrescrito`);
}
if (!rootTexto.includes('\n  </>\n);')) falhar('Root.tsx sem o fechamento esperado do fragmento; nada foi criado');

const dados = `import type {ProdutoVideoConfig} from '../../layouts/ChassiRaioX';

/**
 * ${nome} — TEMPLATE GERADO por \`npm run novo-produto ${nome}\`.
 * Todos os campos de texto estao com TODO e os numericos com 0: preencher a partir
 * da locucao real (audio primeiro, frames depois). Nao copiar tempos/valores de outros produtos.
 * Campos com uniao fechada no tipo (palcoTema, efeitoAbertura, palco, valencia, cor)
 * mantem o valor valido minimo neutro ate serem definidos.
 */
export const PRODUTO_${upper}: ProdutoVideoConfig = {
  id: 'TODO',
  nomeProduto: 'TODO',
  palcoTema: 'claroColorido',
  efeitoAbertura: 'nenhum',
  audio: 'TODO',
  audioVolume: 0,
  duracaoTotalFrames: 0,
  fps: 0,
  picosTremor: [0],
  cortinaTransicao: {
    inicio: 0,
    duracao: 0,
  },
  cortinaRaioX: {
    inicio: 0,
    fim: 0,
    videoSrc: 'TODO',
    etiquetas: [],
    seloSuperior: 'TODO',
  },
  semanticaTimeline: [
    {frame: 0, valencia: 'atencao'},
  ],
  glowYKeyframes: {
    frames: [0],
    valores: [0],
  },
  cenas: [
    {
      id: 'TODO',
      tipo: 'objeto_mira',
      inicio: 0,
      fim: 0,
      palco: 'gancho_escuro',
      titulo: {
        linha1: 'TODO',
        linha1Frame: 0,
        linha2Prefixo: 'TODO',
        linha2PrefixoFrame: 0,
        linha2Destaque: 'TODO',
        linha2DestaqueFrame: 0,
        fontSize: 0,
        top: 0,
      },
      objeto: {
        src: 'TODO',
        tamanho: 0,
        tamanhoAnel: 0,
        centroX: 0,
        centroY: 0,
        frameAbertura: 0,
      },
      mira: {
        frameEntrada: 0,
        frameHesitacao: 0,
        frameAlerta: 0,
      },
    },
  ],
  takesInferiores: [
    {inicio: 0, fim: 0, tipo: 'imagem', src: 'TODO', objectPosition: 'TODO', pushInMax: 0},
  ],
  flashes: [
    {inicio: 0, fim: 0, pico: 0, cor: 'branco'},
  ],
  sfx: [
    {frame: 0, duracao: 0, arquivo: 'TODO', volume: 0},
  ],
};
`;

const locucao = `[X] TODO: escreva a locução completa do produto ${nome} aqui (sem dados entre colchetes).\n`;

fs.mkdirSync(dirProduto);
fs.mkdirSync(dirAssets);
fs.writeFileSync(path.join(dirProduto, 'dados.ts'), dados, {flag: 'wx'});
fs.writeFileSync(path.join(dirProduto, 'locucao.txt'), locucao, {flag: 'wx'});
fs.writeFileSync(path.join(dirAssets, '.gitkeep'), '', {flag: 'wx'});

const importLinha = `import {PRODUTO_${upper}} from './produtos/${nome}/dados';`;
const linhasRoot = rootTexto.split('\n');
let ultimoImportProduto = -1;
linhasRoot.forEach((linha, i) => {
  if (linha.includes("from './produtos/")) ultimoImportProduto = i;
});
if (ultimoImportProduto < 0) falhar('Root.tsx sem import de produto para ancorar o novo import');
linhasRoot.splice(ultimoImportProduto + 1, 0, importLinha);
let rootNovo = linhasRoot.join('\n');

const bloco = `    <Composition
      id="${pascal}"
      component={ChassiRaioX}
      durationInFrames={PRODUTO_${upper}.duracaoTotalFrames}
      fps={PRODUTO_${upper}.fps ?? FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{config: PRODUTO_${upper}, palcoTema: 'claroColorido'}}
      calculateMetadata={calcularMetadataChassi}
    />
`;
rootNovo = rootNovo.replace('\n  </>\n);', `\n${bloco}  </>\n);`);
fs.writeFileSync(rootPath, rootNovo);

console.log(`OK produto "${nome}" criado:`);
console.log(`  src/produtos/${nome}/dados.ts`);
console.log(`  src/produtos/${nome}/locucao.txt`);
console.log(`  public/assets/${nome}/.gitkeep`);
console.log(`  registro em src/Root.tsx (id="${pascal}", ChassiRaioX + calcularMetadataChassi)`);
console.log('');
console.log('Proximos passos:');
console.log(`  1. Escreva a locução completa em src/produtos/${nome}/locucao.txt (sem placeholders/colchetes).`);
console.log(`  2. Gere o áudio: node scripts/gerar_locucao.js ${nome} (se ja existir um mp3, use --forcar)`);
console.log('  3. Meça a duração real do áudio e mapeie os timestamps antes de preencher os frames.');
console.log(`  4. Coloque os assets em public/assets/${nome}/ e preencha src/produtos/${nome}/dados.ts (remova todos os TODO).`);
console.log('  5. Rode npm run verificar ate passar sem erros.');
