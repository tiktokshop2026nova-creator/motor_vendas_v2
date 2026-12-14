# Briefing Técnico — Teste Ponte (`TestePonte6s`)

## 1. Visão Geral da Composição
- **ID da Composição (`src/Root.tsx`):** `TestePonte6s`
- **Arquivo do Componente:** `src/nova-direcao/TestePonte6s.tsx`
- **Resolução e FPS:** `1080×1920` (9:16), `30 fps`
- **Duração Total:** `6 segundos` (`180 frames`, índices `0` a `179`)
- **Preset Principal:** Apenas `PainelTecnico` + subcomponentes exportados de `src/presets/PainelTecnico.tsx` (`CalendarioSemanalAnimado`, `BotaoCarrinhoLaranja`)
- **Imagens em `/storyboards`:** Nenhuma imagem de `/storyboards` utilizada nesta composição de teste (100% código determinístico via `PainelTecnico`).
- **Fontes Locais (`@font-face` com `staticFile`):**
  - `Anton`: `fonts/Anton.ttf` (weight `400` e `700`)
  - `Inter`: `fonts/Inter-Regular.ttf` (`400`), `fonts/Inter-SemiBold.ttf` (`600`), `fonts/Inter-ExtraBold.ttf` (`800`)

---

## 2. Regras Técnicas e Restrições
- **Proibições:** Zero `Math.random()`, zero `Date.now()`, zero CSS `transition`/`animation`, zero `backdropFilter: blur(...)`.
- **Estrutura de Sequências:**
  - Cena 1 montada dentro de `<Sequence from={0} durationInFrames={90}>`.
  - Cena 2 montada dentro de `<Sequence from={90} durationInFrames={90}>`.
  - Dentro de cada `<Sequence>`, `useCurrentFrame()` varia de `0` a `89` (frame local da cena). Passar `duracaoCena={90}` explicitamente em ambos os `<PainelTecnico>`.
- **Safe-zone superior:** Manter `paddingTop={160}` (acima do mínimo de `150px` da Safe Zone TikTok Shop) e `tamanhoTitulo={72}`.

---

## 3. Especificação Cena a Cena

### Cena 1 — Dor / Conta Não Fecha (Frames globais `0–90` | Locais `0–90`)
- **Modo de Layout:** `tela_cheia_codigo` (`1080×1920`, `largura={1080}`, `altura={1920}`)
- **Componente:** `<PainelTecnico>` (`src/presets/PainelTecnico.tsx`)
- **Tema:** `tema="claro"`
  - Fundo vivo claro (`FundoVivo` radial `#FFFFFF` → `#EEF2F7` → `#E1E8F0`, grid fino `rgba(15, 23, 42, 0.048)`, grid maior `rgba(37, 99, 235, 0.075)`, piso 3D `rgba(37, 99, 235, 0.17)`).
  - Texto do título em `#111827`.
- **Título (`linhasTitulo`):**
  - Texto completo: `"NO FIM DA SEMANA A CONTA NÃO FECHA"`
  - Quebra em 2 linhas:
    - Linha 1: `[{ texto: 'NO FIM DA SEMANA' }]`
    - Linha 2: `[{ texto: 'A CONTA' }, { texto: 'NÃO FECHA', destaque: 'vermelho' }]`
  - **Cor da tarja vermelha:** `#EF4444` (`PRESET_COLORS.red`) com texto `#FFFFFF`.
  - **Animação de entrada do título:** `0 → 10` frames locais (`EASE_OUT_EXPO = Easing.bezier(0.16, 1, 0.3, 1)`), opacidade `0 → 1` e `translateY(14px → 0px)`.
- **Área Central (`children`):** `<CalendarioSemanalAnimado />`
  - Props: `tema="claro"`, `largura={820}` (padrão `DIAS_PADRAO`: `S, T, Q, Q, S, D`, `indiceCarimbo={3}`, `frameCarimbo={32}`, `simboloCarimbo="≠"`).
  - **Entrada do bloco central (via `PainelTecnico`):** frames locais `0 → ~25` via `spring({ damping: 16, stiffness: 200, mass: 0.8 })` (escala `0.88 → 1`, `translateY(28px → 0px)`) + opacidade `0 → 1` nos frames locais `0 → 7`.
  - **Acendimento sequencial dos dias:**
    - `S` (índice 0, estado `neutro`, `#2563EB`): frame local `6` (global `6`) até `90`
    - `T` (índice 1, estado `neutro`, `#2563EB`): frame local `14` (global `14`) até `90`
    - `Q` (índice 2, estado `neutro`, `#2563EB`): frame local `22` (global `22`) até `90`
    - `Q` (índice 3, estado `alerta`, `#EF4444`): frame local `30` (global `30`) até `90`
    - Carimbo `≠` em `#EF4444` no índice 3: frame local `32` (global `32`) até `90`, curva `spring({ damping: 12, stiffness: 260, mass: 0.5 })` (`scale 1.45 → 1`)
    - `S` (índice 4, estado `neutro`, `#2563EB`): frame local `38` (global `38`) até `90`
    - `D` (índice 5, estado `neutro`, `#2563EB`): frame local `46` (global `46`) até `90`
  - **Saída da Cena 1:** corte seco no frame global `90` (término de `<Sequence from={0} durationInFrames={90}>`).
