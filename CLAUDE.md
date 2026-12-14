# Regras fixas

1. **Modo econômico**: responda sempre em 1 a 4 linhas secas, em PT-BR, informando pasta copiável separada do nome do arquivo gerado.
2. **Escopo**: mexa apenas em `F:\TikTok_Lab_Produtos\motor_vendas\`. Proibido `npm install` e gravar em `C:\`.
3. **Render**: sempre usar `TEMP` e `TMP` apontando para `F:\TikTok_Lab_Produtos\tmp_render` e limpar a pasta depois.
4. **Paleta Par LED**: Azul `#1D4EFF`, Verde `#00B84C` (claro) e `#00E660` (régua), Alerta `#E11D48`, Neutro `#F59E0B` (zero verde-água).
5. **Chassi 42/5/53** (1080x1920, 30fps): Topo `0..800px` (safe top 220px), Régua `800..900px`, Vídeo `900..1920px` (objectPosition `center 35%`).
6. **Proibições**: "AO VIVO" na régua, `Math.random`, `Date.now`, `backdropFilter blur`, HTML/entidades em strings (use JSX e Unicode real).
7. **Ao gerar vídeo**: devolva o caminho copiável da pasta separado do nome do arquivo.
8. **Auto-auditoria visual**: antes de finalizar qualquer mudança visual, gere stills PNG com `npx remotion still MotorVendasV2` (frames 160 e 260) no `tmp_render`, LEIA os 2 PNGs para verificar barras cheias e cartões sem espaço vazio, máximo 2 rodadas de ajuste, depois limpe `tmp_render`.
9. **Palco Vivo 2.5D**: palco escuro cinematográfico com profundidade 2.5D, piso/grade técnica em perspectiva visível deslizando em parallax, glow radial atmosférico reagindo à valência (azul análise, vermelho dor/alerta, verde prova/aprovação), vinheta e micro-partículas sutis. Cards translúcidos com borda luminosa sutil e alto contraste. Nada de fundo branco chapado/estéril.
10. **Régua central**: `ANÁLISE REAL` (PROIBIDO "AO VIVO"), barra de progresso azul -> verde correndo de 0% a 100% do frame 0 ao final.
11. **Safe Zone TikTok Shop**: top >= 150px, bottom <= 1540px, left >= 40px, right <= 920px.
12. **Fechamento obrigatório**: `produto_full` com clipe final em tela cheia, chamada curta no topo `DÊ ESSE UPGRADE` e seta laranja `#FF6B00` animada no canto inferior esquerdo apontando para baixo-esquerda (carrinho nativo TikTok Shop). Sem botão falso.
13. **Auto-auditoria visual (loop autônomo até 3 tentativas)**: (1) editar código e validar `npx tsc --noEmit` (0 erros); (2) renderizar preview 270p (`--scale=0.25 --crf=32 --gl=angle --concurrency=4 --chrome-mode=headless-shell`); (3) extrair frames PNG dos momentos-chave; (4) inspecionar visualmente cada PNG checando palco/grade visíveis, contraste, vídeo inferior trocando sem congelar, texto cortado/sobreposto, gráfico real preenchido, cores corretas e Safe Zone; (5) se achar defeito, corrigir e repetir; (6) limpar `tmp_render` e só então responder com resultado aprovado.
14. **Trava de segurança do Chassi Oficial (`chassi-v1.0`)**: Ao criar novos vídeos/produtos, edite APENAS `src/produtos/`. É proibido alterar `src/presets/movimentos.tsx`, `src/temas/palcos.ts` e `src/layouts/ChassiRaioX.tsx` sem autorização explícita.