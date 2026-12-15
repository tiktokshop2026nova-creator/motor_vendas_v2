# Catálogo Oficial do Chassi (`ChassiRaioX`)

Auditoria técnica gerada a partir de `src/layouts/ChassiRaioX.tsx`, `src/produtos/balanca_01/dados.ts`, `src/presets/movimentos.tsx`, `src/temas/palcos.ts` e `src/tokens/palcoTema.ts`.

---

## 1. Estrutura Geral e Contrato de Entrada (`ProdutoVideoConfig`)

O chassi é renderizado pelo componente `ChassiRaioX` (`src/layouts/ChassiRaioX.tsx`) com dimensões fixas em `CHASSI_DIMENSOES`:

| Constante | Valor | Observação |
| --- | --- | --- |
| `largura` × `altura` | `1080 × 1920` | Canvas vertical 9:16 |
| `splitY` | `960` | Divisória 50/50 (metade superior `0..960`, metade inferior `960..1920`) |
| `fpsPadrao` | `30` | FPS padrão quando `fps` não é informado |
| `safeZoneTopo` | `x: 48..920`, `y: 270..900` | Zona segura da metade superior (UI do TikTok) |
| `CHASSI_CAIXA_PNG_PADRAO` | `700 × 430` | Caixa fixa (`objectFit: 'contain'`) usada por `CaixaCentralPngChassi` |

### Props de `ChassiRaioX` (`ChassiRaioXProps`)
- `config: ProdutoVideoConfig` (obrigatória)
- `palcoTema?: PalcoTema` (`'claro' | 'escuro' | 'claroColorido'`; sobrescreve `config.palcoTema`, padrão `'claroColorido'`)
- `efeitoAbertura?: 'nenhum' | 'tremor_impacto'` (sobrescreve `config.efeitoAbertura`, padrão `'nenhum'`; quando `'tremor_impacto'`, aplica o *screen shake* exponencialmente amortecido nos primeiros 16 frames: `frame < 16 ? 10 * Math.exp(-frame / 4) : 0`)

### Campos de `ProdutoVideoConfig` (usados em `dados.ts`)

| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `id` | `string` | Sim | Identificador do produto/composição |
| `nomeProduto` | `string` | Sim | Nome descritivo do produto |
| `palcoTema` | `'claro' \| 'escuro' \| 'claroColorido'` | Não | Tema de palcos (padrão `'claroColorido'`) |
| `efeitoAbertura` | `'nenhum' \| 'tremor_impacto'` | Não | Efeito opcional de tremor na abertura (`frames 0..15`, padrão `'nenhum'`) |
| `audio` | `string` | Não | Caminho `staticFile` da locução principal |
| `audioVolume` | `number` | Não | Volume da locução principal e por cena (padrão `1`) |
| `duracaoTotalFrames` | `number` | Sim | Duração base em frames (ajustada por `calcularMetadataChassi` e `sincronizarCenasComAudio` se houver áudio real com diferença `> 4` frames) |
| `fps` | `number` | Não | FPS (padrão `30`) |
| `picosTremor` | `readonly number[]` | Sim | Frames exatos em que dispara o tremor de câmera de 6 frames (`calcularTremorPico`) |
| `cortinaTransicao` | `{ inicio: number; duracao: number }` | Não | Cortina de cima para baixo da Cena 0 (gancho) revelando a cena seguinte |
| `cortinaRaioX` | `CortinaRaioXConfig` | Não | Cortina nativa que sobe do `y=960` para tela cheia e retorna ao 50/50 |
| `semanticaTimeline` | `readonly SemanticaFrame[]` | Sim | Array `{ frame, valencia: 'erro' \| 'controle' \| 'atencao' }` (declarado no contrato; atualmente não consumido por `FundoTemplateVivo`) |
| `glowYKeyframes` | `{ frames: readonly number[]; valores: readonly number[] }` | Sim | Keyframes de altura de brilho (declarado no contrato; atualmente não consumido por `FundoTemplateVivo`) |
| `cenas` | `readonly CenaConfig[]` | Sim | Lista ordenada das cenas da metade superior |
| `takesInferiores` | `readonly TakeInferiorSegmento[]` | Sim | Segmentos de vídeo/imagem da metade inferior (`y = 960..1920`) |
| `flashes` | `readonly FlashEvento[]` | Sim | Flashes brancos ou vermelhos na metade superior |
| `ticksDisplay` | `{ frames: readonly number[]; arquivo: string; duracao: number; volume: number }` | Não | Sequências de áudio de ticks sincronizadas por frame |
| `sfx` | `readonly SfxEvento[]` | Sim | Eventos de efeito sonoro `{ frame, duracao, arquivo, volume }` |

