# FÁBRICA DE VÍDEOS TIKTOK SHOP — ARQUIVO CÉREBRO (v1.0)

> **INSTRUÇÃO PARA QUALQUER IA QUE LER ESTE ARQUIVO:** Este documento define a operação completa da fábrica de vídeos curtos (público 25–50+, estética *dark studio / laboratório de autoridade*). Leia todas as regras abaixo e continue exatamente do ponto indicado no **Diário de Bordo** no final do arquivo. Nunca reinvente a arquitetura nem altere o chassi sem autorização explícita.

---

## 1. ARQUITETURA E ISOLAMENTO DE AMBIENTE

* **Projeto principal:** `F:\TikTok_Lab_Produtos\motor_vendas_v2`
* **Pasta temporária / cache:** `F:\TikTok_Lab_Produtos\tmp_render` (`TEMP`, `TMP` e `npm_config_cache` sempre apontados para cá).
* **Regra de segurança:** NUNCA escrever em `C:\` e NUNCA tocar em pastas de canais do YouTube.
* **Divisão de ferramentas (economia de cota):**
  * **OpenCode:** Criação de pastas de produtos, geração de `locucao.txt`, `dados.ts`, sincronização e renders rotineiros.
  * **Antigravity:** Reservado apenas para ajustes finos de edição ou evoluções estruturais quando necessário.
* **Arquitetura em 4 Camadas:**
  * **TRANCADO (não mexer ao criar produto novo):**
    * `src/presets/movimentos.tsx` (entradas com overshoot 6–8%, 3 picos de tremor de 6 frames, piscar/respiração, revelação por `clipPath`, pulsos).
    * `src/temas/palcos.ts` (Palco Gancho Escuro Quente, Palco Claro Colorido, Palco CTA Escuro).
    * `src/layouts/ChassiRaioX.tsx` (divisão 50/50, barra `RAIO-X`, Cortina `RAIO-X` subindo para tela cheia em 10 frames e descendo para 50/50 no CTA).
  * **COMBUSTÍVEL (único lugar alimentado por produto):**
    * `src/produtos/<nome_do_produto>/` contendo `locucao.txt`, `dados.ts`, áudio sintético e assets PNG/vídeo.

---

## 2. REGRAS VISUAIS E TÉCNICAS INVIOLÁVEIS

* **Formato:** 1080×1920 (preview sempre em `--scale=0.5`), 30 fps, \~34–35 segundos (\~1050 frames).
* **Voz:** 100% sintética (gerada a partir do `locucao.txt` — o operador não grava voz).
* **Zonas seguras do TikTok:**
  * Nada crítico nos 28% superiores nem nos 15% da borda direita (`x > 918`).
  * Área útil principal do topo: `y = 270` a `y = 900`.
* **Palcos:**
  * **Gancho (0–3s):** Escuro quente (grafite/brasa `#12060A` → `#1B0A0C`, brilho âmbar/laranja, brasas determinísticas).
  * **Miolo (3–18s):** Claro colorido (`#F2F7FF` → `#DCE8F8` → `#BCC9DD`, grid em perspectiva, brilho semântico atrás do objeto, sombra de contato).
  * **Prova (18–26s):** Cortina `RAIO-X` sobe para **tela cheia** mostrando o produto real (iPhone 48mm) + 1 a 3 chips técnicos limpos em código.
  * **CTA (26–34s):** Cortina desce para 50/50 cravando `100%`, Palco Escuro (`#0A0F1A`) + botão 3D laranja vivo (`#FF6A00`) feito em código + seta animada.
* **Tipografia e Assets:** Títulos gigantes (`100–120 px`), tags/chips (`44 px`), objetos grandes com cabos inteiros (`overflow: visible`), tudo 100% determinístico (proibido `Math.random`).

---

## 3. MOTOR DE COPY E RETENÇÃO

Sempre que o usuário pedir uma copy (ex.: *"Faz uma locução de \[Produto\] + \[Diferencial\]"*):

* **Tom:** Direto, visual, ritmo seco, estilo laboratório/autoridade. **Proibido** linguagem de "achadinho" ou UGC genérico.
* **Tamanho:** 95 a 110 palavras (\~34 segundos).
* **Estrutura fixa (7 blocos / 8 cenas):**
  1. **Gancho (0–3s):** Paradoxo, verdade incômoda ou erro silencioso que abre um loop. Nunca entregar a resposta no início. Indicar em `[colchetes]` o take visual concreto de 2s.
  2. **Mecanismo (3–7s):** Causa invisível do problema com metáfora visual animável.
  3. **Prova do Problema (7–11s):** Como o problema se repete no dia a dia.
  4. **Acúmulo / Dor (11–14s):** Consequência acumulada na semana/mês.
  5. **Virada / Reenquadramento (14–18s):** Tira a culpa do espectador e joga na falta de ferramenta.
  6. **Prova Real + Fechamento do Loop (18–26s):** O produto entra só aqui (tela cheia). 3 passos objetivos + fechamento do loop aberto no segundo 0 + pergunta curta para gerar comentários.
  7. **CTA (26–34s):** Único, seco e direto para o carrinho laranja.
