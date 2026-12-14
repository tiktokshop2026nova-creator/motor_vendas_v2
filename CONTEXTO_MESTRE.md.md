# CONTEXTO MESTRE — Motor de Vendas (TikTok Shop)

## 1. Objetivo e Formato dos Vídeos
- **Objetivo:** Produzir vídeos curtos de conversão direta para produtos físicos no **TikTok Shop**, usando um chassi reutilizável (agnóstico ao produto) onde mudam apenas a copy, a locução, os PNGs recortados e os takes reais.
- **Formato Técnico:** Vertical **9:16 (`1080×1920`)**, **30 fps**, duração de **30 a 35 segundos** (piloto atual fechado em **30s / 900 frames**), renderizado em **Remotion**.
- **Estrutura de Tela (100% → 50/50):**
  - **Gancho Inicial (0s–2,4s):** Vídeo real em tela cheia (`1080×1920`) com tipografia cinética gigante + pílula âmbar de *open loop*.
  - **Transição:** Cortina abrindo o palco superior + vídeo real descendo para a metade inferior + flash ciano curto.
  - **Metade Superior (50% — Remotion):** Palco analítico/visual sincronizado com a fala (alternando entre **Palco Claro** e **Palco Escuro 3D** conforme a tensão da cena).
  - **Divisória Central:** Barra de progresso contínua (`0% → 100%`) com a cápsula **`• RAIO-X`**.
  - **Metade Inferior (50% — Take Real):** Vídeo real do produto em `<Loop>` contínuo (sem congelar).

---

## 2. Estrutura Atual de Pastas e Ferramentas
- **Repositório único:** `F:\TikTok_Lab_Produtos\motor_vendas\`
- **Branch ativa:** `feat/chassi-deterministico` (backup de segurança travado na tag `v6-golden` / branch `backup-v6`).
- **Temporários e Cache:** `$env:TEMP`, `$env:TMP` e `$env:npm_config_cache` sempre apontando para `F:\TikTok_Lab_Produtos\tmp_render`.
- **Isolamento obrigatório:** Proibido ler/escrever no disco `C:\` ou tocar nos 3 canais do YouTube (`wired_wrong_us_pipeline`, `pet_facts_remotion`, `wired_broke_us_pipeline`).

### Arquivos e Pastas Principais
- `src/template/ChassiV6.tsx` — Template determinístico principal (Cenas 1 a 9, 900 frames).
- `src/manifest.schema.ts` — Schema Zod de validação dos manifests de produto.
- `products/balanca-v6/manifest.json` — Manifesto ativo do piloto da balança (30s).
- `public/sfx_banco/` + `catalogo_sfx.json` — Banco de **16 SFX reais CC0** normalizados (proibido usar `05_deslize_objeto.mp3` e proibido SFX sintético/cartoon).
- `public/teste_padrao_v1/` — Locução de 30s (`locucao_balanca_30s.mp3`) e PNGs recortados do piloto.
- `public/nova-direcao/` — Assets recortados do produto (ex.: `balanca.png`, `balanca_prato.png`).
- `referencias/` — Storyboards aprovados (`storyboard_parte2.png`, `padrao_v1/`, colheres).
- `scripts/` — Automação de build (`produce.ts`), recorte de ativos e validação.
- `out/produce/balanca-v6/` — Saída de previews (`preview_540p.mp4`) e stills de auditoria.

### Ferramentas e Fluxo Operacional
- **Geração de Storyboard / Assets 3D:** Flow (Nano Banana) com âncora visual fixa.
- **Execução no Disco:** OpenCode (lê o repositório, edita código, recorta PNGs, roda testes e renderiza).
- **Comandos de Validação Obrigatórios:**
  - `npm run produce -- balanca-v6` (renderiza preview + stills).
  - `npm run validar:manifest` (valida schema do produto).
  - `npx tsc --noEmit` (0 erros de TypeScript).
  - `npm run verificar` (**8 PASS, 0 FAIL**, mantendo baseline SHA-256 intocado).

---

## 3. Padrões Visuais, de Locução e Regras Fechadas

### Padrão Visual (DNA Travado)
- **Separação Código vs. Imagem (Regra de Ouro):**
  - **Código (Remotion):** palco, grid 3D em perspectiva, retículo lateral (`+` e arcos), tipografia, caixas de destaque, barra `• RAIO-X` e animações determinísticas (`interpolate`/`spring`/`Easing`, **ZERO** `Math.random()`, **ZERO** CSS `transition`/`animation`).
  - **PNG Real Recortado:** todo objeto 3D, vidro, metal, instrumento ou produto. **Proibido** desenhar objetos 3D em SVG/CSS.
- **Paletas:**
  - **Palco Claro:** `#F5F4F0` / `#F5F7FA` com grid fino, luz de cima à esquerda e sombras suaves.
  - **Palco Escuro 3D (virada/tensão):** `#121A24` com grid fino e brilho radial.
  - **Cores Semânticas:** Vermelho `#EF4444` (erro/problema) · Verde `#10B981` (controle/acerto) · Azul `#2563EB` (dado) · Âmbar `#F59E0B` (atenção/open loop) · Laranja `#FF6A00` (exclusivo para indicador do carrinho).
