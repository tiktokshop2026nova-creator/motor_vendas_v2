# Biblioteca de Motion Curada — `motor_vendas_v2`

> Referência padrão de motion graphics do projeto. Este arquivo é uma seleção curada extraída do catálogo completo de 150 efeitos/shots.
>
> Fonte técnica: `docs/CATALOGO_SHOTCRAFT.md` (manifesto `cardCount = 124`, `styleCount = 150`) — arquivo original **preservado, sem alterações**.
> Biblioteca clonada: `F:\TikTok_Lab_Produtos\shotcraft_biblioteca` — os caminhos `demos/.../*.tsx` abaixo são relativos a essa raiz.

## REGRAS VISUAIS OBRIGATÓRIAS

1. **Paleta base:** palco claro `#F5F4F0` com transições intencionais e fechamento no azul escuro `#121A24`.
2. **Cards na metade superior (50/50):** usar card quase full-bleed (respeitando margem segura do TikTok) com o **MESMO** fundo `#F5F4F0` e borda fina bem sutil — a animação/física faz o trabalho sem poluir a tela.
3. **Inversão de cor (`#121A24` <-> `#F5F4F0`):** usar apenas em quebras intencionais, contraste de recorte ou fechamento.
4. **Ritmo:** acelerar entradas e transições sempre que necessário para acompanhar a locução sem arrastar o corte.

## EFEITOS CURADOS

1. **[ESPECIAL / PADRÃO RAIO-X] `scanline-annotate-focus`** — linha de scanner descendo e disparando cápsulas/pílulas de informação.
   - Ref. técnica: `effects` · Light & Emphasis · shot: `scanline-annotate-focus` · `demos/effects/scanline-annotate-focus/ScanlineAnnotateFocus.tsx` (`docs/CATALOGO_SHOTCRAFT.md:195`).

2. **`scanline-assemble-flyin`** — raio-x limpo com 3 mini cards/textos curtos.
   - Ref. técnica: `effects` · Light & Emphasis · shot: `scanline-assemble-flyin` · `demos/effects/scanline-assemble-flyin/ScanlineAssembleFlyin.tsx` (`docs/CATALOGO_SHOTCRAFT.md:196`).

3. **`scan-bracket-sweep`** — moldura de leitura com feixe subindo e descendo contínuo.
   - Ref. técnica: `effects` · Light & Emphasis · shot: `scan-bracket-sweep` · `demos/effects/scan-bracket-sweep/ScanBracketSweep.tsx` (`docs/CATALOGO_SHOTCRAFT.md:194`).

4. **`card-flock-tumble`** — gancho com 3 cards que entram, recuam e explodem no fundo (ótimo com SFX).
   - Ref. técnica: `transition` · Transitions · shot: `card-flock-tumble` · `demos/transition/card-flock-tumble/CardFlockTumble.tsx` (`docs/CATALOGO_SHOTCRAFT.md:153`).

5. **`magician-card-flourish`** — gancho com flash/estrela revelando o card.
   - Ref. técnica: `opening` · Opening & Brand · shot: `magician-card-flourish` · `demos/opening/magician-card-flourish/MagicianCardFlourish.tsx` (`docs/CATALOGO_SHOTCRAFT.md:46`).

6. **`gradient-transition`** — feixe de luz correndo no escuro revelando texto (gancho ou fechamento no carrinho laranja).
   - Ref. técnica: `transition` · Transitions · shot: `gradient-transition` · `demos/transition/gradient-transition/GradientTransition.tsx` (`docs/CATALOGO_SHOTCRAFT.md:155`).

7. **`light-play-moves` · `spotlight-sweep`** — holofote iluminando título no fundo escuro.
   - Ref. técnica: card `effects` · Light & Emphasis · shots: `spotlight-sweep`, `sheen-sweep` · `demos/effects/light-play-moves/SpotlightSweepReveal.tsx` (shot `spotlight-sweep`), `demos/effects/light-play-moves/SheenSweepRetry.tsx` (shot `sheen-sweep`) (`docs/CATALOGO_SHOTCRAFT.md:191`). Não confundir com o card separado `spotlight-sweep-moves`.

8. **`card-flip-reveal`** — cards virando em fundo contrastante (adaptar para 2 cards no 50/50).
   - Ref. técnica: `transition` · Transitions · shot: `card-flip-reveal` · `demos/transition/card-flip-reveal/CardFlipReveal.tsx` (`docs/CATALOGO_SHOTCRAFT.md:152`).

