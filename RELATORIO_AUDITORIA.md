# RELATORIO_AUDITORIA — motor_vendas_v2 (somente leitura)

- Data da auditoria: 2026-12-16. HEAD: `4fc3a7d0201a0da486a059bd9e22635156f994bf`.
- Árvore de trabalho já estava suja antes da auditoria (`git status` inicial e final iguais):
  `M scripts/gerar_locucao.js`, `M src/Root.tsx`, não rastreados `BIBLIOTECA_MOTION_CURADA.md`,
  `public/assets/aviao_drone_01/`, `src/produtos/aviao_drone_01/`. Tudo abaixo reflete a **árvore de trabalho**, não só o HEAD.
- Nenhum arquivo do projeto foi alterado por esta auditoria, exceto este relatório. `package-lock`/`tsc --noEmit` não geram saída; `npm run verificar` apaga/recria `out/depois-verificar/` e renderiza 5 stills (comportamento do próprio script, `testes/verify.js:133-157`).
- Segredos: o arquivo `.env` existe na raiz e está no `.gitignore:15`, mas **não foi lido**. Nenhum valor de chave/token apareceu nos arquivos lidos (o código só referencia nomes de variáveis, ver Q8/Q22). Onde um valor seria esperado, consta `[REDIGIDO]`.

Legenda: **SIM** = confirmado no código/evidência; **NÃO** = confirmado que não existe/não acontece; **PARCIAL** = existe em parte ou com ressalva.

---

## A. ESTRUTURA

### Q1. Árvore até 3 níveis — SIM (levantada)

Sem `node_modules/` e sem listar arquivos de mídia fora de `public/assets/` (exceção: nomes em `public/assets/`, conforme pedido). Raiz:

```
.env  .gitignore  AGENTS.md  BIBLIOTECA_MOTION_CURADA.md  CATALOGO_CHASSI.md  CLAUDE.md
CONTEXTO_MESTRE.md.md  DIRETRIZES_ORQUESTRACAO.md.txt  gen_tts.py  MAPA_CODIGO.md  package.json
package-lock.json  PROGRESSO.md  REGRAS_RETENCAO.md  remotion.config.ts  render_output.txt
render_template.cmd/.ps1  run_tsc.ps1  skills-lock.json  tsconfig.json  tsc_errors.txt  tsc_output.txt  tscheck.txt
.agents/skills/remotion-*/SKILL.md (+ subpastas agents/assets/techniques)
.claude/settings.local.json, .claude/skills/motion-design/SKILL.md
.github/workflows/render.yml
assets/ (vazia na listagem de 3 níveis)
briefings/{teste_balanca_6s.md, teste_ponte.md, teste_storyboard_balanca.md}
docs/CATALOGO_SHOTCRAFT.md
out/{baseline,depois-etapa1..3,depois-verificar,etapa1,gancho-v1,nova-direcao,stills,storyboard_v2/v3,teste_completo_33s,teste_frame02,teste_padrao_v1,teste-doodle,validacao_visual_hd}/ + takes_inventario.txt
pilotos/{01_balanca.json, 01_balanca_timestamps.json, 02_conjunto_moda.json, 03_esponja_cozinha.json, locucao_balanca_v2.txt}
public/assets/{aviao_drone_01, balanca, balanca_01, projetor_hy300}/, public/fonts/, public/nova-direcao/,
  public/pilotos/01_balanca/takes/, public/sfx/, public/sfx_banco/catalogo_sfx.json, public/storyboard_v3/, public/teste_padrao_v1/
ref/, referencias/padrao_v1/, renders/, sfx/, storyboards/balanca/, tmp_render/stills_hy300/
scripts/{baixar-sfx.mjs, extrair-padrao-v1.py, gerar-ativo.mjs, gerar-ativo-cf.mjs, gerar_locucao.js,
  gerar_locucao_30s.py, processar_pranchas.py, recortar-branco.py, recortar-folha-frames.py, tempo_morto_v6.py}
src/{BlocosMotores.tsx, doodle-tokens.ts, index.ts, motion-personality.tsx, motor-spec.ts, MotorVendas.tsx,
  presets_motores.ts, Root.tsx, safe-zones.ts, schema-types.ts, TesteDoodle.tsx, tokens.ts, types.ts,
  _legacy/, adapters/, audio/sync.ts, compliance/lint.ts, components/, compositions/, engine/, fase3/, fase4/,
  layouts/ChassiRaioX.tsx, nova-direcao/, presets/, produtos/, registry/, schema/, shell/Shell5050.tsx, temas/, tokens/}
testes/{schema.test.ts, sync.test.ts, verify.js, baseline/}
```

Observação factual: existem na raiz duas pastas com nome corrompido por encoding (`FÆTikTok_Lab_Produtosmotor_vendassrcaudio/`, `...srccomponents/`).

`public/assets/` — pastas e arquivos (nomes reais em disco):

- `aviao_drone_01/` (não rastreado): `aviao_drone_presente.json`, `botao_carrinho.png`, `folha_de_tempo_beats.md`, `locucao.mp3`, `locucao.txt`, `locucao_bruta.mp3`, `locucao_raw.mp3`, `prancha1_q1..q4.png`, `prancha2_q1..q4.png`, `produto_q1.png`, `produto_q2.png`; subpastas `entrada/`, `pranchas/`, `storyboards/`, `takes/`.
- `balanca/`: `bateria_vazia.png.png`, `calendario_semana.png.png`, `colher_cheia.png`, `colher_rasa.png`, `estudio_base.jpg`, `estudio_base.jpg.jpeg`, `medidor.png`, `mira_verde.png.png`, `olho.png`.
- `balanca_01/`: `bateria_vazia.png`, `calendario_semana.png`, `colher_cheia.png`, `colher_rasa.png`, `gancho.mov`, `locucao.mp3`, `locucao.wav`, `medidor_variacao.png`, `mira_verde.png`, `olho_medicao.png`, `prancha_01.png.jpg`, `prancha_02.png.jpg`, `take_01.mp4.mov`, `take_02.mp4.mov`, `takes/`.
- `projetor_hy300/`: `frame_09.png`, `frame_10.png`, `locucao.mp3`, `locucao_sem_pausa.wav`, `prancha1_q1..q4.png`, `prancha2_q1..q4.png`, `pranchas/{prancha_01.jpg, prancha_02.jpg, prancha_03.jpg}`, `takes/{copy_819F1822-…​.MOV, copy_AC448785-…​.MOV}`.

### Q2. Versões — PARCIAL

- Node da máquina: `v26.13.1`; npm `11.20.0`. Não há campo `engines` em `package.json:1-32`. O workflow `.github/workflows/render.yml` fixa Node 20 (`node-version: 20`).
- Pacotes remotion em `package.json:22-27`:

```json
"@remotion/cli": "^4.0.549",
"@remotion/google-fonts": "4.0.549",
"@remotion/renderer": "^4.0.549",
"remotion": "^4.0.549",
"zod": "^4.6.7"
```

