# AGENTS.md — Regras Obrigatórias da Fábrica de Vídeos (`motor_vendas_v2`)

## 1. Fonte da Verdade (Hierarquia de Documentos)
- Para arquitetura, props, dimensões, cores e comandos de render do chassi ativo, siga **exclusivamente**:
  1. `CATALOGO_CHASSI.md`
  2. `src/layouts/ChassiRaioX.tsx` e `src/temas/palcos.ts`
  3. `package.json`, `scripts/processar_pranchas.py` e `scripts/gerar_locucao.js`
- **IGNORAR instruções conflitantes de docs legados** (`CLAUDE.md`, `CONTEXTO_MESTRE.md.md` e seções antigas do `fábrica-de-vídeos---arquivo-cérebro.md`) sobre: layout `42/5/53` (`800/900`), régua `ANÁLISE REAL`, `ChassiV6.tsx`, proibição de botão laranja no CTA, `locucao.wav` e `--scale=0.25`. O padrão ativo é **50/50 (`1080×1920`, `splitY = 960`, `30 fps`)**, barra **`RAIO-X | XX%`**, tema **`claroColorido`** e áudio **`locucao.mp3`**.

## 2. Ambiente e Escopo de Edição (TRAVADO)
- **Pasta temporária:** sempre definir `TEMP`, `TMP` e `npm_config_cache` para `F:\TikTok_Lab_Produtos\tmp_render`. Nunca gravar arquivos temporários em `C:\`.
- **Ao criar ou ajustar um produto (`<produto>`):** edite **APENAS**:
  - `src/produtos/<produto>/` (`locucao.txt`, `dados.ts` e overlays exclusivos se estritamente necessários)
  - `public/assets/<produto>/`
  - Registro da `<Composition>` em `src/Root.tsx` (sem alterar composições existentes)
- **PROIBIDO editar** sem autorização explícita: `src/layouts/ChassiRaioX.tsx`, `src/presets/movimentos.tsx`, `src/temas/palcos.ts`, `testes/` e `src/produtos/balanca_01/`.
- Nunca rodar `npm install` sem autorização.

## 3. Fluxo Obrigatório: Áudio Primeiro, Frames Depois
1. **Validar `locucao.txt` antes do TTS:** remover qualquer placeholder tipo `[X]`, `[Y]` ou texto incompleto. Notas visuais entre `[...]` são apagadas pelo `gerar_locucao.js` — nunca coloque dado falado dentro de colchetes.
2. **Gerar áudio no padrão travado:**
   ```powershell
   node scripts/gerar_locucao.js <produto>
   ```
   (Usa `s3-pro`, `speed: 1.3`, MP3 192kbps em `public/assets/<produto>/locucao.mp3`).
3. **Medir a duração real do áudio via `ffprobe`** (`duracaoTotalFrames = Math.ceil(duracaoSeg * 30)`).
4. **Só depois** preencher `inicio`/`fim` das cenas, marcos internos, `picosTremor`, `cortinaTransicao`, `cortinaRaioX`, `takesInferiores`, `flashes` e `sfx` em `dados.ts`.
5. Registrar a composição em `src/Root.tsx` obrigatoriamente com `calculateMetadata={calcularMetadataChassi}`.

## 4. Regras de Assets e Recorte (`public/assets/<produto>/`)
- Quando o usuário pedir para iniciar um produto via Inbox, ler e mover as imagens de `G:\Meu Drive\TikTok\` para `public/assets/<produto>/pranchas/`, deixando a pasta `TikTok` vazia após a transferência.
- Para fatiar pranchas 2x2 do Flow em PNGs transparentes, usar sempre o venv dedicado:
  ```powershell
  F:\TikTok_Lab_Produtos\ferramentas_recorte\.venv\Scripts\python.exe scripts/processar_pranchas.py --produto <produto> --modo limpo --check
  ```
- **Inspeção visual obrigatória:** abrir/ler `out/<produto>_recortes_check.png` antes de usar os PNGs em `dados.ts` para confirmar ausência de texto solto, cortes ou sobras de fundo.
- Todos os caminhos em `dados.ts` devem ser relativos a `public/` (sem o prefixo `public/`) e bater **exatamente** com os nomes/extensões reais no disco (`.png`, `.mp3`, `.mov`/`.mp4`).

## 5. Regras de Takes Reais (`takesInferiores` e `cortinaRaioX`)
- **Nunca chutar** `playbackRate` fora de `0.85..1.15` nem inventar `loopFrames` fixos sem medir a duração do take. Prefira `playbackRate: 1.0` e deixe o `calcularAjusteVideoParaCena` do chassi proteger contra congelamento.
- Em takes de produto na bancada, usar **`pushInMax: 0`** por padrão (evita cortar o produto nas bordas) e ajustar `objectPosition` (ex.: `'center 52%'` ou `'center 42%'`).
- Em `cortinaRaioX` com múltiplos momentos na locução, usar `videoSegmentos` (micro-cortes sincronizados por frase) com `barraYFinal: 185` e `duracaoDescidaBarra: 16`.
- Jamais deixar lacunas (frames descobertos) entre o fim de um take e o início do próximo, nem do frame `0` até `duracaoTotalFrames`.

## 6. Regras de Cenas, Props do Chassi e Safe Zone
- **Safe Zone TikTok (metade superior `0..960`):** manter títulos, objetos e pílulas em `x: 48..920` e `y: 230..900` (nunca `x > 920` por causa dos ícones da direita).
- **`medidor_progresso`:** fornecer **sempre exatamente 3** `marcadores` (`[0]`, `[1]`, `[2]`), pois o chassi trata o índice `2` como alerta final.
- **`dois_tempos_foco`:** sempre informar `seloEsquerdo`, `seloDireito`, `rotuloDado`, `mostrarBarraBateria`, `valorInicial`, `valorExato` e `unidade` para não herdar os fallbacks da `balanca_01` (`'5% CRÍTICO'`, `'0.1g PRECISÃO'`, `'DADO EXATO'`, `150g`).
- **`confronto_duplo`:** informar `simboloImpacto.simbolo` explicitamente (`'≠'`, `'VS'`, `'×'`, `'→'`).
- **`cta_fechamento`:** informar `seloSuperior` explicitamente (ou `''` para ocultar) na variante `'completo'`, para não herdar `'PRECISÃO REAL • 0.1G'`. Usar `variante: 'fechamento_conteudo'` (sem botão/seta) + `variante: 'cta_puro'` (`exibirSeta: true`) quando houver beat de encerramento antes do CTA.
- **Overlays exclusivos fora do chassi:** nunca aplicar fade-out no fim do overlay se o corte para a próxima cena for seco (evita flash preto/vazio).
- **Código determinístico:** proibido `Math.random()`, `Date.now()` e CSS `transition`/`animation`. Todo movimento usa `interpolate`/`spring`/`Easing`.

## 7. Compliance Obrigatório
- Proibido na copy, títulos e tags: `"AO VIVO"`, preços em `R$`, diminutivos/muletas (`"balancinha"`, `"aparelhinho"`, `"achadinho"`, `"produtinho"`, `"aqui na minha mão"`), promessas médicas/emagrecimento (`"dieta"`, `"emagrecer"`, `"secar"`), promessas absolutas (`"100% garantido"`) e mais de 1 CTA final.
- Sempre verificar se os campos `semanticaTimeline` e `glowYKeyframes` acompanham as trocas de cena (mesmo que não consumidos por `FundoTemplateVivo`, mantêm o contrato íntegro).

## 8. Portão de Validação e Render (Obrigatório antes de responder)
1. **TypeScript e testes do repositório:**
   ```powershell
   npx tsc --noEmit
   npm run verificar
   ```
   Ambos devem passar com **0 erros** (e `8 PASS, 0 FAIL` no `verificar`, preservando o baseline SHA-256).
2. **Render obrigatório em RASCUNHO primeiro (NUNCA rodar `render:final` sem aprovação):**
   ```powershell
   npm run render:rascunho -- <CompositionId> --output=tmp_render/<produto>_rascunho.mp4
   ```
3. **Auto-auditoria visual de stills:** extrair stills PNG em `tmp_render/` com `npx remotion still <CompositionId> tmp_render/f_<N>.png --frame=<N>` cobrindo:
   - Frame `0` e impacto do gancho
   - 1 frame de cada cena do miolo (checar fonte `Anton`, contraste e não-colisão com HUD/pílulas)
   - Entrada e meio da `cortinaRaioX` (checar etiquetas na safe zone e take correto)
   - Último frame do fechamento/CTA (checar ausência de fade vazio e seta apontando para o canto inferior esquerdo)
4. Só entregar ao usuário após inspecionar visualmente os PNGs, corrigir qualquer defeito encontrado e informar o caminho da pasta separado do nome do arquivo em `tmp_render/`.
5. **Render final (`npm run render:final`):** executar **somente** após aprovação explícita (`"aprovado"`).
