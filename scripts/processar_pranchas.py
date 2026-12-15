#!/usr/bin/env python3
"""Ingestão automática de pranchas 2x2 do Flow -> PNGs transparentes (BiRefNet).

Fluxo fixo da fábrica:
  1. Localiza as pranchas cruas em public/assets/<produto>/pranchas/ (padrão),
     com fallback para a raiz do produto e para storyboards/ (legado).
  2. Classifica Prancha 1 vs Prancha 2 (nome do arquivo + heurística; confirme
     visualmente com --prancha1/--prancha2 quando houver dúvida). Uma terceira
     prancha opcional (prancha_03 / _3 / prancha3) é reconhecida à parte.
  3. Fatia as pranchas 1 e 2 em grade 2x2 (Q1 topo-esq, Q2 topo-dir, Q3
     baixo-esq, Q4 baixo-dir) e divide ao meio os quadrantes com 2 objetos
     lado a lado. A Prancha 3 é fatiada em 2x1 (2 colunas x 1 linha) e gera
     os frames 09 e 10.
  4. --modo com-texto: remove headline do topo e barra RAIO-X da base antes do
     BiRefNet. --modo limpo (padrão p/ produtos novos): sem recorte de texto.
  5. BiRefNet (ONNX cacheado em ferramentas_recorte) gera a máscara alfa;
     mantém só o maior componente (apaga rótulos/texto/símbolos soltos),
     apara o transparente com margem de 12px e salva em assets/<produto>/.

Uso (rodar com o venv do BiRefNet já instalado na máquina):
  F:\\TikTok_Lab_Produtos\\ferramentas_recorte\\.venv\\Scripts\\python.exe \\
    scripts/processar_pranchas.py --produto balanca_01 --modo com-texto --check

TEMP/TMP/HF_HOME vão para F:\\TikTok_Lab_Produtos\\tmp_render. Um recorte por
vez, com gc.collect() entre eles (leve em 12 GB de RAM, sem GPU).
"""
import argparse
import gc
import os
import sys
import time
from pathlib import Path

TMP_RENDER = Path(r"F:\TikTok_Lab_Produtos\tmp_render")
for var in ("TEMP", "TMP"):
    os.environ.setdefault(var, str(TMP_RENDER))
os.environ.setdefault("HF_HOME", str(TMP_RENDER / "hf"))
CACHE_U2NET = Path(r"F:\TikTok_Lab_Produtos\ferramentas_recorte\cache\u2net")
if (CACHE_U2NET / "models" / "birefnet-general").exists():
    os.environ.setdefault("U2NET_HOME", str(CACHE_U2NET))
else:
    os.environ.setdefault("U2NET_HOME", str(TMP_RENDER / "u2net"))

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

RAIZ = Path(__file__).resolve().parent.parent
EXTS = {".png", ".jpg", ".jpeg", ".webp"}
MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32)
STD = np.array([0.229, 0.224, 0.225], dtype=np.float32)

# Mapeamento produto -> recortes. "lado": None | "esq" | "dir" (divisão ao meio).
SPECS = {
    "balanca_01": [
        {"prancha": 1, "quadrante": "Q1", "lado": "esq", "saida": "colher_cheia.png"},
        {"prancha": 1, "quadrante": "Q1", "lado": "dir", "saida": "colher_rasa.png"},
        {"prancha": 1, "quadrante": "Q2", "lado": None, "saida": "olho_medicao.png"},
        {"prancha": 1, "quadrante": "Q3", "lado": None, "saida": "medidor_variacao.png"},
        {"prancha": 2, "quadrante": "Q1", "lado": None, "saida": "calendario_semana.png"},
        {"prancha": 2, "quadrante": "Q2", "lado": "esq", "saida": "bateria_vazia.png"},
        {"prancha": 2, "quadrante": "Q2", "lado": "dir", "saida": "mira_verde.png"},
    ],
}


def spec_generico(tem_prancha3=False):
    itens = []
    for p in (1, 2):
        for q in ("Q1", "Q2", "Q3", "Q4"):
            itens.append({"prancha": p, "quadrante": q, "lado": None,
                          "saida": f"prancha{p}_{q.lower()}.png"})
    if tem_prancha3:
        # Prancha 3 opcional: 2 colunas x 1 linha -> frames 09 e 10.
        itens.append({"prancha": 3, "quadrante": "C1", "lado": None,
                      "saida": "frame_09.png"})
        itens.append({"prancha": 3, "quadrante": "C2", "lado": None,
                      "saida": "frame_10.png"})
    return itens


