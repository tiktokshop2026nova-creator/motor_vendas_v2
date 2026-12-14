"""Remove fundo branco solido de foto de produto: flood da borda pelo OpenCV.

So o branco CONECTADO a borda vira transparente (brilho interno do inox e preservado).
Anel de 2px ao redor do fundo ganha alfa parcial por intensidade + descontaminacao
do branco (C_real = (C_obs - (1-a)*255)/a) para nao deixar halo serrilhado.
Por fim apara margens transparentes ate a caixa do objeto (+6px de folga).

Uso: python scripts/recortar-branco.py <bruto.png> <destino.png>
Uso como biblioteca: remover_fundo(img_bgr) -> BGRA sem aparar; aparar(rgba) -> recorte.
"""
import sys

import cv2
import numpy as np

MIN_BG = 232      # min(R,G,B) minimo para ser candidato a fundo
SAT_BG = 30       # saturacao maxima (max-min) para ser candidato a fundo
ANEL_PX = 2       # largura do anel de feather ao redor do fundo
FADE_TOPO = 252.0  # minRGB -> alfa 0
FADE_BASE = 218.0  # minRGB -> alfa 255
FOLGA_CAIXA = 6


def remover_fundo(img: np.ndarray) -> np.ndarray:
    """Flood do branco de borda em imagem BGR; devolve BGRA no mesmo tamanho."""
    rgb = img.astype(np.float32)
    mn = rgb.min(axis=2)
    mx = rgb.max(axis=2)
    candidato = ((mn >= MIN_BG) & ((mx - mn) <= SAT_BG)).astype(np.uint8)
    n, labels = cv2.connectedComponents(candidato, connectivity=4)
    bordas = np.unique(np.concatenate([labels[0, :], labels[-1, :], labels[:, 0], labels[:, -1]]))
    bordas = bordas[bordas > 0]
    fundo = np.isin(labels, bordas) & (candidato > 0)
    print(f"componentes={n} fundo_borda_px={int(fundo.sum())}")

    alfa = np.full(rgb.shape[:2], 255.0, dtype=np.float32)
    alfa[fundo] = 0.0
    # Anel de feather: dilata o fundo e suaviza so a vizinhanca imediata.
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
    dilatado = cv2.dilate(fundo.astype(np.uint8), kernel, iterations=ANEL_PX) > 0
    anel = dilatado & ~fundo
    if anel.any():
        a = np.clip((FADE_TOPO - mn) / (FADE_TOPO - FADE_BASE), 0.0, 1.0)
        alfa[anel] = a[anel] * 255.0
        # Descontamina o branco do anel para nao restar halo claro sobre fundo escuro.
        aa = np.clip(a, 0.02, 1.0)[..., None]
        limpo = np.clip((rgb - (1.0 - aa) * 255.0) / aa, 0, 255)
        rgb[anel] = limpo[anel]

    return np.dstack([rgb, alfa]).astype(np.uint8)


def aparar(rgba: np.ndarray, folga: int = FOLGA_CAIXA) -> np.ndarray:
    """Apara margens transparentes ate a caixa com conteudo visivel (+folga)."""
    ys, xs = np.where(rgba[:, :, 3] > 10)
    if len(xs) == 0:
        raise ValueError("nenhum pixel de objeto apos recorte")
    x0 = max(0, int(xs.min()) - folga)
    x1 = min(rgba.shape[1], int(xs.max()) + 1 + folga)
    y0 = max(0, int(ys.min()) - folga)
    y1 = min(rgba.shape[0], int(ys.max()) + 1 + folga)
    return rgba[y0:y1, x0:x1]


def main() -> int:
    bruto, destino = sys.argv[1], sys.argv[2]
    img = cv2.imread(bruto, cv2.IMREAD_COLOR)
    if img is None:
        print(f"ERRO: nao consegui ler {bruto}")
        return 1
    rgba = aparar(remover_fundo(img))
    if not cv2.imwrite(destino, rgba):
        print(f"ERRO: falha ao gravar {destino}")
        return 1
    h, w = rgba.shape[:2]
    print(f"recorte: {w}x{h} alfa_canto={int(rgba[2, 2, 3])} alfa_centro={int(rgba[h // 2, w // 2, 3])}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
