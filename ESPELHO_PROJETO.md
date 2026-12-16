# ESPELHO_PROJETO

> **O que é isto:** raio-x literal do estado atual do repositório `motor_vendas_v2`, para handoff imediato a outra IA (ex.: Antigravity) ou a um computador novo.
> **Snapshot:** 2026-12-16 · branch `efeito-kanada-snap` · HEAD `d4c8db0` (merge de `fix-registro-exp`) · working tree com alterações não commitadas (ver §9).
> **Regra de manutenção:** este documento é um retrato. Se código e documento divergirem, o código vence; regenere o espelho quando o chassi, o `Root.tsx` ou os scripts mudarem.

---

## 0. INÍCIO RÁPIDO PARA IA FRIA (LEIA ANTES DE TOCAR NO CÓDIGO)

**Regra de ouro:** o código real + `AGENTS.md` + `CATALOGO_CHASSI.md` vencem qualquer documento legado.

**Padrão ativo obrigatório:**
- Layout **50/50**: `1080x1920`, `splitY = 960`, **30 fps** (`CHASSI_DIMENSOES` em `src/layouts/ChassiRaioX.tsx:54-65`).
- Safe zone do topo: **`x: 48..920`** e **`y: 270..900`**.
- Tema **`claroColorido`** (default do chassi e das composições).
- Barra divisória **`RAIO-X | XX%`**.
- Áudio em `public/assets/<produto>/locucao.mp3`, gerado por `scripts/gerar_locucao.js` (**`s3-pro`**, speed **1.3**).

**PROIBIDO / LEGADO (não copiar):**
`src/RootLab.tsx` · `src/nova-direcao/` · `src/compositions/` · `src/_legacy/` · `CLAUDE.md` · `docs/legado/CONTEXTO_MESTRE.md.md` · layout `42/5/53` (`800/900`) · `ANÁLISE REAL` · `locucao.wav` · `--scale=0.25`.

**Blindagem v1.3 — 4 furos técnicos fechados:**

1. **`npm run verificar` (16 checks)** agora inclui `validar:sync` (`testes/sync.test.ts`) e um check estático de safe zone em `src/produtos/` (`x > 920` / `y < 270` literais: **falha** em produto novo, **`WARN`** em `balanca_01`/`projetor_hy300`, legado aprovado no baseline). Ainda **não** valida locução correta, JSON/beats, tamanho de texto/ícone nem coordenadas calculadas — conferência manual de stills e vídeo continua obrigatória (§10.1).
2. **`scripts/gerar_locucao.js` aplica automaticamente o respiro inicial de `167 ms`** (`adelay=167:all=1`) no áudio final, depois do corte de silêncios e também no caminho de fallback (AGENTS.md §3), sem passo manual.
3. **`AGENTS.md` aponta para `docs/legado/MAPA_CODIGO.md`** (não existe `MAPA_CODIGO.md` na raiz).
4. **`.github/workflows/render.yml` roda `npm run verificar`** imediatamente antes do `npx remotion render` (continua sem postagem automática: só sobe artefato por 7 dias).

**Ainda em aberto:**
5. A branch **`efeito-kanada-snap`** tem alterações não commitadas de **`aviao_drone_02`/`03`** misturadas com o lab (`src/lab/`, `docs/efeitos/`) — **não commitar tudo junto**.

**Ambiente (PowerShell) antes de qualquer comando:**
```powershell
$env:TEMP = 'F:\TikTok_Lab_Produtos\tmp_render'
$env:TMP = 'F:\TikTok_Lab_Produtos\tmp_render'
$env:npm_config_cache = 'F:\TikTok_Lab_Produtos\tmp_render'
```

---

## 1. Governança e Ordem de Leitura

### 1.1 Hierarquia normativa
`AGENTS.md` (92 linhas) é o contrato de trabalho. Para o chassi ativo, a ordem de leitura é:

1. `CATALOGO_CHASSI.md` — props, dimensões, cores, comandos do chassi.
2. `src/layouts/ChassiRaioX.tsx` (5.962 linhas) e `src/temas/palcos.ts` — o código real.
3. `package.json`, `scripts/processar_pranchas.py` e `scripts/gerar_locucao.js` — comandos e pipeline.

Antes de abrir o chassi, leia o índice em **`docs/legado/MAPA_CODIGO.md`** (não existe `MAPA_CODIGO.md` na raiz; o `AGENTS.md` §1 já aponta para esse caminho desde a blindagem v1.3).

### 1.2 O que ignorar
Documentos legados que ainda contêm instruções conflitantes: `CLAUDE.md`, `docs/legado/CONTEXTO_MESTRE.md.md`, `fábrica-de-vídeos---arquivo-cérebro.md` e seções antigas de `docs/legado/DIRETRIZES_ORQUESTRACAO.md.txt`. Eles podem falar de layout `42/5/53` (`800/900`), régua `ANÁLISE REAL`, `ChassiV6.tsx`, proibição de botão laranja no CTA, `locucao.wav` ou `--scale=0.25` — nada disso é o padrão ativo.