- Lockfile versionado: **SIM**, `package-lock.json` está rastreado (`git ls-files package-lock.json`). No lock, os 4 pacotes resolvem exatamente `4.0.549`.
- "Todos na mesma versão exata sem `^`/`~`?" — **NÃO**: apenas `@remotion/google-fonts` está pinado exato; os demais usam `^4.0.549` (`package.json:23-26`). A versão resolvida hoje coincide (4.0.549), mas os ranges permitem divergir num `npm update`.
- Fato extra: `src/layouts/ChassiRaioX.tsx:2` importa `mediabunny`, que **não** está em `dependencies` do `package.json`; existe no lock apenas como transitivo (`"node_modules/mediabunny"` em `package-lock.json`).

## B. CHASSI

### Q3. Onde estão `ChassiRaioX` e `calcularMetadataChassi`; props e tipo completo — SIM

- `src/layouts/ChassiRaioX.tsx:5689`: `export const ChassiRaioX: React.FC<ChassiRaioXProps>`.
- `src/layouts/ChassiRaioX.tsx:1148`: `export const calcularMetadataChassi = async ({props}: {props: ChassiRaioXProps}) => …`.

Props do chassi (`ChassiRaioX.tsx:5625-5629`), trecho completo:

```tsx
export type ChassiRaioXProps = {
  config: ProdutoVideoConfig;
  palcoTema?: PalcoTema;
  efeitoAbertura?: 'nenhum' | 'tremor_impacto';
};
```

`ProdutoVideoConfig` completo (`ChassiRaioX.tsx:415-446`): `id`, `nomeProduto`, `palcoTema?`, `efeitoAbertura?`, `audio?`, `audioVolume?`, `duracaoTotalFrames`, `fps?`, `picosTremor`, `cortinaTransicao? {inicio,duracao}`, `cortinaRaioX?: CortinaRaioXConfig`, `semanticaTimeline`, `glowYKeyframes {frames,valores}`, `cenas: readonly CenaConfig[]`, `takesInferiores: readonly TakeInferiorSegmento[]`, `filtroTakesInferiores?`, `flashes`, `ticksDisplay? {frames,arquivo,duracao,volume}`, `sfx`. `CenaConfig` (`:374-385`) é união de 7 tipos — `gancho_display`, `objeto_mira`, `medidor_progresso`, `confronto_duplo`, `semana_acumulo`, `dois_tempos_foco`, `cta_fechamento` — mais `audioSrc?`/`audioDuracaoSeg?` opcionais por cena. `CortinaRaioXConfig` em `:396-413`; `TakeInferiorSegmento` em `:74-89`. O mesmo contrato está documentado em `CATALOGO_CHASSI.md:19-46`.

### Q4. Todas as composições usam `ChassiRaioX` + `calcularMetadataChassi`? — NÃO

Há 30 `<Composition>` em `src/Root.tsx`. Apenas **4** cumprem os dois requisitos:

| Composição (`src/Root.tsx`) | Componente | `calculateMetadata={calcularMetadataChassi}` |
|---|---|---|
| `ChassiBalancaV1` L316-325 | `ChassiRaioX` direto | SIM L324 |
| `Balanca01` L326-335 | `Balanca01Composicao` → renderiza `<ChassiRaioX {...props}/>` (`Balanca01Composicao.tsx:20`) | SIM L334 |
| `ProjetorHy300` L345-354 | `ProjetorHy300Composicao` → `<ChassiRaioX … config={configParaChassi}/>` (`ProjetorHy300Composicao.tsx:56`) | SIM L353 |
| `AviaoDrone01` L373-382 | `AviaoDrone01Composicao` → `<ChassiRaioX … config={configParaChassi}/>` (`AviaoDrone01Composicao.tsx:51`) | SIM L381 |

As outras 26 **NÃO** usam o chassi: `TesteDoodle` (L102), família `MotorVendas*` (L111-180; usa outro `compositionMetadata`, `Root.tsx:53-58`, que deriva duração de `duracaoSegundos` do MotorSpec), `MotorVendasNovaDirecao`, `MotorVendasComercial6s`, `MotorVendasDesignCheck`, `MotorVendasComercial35s`, `MotorVendasRitmo35s`, `MotorVendasStoryboardV2/V3`, `TesteFrame02Animado`, `BalancaCompleta33s`, `TestePadrao4Frames12s`, `TestePonte6s`, `TesteBalanca6s`, `TesteStoryboardBalanca8s/V5/V6`, `TemplateEditorialProva`, `ProjetorHy300Shotcraft` (L355-363), `ProjetorHy300Bayram` (L364-372) — nenhuma com `calcularMetadataChassi`.

### Q5. Layout 50/50 sem passar pelo chassi? — SIM

Exemplos em `src/` (fora de `ChassiRaioX.tsx`):

- `src/shell/Shell5050.tsx:21` — shell próprio (o comentário L19 diz estrutura legada 42/5/53); usado só por `src/_legacy/MotorVendasV2.tsx:22`.
- `src/nova-direcao/TesteStoryboardBalancaV5.tsx:27` `const SPLIT_Y = 960;` com metades próprias L1771/L1794; idem `TesteStoryboardBalancaV6.tsx:29`, L2351/L2407.
- `src/presets/PainelTecnico.tsx:1670` `alturaSuperiorSplit = 960` (metade superior parametrizável fora do chassi).
- As composições `nova-direcao/*`, `MotorVendas` (via `BlocosMotores`) e `ProjetorHy300Shotcraft`/`ProjetorHy300Bayram` renderizam palcos/frames próprios sem importar `ChassiRaioX` (registradas em `Root.tsx`, ver Q4).
- `src/safe-zones.ts:16-19` ainda define o template legado 800/100/900/1020.

Ressalva factual: os overlays de produto (`CenaHy300Overlay`, `AviaoDrone01Overlay`) desenham a metade superior fora do chassi, mas suas composições embrulham `ChassiRaioX` (Q4).

### Q6. Versão do chassi e commits desde `4fc3a7d` — PARCIAL

- Não há constante/tag de versão no código do chassi: busca por `VERSAO|VERSION` em `ChassiRaioX.tsx`/`temas/palcos.ts` não retorna constante. Versão aparece só em texto: `src/temas/palcos.ts:4` ("chassi-v1.0"), `CATALOGO_CHASSI.md:265` ("`ChassiRaioX.tsx` (v1.1)") e `src/produtos/projetor_hy300/dados.ts:4` ("ChassiRaioX v1.1").
- `HEAD` = `4fc3a7d…`, portanto `git log --oneline 4fc3a7d..HEAD -- src/layouts/ChassiRaioX.tsx src/temas/palcos.ts src/presets/movimentos.tsx src/tokens/palcoTema.ts` retorna **vazio: 0 commits** alteraram arquivos do chassi desde `4fc3a7d`. O commit anterior que mais recentemente tocou o arquivo é `690915f feat(projetor_hy300): fechamento 50/50, Raio-X, pilulas otimizadas e chassi v2`, seguido de `d5539c1 v1.1-chassi-desacoplado-e-tremor-opcional` (`git log --oneline -- src/layouts/ChassiRaioX.tsx`). Na árvore de trabalho, `ChassiRaioX.tsx` está sem modificações.

