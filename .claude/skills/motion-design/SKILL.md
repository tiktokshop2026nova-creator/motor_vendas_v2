---
name: motion-design
description: Refina curvas de easing, ritmo, antecipacao, micro-movimentos e transicoes dentro do Remotion (1080x1920 @ 30fps) para comerciais adultos e sobrios de TikTok Shop.
---

# Motion Design - Remotion (Comercial Adulto)
- Usar EXCLUSIVAMENTE dentro do Remotion (interpolate, spring, Easing, Sequence). Nunca trocar para HTML/Playwright/Python nem usar CSS transition/animation.
- Zero cara de slide: nenhum elemento fica estatico por mais de 1 segundo (manter micro-deriva continua deterministica por frame).
- Curvas com peso real: Easing.bezier(0.16, 1, 0.3, 1) ou Easing.out(Easing.cubic); spring firme (damping 18-24, stiffness 180-240), sem bounce infantil.
- Contraste Calma -> Explosao: respiro de ~1s apos cada impacto; explosoes grandes apenas nos 3 picos do roteiro (abertura, virada do meio, chamada final).
- Stagger curto de 2 a 4 frames em cards/graficos; contadores arrancam no frame 0 do bloco e travam em <= 18 frames (0,6s), nunca congelados em 0%.
- Sincronia exata com o audio/SFX via src/audio/sync.ts.

## Biblioteca padrão reutilizável (`src/components/`, agnóstica a produto)
- `PulsoRadarPergunta` — perguntas-gancho: 3–4 anéis elípticos finos expandindo em loop determinístico por `frame` atrás do texto (cores por prop, padrão `#22C55E`/`#2563EB` em baixa opacidade) + halo radial central. Usar atrás de pergunta em fundo escuro.
- `JanelaVidro3D` — inserção oficial de janelas sobre o palco: vidro fumê translúcido (grade do palco visível por trás), borda luminosa fina, cantos 26px, entrada 3D (`perspective: 1200`, 12 frames `Easing.out(Easing.cubic)`) + micro-flutuação contínua. Usar para qualquer painel/card sobre o palco.
- `VarreduraLuzRaioX` — assinatura de vida dentro de janelas/cards: feixe translúcido suave varrendo a largura do card periodicamente (`pointerEvents: none`). Já vem embutido no `JanelaVidro3D`; usar isolado em outros painéis.

## Arquitetura — Two-phase workflow (exclusivamente dentro do Remotion)
- **Two-phase workflow:** Fase 1 gera apenas os PNGs parados (styleframes por beat) com os componentes reais; Fase 2 anima esses mesmos componentes após aprovação humana.
- **Beat-by-beat pacing:** cada micro-raciocínio da fala tem seu próprio estado/evento visual.
- **Progressive disclosure:** revelar elementos progressivamente dentro da mesma cena (ex.: `03a -> 03b -> 03c -> 03d`) em vez de jogar tudo de uma vez.
- **Persistent canvas:** manter o palco claro (grade, réguas laterais verde/azul e divisória `RAIO-X`) contínuo entre cenas do 50/50.
- **Dynamic reflow:** quando entra um novo elemento na mesma cena (ex.: Controle → Patinando), o elemento anterior desliza/reacomoda para abrir espaço sem corte seco.
- **Layout morphing:** alternar tela cheia escura (abertura, virada no meio, fechamento) ↔ 50/50 claro (desenvolvimento).
- **Kinetic typography + visual metamorphosis:** tipografia `Anton` com peso adulto transformando dados/valores com firmeza (zero elástico/bounce infantil).
- **Single slide staging (regra de limpeza):** apenas 1 foco visual principal por beat, sem poluição.

## Padrão de Geração de Imagens (Cloudflare Workers AI — Flux)
Sempre que precisar de um produto, objeto ou metáfora visual (ex.: balança, prato de arroz, bateria descarregando, cérebro/percepção), PROIBIDO desenhar SVG/ícone vetorial ilustrativo na mão. Gere uma foto comercial real via Cloudflare Workers AI (`@cf/black-forest-labs/flux-1-schnell`, usando `CLOUDFLARE_ACCOUNT_ID` e `CLOUDFLARE_API_TOKEN` do `.env`), construindo o prompt em inglês rigorosamente nesta fórmula:

"[NOME DO PRODUTO OU OBJETO EM INGLÊS], [TEXTURA REAL DO MATERIAL EM INGLÊS], commercial studio packshot photography, three-quarter top-down angle, soft diffused studio lighting, crisp focus, full single object centered with generous white margin around all edges, completely isolated on a flat solid pure white background (#FFFFFF), no shadow, no floor shadow, no text, no hands, no extra objects, photorealistic, ultra-sharp."

Após gerar e salvar a imagem bruta, remova o fundo branco automaticamente (usando `scripts/recortar-branco.py` para gerar PNG transparente limpo) e aplique a sombra de contato via CSS/Remotion sobre o grid branco do layout.

## SFX Reais (Freesound CC0 — obrigatório)
- PROIBIDO gerar SFX sintético via FFmpeg (osciladores/ruído) ou usar sons laser/cartoon/game/8-bit.
- SEMPRE usar o banco real em `public/sfx_banco/` via `staticFile('sfx_banco/...')`, consultando `public/sfx_banco/catalogo_sfx.json` (metadados + `mapa_acoes` ação → arquivo e `volume_padrao_remotion` entre 0.25 e 0.55).
- Para sons novos de produto (os 10%): `node scripts/baixar-sfx.mjs --busca "<query>" --saida "<caminho>" --max-dur <seg>` (Freesound API v2, apenas `Creative Commons 0`, com filtro anti-laser/cartoon e normalização `loudnorm` abaixo da voz). Banco base (16 sons): `npm run baixar:sfx`.

## Regras permanentes V4 (consolidadas)
- **Objetos claros:** usar transição do palco inteiro (`progressoEscuro: 0 -> 1` em `PalcoPadraoLuminoso`, 10 frames `Easing.out(Easing.cubic)` + `VarreduraLuzRaioX` e camera kick na grade) + `JanelaVidro3D` no universo escuro translúcido (`temaEscuro`: `rgba(15, 23, 38, 0.58)`, `backdropFilter: blur(12px)`, borda `1px solid rgba(148, 163, 184, 0.18)`); nunca bloco escuro colado sobre palco claro. Objetos claros (pó, colheres) entram com `opacity: 0` antes do frame exato do deslize + container `overflow: hidden`, sem pontas vazando.
- **Fidelidade ao storyboard:** usar Técnica Híbrida (corpo 3D recortado do styleframe via Python — PNG com canal alfa limpo e inpainting suave removendo ponteiros/tags estáticos, servido via `staticFile()` determinístico — + peças móveis animadas em código por `frame`: ponteiros, tags e SFX sincronizados) para instrumentos/objetos de cena; o mapeamento afim uniforme do recorte manda na geometria/escala das peças móveis, e a forma real do styleframe manda na forma do instrumento.