`RELATORIO_AUDITORIA.md` e `PROGRESSO.md` são retratos de auditoria/andamento: úteis como contexto, **não normativos**.

### 1.3 MAPA_CODIGO pode estar defasado
O mapa é útil, mas os números de linha e alguns fatos envelheceram. Evidência literal deste snapshot:

| MAPA_CODIGO diz | Estado real agora |
| --- | --- |
| `src/Root.tsx` tem 344 linhas | 85 linhas |
| `testes/verify.js` tem 160 linhas | 188 linhas |
| `scripts/novo-produto.mjs` **não existe** | existe, 165 linhas (`npm run novo-produto`) |
| `src/layouts/ChassiRaioX.tsx` 5.901/5.958 linhas | 5.962 linhas |

### 1.4 Regra de conflito
Se um doc disser uma coisa e o código outra: **o código vence** (§1.1). Não “corrija” o código para bater com doc legado. Se o doc ativo (`AGENTS.md`/`CATALOGO_CHASSI.md`) estiver errado, isso é decisão do dono do projeto, não da IA.

---

## 2. Stack, Versões e Comandos Reais

### 2.1 Stack (`package.json`)
| Item | Valor |
| --- | --- |
| Nome | `motor_vendas` 1.0.0 |
| Runtime | Node `>= 20` |
| Módulo | `"type": "commonjs"` |
| Remotion | `remotion` / `@remotion/cli` / `@remotion/renderer` / `@remotion/google-fonts` **4.0.549** |
| Mídia | `mediabunny` **1.66.0** (lê duração real dos takes) |
| Validação | `zod` **^4.6.7** |
| Dev | `tsx` **^4.23.15** |
| TS | `strict: true`, `noEmit: true`, `jsx: react-jsx`, `moduleResolution: Bundler`; `include: ["src", "remotion.config.ts"]` |

`remotion.config.ts`: `publicDir = 'public'`, formato de frame `jpeg`, `overwriteOutput = true`.

### 2.2 Comandos (`package.json`)
```powershell
npm run verificar          # node testes/verify.js  (portão principal)
npm test                   # alias de verificar
npm run validar:schema     # npx tsx testes/schema.test.ts
npm run validar:piloto     # npx tsx src/schema/validar-piloto.ts
npm run validar:sync       # npx tsx testes/sync.test.ts  (roda no verificar, check 15)
npm run baseline:atualizar # node testes/atualizar-baseline.js
npm run locucao            # node scripts/gerar_locucao.js
npm run novo-produto       # node scripts/novo-produto.mjs
npm run registrar          # node scripts/registrar.mjs
npm run nova-versao        # node scripts/nova-versao.mjs
npm run ver-video          # node scripts/ver-video.mjs
npm run baixar:sfx         # node scripts/baixar-sfx.mjs --banco
npm run render:rascunho    # verificar + remotion render --scale=0.35 --crf=32 -> tmp_render/rascunho.mp4
npm run render:final      # verificar + remotion render -> out/final.mp4
```

### 2.3 Comandos diretos usados no dia a dia
```powershell
node scripts/gerar_locucao.js <produto> [--speed=1.3] [--forcar] [--takes=N] [--escolher=N]
npx remotion studio
npx remotion still <CompositionId> F:\TikTok_Lab_Produtos\tmp_render\f_<N>.png --frame=<N>
npx remotion render <CompositionId> --output=out/<produto>_previa.mp4
```

### 2.4 O que existe no disco e não está no `package.json`
`scripts/` contém ainda `baixar-sfx.mjs`, `extrair-padrao-v1.py`, `gerar_locucao_30s.py`, `gerar-ativo-cf.mjs`, `gerar-ativo.mjs`, `processar_pranchas.py`, `recortar-branco.py`, `recortar-folha-frames.py`, `registro-lib.mjs`, `tempo_morto_v6.py`, `ver-video.mjs`. Nem todo script é esteira oficial: a esteira travada é a descrita no `AGENTS.md`.

---

## 3. Mapa de Pastas: Ativo vs Legado

### 3.1 Ativo (usar como referência)
| Caminho | Papel |
| --- | --- |
| `AGENTS.md` | Regras obrigatórias da fábrica |
| `CATALOGO_CHASSI.md` | Contrato oficial do chassi |
| `src/index.ts` | Entrypoint Remotion → `src/Root.tsx` |
| `src/Root.tsx` | Registro único das composições ativas (85 linhas) |
| `src/layouts/ChassiRaioX.tsx` | Chassi 50/50 (5.962 linhas) |
| `src/temas/palcos.ts` | Paletas dos 3 temas |
| `src/tokens/` | `palcoTema.ts`, `motion.ts`, `semantic.ts` |
| `src/presets/movimentos.tsx` | Presets de entrada/movimento |
| `src/presets/` | `textoCinetico.tsx`, `transicoes.tsx`, `destaqueProduto.tsx`, `PainelTecnico.tsx`, `shared.ts`, `shotcraft/`, `shotcraft_bayram/` |
| `src/produtos/` | `balanca_01/`, `projetor_hy300/`, `aviao_drone_01/`, `aviao_drone_02/`, `aviao_drone_03/` |
| `public/assets/<produto>/` | Locução, pranchas, takes e recortes do produto |
| `scripts/` | TTS, recorte de pranchas, scaffold, registro |
| `testes/` | `verify.js` (16 checks, com `validar:sync` e safe zone estática), `verificar-producao.ts`, `schema.test.ts`, `sync.test.ts`, `baseline/` |
| `docs/legado/MAPA_CODIGO.md` | Índice do chassi (pode estar defasado); caminho apontado pelo `AGENTS.md` |
| `out/` | Único destino oficial de vídeos renderizados e relatórios |
| `registro/` | Registro de versões publicadas (hoje só `.gitkeep`) |

