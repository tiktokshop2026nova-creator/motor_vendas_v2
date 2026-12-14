# Briefing Técnico — Teste de Calibração do Chassi (`TesteBalanca6s`)

## 1. Visão Geral da Composição
- **ID da Composição (`src/Root.tsx`):** `TesteBalanca6s`
- **Arquivo da Composição:** `src/nova-direcao/TesteBalanca6s.tsx`
- **Arquivo do Chassi:** `src/presets/PainelTecnico.tsx`
- **Resolução e FPS:** `1080×1920` (9:16), `30 fps`
- **Duração Total:** `6 segundos` (`180 frames`, índices `0` a `179`)
- **Objetivo:** Teste de calibração de ritmo, retenção e fluidez de câmera virtual do chassi `PainelTecnico` com 3 batidas rápidas de jogo de cena (`tela_cheia_real` → `split_padrao` → `tela_cheia_real`).
- **Vídeos e Imagens Utilizados (já existentes em `public/`):**
  - Cena 1 (`tela_cheia_real`): `pilotos/01_balanca/takes/01_gancho.mp4`
  - Cena 2 (`split_padrao` — objeto PNG cima): `nova-direcao/balanca.png`
  - Cena 2 (`split_padrao` — vídeo real baixo): `pilotos/01_balanca/takes/03_prato_tara.mp4`
  - Cena 3 (`tela_cheia_real`): `pilotos/01_balanca/takes/04_precisao.mp4`
- **Fontes Locais (`@font-face` com `staticFile`, integradas dentro do chassi `PainelTecnico`):**
  - `Anton`: `fonts/Anton.ttf` (`400`, `700`)
  - `Inter`: `fonts/Inter-Regular.ttf` (`400`), `fonts/Inter-SemiBold.ttf` (`600`), `fonts/Inter-ExtraBold.ttf` (`800`)

---

## 2. Regra Estrita de Chassi e Restrições
- **Regra estrita de `TesteBalanca6s.tsx`:**
  - `src/nova-direcao/TesteBalanca6s.tsx` **NÃO pode conter CSS inline (`style={{...}}`), `<style>`, `interpolate`, `spring`, `Easing`, nem ajustes de animação soltos**.
  - A composição deve **apenas** declarar os `<Sequence>` das 3 cenas chamando `<PainelTecnico ... />` (e o subcomponente de UI animada `<BlocosEtapasAnimados ... />` exportado de `../presets/PainelTecnico`) passando exclusivamente props.
  - Todo controle de layout (`modo`), câmera virtual, curvas de `spring`, pílulas de impacto/benefício, vídeo real e fontes locais deve morar dentro de `src/presets/PainelTecnico.tsx`.
- **Proibições determinísticas:** Zero `Math.random()`, zero `Date.now()`, zero CSS `transition`/`animation`, zero `backdropFilter: blur(...)`.
- **Retrocompatibilidade obrigatória:** Todas as novas props em `PainelTecnico` devem ser opcionais com defaults que preservem 100% o comportamento atual de `src/nova-direcao/TestePonte6s.tsx`.

---

## 3. Evolução do Chassi (`src/presets/PainelTecnico.tsx`)

Estender `PainelTecnico` e `FundoVivo` em `src/presets/PainelTecnico.tsx`:

1. **Modos de Layout (`modo`):**
   ```ts
   export type PainelTecnicoModo =
     | 'tela_cheia_codigo'
     | 'tela_cheia_real'
     | 'split_padrao'
     | 'split_invertido';
   ```
   - Padrão: `'tela_cheia_codigo'`.
   - Tornar `linhasTitulo` opcional (`linhasTitulo?: PainelTituloLinha[]`, padrão `[]`) para suportar `tela_cheia_real`.
   - `tela_cheia_real`: ocupa `largura × altura` (`1080×1920`) com `<OffthreadVideo src={resolveAssetSrc(videoRealSrc)} muted ... />` dentro de `<Loop durationInFrames={videoRealLoopFrames ?? 90}>`, `objectFit: 'cover'`, `objectPosition: videoRealObjectPosition ?? 'center 35%'`. Caso `videoRealSrc` não seja passado, renderizar placeholder limpo em gradiente escuro `#0E1824 → #080E16` com o rótulo `placeholderRealTexto ?? 'HOOK CRIADOR 2s'`. Aplicar vinheta sutil de contraste e câmera virtual viva (push-in suave contínuo `1.0 → 1.065` ao longo de `duracaoCena` + micro-deriva quando `intensidadeCamera > 0`). Renderiza `pilulaImpacto` se fornecida.
   - `split_padrao`: divide a altura total (`1920px`) em metade superior Remotion (`alturaSuperior = 960px`, com `FundoVivo`, título, área central e barra `RAIO-X` fixa na base atuando como divisória viva central) e metade inferior vídeo real (`top: 960`, `height: 960`, com `<OffthreadVideo>` em `<Loop>`, micro push-in `1.0 → 1.04`, vinheta superior suave e etiqueta opcional `etiquetaReal` posicionada dentro da safe zone, acima de `y = 1520`).
   - `split_invertido`: vídeo real na metade superior (`0..960`) e painel Remotion na metade inferior (`960..1920`).

2. **Pílula de Impacto / Etiqueta Animada (`pilulaImpacto`):**
   ```ts
   export interface PainelPilulaImpactoProps {
     texto: string;
     subtexto?: string;
     /** 'seco' = snap ultra-rápido (0–5 frames); 'respiro' = entrada fluida de benefício. */
     animacao?: 'seco' | 'respiro';
     variante?: 'impacto' | 'beneficio' | 'alerta';
     posicao?: 'topo' | 'centro' | 'inferior';
     inicio?: number;
     corFundo?: string;
     corTexto?: string;
     corDestaque?: string;
   }
   ```
   - **Safe Zone obrigatória:**
     - `posicao: 'topo'` → `top: 190`
     - `posicao: 'centro'` → `top: 640` (evita o rosto no terço superior e mantém centro visual forte)
     - `posicao: 'inferior'` → `top: 1290` (termina bem acima do limite inferior `1540px` da Safe Zone TikTok)
     - Centralizada horizontalmente (`left: 60`, `right: 60`, `maxWidth: 900`).
   - **Curvas:**
     - `animacao: 'seco'`: entrada em `0 → 5` frames a partir de `inicio` com `spring({ damping: 14, stiffness: 420, mass: 0.42 })`, `scale(1.20 → 1.0)` e `opacity(0 → 1)` nos primeiros `3` frames. Visual de alto contraste: fundo `#0B121C` (94%), borda `2px solid ${corDestaque}` (`#EF4444` para `'alerta'`), tag/dot indicador vibrante e tipografia `FONT_TITLE` / `FONT_BODY` branca `#FFFFFF`.
     - `animacao: 'respiro'`: entrada elástica rápida e limpa a partir de `inicio` com `spring({ damping: 14, stiffness: 290, mass: 0.55 })`, `translateY(24px → 0)`, `scale(0.94 → 1.0)`, `opacity(0 → 1)` em `0 → 5` frames, indicador pulsante em `#10B981` (`variante: 'beneficio'`) e micro brilho especular sutil.

