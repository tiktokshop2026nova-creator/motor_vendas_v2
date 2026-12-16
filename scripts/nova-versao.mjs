import {branchExists, ensureClean, fail, git, tagExists} from './registro-lib.mjs';

const [produto, versaoBase, versaoNova, extra] = process.argv.slice(2);
if (!produto || !versaoBase || !versaoNova || extra) {
  fail('uso: npm run nova-versao <produto> <versao_base> <versao_nova>');
}
const nameRe = /^[A-Za-z0-9._-]+$/;
if (!nameRe.test(produto) || !nameRe.test(versaoBase) || !nameRe.test(versaoNova)) {
  fail('produto e versões devem conter apenas letras, números, ponto, hífen ou underscore.');
}

ensureClean();

const tagBase = `post/${produto}/${versaoBase}`;
const branchNew = `exp/${produto}/${versaoNova}`;
if (!tagExists(tagBase)) fail(`tag ${tagBase} não existe.`);
if (branchExists(branchNew)) fail(`branch ${branchNew} já existe.`);

try {
  git(['switch', '-c', branchNew, tagBase]);
} catch (error) {
  fail(`não foi possível criar a branch ${branchNew} a partir de ${tagBase}: ${String(error.message || error).trim()}`);
}

console.log(`branch atual: ${git(['branch', '--show-current'])}`);
console.log(`tag de origem: ${tagBase}`);
console.log('Faça UMA mudança, rode verificar e registrar, e volte à base atual com git switch master');