- **Tipografia:** `Anton` em MAIÚSCULAS, gigante, entrelinha apertada, palavra-chave em caixa vermelha `#EF4444` ou verde `#10B981`.
- **Dinâmica de Movimento:** Folha de tempo fechada em frames exatos (30 fps), máximo de 3 picos de tremor no vídeo, movimento contínuo sem tela morta e economia sonora (SFX seco/físico apenas nos impactos principais).
- **Fechamento / CTA (Carrinho Laranja):** O carrinho real do TikTok Shop fica no **canto inferior esquerdo** sobre o take do produto. **Não** criar botão laranja falso no palco superior; usar indicador/seta laranja limpa na parte inferior esquerda (acima da safe-zone do rodapé) apontando para o carrinho real.

### Padrão de Locução e Compliance TikTok Shop
- **Estrutura de Copy (30–35s):** Duplo Gancho + Open Loop → Agravamento → Virada de Chave → Prova Prática → CTA Único.
- **Compliance (verificado automaticamente em `src/compliance/lint.ts`):**
  - Divisória travada em **`• RAIO-X`** (proibido `"AO VIVO"`).
  - Zero preço fixo em `R$`.
  - Zero diminutivos/muletas (`aparelhinho`, `produtinho`, `aqui na minha mão`).
  - Zero promessa médica e zero números inventados sem origem.
  - Apenas **1 CTA** no fechamento.
  - Ortografia travada: `"quantos gramas"` (masculino).
  - Safe-zones do TikTok respeitadas (topo, borda direita e rodapé).

---

## 4. O Que Já Funciona Hoje e Próximo Passo

### O Que Já Funciona
- **Pipeline de build e verificação:** `npm run produce -- balanca-v6`, `npm run validar:manifest`, `npx tsc --noEmit` e `npm run verificar` (8 PASS, 0 FAIL) rodando de ponta a ponta.
- **Cenas 1 a 5 (0s–12s / frames 0–360):** Gancho, transição 50/50, Cena do Olho (+1s de leitura e acento `NÃO` corrigido), Medidor 3D (`SEG/TER/QUA`) e Cena das Colheres integrados com vídeo inferior em loop contínuo.
- **Áudio Completo (30s):** Locução de 30s (`locucao_balanca_30s.mp3`) + SFX CC0 sincronizados do frame 0 ao 900.
- **Storyboard Parte 2 Aprovado:** `referencias/storyboard_parte2.png` (Frames 05 a 08) aprovado visualmente.

### Próximo Passo Imediato
1. **Substituir os objetos SVG/CSS das Cenas 6, 7 e 8 pelos PNGs 3D reais** recortados diretamente de `referencias/storyboard_parte2.png` (calendário com carimbo, bateria 3D, mira verde e placa de vidro com os 3 chips), mantendo textos e animações em código.
2. **Corrigir a Cena 9 (`780..900`):** remover o botão laranja falso do palco superior, deixando apenas headline + balança no topo e a seta laranja limpa no canto inferior esquerdo apontando para o carrinho real do TikTok Shop.
3. **Aprovar o master de 30s (`balanca-v6`) e travar no Git** antes de replicar o chassi para novos produtos e conectar a automação de entrada (Drive + ElevenLabs + Nano Banana).