def achar_pranchas(produto, ignorar):
    """Imagens cruas (sem alfa, fora a lista de saídas).
    Ordem: pranchas/ (padrão novo) -> raiz -> storyboards/ (fallback legado)."""
    base = RAIZ / "public" / "assets" / produto
    dirs = [base / "pranchas", base, base / "storyboards"]
    arquivos = []
    vistos = set()
    for d in dirs:
        if not d.is_dir():
            continue
        for f in sorted(d.iterdir()):
            if f.name in vistos or f.name in ignorar or f.suffix.lower() not in EXTS:
                continue
            try:
                if "A" in Image.open(f).mode:  # PNG final já extraído
                    continue
            except Exception:
                continue
            vistos.add(f.name)
            arquivos.append(f)
    return arquivos


def brilho_br(im):
    """Brilho médio do quadrante baixo-dir (heurística Prancha 2 = cara escura)."""
    w, h = im.size
    q = im.crop((w // 2, h // 2, w, h)).convert("L")
    return float(np.asarray(q.resize((64, 64))).mean())


def numero_prancha(nome):
    """Classifica pelo nome: 03/_3/prancha3 -> 3, 02/_2/prancha2 -> 2, senão 1.
    A regra legada para 1 e 2 permanece idêntica à versão anterior."""
    n = nome.lower()
    n_sem_underscore = n.replace("_", "")
    if "03" in n or "_3" in n or "prancha3" in n_sem_underscore:
        return 3
    if "02" in n or "_2" in n or "prancha2" in n_sem_underscore:
        return 2
    return 1


def classificar(arquivos, p1_explicita, p2_explicita, p3_explicita=None):
    """Devolve (prancha1, prancha2, prancha3-ou-None).
    Nome manda; quadrante BR escuro valida a Prancha 2 (heurística legada)."""
    # A 3ª prancha nunca compete com a classificação legada entre 1 e 2.
    candidatas3 = [f for f in arquivos if numero_prancha(f.name) == 3]
    candidatas = [f for f in arquivos if f not in candidatas3]

    if p1_explicita and p2_explicita:
        p1, p2 = Path(p1_explicita), Path(p2_explicita)
    else:
        if len(candidatas) < 2:
            sys.exit(f"ERRO: esperava 2 pranchas cruas, achei {len(candidatas)}: {arquivos}")
        por_nome = [numero_prancha(f.name) for f in candidatas[:2]]
        if por_nome[0] == por_nome[1]:
            por_nome = [1, 2]
        p1 = candidatas[por_nome.index(1)] if 1 in por_nome else candidatas[0]
        p2 = candidatas[por_nome.index(2)] if 2 in por_nome else candidatas[1]
        # Heurística: Q4 (baixo-dir) escuro costuma ser a Prancha 2 (fechamento).
        escura = [f for f in candidatas if brilho_br(Image.open(f)) < 80]
        if len(escura) == 1 and escura[0] != p2:
            print(f"AVISO: nome diz {p2.name}=Prancha 2, mas Q4 escuro é {escura[0].name}; "
                  "usando a heurística. Confira visualmente!")
            p2 = escura[0]
            p1 = candidatas[0] if candidatas[1] == p2 else candidatas[1]
        if p1_explicita:
            p1 = Path(p1_explicita)
            p2 = candidatas[0] if candidatas[1] == p1 else candidatas[1]
        if p2_explicita:
            p2 = Path(p2_explicita)
            p1 = candidatas[0] if candidatas[1] == p2 else candidatas[1]

    if p3_explicita:
        p3 = Path(p3_explicita)
    elif candidatas3:
        p3 = candidatas3[0]
    else:
        p3 = None
    # Nunca reaproveita o mesmo arquivo já usado como Prancha 1 ou 2.
    if p3 is not None and Path(p3) in (Path(p1), Path(p2)):
        p3 = None

    sufixo3 = f" | Prancha 3 = {p3.name}" if p3 else ""
    print(f"Prancha 1 = {p1.name} | Prancha 2 = {p2.name}{sufixo3}")
    return p1, p2, p3


def fatiar(im, quadrante, lado, modo, topo_frac, base_frac):
    w, h = im.size
    mx, my = w // 2, h // 2
    caixas = {"Q1": (0, 0, mx, my), "Q2": (mx, 0, w, my),
              "Q3": (0, my, mx, h), "Q4": (mx, my, w, h),
              # Prancha 3 (2x1): 2 colunas cobrindo a altura inteira.
              "C1": (0, 0, mx, h), "C2": (mx, 0, w, h)}
    q = im.crop(caixas[quadrante])
    if lado == "esq":
        q = q.crop((0, 0, q.width // 2, q.height))
    elif lado == "dir":
        q = q.crop((q.width // 2, 0, q.width, q.height))
    if modo == "com-texto":
        t = int(q.height * topo_frac)
        b = int(q.height * base_frac)
        q = q.crop((0, t, q.width, q.height - b))
    return q.convert("RGB")


def caminho_modelo(modelo):
    nomes = {"general": "birefnet-general", "general-lite": "birefnet-general-lite"}
    nome = nomes.get(modelo, modelo)
    candidatos = [
        Path(os.environ["U2NET_HOME"]) / "models" / nome / f"{nome}.onnx",
        CACHE_U2NET / "models" / nome / f"{nome}.onnx",
        TMP_RENDER / "u2net" / "models" / nome / f"{nome}.onnx",
    ]
    for c in candidatos:
        if c.is_file():
            return c
    return None


class BiRefNet:
    """Sessão ONNX nova por recorte (arena desligada): reusar a sessão fragmenta
    a RAM e estoura 'bad allocation' após alguns recortes em CPU 12 GB."""

    def __init__(self, modelo):
        import onnxruntime as ort
        self.ort = ort
        self.modelo = modelo
        self.caminho = caminho_modelo(modelo)
        if self.caminho:
            print(f"BiRefNet ONNX: {self.caminho} ({self.caminho.stat().st_size // 1048576} MB)")
        else:  # fallback: rembg baixa/cacheia o modelo pedido
            print(f"BiRefNet via rembg: {modelo}")

    def mascara(self, img):
        if self.caminho:
            ort = self.ort
            opts = ort.SessionOptions()
            opts.intra_op_num_threads = 4
            opts.inter_op_num_threads = 1
            opts.execution_mode = ort.ExecutionMode.ORT_SEQUENTIAL
            opts.enable_mem_pattern = False
            opts.enable_cpu_mem_arena = False
            sessao = ort.InferenceSession(
                str(self.caminho), sess_options=opts, providers=["CPUExecutionProvider"])
            try:
                x = np.asarray(img.resize((1024, 1024), Image.LANCZOS), dtype=np.float32) / 255.0
                x = ((x - MEAN) / STD).transpose(2, 0, 1)[None].astype(np.float32)
                pred = sessao.run(None, {sessao.get_inputs()[0].name: x})[0][0, 0]
            finally:
                del sessao
                gc.collect()
            pred = 1.0 / (1.0 + np.exp(-pred))
            pred = (pred - pred.min()) / (pred.max() - pred.min() + 1e-9)
            return Image.fromarray((pred * 255).astype("uint8")).resize(img.size, Image.LANCZOS)
        import io
        from rembg import remove, new_session
        buf = io.BytesIO()
        img.save(buf, "PNG")
        out = remove(buf.getvalue(), session=new_session(self.modelo), alpha_matting=False)
        return Image.open(io.BytesIO(out)).convert("RGBA").getchannel("A")


def maior_componente(rgba):
    """Mantém só o maior componente do alfa (remove rótulos/texto/símbolos soltos)."""
    try:
        from scipy import ndimage
    except ImportError:
        return rgba
    alpha = np.asarray(rgba)[:, :, 3]
    rotulos, n = ndimage.label(alpha > 64, structure=np.ones((3, 3)))
    if n <= 1:
        return rgba
    maior = 1 + int(np.argmax(ndimage.sum(alpha > 64, rotulos, range(1, n + 1))))
    nucleo = ndimage.binary_dilation(rotulos == maior, iterations=2)
    arr = np.asarray(rgba).copy()
    arr[:, :, 3] = np.where(nucleo, alpha, 0).astype("uint8")
    return Image.fromarray(arr)


def aparar(rgba, margem=12):
    bbox = rgba.getchannel("A").point(lambda a: 255 if a > 10 else 0).getbbox()
    if not bbox:
        raise ValueError("nenhum objeto após BiRefNet")
    l = max(0, bbox[0] - margem); t = max(0, bbox[1] - margem)
    r = min(rgba.width, bbox[2] + margem); b = min(rgba.height, bbox[3] + margem)
    return rgba.crop((l, t, r, b))


def folha_check(saidas, destino):
    """PNGs lado a lado sobre quadriculado, com nome embaixo de cada um."""
    altura, rotulo_h, gap = 420, 36, 16
    imgs = []
    for s in saidas:
        im = Image.open(s).convert("RGBA")
        im.thumbnail((520, altura), Image.LANCZOS)
        imgs.append((s.name, im))
    largura = sum(im.width for _, im in imgs) + gap * (len(imgs) + 1)
    folha = Image.new("RGBA", (largura, altura + rotulo_h + gap * 2), (40, 40, 48, 255))
    quad = ImageDraw.Draw(folha)
    for y in range(0, folha.height, 16):
        for x in range(0, folha.width, 16):
            if (x // 16 + y // 16) % 2:
                quad.rectangle([x, y, x + 15, y + 15], fill=(66, 66, 78, 255))
    from PIL import ImageFont
    try:
        fonte = ImageFont.load_default(size=15)
    except TypeError:
        fonte = ImageFont.load_default()
    x = gap
    for nome, im in imgs:
        folha.alpha_composite(im, (x, gap))
        quad.text((x, gap + altura + 6), nome, fill=(255, 255, 255, 255), font=fonte)
        x += im.width + gap
    destino.parent.mkdir(parents=True, exist_ok=True)
    folha.convert("RGB").save(destino, "PNG")
    print(f"Folha de conferência: {destino} ({folha.width}x{folha.height})")


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--produto", required=True)
    ap.add_argument("--modo", choices=["limpo", "com-texto"], default="limpo")
    ap.add_argument("--modelo", default="general",
                    help="general (cacheado) | general-lite | nome do rembg")
    ap.add_argument("--topo-frac", type=float, default=0.34,
                    help="--modo com-texto: fração do topo a remover (0.30-0.36)")
    ap.add_argument("--base-frac", type=float, default=0.12,
                    help="--modo com-texto: fração da base a remover (0.12-0.15)")
    ap.add_argument("--prancha1"); ap.add_argument("--prancha2"); ap.add_argument("--prancha3")
    ap.add_argument("--check", action="store_true", help="gera out/<produto>_recortes_check.png")
    ap.add_argument("--pular-existentes", action="store_true",
                    help="não refaz PNGs que já estão na pasta de saída")
    args = ap.parse_args()

    # A spec customizada (ex.: balanca_01) é preservada integralmente.
    spec_custom = SPECS.get(args.produto)
    spec_base = spec_custom if spec_custom else spec_generico(tem_prancha3=True)
    saida_dir = RAIZ / "public" / "assets" / args.produto
    saida_dir.mkdir(parents=True, exist_ok=True)
    ignorar = {i["saida"] for i in spec_base}
    arquivos = achar_pranchas(args.produto, ignorar)
    p1, p2, p3 = classificar(arquivos, args.prancha1, args.prancha2, args.prancha3)
    pranchas = {1: Image.open(p1).convert("RGB"), 2: Image.open(p2).convert("RGB")}
    if p3:
        pranchas[3] = Image.open(p3).convert("RGB")
    for n, im in pranchas.items():
        print(f"Prancha {n}: {im.width}x{im.height}")

    # Só inclui os frames 09/10 quando existir uma terceira prancha real.
    spec = spec_custom or spec_generico(tem_prancha3=p3 is not None)
    modelo = BiRefNet(args.modelo)
    gerados = []
    for item in spec:
        destino = saida_dir / item["saida"]
        if args.pular_existentes and destino.is_file():
            print(f"{item['saida']}: pulado (já existe)")
            gerados.append(destino)
            continue
        t0 = time.time()
        recorte = fatiar(pranchas[item["prancha"]], item["quadrante"], item["lado"],
                         args.modo, args.topo_frac, args.base_frac)
        alfa = modelo.mascara(recorte).filter(ImageFilter.GaussianBlur(1))
        rgba = recorte.convert("RGBA")
        rgba.putalpha(alfa)
        final = aparar(Image.fromarray(np.asarray(maior_componente(rgba))))
        destino = saida_dir / item["saida"]
        final.save(destino, "PNG")
        gerados.append(destino)
        print(f"{item['saida']}: {final.width}x{final.height} "
              f"({time.time() - t0:.1f}s) <- P{item['prancha']} {item['quadrante']}"
              f"{'' if not item['lado'] else ' ' + item['lado']}")
        del recorte, alfa, rgba, final
        gc.collect()

    if args.check:
        folha_check(gerados, RAIZ / "out" / f"{args.produto}_recortes_check.png")
    print(f"OK: {len(gerados)} PNGs em {saida_dir}")


if __name__ == "__main__":
    main()
