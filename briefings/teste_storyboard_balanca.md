# Briefing Técnico — Teste Storyboard Balança 8s (`TesteStoryboardBalanca8s`)

## 1. Visão Geral da Composição
- **ID da Composição (`src/Root.tsx`):** `TesteStoryboardBalanca8s`
- **Arquivo da Composição:** `src/nova-direcao/TesteStoryboardBalanca8s.tsx`
- **Preset Principal:** `PainelTecnico` de `src/presets/PainelTecnico.tsx` (utilizando `shared.ts` para `CLAMP`, `EASE_OUT_EXPO`, `FONT_TITLE`, `FONT_BODY`, `PRESET_COLORS`, `hexToRgba`)
- **Resolução e FPS:** `1080×1920` (9:16), `30 fps`
- **Duração Total:** `8 segundos` (`240 frames`, índices `0` a `239`, `60 frames` / `2.0s` por cena)
- **Mapeamento Visual das Imagens de Storyboard (`storyboards/balanca/`):**
  - Cena 1 (`0–60f`): `storyboards/balanca/colher_rasa_nova (9).jpg` — **QUANTOS GRAMAS? + GUARDA O PALPITE**
  - Cena 2 (`60–120f`): `storyboards/balanca/colher_rasa_nova (10).jpg` — **SEU OLHO NÃO MEDE / ELE ESTIMA**
  - Cena 3 (`120–180f`): `storyboards/balanca/colher_rasa_nova (14).jpg` — **HOJE CHEIA / AMANHÃ RASA**
  - Cena 4 (`180–240f`): `storyboards/balanca/colher_rasa_nova (11).jpg` — **A ESTIMATIVA MUDA / DE UM DIA PRO OUTRO**
- **Assets Recortados em PNG Transparente (`public/assets/balanca/`):**
  - `assets/balanca/olho.png` (`235×235`) — olho realista central extraído de `(10).jpg`
  - `assets/balanca/colher_cheia.png` (`437×288`) — colher cheia da esquerda extraída de `(14).jpg`
  - `assets/balanca/colher_rasa.png` (`414×299`) — colher rasa da direita extraída de `(14).jpg`
  - `assets/balanca/medidor.png` (`773×257`) — medidor curvo colorido extraído de `(11).jpg` (sem etiquetas fixas, pronto para os indicadores animados em código)
- **Vídeos Reais Utilizados (`public/pilotos/01_balanca/takes/`):**
  - Cena 2: `pilotos/01_balanca/takes/01_gancho.mp4`
  - Cena 3: `pilotos/01_balanca/takes/02_entrada.mp4`
  - Cena 4: `pilotos/01_balanca/takes/03_prato_tara.mp4`
- **Fontes Locais:** Integradas automaticamente pelo chassi `PainelTecnico` (`Anton` e `Inter` via `staticFile('fonts/...')`).

---

## 2. Regras Técnicas e Restrições
- **Proibições determinísticas:** Zero `Math.random()`, zero `Date.now()`, zero CSS `transition`/`animation`, zero `backdropFilter: blur(...)`. Tudo animado frame a frame via `useCurrentFrame()`, `interpolate()`, `spring()` e `Math.sin()`.
- **Estrutura de Sequências:**
  - Cena 1: `<Sequence from={0} durationInFrames={60}>`
  - Cena 2: `<Sequence from={60} durationInFrames={60}>`
  - Cena 3: `<Sequence from={120} durationInFrames={60}>`
  - Cena 4: `<Sequence from={180} durationInFrames={60}>`
  - Passar `duracaoCena={60}` explicitamente em todos os `<PainelTecnico>` para barra `RAIO-X` e câmera virtual contínuas.
- **Imagens sempre com `objectFit: 'contain'`** (nunca distorcer PNGs recortados).
- **Safe Zone TikTok Shop:** Manter títulos dos splits em `paddingTop={152}` (`>= 150px`), área útil superior nos splits dentro de `0–960px` e `etiquetaReal` gerenciada nativamente pelo `PainelTecnico` acima de `y = 1520`.

---

## 3. Especificação Cena a Cena

