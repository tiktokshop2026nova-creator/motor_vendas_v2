# AGENTS.md — Regras Obrigatórias da Fábrica de Vídeos (`motor_vendas_v2`)

## 1. Fonte da Verdade (Hierarquia de Documentos)
- Para arquitetura, props, dimensões, cores e comandos de render do chassi ativo, siga **exclusivamente**:
  1. `CATALOGO_CHASSI.md`
  2. `src/layouts/ChassiRaioX.tsx` e `src/temas/palcos.ts`
  3. `package.json`, `scripts/processar_pranchas.py` e `scripts/gerar_locucao.js`
- **IGNORAR instruções conflitantes de docs legados** (`CLAUDE.md`, `CONTEXTO_MESTRE.md.md` e seções antigas do `fábrica-de-vídeos---arquivo-cérebro.md`) sobre: layout `42/5/53` (`800/900`), régua `ANÁLISE REAL`, `ChassiV6.tsx`, proibição de botão laranja no CTA, `locucao.wav` e `--scale=0.25`. O padrão ativo é **50/50 (`1080×1920`, `splitY = 960`, `30 fps`)**, barra **`RAIO-X | XX%`**, tema **`claroColorido`** e áudio **`locucao.mp3`**.
- **ANTES de abrir ou editar `src/layouts/ChassiRaioX.tsx` (arquivo grande; os números de linha do mapa podem estar defasados), leia `docs/legado/MAPA_CODIGO.md`** — índice escaneável dos blocos (constantes de escala, renderizadores, barra/scanner Raio-X, metade inferior/takes e pílulas).
- `docs/legado/MAPA_CODIGO.md` também mapeia os arquivos principais e aponta `verify.js` (`testes/`) e `scripts/novo-produto.mjs` — **existente desde a blindagem**: `npm run novo-produto <nome>` cria o scaffold (template TODO) e registra em `src/Root.tsx`; não altere o chassi sem antes consultar esse mapa.

