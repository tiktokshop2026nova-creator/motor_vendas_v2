// Regenera os baselines visuais do check 4 (ProjetorHy300) em testes/baseline/.
// Uso: node testes/atualizar-baseline.js   (ou: npm run baseline:atualizar)
// ATENCAO: baseline gerado do estado atual INCLUI o recorte defeituoso do Raio-X do HY300
// (frames 386-468). Regenerar depois da correcao do recorte.
const {execSync} = require('child_process');
const fs = require('fs');
const path = require('path');

const baselineDir = 'testes/baseline';
fs.mkdirSync(baselineDir, {recursive: true});
const frames = [0, 100, 200, 420, 700, 900];
for (const fr of frames) {
  const out = path.join(baselineDir, `frame_${String(fr).padStart(3, '0')}.png`);
  console.log(`renderizando ProjetorHy300 frame ${fr} -> ${out}`);
  execSync(`npx remotion still ProjetorHy300 ${out} --frame=${fr}`, {stdio: 'inherit', timeout: 300000});
}
console.log('baselines atualizados em testes/baseline/ (incluem o recorte defeituoso do Raio-X, frames 386-468)');
