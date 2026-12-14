# PROGRESSO — Fase 4B do palco superior (CONCLUÍDA)

## OBJETIVO
Uma arquitetura só, contrato único validado, tudo verificável por `npm run verificar`. Visual do piloto 01_balanca não pode mudar sem aprovação humana (checagem 4 — SHA-256 — permanece PASS).

## ESTADO
- Verificador (`npm run verificar`): 8 PASS, 0 FAIL, 0 SKIP (inclui SHA-256 idêntico do baseline).
- `npm run validar:sync`: todos os asserts PASS (87 asserts).
- Fase 1: CONCLUÍDA (commits 1d5c938, fb3f98d, 3d86653, d5da316, 1dccdde, 37dcc44, 8cc7f07).
- Fase 2: CONCLUÍDA (commits 86d06c3, 4779d69, 3d482f1).
- Fase 3: CONCLUÍDA (cards 3D + barra linear sincronizada + overlap espacial + legenda removida + ajustes finos + Palco Vivo).
- Fase 4: CONCLUÍDA (Cena de Ouro — gancho 0–3,5s com coreografia palavra-a-palavra).
- Fase 4B: CONCLUÍDA (Palco Cinema 3D, janelas translúcidas inclinadas, ondinha reativa à voz, HUD regressivo, contador e correções de render).
- Nova Direção (branch `exp/nova-direcao-v1`): abertura isolada 0–2,5s construída e renderizada em escala 0.5 — AGUARDANDO APROVAÇÃO VISUAL antes do restante dos 35s.

## NOVA DIREÇÃO — ABERTURA 0–2,5s (branch `exp/nova-direcao-v1`, isolada da master)

### Entregue
- Composição nova `MotorVendasNovaDirecao` (1080x1920 @ 30fps, 76 frames = frames 0–75) registrada em `src/Root.tsx` sem alterar composições existentes. Piloto `01_balanca`, `MotorVendas`, `testes/`, baseline SHA-256, `CLAUDE.md` e `_legacy` intactos.
- `src/nova-direcao/config.ts` — configuração/copy provisória única: textos (`ANÁLISE REAL`, `-50%`, sequência girando, rótulos do painel), `objetoSrc` vazio (sem PNG em `public/` → fallback vetorial SVG de balança digital embutido no componente), `takePlaceholderSrc`, mapa de SFX e marcos de frame.
- `src/nova-direcao/AberturaNovaDirecao.tsx` — timeline: 0–9 queda acelerada do objeto enorme do topo até o centro com batida no frame 9 (screen shake amortecido, clarão radial, burst de 38 partículas determinísticas por frame+seed); 15–60 push-in contínuo no objeto com número gigante girando atrás e travando em `-50%` vermelho no frame 48 (micro-repique via `spring`); 60–75 linha de luz em `y=900` corta a tela, metades escuras se abrem revelando painel branco com grid técnico vivo em cima e take placeholder rodando embaixo (começa no frame 0, oculto atrás das metades, já limpo ao revelar), barra de progresso azul→verde e selo `ANÁLISE REAL` nascendo da linha do corte, objeto contínuo reposicionando-se para o palco superior sem corte seco.

### Arquivos reaproveitados do repo (nada inventado)
- SFX (Fase 2, `public/sfx/`): impacto → `boom.mp3` (frame 9); trava → `pop.mp3` (frame 48); corte → `whoosh.mp3` (frame 60). (`tick.mp3` existe no repo e ficou como reserva no mapa.)
- Take placeholder: `public/pilotos/01_balanca/takes/01_gancho.mp4` (3,75s), exibido com `objectFit: cover` e `objectPosition: center 35%` na zona de vídeo 900–1920.
- Objeto: nenhum PNG/JPG em `public/` → fallback vetorial limpo (SVG) de balança digital; basta preencher `objetoSrc` na config quando houver PNG.

### Validação e render
- `npx tsc --noEmit`: 0 erros. Sem `Math.random`/`Date.now`/blur proibido no código novo (partículas e shake determinísticos por frame).
- `npm run verificar`: 8 PASS, 0 FAIL, 0 SKIP — inclui SHA-256 idêntico ao baseline (checagem 4) e compliance OK.
- `out/nova-direcao/abertura.mp4`: 604.718 bytes, H.264 + AAC, 540x960 (escala 0.5), 76 frames @ 30fps, 2,53s + 8 stills (`frame_000/008/015/035/055/062/068/075.png`) em `out/nova-direcao/`.
- Auto-auditoria visual em 3 rodadas sobre os 8 stills: (1) costura visível entre metades escuras no frame 15, número cortado nas bordas e fantasma do número sobre o vídeo na abertura, subtítulo do painel sob o prato da balança; (2) fundo escuro único recortado nas duas metades, número menor/deslocado e sumindo até o frame 62, objeto pousando mais baixo no palco; (3) recortes sobrepostos em 4px eliminando a costura durante o shake — frames finais limpos e legíveis. `tmp_render` limpo após a auditoria.

### Próximo passo
- AGUARDAR aprovação visual humana da abertura. Não construir o restante dos 35s antes da aprovação.

## FASE 2 — CONCLUÍDA