### Q7. Layout centralizado ou espalhado? — PARCIAL

Centralizado em parte:

- Dimensões/safe zone: `CHASSI_DIMENSOES` em `ChassiRaioX.tsx:54-65` (`largura 1080`, `altura 1920`, `splitY 960`, `fpsPadrao 30`, safe zone topo `x 48..920`, `y 270..900`). Fontes: `CHASSI_FONT_ANTON/INTER` `:50-51`. `CHASSI_CAIXA_PNG_PADRAO` (citado em `MAPA_CODIGO.md:30`).
- Cores/temas: `src/temas/palcos.ts` (`PALCOS_POR_TEMA` L304-640, `obterPalcosTema` L642) e, em duplicidade para o legado, `src/tokens/palcoTema.ts:91-286` (`PALCO_TEMAS`). Durações de movimento: presets em `src/presets/movimentos.tsx` (ex.: cortinas L1772/L1806).

Espalhado/divergente:

- `src/Root.tsx:49-51` redeclara `FPS/WIDTH/HEIGHT` próprios.
- `src/safe-zones.ts` (folha legada) tem outros valores: `PALCO_STAGE_HEIGHT=800` L5, template 800/900 L16-19, `SAFE_ZONE_TOPO top:211` L38-43 — divergentes de `CHASSI_DIMENSOES` e do `AGENTS.md:50` (y 230..900).
- Overlays redeclaram dimensões literais: `RaioXSegundoHy300Overlay.tsx:25` e `BrilhoTakesHy300.tsx:17` (`{largura:1080, altura:1920, splitY:960}`), `raioXHy300.ts:17-18`, altura 932 em `CenaHy300Overlay.tsx:401,953,1001`.
- Tamanho mínimo de texto: existe apenas para a cápsula da barra — `fontSizeMinPx: 30` (`palcos.ts:301`) aplicado com `Math.max(30, …)` em `ChassiRaioX.tsx:4847`. Não há constante global de fonte mínima (overlays usam 20/23/24px literais, ex.: `CenaHy300Overlay.tsx:827,860`, `PilulasInferioresHy300.tsx:85`).
- Defaults de tamanho por cena vivem nas interfaces/renderizadores do chassi (`CATALOGO_CHASSI.md:58-178` lista defaults como fontSize 82-118, top 222-270 etc.) e fallbacks hardcoded (`ChassiRaioX.tsx:3831,3847-3849,4517,4535`).

## C. LOCUÇÃO E ÁUDIO

### Q8. `scripts/gerar_locucao.js` (sem a chave) — SIM, com uma divergência factual

- Modelo: constante `MODELO_PADRAO = 's3-pro'` (`gerar_locucao.js:22`), enviada travada no header HTTP `model` (`:208`). Se `FISH_AUDIO_MODEL` no `.env` divergir, é ignorado com aviso (`:308-311`).
- Speed: `SPEED_PADRAO = 1.0` (`:23`); o padrão da esteira usa `args.speed` (`:353`), cujo default em `parseArgs` é `SPEED_PADRAO` (`:375`) ⇒ comando puro gera **speed 1.0**, salvo `--speed=1.3`. Isso **contradiz** `AGENTS.md:27` ("speed: 1.3" travado) e o próprio comentário `:351` ("speed 1.3"), que não corresponde ao valor da constante.
- Bitrate/formato: MP3 192kbps/44100Hz no payload limpo (`:183-185`) e no reencode (`codecsMp3` `:123`). `CONFIG_LIMPA` (`:27`) é definida/exportada, mas o corpo enviado é montado inline (`:180-190`), não a partir dela.
- Corte de silêncio: filtro (`:113-114`) `silenceremove=…start_threshold=-40dB:stop_duration=0.25:stop_threshold=-40dB:leave_silence=0.18`; fallback por detecção quando o ffmpeg não aceita `leave_silence` (`:110-114,128-154`): remove só o que excede 0.25s mantendo 0.18s (`:140`), e 0.05s no início (`:140`, ramo `ini===0`). Não há respiro inicial de 167ms neste script (o do HY300 é externo, ver Q11). A esteira aplica o corte sempre (`:357`); `--teste-limpo` não (`:239-262`).
- Saída: 1 take ⇒ `public/assets/<produto>/locucao.mp3` (`:358-362`); N takes ⇒ `takes/locucao_v1..vN.mp3`; `--escolher=N` copia para `locucao.mp3` (`:280-298`).
- Texto: lê `src/produtos/<produto>/locucao.txt` (fallback `public/assets/<produto>/locucao.txt`) (`:165-175`) e apaga tudo entre colchetes (`limparTextoDoRoteiro`, `:160-163`).
- Exige `ffmpeg`/`ffprobe` no PATH (`:102,124,129,152`) e Node 18+ com `fetch` (`:321`). Chave/voz/modelo vêm do `.env` por nome — `FISH_AUDIO_API_KEY`, `FISH_AUDIO_VOICE_ID`, `TTS_PROVIDER` (`:11,302-317`) — valores `[REDIGIDO]` (não lidos).

### Q9. Determinismo, cache, backup, `locucao_bruta.mp3` — NÃO (não determinístico; sem backup)

- Sem cache/hash/verificação prévia: não há cálculo de hash nem leitura do arquivo existente antes de gerar; o destino é escrito com `fs.writeFileSync` (`:362`) sobrescrevendo `locucao.mp3` sem backup. (Com `--takes>1` grava `locucao_vN.mp3` e só sobrescreve em `--escolher`, `:292-294`.)
- Sem garantia de determinismo: não há parâmetro `seed` no payload limpo (`:180-190`); no caminho não-limpo a temperatura varia por índice (`:198`), e há retry com backoff (`:212-236`). Nada no script garante bytes idênticos entre execuções.
- `locucao_bruta.mp3`: **NÃO versionado**. Existe em disco apenas como `public/assets/aviao_drone_01/locucao_bruta.mp3`, não rastreado (`git ls-files` vazio para o padrão) e ignorado por `.gitignore:5` (`*.mp3`). O `locucao.mp3` do `projetor_hy300` é exceção rastreada (`.gitignore:18-21`) e está versionado.

### Q10. Placeholders no `locucao.txt` do HY300 — NÃO há; validação automática NÃO

- `src/produtos/projetor_hy300/locucao.txt:1` é uma linha única, sem `[`, sem `[X]`/`[Y]` (arquivo lido integralmente).
- Não há validação que rejeite placeholders: `limparTextoDoRoteiro` (`gerar_locucao.js:161-163`) **remove silenciosamente** qualquer `[...]` (um `[X]` seria apagado, não sinalizado); o único erro é texto vazio após a limpeza (`:320`). `verificar`/compliance não leem `locucao.txt`.

## D. TEMPO E SINCRONIA

### Q11. Como `duracaoTotalFrames` é obtida — PARCIAL (hachurada no `dados.ts`, medida na composição)