## 2. Ambiente e Escopo de Edição (TRAVADO)
- **Pasta temporária:** sempre definir `TEMP`, `TMP` e `npm_config_cache` para `F:\TikTok_Lab_Produtos\tmp_render`. Nunca gravar arquivos temporários em `C:\`.
- **Ao criar ou ajustar um produto (`<produto>`):** edite **APENAS**:
  - `src/produtos/<produto>/` (`locucao.txt`, `dados.ts` e overlays exclusivos se estritamente necessários)
  - `public/assets/<produto>/`
  - Registro da `<Composition>` em `src/Root.tsx` (sem alterar composições existentes)
- **Produto novo só em `src/Root.tsx` e sempre pelo chassi** (`ChassiRaioX` + `calculateMetadata={calcularMetadataChassi}`): `src/RootLab.tsx` (lab legado, entry `src/index.lab.ts`) e as pastas de teste (`src/nova-direcao/`, `src/compositions/` etc.) **não servem de referência** para produtos novos.
- **PROIBIDO editar** sem autorização explícita: `src/layouts/ChassiRaioX.tsx`, `src/presets/movimentos.tsx`, `src/temas/palcos.ts`, `testes/` e `src/produtos/balanca_01/`.
- Nunca rodar `npm install` sem autorização.

## 3. Fluxo Obrigatório: Áudio Primeiro, Frames Depois
1. **Validar `locucao.txt` antes do TTS:** remover qualquer placeholder tipo `[X]`, `[Y]` ou texto incompleto. Notas visuais entre `[...]` são apagadas pelo `gerar_locucao.js` — nunca coloque dado falado dentro de colchetes.
2. **Gerar áudio no padrão travado:**
   ```powershell
   node scripts/gerar_locucao.js <produto>
   ```
   (Usa `s3-pro`, `speed: 1.3`, MP3 192kbps em `public/assets/<produto>/locucao.mp3`).
3. **Medir a duração real e mapear timestamps reais do áudio oficial (`.wav`/`.mp3`) antes de criar `dados.ts`:**
   - **Respiro inicial obrigatório em WAV aparado:** manter **~150–170 ms** (ex.: `167 ms` / 5 frames a 30 fps via `adelay=167:all=1` no FFmpeg, preservando `pcm_s16le`, 44100 Hz, mono) de silêncio limpo no início de qualquer WAV aparado para evitar que players/feed do TikTok engulam a primeira sílaba da locução (mantendo a entrada visual da Cena 01 no frame `0`).
   - **Sincronia obrigatória pelo áudio real:** NUNCA estimar frames de corte no olhômetro; antes de criar qualquer `dados.ts`, mapear os timestamps reais das falas e pausas no arquivo de áudio oficial (`.wav`/`.mp3`) (`duracaoTotalFrames = Math.ceil(duracaoSeg * 30)` e corte de cada cena apenas após o término completo da frase correspondente).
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
- **Safe Zone TikTok (metade superior `0..960`):** manter títulos, objetos e pílulas em `x: 48..920` e `y: 270..900` (nunca `x > 920` por causa dos ícones da direita) — valores de `CHASSI_DIMENSOES.safeZoneTopo` no código, iguais ao `CATALOGO_CHASSI.md`.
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
   Ambos devem passar com **0 erros** (`0 FAIL` em todos os checks do `verificar` — 14 PASS no estado pós-blindagem, incluindo os checks de produção a–f e o visual SHA-256 do `ProjetorHy300`).
2. **Render de vídeo (prévia ou final) exclusivo em `F:\TikTok_Lab_Produtos\motor_vendas_v2\out\`:**
   - Todo vídeo renderizado (prévia ou final) deve ser salvo **exclusivamente** em `F:\TikTok_Lab_Produtos\motor_vendas_v2\out\` (ex.: `--output=out/<produto>_previa.mp4` e `--output=out/<produto>_final.mp4`). NUNCA rodar `render:final` sem aprovação explícita.
3. **Auto-auditoria visual de stills:** extrair stills PNG em `F:\TikTok_Lab_Produtos\tmp_render\` com `npx remotion still <CompositionId> F:\TikTok_Lab_Produtos\tmp_render\f_<N>.png --frame=<N>` cobrindo:
   - Frame `0` e impacto do gancho
   - 1 frame de cada cena do miolo (checar fonte `Anton`, contraste e não-colisão com HUD/pílulas)
   - Entrada e meio da `cortinaRaioX` (checar etiquetas na safe zone e take correto)
   - Último frame do fechamento/CTA (checar ausência de fade vazio e seta nascendo abaixo do botão CTA com ponta 100% visível acima da barra `RAIO-X`, apontando para o canto inferior esquerdo)
4. **Caminhos absolutos no relatório final:** em todo relatório final, informar **SEMPRE** o caminho absoluto completo no Windows (`F:\TikTok_Lab_Produtos\motor_vendas_v2\...` ou `F:\TikTok_Lab_Produtos\tmp_render\...`) de todos os arquivos criados, alterados ou renderizados, só entregando ao usuário após inspecionar visualmente os PNGs e corrigir qualquer defeito encontrado.
5. **Render final (`npm run render:final`):** executar **somente** após aprovação explícita (`"aprovado"`).

## 9. Assinatura Visual e Mapeamento Semântico (REGRAS PERMANENTES)
9.1. **RAIO-X OBRIGATÓRIO:** Todo vídeo do canal deve conter **1 a 2 ativações reais** do modo Raio-X (a barra divisória `• RAIO-X` sobe/varre a tela para exibir a prova real do produto em **tela cheia**, com grade técnica e feixe scanner, retornando ao 50/50 depois) nos momentos de maior impacto visual da locução. **É proibido entregar vídeo 100% estático em 50/50.** O efeito deve ser sincronizado à frase de prova — nunca ligado no olhômetro. Como o chassi aceita apenas uma `cortinaRaioX` por config, momentos adicionais devem ser implementados como overlays exclusivos dentro de `src/produtos/<produto>/`, sem alterar `ChassiRaioX.tsx` nem a `Balanca01`.
9.2. **MAPEAMENTO SEMÂNTICO DE TAKES:** É **proibido** concatenar takes da pasta `takes/` em ordem cega. Antes de editar qualquer `dados.ts`, o agente deve extrair 1–2 frames de cada take via FFmpeg (ou usar nomes de arquivo descritivos) e **mapear explicitamente cada take à cena cuja fala corresponde ao que acontece no vídeo**, documentando o intervalo de frames de origem (`startFrom`) usado em cada trecho. Takes com trechos mortos (lente escura/borrada, pausas, mudanças de cena) devem ser cortados com `startFrom`/`endAt`; nunca "queimar" um trecho de prova (giro, projeção, tela cheia) antes da frase correspondente.
9.3. **INVENTÁRIO POR PRANCHA:** Antes de montar 50/50, gerar `out/takes_mapa_visual.jpg` (e `out/takes_inventario.txt`) com TODOS os arquivos de `takes/` e mapear cada take gravado à cena da fala correspondente (proibido ignorar takes gravados).
9.4. **TROCA SINCRONIZADA E GANCHO ÚNICO:** Cortes da metade inferior acompanham as viradas do topo; o take do gancho (Cena 01) nunca se repete — a Cena 02 corta imediatamente para a melhor prova visual do produto.
9.5. **CONTINUIDADE SEM LOOP:** Se um mesmo take cobrir duas cenas seguidas ou reaparecer, avançar `startFrom` (ou usar `continuo: true`) para não reiniciar do zero.

## 10. Versões e testes
- Todo vídeo aprovado para postagem é registrado com `npm run registrar` antes de publicar.
- Ao rodar `npm run registrar` numa branch `exp/*` (ou outra que não seja a `master`), a tag fotografa o `HEAD` atual, o registro é commitado na `master` e a branch atual é restaurada.
- Toda melhoria de retenção parte da tag do vídeo postado usando `npm run nova-versao`, numa branch `exp/<produto>/<versao>`.
- O agente só propõe mudança de retenção com base em uma linha do registro com métricas preenchidas (mínimo ~200 views) e propõe UMA mudança por vez.
- O agente nunca promove uma branch `exp/*` para a `master` nem altera a base `fabrica-*` sem ordem explícita do dono.
