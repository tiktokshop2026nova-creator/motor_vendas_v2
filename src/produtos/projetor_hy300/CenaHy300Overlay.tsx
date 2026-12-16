import React from 'react';
import {Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {CenaObjetoMiraConfig, ProdutoVideoConfig} from '../../layouts/ChassiRaioX';
import {
  MOVIMENTOS_V6_PRESETS,
  calcularChegadaLateral,
  calcularChegadaVertical,
  calcularCortinaRaioX,
  calcularCortinaTransicao,
  calcularFlutuacao,
  calcularTremorPico,
} from '../../presets/movimentos';
import {METADADOS_CENAS_HY300, type CenaHy300VisualMeta} from './dados';
import {RAIO_X_HY300} from './raioXHy300';

const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const FONT_ANTON = "'Anton', 'Arial Narrow', Impact, sans-serif";
const FONT_INTER = "'Inter', 'Segoe UI', Arial, sans-serif";

/** Batidas do hit-counter da Cena 09 (stagger de 7f; respiro até o Raio-X em 785f). */
const HIT_INICIO_CENA09 = [0, 7, 14] as const;

const pulsoHit = (local: number, inicio: number): number =>
  local >= inicio && local < inicio + 8
    ? Math.sin(((local - inicio) / 8) * Math.PI)
    : 0;

/** Sequência determinística de deslocamento do micro-glitch (Cena 04). */
const deslocGlitch = (frame: number): number => {
  const seq = [10, -8, 6, -4, 0] as const;
  return seq[Math.abs(Math.floor(frame)) % seq.length];
};

const CAIXA_CORES = {
  vermelho: {
    gradiente: 'linear-gradient(180deg, #FF5252 0%, #EF4444 50%, #DC2626 100%)',
    contorno: '#450A0A',
    sombraTexto: '0 5px 0 #450A0A, 0 10px 18px rgba(0, 0, 0, 0.45)',
    sombraCaixa:
      '0 8px 0 #7F1D1D, 0 18px 34px rgba(15, 23, 42, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.44)',
  },
  azul: {
    gradiente: 'linear-gradient(180deg, #38BDF8 0%, #2563EB 52%, #1D4ED8 100%)',
    contorno: '#082F49',
    sombraTexto: '0 5px 0 #082F49, 0 10px 18px rgba(0, 0, 0, 0.42)',
    sombraCaixa:
      '0 8px 0 #1E3A8A, 0 18px 34px rgba(15, 23, 42, 0.26), inset 0 1px 0 rgba(255, 255, 255, 0.44)',
  },
  verde: {
    gradiente: 'linear-gradient(180deg, #34D399 0%, #10B981 52%, #059669 100%)',
    contorno: '#064E3B',
    sombraTexto: '0 5px 0 #064E3B, 0 10px 18px rgba(0, 0, 0, 0.40)',
    sombraCaixa:
      '0 8px 0 #065F46, 0 18px 34px rgba(15, 23, 42, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.44)',
  },
  ambar: {
    gradiente: 'linear-gradient(180deg, #FBBF24 0%, #F59E0B 52%, #D97706 100%)',
    contorno: '#451A03',
    sombraTexto: '0 5px 0 #451A03, 0 10px 18px rgba(0, 0, 0, 0.40)',
    sombraCaixa:
      '0 8px 0 #78350F, 0 18px 34px rgba(15, 23, 42, 0.26), inset 0 1px 0 rgba(255, 255, 255, 0.44)',
  },
} as const;

const TextoContornadoHy300: React.FC<{
  texto: string;
  fontSize: number;
  corContorno?: string;
  sombra?: string;
}> = ({
  texto,
  fontSize,
  corContorno = '#050811',
  sombra = '0 6px 0 #03060E, 0 16px 26px rgba(0, 0, 0, 0.72)',
}) => {
  const strokePx = Math.max(7, Math.round(fontSize * 0.095));
  return (
    <span
      style={{
        position: 'relative',
        display: 'inline-block',
        whiteSpace: 'nowrap',
        fontFamily: FONT_ANTON,
        fontWeight: 400,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          WebkitTextStroke: `${strokePx}px ${corContorno}`,
          color: corContorno,
          textShadow: sombra,
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        {texto}
      </span>
      <span
        style={{
          position: 'relative',
          backgroundImage: 'linear-gradient(180deg, #FFFFFF 0%, #F1F5F9 100%)',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}
      >
        {texto}
      </span>
    </span>
  );
};

const TituloHy300: React.FC<{
  texto: string;
  fontSize: number;
  escuro: boolean;
}> = ({texto, fontSize, escuro}) => {
  if (escuro) {
    return <TextoContornadoHy300 texto={texto} fontSize={fontSize} />;
  }
  return (
    <span
      style={{
        display: 'inline-block',
        whiteSpace: 'nowrap',
        fontFamily: FONT_ANTON,
        fontWeight: 400,
        lineHeight: 1.08,
        color: '#0F172A',
        textShadow: '0 4px 12px rgba(15, 23, 42, 0.12)',
      }}
    >
      {texto}
    </span>
  );
};

const CaixaDestaqueHy300: React.FC<{
  texto: string;
  fontSize: number;
  cor: 'vermelho' | 'azul' | 'verde' | 'ambar';
}> = ({texto, fontSize, cor}) => {
  const tok = CAIXA_CORES[cor];
  return (
    <span
      style={{
        display: 'inline-block',
        fontFamily: FONT_ANTON,
        fontWeight: 400,
        background: tok.gradiente,
        borderTop: '1.5px solid rgba(255, 255, 255, 0.62)',
        borderRadius: 14,
        padding: '6px 26px 10px',
        boxShadow: tok.sombraCaixa,
        lineHeight: 0.96,
      }}
    >
      <TextoContornadoHy300
        texto={texto}
        fontSize={fontSize}
        corContorno={tok.contorno}
        sombra={tok.sombraTexto}
      />
    </span>
  );
};

const CenaVisualHy300: React.FC<{
  frame: number;
  fps: number;
  cena: CenaObjetoMiraConfig;
  meta: CenaHy300VisualMeta;
}> = ({frame, fps, cena, meta}) => {
  const presets = MOVIMENTOS_V6_PRESETS;
  const local = Math.max(0, frame - cena.inicio);
  const duracao = Math.max(1, cena.fim - cena.inicio);
  const escuro = cena.palco === 'gancho_escuro' || cena.palco === 'cta_escuro';
  const fontSize = cena.titulo.fontSize ?? 86;

  // Entradas tipográficas determinísticas com alternância anti-repetição entre cenas
  const t1 =
    meta.modo === 'alerta_tv_x' || meta.modo === 'inclinacao_teto_sem_giro' || meta.modo === 'apps_streaming'
      ? calcularChegadaVertical(frame, cena.titulo.linha1Frame, presets.chegadaVerticalSubidaCurta)
      : calcularChegadaVertical(frame, cena.titulo.linha1Frame, presets.chegadaVerticalQueda);

  const tPref = (() => {
    switch (meta.modo) {
      case 'alerta_tv_x':
      case 'alerta_pescoco':
      case 'autocorrecao': {
        const dir = calcularChegadaLateral(
          frame,
          cena.titulo.linha2PrefixoFrame,
          presets.chegadaLateralDireitaCurta,
        );
        return {x: dir.x, y: 0, scale: dir.scale, opacity: dir.opacity};
      }
      case 'bloqueio_parede':
      case 'inclinacao_teto_sem_giro':
      case 'plug_wifi': {
        const sub = calcularChegadaVertical(
          frame,
          cena.titulo.linha2PrefixoFrame,
          presets.chegadaVerticalSubidaCurta,
        );
        return {x: 0, y: sub.y, scale: sub.scale, opacity: sub.opacity};
      }
      default: {
        const esq = calcularChegadaLateral(
          frame,
          cena.titulo.linha2PrefixoFrame,
          presets.chegadaLateralSuave,
        );
        return {x: esq.x, y: 0, scale: esq.scale, opacity: esq.opacity};
      }
    }
  })();

  const tDest = calcularChegadaLateral(
    frame,
    cena.titulo.linha2DestaqueFrame,
    presets.chegadaImpactoBateDireita,
  );

  // Entrada do objeto PNG
  const spObj = spring({
    frame: Math.max(0, frame - cena.objeto.frameAbertura),
    fps,
    config: {damping: 14, stiffness: 260, mass: 0.62},
  });
  let opObj =
    cena.inicio === 0 && frame < 4
      ? 1
      : interpolate(frame, [cena.objeto.frameAbertura, cena.objeto.frameAbertura + 4], [0, 1], CLAMP);

  // Movimento específico por cena (NUNCA rotacionar o PNG na cena_06!)
  let objTranslateX = 0;
  let objTranslateY = calcularFlutuacao(frame, cena.inicio, 0.11, 5);
  let objScale = interpolate(spObj, [0, 1], [0.84, 1], CLAMP);
  let objRotateX = 0;
  let objRotateY = 0;
  let objSkewX = 0;

  const marco = meta.marcoSecundarioFrame;
  const pulsoMarco =
    marco !== undefined && frame >= marco
      ? spring({
          frame: frame - marco,
          fps,
          config: {damping: 11, stiffness: 240, mass: 0.6},
        })
      : 0;

  switch (meta.modo) {
    case 'gancho_caixa': {
      // magician-card-flourish: flash/estrela (JSX) + card assentando até ~12f.
      objTranslateY =
        interpolate(local, [0, 7, 12], [34, 0, -2], {...CLAMP, easing: Easing.out(Easing.cubic)}) +
        calcularFlutuacao(frame, cena.inicio, 0.14, 5);
      objScale = interpolate(local, [0, 7, 12], [0.7, 1.06, 1.0], CLAMP);
      break;
    }
    case 'alerta_tv_x': {
      // white-flash-logo-simplify-cut: o flash branco (JSX) mascara a troca de palco.
      objTranslateX = interpolate(local, [0, 10], [46, 0], {...CLAMP, easing: Easing.out(Easing.cubic)});
      objScale =
        interpolate(local, [0, 6, 10], [0.92, 1.03, 1], CLAMP) *
        (pulsoMarco > 0 ? 1 + Math.sin(Math.min(1, pulsoMarco) * Math.PI) * 0.05 : 1);
      objTranslateY = calcularFlutuacao(frame, cena.inicio, 0.12, 3);
      break;
    }
    case 'bloqueio_parede': {
      // slam-entrance-moves · kanada-perspective-snap: snap em perspectiva até ~9f.
      objTranslateX = interpolate(local, [0, 6, 9], [-150, 14, 0], {
        ...CLAMP,
        easing: Easing.out(Easing.cubic),
      });
      objScale = interpolate(local, [0, 6, 9], [1.24, 1.05, 1], CLAMP);
      objRotateY = interpolate(local, [0, 9], [-13, 0], {...CLAMP, easing: Easing.out(Easing.cubic)});
      objRotateX = interpolate(local, [0, 9], [5, 0], {...CLAMP, easing: Easing.out(Easing.cubic)});
      objTranslateY = calcularFlutuacao(frame, cena.inicio, 0.09, 2.5);
      break;
    }
    case 'alerta_pescoco': {
      objTranslateY = interpolate(spObj, [0, 1], [36, 0], CLAMP) + calcularFlutuacao(frame, cena.inicio, 0.1, 3.5);
      objScale =
        interpolate(spObj, [0, 1], [0.92, 1], CLAMP) *
        (pulsoMarco > 0 ? 1 + Math.sin((frame - (marco ?? cena.inicio)) * 0.28) * 0.02 : 1);
      // tear-streak-transitions (glitch-displace): micro-deslocamento na entrada e no marco 273f.
      const emGlitch =
        (local >= 1 && local <= 6) ||
        (marco !== undefined && frame >= marco && frame < marco + 5);
      if (emGlitch) {
        objTranslateX = deslocGlitch(frame);
        objSkewX = Math.floor(frame) % 2 === 0 ? 2.2 : -1.6;
      }
      break;
    }
    case 'choque_telas': {
      // card-flip-reveal: o card do objeto vira em perspectiva e revela a face final até ~12f.
      const punch = marco !== undefined && frame >= marco ? 1 + Math.sin(Math.min(1, pulsoMarco) * Math.PI * 0.65) * 0.08 : 1;
      objRotateY = interpolate(local, [2, 12], [-78, 0], {...CLAMP, easing: Easing.out(Easing.cubic)});
      objScale = interpolate(local, [2, 8, 12], [0.88, 1.04, 1], CLAMP) * punch;
      objTranslateY = calcularFlutuacao(frame, cena.inicio, 0.1, 4);
      break;
    }
    case 'inclinacao_teto_sem_giro': {
      // TRAVA DE ANIMAÇÃO: ZERO rotação (rotate = 0deg sempre).
      // Entrada suave + leve zoom + movimento vertical sutil para cima (direção teto).
      const subidaSuave = interpolate(local, [0, duracao], [22, -14], {
        ...CLAMP,
        easing: Easing.out(Easing.cubic),
      });
      const zoomLeve = interpolate(local, [0, duracao], [0.95, 1.05], {
        ...CLAMP,
        easing: Easing.out(Easing.quad),
      });
      objTranslateY = subidaSuave;
      objScale = interpolate(spObj, [0, 1], [0.9, 1], CLAMP) * zoomLeve;
      break;
    }
    case 'autocorrecao': {
      // neon-frame-forerun: a moldura fina desenha primeiro (JSX); o PNG revela em seguida.
      objScale =
        interpolate(spObj, [0, 1], [0.85, 1], CLAMP) *
        interpolate(local, [0, 10, 14], [0.94, 1.03, 1], CLAMP) *
        (pulsoMarco > 0 ? 1 + Math.sin(Math.min(1, pulsoMarco) * Math.PI) * 0.04 : 1);
      opObj *= interpolate(local, [0, 4, 12], [0.15, 0.35, 1], CLAMP);
      objTranslateY = calcularFlutuacao(frame, cena.inicio, 0.12, 3);
      break;
    }
    case 'apps_streaming': {
      objTranslateY = interpolate(spObj, [0, 1], [38, 0], CLAMP) + calcularFlutuacao(frame, cena.inicio, 0.13, 5);
      objScale = interpolate(spObj, [0, 1], [0.9, 1.02], CLAMP);
      break;
    }
    case 'plug_wifi': {
      // impact-feedback · hit-counter: 3 batidas com stagger de 7f (0/7/14), respiro antes de 785f.
      objTranslateX = interpolate(local, [0, 10], [52, 0], {...CLAMP, easing: Easing.out(Easing.cubic)});
      objTranslateY = calcularFlutuacao(frame, cena.inicio, 0.11, 3.5);
      const batidas = HIT_INICIO_CENA09.reduce<number>(
        (acc, inicioHit) => acc + pulsoHit(local, inicioHit),
        0,
      );
      objScale =
        interpolate(local, [0, 8], [0.92, 1], {...CLAMP, easing: Easing.out(Easing.cubic)}) *
        (1 + batidas * 0.045) *
        (pulsoMarco > 0 ? 1 + Math.sin(Math.min(1, pulsoMarco) * Math.PI) * 0.055 : 1);
      break;
    }
  }

  // Entrada da pílula técnica na base (safe zone y=824..878)
  // Cena 09: selo entra junto à 1ª batida do hit-counter (delay 2f em vez de 6f).
  const seloDelay = meta.modo === 'plug_wifi' ? 2 : 6;
  const spSelo = spring({
    frame: Math.max(0, local - seloDelay),
    fps,
    config: {damping: 15, stiffness: 260, mass: 0.6},
  });
  const seloY = interpolate(spSelo, [0, 1], [24, 0], CLAMP);
  const seloOp = interpolate(local, [seloDelay, seloDelay + 5], [0, 1], CLAMP);
  // Contador técnico da Cena 09 (01/03 → 02/03 → 03/03), sem estética de game.
  const contadorCena09 = local < 7 ? '01' : local < 14 ? '02' : '03';

  // magician-card-flourish (Cena 01): estrela/flash sobre o card-produto, 0–12f.
  const flourishOp = interpolate(local, [0, 3, 8, 12], [0, 1, 0.9, 0], CLAMP);
  const flourishScale = interpolate(local, [0, 8, 12], [0.45, 1.35, 1.7], CLAMP);

  // scan-bracket-sweep (Cena 06): feixe sobe na entrada e desce no marco, dentro do palco do objeto.
  const sweepMarcoLocal = marco !== undefined ? frame - marco : -1;
  const scanInclinacaoY =
    meta.modo === 'inclinacao_teto_sem_giro'
      ? local >= 2 && local <= 22
        ? interpolate(local, [2, 22], [360, 40], {...CLAMP, easing: Easing.out(Easing.cubic)})
        : sweepMarcoLocal >= 0 && sweepMarcoLocal <= 20
          ? interpolate(sweepMarcoLocal, [0, 20], [40, 360], {...CLAMP, easing: Easing.out(Easing.cubic)})
          : -100
      : -100;
  const scanInclinacaoOp =
    meta.modo === 'inclinacao_teto_sem_giro' && scanInclinacaoY >= 0
      ? Math.max(
          local >= 2 && local <= 22
            ? interpolate(local, [2, 5, 19, 22], [0, 1, 1, 0], CLAMP)
            : 0,
          sweepMarcoLocal >= 0 && sweepMarcoLocal <= 20
            ? interpolate(sweepMarcoLocal, [0, 3, 17, 20], [0, 1, 1, 0], CLAMP)
            : 0,
        )
      : 0;

  // Pulso para elementos auxiliares
  const pulsoLoop = 0.5 + 0.5 * Math.sin(local * 0.24);
  const tamCaixa = cena.objeto.tamanho ?? 440;

  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 932}}>
      {/* Card quase full-bleed da metade superior: mesmo fundo do palco + borda sutil. */}
      <div
        style={{
          position: 'absolute',
          left: 48,
          top: 192,
          width: 872,
          height: 716,
          borderRadius: 32,
          backgroundColor: escuro ? 'transparent' : '#F5F4F0',
          border: `1.5px solid ${escuro ? 'rgba(255, 255, 255, 0.16)' : 'rgba(15, 23, 42, 0.10)'}`,
          boxShadow: escuro ? 'none' : 'inset 0 1px 0 rgba(255, 255, 255, 0.75)',
          pointerEvents: 'none',
        }}
      />
      {/* Cabeçalho tipográfico dentro da Safe Zone (x: 48..920, y >= 230) */}
      <div
        style={{
          position: 'absolute',
          left: 160,
          width: 760,
          top: cena.titulo.top ?? 232,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8,
          fontFamily: FONT_ANTON,
          lineHeight: 1.02,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize,
            opacity: cena.inicio === 0 && frame < 4 ? Math.max(0.88, t1.opacity) : t1.opacity,
            transform: `translateY(${t1.y}px) scale(${t1.scale})`,
            transformOrigin: '50% 50%',
          }}
        >
          <TituloHy300 texto={cena.titulo.linha1} fontSize={fontSize} escuro={escuro} />
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 22,
            fontSize,
          }}
        >
          {cena.titulo.linha2Prefixo ? (
            <div
              style={{
                opacity: tPref.opacity,
                transform: `translate3d(${tPref.x}px, ${tPref.y}px, 0) scale(${tPref.scale})`,
              }}
            >
              <TituloHy300 texto={cena.titulo.linha2Prefixo} fontSize={fontSize} escuro={escuro} />
            </div>
          ) : null}
          <div
            style={{
              opacity: tDest.opacity,
              transform: `translateX(${tDest.x}px) scale(${tDest.scale})`,
              transformOrigin: '50% 50%',
            }}
          >
            <CaixaDestaqueHy300
              texto={cena.titulo.linha2Destaque}
              fontSize={fontSize}
              cor={meta.destaqueCorCaixa ?? 'vermelho'}
            />
          </div>
        </div>
      </div>

      {/* Palco central do objeto PNG com leitura forte para celular (safe zone x: 48..920, y: 416..818) */}
      <div
        style={{
          position: 'absolute',
          left: 540,
          top: 616,
          width: 780,
          height: 400,
          transform: 'translate(-50%, -50%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Halo de estúdio atrás do recorte */}
        <div
          style={{
            position: 'absolute',
            width: 620,
            height: 360,
            borderRadius: '50%',
            opacity: opObj * (escuro ? 0.34 : 0.2),
            background: `radial-gradient(ellipse at center, ${meta.seloCor}55 0%, ${meta.seloCor}14 55%, transparent 76%)`,
            transform: `scale(${0.96 + pulsoLoop * 0.06})`,
            pointerEvents: 'none',
          }}
        />

        {/* Sombra de contato no palco */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 2,
            width: 460,
            height: 40,
            borderRadius: '50%',
            transform: 'translateX(-50%)',
            opacity: opObj * (escuro ? 0.52 : 0.24),
            backgroundColor: escuro ? '#000000' : 'rgba(15, 23, 42, 0.32)',
            filter: 'blur(16px)',
            pointerEvents: 'none',
          }}
        />

        {/* magician-card-flourish (Cena 01): estrela de revelação atrás do PNG, 0–12f. */}
        {meta.modo === 'gancho_caixa' && flourishOp > 0.01 ? (
          <>
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: 330,
                height: 330,
                borderRadius: 24,
                border: '3px solid rgba(251, 191, 36, 0.85)',
                background:
                  'radial-gradient(circle at center, rgba(255, 255, 255, 0.55) 0%, rgba(251, 191, 36, 0.22) 45%, transparent 72%)',
                opacity: flourishOp,
                transform: `translate(-50%, -50%) rotate(45deg) scale(${flourishScale.toFixed(3)})`,
                pointerEvents: 'none',
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: 560,
                height: 3,
                borderRadius: 999,
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.95) 50%, transparent 100%)',
                boxShadow: '0 0 16px rgba(251, 191, 36, 0.9)',
                opacity: flourishOp,
                transform: `translate(-50%, -50%) scaleX(${flourishScale.toFixed(3)})`,
                pointerEvents: 'none',
              }}
            />
          </>
        ) : null}

        {/* Acentos gráficos específicos de cada cena sem girar ou cobrir o recorte */}
        {meta.modo === 'alerta_tv_x' || meta.modo === 'alerta_pescoco' ? (
          <div
            style={{
              position: 'absolute',
              width: 560,
              height: 386,
              borderRadius: 28,
              border: `2.5px dashed rgba(239, 68, 68, ${(0.35 + pulsoLoop * 0.35).toFixed(2)})`,
              opacity: opObj,
              transform: `scale(${0.98 + pulsoLoop * 0.03})`,
              pointerEvents: 'none',
            }}
          />
        ) : null}

        {meta.modo === 'bloqueio_parede' || meta.modo === 'autocorrecao' ? (
          <div
            style={{
              position: 'absolute',
              width: 680,
              height: 386,
              opacity: opObj,
              pointerEvents: 'none',
            }}
          >
            {[
              {left: 0, top: 0, borderTop: `4px solid ${meta.seloCor}`, borderLeft: `4px solid ${meta.seloCor}`},
              {right: 0, top: 0, borderTop: `4px solid ${meta.seloCor}`, borderRight: `4px solid ${meta.seloCor}`},
              {left: 0, bottom: 0, borderBottom: `4px solid ${meta.seloCor}`, borderLeft: `4px solid ${meta.seloCor}`},
              {right: 0, bottom: 0, borderBottom: `4px solid ${meta.seloCor}`, borderRight: `4px solid ${meta.seloCor}`},
            ].map((corner, i) => (
              <div
                key={`hud-corner-${i}`}
                style={{
                  position: 'absolute',
                  width: 30,
                  height: 30,
                  borderRadius: 4,
                  ...corner,
                }}
              />
            ))}
          </div>
        ) : null}

        {/* neon-frame-forerun (Cena 07): borda fina desenha a moldura antes do PNG revelar. */}
        {meta.modo === 'autocorrecao' ? (
          <svg
            width={780}
            height={400}
            viewBox="0 0 780 400"
            style={{position: 'absolute', inset: 0, opacity: opObj, pointerEvents: 'none'}}
          >
            <rect
              x={3}
              y={3}
              width={774}
              height={394}
              rx={28}
              fill="none"
              stroke={meta.seloCor}
              strokeWidth={3}
              strokeLinecap="round"
              strokeDasharray={2336}
              strokeDashoffset={interpolate(local, [0, 12], [2336, 0], CLAMP)}
              opacity={interpolate(local, [0, 12, 24], [0, 1, 0.4], CLAMP)}
            />
          </svg>
        ) : null}

        {/* scan-bracket-sweep (Cena 06): feixe de leitura sobe/descendo dentro do palco do objeto. */}
        {meta.modo === 'inclinacao_teto_sem_giro' && scanInclinacaoOp > 0.01 ? (
          <div
            style={{
              position: 'absolute',
              left: 24,
              top: scanInclinacaoY,
              width: 732,
              height: 52,
              opacity: scanInclinacaoOp,
              background:
                'linear-gradient(180deg, rgba(34, 211, 238, 0) 0%, rgba(56, 189, 248, 0.14) 55%, rgba(103, 232, 249, 0.30) 100%)',
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 0,
                bottom: 0,
                width: '100%',
                height: 3,
                background:
                  'linear-gradient(90deg, rgba(34, 211, 238, 0.5) 0%, #22D3EE 18%, #FFFFFF 50%, #22D3EE 82%, rgba(34, 211, 238, 0.5) 100%)',
                boxShadow:
                  '0 0 10px rgba(255, 255, 255, 0.9), 0 0 22px rgba(34, 211, 238, 0.85)',
              }}
            />
          </div>
        ) : null}

        {/* impact-feedback (Cena 09): anéis técnicos expandindo nas 3 batidas (stagger 7f). */}
        {meta.modo === 'plug_wifi'
          ? HIT_INICIO_CENA09.map((inicioHit) => {
              const desdeHit = local - inicioHit;
              if (desdeHit < 0 || desdeHit > 8) return null;
              const tHit = desdeHit / 8;
              return (
                <div
                  key={`hit-ring-${inicioHit}`}
                  style={{
                    position: 'absolute',
                    left: '50%',
                    top: '50%',
                    width: 560,
                    height: 300,
                    borderRadius: '50%',
                    border: `2px solid ${meta.seloCor}`,
                    opacity: 0.65 * (1 - tHit),
                    transform: `translate(-50%, -50%) scale(${0.62 + tHit * 0.55})`,
                    pointerEvents: 'none',
                  }}
                />
              );
            })
          : null}

        {meta.modo === 'inclinacao_teto_sem_giro' ? (
          // Setas sutis apontando para cima (teto) nas laterais — o PNG nunca rotaciona!
          <svg
            width={720}
            height={360}
            viewBox="0 0 620 320"
            style={{
              position: 'absolute',
              opacity: opObj * (0.45 + pulsoLoop * 0.4),
              pointerEvents: 'none',
            }}
          >
            <g
              transform={`translate(0, ${Math.round(-pulsoLoop * 12)})`}
              stroke="#0284C7"
              strokeWidth={4.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            >
              <polyline points="22,140 42,116 62,140" />
              <line x1={42} y1={116} x2={42} y2={204} strokeDasharray="6 6" />
              <polyline points="558,140 578,116 598,140" />
              <line x1={578} y1={116} x2={578} y2={204} strokeDasharray="6 6" />
            </g>
          </svg>
        ) : null}

        {/* PNG do produto — sempre em pé na cena_06 (zero rotate) */}
        <div
          style={{
            position: 'relative',
            width: Math.min(760, Math.round(tamCaixa * 1.56)),
            height: 386,
            opacity: opObj,
            transform: `translate3d(${objTranslateX}px, ${objTranslateY}px, 0) perspective(1000px) rotateX(${objRotateX.toFixed(2)}deg) rotateY(${objRotateY.toFixed(2)}deg) skewX(${objSkewX.toFixed(2)}deg) scale(${objScale})`,
            transformOrigin: '50% 50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* panel-grid-moves (Cena 08): o mesmo PNG fatiado em 3 painéis com entrada escalonada. */}
          {meta.modo === 'apps_streaming' ? (
            <div style={{position: 'absolute', inset: 0, display: 'flex', gap: 6}}>
              {[0, 1, 2].map((painel) => {
                const inicioPainel = 4 + painel * 3;
                const painelY = interpolate(local, [inicioPainel, inicioPainel + 10], [42, 0], {
                  ...CLAMP,
                  easing: Easing.out(Easing.cubic),
                });
                const painelScale = interpolate(
                  local,
                  [inicioPainel, inicioPainel + 10],
                  [1.07, 1],
                  CLAMP,
                );
                const painelOp = interpolate(local, [inicioPainel, inicioPainel + 4], [0, 1], CLAMP);
                return (
                  <div
                    key={`painel-apps-${painel}`}
                    style={{
                      position: 'relative',
                      flex: 1,
                      height: '100%',
                      overflow: 'hidden',
                      borderRadius: 18,
                      opacity: painelOp,
                      transform: `translateY(${painelY.toFixed(2)}px) scale(${painelScale.toFixed(3)})`,
                    }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        height: '100%',
                        width: 'calc(300% + 12px)',
                        left: `calc(${-100 * painel}% - ${6 * painel}px)`,
                      }}
                    >
                      <Img
                        src={staticFile(cena.objeto.src)}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'contain',
                          filter: 'drop-shadow(0 14px 22px rgba(15, 23, 42, 0.22))',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <Img
              src={staticFile(cena.objeto.src)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                filter: escuro
                  ? 'drop-shadow(0 18px 28px rgba(0, 0, 0, 0.72))'
                  : 'drop-shadow(0 14px 22px rgba(15, 23, 42, 0.22))',
              }}
            />
          )}
        </div>
      </div>

      {/* Pílula informativa na base da metade superior (y: 836..890, dentro da Safe Zone) */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 836,
          transform: `translate(-50%, ${seloY}px)`,
          opacity: seloOp,
          height: 54,
          padding: '0 28px',
          borderRadius: 999,
          backgroundColor: escuro ? 'rgba(18, 20, 23, 0.92)' : 'rgba(255, 255, 255, 0.94)',
          border: `2px solid ${meta.seloCor}`,
          boxShadow: escuro
            ? `0 10px 26px rgba(0, 0, 0, 0.58), 0 0 22px ${meta.seloCor}44`
            : '0 10px 24px rgba(15, 23, 42, 0.12)',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 12,
          whiteSpace: 'nowrap',
        }}
      >
        {/* Contador técnico limpo da Cena 09 (01/03 · 02/03 · 03/03), paleta do canal. */}
        {meta.modo === 'plug_wifi' ? (
          <>
            <span
              style={{
                fontFamily: FONT_INTER,
                fontSize: 20,
                fontWeight: 800,
                letterSpacing: 2,
                color: meta.seloCor,
                fontVariantNumeric: 'tabular-nums',
                whiteSpace: 'nowrap',
              }}
            >
              {contadorCena09}
              <span style={{opacity: 0.45}}>/03</span>
            </span>
            <span
              style={{
                width: 1,
                height: 24,
                backgroundColor: escuro ? 'rgba(255, 255, 255, 0.24)' : 'rgba(15, 23, 42, 0.18)',
              }}
            />
          </>
        ) : null}
        <span
          style={{
            width: 11,
            height: 11,
            borderRadius: '50%',
            backgroundColor: meta.seloCor,
            boxShadow: `0 0 10px ${meta.seloCor}`,
            flexShrink: 0,
          }}
        />
        <span
          style={{
            fontFamily: FONT_INTER,
            fontSize: 23,
            fontWeight: 800,
            letterSpacing: 1.8,
            color: escuro ? '#F8FAFC' : '#0F172A',
            textTransform: 'uppercase',
          }}
        >
          {meta.seloTexto}
        </span>
      </div>

      {/* white-flash-logo-simplify-cut (Cena 02): flash seco mascara a troca escuro → claro. */}
      {meta.modo === 'alerta_tv_x' && local <= 5 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#FFFFFF',
            opacity: interpolate(local, [0, 1, 5], [0.62, 0.5, 0], CLAMP),
            pointerEvents: 'none',
          }}
        />
      ) : null}
    </div>
  );
};