---

## 2. Tipos de Cena / Layout (`CenaConfig`) e Suas Props

Todas as cenas aceitam os campos base:
- `id: string`
- `tipo`: um dos 7 tipos abaixo
- `inicio: number` e `fim: number` (em frames)
- `palco: 'gancho_escuro' | 'palco_claro' | 'cta_escuro'` (em `cta_fechamento`, tipado como `'cta_escuro'`)
- `audioSrc?: string` e `audioDuracaoSeg?: number` (locução individual por cena; quando presente em ao menos uma cena, `sincronizarCenasComAudio` recalcula `inicio`/`fim` sequencialmente pela duração real de cada áudio)

### 2.1 `gancho_display` (`CenaGanchoDisplayConfig`)
Palco típico de abertura com título em 2 linhas, visor digital com contagem pseudoaleatória determinística que trava em um valor final e pílula inferior pulsante.

- `titulo`:
  - `linha1: string`, `linha1Frame: number`
  - `linha2: string`, `linha2Frame: number`
  - `linha2EmCaixaVermelha?: boolean` (padrão `true` — se `false`, usa `TextoContornado`)
  - `fontSize?: number` (padrão `118`)
  - `top?: number` (padrão `250`)
- `display`:
  - `frameEntrada: number`, `frameTrava: number`
  - `largura?: number` (padrão `820`), `altura?: number` (padrão `195`), `top?: number` (padrão `538`)
  - `labelNormal: string`, `labelTravado: string`
  - `valorTravado: string`
  - `marcosContagem: readonly number[]`
  - `valorMin?: number` (padrão `18`), `valorSpan?: number` (padrão `165`), `sufixo?: string` (padrão `'g'`), `seed?: number` (padrão `917`)
- `pilula`:
  - `texto: string`, `frameEntrada: number`, `framePulsoInicio: number`
  - `largura?: number` (padrão `440`), `altura?: number` (padrão `90`), `top?: number` (padrão `762`), `fontSize?: number` (padrão `40`)

### 2.2 `objeto_mira` (`CenaObjetoMiraConfig`)
Objeto PNG centralizado dentro de anéis concêntricos giratórios, sombra de contato e mira técnica em SVG que entra das laterais, hesita e alterna para alerta.

- `titulo`:
  - `linha1: string`, `linha1Frame: number`
  - `linha2Prefixo: string`, `linha2PrefixoFrame: number`
  - `linha2Destaque: string`, `linha2DestaqueFrame: number` (sempre renderiza `CaixaVermelhaDestaque`)
  - `fontSize?: number` (padrão `100`), `top?: number` (padrão `262`)
- `objeto`:
  - `src: string`
  - `tamanho?: number` (padrão `400`), `tamanhoAnel?: number` (padrão `520`)
  - `centroX?: number` (padrão `540`), `centroY?: number` (padrão `690`)
  - `frameAbertura: number`, `framePiscada?: number`
- `mira`:
  - `frameEntrada: number`, `frameHesitacao: number`, `frameAlerta: number`

### 2.3 `medidor_progresso` (`CenaMedidorProgressoConfig`)
Medidor semicircular em PNG revelado por `clipPath`, com varredura especular, ponteiro SVG animado que percorre 3 estágios (`m0` → `m1` → `m2`), onda de choque e pílulas marcadoras com hastes.

- `titulo`:
  - `prefixo: string`, `framePrefixo: number`
  - `destaque: string`, `frameDestaque: number`
  - `subtitulo: string`, `frameSubtitulo: number`
  - `fontSize?: number` (padrão `100`), `subtituloFontSize?: number` (padrão `52`), `top?: number` (padrão `270`)
- `medidor`:
  - `src: string`, `largura: number`, `refLargura: number`, `refAltura: number`, `top: number`
  - `cyOffset: number`, `rInner: number`, `rMid: number`, `rOuter: number`
  - `frameReveal: number`, `duracaoReveal: number`, `frameBrilho: number`, `duracaoBrilho: number`
