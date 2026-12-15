import React from 'react';
import {
  SHOTCRAFT_COR,
  SHOTCRAFT_FONTE_TEXTO,
  SHOTCRAFT_H,
  SHOTCRAFT_W,
  shotcraftClamp,
  shotcraftHash,
  shotcraftInOutSine,
  shotcraftMix,
  shotcraftOutCubic,
  shotcraftRampa,
  shotcraftSmooth,
} from './tokens';
import {
  ShotcraftBrackets,
  ShotcraftImagemCamada,
  ShotcraftPilula,
  ShotcraftTitulo,
  ShotcraftVinheta,
} from './componentes';
import {SHOTCRAFT_ASSETS} from './tokens';

/* =========================================================================
 * 1) graze-face-tour — câmera贴面 suave (adaptada ao rosto real do apresentador)
 *    R3: arco completo em 2.4s; Q3: sem shake; Q11: título >= 80px.
 * =======================================================================*/
export const ShotcraftGrazeFaceTour: React.FC<{
  frame: number;
  duracao: number;
  video: React.ReactNode;
}> = ({frame, duracao, video}) => {
  const p = shotcraftRampa(frame, 0, duracao, shotcraftOutCubic);
  const texto = shotcraftRampa(frame, 4, 16, shotcraftOutCubic);
  const giroY = shotcraftMix(7, 0, p);
  const giroX = shotcraftMix(4.5, 0, p);
  const escala = shotcraftMix(1.18, 1.04, p);
  const desloc = shotcraftMix(-40, 16, p);
  const sombra = 1 - texto;

  return (
    <>
      <div style={{position: 'absolute', inset: 0, perspective: 1300, perspectiveOrigin: '50% 42%'}}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transformOrigin: '50% 46%',
            transform: `translate(${desloc.toFixed(2)}px, 0) scale(${escala.toFixed(4)}) rotateY(${giroY.toFixed(2)}deg) rotateX(${giroX.toFixed(2)}deg)`,
          }}
        >
          {video}
        </div>
      </div>
      <ShotcraftVinheta forca={0.44} />
      {/* 同形软影: sombra da mesma forma convergindo com a "aterrissagem" do texto */}
      <ShotcraftTitulo
        linha1="MENOR QUE UMA"
        linha2="CAIXA DE"
        destaque="SAPATO"
        corDestaque={SHOTCRAFT_COR.ambar}
        tamanho={92}
        estilo={{
          opacity: sombra * 0.32,
          transform: `translate(${(sombra * 12).toFixed(2)}px, ${(sombra * 18).toFixed(2)}px)`,
          filter: 'brightness(0) blur(9px)',
          color: '#000000',
        }}
      />
      <ShotcraftTitulo
        linha1="MENOR QUE UMA"
        linha2="CAIXA DE"
        destaque="SAPATO"
        corDestaque={SHOTCRAFT_COR.ambar}
        tamanho={92}
        estilo={{
          opacity: Math.min(1, texto * 1.4),
          transform: `translateY(${((1 - texto) * 44).toFixed(2)}px)`,
        }}
      />
      <ShotcraftPilula texto="O HY300" top={824} estilo={{opacity: texto}} />
    </>
  );
};

/* =========================================================================
 * 2) before-after-slider-scrub — 快甩慢扫 (~5:1), clip-path acompanha a alça
 * =======================================================================*/
const PRE = 6;
const T0 = 10;
const FLING = 22;
const BOUNCE = 34;
const HOLD = 48;
const SCRUB = 70;

const posSlider = (f: number): number => {
  if (f < T0) return shotcraftMix(8, 6.5, shotcraftRampa(f, PRE, T0 - PRE, shotcraftSmooth));
  if (f < FLING) return shotcraftMix(6.5, 76, shotcraftRampa(f, T0, FLING - T0, shotcraftOutCubic));
  if (f < BOUNCE) return shotcraftMix(76, 70, shotcraftRampa(f, FLING, BOUNCE - FLING, shotcraftSmooth));
  if (f < HOLD) return 70;
  return shotcraftMix(70, 40, shotcraftRampa(f, HOLD, SCRUB - HOLD, shotcraftSmooth));
};

