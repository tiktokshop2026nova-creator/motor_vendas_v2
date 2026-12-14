"""Locuacao deterministica de 30s (edge-tts, pt-BR-AntonioNeural, +18%).

Gera o audio final com cada frase ancorada nos segundos exatos do storyboard e
um JSON de timestamps auxiliar. Dependencia: edge-tts (PYTHONPATH pode apontar
para F:\\TikTok_Lab_Produtos\\tmp_render\\pydeps). TEMP/TMP devem ficar em
F:\\TikTok_Lab_Produtos\\tmp_render.
"""

import asyncio
import json
import os
import subprocess
import wave

import edge_tts

RAIZ = r"F:\TikTok_Lab_Produtos\motor_vendas"
TMP = r"F:\TikTok_Lab_Produtos\tmp_render"
FFMPEG = r"F:\TikTok_Lab_Produtos\node_modules\@remotion\compositor-win32-x64-msvc\ffmpeg.exe"
FFPROBE = r"F:\TikTok_Lab_Produtos\node_modules\@remotion\compositor-win32-x64-msvc\ffprobe.exe"
SAIDA_MP3 = os.path.join(RAIZ, "public", "teste_padrao_v1", "locucao_balanca_30s.mp3")
SAIDA_TS = os.path.join(RAIZ, "public", "teste_padrao_v1", "locucao_balanca_30s.timestamps.json")
VOZ = "pt-BR-AntonioNeural"
RATE = "+18%"
SR = 24000
DURACAO = 30.0

SEGMENTOS = [
    (0.0, 3.0, "Chuta aí: quantos gramas tem essa colher cheia? Guarda o palpite."),
    (3.0, 6.4, "Porque seu olho não mede. Ele estima."),
    (6.4, 9.4, "E a estimativa muda de um dia pro outro."),
    (9.4, 12.0, "Hoje a colher vai cheia. Amanhã vai meio rasa."),
    (12.0, 16.5, "No fim da semana, a conta não fecha."),
    (16.5, 20.5, "Controle não é força de vontade. É ter o número na sua frente."),
    (20.5, 26.0, "É isso que uma balança digital faz: troca o achismo pelo grama exato. Apoia o prato, toca pra zerar, na hora."),
    (26.0, 30.0, "Chega de errar no olhômetro. A balança tá aqui no carrinho laranja. Pega a sua."),
]


def executar(cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def duracao(path):
    out = subprocess.check_output(
        [FFPROBE, "-v", "error", "-show_entries", "format=duration",
         "-of", "default=nw=1:nk=1", path], text=True)
    return float(out.strip())


def ler_wav(path):
    with wave.open(path, "rb") as wf:
        assert wf.getframerate() == SR and wf.getnchannels() == 1 and wf.getsampwidth() == 2
        return wf.readframes(wf.getnframes())


async def sintetizar():
    os.makedirs(TMP, exist_ok=True)
    os.makedirs(os.path.dirname(SAIDA_MP3), exist_ok=True)
    falas = []
    for i, (inicio, fim, texto) in enumerate(SEGMENTOS):
        mp3 = os.path.join(TMP, f"loc_{i:02d}.mp3")
        wav = os.path.join(TMP, f"loc_{i:02d}.wav")
        communicate = edge_tts.Communicate(texto, VOZ, rate=RATE)
        await communicate.save(mp3)
        executar([FFMPEG, "-y", "-i", mp3, "-ac", "1", "-ar", str(SR), wav])
        d = duracao(wav)
        margem = 0.10
        if d > (fim - inicio) - margem:
            fator = min(2.5, d / ((fim - inicio) - margem))
            rapido = os.path.join(TMP, f"loc_{i:02d}_fast.wav")
            executar([FFMPEG, "-y", "-i", wav, "-af", f"atempo={fator:.6f}",
                      "-ac", "1", "-ar", str(SR), rapido])
            wav = rapido
            d = duracao(wav)
        amostras = ler_wav(wav)
        falas.append((inicio, fim, texto, amostras, d))
        print(f"SEG {i}: {d:.3f}s / slot {fim - inicio:.3f}s")

    total = int(DURACAO * SR)
    buffer = bytearray(total * 2)
    for inicio, fim, _texto, amostras, _d in falas:
        desloc = int(inicio * SR) * 2
        limite = min(len(amostras), total * 2 - desloc)
        buffer[desloc:desloc + limite] = amostras[:limite]
    bruto = os.path.join(TMP, "locucao_30s.wav")
    with wave.open(bruto, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(bytes(buffer))
    executar([FFMPEG, "-y", "-i", bruto, "-t", str(DURACAO),
              "-c:a", "libmp3lame", "-q:a", "2", SAIDA_MP3])
    print(f"DURACAO_FINAL={duracao(SAIDA_MP3):.3f}s")

    marcas = [
        {"texto": "QUANTOS", "start": 0.0, "end": 2.4},
        {"texto": "GRAMAS", "start": 2.4, "end": 3.0},
        {"texto": "OLHO", "start": 3.0, "end": 6.4},
        {"texto": "MEDIDOR", "start": 6.4, "end": 9.4},
        {"texto": "DIFERENCA", "start": 9.4, "end": 12.0},
        {"texto": "SEMANA", "start": 12.0, "end": 16.5},
        {"texto": "VONTADE", "start": 16.5, "end": 20.5},
        {"texto": "PROVA", "start": 20.5, "end": 26.0},
        {"texto": "FECHAMENTO", "start": 26.0, "end": 30.0},
    ]
    with open(SAIDA_TS, "w", encoding="utf-8") as f:
        json.dump({
            "voice": VOZ,
            "rate": RATE,
            "durationSec": DURACAO,
            "frases": [
                {"start": a, "end": b, "texto": t, "duracaoSeg": round(d, 3)}
                for a, b, t, _s, d in falas
            ],
            "words": marcas,
        }, f, ensure_ascii=False, indent=2)


if __name__ == "__main__":
    asyncio.run(sintetizar())