- `marcadores: readonly MarcadorMedidorConfig[]` (o renderizador lê índices `0`, `1` e `2`):
  - `rotulo: string`, `frameInicio: number`
  - `degInicial: number`, `degAlvo: number`, `degDuracao: number`
  - `x: number`, `y: number`
  - `cor: string`, `corFundo: string`, `corBorda: string`, `corTexto: string`
  - `alerta?: boolean`, `frameTremorApos?: number`

### 2.4 `confronto_duplo` (`CenaConfrontoDuploConfig`)
Dois objetos PNG entrando das laterais com rastro de movimento, rótulos abaixo, placa de vidro/pedestal opcionais (controlados pelo tema) e símbolo central de impacto.

- `titulo`:
  - `linha1: string`, `frameLinha1: number`
  - `linha2Prefixo: string`, `linha2Destaque: string`, `frameLinha2: number`
  - `fontSize?: number` (padrão `100`), `top?: number` (padrão `262`)
- `placaVidro?`: `{ frameEntrada: number; top: number; altura: number }` (só renderiza se `tema.placaVidro.ativa` for `true`)
- `esquerda` e `direita` (`ObjetoConfrontoConfig`):
  - `src: string`, `largura: number`, `origLargura: number`, `origAltura: number`, `left: number`, `top: number`
  - `espelhar?: boolean`
  - `frameEntrada: number`, `frameRastroFim: number`, `frameRastroFadeInicio: number`
  - `direcao: 'esquerda' | 'direita'`, `frameAssentamento?: number`
  - `rotulo: string`, `rotuloX: number`, `rotuloY: number`, `rotuloFrame: number`
  - `estiloRotulo: 'cheia' | 'rasa'`
- `simboloImpacto`:
  - `simbolo?: string` (padrão `'≠'`; renderiza o SVG `≠` quando `'≠'` ou omitido, e badge 3D estilizada para qualquer outra string como `'VS'`, `'×'`, `'→'`), `frameInicio: number`, `framePulsoInicio: number`, `x: number`, `y: number`, `tamanho?: number` (padrão `150`)

### 2.5 `semana_acumulo` (`CenaSemanaAcumuloConfig`)
Gráfico vertical de colunas acumulativas com blocos tipográficos na base, linha tracejada de limite e destaque de estouro com ícone X e anel expansivo.

- `titulo`:
  - `linha1: string`, `linha1Frame: number`
  - `linha2Prefixo: string`, `linha2PrefixoFrame: number`
  - `linha2Destaque: string`, `linha2DestaqueFrame: number`
  - `fontSize?: number` (padrão `84`), `top?: number` (padrão `248`)
- `frameImpactoFinal: number`
- `dias: readonly DiaSemanaAcumuloConfig[]`:
  - `rotulo: string`, `frameAtivacao: number`, `alturaPct: number`, `cor: string`, `estourarVermelho?: boolean`

### 2.6 `dois_tempos_foco` (`CenaDoisTemposFocoConfig`)
Cena dividida em dois tempos sequenciais dentro do mesmo intervalo, com quadro técnico HUD (`HudQuadroTecnico`) e pílulas translúcidas.

- Props opcionais no nível da cena (ou dentro de `tempo1`/`tempo2`, onde o campo interno tem precedência):
  - `seloEsquerdo?: string` (padrão `'5% CRÍTICO'`; string vazia `''` oculta a pílula do Tempo 1)
  - `seloDireito?: string` (padrão `'0.1g PRECISÃO'`; string vazia `''` oculta a pílula superior do Tempo 2)
  - `rotuloDado?: string` (padrão `'DADO EXATO'`; string vazia `''` oculta a pílula inferior do Tempo 2)
  - `mostrarBarraBateria?: boolean` (padrão `true`; `false` oculta a barra vermelha de descarga sob o objeto do Tempo 1)
- `tempo1`:
  - `inicio: number`, `fim: number`
  - `tituloLinha1: string`, `tituloLinha2?: string`
  - `fontSize?: number` (padrão `82`), `top?: number` (padrão `248`)
  - `src: string`, `tamanho?: number` (padrão `700`; internamente multiplicado por `1.18 * 1.15`)
  - `seloEsquerdo?: string`, `mostrarBarraBateria?: boolean`
