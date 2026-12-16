import React from 'react';
import {
  Easing,
  Loop,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {calcularAjusteVideoParaCena} from '../../layouts/ChassiRaioX';
import {calcularCortinaRaioX} from '../../presets/movimentos';
import {MAPEAMENTO_TAKES_HY300, START_FROM_HY300} from './dados';
import {FILTRO_BRILHO_HY300} from './estiloHy300';
import {
  RAIO_X_HY300,
  calcularBarraRaioXHy300,
  calcularBarraRaioXHy300Momento,
  type MomentoRaioXHy300,
} from './raioXHy300';

const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const FONT_INTER = "'Inter', 'Segoe UI', Arial, sans-serif";
const {largura, altura, splitY} = {largura: 1080, altura: 1920, splitY: 960};

/**
 * Raio-X em tela cheia do projetor_hy300, para QUALQUER um dos 2 momentos:
 *  #1 (385–470 · Cena 05, Bangladesh 4K) — nativo no chassi, aqui replicado com filtro;
 *  #2 (785–843 · Cena 09, gol do Messi) — exclusivo do produto.
 *
 * Replica exatamente a assinatura da CortinaRaioXOverlay nativa (barra subindo,
 * vídeo real em tela cheia, grade técnica, feixe scanner, barra `RAIO-X | XX%`).
 * Vive fora do chassi porque ele é travado: aceita apenas uma cortina por config
 * e não expõe prop de filtro. Nada aqui altera ChassiRaioX.tsx nem a Balanca01.
 *
 * A única diferença em relação ao chassi é `filter: brightness(1.18) contrast(1.06)`
 * aplicado EXCLUSIVAMENTE aos <OffthreadVideo> — topo e pílulas seguem intactos.
 */
export const RaioXHy300Overlay: React.FC<{momento: MomentoRaioXHy300}> = ({momento}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const inicio = momento.inicio;
  const fim = momento.fim;
  const primeiro = momento === RAIO_X_HY300.primeiro;

  const estado = calcularCortinaRaioX(
    frame,
    inicio,
    fim,
    splitY,
    altura,
    RAIO_X_HY300.duracaoSubida,
    RAIO_X_HY300.duracaoDescida,
  );
  if (!estado.ativa) return null;

  const local = frame - inicio;
  const duracaoSubida = RAIO_X_HY300.duracaoSubida;
  const duracaoDescidaBarra = momento.duracaoDescidaBarra;
  const scanInicio = Math.max(duracaoSubida, duracaoDescidaBarra - 2);
  // scanline-annotate-focus acelerado: varredura de 20f no #1 (85f) e 16f no #2 (58f).
  const scanDuracao = primeiro ? 20 : 16;
  const scanFim = scanInicio + scanDuracao;
  const scanFadeFim = scanFim + 3;
  const duracaoMomento = fim - inicio;

  const gradeOp =
    local >= 0 && local <= scanFadeFim
      ? interpolate(local, [0, 4], [0, 1], CLAMP) *
        interpolate(local, [scanFim - 5, scanFadeFim], [1, 0], CLAMP)
      : 0;
  const feixeOp =
    local >= scanInicio - 1 && local <= scanFadeFim
      ? interpolate(
          local,
          [scanInicio - 1, scanInicio + 2, scanFim - 2, scanFadeFim],
          [0, 1, 1, 0],
          CLAMP,
        )
      : 0;
  const feixeY = interpolate(
    local,
    [scanInicio, scanFim],
    [momento.barraYFinal, altura],
    {...CLAMP, easing: Easing.out(Easing.cubic)},
  );

  // Cápsulas do scanline-annotate-focus: disparam quando o feixe cruza a sua altura.
  const capsulasBase = primeiro
    ? [
        {texto: 'ATÉ 130"', deslocamento: 2},
        {texto: '4K REAL', deslocamento: 5},
        {texto: 'CINEMA PORTÁTIL', deslocamento: 9},
      ]
    : [
        {texto: 'ATÉ 130"', deslocamento: 2},
        {texto: '4K REAL', deslocamento: 5},
        {texto: 'SEM PAREDE FIXA', deslocamento: 8},
      ];
  const capsulasRaioX = capsulasBase.map((cap) => {
    const acionaLocal = scanInicio + cap.deslocamento;
    const yFeixe = interpolate(acionaLocal, [scanInicio, scanFim], [momento.barraYFinal, altura], {
      ...CLAMP,
      easing: Easing.out(Easing.cubic),
    });
    return {
      ...cap,
      acionaLocal,
      top: Math.min(Math.max(yFeixe - 64, 250), 1640),
    };
  });

  const fonte = primeiro
    ? MAPEAMENTO_TAKES_HY300.t4Bangladesh4k
    : MAPEAMENTO_TAKES_HY300.t5GolMessi;
  const ajuste = calcularAjusteVideoParaCena({
    duracaoCenaFrames: fim - inicio,
    fps,
    videoDuracaoSeg: fonte.duracaoRealSeg,
    // Continuidade exata com o trecho 50/50 (ver START_FROM_HY300 em dados.ts):
    // #1 = 405 + (385-303) = 487 · #2 = 600 + (785-750) = 635.
    startFrom: primeiro ? START_FROM_HY300.raioX1 : START_FROM_HY300.raioX2,
    playbackRate: 1.0,
  });

  // No #1 a barra nativa do chassi sobe junto com a cortina; no #2 ela fica
  // estacionada em splitY (o chassi só conhece a cortina #1).
  const barraTop = primeiro
    ? calcularBarraRaioXHy300Momento(frame, RAIO_X_HY300.primeiro)
    : calcularBarraRaioXHy300(frame);
  const barraNativaTop = primeiro ? barraTop : splitY;
  const pct = Math.round(interpolate(frame, [0, 929], [0, 100], CLAMP));

  return (
    <div style={{position: 'absolute', inset: 0, zIndex: 42, pointerEvents: 'none'}}>
      {/* Mascara a barra nativa do chassi enquanto esta cortina está ativa. */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: barraNativaTop - 28,
          width: largura,
          height: 56,
          backgroundColor: '#070D1F',
        }}
      />

      {/* Cortina: sobe da divisória 50/50 até tela cheia e desce de volta. */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: estado.topPx,
          width: largura,
          height: estado.heightPx,
          overflow: 'hidden',
          backgroundColor: '#050912',
          boxShadow: '0 -12px 36px rgba(56, 189, 248, 0.32)',
        }}
      >
        <Sequence from={inicio} durationInFrames={fim - inicio}>
          {ajuste.usarLoop ? (
            <Loop durationInFrames={ajuste.loopFrames}>
              <OffthreadVideo
                src={staticFile(fonte.src)}
                startFrom={ajuste.startFrom}
                endAt={ajuste.endAt}
                playbackRate={ajuste.playbackRate}
                muted
                volume={0}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: primeiro ? 'center 45%' : 'center 45%',
                  filter: FILTRO_BRILHO_HY300,
                }}
              />
            </Loop>
          ) : (
            <OffthreadVideo
              src={staticFile(fonte.src)}
              startFrom={ajuste.startFrom}
              endAt={ajuste.endAt}
              playbackRate={ajuste.playbackRate}
              muted
              volume={0}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center 45%',
                filter: FILTRO_BRILHO_HY300,
              }}
            />
          )}
        </Sequence>

        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'linear-gradient(180deg, rgba(5, 9, 18, 0.42) 0%, transparent 20%, transparent 82%, rgba(5, 9, 18, 0.40) 100%)',
          }}
        />

        {gradeOp > 0.01 ? (
          <div style={{position: 'absolute', inset: 0, opacity: gradeOp}}>
            <div style={{position: 'absolute', inset: 0, backgroundColor: 'rgba(14, 165, 233, 0.08)'}} />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: [
                  'linear-gradient(rgba(56, 189, 248, 0.16) 1px, transparent 1px)',
                  'linear-gradient(90deg, rgba(56, 189, 248, 0.16) 1px, transparent 1px)',
                  'linear-gradient(rgba(56, 189, 248, 0.07) 1px, transparent 1px)',
                  'linear-gradient(90deg, rgba(56, 189, 248, 0.07) 1px, transparent 1px)',
                ].join(', '),
                backgroundSize: '224px 224px, 224px 224px, 56px 56px, 56px 56px',
              }}
            />
          </div>
        ) : null}

        {feixeOp > 0.01 ? (
          <div style={{position: 'absolute', inset: 0, opacity: feixeOp}}>
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: feixeY - 60,
                width: largura,
                height: 60,
                background:
                  'linear-gradient(180deg, rgba(34, 211, 238, 0) 0%, rgba(56, 189, 248, 0.16) 55%, rgba(103, 232, 249, 0.40) 100%)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: feixeY,
                width: largura,
                height: 4,
                background:
                  'linear-gradient(90deg, rgba(34, 211, 238, 0.45) 0%, #22D3EE 14%, #FFFFFF 50%, #22D3EE 86%, rgba(34, 211, 238, 0.45) 100%)',
                boxShadow:
                  '0 0 12px rgba(255, 255, 255, 0.95), 0 0 26px rgba(34, 211, 238, 0.95), 0 0 48px rgba(56, 189, 248, 0.78)',
              }}
            />
          </div>
        ) : null}

        {/* scanline-annotate-focus: cápsulas disparam conforme o feixe passa e ficam
            anotando a prova até pouco antes da descida da cortina. */}
        {capsulasRaioX.map((cap) => {
          if (local < cap.acionaLocal) return null;
          const desdeAcionamento = local - cap.acionaLocal;
          const capOp =
            interpolate(desdeAcionamento, [0, 2], [0, 1], CLAMP) *
            interpolate(local, [duracaoMomento - 16, duracaoMomento - 10], [1, 0], CLAMP);
          if (capOp <= 0.01) return null;
          const capScale = interpolate(desdeAcionamento, [0, 4, 7], [0.82, 1.06, 1], CLAMP);
          const capY = interpolate(desdeAcionamento, [0, 6], [14, 0], CLAMP);
          return (
            <div
              key={`capsula-${cap.texto}`}
              style={{
                position: 'absolute',
                left: 48,
                top: cap.top,
                opacity: capOp,
                transform: `translateY(${capY.toFixed(2)}px) scale(${capScale.toFixed(3)})`,
                transformOrigin: '0% 50%',
                height: 46,
                padding: '0 20px',
                borderRadius: 999,
                backgroundColor: 'rgba(7, 13, 31, 0.90)',
                border: '1.5px solid rgba(56, 189, 248, 0.55)',
                boxShadow: '0 8px 20px rgba(0, 0, 0, 0.45), 0 0 14px rgba(6, 182, 212, 0.22)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 11,
                whiteSpace: 'nowrap',
              }}
            >
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  backgroundColor: '#22D3EE',
                  boxShadow: '0 0 10px #22D3EE',
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  fontFamily: FONT_INTER,
                  fontSize: 22,
                  fontWeight: 800,
                  letterSpacing: 1.8,
                  color: '#F8FAFC',
                  textTransform: 'uppercase',
                }}
              >
                {cap.texto}
              </span>
            </div>
          );
        })}
      </div>

      {/* Réplica da barra `RAIO-X | XX%` subindo para y=185 e retornando ao 50/50. */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: barraTop,
          transform: 'translateY(-50%)',
          width: largura,
          height: 56,
          backgroundColor: '#070D1F',
          borderTop: '1px solid rgba(56, 189, 248, 0.42)',
          borderBottom: '1px solid rgba(56, 189, 248, 0.42)',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.55)',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: `${pct}%`,
            background: 'linear-gradient(90deg, #06B6D4 0%, #1D4ED8 100%)',
            boxShadow: '0 0 18px rgba(6, 182, 212, 0.44)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              right: 0,
              top: 0,
              bottom: 0,
              width: 3.5,
              backgroundColor: '#A5F3FC',
              boxShadow: '0 0 12px rgba(165, 243, 252, 0.9)',
            }}
          />
        </div>
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '4px 24px',
            borderRadius: 999,
            backgroundColor: 'rgba(7, 13, 31, 0.92)',
            border: '1px solid rgba(148, 163, 184, 0.28)',
            boxShadow: '0 3px 12px rgba(0, 0, 0, 0.6)',
            color: '#F8FAFC',
            fontFamily: FONT_INTER,
            fontSize: 32,
            fontWeight: 800,
            letterSpacing: 2.2,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          <span
            style={{
              width: 11,
              height: 11,
              borderRadius: '50%',
              backgroundColor: '#22D3EE',
              boxShadow: '0 0 12px rgba(6, 182, 212, 0.9)',
            }}
          />
          <span
            style={{
              padding: '2px 14px',
              borderRadius: 999,
              background: 'linear-gradient(90deg, #06B6D4 0%, #1D4ED8 100%)',
              color: '#FFFFFF',
            }}
          >
            RAIO-X
          </span>
          <span style={{color: 'rgba(148, 163, 184, 0.72)'}}>|</span>
          <span>{pct}%</span>
        </div>
      </div>
    </div>
  );
};

/** Compatibilidade: nome antigo do overlay do 2º Raio-X. */
export const RaioXSegundoHy300Overlay: React.FC = () => (
  <RaioXHy300Overlay momento={RAIO_X_HY300.segundo} />
);