- No `dados.ts` é literal digitado: `duracaoTotalFrames: 930` (`dados.ts:495`), com comentário de origem `0.982336s` via arquivo `locucao_sem_pausa.wav` (`dados.ts:4-5`; conferido por ffprobe nesta auditoria: **30.982336s** ⇒ `ceil(30.982336*30)=930`).
- Em tempo de composição, `calcularMetadataChassi` (`ChassiRaioX.tsx:1148-1181`) mede o áudio real com `obterDuracaoMidiaReal` (`:750-792`, via `mediabunny`/`UrlSource` sobre `staticFile`, com fallback para `<audio>` `:723-749`) e, se a diferença superar `TOLERANCIA_AUDIO_FRAMES = 4` (`:996`), substitui `durationInFrames` (`:1162-1169`); falha de leitura mantém o valor digitado silenciosamente (`:1171-1173`).
- `sincronizarCenasComAudio` (`:1002-1142`) então reescala proporcionalmente `cenas`/`takesInferiores`/`cortinaRaioX` por `fatorGlobal` quando há áudio global divergente (`:1020-1026`) — **mas não** reescala marcos internos das cenas, `picosTremor`, `flashes`, `sfx`, `cortinaTransicao` nem constantes de overlay. Não usa ffprobe em render (ffprobe só em `gerar_locucao.js:101-106`).
- Áudio configurado do HY300 é WAV: `audio: 'assets/projetor_hy300/locucao_sem_pausa.wav'` (`dados.ts:10`), e não há `audioSrc`/`audioDuracaoSeg` por cena neste produto.

### Q12. Cena/beat a beat do HY300 — todos os números são literais, salvo `startFrom` derivado

Fonte: `src/produtos/projetor_hy300/dados.ts`. Segundos = frames/30 (convenção `[inicio, fim)`, usada em `ChassiRaioX.tsx:5722` e `CenaHy300Overlay.tsx:929`).

Cenas (`cenas`, `dados.ts:190-486`):

| Cena | Frames | Segundos | Título (moldura) | Marcos internos literais |
|---|---|---|---|---|
| 01 `cena-01-caixa-sapato` (`objeto_mira`, gancho_escuro) | 0–73 | 0,00–2,43 | L199-204 | objeto abertura 0; mira 17/37/53 (L214-220) |
| 02 `cena-02-aposentou-tv` | 73–165 | 2,43–5,50 | L230-235 | objeto 75; mira 79/136/136 |
| 03 `cena-03-presa-parede` | 165–224 | 5,50–7,47 | L261-266 | objeto 167; mira 173/197/197 |
| 04 `cena-04-trava-pescoco` | 224–303 | 7,47–10,10 | L292-297 | objeto 226; mira 235/273/273 |
| 05 `cena-05-50-vs-130` | 303–470 | 10,10–15,67 | L323-328 | objeto 305; mira 323/427/427 |
| 06 `cena-06-gira-180` | 470–608 | 15,67–20,27 | L355-360 | objeto 472; mira 483/578/9999 |
| 07 `cena-07-corrige-sozinho` | 608–668 | 20,27–22,27 | L386-391 | objeto 610; mira 615/649/9999 |
| 08 `cena-08-apps-nativos` | 668–750 | 22,27–25,00 | L417-422 | objeto 670; mira 677/706/9999 |
| 09 `cena-09-tomada-wifi` | 750–843 | 25,00–28,10 | L448-453 | objeto 752; mira 763/823/9999 |
| 10 `cena-10-cta-carrinho` (`cta_fechamento`) | 843–930 | 28,10–31,00 | L480-484 | botão/seta nativos |

- `takesInferiores` (`dados.ts:558-698`), contíguos: 0–73 (T1 `startFrom:26`), 73–165 (`818`), 165–224 (`960`), 224–303 (`1080`), 303–470 (`START_FROM_HY300.cena05=405`), 470–550 (`0`), 550–608 (`240`), 608–668 (`298, continuo:true`), 668–750 (`1260`), 750–843 (`cena09=600`), 843–930 (`cena10=693, continuo:true`); todos `playbackRate: 1.0`, `pushInMax: 0`.
- `picosTremor: [0, 73, 310, 427, 843]` (`dados.ts:497`).
- `cortinaTransicao: {inicio: 68, duracao: 5}` (`dados.ts:498-501`).
- `cortinaRaioX` nativa: 385–470, subida/descida 10, `barraYFinal:185`, `duracaoDescidaBarra:16`, `videoSegmentos` 385–470 `startFrom` derivado (`dados.ts:508-536`). O 2º Raio-X (785–843) **não** está no `dados.ts`: é constante duplicada em `raioXHy300.ts:13-14` e renderizada pelo overlay.
- `flashes` (`dados.ts:699-705`): 0–2, 73–76, 303–306, 427–430, 843–846.
- `sfx` (`dados.ts:706-719`): 12 eventos nos frames 0, 68, 73, 165, 224, 303, 427, 470, 608, 668, 750, 843.
- Metadados visuais duplicam marcos: `METADADOS_CENAS_HY300.marcoSecundarioFrame` (`dados.ts:115-188`) repete os `mira.frameHesitacao` (45,136,197,273,427,578,649,706,823), consumidos por `CenaHy300Overlay.tsx`.
- Geração automática? **NÃO** para o HY300: todos os `inicio/fim` e marcos são literais no `dados.ts`. A única derivação é aritmética de continuidade dos takes (`START_FROM_HY300`, `dados.ts:79-91`) e marcos de título = início da cena + offsets escritos à mão. Existe infraestrutura de transcrição palavra→frame (`src/audio/sync.ts`, `testes/sync.test.ts`), mas ela alimenta só o caminho legado MotorSpec/pilotos — o `dados.ts` do HY300 não a importa nem usa `audioDuracaoSeg` por cena.

### Q13. Lacunas/sobreposições e os intervalos 69–78 e 386–468 — PARCIAL (sem lacuna matemática; transições intencionais + um defeito de recorte)

**Matemática:** as 10 cenas são contíguas em `[inicio, fim)` (0→73→165→224→303→470→608→668→750→843→930) e os 11 takes também fecham 0–930 sem buracos. Não há lacuna nem sobreposição declarada. O chassi ainda fecha eventuais lacunas em runtime (`sincronizarCenasComAudio`, `ChassiRaioX.tsx:1068-1110`).

**Frames 69–78 (≈2,3–2,6s):** é a cortina de transição + entrada escalonada da Cena 02, por desenho:

- `cortinaTransicao` ativa em 68–72 (`dados.ts:498-501`): o gancho é recortado por `clipPath: inset(progresso*100% 0 0 0)` (`movimentos.tsx:1772-1790`), revelando a Cena 02 por baixo, tanto no chassi (`ChassiRaioX.tsx:5816-5850`) quanto no overlay (`CenaHy300Overlay.tsx:1013-1033`).
- A Cena 02 entra atrasada por construção: título L2 em 77/80, objeto com opacity 0 até o frame 75 (`CenaHy300Overlay.tsx:235-238`), pílula só a partir do local 6 (`:359-366`), e um flash branco sobre o card claro nos locais 0–5 (`:871-882`, auxílio declarado em `:268`). Some-se o silenciamento do foreground nativo das cenas 01–09 (`ProjetorHy300Composicao.tsx:15-42`): entre 69–78 o topo exibe fundo/card claro + 1ª linha do título entrando — esparso, mas não é frame sem cena. Barra RAIO-X fica em 960 e a metade inferior corta para o take da Cena 02 no frame 73 (`dados.ts:575-585`).