- `tempo2`:
  - `inicio: number`, `fim: number`, `frameTrava: number`
  - `tituloLinha1: string`, `tituloDestaque?: string` (renderizado em verde `#059669`)
  - `fontSize?: number` (padrão `86`), `top?: number` (padrão `248`)
  - `src: string`, `tamanho?: number` (padrão `420`; internamente multiplicado por `1.18 * 1.15`)
  - `valorExato?: number` (padrão `150`), `valorInicial?: number` (valor alvo alternativo quando `valorExato` é omitido, ou início da contagem quando ambos são passados; padrão `150` / início `4`)
  - `sufixo?: string`, `unidade?: string` (`unidade ?? sufixo ?? 'g'`)
  - `seloDireito?: string`, `rotuloDado?: string`

### 2.7 `cta_fechamento` (`CenaCtaFechamentoConfig`)
Cena de fechamento e chamada para ação sobre fundo escuro (`cta_escuro`), com três variantes visuais:

- `variante?: 'completo' | 'fechamento_conteudo' | 'cta_puro'` (padrão `'completo'`)
  - `'fechamento_conteudo'`: título + destaque opcional em `CaixaVermelhaDestaque` + `objetoSrc` opcional com selo `X` vermelho pulsante (`seloBloqueioOlho`). Sem botão e sem seta.
  - `'cta_puro'`: título + destaque em gradiente laranja neon + botão `720px` pulsante com anéis de radar e reflexo especular (`sheen`).
  - `'completo'`: pílula superior (`seloSuperior`, padrão `'PRECISÃO REAL • 0.1G'`) + título + destaque em `CaixaVermelhaDestaque` + `objetoSrc` opcional + botão `700px` laranja + `subtitulo` opcional.
- `seloSuperior?: string` (usado na variante `'completo'`; padrão `'PRECISÃO REAL • 0.1G'`; `''` oculta a pílula)
- `titulo: string`, `tituloDestaque?: string`, `subtitulo?: string`
- `objetoSrc?: string`, `seloBloqueioOlho?: boolean`
- `textoBotao?: string` (padrão `'CARRINHO LARANJA'`)
- `seta?: string` (declarada na interface; não utilizada pelo renderizador atual)
- `exibirSeta?: boolean` (ativa `CtaSetaOverlay` quando `variante !== 'fechamento_conteudo'` e `exibirSeta !== false`)

### 2.8 Segmentos de Mídia da Metade Inferior e Cortina Raio-X

**`TakeInferiorSegmento`** (usado em `takesInferiores` e `cortinaRaioX.videoSegmentos`):
- `inicio: number`, `fim: number`
- `tipo: 'imagem' | 'video'`
- `src: string`, `objectPosition: string`
- `pushInMax?: number` (padrão `0.04` se omitido; `0` desativa zoom)
- `startFrom?: number`, `endAt?: number`, `playbackRate?: number` (clamp entre `0.85` e `1.15`), `loopFrames?: number`, `duracaoRealSeg?: number`

**`CortinaRaioXConfig`**:
- `inicio: number`, `fim: number`
- `duracaoSubida?: number` (padrão `10`), `duracaoDescida?: number` (padrão `10`)
- `barraYFinal?: number`, `duracaoDescidaBarra?: number` (padrão `22` no cálculo da barra)
- `videoSrc: string`, `videoLoopFrames?: number`, `videoObjectPosition?: string`, `videoStartFrom?: number`, `videoEndAt?: number`, `videoPlaybackRate?: number`, `videoDuracaoRealSeg?: number`
- `videoSegmentos?: readonly TakeInferiorSegmento[]`
- `etiquetas: readonly CortinaRaioXEtiqueta[]` (`{ texto, subtexto?, x, y, corDestaque?, delayFrames? }`)
- `seloSuperior?: string`

---

## 3. Animações de Texto, Efeitos de Câmera/Tela e Transições

### 3.1 Presets de Entrada e Movimento (`src/presets/movimentos.tsx` → `MOVIMENTOS_V6_PRESETS`)
Todos baseados em interpolação determinística com curva `progressoComOvershoot` (sem `Math.random` ou CSS transitions):