export const ShotcraftBeforeAfterSlider: React.FC<{
  frame: number;
  video: React.ReactNode;
}> = ({frame, video}) => {
  const p = posSlider(frame);
  const x = (p / 100) * SHOTCRAFT_W;
  const v = posSlider(frame + 0.5) - posSlider(frame - 0.5);
  const squish = 1 + Math.min(1, Math.abs(v) / 1.4) * 0.18;

  return (
    <>
      {/* BEFORE: TV presa na parede — prancha real inteira (contain) com "antes" */}
      <div style={{position: 'absolute', inset: 0, background: SHOTCRAFT_COR.fundoClaro}}>
        <ShotcraftImagemCamada
          src={SHOTCRAFT_ASSETS.pranchaTvPresa}
          fit="contain"
          estilo={{filter: 'saturate(0.2) contrast(0.76) blur(1.4px) brightness(1.05)'}}
        />
      </div>
      <div style={{position: 'absolute', inset: 0, background: 'rgba(214,212,206,0.24)'}} />
      {/* scrim atrás do título: o título atravessa as duas camadas */}
      <div style={{position: 'absolute', left: 0, top: 214, width: SHOTCRAFT_W, height: 320, background: 'linear-gradient(180deg, rgba(8,10,16,0.62) 0%, rgba(8,10,16,0) 100%)'}} />
      {/* AFTER: take real do projétable em 4K, revelado pelo clip-path */}
      <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${(SHOTCRAFT_W - x).toFixed(2)}px 0 0)`}}>
        {video}
        <ShotcraftPilula
          texto="DEPOIS"
          cor={SHOTCRAFT_COR.branco}
          fundo="rgba(5,150,105,0.88)"
          left={60}
          top={560}
        />
      </div>
      <ShotcraftPilula
        texto="ANTES"
        cor={SHOTCRAFT_COR.tinta}
        fundo="rgba(255,255,255,0.9)"
        left={760}
        top={560}
      />
      {/* alça: linha fina (começa abaixo do título) + botão redondo com setas duplas */}
      <div
        style={{
          position: 'absolute',
          left: x - 2,
          top: 560,
          width: 4,
          height: 1080,
          background: '#FFFFFF',
          boxShadow: '0 0 0 2px rgba(10,12,18,0.14), 0 0 30px rgba(10,12,18,0.35)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: x - 43,
          top: 1040,
          width: 86,
          height: 86,
          borderRadius: 43,
          background: 'linear-gradient(180deg, #ffffff, #f2f2ef)',
          boxShadow: '0 10px 30px -8px rgba(0,0,0,0.6), inset 0 2px 0 #fff',
          transform: `scale(${squish.toFixed(4)}, 1)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg width={44} height={24} viewBox="0 0 44 24">
          <path d="M15 4 L7 12 L15 20" fill="none" stroke={SHOTCRAFT_COR.tinta} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M29 4 L37 12 L29 20" fill="none" stroke={SHOTCRAFT_COR.tinta} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <ShotcraftTitulo
        linha1="TV COMUM"
        linha2="PRESA NA"
        destaque="PAREDE"
        corDestaque={SHOTCRAFT_COR.vermelho}
        tamanho={88}
      />
    </>
  );
};

/* =========================================================================
 * 3) scan-bracket-sweep — 文档不动, 光在读 (5 passadas,拖尾随速度)
 * =======================================================================*/
const PASSES = 5;

const scanAt = (f: number, duracao: number) => {
  const raw = shotcraftClamp((f - 10) / Math.max(1, duracao - 26)) * PASSES;
  const i = Math.min(PASSES - 1, Math.floor(raw));
  const local = shotcraftClamp((raw - i) / 0.88);
  const dir = i % 2 === 0 ? 1 : -1;
  const prog = shotcraftInOutSine(local);
  return {x: dir > 0 ? prog : 1 - prog, dir, local};
};

