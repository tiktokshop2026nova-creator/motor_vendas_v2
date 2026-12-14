"""Extrai ativos reais das referencias padrao_v1 para public/teste_padrao_v1/.

- olho_iris.png: recorte circular do globo/iris (centro da pupila na
  referencia 1024x1024 em (512, 679), raio 126px sobre a iris de r~118,
  feather gaussiano 2.5px). Antes do recorte, as 2 linhas diagonais de
  anotacao sao removidas por inpainting (NAO redesenha o olho: so apaga
  traco fino sobre a foto). Sem o anel tecnico externo (Remotion redesenha).
- colher_cheia.png / colher_rasa.png: mascara espacial cirurgica por forma
  (poligono do cabo + elipse da concha + elipse do monte de po), feather 2px,
  sobre flood de branco da borda (scripts/recortar-branco.py). A mascara por
  forma elimina grade/texto/arcos do fundo claro que o flood nao alcanca.

Uso: python scripts/extrair-padrao-v1.py
"""
import glob
import importlib.util
import os

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DESTINO = os.path.join(BASE, 'public', 'teste_padrao_v1')
REFS = os.path.join(BASE, 'referencias', 'padrao_v1')

spec = importlib.util.spec_from_file_location(
    'recortar_branco', os.path.join(BASE, 'scripts', 'recortar-branco.py'))
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)
remover_fundo, aparar = mod.remover_fundo, mod.aparar


def achar_ref(termo):
    hits = [p for p in glob.glob(os.path.join(REFS, '*.jpg')) if termo.lower() in p.lower()]
    if not hits:
        raise FileNotFoundError(f'referencia nao encontrada: {termo}')
    return hits[0]


def carregar_bgr(caminho):
    # cv2.imread falha em caminho com acento no Windows; carrega via PIL.
    return cv2.cvtColor(np.array(Image.open(caminho).convert('RGB')), cv2.COLOR_RGB2BGR)


def extrair_olho():
    bgr = carregar_bgr(achar_ref('Modifying_eye'))
    # remove as 2 linhas diagonais de anotacao (inpainting localizado)
    linhas = np.zeros(bgr.shape[:2], np.uint8)
    cv2.line(linhas, (340, 509), (508, 677), 255, 5)
    cv2.line(linhas, (515, 682), (702, 865), 255, 5)
    bgr = cv2.inpaint(bgr, linhas, 4, cv2.INPAINT_NS)
    pil = Image.fromarray(cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)).convert('RGBA')
    cx, cy, r = 512, 679, 124  # centro da pupila medido; iris r~118
    mascara = Image.new('L', pil.size, 0)
    ImageDraw.Draw(mascara).ellipse([cx - r, cy - r, cx + r, cy + r], fill=255)
    mascara = mascara.filter(ImageFilter.GaussianBlur(2.5))  # feather ~2.5px
    saida = Image.new('RGBA', pil.size, (0, 0, 0, 0))
    saida.paste(pil, (0, 0), mascara)
    saida = saida.crop((cx - r - 4, cy - r - 4, cx + r + 5, cy + r + 5))
    saida.save(os.path.join(DESTINO, 'olho_iris.png'))
    print(f'olho_iris.png: {saida.size[0]}x{saida.size[1]}')


def mascara_colher(lado):
    """Mascara espacial: poligono do cabo + elipses de concha e de po."""
    m = Image.new('L', (1024, 1024), 0)
    d = ImageDraw.Draw(m)
    if lado == 'esquerda':
        d.polygon([(0, 496), (238, 652), (252, 672), (258, 695), (290, 712),
                   (230, 730), (118, 642), (0, 556)], fill=255)
        d.ellipse([200, 714, 450, 808], fill=255)   # concha
        d.polygon([(218, 770), (235, 725), (285, 692), (335, 680), (385, 692),
                   (420, 720), (442, 760), (430, 785), (250, 790)], fill=255)  # monte cheio
    else:
        d.polygon([(1024, 496), (802, 650), (788, 675), (782, 698), (752, 715),
                   (802, 728), (920, 640), (1024, 556)], fill=255)
        d.ellipse([582, 716, 846, 808], fill=255)   # concha
        d.polygon([(605, 775), (625, 750), (700, 738), (780, 745),
                   (800, 770), (790, 782), (620, 782)], fill=255)  # po raso
    return m.filter(ImageFilter.GaussianBlur(2))


def extrair_colheres():
    bgr = carregar_bgr(achar_ref('Colheres'))
    rgba = remover_fundo(bgr)  # BGRA; fundo branco conectado a borda transparente
    for nome, lado in (('colher_cheia.png', 'esquerda'), ('colher_rasa.png', 'direita')):
        m255 = np.array(mascara_colher(lado))
        # interior profundo (>6px da borda) restaura alfa 255: o flood vaza no
        # brilho do cabo; na faixa de borda vale flood x mascara (feather limpo).
        interior = cv2.erode(m255, np.ones((13, 13), np.uint8)) > 0
        corte = rgba.copy()
        alfa = corte[:, :, 3].astype(np.float32) * (m255.astype(np.float32) / 255.0)
        alfa[interior] = 255.0
        corte[:, :, 3] = alfa.astype(np.uint8)
        rgb = corte[:, :, [2, 1, 0, 3]]
        recorte = aparar(np.ascontiguousarray(rgb), folga=4)
        cv2.imwrite(os.path.join(DESTINO, nome), cv2.cvtColor(recorte, cv2.COLOR_RGBA2BGRA))
        h, w = recorte.shape[:2]
        print(f'{nome}: {w}x{h}')


if __name__ == '__main__':
    os.makedirs(DESTINO, exist_ok=True)
    extrair_olho()
    extrair_colheres()