- **Chegadas laterais (`calcularChegadaLateral`)**:
  - `chegadaLateralEsquerda` (`6f`, `x: -540 -> 36 -> 0`) e `chegadaLateralDireita` (`6f`, `x: 540 -> -36 -> 0`) — usadas em títulos de `gancho_display`.
  - `chegadaLateralSuave` (`7f`, `x: -180 -> 10 -> 0`) e `chegadaLateralDireitaCurta` (`7f`, `x: 380 -> -6 -> 0`) — usadas em prefixo/destaque de `objeto_mira`, `semana_acumulo` e `tempo2` de `dois_tempos_foco`.
  - `chegadaTituloEsquerda` (`6f`, `x: -340 -> 22 -> 0`) e `chegadaTituloDireita` (`6f`, `x: 340 -> -22 -> 0`) — usadas em `confronto_duplo`.
  - `chegadaImpactoBateDireita` (`7f`, `x: 220 -> -14 -> 0`, `scale: 1.28 -> 1.07 -> 1`) — usada em destaques de `medidor_progresso`, `semana_acumulo` e `dois_tempos_foco`.
  - `chegadaObjetoEsquerda` / `chegadaObjetoDireita` (`12f`, `x: ±480 -> ∓28 -> 0`) — usadas nos PNGs de `confronto_duplo`.
- **Chegadas verticais (`calcularChegadaVertical`)**:
  - `chegadaVerticalSubida` (`7f`, `y: 70 -> -6 -> 0`) — display do gancho e objeto do `tempo1` em `dois_tempos_foco`.
  - `chegadaVerticalPilula` (`6f`, `y: 96 -> -8 -> 0`) — pílula do gancho e variante `'completo'` do `cta_fechamento`.
  - `chegadaVerticalQueda` (`8f`, `y: -120 -> 10 -> 0`) e `chegadaVerticalQuedaCurta` (`8f`, `y: -110 -> 8 -> 0`) — títulos superiores.
  - `chegadaVerticalSubidaCurta` (`8f`, `y: 42 -> -4 -> 0`) — subtítulo do medidor e bloco das colunas em `semana_acumulo`.
  - `chegadaTagElevacao` (`7f`, `y: 36 -> -4 -> 0`) — rótulos de `confronto_duplo` e etiquetas da `CortinaRaioXOverlay`.
  - `chegadaTagQuedaMedidor` (`8f`, `y: -64 -> 6 -> 0`) — pílulas marcadoras de `medidor_progresso`.
- **Chegadas por escala (`calcularChegadaEscala`)**:
  - `travaEscalaImpacto` (`6f`, `scale: 1.14 -> 1.08 -> 1`) — travamento do display e do contador em `dois_tempos_foco`.
  - `impactoSimboloCentro` (`6f`, `scale: 1.9 -> 1.08 -> 1`) — símbolo central em `confronto_duplo` e selo final `estourarVermelho` em `semana_acumulo`.
  - `chegadaPlacaVidro` (`8f`, `scale: 0.95 -> 1.02 -> 1`) — placa de vidro/pedestal em `confronto_duplo`.
  - `chegadaPonteiroMedidor` (`8f`, `scale: 0.88 -> 1.06 -> 1`) — hastes do medidor, blocos de `semana_acumulo` e mira do `tempo2`.

