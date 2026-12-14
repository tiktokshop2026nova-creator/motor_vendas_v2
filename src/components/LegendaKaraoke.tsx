import React from 'react';
import {useCurrentFrame, interpolate, Easing} from 'remotion';
import {
  SAFE_ZONE_DIVIDER,
  SAFE_ZONE_COPY,
  PALCO_WIDTH,
  PALCO_FPS,
} from '../safe-zones';
import {
  clampOpt,
  AZUL_TECNICO,
  VERDE_APROVADO,
  INK_MUTED,
  CTA_LARANJA,
} from '../tokens';
import {agruparBlocosKaraoke, type BlocoKaraoke, type WordFrame} from '../audio/sync';

/** Texto claro legível sobre o card escuro (palavras ainda não faladas). */
const TEXTO_PENDENTE = '#E2E8F0';

interface LegendaKaraokeProps {
  timestamps: {words: Array<{text: string; start: number; end: number}>};
  fps?: number;
}

/** Componente de legenda estilo karaoke sincronizada por palavra falada. */
export const LegendaKaraoke: React.FC<LegendaKaraokeProps> = ({
  timestamps,
  fps = PALCO_FPS,
}) => {
  const frame = useCurrentFrame();

  // Agrupa em blocos de karaoke (máx 4 palavras, ~26 chars, pausa ≤ 0.45s)
  const blocos = React.useMemo(
    () => agruparBlocosKaraoke(timestamps.words, {fps, maxPalavras: 4, maxCaracteres: 26, maxPausaSec: 0.45}),
    [timestamps, fps],
  );

  // Encontra o bloco ativo no frame atual
  const blocoAtivo = React.useMemo(
    () => blocos.find((b) => frame >= b.startFrame && frame < b.endFrame) ?? null,
    [blocos, frame],
  );

  if (!blocoAtivo) return null;

  // Progresso dentro do bloco (0..1)
  const progressoBloco = interpolate(
    frame,
    [blocoAtivo.startFrame, blocoAtivo.endFrame],
    [0, 1],
    {...clampOpt, easing: Easing.linear},
  );

  // Renderiza cada palavra do bloco com destaque na palavra ativa
  const palavrasRender = blocoAtivo.palavras.map((p, idx) => {
    const palavraFrame = p.startFrame;
    const palavraFim = p.endFrame;
    const isAtiva = frame >= palavraFrame && frame < palavraFim;
    const isPassada = frame >= palavraFim;

    // Interpolação suave de escala/cor para a palavra ativa
    const escala = interpolate(
      frame,
      [palavraFrame - 2, palavraFrame, palavraFim, palavraFim + 2],
      [1.0, 1.08, 1.08, 1.0],
      {...clampOpt, easing: Easing.out(Easing.cubic)},
    );
    const cor = isAtiva
      ? CTA_LARANJA
      : isPassada
      ? VERDE_APROVADO
      : TEXTO_PENDENTE;
    const opacidade = isAtiva
      ? 1
      : isPassada
      ? 0.9
      : 0.78;

    return (
      <span
        key={`${blocoAtivo.startFrame}-${idx}`}
        style={{
          display: 'inline-block',
          transform: `scale(${escala})`,
          transformOrigin: 'center center',
          color: cor,
          opacity: opacidade,
          fontWeight: isAtiva ? 800 : 700,
          fontSize: 36,
          lineHeight: 1.2,
          letterSpacing: -0.5,
          textShadow: isAtiva
            ? `0 0 24px ${CTA_LARANJA}80, 0 2px 8px #00000060`
            : '0 2px 8px #00000060',
          whiteSpace: 'nowrap',
        }}
      >
        {p.text}
      </span>
    );
  });

  // Posiciona logo acima da régua divisória (Y ≈ 780-800), dentro da safe zone
  const yPos = SAFE_ZONE_DIVIDER.top - 56; // 56px acima da régua

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: yPos,
        width: PALCO_WIDTH,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        pointerEvents: 'none',
        zIndex: 50,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 4,
          padding: '10px 24px',
          background: 'rgba(15, 23, 42, 0.85)',
          borderRadius: 16,
          border: '1.5px solid rgba(37, 99, 235, 0.35)',
          boxShadow: '0 8px 32px rgba(15, 23, 42, 0.35), inset 0 1px 0 rgba(255,255,255,0.08)',
          maxWidth: SAFE_ZONE_COPY.width,
        }}
      >
        <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 6}}>
          {palavrasRender}
        </div>
        {/* Barra de progresso micro do bloco ativo */}
        <div
          style={{
            width: '100%',
            height: 3,
            background: 'rgba(148,163,184,0.25)',
            borderRadius: 2,
            overflow: 'hidden',
            marginTop: 2,
          }}
        >
          <div
            style={{
              width: `${progressoBloco * 100}%`,
              height: '100%',
              background: `linear-gradient(90deg, ${AZUL_TECNICO}, ${VERDE_APROVADO})`,
              borderRadius: 2,
              transformOrigin: 'left center',
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default LegendaKaraoke;