9. **`panel-grid-moves`** — produto 100% na metade superior dividindo em 3 painéis com zoom e pílulas.
   - Ref. técnica: `rhythm` · Rhythm & Montage · shot: `comic-panel-split` · `demos/rhythm/panel-grid-moves/ComicPanelSplit.tsx` (`docs/CATALOGO_SHOTCRAFT.md:173`).

10. **`sakuga-timing-shift`** — card entrando quicando da esquerda pra direita, batendo na parede e voltando pro centro.
    - Ref. técnica: `rhythm` · Rhythm & Montage · shot: `sakuga-timing-shift` · `demos/rhythm/sakuga-timing-shift/SakugaTimingShift.tsx` (`docs/CATALOGO_SHOTCRAFT.md:176`).

11. **`slam-entrance-moves` · `kanada-perspective-snap`** — entrada seca de card com impacto e perspectiva.
    - Ref. técnica: card `effects` · Light & Emphasis · shots: `kanada-perspective-snap`, `score-slam`, `impact-burst-kit` · `demos/effects/slam-entrance-moves/KanadaPerspectiveSnap.tsx` (shot `kanada-perspective-snap`), `demos/effects/slam-entrance-moves/ScoreSlam.tsx`, `demos/effects/slam-entrance-moves/ImpactBurstKit.tsx` (`docs/CATALOGO_SHOTCRAFT.md:197`).

12. **`neon-frame-forerun`** — card maior com borda bem fina desenhando a moldura e revelando info dentro.
    - Ref. técnica: `ui-entrance` · UI Entrance & Showcase · shot: `neon-frame-forerun` · `demos/ui-entrance/neon-frame-forerun/NeonFrameForerun.tsx` (`docs/CATALOGO_SHOTCRAFT.md:96`).

13. **`impact-feedback` · `hit-counter`** — 3 cards caindo em sequência com contador limpo no topo.
    - Ref. técnica: card `effects` · Light & Emphasis · shots: `hit-counter`, `anime-impact` · `demos/effects/impact-feedback/HitCounter.tsx` (shot `hit-counter`), `demos/effects/impact-feedback/AnimeImpact.tsx` (`docs/CATALOGO_SHOTCRAFT.md:190`).

14. **`radial-ripple-phone-chips`** — tela de smartphone com toque e scroll pra cima.
    - Ref. técnica: `effects` · Light & Emphasis · shot: `radial-ripple-phone-chips` · `demos/effects/radial-ripple-phone-chips/RadialRipplePhoneChips.tsx` (`docs/CATALOGO_SHOTCRAFT.md:192`).

15. **`page-turn-transitions`** — linha central subindo e abrindo a metade superior para revelar o próximo beat.
    - Ref. técnica: `transition` · Transitions · shot: `barn-door-split` · `demos/transition/page-turn-transitions/BarnDoorSplit.tsx` (`docs/CATALOGO_SHOTCRAFT.md:158`).

16. **`tear-streak-transitions`** — gráfico chega no pico, treme e vira para outro gráfico/template.
    - Ref. técnica: `transition` · Transitions · shot: `glitch-displace` · `demos/transition/tear-streak-transitions/GlitchDisplace.tsx` (`docs/CATALOGO_SHOTCRAFT.md:161`).

17. **`white-flash-logo-simplify-cut`** — flash seco invertendo cor de fundo e letra (útil para camuflar troca de fundo).
    - Ref. técnica: `transition` · Transitions · shot: `white-flash-logo-simplify-cut` · `demos/transition/white-flash-logo-simplify-cut/WhiteFlashLogoSimplifyCut.tsx` (`docs/CATALOGO_SHOTCRAFT.md:164`).

18. **`logo-shrink-wordmark-lockup`** — bolinha girando com zoom até a borda disparando texto (acelerado).
    - Ref. técnica: `outro` · Outro · shot: `logo-shrink-wordmark-lockup` · `demos/outro/logo-shrink-wordmark-lockup/LogoShrinkWordmarkLockup.tsx` (`docs/CATALOGO_SHOTCRAFT.md:205`).

19. **`ui-to-brand-morph` · `icon-flip-bloom`** — ícone surge, dá tremidinha e revela o texto.
    - Ref. técnica: card `outro` · Outro · shots: `icon-flip-bloom`, `input-morph-assemble` · `demos/outro/ui-to-brand-morph/IconFlipBloomLogo.tsx` (shot `icon-flip-bloom`), `demos/outro/ui-to-brand-morph/InputMorphsIntoLogo.tsx` (`docs/CATALOGO_SHOTCRAFT.md:209`).
