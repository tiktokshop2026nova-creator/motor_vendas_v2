import React from 'react';
import {Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export interface CenaVisorColheresProps {
  readonly inicio: number;
  readonly fim: number;
  readonly framePeso15: number;
  readonly framePeso35: number;
  readonly colherRasaSrc: string;
  readonly colherCheiaSrc: string;
  readonly pesoInicial?: number;
  readonly pesoFinal?: number;
}

const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const FONT_ANTON = "'Anton', 'Arial Narrow', Impact, sans-serif";
const FONT_INTER = "'Inter', 'Segoe UI', Arial, sans-serif";

/**
 * Cena em motion graphics (metade superior 1080x932) comparando 15g -> 35g
 * no visor digital da balanca, usando paleta #121417 / #0A369D / #1D4ED8 e spring.
 */
export const CenaVisorColheres: React.FC<CenaVisorColheresProps> = ({
  inicio,
  fim,
  framePeso15,
  framePeso35,
  colherRasaSrc,
  colherCheiaSrc,
  pesoInicial = 15,
  pesoFinal = 35,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  if (frame < inicio || frame >= fim) {
    return null;
  }

  const local = frame - inicio;
  const duracao = Math.max(1, fim - inicio);

  // Entradas com spring suave/firme
  const entradaGeral = spring({
    frame: local,
    fps,
    config: {damping: 16, stiffness: 190, mass: 0.8},
  });
  const entradaColherEsq = spring({
    frame: Math.max(0, local - 4),
    fps,
    config: {damping: 14, stiffness: 170, mass: 0.85},
  });
  const entradaColherDir = spring({
    frame: Math.max(0, local - 10),
    fps,
    config: {damping: 14, stiffness: 170, mass: 0.85},
  });
  const entradaVisor = spring({
    frame: Math.max(0, local - 6),
    fps,
    config: {damping: 15, stiffness: 180, mass: 0.9},
  });

  // Marcos sincronizados com a fala ("15 pra 35 gramas")
  const ativou15 = frame >= framePeso15;
  const ativou35 = frame >= framePeso35;

  const pulso15 = ativou15
    ? spring({
        frame: frame - framePeso15,
        fps,
        config: {damping: 11, stiffness: 240, mass: 0.7},
      })
    : 0;
  const pulso35 = ativou35
    ? spring({
        frame: frame - framePeso35,
        fps,
        config: {damping: 10, stiffness: 250, mass: 0.75},
      })
    : 0;

  // Contagem digital no visor de 15 -> 35 sincronizada ao marco final (sem salto regressivo)
  const progressoContagem = interpolate(
    frame,
    [framePeso35 - 4, framePeso35 + 8],
    [0, 1],
    CLAMP,
  );
  const valorAtual = Math.round(
    interpolate(progressoContagem, [0, 1], [pesoInicial, pesoFinal], CLAMP),
  );

  const setaProgresso = ativou35
    ? spring({
        frame: frame - framePeso35,
        fps,
        config: {damping: 13, stiffness: 220, mass: 0.75},
      })
    : 0;

  const saidaFade = interpolate(local, [duracao - 6, duracao], [1, 0], CLAMP);

  // Flutuacao sutil das colheres
  const flutuaEsq = Math.sin(local * 0.14) * 4;
  const flutuaDir = Math.sin(local * 0.14 + 1.4) * 4;

  const escalaRasa =
    interpolate(entradaColherEsq, [0, 1], [0.84, 1], CLAMP) *
    (ativou15 && !ativou35 ? 1 + 0.08 * Math.sin(pulso15 * Math.PI * 0.5) : 1);
  const escalaCheia =
    interpolate(entradaColherDir, [0, 1], [0.84, 1], CLAMP) *
    (ativou35 ? 1 + 0.1 * Math.sin(Math.min(1, pulso35) * Math.PI * 0.65) : 1);

  const driftGridX = (frame * 0.5) % 56;
  const driftGridY = (frame * 0.25) % 56;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: 1080,
        height: 932,
        overflow: 'hidden',
        backgroundColor: '#121417',
        backgroundImage: 'linear-gradient(180deg, #121417 0%, #0C1018 100%)',
        opacity: saidaFade,
        zIndex: 24,
      }}
    >
      {/* Nevoa dual atmosferica: ciano (#06B6D4 / #0891B2) a esquerda e azul eletrico (#1D4ED8 / #0A369D) a direita */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: [
            'radial-gradient(ellipse 68% 72% at 18% 60%, rgba(6, 182, 212, 0.34) 0%, rgba(8, 145, 178, 0.20) 42%, transparent 76%)',
            'radial-gradient(ellipse 68% 72% at 82% 60%, rgba(29, 78, 216, 0.44) 0%, rgba(10, 54, 157, 0.26) 42%, transparent 76%)',
            'radial-gradient(ellipse 64% 40% at 50% 94%, rgba(6, 182, 212, 0.22) 0%, rgba(29, 78, 216, 0.28) 52%, transparent 80%)',
          ].join(', '),
          pointerEvents: 'none',
        }}
      />

      {/* Grade tecnica sutil animada */}
      <div
        style={{
          position: 'absolute',
          inset: -60,
          transform: `translate3d(${driftGridX}px, ${driftGridY}px, 0)`,
          backgroundImage: [
            'linear-gradient(rgba(148, 183, 255, 0.07) 1px, transparent 1px)',
            'linear-gradient(90deg, rgba(148, 183, 255, 0.07) 1px, transparent 1px)',
          ].join(', '),
          backgroundSize: '56px 56px',
          pointerEvents: 'none',
        }}
      />

      {/* Vinheta de borda */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse 84% 78% at 50% 50%, transparent 44%, rgba(6, 10, 18, 0.72) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Cabecalho tipografico (Anton) na zona segura superior */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 216,
          width: 1080,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
          opacity: interpolate(entradaGeral, [0, 1], [0, 1], CLAMP),
          transform: `translateY(${interpolate(entradaGeral, [0, 1], [-24, 0], CLAMP)}px)`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_ANTON,
            fontSize: 82,
            lineHeight: 0.96,
            letterSpacing: 1.5,
            color: '#F8FAFC',
            textShadow: '0 6px 0 #050811, 0 16px 28px rgba(0, 0, 0, 0.72)',
            WebkitTextStroke: '3px #050811',
          }}
        >
          DIFERENÇA REAL
        </div>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 16,
          }}
        >
          <span
            style={{
              fontFamily: FONT_ANTON,
              fontSize: 66,
              lineHeight: 1,
              color: '#E2E8F0',
              textShadow: '0 5px 0 #050811',
            }}
          >
            AQUI NO
          </span>
          <span
            style={{
              fontFamily: FONT_ANTON,
              fontSize: 68,
              lineHeight: 1,
              color: '#FFFFFF',
              padding: '6px 26px 9px',
              borderRadius: 12,
              background: 'linear-gradient(90deg, #06B6D4 0%, #1D4ED8 100%)',
              border: '2px solid rgba(165, 243, 252, 0.72)',
              boxShadow: '0 10px 28px rgba(6, 182, 212, 0.42), 0 0 24px rgba(29, 78, 216, 0.45)',
              letterSpacing: 1.4,
            }}
          >
            VISOR
          </span>
        </div>
      </div>

      {/* Colher Rasa (Esquerda — 15g) */}
      <div
        style={{
          position: 'absolute',
          left: 74,
          top: 416 + flutuaEsq,
          width: 400,
          height: 230,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: interpolate(entradaColherEsq, [0, 1], [0, 1], CLAMP),
          transform: `translateX(${interpolate(entradaColherEsq, [0, 1], [-80, 0], CLAMP)}px) scale(${escalaRasa})`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: '14px 20px',
            borderRadius: 24,
            background: ativou15
              ? 'radial-gradient(ellipse at 50% 55%, rgba(6, 182, 212, 0.34) 0%, rgba(8, 145, 178, 0.12) 70%, transparent 100%)'
              : 'radial-gradient(ellipse at 50% 55%, rgba(148, 163, 184, 0.14) 0%, transparent 72%)',
            border: ativou15
              ? '2px solid rgba(34, 211, 238, 0.78)'
              : '1.5px solid rgba(148, 163, 184, 0.22)',
            boxShadow: ativou15 ? '0 0 32px rgba(6, 182, 212, 0.42)' : 'none',
          }}
        />
        <Img
          src={staticFile(colherRasaSrc)}
          style={{
            width: 310,
            height: 170,
            objectFit: 'contain',
            filter: 'drop-shadow(0 14px 18px rgba(0, 0, 0, 0.65))',
            position: 'relative',
            zIndex: 2,
          }}
        />
        <div
          style={{
            position: 'relative',
            zIndex: 3,
            marginTop: -6,
            padding: '5px 20px',
            borderRadius: 999,
            backgroundColor: ativou15 ? '#0891B2' : 'rgba(15, 23, 42, 0.9)',
            border: '1.5px solid rgba(103, 232, 249, 0.78)',
            fontFamily: FONT_INTER,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: 1.5,
            color: '#ECFEFF',
            textTransform: 'uppercase',
          }}
        >
          COLHER RASA · {pesoInicial}G
        </div>
      </div>

      {/* Colher Cheia (Direita — 35g) */}
      <div
        style={{
          position: 'absolute',
          right: 74,
          top: 416 + flutuaDir,
          width: 400,
          height: 230,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: interpolate(entradaColherDir, [0, 1], [0, 1], CLAMP),
          transform: `translateX(${interpolate(entradaColherDir, [0, 1], [80, 0], CLAMP)}px) scale(${escalaCheia})`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: '14px 20px',
            borderRadius: 24,
            background: ativou35
              ? 'radial-gradient(ellipse at 50% 55%, rgba(29, 78, 216, 0.48) 0%, rgba(10, 54, 157, 0.16) 70%, transparent 100%)'
              : 'radial-gradient(ellipse at 50% 55%, rgba(148, 163, 184, 0.14) 0%, transparent 72%)',
            border: ativou35
              ? '2.5px solid rgba(56, 189, 248, 0.92)'
              : '1.5px solid rgba(148, 163, 184, 0.22)',
            boxShadow: ativou35 ? '0 0 40px rgba(56, 189, 248, 0.5)' : 'none',
          }}
        />
        <Img
          src={staticFile(colherCheiaSrc)}
          style={{
            width: 310,
            height: 170,
            objectFit: 'contain',
            filter: 'drop-shadow(0 14px 18px rgba(0, 0, 0, 0.65))',
            position: 'relative',
            zIndex: 2,
          }}
        />
        <div
          style={{
            position: 'relative',
            zIndex: 3,
            marginTop: -6,
            padding: '5px 20px',
            borderRadius: 999,
            backgroundColor: ativou35 ? '#1D4ED8' : 'rgba(15, 23, 42, 0.9)',
            border: ativou35
              ? '2px solid rgba(125, 211, 252, 0.95)'
              : '1.5px solid rgba(148, 163, 184, 0.45)',
            fontFamily: FONT_INTER,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: 1.5,
            color: ativou35 ? '#FFFFFF' : '#CBD5E1',
            textTransform: 'uppercase',
          }}
        >
          COLHER CHEIA · {pesoFinal}G
        </div>
      </div>

      {/* Card estilo Visor Digital de Balanca (15g -> 35g) */}
      <div
        style={{
          position: 'absolute',
          left: 110,
          top: 668,
          width: 860,
          height: 220,
          borderRadius: 26,
          background: 'linear-gradient(180deg, #1E2532 0%, #0D1119 100%)',
          border: ativou35
            ? '2.5px solid #06B6D4'
            : '2px solid rgba(29, 78, 216, 0.85)',
          boxShadow: ativou35
            ? '0 20px 44px rgba(0, 0, 0, 0.78), 0 0 46px rgba(6, 182, 212, 0.45), 0 0 64px rgba(29, 78, 216, 0.45)'
            : '0 20px 44px rgba(0, 0, 0, 0.72), 0 0 28px rgba(10, 54, 157, 0.45)',
          padding: '16px 26px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          opacity: interpolate(entradaVisor, [0, 1], [0, 1], CLAMP),
          transform: `translateY(${interpolate(entradaVisor, [0, 1], [36, 0], CLAMP)}px) scale(${interpolate(entradaVisor, [0, 1], [0.94, 1], CLAMP)})`,
        }}
      >
        {/* Barra superior tecnica do visor */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontFamily: FONT_INTER,
            fontSize: 19,
            fontWeight: 800,
            letterSpacing: 1.8,
            color: '#93C5FD',
            textTransform: 'uppercase',
          }}
        >
          <span style={{display: 'inline-flex', alignItems: 'center', gap: 10}}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                backgroundColor: ativou35 ? '#06B6D4' : '#1D4ED8',
                boxShadow: '0 0 12px #06B6D4',
              }}
            />
            VISOR DIGITAL · TARA 0g
          </span>
          <span style={{color: ativou35 ? '#7DD3FC' : '#64748B'}}>
            {ativou35 ? `+${pesoFinal - pesoInicial}g DE DIFERENÇA` : 'PRECISÃO 1g'}
          </span>
        </div>

        {/* Tela LCD azul retroiluminada estilo Kitchen Scale */}
        <div
          style={{
            height: 138,
            borderRadius: 16,
            background:
              'radial-gradient(ellipse 85% 90% at 50% 50%, #102B6B 0%, #071436 72%, #040B20 100%)',
            border: '2px solid rgba(56, 189, 248, 0.42)',
            boxShadow:
              'inset 0 0 28px rgba(29, 78, 216, 0.65), inset 0 2px 10px rgba(0, 0, 0, 0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 36px',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Comparacao esquerda: 15g */}
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              gap: 6,
              transform: `scale(${ativou15 ? 1 + 0.06 * Math.sin(pulso15 * Math.PI * 0.5) : 0.94})`,
              opacity: ativou15 ? 1 : 0.65,
            }}
          >
            <span
              style={{
                fontFamily: FONT_ANTON,
                fontSize: 92,
                lineHeight: 1,
                color: '#CFFAFE',
                textShadow: '0 0 24px rgba(6, 182, 212, 0.78)',
              }}
            >
              {pesoInicial}
            </span>
            <span
              style={{
                fontFamily: FONT_ANTON,
                fontSize: 44,
                color: '#67E8F9',
              }}
            >
              g
            </span>
          </div>

          {/* Seta central */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4,
              transform: `translateX(${interpolate(setaProgresso, [0, 1], [-10, 0], CLAMP)}px) scale(${ativou35 ? interpolate(setaProgresso, [0, 1], [0.85, 1.1], CLAMP) : 0.9})`,
              opacity: ativou15 ? 1 : 0.45,
            }}
          >
            <span
              style={{
                fontFamily: FONT_ANTON,
                fontSize: 64,
                lineHeight: 0.9,
                color: ativou35 ? '#06B6D4' : '#60A5FA',
                textShadow: '0 0 20px rgba(6, 182, 212, 0.8)',
              }}
            >
              →
            </span>
          </div>

          {/* Comparacao direita: 35g (contagem real 15->35 e lock em 35g) */}
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              gap: 6,
              transform: `scale(${ativou35 ? 1 + 0.11 * Math.sin(Math.min(1, pulso35) * Math.PI * 0.7) : 0.96})`,
              opacity: ativou35 ? 1 : 0.7,
            }}
          >
            <span
              style={{
                fontFamily: FONT_ANTON,
                fontSize: 102,
                lineHeight: 1,
                color: ativou35 ? '#FFFFFF' : '#93C5FD',
                textShadow: ativou35
                  ? '0 0 32px rgba(6, 182, 212, 0.85), 0 0 58px rgba(29, 78, 216, 0.9)'
                  : '0 0 18px rgba(59, 130, 246, 0.5)',
              }}
            >
              {valorAtual}
            </span>
            <span
              style={{
                fontFamily: FONT_ANTON,
                fontSize: 48,
                color: ativou35 ? '#7DD3FC' : '#60A5FA',
              }}
            >
              g
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