**Frames 386–468 (≈12,9–15,6s):** é o Raio-X #1 (385–470) em tela cheia, também por desenho, com um defeito de recorte:

- Subida 385–394 (`calcularCortinaRaioX`, `movimentos.tsx:1806-1843`), tela cheia 395–459, descida 460–469. Durante a tela cheia, o topo é substituído pelo take (Bangladesh 4K): o overlay do produto recorta os motion graphics superiores (`CenaHy300Overlay.tsx:906-925`) e a barra sobe para y=185 (`raioXHy300.ts:30-63`; barra nativa com a mesma curva em `ChassiRaioX.tsx:5752-5780`, mascarada pelo overlay em `RaioXSegundoHy300Overlay.tsx:137-147,317-401`). Cápsulas anotam a prova ~401–460 (`RaioXSegundoHy300Overlay.tsx:89-112,259-314`) e a pílula inferior acompanha a barra (`PilulasInferioresHy300.tsx:48`).
- **Defeito (deslocamento/sumiço):** o recorte do overlay usa coordenadas de tela cheia (1920) sobre uma caixa de 932px de altura (`CenaHy300Overlay.tsx:401` × `:922-925`): `inset(0 0 ${1920-topPx}px 0)` é ≥960px durante todo o Raio-X, ou seja, maior que a caixa — o overlay some **instantaneamente** no frame 385 (em vez de ser coberto de baixo para cima) e o topo volta só-fundo nos ~10 frames de descida (460–469), pois o foreground nativo está silenciado e o overlay segue recortado. Leitura visual: topo só com o fundo claro enquanto a cortina desce.
- Duplicação: a cortina nativa do chassi (`ChassiRaioX.tsx:4993-5123`, zIndex 28) e a réplica do overlay (`RaioXSegundoHy300Overlay.tsx:136`, zIndex 42) renderizam **o mesmo take** empilhados; a réplica (com filtro) cobre a nativa.

Conclusão factual: os dois intervalos **são transições intencionais** (cortina de 5f e cortina Raio-X), não lacunas de timeline; a aparência de "quase vazio/deslocado" decorre das entradas escalonadas + flash claro (69–78) e do recorte com coordenadas incompatíveis + foreground silenciado (386–468). Responsáveis: `dados.ts:498-501,508-536`; `ProjetorHy300Composicao.tsx:15-42,58-61`; `CenaHy300Overlay.tsx:401,906-925,994-1033`; `RaioXSegundoHy300Overlay.tsx:47-56,129-147`; `movimentos.tsx:1772-1843`.

## E. ANIMAÇÃO E MOTION

### Q14. `BIBLIOTECA_MOTION_CURADA.md` — PARCIAL (19 efeitos; minoria como componente reutilizável)

O documento lista 19 efeitos (`BIBLIOTECA_MOTION_CURADA.md:17-72`), todos referenciando demos de uma biblioteca **externa** ao repo: `F:\TikTok_Lab_Produtos\shotcraft_biblioteca` (L6; pasta existe nesta máquina, não está no git). Classificação por busca em `src/`:

- **Código reutilizável em `src/presets/shotcraft*` (componentes portados, usados nas composições alternativas Shotcraft/Bayram, não no `ProjetorHy300` principal):** `scan-bracket-sweep` (`BayramScanBracketSweep.tsx`, `receitas-suaves.tsx`), `magician-card-flourish` (`BayramMagicianCardFlourish.tsx`, cabeçalho "PORTADO de…" L16), `slam-entrance-moves·kanada-perspective-snap` (`BayramKanadaPerspectiveSnap.tsx`, `BayramScoreSlam.tsx`), `impact-feedback` (`receitas-impacto.tsx`).
- **Só texto + reimplementação inline no overlay do HY300** (comentário nomeia o efeito; a lógica mora no `switch` de `CenaVisualHy300`, sem componente/props reutilizáveis): `scanline-annotate-focus` (`RaioXSegundoHy300Overlay.tsx:62,89,257`), `magician-card-flourish` (`CenaHy300Overlay.tsx:260,370,523-559`), `gradient-transition` (`:932-985`), `card-flip-reveal` (`:304-310`), `panel-grid-moves` (`:731-782`), `kanada-perspective-snap` (`:277-287`), `neon-frame-forerun` (`:327,607-630`), `impact-feedback·hit-counter` (`:20-26,342-353,663-687`), `tear-streak-transitions·glitch-displace` (`:29-32,293-300`), `white-flash-logo-simplify-cut` (`:268,871-882`), `scan-bracket-sweep` inline na Cena 06 (`:374-394,632-661`).
- **Só texto (nenhuma ocorrência em `src/`):** `scanline-assemble-flyin`, `card-flock-tumble`, `light-play-moves·spotlight-sweep·sheen-sweep`, `sakuga-timing-shift`, `radial-ripple-phone-chips`, `page-turn-transitions·barn-door-split`, `logo-shrink-wordmark-lockup`, `ui-to-brand-morph·icon-flip-bloom`.

### Q15. Código duplicado entre overlays/produtos — SIM (medição por contagem e cabeçalhos)

- `CenaHy300Overlay.tsx` (1036 linhas) e `AviaoDrone01Overlay.tsx` (713 linhas) repetem a mesma estrutura com nomes trocados: `TextoContornadoHy300` (`CenaHy300Overlay.tsx:65-115`) ≈ `TextoContornadoAviaoDrone` (`AviaoDrone01Overlay.tsx:33`); `TituloHy300` (`:117-140`) ≈ `TituloAviaoDrone` (`:75`); `CaixaDestaqueHy300` (`:142-170`) ≈ `CaixaDestaqueAviaoDrone` (`:96`); paleta `CAIXA_CORES` (`:34-63`) ≈ `CAIXA_VERMELHA_AVIAO_DRONE` (`:24`). Não há módulo compartilhado importado entre os produtos (imports cruzados são só dentro do mesmo produto).
- Constantes redecladas em cada arquivo: `CLAMP` em `CenaHy300Overlay.tsx:16`, `RaioXSegundoHy300Overlay.tsx:23`, `PilulasInferioresHy300.tsx:5`, `Cena02EstimaOverlay.tsx:13` (e `CHASSI_CLAMP` `ChassiRaioX.tsx:52`); a string `FONT_INTER` em `CenaHy300Overlay.tsx:18`, `RaioXSegundoHy300Overlay.tsx:24`, `PilulasInferioresHy300.tsx:6`, `AviaoDrone01Overlay.tsx:21` (e `ChassiRaioX.tsx:51`). Os componentes tipográficos do overlay também duplicam os do chassi (`TextoContornado`/`CaixaVermelhaDestaque`, `ChassiRaioX.tsx:452+`).
- `RaioXSegundoHy300Overlay.tsx` (409 linhas) é uma segunda implementação da cortina nativa (grade, feixe, barra, cápsulas), assumida no comentário `:27-38` ("Replica exatamente a assinatura da CortinaRaioXOverlay nativa").
- Timings duplicados fora do `dados.ts`: intervalos do Raio-X em `raioXHy300.ts:13-14`; faixas das pílulas inferiores em `PilulasInferioresHy300.tsx:21-31`; marcos secundários em `dados.ts:115-188`.
- `BrilhoTakesHy300.tsx` (143 linhas) espelha `MetadeInferiorReal` do chassi, mas **não é importado** por nenhuma composição (única ocorrência é a própria declaração, `:51`) — código morto na árvore atual. O filtro equivalente já é aplicado pelo chassi via `filtroTakesInferiores` (`ProjetorHy300Composicao.tsx:49`).