### Etapas
- Etapa 2.1/2.2 (commit 86d06c3): motor de sincronização palavra → frame em `src/audio/sync.ts` (normalização NFD, `converterPalavrasParaFrames`, `encontrarGatilhoPalavra`, `agruparBlocosKaraoke`, `resolverEventosPorPalavra`) + `testes/sync.test.ts` contra o JSON real da balança. Contrato opcional estendido em `src/types.ts` e `src/motor-spec.ts`.
- Etapa 2.3 (commit 4779d69): `overlapFrames` com crossfade determinístico entre cenas, SFX por palavra (por cena e global), legenda karaoke por palavra e composição de preview registrada. Legenda ajustada para texto claro `#E2E8F0` com opacidade 0.78 nas palavras ainda não faladas, sem `transition` e sem `backdropFilter: blur`.
- Etapa 2.4: render de teste `BalancaFase2Preview` → `out/teste_fase2_balanca.mp4`.

### Arquivos criados/alterados na Fase 2
- `src/audio/sync.ts` — motor puro de sync palavra → frame.
- `testes/sync.test.ts` — 87 asserts (somente leitura, não alterado nesta rodada).
- `src/types.ts` — `TimestampsFile`, `SfxExtra.gatilhoPalavra`, `EventoSfxPorPalavra`, `CenaConfig.overlapFrames`.
- `src/motor-spec.ts` — flags `usarSincronizacaoFase2`, `timestamps`, `mostrarLegendaKaraoke`, `eventosSfxPorPalavra`.
- `src/MotorVendas.tsx` — overlap/crossfade, resolução de SFX por palavra e montagem da legenda (tudo protegido pela flag; baseline inalterado).
- `src/components/LegendaKaraoke.tsx` — legenda estilo karaoke sincronizada por palavra (novo).
- `src/Root.tsx` — composição `BalancaFase2Preview` (novo, sem alterar `MotorVendas`).
- `.gitignore` — `out/` listado explicitamente.
- `PROGRESSO.md` — este registro.

### Composição de preview
- `BalancaFase2Preview`: 1080x1920 @ 30fps, 1140 frames (37,994 s), `component={MotorVendas}`.
- Flags: `usarSincronizacaoFase2: true`, `mostrarLegendaKaraoke: true`, `overlapFrames: 8` em todas as cenas.
- `timestamps` importado estaticamente de `../pilotos/01_balanca_timestamps.json` (sem `fs.readFileSync` em componentes React).
- 6 `eventosSfxPorPalavra` com palavras reais do JSON: `silencioso → tick`, `metade → boom`, `olhômetro → pop`, `balança → whoosh`, `precisão → tick`, `upgrade → boom`.
- Baseline `MotorVendas` intacto: checagem 4 (SHA-256 dos frames 0/30/90/150/240) PASS.

### Render de teste
- Caminho: `out/teste_fase2_balanca.mp4`
- Tamanho: 27.073.667 bytes (27,07 MB decimais / 25,82 MiB), H.264, 1080x1920, 1140 frames @ 30 fps.
- Auditoria visual: stills dos frames 160 e 260 inspecionados — legenda clara legível, barras preenchidas, régua `ANÁLISE REAL`, vídeo inferior ativo, sem texto cortado.

### Gatilhos SFX (saída real de `src/audio/sync.ts` @ 30 fps)
| palavra | SFX | frame | segundo | texto casado |
| --- | --- | --- | --- | --- |
| silencioso | tick | 14 | 0,467 s | silencioso |
| metade | boom | 93 | 3,100 s | metade |
| olhômetro | pop | 269 | 8,967 s | olhômetro |
| balança | whoosh | 536 | 17,867 s | balança |
| precisão | tick | 893 | 29,767 s | precisão |
| upgrade | boom | 1042 | 34,733 s | upgrade |

Resolveram 6/6 eventos, 0 não encontrados.

### Commits da Fase 2
- `86d06c3` — fase2 etapa2.2: motor de sync palavra-frame e contrato opcional
- `4779d69` — fase2 etapa2.3: overlap, sfx por palavra, legenda karaoke e preview
- commit final — fase2 concluida: preview renderizado e progresso atualizado

## FASE 3 — CONCLUÍDA

### Diagnóstico do engasgo/desalinhamento da barra
- Causa 1 (régua divisória): `TemplateDivider` usava `Easing.bezier(0.16, 0.8, 0.24, 1)` de `frame 0` a `durationInFrames` — ease-out com arranque rápido e desaceleração no fim. Corrigido na Fase 3 com `Easing.linear` + `clamp` (progresso 0→100% estritamente proporcional ao frame).
- Causa 2 (barras internas): preenchimentos usavam `clampEaseExpo`/bezier e quadros fixos descolados da fala/cena. Corrigido com janelas lineares determinísticas ancoradas nos frames reais da cena (`frame - overlap`) e no gatilho da palavra real `metade` (frame absoluto 93 → frame relativo 25 da cena 2). O `useEntrada` também passou a descontar o overlap nas cenas Fase 3.
- Causa 3 (overlap): o crossfade de opacidade mantinha as duas cenas visíveis ao mesmo ponto e começava a saída 8 frames atrasado (`duration - overlap` em vez de `duration - 2*overlap`), misturando `+45%` com `S T Q Q S S D`. Corrigido com janela de saída correta e transição espacial: saindo sobe 48px/encolhe 1→0.94/opacidade cai em 4 frames; entrando sobe de 56px→0, escala 0.94→1 e `rotateX(8deg→0)` nos últimos 5 frames.