export const ShotcraftScanBracketSweep: React.FC<{
  frame: number;
  duracao: number;
  video: React.ReactNode;
}> = ({frame, duracao, video}) => {
  const card = {x: 56, y: 560, w: 520, h: 700};
  const entrada = shotcraftRampa(frame, 0, 9, shotcraftOutCubic);
  const {x, dir, local} = scanAt(frame, duracao);
  const luzVisivel = shotcraftClamp((frame - 10) / 8) * shotcraftClamp((duracao - 12 - frame) / 8);
  const velocidade = Math.sin(Math.PI * local);
  const rastro = 120 * Math.pow(velocidade, 0.75);
  const cx = card.x + x * card.w;

  return (
    <>
      {/* fundo da cena: preenche o quadro sem roubar a cena do documento */}
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(160deg, #11151d 0%, #232b38 58%, #151a23 100%)'}} />
      {/* prova real em recorte lateral paisagem, dentro da margem direita */}
      <div
        style={{
          position: 'absolute',
          left: 612,
          top: 560,
          width: 326,
          height: 360,
          borderRadius: 20,
          overflow: 'hidden',
          background: '#000000',
          boxShadow: '0 18px 50px -16px rgba(0,0,0,0.7)',
        }}
      >
        {video}
      </div>
      <ShotcraftPilula texto="SEM KEYSTONE" top={980} left={612} cor={SHOTCRAFT_COR.vermelho} estilo={{opacity: entrada}} />
      <ShotcraftPilula texto="TRAVA O PESCOÇO" top={1320} left={56} cor={SHOTCRAFT_COR.vermelho} estilo={{opacity: entrada}} />
      {/* documento estático: a prancha real não se move */}
      <div
        style={{
          position: 'absolute',
          left: card.x,
          top: card.y,
          width: card.w,
          height: card.h,
          borderRadius: 14,
          overflow: 'hidden',
          background: SHOTCRAFT_COR.fundoClaro,
          transform: `scale(${shotcraftMix(0.9, 1, entrada).toFixed(4)})`,
          opacity: Math.min(1, entrada * 2),
          boxShadow: '0 30px 70px -24px rgba(0,0,0,0.85)',
        }}
      >
        <ShotcraftImagemCamada src={SHOTCRAFT_ASSETS.pranchaPescoco} fit="contain" objectPosition="center 40%" />
        {/*光带 clipada no próprio card */}
        <div style={{position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', opacity: luzVisivel}}>
          <div style={{position: 'absolute', left: cx, top: 0, width: 0, height: card.h}}>
            <div
              style={{
                position: 'absolute',
                left: dir > 0 ? -rastro : 0,
                top: 0,
                width: rastro,
                height: card.h,
                background:
                  dir > 0
                    ? `linear-gradient(90deg, rgba(56,189,248,0) 0%, rgba(56,189,248,0.22) 100%)`
                    : `linear-gradient(270deg, rgba(56,189,248,0) 0%, rgba(56,189,248,0.22) 100%)`,
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: -7,
                top: 0,
                width: 14,
                height: card.h,
                background: 'linear-gradient(90deg, rgba(56,189,248,0), #e0f7ff 50%, rgba(56,189,248,0))',
                boxShadow: '0 0 22px rgba(56,189,248,0.9)',
              }}
            />
          </div>
        </div>
      </div>
      {/*四个 L 形括号, stagger 0.022 (aqui em frames) */}
      {[0, 1, 2, 3].map((i) => {
        const a = shotcraftRampa(frame, 8 + i * 2, 4, shotcraftOutCubic);
        const off = (1 - a) * 12;
        const bx = i % 2 === 0 ? card.x - 10 + off : card.x + card.w - 52 - off;
        const by = i < 2 ? card.y - 10 + off : card.y + card.h - 52 - off;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: bx,
              top: by,
              width: 62,
              height: 62,
              borderLeft: i % 2 === 0 ? `5px solid ${SHOTCRAFT_COR.ciano}` : undefined,
              borderRight: i % 2 === 1 ? `5px solid ${SHOTCRAFT_COR.ciano}` : undefined,
              borderTop: i < 2 ? `5px solid ${SHOTCRAFT_COR.ciano}` : undefined,
              borderBottom: i >= 2 ? `5px solid ${SHOTCRAFT_COR.ciano}` : undefined,
              opacity: a,
              pointerEvents: 'none',
            }}
          />
        );
      })}
      <ShotcraftTitulo
        linha1="VER DEITADO"
        linha2="TRAVA O"
        destaque="PESCOÇO"
        corDestaque={SHOTCRAFT_COR.vermelho}
        tamanho={86}
      />
    </>
  );
};