/**
 * Overlay dedicado às cenas 01..09 do `projetor_hy300` na metade superior (y = 0..932),
 * preservando os palcos, cortina de transição, flashes, Barra RAIO-X e Cena 10 CTA nativos do ChassiRaioX.
 */
export const CenaHy300Overlay: React.FC<{
  config: ProdutoVideoConfig;
}> = ({config}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const shake = calcularTremorPico(frame, config.picosTremor);
  const cortinaCfg = config.cortinaTransicao;
  const cortinaFim = cortinaCfg ? cortinaCfg.inicio + cortinaCfg.duracao : 0;
  const emCortinaInicial =
    cortinaCfg !== undefined && frame >= cortinaCfg.inicio && frame < cortinaFim;
  const cortina = cortinaCfg
    ? calcularCortinaTransicao(frame, cortinaCfg.inicio, cortinaCfg.duracao)
    : {progresso: 1, clipPath: 'inset(100% 0 0 0)'};

  // Durante os 2 Raio-X em tela cheia, recorta os motion graphics superiores
  // exatamente onde a cortina sobe — o vídeo real fica limpo, sem duplicação de HUD.
  const raioXAtivo = [RAIO_X_HY300.primeiro, RAIO_X_HY300.segundo].find(
    (m) => frame >= m.inicio && frame < m.fim,
  );
  const estadoRaioX = raioXAtivo
    ? calcularCortinaRaioX(
        frame,
        raioXAtivo.inicio,
        raioXAtivo.fim,
        960,
        1920,
        RAIO_X_HY300.duracaoSubida,
        RAIO_X_HY300.duracaoDescida,
      )
    : null;
  // A caixa deste overlay tem 932px de altura; `topPx` é coordenada de tela
  // cheia (0..960). Manter só o que está acima da borda da cortina: na subida
  // cobre de baixo para cima e, na descida, descobre de cima para baixo.
  const ALTURA_CAIXA_TOPO_PX = 932;
  const cortinaClip =
    raioXAtivo && estadoRaioX?.ativa
      ? `inset(0px 0px ${Math.max(0, ALTURA_CAIXA_TOPO_PX - estadoRaioX.topPx).toFixed(1)}px 0px)`
      : undefined;

  const cenaGancho = config.cenas[0];
  const cenaPosCortina = config.cenas[1];
  const cenaAtiva = config.cenas.find((c) => frame >= c.inicio && frame < c.fim);

  // Cena 10 (cta_fechamento) é renderizada nativamente pelo ChassiRaioX;
  // aqui entra apenas o feixe de abertura (gradient-transition), sem tocar no CTA.
  if (!cenaAtiva) {
    return null;
  }
  if (cenaAtiva.tipo !== 'objeto_mira') {
    const localCta = frame - cenaAtiva.inicio;
    if (localCta < 0 || localCta > 12) {
      return null;
    }
    const beamX = interpolate(localCta, [0, 10], [-280, 1140], {
      ...CLAMP,
      easing: Easing.out(Easing.cubic),
    });
    const beamOp = interpolate(localCta, [0, 2, 8, 11], [0, 1, 1, 0], CLAMP);
    return (
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 1080,
          height: 932,
          overflow: 'hidden',
          pointerEvents: 'none',
          zIndex: 24,
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: beamX,
            width: 240,
            opacity: beamOp,
            background:
              'linear-gradient(90deg, transparent 0%, rgba(103, 232, 249, 0.20) 38%, rgba(255, 255, 255, 0.42) 78%, transparent 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: beamX + 232,
            width: 3,
            opacity: beamOp,
            backgroundColor: '#FFFFFF',
            boxShadow: '0 0 18px rgba(103, 232, 249, 0.9)',
          }}
        />
      </div>
    );
  }

  const renderCenaSeObjetoMira = (cena: typeof cenaAtiva | undefined) => {
    if (!cena || cena.tipo !== 'objeto_mira') return null;
    const meta = METADADOS_CENAS_HY300[cena.id];
    if (!meta) return null;
    return <CenaVisualHy300 frame={frame} fps={fps} cena={cena} meta={meta} />;
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: 1080,
        height: 932,
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 24,
        // A cortina sobe de baixo para cima: recorta só a parte já coberta por ela.
        // Fora dos 2 Raio-X, clipPath neutro (undefined) — nenhum título é suprimido.
        clipPath: cortinaClip,
        WebkitClipPath: cortinaClip,
        transform: `translate3d(${shake.x}px, ${shake.y}px, 0) rotate(${shake.rot}deg) scale(${shake.scale})`,
        transformOrigin: '50% 50%',
      }}
    >
      {emCortinaInicial && cenaPosCortina?.tipo === 'objeto_mira' ? (
        <div style={{position: 'absolute', inset: 0, zIndex: 1}}>
          {renderCenaSeObjetoMira(cenaPosCortina)}
        </div>
      ) : null}

      {cenaGancho && frame < cenaGancho.fim && cenaGancho.tipo === 'objeto_mira' ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 2,
            clipPath: emCortinaInicial ? cortina.clipPath : undefined,
            WebkitClipPath: emCortinaInicial ? cortina.clipPath : undefined,
          }}
        >
          {renderCenaSeObjetoMira(cenaGancho)}
        </div>
      ) : (
        renderCenaSeObjetoMira(cenaAtiva)
      )}
    </div>
  );
};