### O que foi entregue
- Flag `estiloFase3?: boolean` (default `false` no baseline) em `src/motor-spec.ts`.
- `src/fase3/contexto.tsx` — contexto por cena com `overlapIn`, `cenaStart` e mapa palavra→frame (timestamps reais), helpers `usarFrameCenaFase3`, `resolverFramePalavraFase3`, `fatorEscalaFase3`.
- `src/fase3/Cartao3D.tsx` — card tátil com `perspective: 1200px`, micro-inclinação `rotateX/rotateY` determinística por frame, sombra multi-camada, borda superior iluminada, ticks laterais, selos `LAB · NN` + termo da cena e micro-indicadores. Posição 44..920 / 172..768 (safe zone respeitada).
- `src/BlocosMotores.tsx` — barras lineares sincronizadas em `BarraQuebrada`, `NumeroComBarra`, `CurvaBezierImpacto`, `PrecisaoAnel`, `MicroBeatsSequencia`, `GradeSemanalCarimbo`; tipografia ampliada em gancho, virada e CTA; CTA com chips `✓ 1G DE PRECISÃO` / `GRAMA POR GRAMA`.
- `src/MotorVendas.tsx` — barra linear condicional, transição espacial no overlap, clip do palco ampliado (172..768) somente na Fase 3 e seta laranja `#FF6B00` animada no fechamento (`SetaCarrinho`, antes declarada mas não renderizada).
- `src/Root.tsx` — composição `BalancaFase3Preview` registrada sem alterar `MotorVendas` (baseline).

### Composição de preview
- `BalancaFase3Preview`: 1080x1920 @ 30fps, 1140 frames, `usarSincronizacaoFase2: true`, `estiloFase3: true`, `mostrarLegendaKaraoke: false`, `usarTakesPorCena: false`, `overlapFrames: 8` e os 6 `eventosSfxPorPalavra` da Fase 2.

### Validação e render
- `npm run validar:sync`: 87 asserts PASS.
- `npm run verificar`: 8 PASS, 0 FAIL, 0 SKIP — SHA-256 dos frames 0/30/90/150/240 idêntico ao baseline.
- Preview 270p (`--scale=0.25 --crf=32 --gl=angle --concurrency=4 --chrome-mode=headless-shell`) renderizado em `tmp_render` e inspecionado.
- Auditoria visual: stills dos frames 160 e 260 (obrigatórios) + 30, 520, 1050 e 383/389/395 (overlap). Ajustes: (1) remover `zIndex: 1` do card que lavava o texto; (2) ampliar clip para 172..768 e revelar selos/borda; (3) corrigir janela de saída do overlap para `duration - 2*overlap`.
- Vídeo final: `out/teste_fase3_balanca.mp4` — 28.584.920 bytes (28,58 MB decimais / 27,26 MiB), H.264, 1080x1920, 1140 frames @ 30 fps.

## AJUSTES FINAIS DA FASE 3 — CONCLUÍDOS

1. **Centralização simétrica do card 3D:** `src/fase3/Cartao3D.tsx` passou de `left: 44 / width: 876` para `left: 160 / width: 760` — margens laterais simétricas de 160px, borda direita em 920 (safe zone) e sem faixa morta à direita. `clipInset` do palco (`src/MotorVendas.tsx`) e `SAFE_ZONE_FASE3` (`src/BlocosMotores.tsx`) acompanharam a nova janela (168..912, 8px de respiro). `BlocoCurvaBezierImpacto` teve tipografia/graph reduzidos no modo Fase 3 e `paddingLeft` de 20px para eliminar texto cortado na borda esquerda.
2. **Fim do flash de card vazio:** `useEntrada` em `src/BlocosMotores.tsx` agora usa o relógio interno deslocado por `ctxF3.overlapIn` e janela de opacidade de 3 frames (com atraso máximo de 2). O conteúdo da cena nova já nasce desenhando no instante em que o card entra — verificado nos stills 280/284/287 (LAB·03→04) e 944/948/951 (LAB·08→09).
3. **Fechamento com vida e CTA único:** o selo superior direito do último card mudou de "DÊ ESSE UPGRADE" para `PASSO FINAL` (um único CTA em `BlocoFechamentoCTA` + seta laranja nativa). `Cartao3D` ganhou prop `ehFechamento` com micro-pulso de borda/brilho (`pulso(frame, 66, ...)`) e flutuação contínua (`cicloFrame(frame, 132)`), ambos determinísticos.

## PALCO VIVO — CONCLUÍDO

`src/fase3/PalcoVivo.tsx` (novo; ativo somente em `estiloFase3`/`ganchoOuroFase4`, injetado em `TemplatePhysical` atrás do card):
- **Grade nítida:** malha em `rgba(15,23,42,0.10)` (10%) + micro-cruzes `+` nos cruzamentos a cada 196px, visíveis após compressão H.264.
- **Camera kick:** a cada troca de cena (`kickFrames` derivados de `inicioSeg - overlapFrames`) deslocamento amortecido de ~32px (`Easing.out(Easing.cubic)`) em direção oposta à entrada do card.
- **Luz reativa ao `tomLuz`:** `alerta` → `#E11D48`, `neutro`/`primaria` → `#1D4EFF`, `produto` → `#00B84C`; cor e posição do gradiente radial migram suavemente entre a valência anterior e a ativa nos 8 frames de overlap.
- **Pulso de SFX:** frames resolvidos de `eventosSfxPorPalavra` com `boom`/`whoosh` disparam pulso de luz de 4–6 frames e micro-zoom `1.00 → 1.015 → 1.00` atrás do card.
- **Segunda paralaxe:** marcas técnicas laterais (fora da área do card) deslizando a 1,5x da velocidade da grade → 3 planos (grade → bordas → card 3D). Vinheta discreta, sem blur e sem fundo branco estéril.

## FASE 4 — CENA DE OURO (GANCHO 0–3,5s) — CONCLUÍDA