/* =========================================================================
 * 4) marker-underline-title — 马克笔下划线 10f, 变宽 + 确定性毛糙边
 * =======================================================================*/
const marcadorPath = (len: number, seed: number): string => {
  const N = 32;
  const top: string[] = [];
  const bot: string[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const wob = shotcraftHash(seed + i) - 0.5;
    const mid = 20 - t * 9 + Math.sin(t * Math.PI * 1.6 + 0.4) * 2.4 + wob * 1.8;
    const base = 15 + Math.sin(t * Math.PI) * 7 - Math.max(0, t - 0.86) * 44;
    const w = Math.max(3, base + wob * 3.2);
    top.push(`${(t * len).toFixed(1)},${(mid - w / 2).toFixed(1)}`);
    bot.push(`${(t * len).toFixed(1)},${(mid + w / 2).toFixed(1)}`);
  }
  return `M${top.join('L')}L${bot.reverse().join('L')}Z`;
};

export const ShotcraftMarkerUnderlineTitle: React.FC<{
  frame: number;
  duracao: number;
  video: React.ReactNode;
  linha1: string;
  linha2: string;
  destaque: string;
  corDestaque?: string;
}> = ({frame, duracao, video, linha1, linha2, destaque, corDestaque = SHOTCRAFT_COR.ambar}) => {
  const entrada = shotcraftRampa(frame, 0, 18, shotcraftOutCubic);
  const draw = shotcraftClamp((frame - 28) / 10);
  const drawE = 1 - Math.pow(1 - draw, 2.2);
  const largura = Math.min(560, Math.max(240, destaque.length * 44));
  const path = React.useMemo(() => marcadorPath(largura, 71), [largura]);
  // sublinhado sob a palavra de destaque da 2ª linha (após o prefixo)
  const marcadorLeft = 48 + (linha2.length + 1) * 44;

  return (
    <>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${(1 + 0.012 * shotcraftRampa(frame, 0, duracao, shotcraftSmooth)).toFixed(5)})`}}>
        {video}
      </div>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(6,8,14,0.72) 0%, rgba(6,8,14,0.12) 46%, rgba(6,8,14,0.52) 100%)'}} />
      <ShotcraftTitulo
        linha1={linha1}
        linha2={linha2}
        destaque={destaque}
        corDestaque={corDestaque}
        tamanho={92}
        estilo={{
          opacity: Math.min(1, entrada * 1.5),
          transform: `translateY(${((1 - entrada) * 30).toFixed(2)}px)`,
        }}
      />
      {draw > 0.001 && (
        <svg
          width={largura + 20}
          height={64}
          viewBox={`0 0 ${largura + 20} 64`}
          style={{
            position: 'absolute',
            left: marcadorLeft,
            top: 268 + 92 * 2 * 0.98 + 6,
            pointerEvents: 'none',
          }}
        >
          <defs>
            <clipPath id="shotcraft-marker-clip">
              <rect x={0} y={-20} width={drawE * (largura + 10)} height={70} />
            </clipPath>
          </defs>
          <g clipPath="url(#shotcraft-marker-clip)">
            <path d={path} fill={SHOTCRAFT_COR.ambar} fillOpacity={0.92} />
          </g>
        </svg>
      )}
      <ShotcraftPilula texto="ANDROID • NETFLIX • YOUTUBE" top={884} estilo={{opacity: entrada}} />
    </>
  );
};