### 3.2 Legado / não usar como base
| Caminho | Conteúdo |
| --- | --- |
| `src/RootLab.tsx` (357 linhas) | Lab legado; entrypoint `src/index.lab.ts` |
| `src/index.lab.ts` | Entrypoint do lab |
| `src/_legacy/` | `MotorVendasV2.tsx`, `MotorVendasV5.tsx`, `MotorVendasV6.tsx`, `schema-types.ts`, `TemplateBase5050.tsx` |
| `src/nova-direcao/` | Experimentos antigos (ex.: `BalancaCompleta33s.tsx`, `Ritmo35s.tsx`) |
| `src/compositions/` | Composições antigas fora do chassi |
| `src/lab/` (untracked) | Lab atual em trabalho na branch — não é referência de produto |
| `docs/efeitos/` (untracked) | Notas de efeitos em trabalho |
| `CLAUDE.md`, `docs/legado/CONTEXTO_MESTRE.md.md`, `fábrica-de-vídeos---arquivo-cérebro.md` | Documentos legados com instruções conflitantes |

### 3.3 Pastas de apoio
`assets/`, `briefings/`, `pilotos/`, `ref/`, `referencias/`, `renders/`, `sfx/`, `storyboards/`, `out/`, `tmp_render/`. Mídia (`*.mp4`, `*.mp3`, `*.mov`, `*.wav`) é ignorada pelo git, exceto os assets explicitamente liberados do `projetor_hy300` e `public/sfx_banco/*.mp3`.

---

## 4. Ponto de Entrada e Registro de Composições

### 4.1 Entrada
`src/index.ts`:
```ts
import {registerRoot} from 'remotion';
import {RemotionRoot} from './Root';
registerRoot(RemotionRoot);
```

### 4.2 `src/Root.tsx` (snapshot desta branch)
Constantes: `FPS = 30`, `WIDTH = 1080`, `HEIGHT = 1920`.

| `id` | `component` | Produto (`defaultProps.config`) | `calculateMetadata` |
| --- | --- | --- | --- |
| `ChassiBalancaV1` | `ChassiRaioX` | `PRODUTO_BALANCA` (`src/produtos/balanca.ts`) | `calcularMetadataChassi` |
| `Balanca01` | `Balanca01Composicao` | `PRODUTO_BALANCA_01` | `calcularMetadataChassi` |
| `ProjetorHy300` | `ProjetorHy300Composicao` | `PRODUTO_PROJETOR_HY300` | `calcularMetadataChassi` |
| `AviaoDrone01` | `AviaoDrone01Composicao` | `PRODUTO_AVIAO_DRONE_01` | `calcularMetadataChassi` |
| `AviaoDrone02` | `ChassiRaioX` | `PRODUTO_AVIAO_DRONE_02` | `calcularMetadataChassi` |
| `AviaoDrone03` | `ChassiRaioX` | `PRODUTO_AVIAO_DRONE_03` | `calcularMetadataChassi` |

Todas usam `defaultProps={{config, palcoTema: 'claroColorido'}}`.

### 4.3 Regras para registrar produto novo
- Produto novo **só** em `src/Root.tsx`, sempre pelo chassi: `component={ChassiRaioX}` + `calculateMetadata={calcularMetadataChassi}`.
- Nunca alterar composições existentes.
- Preferir `npm run novo-produto <nome>` (cria `src/produtos/<nome>/dados.ts` com TODOs, `locucao.txt`, `public/assets/<nome>/.gitkeep` e registra a `<Composition>` no `Root.tsx`). O script **nunca sobrescreve** nada existente: aborta se a pasta/produto/`id` já existir.
- Nome válido do produto: `^[a-z0-9_]+$`.
- `src/RootLab.tsx` e as pastas de teste **não servem de referência** para produto novo.

---

## 5. ChassiRaioX: Contrato, Dimensões e Temas

### 5.1 Dimensões literais (`src/layouts/ChassiRaioX.tsx:54-65`)
```ts
export const CHASSI_DIMENSOES = {
  largura: 1080,
  altura: 1920,
  splitY: 960,
  fpsPadrao: 30,
  safeZoneTopo: {yMin: 270, yMax: 900, xMin: 48, xMax: 920},
} as const;
```
Caixa PNG padrão: `700 × 430` (`CHASSI_CAIXA_PNG_PADRAO`), `objectFit: 'contain'`.
Playback de take: `CHASSI_PLAYBACK_RATE_MIN = 0.85` e `MAX = 1.15`.

