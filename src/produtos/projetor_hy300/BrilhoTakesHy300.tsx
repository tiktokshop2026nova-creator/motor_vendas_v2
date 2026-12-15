import React from 'react';
import {
  Img,
  Loop,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {calcularAjusteVideoParaCena} from '../../layouts/ChassiRaioX';
import {calcularCortinaRaioX} from '../../presets/movimentos';
import {PRODUTO_PROJETOR_HY300} from './dados';
import {FILTRO_BRILHO_HY300} from './estiloHy300';
import {RAIO_X_HY300} from './raioXHy300';

const {largura, altura, splitY} = {largura: 1080, altura: 1920, splitY: 960};

/**
 * Espelha o `MetadeInferiorReal` nativo do ChassiRaioX (mesmos takes, mesmo
 * `calcularAjusteVideoParaCena`, mesmo gradiente, `pushInMax: 0`) com uma única
 * diferença: `filter: brightness(1.18) contrast(1.06)` na camada de vídeo.
 *
 * Vive fora do chassi porque ele é travado e não expõe prop de filtro — assim a
 * Balanca01 e todos os outros canais permanecem byte-a-byte idênticos.
 *
 * Durante os 2 Raio-X a metade inferior é recortada na mesma altura da cortina
 * (idêntico ao recorte que `CenaHy300Overlay` faz no topo), para o take 50/50
 * nunca vazar sobre a prova em tela cheia.
 */
const calcularClipInferior = (frame: number): number => {
  const momentos = [RAIO_X_HY300.primeiro, RAIO_X_HY300.segundo];
  for (const momento of momentos) {
    if (frame < momento.inicio || frame >= momento.fim) continue;
    const estado = calcularCortinaRaioX(
      frame,
      momento.inicio,
      momento.fim,
      splitY,
      altura,
      RAIO_X_HY300.duracaoSubida,
      RAIO_X_HY300.duracaoDescida,
    );
    if (estado.ativa) {
      return Math.max(0, Math.min(altura - splitY, estado.topPx - splitY));
    }
  }
  return 0;
};

export const BrilhoTakesInferioresHy300: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const clipTop = calcularClipInferior(frame);
  const clipPath =
    clipTop >= altura - splitY
      ? 'inset(100% 0 0 0)'
      : clipTop > 0
        ? `inset(${clipTop}px 0 0 0)`
        : undefined;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: splitY,
        width: largura,
        height: altura - splitY,
        overflow: 'hidden',
        backgroundColor: '#070D1F',
        zIndex: 25,
        clipPath,
        WebkitClipPath: clipPath,
        pointerEvents: 'none',
      }}
    >
      {PRODUTO_PROJETOR_HY300.takesInferiores.map((take, idx) => {
        const duracao = Math.max(1, take.fim - take.inicio);
        if (take.tipo === 'imagem') {
          if (frame < take.inicio || frame >= take.fim) return null;
          return (
            <Img
              key={`brilho-img-${idx}`}
              src={staticFile(take.src)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: take.objectPosition,
              }}
            />
          );
        }
        const ajuste = calcularAjusteVideoParaCena({
          duracaoCenaFrames: duracao,
          fps,
          videoDuracaoSeg: take.duracaoRealSeg,
          startFrom: take.startFrom,
          endAt: take.endAt,
          playbackRate: take.playbackRate,
          loopFrames: take.loopFrames,
        });
        const videoEl = (
          <OffthreadVideo
            src={staticFile(take.src)}
            startFrom={ajuste.startFrom}
            endAt={ajuste.endAt}
            playbackRate={ajuste.playbackRate}
            muted
            volume={0}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: take.objectPosition,
              filter: FILTRO_BRILHO_HY300,
            }}
          />
        );
        return (
          <Sequence key={`brilho-take-${idx}`} from={take.inicio} durationInFrames={duracao}>
            {ajuste.usarLoop ? (
              <Loop durationInFrames={ajuste.loopFrames}>{videoEl}</Loop>
            ) : (
              videoEl
            )}
          </Sequence>
        );
      })}

      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(180deg, rgba(7, 13, 31, 0.30) 0%, transparent 18%, transparent 100%)',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};