### Q16. Valores mágicos nos overlays — SIM

Além do Q15, os overlays usam literais de layout/cor/tamanho sem vir do chassi nem de constantes compartilhadas (há constantes locais só dentro de cada arquivo):

- `CenaHy300Overlay.tsx`: card `left:48, top:192, width:872, height:716` (`:406-415`); palco do objeto `left:540, top:616, 780×400` (`:481-490`); pílula `top:836` (`:804`); fontes 20/23px (`:827,860`); paleta completa `CAIXA_CORES` (`:34-63`); tempos de entrada escritos no `switch` das cenas (`:258-355`).
- `RaioXSegundoHy300Overlay.tsx`: dimensões literais `:25`; clamp de cápsulas `250..1640` (`:110`); fontes 22/32 (`:303,373`).
- `PilulasInferioresHy300.tsx`: faixas de frames e cores literais `:21-31`; `fontSize:24` (`:85`).
- No chassi, fallbacks da `balanca_01` permanecem como literais: `valorExato ?? … ?? 150` (`ChassiRaioX.tsx:3831`), selos `'5% CRÍTICO'/'0.1g PRECISÃO'/'DADO EXATO'` (`:3847-3849`), `'CARRINHO LARANJA'` (`:4517,4738`) e `'PRECISÃO REAL • 0.1G'` (`:4535`).
- Exceção centralizada: o filtro de brilho é constante própria do produto, `FILTRO_BRILHO_HY300` (`estiloHy300.ts:8`).

## F. PORTÃO DE QUALIDADE E REGRAS

### Q17. O que `npm run verificar` checa — e o resultado agora

`verificar` roda `node testes/verify.js` (`package.json:8`). Os 8 checks (a ordem no arquivo é 1,2,3,5,6,7,8,4 — o visual roda por último, `verify.js:132`):

| # | Nome (linha) | O que testa de verdade |
|---|---|---|
| 1 | `tsc --noEmit` (`:25-28`) | Executa `npx tsc --noEmit`; falha ⇒ FAIL |
| 2 | `schema tests` (`:31-34`) | Executa `testes/schema.test.ts` (contrato MotorSpec legado: `conclusao`, `fonteDoDado`, widget, tipos — `schema.test.ts:51-138`) |
| 3 | `validar:piloto` (`:37-41`) | Executa `src/schema/validar-piloto.ts` sobre `pilotos/01_balanca.json`; exige marcador `PILOTO_OK` |
| 5 | `safe-zones folha` (`:44-50`) | Só regex: `src/safe-zones.ts` sem `import`/`export … from`/`require`. Não valida coordenadas |
| 6 | `nomes exportados duplicados` (`:53-101`) | Varre `src/**/*.ts(x)` procurando exports duplicados (ignora aliases/re-exports) |
| 7 | `proibidos (AO VIVO)` (`:104-122`) | Regex `/AO VIVO/i` em todo `src/**/*.ts(x)` (exceto `_legacy`, `compliance`) |
| 8 | `compliance` (`:125-130`) | Executa `src/compliance/lint.ts` sobre o **piloto** `01_balanca.json` (não sobre produtos do chassi); exige `COMPLIANCE OK` |
| 4 | `visual (SHA256)` (`:133-157`) | Renderiza stills dos frames 0/30/90/150/240 da composição **`MotorVendas`** (legada) e compara SHA-256 com `testes/baseline/frame_*.png`; sai `FAIL` se qualquer byte difere |

Resultado nesta auditoria (Node v26.13.1):

- 1ª execução: **7 PASS, 1 FAIL** — o check 4 falhou com `TimeoutError: Timed out after 25000 ms while trying to connect to the browser!` ao renderizar o frame 0 (`npx remotion still MotorVendas … --frame=0`); demais checks PASS; `VERIFY_EXIT=1`.
- 2ª execução (mesma máquina, sem mudanças): **8 PASS, 0 FAIL**, `VERIFY_EXIT2=0`:

```text
PASS 1. tsc --noEmit: sem erros
PASS 2. schema tests: OK
PASS 3. validar:piloto: PILOTO_OK
PASS 5. safe-zones folha: sem imports/exports from/require
PASS 6. nomes exportados duplicados: sem duplicatas (aliases/re-exports ignorados)
PASS 7. proibidos (AO VIVO): zero ocorrências
PASS 8. compliance: COMPLIANCE OK
PASS 4. visual (SHA256): idêntico
0 falharam, 0 puladas.
```

- `npx tsc --noEmit` isolado: exit 0, sem saída. (O `sync.test.ts` existe e tem script `validar:sync` em `package.json:11`, mas `verify.js` **não** o executa.)

### Q18. Itens específicos checados hoje pelo portão

- a) Quadros quase vazios/brancos: **NÃO**. Nenhuma análise de pixel/luminância; o check 4 só compara hash dos frames 0/30/90/150/240 da composição legada `MotorVendas` (`verify.js:138-156`).
- b) Texto dentro da zona livre do TikTok: **NÃO**. O check 5 só garante que `safe-zones.ts` é folha (`verify.js:44-50`); nenhuma coordenada de `dados.ts`/overlay é validada.
- c) Tamanho mínimo de fonte: **NÃO** (no portão). Existe mínimo só para a cápsula da barra no chassi: token `fontSizeMinPx: 30` (`palcos.ts:301`) com `Math.max(30, …)` (`ChassiRaioX.tsx:4847`).
- d) Contraste/luminosidade entre palcos: **NÃO**. Nenhuma checagem em `verify.js`/`lint.ts`/`schema`.
- e) Duração do vídeo = duração do áudio: **NÃO** no `verificar`. Existe no chassi em render (`calcularMetadataChassi`, Q11), fora do portão.
- f) Assets referenciados existem: **NÃO** no `verificar`. No chassi, só PNGs de cena são verificados em render via `fetch(staticFile)` com `cancelRender` (`ChassiRaioX.tsx:662-711`); vídeos, áudio e SFX não passam por essa checagem.
- g) Placeholders no `locucao.txt`: **NÃO** (ver Q10).
- h) Todas as composições usam o chassi: **NÃO** (ver Q4; nenhum check lê `Root.tsx`).
- i) Cena >5s sem novo estímulo visual/sonoro: **NÃO**. Nenhuma regra temporal desse tipo em `verify.js`.