### 5.2 Props do componente
```ts
type ChassiRaioXProps = {
  config: ProdutoVideoConfig;
  palcoTema?: 'claro' | 'escuro' | 'claroColorido'; // sobrescreve config.palcoTema
  efeitoAbertura?: 'nenhum' | 'tremor_impacto';       // sobrescreve config.efeitoAbertura
};
```

### 5.3 `ProdutoVideoConfig` — campos obrigatórios
`id`, `nomeProduto`, `duracaoTotalFrames`, `picosTremor`, `semanticaTimeline`, `glowYKeyframes`, `cenas`, `takesInferiores`, `flashes`, `sfx`.
Opcionais: `palcoTema`, `efeitoAbertura`, `audio`, `audioVolume`, `fps`, `cortinaTransicao`, `cortinaRaioX`, `ticksDisplay`.

`calcularMetadataChassi` (chassi:1121) e `sincronizarCenasComAudio` (chassi:998) ajustam a duração real quando há áudio, e recalculam `inicio`/`fim` sequencialmente se as cenas tiverem `audioSrc`/`audioDuracaoSeg`.

### 5.4 Sete tipos de cena
`gancho_display` · `objeto_mira` · `medidor_progresso` · `confronto_duplo` · `semana_acumulo` · `dois_tempos_foco` · `cta_fechamento`.
O detalhe de cada prop está no `CATALOGO_CHASSI.md` §2.

### 5.5 Metade inferior e cortina Raio-X
`TakeInferiorSegmento`: `inicio`, `fim`, `tipo: 'imagem' | 'video'`, `src`, `objectPosition`, `pushInMax?`, `startFrom?`, `endAt?`, `playbackRate?` (clamp 0.85–1.15), `loopFrames?`, `duracaoRealSeg?`.

`CortinaRaioXConfig`: `inicio`, `fim`, `duracaoSubida?` (10), `duracaoDescida?` (10), `barraYFinal?`, `duracaoDescidaBarra?` (22), `videoSrc`, `videoLoopFrames?`, `videoObjectPosition?`, `videoStartFrom?`, `videoEndAt?`, `videoPlaybackRate?`, `videoDuracaoRealSeg?`, `videoSegmentos?`, `etiquetas[]`, `seloSuperior?`.

### 5.6 Temas
`PalcoTema = 'claro' | 'escuro' | 'claroColorido'`; **default `claroColorido`**.
- `claroColorido`: fundo claro `#F5F4F0` no `palco_claro`; gancho escuro com névoa ciano/azul; CTA `#121417 → #0C1018` com botão `#FF6A00`.
- `claro` e `escuro`: mudam tipografia, mira, rótulos e placa de vidro; no `palco_claro` o fundo renderizado continua `FundoTemplateVivo variante="claro"` (`#F5F4F0`), por decisão de implementação.
- `cta_escuro` renderiza `PalcoGanchoEscuro` (névoa + grade 3D + brasas), não o gradiente simples do tema.

### 5.7 Barra e assinatura
`BarraRaioXGlobal` (chassi:4774) desenha a divisória e a cápsula central com os textos literais `RAIO-X`, `|` e `<pct>%` (chassi:4877-4880). A barra progride de 0% a 100% da duração efetiva. `CtaSetaOverlay` (chassi:5368) desenha a seta do CTA; no carrinho do TikTok Shop o destino é `(96, 1635)` e na variante `'completo'` `(150, 1500)`.

---

## 6. Pipeline de Produto Novo (passo a passo)

### Passo 0 — ambiente
Definir `TEMP`, `TMP` e `npm_config_cache` em `F:\TikTok_Lab_Produtos\tmp_render`. **Não rodar `npm install` sem autorização.**

### Passo 1 — scaffold
```powershell
npm run novo-produto <nome>
```
Cria `src/produtos/<nome>/dados.ts` (todos os textos `TODO`, números `0`), `src/produtos/<nome>/locucao.txt` (`[X] TODO...`), `public/assets/<nome>/.gitkeep` e registra `id="<PascalCase>"` em `src/Root.tsx` com `ChassiRaioX` + `calcularMetadataChassi`.

### Passo 2 — escrever a locução
Em `src/produtos/<nome>/locucao.txt`:
- Remover placeholders `[X]`, `[Y]`, `TODO` e texto incompleto.
- Notas visuais entre `[...]` são **apagadas** pelo TTS: nunca colocar dado falado dentro de colchetes.
- Validar antes de gerar áudio.

### Passo 3 — gerar o áudio
```powershell
node scripts/gerar_locucao.js <produto>
```
- Texto: `src/produtos/<produto>/locucao.txt` (fallback `public/assets/<produto>/locucao.txt`) ou `--texto "..."`.
- Modelo **`s3-pro`** travado no header HTTP `model`; speed padrão **1.3**; saída **MP3 192 kbps, 44100 Hz, mono** em `public/assets/<produto>/locucao.mp3`.
- O script corta silêncios > 0,25 s mantendo 0,18 s, corta o silêncio inicial > 0,05 s e **aplica automaticamente o respiro inicial de `167 ms`** (`adelay=167:all=1`) ao final, inclusive no caminho de fallback.
- `--forcar` sobrescreve com backup em `locucao_anterior_<data>.mp3`; sem `--forcar` ele se recusa a sobrescrever.
- `--takes=N` gera `takes/locucao_v1..vN.mp3`; `--escolher=N` copia o take escolhido.