- Flag `ganchoOuroFase4?: boolean` (default `false`) em `src/motor-spec.ts`; comprovada em `src/Root.tsx` pela composição `BalancaFase4Preview` (1080x1920 @ 30fps), que herda `BalancaFase3Preview` e liga somente o gancho — `mostrarLegendaKaraoke: false` e `usarTakesPorCena: false` mantidos.
- `src/fase4/GanchoOuro.tsx` (novo): painel opaco centralizado dentro do card com presença visual imediata no frame 0 (sem fade), tipografia sans de alto contraste e coreografia disparada por `encontrarGatilhoPalavra` sobre `pilotos/01_balanca_timestamps.json`:

| palavra | frame exato | segundo | batida visual |
| --- | --- | --- | --- |
| erro | 7 | 0,233 s | selo `ATENÇÃO` + palavra em `#E11D48` com sublinhado âmbar |
| silencioso | 14 | 0,467 s | palavra em `#E11D48` com sublinhado vermelho crescendo |
| sabotando | 69 | 2,300 s | barra/indicador de impacto preenchendo até 72% |
| metade | 93 | 3,100 s | carimbo `−50%` golpeado + linha de quebra + micro-shake de 2–3px amortecido, casado com o `boom` global do frame 93 |

- Saída seca no frame 103 para o bloco `BarraQuebrada` (já desenhado), sem texto duplicado/ghosting.
- Auditoria visual (2 rodadas): stills 0/14/69/93/103/160/260/280/284/287/540/620/860/944/948/951/1050 + preview 270p. Corrigidos: fonte serif → sans, ghosting de texto por painel translúcido → gradiente opaco, barra reagindo no frame exato da palavra e texto da curva cortado à esquerda. Cards sem faixa morta, barras preenchidas, vídeo inferior trocando, Safe Zone respeitada.

### Validação e render da Fase 4
- `npm run validar:sync`: 87 asserts PASS.
- `npm run verificar`: 8 PASS, 0 FAIL, 0 SKIP — SHA-256 dos frames 0/30/90/150/240 idêntico ao baseline (composição `MotorVendas` intacta).
- `out/teste_fase4_balanca.mp4`: 30.830.391 bytes (30,83 MB decimais / 29,41 MiB), H.264, 1080x1920, 1140 frames @ 30 fps.

## FASE 4B — PALCO CINEMA 3D (CONCLUÍDA)

### Flag e composição
- `estiloCinema3D?: boolean` (default `false`) em `src/motor-spec.ts`. Baseline `MotorVendas` intacto: checagem 4 (SHA-256 dos frames 0/30/90/150/240) PASS.
- `BalancaFase4BPreview`: 1080x1920 @ 30fps, 1140 frames, herda `BalancaFase4Preview` e liga `estiloCinema3D: true`, mantendo `usarTakesPorCena: false` e `mostrarLegendaKaraoke: false`.

### Componentes criados
- `src/components/PalcoVivo3D.tsx` — fundo vivo por atmósfera: gancho/dor/alerta/fechamento em `#0B1220→#111C33`, olhômetro/virada/rotina em claro luminoso, curva/visor 1g em azul-escuro técnico. 3 orbes em órbita elíptica (`Math.sin`/`cicloFrame`), grade 3D em perspectiva deslizando, 22 micro-partículas em paralaxe, camera kick amortecido nas trocas, halo reativo a boom/whoosh, scanlines e vinheta. Sem `Math.random`, `Date.now` ou blur.
- `src/components/OndinhaVoz.tsx` — onda vetorial SVG na base do palco (x 168..912, y 770..796), dentro da Safe Zone e fora do card. Amplitude/brilho crescem dentro das palavras de `timestamps.words` e relaxam nas pausas; 100% determinístico (`interpolate` + `Math.sin`), sem decodificação de áudio.
- `src/components/MicroHudContador.tsx` — badge técnico no canto seguro (left 44, top 154) com `00:37 → 00:00` em `tabular-nums` e 3 barras de ritmo pulsantes. Nenhuma simulação de transmissão.
- `src/components/Janela3D.tsx` — substitui o card reto por janela translúcida (`perspective: 1200px`, `rotateY(-5→5deg)`, borda especular, sombra profunda, entrada `spring`). 1–2 janelas satélites com `translateZ` e delay de 6–10 frames, reposicionadas dentro de `src/safe-zones.ts`. Fechamento com contorno animado e selo `PASSO FINAL` (CTA único).
- `src/fase4/GanchoCinema3D.tsx` — gancho sem card branco: tipografia gigante direto no palco escuro, `SABOTANDO` saindo 4 frames antes do impacto, `−50%` segurando do frame 91 ao 112 e corte seco revelando a janela de dados.

### Correções do render anterior
1. `S` de `SEU RESULTADO NA SEMANA` (LAB · 02): o painel opaco do gancho cobria o rótulo; no 4B o gancho passa a camada escura fora do clip e o rótulo ganha `paddingLeft: 24` / fonte 17 — leitura integral.
2. Cruzamento em 00:03.00: barra `SABOTANDO` com.opacidade caindo em `[metade−8, metade−4]`, desaparecendo no frame 89, antes do `−50%` no frame 93 (também aplicado ao `GanchoOuro` da Fase 4).
3. Checklist (LAB · 07): os 3 itens passam a entrar vivos desde o frame 0 (escada de 9 frames) com batidas pulsantes e barra contínua; os golpes/acentos seguem as palavras reais `potinho` (frame rel. 68), `sujar` (86) e `zera` (192). Fim da tela branca parada.
4. Fechamento: `overlapOut = 0` na última cena do 4B — janela iluminada e CTA seguem até o último frame, sem esvaziamento no crossfade final.