### Q19. Regras do `AGENTS.md` × verificação automática

Regras do `AGENTS.md` (resumo fiel, com linhas): §1 fonte da verdade e ignorar legados 42/5/53 (`:3-10`); §2 ambiente TEMP em `F:\TikTok_Lab_Produtos\tmp_render`, escopo de edição só produto/assets/Root, proibido editar chassi/presets/palcos/testes/balanca_01, sem `npm install` sem autorização (`:12-19`); §3 áudio primeiro: validar `locucao.txt`, gerar com `gerar_locucao.js` (s3-pro, speed 1.3, MP3 192k), medir duração real com respiro de 167ms em WAV, só então preencher frames, registrar com `calculateMetadata={calcularMetadataChassi}` (`:21-32`); §4 assets/recorte com venv dedicado, inspeção visual do check, caminhos relativos exatos (`:34-41`); §5 takes: `playbackRate` 0.85–1.15, `pushInMax: 0`, `videoSegmentos` com `barraYFinal:185`/`duracaoDescidaBarra:16`, sem lacunas (`:43-47`); §6 safe zone x48..920/y230..900, medidor com exatamente 3 marcadores, props explícitas em `dois_tempos_foco`/`confronto_duplo`/`cta_fechamento`, sem fade-out em overlay de corte seco, determinismo sem `Math.random`/`Date.now`/CSS transition (`:49-56`); §7 compliance de copy (sem "AO VIVO", R$, diminutivos, promessas médicas/absolutas, >1 CTA) e manter `semanticaTimeline`/`glowYKeyframes` (`:58-60`); §8 portão tsc+verificar 0 erros, vídeos só em `out/`, stills obrigatórios, caminhos absolutos no relatório, render final só após "aprovado" (`:62-77`); §9 Raio-X obrigatório 1–2 ativações, mapeamento semântico de takes, inventário por prancha, troca sincronizada, continuidade sem loop (`:79-84`).

Verificadas automaticamente por código (só estas):

- Tipos TypeScript (check 1) e contratos legados MotorSpec do piloto (checks 2, 3, 8).
- `safe-zones.ts` folha (check 5); exports duplicados em `src/` (check 6); ausência de "AO VIVO" no código-fonte (check 7) e, no contrato do piloto, "AO VIVO"/alguns diminutivos/`R$`/>1 CTA/`calloutPin` (`lint.ts:4-6,38-63`).
- Regressão visual por SHA dos frames 0/30/90/150/240 da composição legada `MotorVendas` (check 4).
- Em render (fora do `verificar`): existência de PNGs de cena e duração real do áudio do chassi (Q18f/Q11).

Todo o resto depende de obediência do agente, sem checagem automática encontrada: escopo de edição e TEMP (§2); ordem áudio→frames e respiro de 167ms (§3 — o script nem gera o respiro); venv/inspeção de recortes (§4); limites de `playbackRate`/`pushInMax` e `videoSegmentos` (§5 — o chassis apenas clampa playbackRate `:720-721` e fecha lacunas em runtime); safe zone, 3 marcadores, props explícitas, determinismo (§6 — nenhum grep por `Math.random`/`Date.now`/`transition` no `verify.js`); compliance de copy além do "AO VIVO" (§7 — `lint.ts:4-6` lista 5 termos e só roda no piloto); stills de auditoria e caminhos absolutos (§8); Raio-X obrigatório e mapeamento semântico/inventário (§9).

### Q20. Testes/golden images — SIM, mas só para o caminho legado

- Golden images: `testes/baseline/frame_000.png … frame_240.png` (5 arquivos, ~1MB cada, rastreados), usados pelo check 4 contra stills novos de `MotorVendas` em `out/depois-verificar/`.
- Testes: `testes/schema.test.ts` (roda no verificar), `testes/sync.test.ts` (script `validar:sync`, **não** roda no verificar), `src/schema/validar-piloto.ts` (roda). Script `baseline:atualizar` existe (`package.json:12`, `testes/atualizar-baseline.js` referenciado).
- Não há golden images das composições do chassi (`Balanca01`, `ProjetorHy300`, `AviaoDrone01`, `ChassiBalancaV1`): mudar o chassi só é detectado se alterar os frames da `MotorVendas` legada ou quebrar tipos/testes acima.

## G. ASSETS E AMBIENTE

### Q21. Assets pesados: git, LFS ou fora? Pesos — PARCIAL (misto)

- **Sem Git LFS**: não há `.gitattributes` e `git lfs ls-files` retorna vazio.
- **No git (binários comuns)**: `public/assets/projetor_hy300/` inteiro — takes `copy_AC448785-…​.MOV` (73,29MB), `copy_819F1822-…​.MOV` (9,41MB), `locucao_sem_pausa.wav` (2,61MB), `locucao.mp3` (0,79MB) e PNGs — por exceções em `.gitignore:18-21`; também `public/assets/balanca/*.png`, `public/fonts/*.ttf` e `public/sfx_banco/*.mp3` (exceção `.gitignore:6`).
- **Fora do git (só em disco, ignorados por `.gitignore:2-9` `*.mp4/*.mp3/*.mov/*.wav`)**: takes e áudios de `balanca_01` e **todo** `aviao_drone_01` (pasta não rastreada).
- Pesos medidos: `public/assets` = **403,58MB** (77 arquivos; `balanca_01` 300,16MB, `projetor_hy300` 90,40MB, `balanca` 6,49MB, `aviao_drone_01` 6,53MB); `public` total 415,30MB; `.git` = **116,75MB**; `out` (ignorado) 434,04MB.

### Q22. Dependência de máquina local — SIM

- `.env` na raiz (ignorada pelo git) com, por nome no código: `TTS_PROVIDER=fish_audio`, chave e voz do Fish Audio, modelo opcional (`gerar_locucao.js:11,302-317`) — valores `[REDIGIDO]`.
- Binários no PATH: `ffmpeg`/`ffprobe` em `gerar_locucao.js:102,124,129,152` (o comentário `:110` cita ffmpeg local 9.0.2 sem `leave_silence`) e em `scripts/baixar-sfx.mjs`, `tempo_morto_v6.py`, `gerar-ativo*.mjs`.
- Caminhos absolutos `F:\…`: `scripts/processar_pranchas.py:34,38` (tmp e cache u2net), `scripts/gerar_locucao_30s.py:17-20` (inclusive `RAIZ` apontando para `motor_vendas`, sem `_v2`), comentário em `scripts/baixar-sfx.mjs:5`, e a biblioteca externa em `BIBLIOTECA_MOTION_CURADA.md:6` / `docs/CATALOGO_SHOTCRAFT.md:3`.
- Fontes: arquivos locais rastreados `public/fonts/{Anton,Inter-Regular,Inter-SemiBold,Inter-ExtraBold}.ttf` com `@font-face` local no chassi (`ChassiRaioX.tsx:5790-5793`), **mas** o chassi também importa `@remotion/google-fonts/Anton` (`ChassiRaioX.tsx:3,45-48`) — caminho de fonte remota do pacote em tempo de bundle/render. Nenhuma URL de imagem/áudio externa foi encontrada em `src/` (só `staticFile(...)` local e `fetch(staticFile(src))` em `:666`); a única rede em `src/scripts` de produção é a API de TTS (`gerar_locucao.js:20,214`).
- Ambiente presumido: TEMP/TMP/`npm_config_cache` em `F:\TikTok_Lab_Produtos\tmp_render` (`AGENTS.md:13`); venv Python externa de recorte (`AGENTS.md:38`); browser do Remotion instalado via `npx remotion browser ensure` só no workflow (`.github/workflows/render.yml`), não em script local.