### 3.2 Animações Específicas e Contínuas
- **Tipografia do chassi**: `TextoContornado` (contorno stroke duplo + gradiente + sombra 3D em fonte `Anton`), `TextoPalco` (texto sólido limpo no `palco_claro`, contornado nos palcos escuros) e `CaixaVermelhaDestaque` (caixa vermelha chanfrada com `TextoContornado`).
- **Olho e mira técnica (`calcularEstadoOlho` / `olhoPadrao`)**: abertura elástica em X/Y (`8f`), piscada (`7f` em `framePiscada`), respiração contínua, rotação oposta de 2 anéis SVG (`+0.42` e `-0.28` deg/frame), entrada lateral da mira (`8f`), hesitação senoidal (`hesitaX`/`hesitaY`) e alternância de cor para alerta.
- **Medidor (`RenderizadorCenaMedidorProgresso`)**: revelação esquerda→direita (`calcularRevelacaoClipPath`), varredura de brilho especular (`calcularVarreduraBrilho`), flutuação vertical (`calcularFlutuacao`), recoil angular e de escala nos 3 marcos, tremor contínuo após `frameTremorApos`, ponteiro SVG com `interpolateColors`, onda de choque circular e tremor local (`quaImpactShake` por `8f`).
- **Confronto (`RenderizadorObjetoConfronto`)**: rastro fantasma em 2 camadas (`frame - 2` e `frame - 4`) entre `frameEntrada` e `frameRastroFim`, flutuação alternada (`sin`/`cos`), assentamento vertical e flash de brilho em `frameAssentamento`.
- **Pulsos contínuos (`calcularPulsoSuave` / `pulsoSuavePadrao`)**: display ativo/travado, pílula do gancho, tag e halo de alerta, símbolo de impacto, flutuação de objeto/medidor, ponto da `BarraRaioXGlobal` e anéis radar + reflexo diagonal (`sheen`) no botão CTA.
- **Seta de CTA (`CtaSetaOverlay`)**: curva Bézier quadrática desenhada progressivamente via `strokeDashoffset` até `(96, 1635)` (ou `(150, 1500)` na variante `'completo'`), com ponto luminoso viajando pela trilha e anéis pulsantes no destino.

### 3.3 Efeitos de Câmera, Tela e Vídeo
- **Tremor de câmera global (`picosTremor` → `calcularTremorPico` e `efeitoAbertura`)**:
  - `picosTremor`: aplicado ao wrapper raiz inteiro (topo + base) por **6 frames** em cada marco configurado (`ampX: 14`, `ampY: 16`, `ampRot: 0.65°`, `ampScale: 0.025`, com decaimento `1 → 0.88 → 0`).
  - `efeitoAbertura: 'tremor_impacto'`: opcionalmente soma *screen shake* exponencialmente amortecido nos primeiros 16 frames (`frame < 16 ? 10 * Math.exp(-frame / 4) : 0`, padrão `'nenhum'`).
- **Flashes (`flashes` → `FlashOverlayChassi`)**: camada `zIndex: 25` sobre a metade superior (`1080×960`), em `#FFFFFF` (`'branco'`) ou `#EF4444` (`'vermelho'`), com opção `apenasPalcoEscuro`.
- **Push-in de câmera na metade inferior (`MetadeInferiorReal`)**: zoom contínuo até `1 + pushInMax` + micro-respiração senoidal.
- **Blindagem de vídeo (`calcularAjusteVideoParaCena`)**: lê duração real via `mediabunny`, ajusta `playbackRate` entre `0.85` e `1.15` ou ativa `<Loop>` seguro para impedir congelamento no último frame.

### 3.4 Transições
- **Cortina de Abertura (`cortinaTransicao` → `calcularCortinaTransicao`)**: revela a cena seguinte sob a Cena 0 usando `clipPath: inset(progresso * 100% 0 0 0)` (`Easing.inOut(Easing.cubic)`) acompanhada de filete horizontal luminoso (`zIndex: 16`).
- **Cortina Raio-X (`cortinaRaioX` → `calcularCortinaRaioX` + `CortinaRaioXOverlay`)**: sobe da divisória `y=960` para tela cheia (`y=0..1920`) em `duracaoSubida` frames (`10f` padrão), exibe grade técnica ciana, feixe de scanner horizontal descendo/varrendo, `seloSuperior` e `etiquetas` clampadas na zona segura, movimenta a `BarraRaioXGlobal` (até `barraYFinal` se informado) e desce de volta para `y=960` em `duracaoDescida` frames.
- **Barra Raio-X Global (`BarraRaioXGlobal`)**: divisória `zIndex: 35` com barra de progresso contínua (`0%` a `100%` da duração efetiva), filete luminoso na ponta e cápsula central `RAIO-X | XX%`.

---

## 4. Paletas e Tokens de Cor Disponíveis

Definidos em `src/temas/palcos.ts` (`PALCOS_POR_TEMA`) para os 3 temas de `PalcoTema` (`src/tokens/palcoTema.ts`):

