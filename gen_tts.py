import array
import asyncio
import json
import math
import os
import shutil
import subprocess
import wave
import edge_tts

TEXT = (
    "Tem um erro silencioso na sua cozinha que pode estar sabotando quase metade do seu resultado, "
    "e você faz isso todo dia sem nem perceber. "
    "Sabe aquela colher cheia que você coloca no prato no olhômetro? "
    "De um dia pro outro, ela varia até quarenta e cinco por cento do peso real. "
    "Aí chega no fim da semana, você jura que fez tudo certo, mas a conta não fecha. "
    "É aí que uma balança digital muda o jogo. "
    "E calma: ninguém tá falando de virar escravo de potinho nem sujar dez vasilhas. "
    "Você bota o seu próprio prato em cima dela, zera o peso com um toque e serve normal. "
    "Em três segundos, você sai do chute pra precisão exata, grama por grama. "
    "Então, se você tá cansado de se perder na rotina e quer dar esse upgrade, "
    "tô deixando o link dela aqui no carrinho laranja."
)

VOICE = "pt-BR-AntonioNeural"
RATE = "+18%"

FFMPEG = r"F:\TikTok_Lab_Produtos\node_modules\@remotion\compositor-win32-x64-msvc\ffmpeg.exe"
FFPROBE = r"F:\TikTok_Lab_Produtos\node_modules\@remotion\compositor-win32-x64-msvc\ffprobe.exe"

RAW_MP3 = r"F:\TikTok_Lab_Produtos\tmp_render\01_balanca_raw.mp3"
RAW_WAV = r"F:\TikTok_Lab_Produtos\tmp_render\01_balanca_raw.wav"
TRIM_WAV = r"F:\TikTok_Lab_Produtos\tmp_render\01_balanca_trim.wav"
OUT_PILOTO = r"F:\TikTok_Lab_Produtos\motor_vendas\pilotos\01_balanca_audio.mp3"
OUT_PUBLIC = r"F:\TikTok_Lab_Produtos\motor_vendas\public\pilotos\01_balanca_audio.mp3"
OUT_TIMESTAMPS = r"F:\TikTok_Lab_Produtos\motor_vendas\pilotos\01_balanca_timestamps.json"


def probe_duration(path: str) -> float:
    for ffprobe in [FFPROBE, "ffprobe"]:
        try:
            res = subprocess.run(
                [
                    ffprobe,
                    "-v",
                    "error",
                    "-show_entries",
                    "format=duration",
                    "-of",
                    "default=noprint_wrappers=1:nokey=1",
                    path,
                ],
                capture_output=True,
                text=True,
                check=True,
            )
            val = float(res.stdout.strip())
            if val > 0:
                return val
        except Exception:
            continue
    return 0.0