### Q23. README/passo a passo de produto novo — NÃO (sem README; fluxo só implícito nos docs)

- Não existe nenhum `README*` no repositório (busca recursiva, excluindo `node_modules`: zero resultados; confirmado também na listagem da raiz).
- O caminho está espalhado: `AGENTS.md` §3-§8 (ordem de trabalho), `CATALOGO_CHASSI.md` (props/dimensões), `MAPA_CODIGO.md:14` ("`scripts/novo-produto.mjs` — **Não existe** — scaffold manual: copie `src/produtos/projetor_hy300/` + registre em `Root.tsx`").
- Fluxo real que o código exige, na ordem: (1) criar `src/produtos/<produto>/locucao.txt` sem placeholders e `public/assets/<produto>/`; (2) ter `.env` com as credenciais de TTS (nomes em Q22); (3) `node scripts/gerar_locucao.js <produto>` (com `--speed=1.3` se quiser o padrão do `AGENTS.md`, pois o default é 1.0 — Q8) gerando `locucao.mp3` (ffmpeg no PATH); (4) medir o áudio real (ffprobe/mediabunny) e, se houver pranchas 2×2, fatiar com a venv externa (`processar_pranchas.py`) e inspecionar o check visual; (5) escrever `dados.ts` tipado (`ProdutoVideoConfig`), com takes mapeados semanticamente (`startFrom`) e, se precisar de overlay/Raio-X extra, componente próprio no produto embrulhando o chassi (padrão `ProjetorHy300Composicao.tsx`); (6) registrar a `<Composition>` em `src/Root.tsx` com `calculateMetadata={calcularMetadataChassi}`; (7) `npx tsc --noEmit` + `npm run verificar`; (8) stills de auditoria em `tmp_render/`; (9) render em `out/` (final só após aprovação). Não há comando único que faça os passos 1–6.

### Q24. Clonar numa máquina limpa seguindo o que está escrito — o que falha

Ver lista final "Fatos que podem quebrar a replicação" (abaixo), que é a resposta itemizada desta pergunta.

---

## Fatos que podem quebrar a replicação

1.Não há README nem `engines` (sem versão de Node declarada; máquina auditada usa Node v26.13.1, CI usa 20) — `package.json:1-32`, `.github/workflows/render.yml` (`node-version: 20`), glob `README*` vazio.
2. Browser do Remotion não é instalado por nenhum script local; o `verificar` falhou na 1ª execução com timeout de conexão ao browser (25000ms) e passou na 2ª — `testes/verify.js:141-145`; o `browser ensure` só existe no workflow.
3. `mediabunny` é importado pelo chassi mas não declarado em `dependencies`; depende de hoisting transitivo do lock — `src/layouts/ChassiRaioX.tsx:2` × `package.json:22-28`.
4. Ranges `^4.0.549` em 3 dos 4 pacotes remotion permitem resolver versões diferentes das atuais num update — `package.json:23-26`.
5. Sem ffmpeg/ffprobe no PATH, o TTS regera sem corte de silêncio (fallback devolve o buffer cru) e a duração sai `indisponivel` — `scripts/gerar_locucao.js:102,135,363`.
6. Sem o `.env` (ignorado pelo git) o TTS nem começa; modelo/voz/chave são locais — `scripts/gerar_locucao.js:306-317`, `.gitignore:15`.
7. Default de velocidade do TTS é 1.0, contra o "travado 1.3" do `AGENTS.md` — `scripts/gerar_locucao.js:23,353,375` × `AGENTS.md:27`.
8. Regerar a locução sobrescreve `locucao.mp3` sem backup, cache ou hash — `scripts/gerar_locucao.js:358-362`.
9. Áudio do HY300 é WAV com respiro manual de 167ms fora do script de TTS; o MP3 do mesmo produto mede 34,72s (diferente dos 930 frames) — `dados.ts:4-10` (ffprobe nesta auditoria: wav 30.982336s, mp3 34.716708s).
10. Se o áudio real divergir >4 frames, o chassi reescala cenas/takes/cortina mas **não** marcos internos, tremores, flashes, SFX nem overlays — `ChassiRaioX.tsx:996,1020-1026,1053-1066`.
11. Recorte do overlay do HY300 mistura coordenadas 1920 com caixa de 932px, apagando o topo de uma vez no frame 385 — `CenaHy300Overlay.tsx:401,922-925`.
12. Assets fora do git: `balanca_01` (300,16MB em disco, não rastreados) e todo o `aviao_drone_01` não vêm no clone — `.gitignore:2-9`, tamanhos medidos na Q21.
13. Passos dependem de caminhos/ferramentas fora do repo: `F:\TikTok_Lab_Produtos\tmp_render`, venv `ferramentas_recorte`, biblioteca `shotcraft_biblioteca` — `AGENTS.md:13,38`, `scripts/processar_pranchas.py:34,38`, `BIBLIOTECA_MOTION_CURADA.md:6`.
14. Fonte Anton tem dois caminhos (ttf local do chassi + pacote `@remotion/google-fonts`) — comportamento offline/nuvem não está documentado — `ChassiRaioX.tsx:3,45-48,5790`.
15. O portão visual cobre só a composição legada `MotorVendas`; regressões no chassi/produtos não são detectadas por golden images — `testes/verify.js:138-156`.

## Perguntas que não consegui responder

1. **Aparência final dos frames 69–78 e 386–468 em vídeo renderizado**: a auditoria foi somente leitura e não extraiu stills dessas composições; a conclusão da Q13 é por leitura de código (incl. a divergência de coordenadas 932×1920), não por inspeção do MP4 final.
2. **Conteúdo/valores do `.env`** (chave, voz, modelo): não lidos por desenho da auditoria; só os nomes das variáveis constam no código (`gerar_locucao.js:11,302-317`).
3. **Se o autor sempre passou `--speed=1.3` manualmente**: o código mostra default 1.0 e scripts `package.json:14` sem flag; não há histórico de comandos no repo para confirmar a prática.
4. **Versão resolvida exata do `mediabunny` transitivo no lock**: o pacote existe no `package-lock.json`, mas sua versão não foi extraída nesta auditoria.
5. **Intenção autoral dos intervalos "quase vazios"** (transição deliberada vs. defeito aceito): o código indica cortinas intencionais com entradas escalonadas, mas confirmar a intenção exigiria o autor ou os stills do item 1.