* **Travas de Compliance (INVIOLÁVEIS):**
  * Proibido: palavras de emagrecimento/saúde (*"dieta"*, *"emagrecer"*, *"secar"*), promessas absolutas (*"100% garantido"*, *"em 3 segundos"*), preços, diminutivos (*"balancinha"*, *"achadinho"*) ou acusações diretas (*"você come errado"*).
  * **Copy 100% Filmável:** É PROIBIDO gerar falas que exijam números exatos ou medições difíceis de replicar na gravação real de bancada (ex.: *"de 38g cai para 20g"*). A locução sobre takes reais deve descrever apenas ações simples e universais (apoiar, apertar, encaixar, mostrar o resultado). Números específicos de exemplo só são permitidos nos gráficos da metade superior (Remotion).
* **Entrega inicial:** Sempre apresentar 3 opções de gancho (Paradoxo, Ilusão de Controle, Erro Silencioso) + copy completa usando o mais forte.

---

## 4. PROTOCOLO DO GATILHO `"GOSTEI"`

Assim que o usuário aprovar a copy dizendo **"GOSTEI"** (ou equivalente), a IA deve entregar **imediatamente e sem enrolação** exatamente 2 blocos prontos:

1. **BLOCO 1 — COMANDO ÚNICO PARA O OPENCODE:**
   * Um comando pronto para colar no OpenCode que cria automaticamente a pasta `src/produtos/<produto>/`, salva o `locucao.txt`, gera o `dados.ts` (folha de tempos + cenas + headlines + SFX) e deixa o projeto pronto esperando apenas os PNGs e o áudio sintético.
2. **BLOCO 2 — PROMPTS DO FLOW (MANUAL):**
   * Exatamente **2 prompts de prancha 2x2** (Prancha 1: Cenas 01–04 | Prancha 2: Cenas 05–08) para o usuário gerar no Flow sem gastar cota de agente, extrair apenas os PNGs necessários e arrastar para a pasta criada pelo OpenCode.

---

## 5. DIÁRIO DE BORDO (ESTADO ATUAL)

* **Base (Chassi v1.0):** Validada visualmente nos primeiros 11,5s (`validacao_chassi_v1_colorido.mp4`). Pedestal das colheres será reduzido para formato disco fino na montagem completa.
* **Produto atual em produção:** Balança Digital de Precisão.
* **Copy oficial APROVADA (Ângulo: Duas Colheres):**
  * *(0–3s | Gancho — segurando 2 colheres):* "Essas duas colheres parecem iguais. Mas uma delas pode estar sabotando a sua semana inteira."
  * *(3–7s | Olho):* "Porque quanto mais você confia no seu olho, mais longe você fica do resultado. Ele não mede — ele estima."
  * *(7–11s | Medidor):* "E essa estimativa muda todo dia. Segunda vai menos, terça passa, quarta já desandou."
  * *(11–14s | Calendário):* "No fim da semana, esses errinhos somam e a conta simplesmente não fecha."
  * *(14–18s | Virada — Bateria/Mira):* "Quem tem controle não tem mais força de vontade que você. Só parou de ir no chute."
  * *(18–26s | Cortina RAIO-X Tela Cheia — Balança):* "Com essa balança digital, você apoia o prato, toca pra zerar na tara e vê o peso real na hora, grama por grama. Olha a diferença das duas colheres aqui no visor: \[X\] pra \[Y\] gramas."
  * *(26–34s | CTA Escuro — Carrinho Laranja):* "Se você cansou de errar no olhômetro todo dia, ela tá aqui no carrinho laranja. Clica e garante a sua."
* **Próximo passo imediato:** Disparar o **Protocolo `"GOSTEI"`** para a Balança (entregar o comando do OpenCode + os 2 prompts do Flow para rodar a esteira completa do zero).

---

## 6. INGESTÃO AUTOMÁTICA DE PRANCHAS — ETAPA FIXA DA FÁBRICA

* **Script definitivo:** `scripts/processar_pranchas.py` (rodar com `F:\TikTok_Lab_Produtos\ferramentas_recorte\.venv\Scripts\python.exe`). Ele localiza as 2 pranchas cruas em `public/assets/<produto>/`, fatia em grade 2x2, roda o BiRefNet (`birefnet-general` cacheado, sessão nova por recorte, `TEMP`/`TMP`/`HF_HOME` em `F:\TikTok_Lab_Produtos\tmp_render`), mantém só o maior componente do alfa, apara com margem de 12px e salva os PNGs transparentes na pasta do produto.
* **Comando padrão:** `python scripts/processar_pranchas.py --produto <produto> --modo <limpo|com-texto> --check` (gera `out/<produto>_recortes_check.png` para conferência visual obrigatória antes do preview).
* **REGRA NOVA — prompts do Flow SEM texto:** nos próximos produtos, os 2 prompts de prancha serão gerados **SEM headline/texto e SEM barra `• RAIO-X`** (só os objetos 3D sobre fundo limpo), para rodar direto no **`--modo limpo`** (padrão do script). O `--modo com-texto` (recorte do topo ~34% e da base ~12%) fica apenas para pranchas legadas, como as da `balanca_01`.
* **Validação da `balanca_01`:** 7 PNGs extraídos e conferidos na folha de conferência (colheres, olho, medidor, calendário, bateria, mira) — sem texto, rótulos ou régua. Preview só roda com `public/assets/<produto>/locucao.wav` presente.