| Tema (`palcoTema`) | `gancho_escuro` | `palco_claro` (tokens) | `cta_escuro` (tokens) | `barraRaioX` |
| --- | --- | --- | --- | --- |
| **`claroColorido`** *(padrão)* | Fundo `#121417` → `#0C1018`; névoa dual ciano (`#06B6D4`/`#0891B2`) + azul (`#1D4ED8`/`#0A369D`); display âmbar (`#F59E0B`/`#FFE7B0`) → trava vermelho (`#EF4444`); pílula âmbar (`#FBBF24`→`#D97706`); brasas `#F59E0B`, `#FFB020` | Fundo `#F5F4F0` (`#FAF9F6`→`#ECEAE4`); texto `#0F172A`; rótulos brancos com borda `#2563EB` (cheia) e `#EF4444` (rasa); mira `#2563EB` / `#EF4444`; placa de vidro e pedestal desativados (`ativa: false`) | Fundo `#121417` → `#0C1018`; texto `#FFFFFF`; subtítulo `#E7E5E4`; botão `#FF6A00` | Fundo `#070D1F`; preenchimento `#06B6D4 → #1D4ED8`; filete `#A5F3FC`; texto `#F8FAFC` |
| **`claro`** | Base `#12151B` com holofote `#242933`; display padrão azul (`#7DD3FC`/`#E6F0FF`) → vermelho (`#EF4444`); brasas `#FDE68A`, `#FDBA74`, `#FB923C`, `#EF4444` | Fundo `#E6EDF7` (luzes `#C9D8FF` / `#BFE9FF`); texto `#0F172A`; placa de vidro fosco ativa (`rgba(203,213,225,0.55)`, blur `12px`); rótulos `#0F172A`/`#0284C7` e `#7F1D1D`/`#EF4444` | Mesma base escura `#121417` → `#0C1018`, texto `#FFFFFF` | Igual nos 3 temas |
| **`escuro`** | Idêntico ao `claro` | Fundo `#0A0F1A`; texto branco contornado (`TextoContornado`); rótulos translúcidos escuros (`#7DD3FC` / `#FCA5A5`); mira `#38BDF8` / `#EF4444`; placa de vidro desativada | Mesma base escura `#121417` → `#0C1018`, texto `#FFFFFF` | Igual nos 3 temas |

> **Observação importante de implementação no `ChassiRaioX.tsx`:**
> - Quando `palcoAtivo === 'palco_claro'`, o fundo renderizado atualmente é sempre `<FundoTemplateVivo variante="claro" />` (`#F5F4F0` com grid `60px` em `rgba(18, 26, 36, 0.12)`), ignorando `fundoBase`, `gradienteBase`, `luzAmbiente`, `gridPerspectiva` e `brilhoSemantico` do tema. Assim, escolher `palcoTema: 'escuro'` ou `'claro'` afeta tipografia/mira/rótulos/placa de vidro, mas mantém o fundo `#F5F4F0` no `palco_claro`.
> - Quando `palcoAtivo === 'cta_escuro'`, o fundo renderizado é `<PalcoGanchoEscuro />` (névoa dual + grade 3D + brasas no tema `claroColorido`), e não o gradiente simples de `palcos.cta_escuro`.

---

## 5. Auditoria de Desacoplamento e Limites para `produto_02`

### 5.1 Trechos da `balanca_01` desacoplados em `ChassiRaioX.tsx` (v1.1)
Os 3 antigos bloqueios hardcoded no chassi foram parametrizados com fallbacks idênticos à `balanca_01`:
1. **`RenderizadorCenaDoisTemposFoco`**: `seloEsquerdo` (`'5% CRÍTICO'`), `seloDireito` (`'0.1g PRECISÃO'`), `rotuloDado` (`'DADO EXATO'`), `mostrarBarraBateria` (`true`), `valorInicial` / `valorExato` (`150`) e `unidade` / `sufixo` (`'g'`) agora são configuráveis via `dados.ts`.
2. **`RenderizadorCenaCtaFechamento` (variante `'completo'`)**: `seloSuperior` configurável via `dados.ts` (padrão `'PRECISÃO REAL • 0.1G'`).
3. **`RenderizadorCenaConfrontoDuplo`**: `simboloImpacto.simbolo` passa a ser respeitado — renderiza o SVG `≠` quando `'≠'` ou omitido e renderiza uma badge 3D estilizada para qualquer outro símbolo (`'VS'`, `'×'`, `'→'`, etc.).

### 5.2 Acoplamentos estruturais remanescentes (atenção ao criar `produto_02`)
1. **`RenderizadorCenaMedidorProgresso` fixo em 3 marcadores**:
   - Assume exatamente 3 marcadores (`m0`, `m1`, `m2`), tratando o índice `2` (`QUA`) como estágio final de alerta/impacto com onda de choque e tremor.