- **Rodapé (Barra RAIO-X):**
  - `rotuloBarra="RAIO-X"`
  - `porcentagemInicio={0}`, `porcentagemFim={50}`, `duracaoCena={90}`
  - Curva: `Easing.linear` contínua do frame local `0` (`0%`) ao frame local `90` (`50%`).
  - Cores da barra: trilha `#0B121C`, ponto pulsante `#22D3EE`, preenchimento degradê `#64748B (0.42)` → `#38BDF8 (0.34)` → `#22D3EE (0.50)`, texto `#F8FAFC`.

---

### Cena 2 — Virada / CTA (Frames globais `90–180` | Locais `0–90`)
- **Modo de Layout:** `tela_cheia_codigo` (`1080×1920`, `largura={1080}`, `altura={1920}`)
- **Componente:** `<PainelTecnico>` (`src/presets/PainelTecnico.tsx`)
- **Tema:** `tema="escuro"`
  - Fundo vivo escuro (`FundoVivo` radial `#1A2C3E` → `#0E1824` → `#080E16`, grid fino `rgba(148, 196, 235, 0.065)`, grid maior `rgba(148, 196, 235, 0.11)`, piso 3D `rgba(56, 189, 248, 0.20)`).
  - Texto do título em `#F8FAFC`.
- **Título (`linhasTitulo`):**
  - Texto completo: `"CHEGA DE ERRAR NO OLHÔMETRO"`
  - Quebra em 2 linhas:
    - Linha 1: `[{ texto: 'CHEGA DE ERRAR' }]`
    - Linha 2: `[{ texto: 'NO OLHÔMETRO' }]`
  - **Animação de entrada do título:** frames locais `0 → 10` (globais `90 → 100`), `EASE_OUT_EXPO`, opacidade `0 → 1` e `translateY(14px → 0px)`.
- **Área Central (`children`):** `<BotaoCarrinhoLaranja />`
  - Importar `BotaoCarrinhoLaranja` de `../presets/PainelTecnico` e renderizá-lo centralizado como `children` de `<PainelTecnico>`.
  - Props: `texto="CARRINHO LARANJA"`, `seta="↓"`, `inicio={4}` (entra no frame local `4` / global `94`), `cor="#FF6A00"`, `tamanhoFonte={36}`, `amplitudePulso={0.045}`.
  - **Curvas de animação:**
    - Entrada do container central (`PainelTecnico`): `spring({ damping: 16, stiffness: 200, mass: 0.8 })` a partir do frame local `0` (global `90`).
    - Entrada do botão (`BotaoCarrinhoLaranja`): `spring({ damping: 14, stiffness: 220, mass: 0.65 })` a partir do frame local `4` (global `94`) + opacidade `0 → 1` nos frames locais `4 → 10` (globais `94 → 100`).
    - Pulso contínuo até o frame global `180`: `scale = 1 + Math.sin(local * 0.16) * 0.045`, seta vertical `translateY(Math.sin(local * 0.22) * 4px)`, varredura especular periódica a cada `72` frames (`-40% → 140%`).
  - **Saída da Cena 2:** término da composição no frame global `180`.
- **Rodapé (Barra RAIO-X):**
  - `rotuloBarra="RAIO-X"`
  - `porcentagemInicio={50}`, `porcentagemFim={100}`, `duracaoCena={90}`
  - Curva: `Easing.linear` contínua do frame local `0` (global `90`, `50%`) ao frame local `90` (global `180`, `100%`).

---

## 4. Critérios de Aceitação e Verificação (OpenCode)
1. Criar `src/nova-direcao/TestePonte6s.tsx` usando exclusivamente `PainelTecnico`, `CalendarioSemanalAnimado` e `BotaoCarrinhoLaranja` de `../presets/PainelTecnico`.
2. Registrar `TestePonte6s` em `src/Root.tsx` (`180` frames, `30` fps, `1080×1920`).
3. Rodar `npx tsc --noEmit` garantindo `0` erros.
4. Gerar ao menos 2 stills rápidos de conferência (ex.: frame `45` para Cena 1 e frame `135` para Cena 2) em pasta temporária (`tmp_render` ou `out/`) sem deixar sujeira fora do projeto, confirmando que a composição renderiza sem erros.
