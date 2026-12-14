import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {NOVA_DIRECAO_CONFIG} from './config';

const CFG = NOVA_DIRECAO_CONFIG;
const CLAMP = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const CORTE_Y = CFG.corteY;
const GIRO_INICIO = 15;
const GIRO_DURACOES = [2, 2, 3, 4, 5, 6, 11];
const MARCAS_GRID = [
  {x: 150, y: 300},
  {x: 930, y: 250},
  {x: 110, y: 640},
  {x: 960, y: 690},
  {x: 880, y: 430},
  {x: 190, y: 470},
];

const unidadeDeterministica = (indice: number, salt: number): number => {
  const bruto = Math.sin(indice * 127.1 + salt * 311.7) * 43758.5453;
  return bruto - Math.floor(bruto);
};

const BalancaVetorialNovaDirecao: React.FC<{display: string; rotulo: string}> = ({display, rotulo}) => (
  <svg width={680} height={520} viewBox="0 0 680 520" role="img" aria-label="Balança digital">
    <defs>
      <linearGradient id="nd-prato" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#F8FAFC" />
        <stop offset="100%" stopColor="#94A3B8" />
      </linearGradient>
      <linearGradient id="nd-corpo" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#DCE6F2" />
      </linearGradient>
    </defs>
    <ellipse cx={340} cy={494} rx={235} ry={20} fill="rgba(2,6,23,0.28)" />
    <rect x={92} y={82} width={496} height={28} rx={14} fill="#CBD5E1" stroke="#475569" strokeWidth={3} />
    <rect x={64} y={106} width={552} height={66} rx={20} fill="url(#nd-prato)" stroke="#334155" strokeWidth={4} />
    <rect x={98} y={128} width={484} height={10} rx={5} fill="rgba(15,23,42,0.14)" />
    <rect x={292} y={172} width={96} height={52} fill="#E2E8F0" stroke="#475569" strokeWidth={3} />
    <rect x={118} y={214} width={444} height={240} rx={38} fill="url(#nd-corpo)" stroke="#0F172A" strokeWidth={5} />
    <rect x={152} y={232} width={376} height={12} rx={6} fill="rgba(255,255,255,0.75)" />
    <rect x={158} y={256} width={364} height={104} rx={20} fill="#0B1220" stroke="#1D4EFF" strokeWidth={4} />
    <text x={340} y={324} textAnchor="middle" fontSize={66} fontWeight={800} fill="#00E660" fontFamily="ui-monospace, Menlo, monospace">
      {display}
    </text>
    <text x={340} y={394} textAnchor="middle" fontSize={20} fontWeight={700} letterSpacing={6} fill="#475569" fontFamily="Arial, Helvetica, sans-serif">
      {rotulo}
    </text>
    <circle cx={240} cy={425} r={16} fill="#1D4EFF" stroke="#0F172A" strokeWidth={3} />
    <circle cx={340} cy={425} r={16} fill="#00B84C" stroke="#0F172A" strokeWidth={3} />
    <circle cx={440} cy={425} r={16} fill="#E11D48" stroke="#0F172A" strokeWidth={3} />
    <rect x={168} y={452} width={72} height={24} rx={8} fill="#0F172A" />
    <rect x={440} y={452} width={72} height={24} rx={8} fill="#0F172A" />
  </svg>
);

const numeroGirando = (frame: number): {texto: string; pulso: number} => {
  if (frame >= CFG.marcos.travaFrame) return {texto: CFG.textos.numeroFinal, pulso: 0};
  let acumulado = GIRO_INICIO;
  for (let i = 0; i < GIRO_DURACOES.length; i++) {
    const proximo = acumulado + GIRO_DURACOES[i];
    if (frame < proximo) {
      return {texto: CFG.textos.numeroSequencia[i], pulso: frame - acumulado};
    }
    acumulado = proximo;
  }
  return {texto: CFG.textos.numeroFinal, pulso: 0};
};

