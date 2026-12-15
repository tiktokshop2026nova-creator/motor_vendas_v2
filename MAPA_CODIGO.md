# MAPA_CODIGO — motor_vendas_v2
> LEIA ISTO ANTES de abrir `src/layouts/ChassiRaioX.tsx` (5.901 linhas). Fonte da verdade: `AGENTS.md` + `CATALOGO_CHASSI.md`. Atualizado 2026-12-15.

## 1. Arquivos / pastas principais
| Caminho (relativo à raiz) | Linhas | Papel |
|---|---|---|
| `AGENTS.md` | 79 | Regras obrigatórias da fábrica (escopo, áudio primeiro, compliance, portão de render). |
| `CATALOGO_CHASSI.md` | — | Fonte da verdade de props/dimensões/cores/comandos do chassis ativo. |
| `src/Root.tsx` | 344 | Registro das `<Composition>`; `ProjetorHy300` L324, `Balanca01` L315, `calcularMetadataChassi` L312/322/341. |
| `src/schema-types.ts` | 40 | Tipos do schema MotorSpec consumidos pelo chassi. |
| `src/layouts/ChassiRaioX.tsx` | 5958 | Chassi travado 50/50 (1080x1920, splitY 960, 30fps). Índice abaixo. |
| `testes/verify.js` | 160 | **Efetivo**: `npm run verificar` roda `node testes/verify.js` (NÃO existe em `scripts/`). |
| `scripts/verify.js` | — | **Não existe** — use `testes/verify.js`. |
| `scripts/novo-produto.mjs` | — | **Não existe** — scaffold manual: copie `src/produtos/projetor_hy300/` + registre em `Root.tsx`. |
| `scripts/gerar_locucao.js` | — | TTS s3-pro, speed 1.3 → `public/assets/<produto>/locucao.mp3`. |
| `scripts/processar_pranchas.py` | — | Fatiamento de pranchas 2x2 (venv `ferramentas_recorte`). |
| `src/produtos/balanca_01/` | 7 arqs | `dados.ts` (618 L), `locucao.txt`, `Balanca01Composicao.tsx`, overlays. **NÃO EDITAR.** |
| `src/produtos/projetor_hy300/` | 7 arqs | `dados.ts` (618 L), `locucao.txt`, `raioXHy300.ts`, overlays, composição. |
| `public/assets/projetor_hy300/` | — | `locucao.mp3`, `pranchas/`, `takes/` (2 .MOV), recortes PNG. |
| `out/` | — | Único destino de vídeos renderizados e relatórios (ex.: `takes_inventario.txt`). |

## 2. Índice de `src/layouts/ChassiRaioX.tsx` (linhas exatas)
| Bloco | Linha |
|---|---|
| `CHASSI_FONT_ANTON` / `CHASSI_FONT_INTER` / `CHASSI_CLAMP` | 50-52 |
| **Constantes de escala / dimensões**: `CHASSI_DIMENSOES` (1080x1920, splitY 960, fps 30, safe zone) | 54-65 |
| Rate de playback permitido (`MIN 0.85` / `MAX 1.15`) | 71-72 |
| `TakeInferiorSegmento` (contrato de takes) | 74 |
| `CortinaRaioXConfig` / `cortinaRaioX` / `takesInferiores` (props) | 384, 393, 426, 433 |
| `CHASSI_CAIXA_PNG_PADRAO` | 578 |
| `calcularAjusteVideoParaCena` (anti-congelamento de take) | 814 |
| `sincronizarCenasComAudio` / `calcularMetadataChassi` | 998, 1121 |
| `RenderizadorCenaGanchoDisplay` | 1402 |
| `travaEscala` (escala de impacto) | 1430 |
| **Pílulas da cena**: glow/topo, largura/altura, texto | 1631, 1472-1473, 1662 |
| **`RenderizadorCenaObjetoMira`** | **1669** |
| `RenderizadorCenaMedidorProgresso` | 2021 |
| `medScaleGeom` (geometria do medidor) | 2186 |
| `RenderizadorObjetoConfronto` / `RenderizadorCenaConfrontoDuplo` | 2642, 2800 |
| `HudPilulaConfig` + pilulas HUD do 2 tempos | 3513, 3664, 3695, 3820, 3835 |
| `RenderizadorCenaDoisTemposFoco` | 3745 |
| **`RenderizadorCenaCtaFechamento`** | **4209** |
| **Barra RAIO-X global**: `BarraRaioXGlobal` / texto `RAIO-X` | 4774, 4886 |
| **Metade inferior / takes**: `MetadeInferiorReal` / montagem `takes={timeline.takesInferiores}` | 4888, 5875-5880 |
| **Cortina Raio-X + scanner**: `CortinaRaioXOverlay`, grade, feixe scanner | 4989, 5017, 5176, 5211 |
| **`CtaSetaOverlay`** (seta do CTA) | **5368** |
| Lógica de subida/descida da barra Raio-X no chassi | 5730-5770 |
| `ChassiRaioX` principal / despacho de cenas / CTA final | 5628, 5648, 5675, 5680, 5896 |

## 3. Regras rápidas
- Editar só `src/produtos/<produto>/`, `public/assets/<produto>/` e o registro em `Root.tsx`.
- Proibido editar `ChassiRaioX.tsx`, `presets/movimentos.tsx`, `temas/palcos.ts`, `testes/`, `balanca_01/`.
- Áudio primeiro; cortar cenas só após medir `.mp3`/`.wav` real. Stills em `tmp_render/`, vídeos em `out/`.
- `RAIO-X` 1-2 ativações reais; seta do CTA com ponta visível acima da barra.