### Auditoria visual (3 rodadas, 270p + stills full)
- Preview 270p renderizado em `tmp_render`; stills inspecionados nos frames 0/90/100/112/160/260/620/1050/1139.
- Rodada 1: HUD e ondinha estavam dentro do `clipPath` do palco e invisíveis → movidos para fora do clip; `S` ainda na borda → padding ampliado; checklist com 2 itens vazios → escada viva; último frame vazio → overlapOut zero.
- Rodada 2: janelas satélites cortadas na margem e com contraste baixo → reposicionadas dentro da safe zone e desenhadas acima do vidro.
- Rodada 3: satélite esquerdo cobria o subtexto do fechamento → deslocado para topo 118. Aprovado: palco/grade visíveis, contraste alto, vídeo inferior trocando, gráficos preenchidos, cores da paleta, Safe Zone respeitada, barra e cartões sem espaço morto.
- `tmp_render` limpo ao final.

### Validação e render da Fase 4B
- `npm run validar:sync`: todos os asserts PASS.
- `npm run verificar`: 8 PASS, 0 FAIL, 0 SKIP — SHA-256 idêntico ao baseline.
- `out/teste_fase4b_balanca.mp4`: 35.629.983 bytes (35,63 MB decimais / 33,98 MiB), H.264, 1080x1920, 1140 frames @ 30 fps.

## PRÓXIMO PASSO
Aguardar decisão humana para promover a sincronização Fase 2/4B à composição principal (aceitar novo visual) e confirmar fontes de dado pendentes do piloto.