def trim_wav_silences(
    src_wav: str,
    dst_wav: str,
    max_pause_sec: float = 0.16,
    min_detect_sec: float = 0.22,
    rms_thresh: float = 240.0,
):
    with wave.open(src_wav, "rb") as wf:
        sr = wf.getframerate()
        nch = wf.getnchannels()
        sw = wf.getsampwidth()
        raw_bytes = wf.readframes(wf.getnframes())

    assert nch == 1 and sw == 2, f"Expected mono 16-bit WAV, got ch={nch}, sw={sw}"
    samples = array.array("h")
    samples.frombytes(raw_bytes)

    win = max(1, int(sr * 0.01))  # 10ms window
    n_wins = (len(samples) + win - 1) // win

    silent_flags = []
    for i in range(n_wins):
        chunk = samples[i * win : min(len(samples), (i + 1) * win)]
        if not chunk:
            silent_flags.append(True)
            continue
        rms = math.sqrt(sum(s * s for s in chunk) / len(chunk))
        silent_flags.append(rms < rms_thresh)

    # Identifica runs de silêncio
    cuts = []
    keep_wins = int(max_pause_sec / 0.01)
    min_wins = int(min_detect_sec / 0.01)
    edge_keep_wins = 2  # 20ms nas bordas

    i = 0
    while i < n_wins:
        if not silent_flags[i]:
            i += 1
            continue
        j = i
        while j < n_wins and silent_flags[j]:
            j += 1
        run_len = j - i
        if i == 0:
            if run_len > edge_keep_wins:
                cuts.append((0, (run_len - edge_keep_wins) * win))
        elif j == n_wins:
            if run_len > edge_keep_wins:
                cuts.append(((i + edge_keep_wins) * win, len(samples)))
        elif run_len >= min_wins and run_len > keep_wins:
            half_keep = keep_wins // 2
            c_start = (i + half_keep) * win
            c_end = (j - (keep_wins - half_keep)) * win
            if c_end > c_start:
                cuts.append((c_start, c_end))
        i = j

    # Monta amostras finais sem os trechos cortados
    out_samples = array.array("h")
    cursor = 0
    for c_start, c_end in cuts:
        out_samples.extend(samples[cursor:c_start])
        cursor = c_end
    out_samples.extend(samples[cursor:])

    with wave.open(dst_wav, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(out_samples.tobytes())

    cuts_sec = [(c_start / sr, c_end / sr) for c_start, c_end in cuts]
    return len(samples) / sr, len(out_samples) / sr, cuts_sec


async def main() -> None:
    os.makedirs(os.path.dirname(RAW_MP3), exist_ok=True)
    os.makedirs(os.path.dirname(OUT_PILOTO), exist_ok=True)
    os.makedirs(os.path.dirname(OUT_PUBLIC), exist_ok=True)

    communicate = edge_tts.Communicate(TEXT, VOICE, rate=RATE, boundary="WordBoundary")
    words = []
    audio_chunks = bytearray()

    async for chunk in communicate.stream():
        ctype = chunk.get("type")
        if ctype == "audio":
            audio_chunks.extend(chunk["data"])
        elif ctype == "WordBoundary":
            offset_sec = chunk["offset"] / 10_000_000.0
            dur_sec = chunk["duration"] / 10_000_000.0
            words.append(
                {
                    "text": chunk["text"],
                    "start": round(offset_sec, 3),
                    "end": round(offset_sec + dur_sec, 3),
                }
            )

    with open(RAW_MP3, "wb") as f:
        f.write(audio_chunks)

    subprocess.run(
        [FFMPEG, "-y", "-hide_banner", "-loglevel", "error", "-i", RAW_MP3, "-ac", "1", "-ar", "24000", RAW_WAV],
        check=True,
    )

    raw_dur, trim_dur, cuts_sec = trim_wav_silences(RAW_WAV, TRIM_WAV, max_pause_sec=0.14, min_detect_sec=0.22)

    subprocess.run(
        [FFMPEG, "-y", "-hide_banner", "-loglevel", "error", "-i", TRIM_WAV, "-c:a", "libmp3lame", "-q:a", "2", OUT_PILOTO],
        check=True,
    )
    shutil.copy2(OUT_PILOTO, OUT_PUBLIC)

    duration = probe_duration(OUT_PILOTO)
    if duration <= 0:
        duration = trim_dur

    def map_time(t: float) -> float:
        removed = 0.0
        for c_start, c_end in cuts_sec:
            if t >= c_end:
                removed += c_end - c_start
            elif t > c_start:
                removed += t - c_start
        return max(0.0, t - removed)

    mapped_words = [
        {
            "text": w["text"],
            "start": round(map_time(w["start"]), 3),
            "end": round(map_time(w["end"]), 3),
        }
        for w in words
    ]

    meta = {
        "voice": VOICE,
        "rate": RATE,
        "rawDurationSec": round(raw_dur, 3),
        "durationSec": round(duration, 3),
        "cutsSec": [[round(a, 3), round(b, 3)] for a, b in cuts_sec],
        "wordCount": len(mapped_words),
        "words": mapped_words,
    }
    with open(OUT_TIMESTAMPS, "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)

    print(f"RAW_DURATION_SEC={raw_dur:.3f}")
    print(f"AUDIO_DURATION_SEC={duration:.3f}")
    print(f"WORD_COUNT={len(mapped_words)}")
    for i, w in enumerate(mapped_words):
        print(f"{i:03d}|{w['start']:.3f}|{w['end']:.3f}|{w['text']}")


if __name__ == "__main__":
    asyncio.run(main())
