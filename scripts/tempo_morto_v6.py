#!/usr/bin/env python3
"""Verificacao de tempo morto do teste 4 frames v6.

Compara quadros consecutivos do MP4 (a cada 15 frames) apenas na regiao do
palco superior (0..900/1920 da altura) e lista os intervalos com diferenca
media absoluta (MAD, escala 0-255) abaixo do limiar.

Justificativa do limiar (1.5): no render 540p H.264, regioes 100% estaticas
re-codificadas tem MAD tipico < 0,8 (piso de ruido do codec); uma mudanca
media de < 1,5/255 (~0,6% de luminancia) sustentada por 0,5s e imperceptivel
no celular. Acima disso ha movimento visivel (deriva de grade, respiracao,
brilho). Meta: nenhuma sequencia parada maior que 1s (2 intervalos de 15f).

Uso: python scripts/tempo_morto_v6.py [mp4] [--limiar 1.5] [--passo 15]
"""
import argparse
import json
import os
import shutil
import subprocess
import sys

import numpy as np
from PIL import Image


def probe_total_frames(mp4: str) -> int:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0",
         "-count_frames", "-show_entries", "stream=nb_read_frames,width,height",
         "-of", "json", mp4],
        capture_output=True, text=True, check=True,
    ).stdout
    info = json.loads(out)["streams"][0]
    return int(info["nb_read_frames"])


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("mp4", nargs="?", default="out/teste-4frames-v6/teste_4frames_v6_540p.mp4")
    ap.add_argument("--limiar", type=float, default=1.5)
    ap.add_argument("--passo", type=int, default=15)
    ap.add_argument("--fps", type=int, default=30)
    args = ap.parse_args()

    if not os.path.isfile(args.mp4):
        print(f"ERRO: MP4 nao encontrado: {args.mp4}")
        return 2

    total = probe_total_frames(args.mp4)
    amostras = list(range(0, total, args.passo))
    tmp_root = os.environ.get("TEMP", r"F:\TikTok_Lab_Produtos\tmp_render")
    work = os.path.join(tmp_root, "tempo_morto_v6")
    os.makedirs(work, exist_ok=True)
    try:
        # Extracao quadro a quadro (compativel com ffmpeg >= 7; sem -vsync)
        for i, n in enumerate(amostras):
            subprocess.run(
                ["ffmpeg", "-y", "-v", "error", "-i", args.mp4,
                 "-vf", f"select=eq(n\\,{n})", "-fps_mode", "vfr",
                 "-frames:v", "1", os.path.join(work, f"f_{i:04d}.png")],
                check=True,
            )
        arquivos = sorted(
            f for f in os.listdir(work) if f.startswith("f_") and f.endswith(".png")
        )
        if len(arquivos) != len(amostras):
            print(f"ERRO: extraidos {len(arquivos)} quadros, esperados {len(amostras)}")
            return 2

        def palco_gray(path: str) -> np.ndarray:
            img = Image.open(path).convert("L")
            w, h = img.size
            crop = img.crop((0, 0, w, int(h * 900 / 1920)))
            return np.asarray(crop, dtype=np.float32)

        print(f"MP4: {args.mp4} | quadros={total} | amostras a cada {args.passo}f "
              f"| limiar MAD={args.limiar} | regiao=palco 0..900/1920")
        print(f"{'intervalo':>14} | {'MAD':>7} | {'%px>10':>7} | estado")
        print("-" * 52)
        abaixo = []
        maior_sequencia = 0
        sequencia = 0
        prev = None
        for i, (frame, nome) in enumerate(zip(amostras, arquivos)):
            atual = palco_gray(os.path.join(work, nome))
            if prev is not None:
                diff = np.abs(atual - prev)
                mad = float(diff.mean())
                pct = float((diff > 10).mean() * 100.0)
                frame_ini = amostras[i - 1]
                estado = "ABAIXO" if mad < args.limiar else "ok"
                if mad < args.limiar:
                    abaixo.append((frame_ini, frame, mad, pct))
                    sequencia += 1
                    maior_sequencia = max(maior_sequencia, sequencia)
                else:
                    sequencia = 0
                print(f"{frame_ini:>4} -> {frame:<4} | {mad:7.3f} | {pct:6.2f}% | {estado}")
            prev = atual

        print("-" * 52)
        if abaixo:
            print(f"Intervalos abaixo do limiar ({args.limiar}): {len(abaixo)}")
            for (a, b, mad, pct) in abaixo:
                print(f"  frames {a}->{b}  MAD={mad:.3f}  %px>10={pct:.2f}%")
        else:
            print(f"Intervalos abaixo do limiar ({args.limiar}): nenhum")
        seg_parada = maior_sequencia * args.passo / args.fps
        print(f"Maior sequencia parada: {maior_sequencia} intervalo(s) "
              f"= {seg_parada:.2f}s (meta <= 1,00s)")
        if seg_parada > 1.0:
            print("VEREDITO: FALHA - tempo morto maior que 1s")
            return 1
        print("VEREDITO: OK - nenhum intervalo parado > 1s")
        return 0
    finally:
        shutil.rmtree(work, ignore_errors=True)


if __name__ == "__main__":
    sys.exit(main())