## DECISÕES JÁ TOMADAS
- Arquétipo por produto (TECH_SPEC no piloto).
- Paleta do render atual (#2563EB azul, #10B981 verde).
- testes/ e baseline são somente leitura para o agente.
- AO VIVO proibido (usar ANÁLISE REAL).
- Flag `usarTakesPorCena` padrão false; flag `usarSincronizacaoFase2` padrão false; flag `estiloFase3` padrão false; flag `ganchoOuroFase4` padrão false (previews dedicados ligam true). Legenda karaoke desligada nos previews Fase 3 e Fase 4. Um único CTA no fechamento (`PASSO FINAL` no selo).
- Timestamps sempre via import estático de JSON; nunca `fs.readFileSync` em componentes React.

## PENDÊNCIAS HUMANAS
- Dados do piloto sem origem confirmada (fonteDoDado = estimativa_propria PENDENTE).
- Decisão sobre promover Fase 2 ao visual principal.

## COMANDOS
- `npm run verificar`
- `npm run validar:sync`
- `npm run validar:schema`
- `npm run validar:piloto`
- `npx remotion render BalancaFase2Preview out/teste_fase2_balanca.mp4 --gl=angle --concurrency=4 --chrome-mode=headless-shell`
- `npx remotion render BalancaFase3Preview out/teste_fase3_balanca.mp4 --gl=angle --concurrency=4 --chrome-mode=headless-shell`
- `npx remotion render BalancaFase4Preview out/teste_fase4_balanca.mp4 --gl=angle --concurrency=4 --chrome-mode=headless-shell`
- `npx remotion render BalancaFase4BPreview out/teste_fase4b_balanca.mp4 --gl=angle --concurrency=4 --chrome-mode=headless-shell`
- `npx remotion still MotorVendas out/X/frame_000.png --frame=0`

## REGRAS
- Nunca declarar algo feito sem saída real de `npm run verificar`.
- Máximo 5 ciclos por etapa.
- Parar e perguntar se precisar de decisão humana.

## 2026-12-12 — Nova Direção: abertura v2 (branch exp/nova-direcao-v1)
- `scripts/gerar-ativo.mjs`: gerador Nano Banana (`gemini-2.5-flash-image`, `responseModalities:["IMAGE"]`, chave de `.env` lida sem impressão) com recorte chroma via FFmpeg (`chromakey`+`despill`) para PNG alfa real. Bloqueio real: API retornou HTTP 429 com quota free-tier `limit: 0` em todos os modelos de imagem (tentar de novo ~15h / ativar billing). Chave usada é auth key `AQ.` — o `.env` local trazia prefixo legado `AIzaSy` colado antes dela; corrigido localmente e o script normaliza esse caso. `.env` confirmado no `.gitignore` (nunca commitado).
- PNG interino `public/nova-direcao/balanca.png` (606×486, alfa canto 0 / centro 255) rasterizado do vetor existente via PIL enquanto a cota não libera; rodar o script quando liberar para trocar pelo ativo Nano Banana final.
- Abertura: SFX grave `public/nova-direcao/sfx_impacto_grave.mp3` derivado de `sfx/boom.mp3` via FFmpeg (pitch-down 0,55× + reforço de sub-grave 70/150 Hz, 0,96s) aplicado no frame da batida; `-50%` reposicionado acima da balança (objeto desce +90px na tensão) com sombra limpa — 100% legível nos frames 35/55; overscan de 64px nos 4 lados dos contêineres do fundo escuro (fresta clara do shake eliminada, conferida no frame 10); texto `PALCO SUPERIOR` removido e grade viva em duas camadas determinísticas reforçada no palco branco (frames 60–75).
- Provas: `npm run verificar` 8 PASS / 0 FAIL (SHA-256 idêntico); `out/nova-direcao/abertura.mp4` (--frames=0-75 --scale=0.5) e stills 10/35/55/75 inspecionados (shake sem fresta, número legível, grade/régua ANSÁLISE REAL e vídeo inferior OK). `tmp_render` limpo ao final.

## 2026-12-12 — Nova Direção: abertura v3 (branch exp/nova-direcao-v1)
- API 1-shot: `scripts/gerar-ativo.mjs` limitado a 1 modelo/1 chamada (`gemini-2.5-flash-image`, sem retry/loop) — `API_ERRO 429` (cota free-tier `limit: 0`, retry sugerido ~14h10). Sem segunda tentativa.
- PNG real: origem `Gemini_Generated_Image_h1ajs5h1ajs5h1aj.jpeg` (1152x864, visor `0g` limpo sem fantasma) recortada por `scripts/recortar-branco.py` (flood conectado + anel feather/decontaminação; corrigido `NameError mundo`) → `public/nova-direcao/balanca.png` 903x521, alfa canto 0 / centro 255, sem halo serrilhado nos stills escuros. `MotorVendasNovaDirecao` renderiza `staticFile('nova-direcao/balanca.png')`.
- SFX físicos secos/adultos (síntese determinística Python/FFmpeg, sem download, zero reverb/laser): `sfx_baque_seco.mp3` 0,22s (sweep 105→62 Hz + baque grave), `sfx_clique_mecanico.mp3` 0,07s (impulsos secos), `sfx_ar_limpo.mp3` 0,25s (ruído filtrado c/ envelope cosine). Plugados em `config.ts` nos frames 9 (batida), 48 (trava `-50%`) e 60 (corte).
- Provas: `npx tsc --noEmit` 0 erros; `npm run verificar` 8 PASS / 0 FAIL (SHA-256 idêntico); `out/nova-direcao/abertura.mp4` 632.316 bytes (--frames=0-75 --scale=0.5) e stills `frame_10/35/55/75.png` inspecionados (PNG sem halo no fundo escuro, `-50%` vermelho legível no frame 55, régua `ANÁLISE REAL` e vídeo inferior OK no 75). `.env` no `.gitignore`, fora do commit.

## 2026-12-12 — Nova Direção: prova 5s Template Editorial Técnico Claro (branch exp/nova-direcao-v1)
- Composição isolada `TemplateEditorialProva` (150 frames @ 30fps, 1080x1920) em `src/nova-direcao/TemplateEditorialProva.tsx`, registrada em `src/Root.tsx` sem alterar `01_balanca`, `MotorVendas`, `testes/`, baseline SHA-256, `CLAUDE.md` ou `_legacy`. Palco superior claro `#F6F5F1` com radial `#FFFFFF→#EEEDE8`, grade técnica viva determinística por `frame` (malha `rgba(37,99,235,0.08)` + sub-grade `rgba(20,20,20,0.04)` em deriva lenta), cruzes `+`, réguas milimétricas nas bordas do conteúdo e retículos azul `#2563EB`/verde `#059669` junto ao cabeçalho `RELATÓRIO TÉCNICO`; cartões brancos 16px com borda `rgba(20,20,20,0.08)` e sombra suave.
- Divisória 800–900: linha fina + micro-escalas + barra de progresso azul→verde 0–100% nos 150 frames + cápsula grafite `#27272A` com texto `ANÁLISE REAL`. Inferior 900–1920: take real `01_gancho.mp4` em `<Loop(113)>` (`center 35%`) + pílula `rgba(255,255,255,0.92)` dentro de `src/safe-zones.ts` (termina em 1540px), texto `TESTE EM BANCADA` → `DEMONSTRAÇÃO` na Cena 2.
- Cena 1 (0–75): `balanca.png` com sombra de contato (elipse radial) à esquerda; cartão à direita com easing cúbico firme sem quique (`ERRO COMUM` + filete vermelho, `-50%` em `#C81E1E`, `na precisão sem tara`, `DIFERENÇA CRÍTICA` + barra animada). Cena 2 (75–150): crossfade+deslize curto frames 71–83 para `A OLHO` (cinza, barra curta) x `PRECISÃO 1g` (verde `#059669`, escala azul discreta, barra até 94%). Zero partículas/laser/shake/spring; SFX secos existentes em volume discreto (clique frame 24 @0.45, ar frame 75 @0.35).
- Provas: `npx tsc --noEmit` 0 erros; `npm run verificar` 8 PASS / 0 FAIL (SHA-256 idêntico, compliance OK). Render `--scale=0.5 --frames=0-149` (o CLI rejeita `0-150` fora do intervalo 0–149 de uma composição de 150 frames): `out/nova-direcao/template_editorial.mp4` 1.348.431 bytes, H.264+AAC, 540x960, 150 frames, 5,0s; stills `frame_030.png`/`frame_115.png` em `out/nova-direcao/`. Auditoria visual em 2 rodadas sobre os stills 30/115: (1) faixa vazia sob os cartões e régua cruzando `REF. 01` → cartões/objeto reposicionados e ampliados, cabeçalho encurtado; (2) palco/grade visíveis, contraste alto, barras preenchidas, vídeo inferior trocando sem congelar, pílulas legíveis e Safe Zone respeitada. `tmp_render` limpo ao final.

## 2026-12-12 — Nova Direção: Comercial 6s v2 — abertura escuro→claro, fundo vivo, acabamento (branch exp/nova-direcao-v1)
- `src/nova-direcao/Comercial6s.tsx` lapidado (180 frames @ 30fps, registrado em `src/Root.tsx` + fontes locais Anton/Inter em `public/fonts/`), sem tocar `01_balanca`, `MotorVendas`, `testes/`, baseline SHA-256, `CLAUDE.md` ou `_legacy`; take inferior intocado (`Loop 113`, `center 35%`).
- Abertura 0–70: frame 0 em tela cheia sobre grafite `#111418` (radial de estúdio + overscan 1.06 nas metades, sem fresta); calma tensa com linha/foco central 0–9 → `balanca.png` despenca grande, bate no frame 9 (squash + screen shake amortecido + clarão, SFX `sfx_baque_seco.mp3`); zoom lento contínuo + título Anton `ERROU A MEDIDA?` (branco, `MEDIDA` em `#E11D48`) batendo acima do produto frames 14–55; corte frames 55–70 com linha luminosa em `y=900` (SFX `sfx_ar_limpo.mp3`), metades escuras se abrem revelando palco claro + take, régua `RAIO-X` nascendo do corte e balança pousando no palco superior com sombra de contato em duas camadas.
- Palco claro 70–180: base off-white `#F4F3EE` com luz radial viva reativa (calor vermelho/âmbar em `±50g` → frescor verde/azul em `1g/RESOLVIDO`), grade dupla determinística por frame (malha ardósia 44px a ~10% + sub-grade 26px em deriva inversa), micro-cruzes `+`, vinheta, réguas laterais/inferior de moldura, camera kick de 22px na virada (frame 132) e linhas de cota azul/verde se desenhando para a balança pousada sobre o card.
- Card 3D com acabamento premium: sombra física multi-camada, filete superior colorido nítido + highlight, micro-indicador de 5 segmentos acendendo em sequência na solução, flutuação contínua após o carimbo `RESOLVIDO` (nunca congela); virada `SEM TARAR/±50g` → `COM TARA/1g` mantida. Pílula inferior descida para topo 1480 (termina 1534 ≤ 1540), nascendo só com o split.
- Provas: `npx tsc --noEmit` 0 erros; `npm run verificar` 8 PASS / 0 FAIL (SHA-256 idêntico, compliance OK, zero "AO VIVO"); `renders/MotorVendasComercial6s_v2_540p.mp4` 1.559.542 bytes (--frames=0-179 --scale=0.5, 540x960) + stills `comercial6s_v2_frame_000/010/040/062/100/155.png` em `out/nova-direcao/`. Auto-auditoria visual em 2 rodadas sobre os 6 stills: (1) pílula vazia visível na abertura escura, subtítulo do gancho atrás da balança, faixa escura entre palco e régua no corte, micro-indicador escondido sob o carimbo → correções aplicadas; (2) frames aprovados — palco/grade/cotas visíveis, contraste alto, título legível, card/balança preenchendo o palco, vídeo inferior trocando, Safe Zone respeitada. `tmp_render` limpo ao final. PARAR aqui e aguardar aprovação antes de estender para os 35s.

## 2026-12-12 — Nova Direção: Comercial 35s completo draft scale 0.5 (branch exp/nova-direcao-v1)
- Composição nova `MotorVendasComercial35s` (1080x1920 @ 30fps, 1050 frames = 35,0s) em `src/nova-direcao/Comercial35s.tsx`, registrada em `src/Root.tsx` sem alterar composições existentes; `01_balanca`, `MotorVendas`, `testes/`, baseline SHA-256, `CLAUDE.md` e `_legacy` intactos. O trabalho pré-existente não-commitado `MotorVendasDesignCheck` (já registrado no worktree) foi preservado e incluído no mesmo commit para manter o `Root.tsx` consistente.
- Gancho invertido 0–75: tela cheia grafite `#111418` com overscan 1.06; `balanca.png` despenca grande do topo, bate no frame 8 (screen shake amortecido + clarão, `sfx_baque_seco.mp3`), título Anton limpo `ERROU A MEDIDA?` centro-alto sem filete solto, zoom contínuo 1.03→1.18; frames 60–75 linha luminosa em `y=900` (`sfx_ar_limpo.mp3`), metades escuras se abrem revelando palco claro + take real, produto contínuo pousa à esquerda com sombra de contato, régua e cápsula `RAIO-X` nascem do corte.
- Palco editorial claro 75–1050: base `#F5F4F0→#EEEDE8` radial, malha em deriva contínua determinística, cruzes finas e réguas milimétricas nas bordas; balança inteira à esquerda com cotas; cards limpos à direita — Erro `SEM TARAR`/`±50g` `#C81E1E` (75–270), Consequência `DIFERENÇA`/`+45%` com contagem por palavra (270–480), Comparativo `A OLHO (estimativa)` x `PRECISÃO 1g` `#059669` (480–660), Solução `COM TARA`/`1g` + carimbo `RESOLVIDO` no toque (660–930), CTA único escuro `PASSO FINAL`/`DÊ ESSE UPGRADE` com pulso suave (930–1050). Divisória 800–900 com progresso azul→verde ponta a ponta (0→1080px nos 1050 frames) e cápsula `RAIO-X`; take inferior `Loop 113` contínuo, sem selo e sem pílula.
- Sincronia via `encontrarGatilhoPalavra` sobre `pilotos/01_balanca_timestamps.json` (frames reais): erro 7, colher 214, prato 257, olhômetro 269, quarenta 335, cinco 346, cento 358, peso 370, semana 417, balança 536, digital 550, jogo 571, prato 739, zera 776, toque 798 (carimbo + `sfx_clique_mecanico.mp3`), precisão 894, grama 923, upgrade 1042.
- Provas: `npx tsc --noEmit` 0 erros; `npm run verificar` 8 PASS / 0 FAIL (SHA-256 idêntico, compliance OK). Draft `renders/MotorVendasComercial35s_draft.mp4` 8.991.758 bytes (`--scale=0.5`, H.264+AAC, 540x960, 1050 frames @ 30fps, 35,000s via ffprobe) + stills `comercial35s_frame_0008/0035/0070/0200/0450/0700/0950/1040.png` (e auditoria 0560/0850) em `out/nova-direcao/`. Auto-auditoria visual em 3 rodadas sobre os stills: (1) sombra descolada do produto, rótulo `1g` fora da Safe Zone, cards altos com vazio inferior, subtítulos quebrando em 2 linhas → sombra recolada, rótulo reposicionado, cards 480→400px com respiro redistribuído e subtítulos em 1 linha; (2) carimbo `RESOLVIDO` sobre o subtítulo da solução → filete encurtado e carimbo descido; (3) bloco da solução subido e carimbo recolocado abaixo do subtítulo — frames aprovados (palco/grade/cotas visíveis, contraste alto, vídeo inferior trocando, Safe Zone respeitada). `tmp_render` limpo ao final.

## 2026-12-12 — Nova Direção: MotorVendasRitmo35s ritmo 6s + template limpo + locução (branch exp/nova-direcao-v1)
- Composição nova `MotorVendasRitmo35s` (1080x1920 @ 30fps, 1050 frames) em `src/nova-direcao/Ritmo35s.tsx`, registrada em `src/Root.tsx` sem alterar composições existentes; `01_balanca`, `MotorVendas`, `testes/`, baseline SHA-256, `CLAUDE.md` e `_legacy` intactos. Skill `motion-design`: curvas `Easing.bezier(0.16,1,0.3,1)` nas entradas, `spring` firme (damping 18–20, stiffness 200–220) nos impactos, stagger de 1–3 frames, contadores arrancando na entrada do bloco e travando em ≤16 frames, micro-deriva contínua (grade, produto flutuando, cards com respiro) — nada parado por mais de 1s.
- Arco: EXPLOSÃO 1 (0–75) take real tela cheia com vinheta suave, `ERROU A`/`MEDIDA?` Anton (branco/vermelho `#E03131`) com impacto seco frames 0–8 e corte em duas metades frames 63–75 (`sfx_ar_limpo`) abrindo o 50/50; ERRO (75–480) em blocos curtos — `SEM TARAR`/`±50g`, variação diária (SEG 28g/TER 47g/QUA 19g/QUI 52g em cascata), acúmulo `+45%` com colunas da semana, `A CONTA NÃO FECHA` com barra de desvio; EXPLOSÃO 2 (480–570) tela cheia escura `#151515`, balança grande, virada vermelho→verde `PRECISÃO` na palavra `balança` (frame 502), reabertura limpa frames 558–570; SOLUÇÃO (570–930) — comparativo `A OLHO` x `PRECISÃO 1g`, `COM TARA`/`1g` com medidor de estabilidade travando em `0.0g` e carimbo `RESOLVIDO` na palavra `toque` (frame 747), `GRAMA POR GRAMA` com barras estáveis iguais; EXPLOSÃO 3 (930–1050) herói escuro, selo `PASSO FINAL`, CTA único `DÊ ESSE UPGRADE` com pulso limpo e seta laranja `#FF6B00` no canto inferior esquerdo.
- Template limpo aprovado: palco claro `#F4F0E8` com grade cinza em deriva lenta contínua, cruzes `+` e réguas cinzas sutis nas bordas, produto à esquerda com sombra de contato; divisória com progresso `#2563EB`→`#16A34A` ponta a ponta (0→100% nos 1050 frames) e cápsula escura `RAIO-X` com ponto verde `#22C55E`; metade inferior com take real limpo (`01_gancho` até 480, `03_prato_tara` da volta), zero texto/pílula por cima. Zero ocorrências dos textos proibidos, zero legenda, zero linha solta/cantoneira no palco creme.
- Áudio: locução real `public/pilotos/01_balanca_audio.mp3` ligada (`playbackRate` 37,42s→35s proporcional, gatilhos de `src/audio/sync.ts` divididos pela mesma taxa: colher 200, prato 240, olhômetro 252, peso 324, semana 365, balança 502, prato 692, zera 726, toque 747, precisão 836, exata 857, grama 863, upgrade 975) + SFX secos `sfx_baque_seco`/`sfx_clique_mecanico`/`sfx_ar_limpo` em todas as trocas de bloco, entradas de gráfico e impactos, sempre abaixo da voz.
- Provas: `npx tsc --noEmit` 0 erros; `npm run verificar` 8 PASS / 0 FAIL (SHA-256 idêntico, compliance OK). Draft `renders/MotorVendasRitmo35s_draft.mp4` 8.757.406 bytes (`--frames=0-1049 --scale=0.5`, H.264+AAC, 540x960, 1050 frames @ 30fps, 35,008s via ffprobe; volumedetect mean −22,8 dB / max −4,7 dB confirma voz+SFX ativos). Auto-auditoria visual em 2 rodadas sobre stills extraídos dos frames 20/120/220/340/430/520/620/760/880/1000: (1) linha QUI cortada no card A2, subtítulo de B3 cortado e explosões escuras com vazio inferior → título/barras compactados em A2 e B3 e explosões 2/3 recentralizadas com produto maior; (2) frames aprovados — palco/grade visíveis, contraste alto, gráficos preenchidos, take inferior trocando sem congelar, Safe Zone respeitada. `tmp_render` limpo ao final.