### Cena 1 — Hook / Palpite (Frames globais `0–60` | Locais `0–59` | `2.0s`)
- **Referência Visual:** `storyboards/balanca/colher_rasa_nova (9).jpg`
- **Modo de Layout:** `modo="tela_cheia_codigo"` (`largura={1080}`, `altura={1920}`)
- **Componente:** `<PainelTecnico>` (`src/presets/PainelTecnico.tsx`)
- **Tema:** `tema="escuro"` (gradiente radial escuro `#1A2C3E → #0E1824 → #080E16`, grid técnico e piso 3D em perspectiva)
- **Posicionamento do Bloco Central:** `paddingTop={520}` e `tamanhoTitulo={116}` para que o título + pílula ocupem o centro vertical da tela, fiel ao enquadramento da imagem `(9).jpg`.
- **Título (`linhasTitulo`):**
  - Linha 1: `[{ texto: 'QUANTOS' }]` (branco `#F8FAFC`)
  - Linha 2: `[{ texto: 'GRAMAS?', destaque: 'vermelho' }]` (tarja vermelha `#EF4444`, texto `#FFFFFF`)
  - Entrada do título (via `PainelTecnico`): frames locais `0 → 7` (`EASE_OUT_EXPO`, `scale 1.04 → 1`, `translateY 16 → 0`, `opacity 0 → 1`).
- **Pílula Laranja (`children` logo abaixo do título):**
  - Texto: `"GUARDA O PALPITE"`
  - Container `children` alinhado ao topo da área central (`width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', paddingTop: 28`).
  - Estilo fiel à imagem `(9).jpg`:
    - Pílula arredondada (`borderRadius: 999`, `padding: '18px 48px'`), gradiente laranja/âmbar vibrante `linear-gradient(180deg, #FFB82E 0%, #F59E0B 52%, #EA580C 100%)`, borda `2.5px solid #FDE68A`, texto `#0F172A` em `FONT_BODY` (`fontSize: 38`, `fontWeight: 800`, `letterSpacing: 1.8`, `textTransform: 'uppercase'`).
    - Glow externo âmbar/laranja pulsante (`0 0 ${28 + glow * 20}px rgba(245, 158, 11, 0.55), 0 16px 34px rgba(0, 0, 0, 0.45)` onde `glow = 0.5 + 0.5 * Math.sin(local * 0.22)`).
  - **Animação da pílula:**
    - Entrada no frame local `8` (global `8`) via `spring({ frame: Math.max(0, local - 8), fps, config: { damping: 13, stiffness: 280, mass: 0.55 } })`: `scale 0.82 → 1.0`, `translateY 24px → 0px`, `opacity` `0 → 1` em frames locais `8 → 13`.
    - Pulso sutil contínuo de escala após entrada: `1 + Math.sin(Math.max(0, local - 14) * 0.18) * 0.025`.
- **Rodapé (Barra RAIO-X):**
  - `rotuloBarra="RAIO-X"`, `porcentagemInicio={0}`, `porcentagemFim={25}`, `duracaoCena={60}` (`Easing.linear`).
- **Saída:** corte seco no frame global `60`.

---

### Cena 2 — Olho Não Mede (Frames globais `60–120` | Locais `0–59` | `2.0s`)
- **Referência Visual:** `storyboards/balanca/colher_rasa_nova (10).jpg`
- **Modo de Layout:** `modo="split_padrao"` (`largura={1080}`, `altura={1920}`, `alturaSuperiorSplit={960}`)
  - Metade superior (`0–960px`): Painel Remotion com `FundoVivo` claro e sua mira circular técnica giratória ao centro.
  - Metade inferior (`960–1920px`): vídeo real `pilotos/01_balanca/takes/01_gancho.mp4` com `videoRealLoopFrames={90}`, `videoRealObjectPosition="center 35%"`, `etiquetaReal="NO OLHÔMETRO • SÓ ESTIMATIVA"`.
- **Tema:** `tema="claro"`
- **Título (`linhasTitulo`):** `paddingTop={152}`, `tamanhoTitulo={66}`
  - Linha 1: `[{ texto: 'SEU OLHO NÃO MEDE' }]` (`#111827`)
  - Linha 2: `[{ texto: 'ELE' }, { texto: 'ESTIMA', destaque: 'vermelho' }]` (`ESTIMA` em tarja vermelha `#EF4444`, texto `#FFFFFF`)