3. **Calibração de Câmera Virtual Viva e Spring Rápido (`FundoVivo` + `PainelTecnico`):**
   - **Câmera virtual viva (`FundoVivo`):**
     - Calibrar movimento contínuo para cenas curtas (`60–75` frames) ficar visivelmente fluido e vivo:
       - `camX = Math.sin(frame * 0.045) * 14 * intensidadeCamera`
       - `camY = Math.cos(frame * 0.036) * 9 * intensidadeCamera`
       - `camRotX = Math.sin(frame * 0.038) * 1.4 * intensidadeCamera`
       - `camRotY = Math.cos(frame * 0.042) * 1.6 * intensidadeCamera`
       - `cameraKick = interpolate(frame, [0, 12], [0.035, 0], { ...CLAMP, easing: EASE_OUT_EXPO }) * intensidadeCamera`
       - `camScale = 1.025 + cameraKick + Math.sin(frame * 0.03) * 0.012 * intensidadeCamera`
     - Adicionar micro-parallax suave (`translate3d(${Math.sin(frame * 0.045) * 3.5 * intensidadeCamera}px, ${Math.cos(frame * 0.036) * 2.5 * intensidadeCamera}px, 0)`) no bloco central de `PainelTecnico` para dar profundidade real contra o `FundoVivo`.
   - **Spring rápido na área central e título (`PainelTecnico`):**
     - Título: entrada em `0 → 7` frames locais (`EASE_OUT_EXPO`), `translateY(16px → 0)`, `scale(1.04 → 1)`, `opacity(0 → 1)`.
     - Objeto/UI central: `spring({ frame: local, fps, config: { damping: 13, stiffness: 320, mass: 0.55 } })` (`scale 0.84 → 1.0`, `translateY(32px → 0)`) + `opacity 0 → 1` em `0 → 5` frames.
     - Quando `objetoSrc` e `children` forem passados juntos no mesmo `PainelTecnico`, limitar a imagem `objetoSrc` com `maxHeight: children ? 240 : '100%'` (mantendo `objectFit: 'contain'`) para que o produto recortado e a UI animada caibam com folga dentro do `split_padrao` sem cortes.
   - **Fontes integradas:** Incluir `<style>` com os `@font-face` locais (`Anton` e `Inter` via `staticFile('fonts/...')`) dentro de `PainelTecnico` (prop `carregarFontes?: boolean`, padrão `true`).

4. **Novas Props Opcionais de `PainelTecnicoProps`:**
   - `modo?: PainelTecnicoModo` (padrão `'tela_cheia_codigo'`)
   - `videoRealSrc?: string`
   - `videoRealLoopFrames?: number` (padrão `90`)
   - `videoRealObjectPosition?: string` (padrão `'center 35%'`)
   - `placeholderRealTexto?: string`
   - `etiquetaReal?: string`
   - `pilulaImpacto?: PainelPilulaImpactoProps`
   - `alturaSuperiorSplit?: number` (padrão `960`)
   - `carregarFontes?: boolean` (padrão `true`)

---

## 4. Especificação Cena a Cena (`src/nova-direcao/TesteBalanca6s.tsx`)

### Cena 1 — Hook do Criador (`0–60` frames | `0–2.0s` | locais `0–60`)
- **Container:** `<Sequence from={0} durationInFrames={60}>`
- **Modo de Layout:** `modo="tela_cheia_real"` (`1080×1920`)
- **Componente:** `<PainelTecnico>`
- **Props:**
  - `modo="tela_cheia_real"`
  - `tema="escuro"`
  - `duracaoCena={60}`
  - `intensidadeCamera={1.15}`
  - `videoRealSrc="pilotos/01_balanca/takes/01_gancho.mp4"`
  - `videoRealLoopFrames={90}`
  - `videoRealObjectPosition="center 30%"`
  - `pilulaImpacto`:
    ```ts
    {
      texto: 'ERRO SILENCIOSO',
      subtexto: 'VOCÊ ERRA TODO DIA NO OLHO',
      animacao: 'seco',
      variante: 'alerta',
      posicao: 'centro',
      inicio: 2,
      corDestaque: '#EF4444',
    }
    ```
- **Saída:** corte seco no frame global `60`.

