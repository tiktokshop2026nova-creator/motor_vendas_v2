import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  interpolateColors,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {PalcoClaroVivo3D} from './PalcoClaroVivo3D';
import {PalcoEscuroVivo3D} from './PalcoEscuroVivo3D';

// Assinatura do canal: a capsula da divisoria dispara um scanner Raio-X em tela
// cheia sobre o produto e devolve a cena ao 50/50 com a balanca deslizando para
// a posicao final. Frame local 0..59 (global 588..647). Deterministico por frame.

const FONTE_TEXTO = "'Inter', 'Segoe UI', Arial, sans-serif";
const BALANCA_SRC = 'nova-direcao/balanca_prato.png';
const ASP_BALANCA = 242 / 182;

const entExp = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.exp),
  });

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const MARCAS_Y = [690, 810, 930, 1050, 1170];

export const TransicaoRaioX: React.FC = () => {
  const f = useCurrentFrame();
  const expandirT = entExp(f, 12, 22);
  const recolherT = entExp(f, 46, 58);
  const deslizeT = entExp(f, 46, 58);

  // Recorte do painel: faixa da divisoria (800..900) -> tela cheia -> metade superior.
  const topoClip = lerp(41.67, 0, expandirT);
  const baixoExpande = lerp(53.12, 0, expandirT);
  const baixoClip = lerp(baixoExpande, 58.33, recolherT);
  const painelClip = `inset(${topoClip}% 0% ${baixoClip}% 0%)`;
  const balancaClip = `inset(${topoClip}% 0% ${baixoExpande}% 0%)`;

  // Balanca protagonista: centro grande -> posicao final a esquerda (mesma do Bloco 4).
  const balL = lerp(160, 44, deslizeT);
  const balT = lerp(674, 335, deslizeT);
  const balW = lerp(760, 430, deslizeT);
  const balH = Math.round(balW / ASP_BALANCA);
  const balancaOp = entExp(f, 12, 18);

  // Feixe horizontal varrendo o produto de cima a baixo.
  const feixeT = interpolate(f, [16, 40], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const feixeY = 600 + feixeT * 720;
  const feixeOp = interpolate(f, [14, 16, 42, 46], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const tintaAlt = Math.max(0, Math.min(572, feixeY - 674));

  // Palco claro revelado durante o retorno ao 50/50.
  const claroOp = entExp(f, 50, 59);

  // Ativacao na capsula: anel azul -> verde + brilho seco de clique.
  const pulsoT = interpolate(f, [0, 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const anelTam = lerp(170, 470, pulsoT);
  const anelOp = Math.pow(1 - pulsoT, 0.55) * 0.95;
  const corAnel = interpolateColors(pulsoT, [0, 1], ['#2563EB', '#22C55E']);
  const brilhoCapsula = interpolate(f, [0, 2, 6, 12], [0, 1, 0.6, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const escalaCapsula = interpolate(f, [0, 3, 7], [1.07, 1.03, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{zIndex: 30}}>
      {/* Painel escuro tecnico recortado (expande da faixa e recolhe para o topo) */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, clipPath: painelClip, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, backgroundColor: '#121A24', opacity: expandirT}} />
        <div style={{position: 'absolute', left: 0, top: 560, width: 1080, height: 800, opacity: expandirT}}>
          <PalcoEscuroVivo3D frame={588 + f} width={1080} height={800} />
        </div>
        {/* Tinta de leitura onde o feixe ja passou */}
        <div
          style={{
            position: 'absolute',
            left: 160,
            top: 674,
            width: 760,
            height: tintaAlt,
            backgroundColor: 'rgba(34,211,238,0.04)',
            opacity: feixeOp,
          }}
        />
        {/* Feixe Raio-X: linha luminosa + rastro translucido */}
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: feixeOp}}>
          <div
            style={{
              position: 'absolute',
              left: 90,
              top: feixeY - 132,
              width: 900,
              height: 132,
              background: 'linear-gradient(180deg, rgba(34,211,238,0) 0%, rgba(34,211,238,0.05) 55%, rgba(56,189,248,0.16) 100%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 90,
              top: feixeY,
              width: 900,
              height: 3,
              borderRadius: 2,
              background: 'linear-gradient(90deg, rgba(34,211,238,0) 0%, #38BDF8 18%, #2563EB 42%, #22C55E 62%, #38BDF8 82%, rgba(34,211,238,0) 100%)',
              boxShadow: '0 0 18px rgba(56,189,248,0.75), 0 0 6px rgba(34,197,94,0.8)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 90,
              top: feixeY + 24,
              width: 900,
              height: 1,
              backgroundColor: 'rgba(56,189,248,0.35)',
            }}
          />
          {/* Micro-marcacoes tecnicas aparecendo apenas onde o feixe passou */}
          {MARCAS_Y.map((y) => {
            const op = interpolate(feixeY, [y - 8, y + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
            return (
              <React.Fragment key={`marca-${y}`}>
                <div style={{position: 'absolute', left: 96, top: y, width: 46, height: 2, backgroundColor: '#38BDF8', opacity: op}} />
                <div style={{position: 'absolute', left: 938, top: y, width: 46, height: 2, backgroundColor: '#22C55E', opacity: op}} />
                <div style={{position: 'absolute', left: 126, top: y - 7, fontSize: 15, fontWeight: 600, lineHeight: 1, color: '#7DD3FC', opacity: op}}>+</div>
                <div style={{position: 'absolute', left: 932, top: y - 7, fontSize: 15, fontWeight: 600, lineHeight: 1, color: '#4ADE80', opacity: op}}>+</div>
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Palco claro vivo revelado no retorno ao 50/50 */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 800, opacity: claroOp, overflow: 'hidden'}}>
        <PalcoClaroVivo3D frame={588 + f} width={1080} height={800} />
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 110,
            width: 1080,
            height: 640,
            backgroundImage:
              'radial-gradient(ellipse 62% 58% at 44% 54%, rgba(37,99,235,0.13) 0%, rgba(37,99,235,0.05) 55%, rgba(37,99,235,0) 80%)',
          }}
        />
      </div>

      {/* Balanca protagonista deslizando do centro para a esquerda */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, clipPath: balancaClip, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: balL, top: balT, width: balW, height: balH, opacity: balancaOp}}>
          <Img
            src={staticFile(BALANCA_SRC)}
            style={{position: 'absolute', left: 0, top: 0, width: balW, height: balH, objectFit: 'contain', filter: 'drop-shadow(0 18px 20px rgba(2,6,12,0.45))'}}
          />
        </div>
      </div>

      {/* Ativacao na capsula da divisoria */}
      {f <= 12 ? (
        <>
          <div
            style={{
              position: 'absolute',
              left: 927 - anelTam / 2,
              top: 850 - anelTam / 2,
              width: anelTam,
              height: anelTam,
              borderRadius: '50%',
              border: `3px solid ${corAnel}`,
              boxShadow: `0 0 26px ${corAnel}`,
              opacity: anelOp,
            }}
          />
          <div
            style={{
              position: 'absolute',
              right: 56,
              top: 850,
              transform: `translateY(-50%) scale(${escalaCapsula})`,
              padding: '10px 30px 11px',
              borderRadius: 999,
              backgroundColor: '#1B1F24',
              border: '1px solid rgba(255,255,255,0.20)',
              boxShadow: `0 10px 22px rgba(0,0,0,0.38), 0 0 ${34 * brilhoCapsula}px rgba(34,197,94,${brilhoCapsula})`,
              display: 'flex',
              alignItems: 'center',
              gap: 11,
              color: '#FFFFFF',
              fontFamily: FONTE_TEXTO,
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: 4,
              whiteSpace: 'nowrap',
              opacity: Math.max(brilhoCapsula, 0),
            }}
          >
            <span style={{width: 10, height: 10, borderRadius: 5, backgroundColor: '#22C55E', flexShrink: 0}} />• RAIO-X
          </div>
        </>
      ) : null}
    </AbsoluteFill>
  );
};