2. **Nomenclatura herdada em `ObjetoConfrontoConfig` e `CenaCtaFechamentoConfig`**:
   - `estiloRotulo: 'cheia' | 'rasa'` (em `confronto_duplo`) e `seloBloqueioOlho?: boolean` (em `cta_fechamento`) carregam nomes da `balanca_01`, embora funcionem visualmente como presets genéricos (azul/neutro vs alerta vermelho, e círculo com `X` vermelho sobre `objetoSrc`).
   - `CtaSetaOverlay` aponta para coordenadas fixas `(96, 1635)` (posição do carrinho laranja do TikTok Shop) e botão padrão `'CARRINHO LARANJA'`.
3. **Cenas da `balanca_01` que NÃO estão no `ChassiRaioX.tsx`**:
   - Em `src/produtos/balanca_01/Balanca01Composicao.tsx`, dois trechos vivem fora do chassi como overlays exclusivos:
     - `Cena02EstimaOverlay.tsx` (segundo beat da Cena 02: mira vermelha tremendo + badge spring `ELE ESTIMA`; `dados.ts` usa `frame: 9999` para ocultar a linha 2 nativa do chassi).
     - `CenaVisorColheres.tsx` (Cena 06b: animação 15g → 35g em motion graphics; `dados.ts` usa um `cta_fechamento` vazio com `titulo: ''` como placeholder na timeline).
   - Criar apenas `src/produtos/produto_02/dados.ts` e passar para `ChassiRaioX` funciona para todas as 7 cenas suportadas, mas **não** inclui esses dois blocos customizados.

---

## 6. Auditoria do `git log`: Efeito Antigo de "Tremor na Abertura"

Verificação do histórico Git (`84631c4` até `184f8a7`):

- **Origem preservada no commit `84631c4`** (`Snapshot inicial antes da consolidacao chassi-v1.0`):
  1. **`src/nova-direcao/Ritmo35s.tsx` (linhas 285–287)**: tremor amortecido logo na abertura a partir do frame `0` (`frame < 16 ? 10 * Math.exp(-frame / 4) : 0`, com `Math.sin(frame * 2.6)` e `Math.cos(frame * 3.0) * 0.65`) — fórmula trazida para `ChassiRaioX` via `efeitoAbertura?: 'nenhum' | 'tremor_impacto'`.
  2. **`src/presets/PainelTecnico.tsx` (linhas 1714–1722)**: micro-tremor curto de câmera na abertura/impacto em tela cheia (`ehTelaCheiaImpacto && local >= 3 && local <= 8`).
  3. **`src/nova-direcao/AberturaNovaDirecao.tsx` (linhas 109–112), `Comercial35s.tsx` (linhas 210–212) e `Comercial6s.tsx` (linhas 293–295)**: *screen shake* exponencialmente amortecido no impacto da abertura (`ampShake = 22..24 * Math.exp(-desdeBatida / 6)`).

---

## 7. Regra de Render Rápido (`render:rascunho`) vs Final (`render:final`)

Os dois scripts estão configurados em `package.json`:

| Script | Comando | Saída | Quando usar |
| --- | --- | --- | --- |
| `render:rascunho` | `npx remotion render --scale=0.35 --crf=32 --output=tmp_render/rascunho.mp4` | `tmp_render/` | **Obrigatório por padrão** em toda alteração ou produto novo para validar timing, voz e animações |
| `render:final` | `npx remotion render --output=out/final.mp4` | `out/` (1080×1920 padrão) | **Somente após aprovação explícita do rascunho ("aprovado")** |

### Exemplos de uso
```powershell
# 1. Validação rápida (padrão para qualquer alteração ou produto novo)
npm run render:rascunho -- Balanca01
# (opcionalmente especificando outro nome de saída em tmp_render/)
npm run render:rascunho -- Balanca01 --output=tmp_render/balanca_01_rascunho.mp4

# 2. Render final em 1080x1920 (SOMENTE após "aprovado")
npm run render:final -- Balanca01
# (opcionalmente especificando outro nome de saída em out/)
npm run render:final -- Balanca01 --output=out/balanca_01_final.mp4
```