- **Área Central (`children` no centro da mira giratória do `FundoVivo`):**
  - Usar `assets/balanca/olho.png` (`staticFile('assets/balanca/olho.png')`) posicionado no centro exato da área central (`width: 270`, `height: 270`, `objectFit: 'contain'`).
  - Halo suave avermelhado/técnico atrás do olho (`radial-gradient(circle, rgba(239, 68, 68, 0.24) 0%, rgba(37, 99, 235, 0.10) 48%, transparent 72%)`, diâmetro `420×420px`) pulsando em sincronia com o olho.
  - Anel fino azul/grafite tracejado concêntrico opcional girando suavemente ao redor do olho (`290×290px`, complementando a mira circular do `FundoVivo` no fundo).
  - **Animação do olho (`olho.png`):**
    - Entrada (frames locais `0 → 12`): `spring({ frame: local, fps, config: { damping: 13, stiffness: 300, mass: 0.55 } })` (`scale 0.80 → 1.0`, `opacity 0 → 1` em `0 → 5`).
    - Pulso contínuo no centro da mira giratória (frames locais `0 → 60`): `pulsoOlho = 1 + Math.sin(local * 0.24) * 0.055`, mantendo o olho vivo e pulsante no centro da mira do `FundoVivo`.
- **Rodapé (Barra RAIO-X):**
  - `rotuloBarra="RAIO-X"`, `porcentagemInicio={25}`, `porcentagemFim={50}`, `duracaoCena={60}`.
- **Saída:** corte seco no frame global `120`.

---

### Cena 3 — Hoje Cheia / Amanhã Rasa (Frames globais `120–180` | Locais `0–59` | `2.0s`)
- **Referência Visual:** `storyboards/balanca/colher_rasa_nova (14).jpg`
- **Modo de Layout:** `modo="split_padrao"` (`largura={1080}`, `altura={1920}`, `alturaSuperiorSplit={960}`)
  - Metade superior (`0–960px`): Painel Remotion claro.
  - Metade inferior (`960–1920px`): vídeo real `pilotos/01_balanca/takes/02_entrada.mp4` com `videoRealLoopFrames={90}`, `videoRealObjectPosition="center 40%"`, `etiquetaReal="MESMA COLHER • PESOS DIFERENTES"`.
- **Tema:** `tema="claro"`
- **Título (`linhasTitulo`):** `paddingTop={152}`, `tamanhoTitulo={66}`
  - Linha 1: `[{ texto: 'HOJE CHEIA' }]` (`#111827`)
  - Linha 2: `[{ texto: 'AMANHÃ' }, { texto: 'RASA', destaque: 'vermelho' }]` (`RASA` em tarja vermelha `#EF4444`, texto `#FFFFFF`)