### Passo 4 — medir o áudio real e mapear timestamps
Obrigatório antes de escrever frames:
```powershell
ffprobe -v error -show_entries format=duration -of csv=p=0 public/assets/<produto>/locucao.mp3
```
- `duracaoTotalFrames = Math.ceil(duracaoSeg * 30)`.
- Cortar cada cena **apenas após o fim completo da frase** correspondente; mapear falas e pausas no áudio oficial.
- Se gerar WAV aparado, aplicar o respiro inicial de **~150–170 ms** (ex.: `167 ms` = 5 frames, `adelay=167:all=1`, preservando `pcm_s16le`, 44100 Hz, mono), mantendo a entrada visual da Cena 01 no frame `0`. O `locucao.mp3` gerado pelo script já sai com os `167 ms`.
- Nunca estimar frames “no olho”.

### Passo 5 — assets
- Imagens do Inbox: mover de `G:\Meu Drive\TikTok\` para `public/assets/<produto>/pranchas/` e deixar a pasta `TikTok` vazia.
- Fatiar pranchas 2x2 do Flow com o venv dedicado:
```powershell
F:\TikTok_Lab_Produtos\ferramentas_recorte\.venv\Scripts\python.exe scripts/processar_pranchas.py --produto <produto> --modo limpo --check
```
- **Inspeção visual obrigatória** de `out/<produto>_recortes_check.png` antes de usar os PNGs (texto solto, cortes, fundo residual).
- Caminhos no `dados.ts` são relativos a `public/` (sem o prefixo `public/`) e devem bater exatamente com nome/extensão no disco.

### Passo 6 — takes
- Inventariar todos os takes: `out/takes_mapa_visual.jpg` e `out/takes_inventario.txt`.
- Mapear cada take à cena cuja fala corresponde ao que o vídeo mostra; documentar `startFrom`/`endAt`.
- Cortar trechos mortos (lente escura, pausa, troca de cena).

### Passo 7 — preencher `dados.ts`
Preencher `inicio`/`fim` das cenas, marcos internos, `picosTremor`, `cortinaTransicao`, `cortinaRaioX`, `takesInferiores`, `flashes`, `sfx`, `semanticaTimeline` e `glowYKeyframes`. Remover todos os `TODO`.

### Passo 8 — validar
```powershell
npx tsc --noEmit
npm run verificar
```
Ambos com **0 erros** / **0 FAIL**.

### Passo 9 — auditar stills e prévia
Extrair stills em `F:\TikTok_Lab_Produtos\tmp_render\`:
```powershell
npx remotion still <CompositionId> F:\TikTok_Lab_Produtos\tmp_render\f_<N>.png --frame=<N>
```
Cobrir: frame `0` + impacto do gancho; 1 frame de cada cena do miolo; entrada e meio da `cortinaRaioX`; último frame do fechamento/CTA (sem fade vazio; seta nascendo abaixo do botão, ponta 100% visível acima da barra `RAIO-X`, apontando para o canto inferior esquerdo).

### Passo 10 — render
Prévia **em `out/`** (regra do `AGENTS.md` §8.2) e render final **somente após “aprovado”**.

---

## 7. Regras de Assets, Takes e Sincronia de Áudio

### 7.1 Áudio primeiro
1. Validar `locucao.txt`.
2. Gerar `locucao.mp3`.
3. Medir duração e timestamps reais.
4. Só então preencher frames.
5. Registrar a composição com `calculateMetadata={calcularMetadataChassi}`.

### 7.2 Takes reais
- `playbackRate` **nunca** fora de `0.85..1.15`; preferir `1.0` e deixar `calcularAjusteVideoParaCena` proteger contra congelamento.
- Em take de produto na bancada: `pushInMax: 0` por padrão; ajustar `objectPosition` (ex.: `'center 52%'`, `'center 42%'`).
- Nunca inventar `loopFrames` fixo sem medir o take.
- Em `cortinaRaioX` com múltiplos momentos, usar `videoSegmentos` (micro-cortes por frase), `barraYFinal: 185` e `duracaoDescidaBarra: 16`.
- **Sem lacunas**: cobrir do frame `0` até `duracaoTotalFrames`, sem frames descobertos entre takes.
- Continuidade sem loop: se o mesmo take cobre duas cenas, avançar `startFrom` (ou `continuo: true`) em vez de reiniciar.

### 7.3 Mapeamento semântico
Proibido concatenar takes em ordem cega. Cada take precisa estar na cena cuja fala corresponde ao que aparece no vídeo. Trechos de prova (giro, projeção, tela cheia) não podem queimar antes da frase correspondente.

### 7.4 Raio-X
Todo vídeo do canal deve ter **1–2 ativações reais** do modo Raio-X (barra sobe, tela cheia com grade técnica e scanner, volta ao 50/50), sincronizadas à frase de prova. É proibido entregar vídeo 100% estático em 50/50. O chassi aceita **uma** `cortinaRaioX` por config; momentos adicionais exigem overlay exclusivo em `src/produtos/<produto>/`, sem editar o chassi nem a `balanca_01`.

### 7.5 Gancho único e troca sincronizada
O take do gancho (Cena 01) nunca se repete: a Cena 02 corta para a melhor prova visual. Cortes da metade inferior acompanham as viradas do topo.

---

## 8. Compliance e Assinatura Visual

### 8.1 Copy proibida
Em copy, títulos e tags: `"AO VIVO"`, preços em `R$`, diminutivos/muletas (`"balancinha"`, `"aparelhinho"`, `"achadinho"`, `"produtinho"`, `"aqui na minha mão"`), promessas médicas/emagrecimento (`"dieta"`, `"emagrecer"`, `"secar"`), promessas absolutas (`"100% garantido"`) e **mais de 1 CTA final**.

### 8.2 Código determinístico
Proibido `Math.random()`, `Date.now()` e CSS `transition`/`animation`. Todo movimento usa `interpolate`, `spring` ou `Easing`.

### 8.3 Safe zone
Na metade superior (`0..960`), títulos, objetos e pílulas em `x: 48..920` e `y: 270..900`. Nunca `x > 920` (ícones da direita do TikTok). O código em `CHASSI_DIMENSOES` é a fonte. O check 16 do `verificar` varre literais `x > 920` / `y < 270` em `src/produtos/` (falha em produto novo, `WARN` no legado aprovado); coordenadas calculadas em runtime continuam fora do alcance do check.

### 8.4 Assinatura visual
- Fonte de impacto `Anton` (`CHASSI_FONT_ANTON`), texto de apoio `Inter`.
- Contraste alto, sem colisão com HUD/pílulas.
- Overlay exclusivo com corte seco **não** leva fade-out no fim.
- `semanticaTimeline` e `glowYKeyframes` acompanham as trocas de cena (mesmo que `FundoTemplateVivo` não os consuma hoje), para manter o contrato íntegro.

### 8.5 Props que não podem herdar fallback da balança
- `medidor_progresso`: **exatamente 3** `marcadores` (`[0]`, `[1]`, `[2]`; o índice 2 é o alerta final).
- `dois_tempos_foco`: informar `seloEsquerdo`, `seloDireito`, `rotuloDado`, `mostrarBarraBateria`, `valorInicial`, `valorExato`, `unidade`.
- `confronto_duplo`: informar `simboloImpacto.simbolo` (`'≠'`, `'VS'`, `'×'`, `'→'`).
- `cta_fechamento`: informar `seloSuperior` (ou `''`) na variante `'completo'`; usar `'fechamento_conteudo'` + `'cta_puro'` (`exibirSeta: true`) quando houver beat de encerramento antes do CTA.

---

## 9. Testes, Git, Registro de Versões e Render (CI)

### 9.1 Portão de validação
```powershell
npx tsc --noEmit
npm run verificar
```
`npm run verificar` executa `node testes/verify.js` (16 checks; detalhe na §10).

### 9.2 Baseline visual
O check visual renderiza `ProjetorHy300` nos frames `[0, 100, 200, 386, 420, 466, 700, 900]` e compara SHA-256 com `testes/baseline/frame_XXX.png`. Mudança visual intencional exige:
```powershell
npm run baseline:atualizar
```
e revisão dos PNGs em `out/depois-verificar/`.

### 9.3 Git (snapshot)
- Branch atual: **`efeito-kanada-snap`**.
- HEAD: `d4c8db0 Merge branch 'fix-registro-exp'`.
- Branches locais: `blindagem-verificar`, `corrige-raiox-docs`, `efeito-kanada-snap`, `estado-antes-blindagem`, `fix-registro-exp`, `master`, `registro-versoes`.
- Working tree:
```text
 M src/Root.tsx
 M src/RootLab.tsx