export const MotorVendasNovaDirecao: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const hit = CFG.marcos.impactoFrame;
  const trava = CFG.marcos.travaFrame;
  const corte = CFG.marcos.corteFrame;

  // Queda acelerada até a batida, com squash amortecido logo depois.
  const queda = interpolate(frame, [0, hit], [0, 1], {...CLAMP, easing: Easing.in(Easing.cubic)});
  const quedaY = interpolate(queda, [0, 1], [-900, 0]);
  const desdeBatida = Math.max(0, frame - hit);
  const squashOsc = frame >= hit ? Math.sin(Math.min(desdeBatida * 0.9, Math.PI)) * Math.exp(-desdeBatida / 5) : 0;
  const escalaYObjeto = 1 - 0.11 * squashOsc;
  const escalaXObjeto = 1 + 0.08 * squashOsc;
  const acentoY = frame >= hit ? -Math.sin(Math.min(desdeBatida * 0.7, Math.PI * 2)) * Math.exp(-desdeBatida / 6) * 10 : 0;

  // Push-in contínuo e subida para o palco superior na abertura 50/50.
  const escalaBase = frame <= 15
    ? interpolate(frame, [0, hit], [1.14, 1.02], {...CLAMP, easing: Easing.in(Easing.cubic)})
    : interpolate(frame, [15, corte], [1.02, 1.24], {...CLAMP, easing: Easing.inOut(Easing.cubic)});
  const tensaoY = interpolate(frame, [15, corte], [0, 90], CLAMP);
  const abertura = interpolate(frame, [corte, 75], [0, 1], {...CLAMP, easing: Easing.out(Easing.cubic)});
  const palcoY = interpolate(abertura, [0, 1], [0, -505]);
  const escalaPalco = interpolate(abertura, [0, 1], [1, 0.76]);
  const escalaObjeto = escalaBase * escalaPalco;

  // Screen shake amortecido a partir da batida.
  const ampShake = frame >= hit && frame < 34 ? 24 * Math.exp(-desdeBatida / 6) : 0;
  const shakeX = Math.sin(frame * 2.3) * ampShake;
  const shakeY = Math.cos(frame * 2.9) * ampShake * 0.7;

  // Clarão radial e partículas determinísticas do impacto.
  const idadeFlash = frame - hit;
  const flashOpacidade = idadeFlash >= 0 && idadeFlash <= 6 ? (1 - idadeFlash / 6) * 0.85 : 0;
  const flashEscala = interpolate(frame, [hit, hit + 6], [0.35, 1.7], CLAMP);
  const particulasVisiveis = frame >= hit && frame <= hit + 16;
  const progressoParticulas = interpolate(frame, [hit, hit + 16], [0, 1], {...CLAMP, easing: Easing.out(Easing.cubic)});

  // Número gigante: gira até travar em vermelho com repique de spring.
  const giro = numeroGirando(frame);
  const travado = frame >= trava;
  const springTrava = spring({frame: Math.max(0, frame - trava), fps, config: {damping: 9, stiffness: 190, mass: 0.6}});
  const escalaNumeroTrava = travado ? interpolate(springTrava, [0, 1], [1.28, 1], CLAMP) : 1;
  const pulsoGiro = !travado && frame >= GIRO_INICIO ? interpolate(giro.pulso, [0, 2], [1.07, 1], CLAMP) : 1;
  const escalaNumeroEntrada = frame >= GIRO_INICIO ? interpolate(frame, [GIRO_INICIO, GIRO_INICIO + 4], [1.15, 1], CLAMP) : 1;
  const opacidadeNumero = interpolate(frame, [GIRO_INICIO, GIRO_INICIO + 3], [0, 1], CLAMP) * (1 - interpolate(frame, [corte, corte + 2], [0, 1], CLAMP));
  const giroY = travado ? interpolate(frame, [trava, trava + 4], [-24, 0], CLAMP) : frame >= GIRO_INICIO ? ((frame * 14) % 56) - 28 : 0;
  const giroRX = travado ? 0 : frame >= GIRO_INICIO ? Math.sin(frame * 0.9) * 10 : 0;

  // Régua que nasce da linha do corte (y=900) crescendo para cima.
  const reguaAltura = 100 * abertura;
  const preenchimentoBarra = interpolate(frame, [0, 75], [0, 1], CLAMP);
  const springSelo = spring({frame: Math.max(0, frame - (corte + 4)), fps, config: {damping: 12, stiffness: 180, mass: 0.55}});
  const escalaSelo = interpolate(springSelo, [0, 1], [0.6, 1], CLAMP);
  const linhaEscalaX = interpolate(frame, [corte, corte + 3], [0, 1], CLAMP);

  const fundoEscuroUni: React.CSSProperties = {
    position: 'absolute',
    left: 0,
    top: -64,
    width: 1208,
    height: 2048,
    background: 'radial-gradient(circle at 50% 48%, rgba(29,78,255,0.20), rgba(5,9,20,0) 58%), linear-gradient(180deg,#030712,#08111F 50%,#030712)',
  };
  const gradeEscuraUni: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    backgroundImage: 'linear-gradient(rgba(148,163,184,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.07) 1px, transparent 1px)',
    backgroundSize: '56px 56px',
    backgroundPosition: `${(frame * 0.5) % 56}px ${(frame * 0.3) % 56}px`,
  };

  const batidaVisivel = frame >= hit;
  const brilhoVermelho = travado ? interpolate(frame, [trava, trava + 8], [0, 0.32], CLAMP) * opacidadeNumero : 0;

  return (
    <AbsoluteFill style={{backgroundColor: CFG.cores.painelBranco, overflow: 'hidden', fontFamily: 'Arial, Helvetica, sans-serif'}}>
      {/* Layout final revelado pela abertura: painel branco 0–900 (régua cobre 800–900) + vídeo 900–1920 */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: CORTE_Y, backgroundColor: CFG.cores.painelBranco, overflow: 'hidden'}}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'linear-gradient(rgba(15,23,42,0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,0.09) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
            backgroundPosition: `${(frame * 0.7) % 44}px ${(frame * 0.45) % 44}px`,
            opacity: 0.55 + 0.45 * abertura,
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'linear-gradient(rgba(29,78,255,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(29,78,255,0.14) 1px, transparent 1px)',
            backgroundSize: '220px 220px',
            backgroundPosition: `${(((220 - (frame * 0.35) % 220) % 220) + 220) % 220}px ${(((220 - (frame * 0.6) % 220) % 220) + 220) % 220}px`,
            opacity: 0.55 + 0.45 * abertura,
          }}
        />
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 78% 16%, rgba(29,78,255,0.16), transparent 55%)', opacity: 0.5 + 0.5 * abertura}} />
        {MARCAS_GRID.map((marca, i) => (
          <div key={`marca-${i}`} style={{position: 'absolute', left: marca.x, top: marca.y, fontSize: 30, fontWeight: 700, color: 'rgba(29,78,255,0.35)', lineHeight: 1}}>
            +
          </div>
        ))}
        <div style={{position: 'absolute', left: 40, top: 160, width: 34, height: 34, borderTop: '3px solid rgba(29,78,255,0.4)', borderLeft: '3px solid rgba(29,78,255,0.4)'}} />
        <div style={{position: 'absolute', left: 846, top: 160, width: 34, height: 34, borderTop: '3px solid rgba(29,78,255,0.4)', borderRight: '3px solid rgba(29,78,255,0.4)'}} />
        <div style={{position: 'absolute', left: 40, top: 728, width: 34, height: 34, borderBottom: '3px solid rgba(29,78,255,0.4)', borderLeft: '3px solid rgba(29,78,255,0.4)'}} />
        <div style={{position: 'absolute', left: 846, top: 728, width: 34, height: 34, borderBottom: '3px solid rgba(29,78,255,0.4)', borderRight: '3px solid rgba(29,78,255,0.4)'}} />
      </div>

      <div style={{position: 'absolute', left: 0, top: CORTE_Y, width: 1080, height: 1020, backgroundColor: '#000000', overflow: 'hidden'}}>
        <OffthreadVideo
          src={staticFile(CFG.takePlaceholderSrc)}
          muted
          style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 35%'}}
        />
      </div>

      {/* Régua 800–900 nascendo da linha do corte */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: CORTE_Y - reguaAltura,
          width: 1080,
          height: reguaAltura,
          overflow: 'hidden',
          background: 'linear-gradient(180deg,#071120,#0D1E36,#071120)',
        }}
      >
        <div style={{position: 'absolute', left: 0, bottom: 0, width: 1080, height: 100}}>
          {Array.from({length: 24}, (_, i) => (
            <div
              key={`tick-nd-${i}`}
              style={{position: 'absolute', left: 36 + (i * 972) / 23, top: 6, width: 2, height: i % 2 === 0 ? 10 : 16, backgroundColor: 'rgba(148,163,184,0.55)'}}
            />
          ))}
          <div style={{position: 'absolute', left: 36, top: 28, width: 1008, height: 14, borderRadius: 7, background: 'rgba(255,255,255,0.10)'}} />
          <div
            style={{
              position: 'absolute',
              left: 36,
              top: 28,
              width: 1008 * preenchimentoBarra,
              height: 14,
              borderRadius: 7,
              background: `linear-gradient(90deg, ${CFG.cores.azul}, ${CFG.cores.verdeRegua})`,
              boxShadow: `0 0 18px ${CFG.cores.verdeRegua}`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '50%',
              bottom: 8,
              transform: `translateX(-50%) scale(${escalaSelo})`,
              padding: '7px 26px',
              borderRadius: 999,
              backgroundColor: '#0F172A',
              border: `2px solid ${CFG.cores.verdeRegua}`,
              color: '#FFFFFF',
              fontSize: 23,
              fontWeight: 800,
              letterSpacing: 1,
              whiteSpace: 'nowrap',
            }}
          >
            {CFG.textos.seloRegua}
          </div>
        </div>
      </div>

      {/* Camada explosão: metades escuras, número, clarão, partículas e objeto contínuo */}
      <div style={{position: 'absolute', inset: 0, transform: `translate(${shakeX}px, ${shakeY}px)`}}>
        <div style={{position: 'absolute', left: -64, top: -64, width: 1208, height: CORTE_Y + 68, transform: `translateY(${-(CORTE_Y + 68) * abertura}px)`, overflow: 'hidden'}}>
          <div style={{...fundoEscuroUni, top: 0}}>
            <div style={gradeEscuraUni} />
          </div>
        </div>
        <div style={{position: 'absolute', left: -64, top: CORTE_Y - 68, width: 1208, height: 1152, transform: `translateY(${1152 * abertura}px)`, overflow: 'hidden'}}>
          <div style={{...fundoEscuroUni, top: -896}}>
            <div style={gradeEscuraUni} />
          </div>
        </div>

        {frame >= GIRO_INICIO && opacidadeNumero > 0 ? (
          <div style={{position: 'absolute', left: 0, top: '50%', width: 1080, transform: 'translateY(-50%)', perspective: '900px', textAlign: 'center'}}>
            <div
              style={{
                display: 'inline-block',
                fontSize: 330,
                fontWeight: 900,
                letterSpacing: -6,
                lineHeight: 1,
                opacity: opacidadeNumero,
                color: travado ? CFG.cores.alerta : CFG.cores.neutro,
                textShadow: travado
                  ? '0 6px 0 rgba(0,0,0,0.55), 0 0 42px rgba(225,29,72,0.55), 0 0 90px rgba(225,29,72,0.35)'
                  : '0 6px 0 rgba(0,0,0,0.55), 0 0 30px rgba(245,158,11,0.4)',
                transform: `translateY(${giroY - 355 - 30 * abertura}px) rotateX(${giroRX}deg) scale(${escalaNumeroTrava * pulsoGiro * escalaNumeroEntrada})`,
              }}
            >
              {giro.texto}
            </div>
          </div>
        ) : null}

        {brilhoVermelho > 0 ? (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: 900,
              height: 900,
              transform: 'translate(-50%,-50%)',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(225,29,48,0.5), transparent 65%)',
              opacity: brilhoVermelho,
            }}
          />
        ) : null}

        {batidaVisivel && flashOpacidade > 0 ? (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: 520,
              height: 520,
              transform: `translate(-50%,-50%) scale(${flashEscala})`,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(255,255,255,0.95), rgba(29,78,255,0.45) 45%, transparent 70%)',
              opacity: flashOpacidade,
            }}
          />
        ) : null}

        {particulasVisiveis
          ? Array.from({length: 38}, (_, i) => {
              const angulo = i * 2.399963 + unidadeDeterministica(i, 1) * 0.6;
              const velocidade = 240 + unidadeDeterministica(i, 2) * 540;
              const distancia = progressoParticulas * velocidade;
              const x = 540 + Math.cos(angulo) * distancia;
              const y = 960 + Math.sin(angulo) * distancia + progressoParticulas * progressoParticulas * 130;
              const tamanho = 5 + unidadeDeterministica(i, 3) * 9;
              const coresParticula = [CFG.cores.azul, CFG.cores.verdeRegua, '#FFFFFF', CFG.cores.neutro];
              return (
                <div
                  key={`particula-nd-${i}`}
                  style={{
                    position: 'absolute',
                    left: x - tamanho / 2,
                    top: y - tamanho / 2,
                    width: tamanho,
                    height: tamanho,
                    borderRadius: '50%',
                    backgroundColor: coresParticula[i % coresParticula.length],
                    opacity: Math.max(0, 1 - progressoParticulas),
                  }}
                />
              );
            })
          : null}

        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 680,
            height: 520,
            marginLeft: -340,
            marginTop: -260,
            transform: `translateY(${quedaY + acentoY + tensaoY + palcoY}px) scale(${escalaObjeto * escalaXObjeto}, ${escalaObjeto * escalaYObjeto})`,
          }}
        >
          {CFG.objetoSrc ? (
            <Img src={staticFile(CFG.objetoSrc)} style={{width: 680, height: 520, objectFit: 'contain'}} />
          ) : (
            <BalancaVetorialNovaDirecao display={CFG.textos.objetoDisplay} rotulo={CFG.textos.objetoRotulo} />
          )}
        </div>
      </div>

      {/* Linha de luz do corte em y=900 */}
      {frame >= corte ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: CORTE_Y - 2,
            width: 1080,
            height: 4,
            transform: `scaleX(${linhaEscalaX})`,
            transformOrigin: 'center center',
            background: `linear-gradient(90deg, ${CFG.cores.azul}, #FFFFFF, ${CFG.cores.verdeRegua})`,
            boxShadow: `0 0 22px ${CFG.cores.azul}, 0 0 8px #FFFFFF`,
          }}
        />
      ) : null}

      <Sequence from={hit} durationInFrames={20}>
        <Audio src={staticFile(CFG.sfx.impacto)} volume={0.85} />
      </Sequence>
      <Sequence from={trava} durationInFrames={10}>
        <Audio src={staticFile(CFG.sfx.trava)} volume={0.65} />
      </Sequence>
      <Sequence from={corte} durationInFrames={14}>
        <Audio src={staticFile(CFG.sfx.corte)} volume={0.55} />
      </Sequence>
    </AbsoluteFill>
  );
};