- **Área Central (`children` dentro de container `width: '100%', height: '100%', position: 'relative'`):**
  - **Colher cheia (`assets/balanca/colher_cheia.png`):**
    - Posicionada à esquerda (ex.: `position: 'absolute', left: 30, top: 60, width: 410, height: 270, objectFit: 'contain'`, `filter: 'drop-shadow(0 14px 22px rgba(15,23,42,0.18))'`).
    - **Animação de entrada pela esquerda (frames locais `0 → 16`):**
      - `springLeft = spring({ frame: local, fps, config: { damping: 14, stiffness: 250, mass: 0.65 } })`
      - `translateX`: `interpolate(springLeft, [0, 1], [-320, 0], CLAMP)`
      - `opacity`: `interpolate(local, [0, 5], [0, 1], CLAMP)`
      - Micro-flutuação após entrada: `translateY(Math.sin(local * 0.14) * 3px)`
  - **Colher rasa (`assets/balanca/colher_rasa.png`):**
    - Posicionada à direita, levemente mais baixa como na imagem `(14).jpg` (ex.: `position: 'absolute', right: 30, bottom: 30, width: 400, height: 280, objectFit: 'contain'`, `filter: 'drop-shadow(0 14px 22px rgba(15,23,42,0.18))'`).
    - **Animação de entrada pela direita (frames locais `4 → 20`):**
      - `springRight = spring({ frame: Math.max(0, local - 4), fps, config: { damping: 14, stiffness: 250, mass: 0.65 } })`
      - `translateX`: `interpolate(springRight, [0, 1], [320, 0], CLAMP)`
      - `opacity`: `interpolate(local, [4, 9], [0, 1], CLAMP)`
      - Micro-flutuação após entrada: `translateY(Math.cos(local * 0.14) * 3px)`
  - **Símbolo `≠` vermelho com impacto no meio:**
    - Centralizado entre as duas colheres (`position: 'absolute', left: '50%', top: '52%'`, `fontFamily: FONT_TITLE`, `fontSize: 138`, `fontWeight: 700`, `color: '#EF4444'`, `lineHeight: 1`, `textShadow: '0 8px 24px rgba(239, 68, 68, 0.48), 0 2px 0 rgba(185, 28, 28, 0.7)'`).
    - Halo circular vermelho sutil atrás do `≠` (`width: 190, height: 190, borderRadius: '50%', radial-gradient(circle, rgba(239,68,68,0.22) 0%, transparent 72%)`).
    - **Animação de impacto (frame local `14`, global `134`):**
      - `springImpacto = spring({ frame: Math.max(0, local - 14), fps, config: { damping: 10, stiffness: 340, mass: 0.42 } })`
      - `scale`: `interpolate(springImpacto, [0, 1], [2.35, 1.0], CLAMP) * (local >= 24 ? 1 + Math.sin((local - 24) * 0.24) * 0.04 : 1)`
      - `opacity`: `interpolate(local, [14, 17], [0, 1], CLAMP)`
- **Rodapé (Barra RAIO-X):**
  - `rotuloBarra="RAIO-X"`, `porcentagemInicio={50}`, `porcentagemFim={75}`, `duracaoCena={60}`.
- **Saída:** corte seco no frame global `180`.

---

### Cena 4 — A Estimativa Muda (Frames globais `180–240` | Locais `0–59` | `2.0s`)
- **Referência Visual:** `storyboards/balanca/colher_rasa_nova (11).jpg`
- **Modo de Layout:** `modo="split_padrao"` (`largura={1080}`, `altura={1920}`, `alturaSuperiorSplit={960}`)
  - Metade superior (`0–960px`): Painel Remotion claro.
  - Metade inferior (`960–1920px`): vídeo real `pilotos/01_balanca/takes/03_prato_tara.mp4` com `videoRealLoopFrames={90}`, `videoRealObjectPosition="center 42%"`, `etiquetaReal="SEM PADRÃO • VARIA TODO DIA"`.
- **Tema:** `tema="claro"`
- **Título (`linhasTitulo`):** `paddingTop={152}`, `tamanhoTitulo={62}`
  - Linha 1: `[{ texto: 'A ESTIMATIVA' }, { texto: 'MUDA', destaque: 'vermelho' }]` (`MUDA` em tarja vermelha `#EF4444`, texto `#FFFFFF`)
  - Linha 2: `[{ texto: 'DE UM DIA PRO OUTRO' }]` (`#111827`)