?? docs/efeitos/
?? public/assets/aviao_drone_02/
?? public/assets/aviao_drone_03/
?? src/lab/
?? src/produtos/aviao_drone_02/
?? src/produtos/aviao_drone_03/
```
- **Não** commitar tudo junto: `aviao_drone_02/03` é trabalho de produto; `src/lab/` e `docs/efeitos/` são trabalho de efeito/lab; `Root.tsx` e `RootLab.tsx` misturam registros dos dois.
- **Não** mudar de branch para “limpar” o estado sem ordem explícita.

### 9.4 Registro de versões
- Todo vídeo aprovado para postagem é registrado antes de publicar:
```powershell
npm run registrar <produto> <versao> --mudanca "texto curto" [--pai <versao>] [--pacote]
```
- Tags seguem `post/<produto>/<versao>`; o registro fica no CSV/commit da `master`.
- Em branch `exp/*`, o comando fotografa o `HEAD`, commita o registro na `master` e restaura a branch atual.
- Melhoria de retenção parte da tag do vídeo postado:
```powershell
npm run nova-versao <produto> <versao_base> <versao_nova>
```
Cria a branch `exp/<produto>/<versao_nova>` a partir de `post/<produto>/<versao_base>`.
- O agente nunca promove `exp/*` para `master` nem altera a base `fabrica-*` sem ordem explícita do dono.
- Regras de retenção em `REGRAS_RETENCAO.md`: o áudio real (duração e respiro de 167 ms) prevalece sobre “blocos de 2-3 s”.

### 9.5 Render e aprovação
- **Nunca** rodar render final sem aprovação explícita (`"aprovado"`).
- Regra ativa do `AGENTS.md` §8.2: **todo** vídeo, prévia ou final, sai em `F:\TikTok_Lab_Produtos\motor_vendas_v2\out\`.
- Observação literal: o script `render:rascunho` do `package.json` ainda grava em `tmp_render/rascunho.mp4` (`--scale=0.35 --crf=32`), o que conflita com a regra de `out/`. Para cumprir o `AGENTS.md`, passe `--output=out/<produto>_previa.mp4`.
- `render:final` grava `out/final.mp4` por padrão; use `--output=out/<produto>_final.mp4`.

### 9.6 CI (`.github/workflows/render.yml`)
- Gatilho: **apenas `workflow_dispatch`** (manual), com inputs `composicao` (default `ProjetorHy300`) e `arquivo_saida` (default `video_final.mp4`).
- Passos: checkout → Node 20 → `npm ci` → `npx remotion browser ensure` → `mkdir -p out` → **`npm run verificar`** → `npx remotion render src/index.ts <composicao> out/<arquivo>` → `actions/upload-artifact@v4` (retenção 7 dias).
- **Roda `npm run verificar`** imediatamente antes do render (blindagem v1.3).
- **Não** publica no TikTok nem em nenhuma plataforma; só entrega artefato.

---

## 10. Cobertura Real do `npm run verificar`

`testes/verify.js` roda 16 checks e sai com código 1 se algum falhar (`WARN` não quebra). A ordem no arquivo é: 1, 2, 3, 5, 6, 7, 8, 9–14, 15, 16 e, por último, 4 (visual). Estado atual: **15 PASS, 1 WARN, 0 FAIL**.

| # | Check | O que prova de fato |
| --- | --- | --- |
| 1 | `tsc --noEmit` | Tipos do projeto compilam sem erro |
| 2 | `schema tests` | Contrato `MotorSpec` (`src/schema/schema.ts`) valida um caso bom e rejeita casos ruins |
| 3 | `validar:piloto` | `pilotos/01_balanca.json` + extras passam no contrato e imprimem `PILOTO_OK` |
| 4 | `visual ProjetorHy300 (SHA256)` | Frames `0,100,200,386,420,466,700,900` do `ProjetorHy300` batem pixel a pixel com `testes/baseline/` |
| 5 | `safe-zones folha` | `src/safe-zones.ts` não tem `import`, `export ... from` nem `require` |
| 6 | `nomes exportados duplicados` | Não há dois exports com o mesmo nome em `src/` (ignora `_legacy`, aliases e re-exports) |
| 7 | `proibidos (AO VIVO)` | Nenhum `.ts/.tsx` em `src/` contém “AO VIVO” (ignora `_legacy` e `compliance`) |
| 8 | `compliance` | Roda `src/compliance/lint.ts` e exige `COMPLIANCE OK` |
| 9 | `producao-a` | Cada composição do `Root.tsx` usa `calcularMetadataChassi` e renderiza `<ChassiRaioX>` (direto ou via componente) |
| 10 | `producao-b` | Nenhum `<Composition>` fora de `src/Root.tsx` e `src/RootLab.tsx` |
| 11 | `producao-c` | `locucao.txt` dos produtos não tem `[...]` nem `TODO` |
| 12 | `producao-d` | Todo asset referenciado no config (`.png/.jpg/.mp3/.wav/.mov/.mp4/.webm`) existe em `public/` |
| 13 | `producao-e` | Cenas sem lacuna/sobreposição, primeira em `0`, última ≤ `duracaoTotalFrames` (exceto a lacuna documentada da `balanca_01`, que vira WARN) |
| 14 | `producao-f` | `id`/`nomeProduto`/`duracaoTotalFrames`/`cenas` preenchidos e nenhum `TODO`/string vazia no config (campos vazios permitidos: `seloSuperior`, `linha2Prefixo`, `subtitulo`, `titulo`) |
| 15 | `validar:sync` | `testes/sync.test.ts` contra `pilotos/01_balanca_timestamps.json`: normalização, conversão palavra→frame, gatilhos, blocos de karaokê e resolução de eventos |
| 16 | `safe-zone estática` | Literais `x > 920` ou `y < 270` em `src/produtos/`: **falha** em produto novo; **`WARN`** em `balanca_01`/`projetor_hy300` (legado aprovado no baseline) |

### 10.1 O que o `verificar` NÃO cobre (conferência manual obrigatória)

1. **Locução correta** — o check 11 só rejeita colchetes/`TODO`; nada compara o texto de `locucao.txt` com o áudio, nem valida pronúncia, corte de frase ou se a locução corresponde ao produto.
2. **JSON/beats** — não valida `dados.ts` contra um schema de beats, `semanticaTimeline`/`glowYKeyframes`, `picosTremor`, `flashes`, `sfx`, `ticksDisplay`, nem se os frames caem nas pausas reais do áudio.
3. **Tamanho de texto** — não mede `fontSize`, número de linhas, overflow ou colisão com HUD/pílulas.
4. **Tamanho de ícone/objeto** — não mede `tamanho`, `tamanhoAnel`, `largura`, `altura`, nem se o PNG recortado está no enquadramento certo.
5. **Coordenadas da safe zone (parcial)** — o check 16 só acusa literais `x > 920` / `y < 270` em `src/produtos/`; coordenadas calculadas, valores entre `270..900` mal posicionados e o `src/safe-zones.ts` legado não são comparados com `CHASSI_DIMENSOES.safeZoneTopo`.

### 10.2 Lacunas adicionais observadas literalmente
- **`src/safe-zones.ts` ainda contém a geometria legada** `PALCO_STAGE_HEIGHT = 800`, `TEMPLATE_UPPER_HEIGHT = 800`, `TEMPLATE_LOWER_TOP = 900` (layout 42/5/53), embora `STAGE_BLOCK_HEIGHT = 960`. O `verificar` não acusa isso.
- **Sincronia áudio ↔ frames** não é testada: `calcularMetadataChassi`/`sincronizarCenasComAudio` só agem em runtime/render.
- **Continuidade de `takesInferiores`** (lacunas, sobreposição, frame 0 até o fim) não é checada; só `cenas` é (check 13).
- **Raio-X obrigatório (1–2 ativações)** não é checado.
- **Seta do CTA** (ponta visível acima da barra) não é checada.
- **Mapa semântico de takes / inventário de pranchas** não é checado.
- **Baseline visual cobre só `ProjetorHy300`**; os demais produtos não têm regressão visual.
- **Compliance roda sobre o piloto**, não sobre os `dados.ts` dos produtos: `src/compliance/lint.ts` importa `pilotos/01_balanca.json` e aplica `MINUTOS_BANIDOS`, `AO VIVO`, `R$`, `calloutPin` e >1 CTA ao contrato do piloto.
- **`npm run validar:sync`** agora faz parte do `verificar` (check 15), mas só cobre o motor de sync contra o piloto da balança; não valida os frames reais dos `dados.ts`.
- **Render real** só acontece no check 4, e só do `ProjetorHy300`; um erro que só aparece em vídeo (áudio dessincronizado, take congelado, transição quebrada) passa pelo `verificar`.

### 10.3 Checklist manual mínimo antes de entregar
- [ ] Assisti à prévia inteira (áudio + vídeo juntos).
- [ ] Stills do frame 0, do impacto do gancho e de cada cena do miolo.
- [ ] Entrada e meio da `cortinaRaioX` (etiquetas dentro da safe zone, take correto).
- [ ] Último frame do fechamento/CTA (sem fade vazio, seta com ponta visível acima da barra).
- [ ] `locucao.txt` sem placeholders e sem dado falado entre colchetes.
- [ ] `dados.ts` sem `TODO` e com todos os campos de texto numéricos coerentes.
- [ ] Nenhuma lacuna nos takes inferiores.
- [ ] 1–2 Raio-X reais, sincronizados com a frase de prova.
- [ ] `npx tsc --noEmit` e `npm run verificar` verdes.
- [ ] Vídeos e stills nos diretórios corretos (`out/` e `F:\TikTok_Lab_Produtos\tmp_render\`).

---

## Anexo A — Checklist de handoff para outra IA/computador

- [ ] Ler `AGENTS.md` (92 linhas) e `CATALOGO_CHASSI.md`.
- [ ] Confirmar branch e `git status` antes de editar; não commitar trabalho alheio.
- [ ] Configurar `TEMP`/`TMP`/`npm_config_cache` em `F:\TikTok_Lab_Produtos\tmp_render`.
- [ ] `node_modules` presente? Se não, pedir autorização antes de `npm install`.
- [ ] Confirmar `.env` com `TTS_PROVIDER=fish_audio`, `FISH_AUDIO_API_KEY`, `FISH_AUDIO_VOICE_ID` (nunca imprimir chaves).
- [ ] Abrir `docs/legado/MAPA_CODIGO.md` antes de mexer no chassi, lembrando que os números de linha podem estar defasados.
- [ ] Escopo de edição: `src/produtos/<produto>/`, `public/assets/<produto>/` e o registro em `src/Root.tsx`. Não editar `ChassiRaioX.tsx`, `src/presets/movimentos.tsx`, `src/temas/palcos.ts`, `testes/` nem `src/produtos/balanca_01/` sem autorização explícita.
- [ ] Áudio primeiro, frames depois.
- [ ] Validar com `npx tsc --noEmit` + `npm run verificar` + stills + prévia.
- [ ] Render final só depois de “aprovado”.
