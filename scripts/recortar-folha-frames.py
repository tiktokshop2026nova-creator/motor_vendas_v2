"""Extrai prato_100g, prato_200g e balanca_prato das folhas aprovadas em referencias/.

Folha dos pratos: referencias/Design_2x2_grid_frames_faeb44d9.jpg (FRAME 03/04)
Folha da balanca: referencias/Motion_design_grid_panel_layout_63b86280.jpg (FRAME 09)
Remove o fundo com remover_fundo() de scripts/recortar-branco.py (sem aparar),
mantem so o maior componente opaco e interseca o alfa com a mascara manual
do objeto em coordenadas do painel (elipse dos pratos, poligono balanca+prato),
o que corta sombra projetada, aneis da grade, reguas e o selo +100%.
"""
import importlib.util
from pathlib import Path

import cv2
import numpy as np

RAIZ = Path(__file__).resolve().parent.parent
FOLHA_PRATOS = RAIZ / 'referencias' / 'Design_2x2_grid_frames_faeb44d9.jpg'
FOLHA_BALANCA = RAIZ / 'referencias' / 'Motion_design_grid_panel_layout_63b86280.jpg'
SAIDA = RAIZ / 'public' / 'nova-direcao'

_spec = importlib.util.spec_from_file_location('recortar_branco', RAIZ / 'scripts' / 'recortar-branco.py')
_recortar = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_recortar)
remover_fundo = _recortar.remover_fundo
aparar = _recortar.aparar

# (folha, origem do painel (x,y) na folha, caixa no painel (x0,y0,x1,y1), nome, mascara)
# mascara em coordenadas do painel: ('elipse', centro, (rx,ry)) ou ('poligono', [pontos])
ITENS = [
    (FOLHA_PRATOS, (78, 407), (295, 72, 532, 238), 'prato_100g.png',
     ('elipse', (410, 154), (106, 68))),
    (FOLHA_PRATOS, (692, 407), (318, 55, 558, 242), 'prato_200g.png',
     ('elipse', (429, 149), (95, 62))),
    (FOLHA_BALANCA, (67, 55), (46, 48, 324, 246), 'balanca_prato.png',
     ('poligono', [(60, 150), (72, 92), (112, 64), (180, 60), (240, 68), (274, 94),
                   (300, 128), (311, 165), (309, 194), (294, 217), (250, 228),
                   (180, 231), (118, 228), (78, 208), (64, 172)])),
]

# Caixa do selo +100% no painel do FRAME 04 (so ai o vermelho e apagado).
SELO_CAIXA = (435, 58, 540, 102)


def apagar_selo(bruto_bgr: np.ndarray, caixa) -> np.ndarray:
    x0, y0, x1, y1 = caixa
    sx0, sy0, sx1, sy1 = SELO_CAIXA
    regiao = bruto_bgr[sy0 - y0:sy1 - y0, sx0 - x0:sx1 - x0].astype(np.int16)
    b, g, r = cv2.split(regiao)
    vermelho = ((r > 150) & (r - g > 25)).astype(np.uint8) * 255
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13))
    vermelho = cv2.dilate(vermelho, kernel, iterations=1)
    regiao[vermelho > 0] = (238, 238, 238)
    # Halo rosado do selo: neutraliza o quente restante dentro da caixa.
    quente = (r - g > 12) & (vermelho == 0)
    regiao[quente] = np.repeat(r[quente][:, None], 3, axis=1)
    saida = bruto_bgr.copy()
    saida[sy0 - y0:sy1 - y0, sx0 - x0:sx1 - x0] = regiao.astype(np.uint8)
    return saida


def maior_componente(rgba: np.ndarray) -> np.ndarray:
    mascara = (rgba[:, :, 3] > 16).astype(np.uint8)
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
    erodida = cv2.erode(mascara, kernel, iterations=2)
    n, labels, stats, _ = cv2.connectedComponentsWithStats(erodida, connectivity=8)
    if n <= 1:
        return rgba
    maior = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
    nucleo = cv2.dilate((labels == maior).astype(np.uint8), kernel, iterations=2)
    novo = rgba.copy()
    novo[:, :, 3] = np.where((mascara > 0) & (nucleo > 0), rgba[:, :, 3], 0).astype(np.uint8)
    return novo


def aplicar_mascara(rgba: np.ndarray, caixa, mascara) -> np.ndarray:
    x0, y0 = caixa[0], caixa[1]
    forma = np.zeros(rgba.shape[:2], dtype=np.uint8)
    if mascara[0] == 'elipse':
        (cx, cy), (rx, ry) = mascara[1], mascara[2]
        cv2.ellipse(forma, (cx - x0, cy - y0), (rx, ry), 0, 0, 360, 255, -1)
    else:
        pts = np.array([(x - x0, y - y0) for x, y in mascara[1]], dtype=np.int32)
        cv2.fillPoly(forma, [pts], 255)
    forma = cv2.GaussianBlur(forma, (5, 5), 0)
    novo = rgba.copy()
    novo[:, :, 3] = np.minimum(novo[:, :, 3], forma)
    return novo


def main() -> int:
    SAIDA.mkdir(parents=True, exist_ok=True)
    for folha, (ox, oy), caixa, nome, mascara in ITENS:
        img = cv2.imread(str(folha), cv2.IMREAD_COLOR)
        x0, y0, x1, y1 = caixa
        bruto = img[oy + y0:oy + y1, ox + x0:ox + x1]
        if nome == 'prato_200g.png':
            bruto = apagar_selo(bruto, caixa)
        rgba = remover_fundo(bruto)
        rgba = aplicar_mascara(maior_componente(rgba), caixa, mascara)
        limpo = aparar(rgba)
        saida = SAIDA / nome
        if not cv2.imwrite(str(saida), limpo):
            print(f'ERRO ao gravar {nome}')
            return 1
        h, w = limpo.shape[:2]
        cantos = limpo[2, 2, 3], limpo[2, -3, 3], limpo[-3, 2, 3], limpo[-3, -3, 3]
        print(f'{nome}: {w}x{h} alfa_cantos={cantos}')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