- **Área Central (`children` com `medidor.png` + ponteiros e etiquetas `SEG`, `TER`, `QUA` acendendo em sequência):**
  - **Medidor curvo colorido (`assets/balanca/medidor.png`):**
    - Centralizado na parte inferior/média do palco central (ex.: `width: 740, maxWidth: '94%', height: 'auto', objectFit: 'contain'`, posicionado com espaço superior reservado de `~135px` para os ponteiros e etiquetas `SEG`, `TER`, `QUA` sem cortar!).
  - **3 Ponteiros + Etiquetas sequenciais (`SEG`, `TER`, `QUA`) fiéis à imagem `(11).jpg`:**
    - Montar um container relativo de largura fixa (`width: 760, height: 390`) contendo a imagem `medidor.png` na base (`left: 10, bottom: 16, width: 740`) e os 3 marcadores posicionados sobre o arco verde → amarelo → vermelho:
      1. **`SEG`** (zona verde à esquerda: `left: '24%', top: 44`, inclinação `-14deg`, haste/ponteiro fino vertical translúcido `#94A3B8`/`#FFFFFF` descendo até o medidor):
         - **Ativação:** frame local `8` (global `188`).
         - Antes do frame `8`: estado apagado (`opacity: 0.35`, `scale: 0.92`, borda `rgba(100,116,139,0.35)`, fundo `#F1F5F9`, texto `#64748B`).
         - A partir do frame `8`: acende com `spring({ frame: Math.max(0, local - 8), fps, config: { damping: 13, stiffness: 280, mass: 0.55 } })` (`scale 0.92 → 1.06 → 1.0`, `opacity 1`), tag branca `#FFFFFF` com borda `#10B981`, texto `#0F172A` e brilho suave verde `0 8px 20px rgba(16, 185, 129, 0.28)`.
      2. **`TER`** (zona amarela/laranja ao centro: `left: '50%', top: 14`, inclinação `0deg`, haste/ponteiro até o centro do medidor):
         - **Ativação:** frame local `22` (global `202`).
         - Antes do frame `22`: estado apagado (`opacity: 0.35`, `scale: 0.92`).
         - A partir do frame `22`: acende com `spring` (`scale 0.92 → 1.06 → 1.0`, `opacity 1`), tag branca `#FFFFFF` com borda `#F59E0B`, texto `#0F172A` e brilho âmbar `0 8px 20px rgba(245, 158, 11, 0.30)`.
      3. **`QUA`** (zona vermelha à direita: `left: '76%', top: 44`, inclinação `+14deg`, haste/ponteiro até o lado vermelho do medidor):
         - **Ativação:** frame local `36` (global `216`).
         - Antes do frame `36`: estado apagado (`opacity: 0.35`, `scale: 0.92`).
         - A partir do frame `36`: acende com impacto (`spring` `scale 0.92 → 1.12 → 1.02`), tag em alerta vermelho (`backgroundColor: '#FEE2E2'`, `border: '2.5px solid #EF4444'`, `color: '#B91C1C'`) com halo radial vermelho pulsante atrás da etiqueta `QUA` (`radial-gradient(circle, rgba(239,68,68,0.42) 0%, transparent 70%)`, pulso `1 + Math.sin((local - 36) * 0.25) * 0.08`), fiel ao destaque pulsante da imagem `(11).jpg`.
    - Tipografia das etiquetas: `FONT_TITLE`, `fontSize: 32`, `padding: '8px 20px'`, `borderRadius: 12`, com pontinha/seta inferior apontando para o respectivo ponteiro sobre o medidor.
- **Rodapé (Barra RAIO-X):**
  - `rotuloBarra="RAIO-X"`, `porcentagemInicio={75}`, `porcentagemFim={100}`, `duracaoCena={60}`.
- **Saída:** término da composição no frame global `240`.

---

## 4. Critérios de Aceitação e Verificação (OpenCode)
1. Criar `src/nova-direcao/TesteStoryboardBalanca8s.tsx` usando `PainelTecnico` de `../presets/PainelTecnico` e utilitários de `../presets/shared`, fiel às 4 cenas e utilizando exclusivamente os PNGs de `public/assets/balanca/` (`olho.png`, `colher_cheia.png`, `colher_rasa.png`, `medidor.png`) e os vídeos em `public/pilotos/01_balanca/takes/`.
2. Registrar `TesteStoryboardBalanca8s` em `src/Root.tsx` (`240` frames, `30` fps, `1080×1920`). Não alterar nenhuma composição existente.
3. Rodar `npx tsc --noEmit` garantindo `0` erros de TypeScript.
4. Garantir que a pasta `F:\TikTok_Lab_Produtos\tmp_render` exista e renderizar em baixa resolução (`--scale=0.5`, resultante `540×960`):
   ```powershell
   npx remotion render TesteStoryboardBalanca8s "F:\TikTok_Lab_Produtos\tmp_render\teste_storyboard_balanca.mp4" --scale=0.5
   ```
5. Confirmar que `F:\TikTok_Lab_Produtos\tmp_render\teste_storyboard_balanca.mp4` foi gerado com sucesso.