### Cena 2 — Virada Técnica em Split (`60–135` frames | `2.0–4.5s` | locais `0–75`)
- **Container:** `<Sequence from={60} durationInFrames={75}>`
- **Modo de Layout:** `modo="split_padrao"` (Remotion em cima `0–960px` / Produto real embaixo `960–1920px`)
- **Componente:** `<PainelTecnico>` + `<BlocosEtapasAnimados>` como `children`
- **Props do `<PainelTecnico>`:**
  - `modo="split_padrao"`
  - `tema="claro"`
  - `duracaoCena={75}`
  - `paddingTop={156}`
  - `tamanhoTitulo={62}`
  - `intensidadeCamera={1.2}`
  - `rotuloBarra="RAIO-X"`
  - `porcentagemInicio={15}`
  - `porcentagemFim={85}`
  - `objetoSrc="nova-direcao/balanca.png"`
  - `videoRealSrc="pilotos/01_balanca/takes/03_prato_tara.mp4"`
  - `videoRealLoopFrames={90}`
  - `videoRealObjectPosition="center 45%"`
  - `etiquetaReal="TESTE REAL • FUNÇÃO TARA"`
  - `linhasTitulo`:
    - Linha 1: `[{ texto: 'ZERO CHUTE' }]`
    - Linha 2: `[{ texto: 'PRECISÃO' }, { texto: 'EXATA 1G', destaque: 'verde' }]`
- **UI Animada (`children`):** `<BlocosEtapasAnimados />`
  - `tema="claro"`
  - `largura={860}`
  - `corAtiva="#10B981"`
  - `etapas`:
    - `{ texto: 'APOIA O PRATO', frameAtivacao: 6 }` (global `66`)
    - `{ texto: 'TOCA TARA', frameAtivacao: 24 }` (global `84`)
    - `{ texto: 'EXATO 1G', frameAtivacao: 42 }` (global `102`)
- **Barra RAIO-X:** corre continuamente de `15%` (frame local `0` / global `60`) até `85%` (frame local `75` / global `135`) em `Easing.linear`.
- **Saída:** corte seco no frame global `135`.

### Cena 3 — Respiro de Benefício Real (`135–180` frames | `4.5–6.0s` | locais `0–45`)
- **Container:** `<Sequence from={135} durationInFrames={45}>`
- **Modo de Layout:** `modo="tela_cheia_real"` (`1080×1920`)
- **Componente:** `<PainelTecnico>`
- **Props:**
  - `modo="tela_cheia_real"`
  - `tema="escuro"`
  - `duracaoCena={45}`
  - `intensidadeCamera={1.1}`
  - `videoRealSrc="pilotos/01_balanca/takes/04_precisao.mp4"`
  - `videoRealLoopFrames={90}`
  - `videoRealObjectPosition="center 42%"`
  - `pilulaImpacto`:
    ```ts
    {
      texto: '1G DE PRECISÃO',
      subtexto: 'DO CHUTE PRA MEDIDA EXATA',
      animacao: 'respiro',
      variante: 'beneficio',
      posicao: 'inferior',
      inicio: 3,
      corDestaque: '#10B981',
    }
    ```
- **Saída:** fim da composição no frame global `180`, preparando volta limpa para o motion.

---

## 5. Critérios de Aceitação e Verificação (OpenCode)
1. Atualizar `src/presets/PainelTecnico.tsx` implementando o suporte ao `modo` (`tela_cheia_codigo` | `tela_cheia_real` | `split_padrao` | `split_invertido`), `pilulaImpacto`, `videoRealSrc`, `etiquetaReal`, calibração de câmera virtual viva + spring rápido e `@font-face` embutido, preservando 100% da retrocompatibilidade com `TestePonte6s.tsx`.
2. Criar `src/nova-direcao/TesteBalanca6s.tsx` sem nenhum CSS solto nem lógica de animação solta — apenas `<Sequence>` + `<PainelTecnico>` (+ `<BlocosEtapasAnimados>` via `children`) passando props.
3. Registrar `TesteBalanca6s` em `src/Root.tsx` (`180` frames, `30` fps, `1080×1920`).
4. Rodar `npx tsc --noEmit` garantindo `0` erros de TypeScript.
5. Renderizar MP4 de baixa resolução (`--scale=0.5`, resultante `540×960`) em `F:\TikTok_Lab_Produtos\tmp_render\teste_balanca_6s.mp4`:
   ```powershell
   npx remotion render TesteBalanca6s "F:\TikTok_Lab_Produtos\tmp_render\teste_balanca_6s.mp4" --scale=0.5
   ```
