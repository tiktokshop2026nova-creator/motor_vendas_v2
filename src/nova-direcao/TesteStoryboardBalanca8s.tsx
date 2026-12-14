import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {PainelTecnico} from '../presets/PainelTecnico';
import {
  MovimentoConfrontoDuplo,
  MovimentoGanchoImpacto,
  MovimentoObjetoMira,
  MovimentoSequenciaProgresso,
} from '../presets/movimentos';

const LARGURA = 1080;
const ALTURA = 1920;
const DURACAO_CENA = 90;

// ============================================================================
// COMPOSIÇÃO — 4 cenas de 90 frames (360 frames / 12s @30fps, 1080x1920)
// Cena 1 (0-3s): Opção 2 — split_padrao com tema="escuro" no topo + estudio_base.jpg embaixo
// Cenas 2-4 (3-12s): Virada no corte aos 3s para bancada cinza-mineral tema="claro"
// ============================================================================
export const TesteStoryboardBalanca8s: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#070D1F'}}>
    {/* CENA 1 (0-90) — QUANTOS GRAMAS? + GUARDA O PALPITE (Opção 2: topo escuro 50/50 + base real) */}
    <Sequence from={0} durationInFrames={DURACAO_CENA}>
      <PainelTecnico
        modo="split_padrao"
        tema="escuro"
        largura={LARGURA}
        altura={ALTURA}
        alturaSuperiorSplit={960}
        duracaoCena={DURACAO_CENA}
        paddingTop={156}
        tamanhoTitulo={82}
        rotuloBarra="RAIO-X"
        porcentagemInicio={0}
        porcentagemFim={25}
        videoRealSrc="assets/balanca/estudio_base.jpg"
        videoRealObjectPosition="center 38%"
        linhasTitulo={[
          {segmentos: [{texto: 'QUANTOS'}]},
          {segmentos: [{texto: 'GRAMAS?', destaque: 'vermelho'}]},
        ]}
      >
        <MovimentoGanchoImpacto
          texto="GUARDA O PALPITE"
          variante="ambar"
          alinhamento="centro"
          delay={6}
        />
      </PainelTecnico>
    </Sequence>

    {/* CENA 2 (90-180) — SEU OLHO NÃO MEDE / ELE ESTIMA */}
    <Sequence from={90} durationInFrames={DURACAO_CENA}>
      <PainelTecnico
        modo="split_padrao"
        tema="claro"
        largura={LARGURA}
        altura={ALTURA}
        alturaSuperiorSplit={960}
        duracaoCena={DURACAO_CENA}
        paddingTop={152}
        tamanhoTitulo={66}
        rotuloBarra="RAIO-X"
        porcentagemInicio={25}
        porcentagemFim={50}
        videoRealSrc="pilotos/01_balanca/takes/01_gancho.mp4"
        videoRealLoopFrames={90}
        videoRealObjectPosition="center 35%"
        linhasTitulo={[
          {segmentos: [{texto: 'SEU OLHO NÃO MEDE'}]},
          {
            segmentos: [
              {texto: 'ELE'},
              {texto: 'ESTIMA', destaque: 'vermelho'},
            ],
          },
        ]}
      >
        <MovimentoObjetoMira src="assets/balanca/olho.png" />
      </PainelTecnico>
    </Sequence>

    {/* CENA 3 (180-270) — HOJE CHEIA / AMANHÃ RASA */}
    <Sequence from={180} durationInFrames={DURACAO_CENA}>
      <PainelTecnico
        modo="split_padrao"
        tema="claro"
        largura={LARGURA}
        altura={ALTURA}
        alturaSuperiorSplit={960}
        duracaoCena={DURACAO_CENA}
        paddingTop={152}
        tamanhoTitulo={66}
        rotuloBarra="RAIO-X"
        porcentagemInicio={50}
        porcentagemFim={75}
        videoRealSrc="pilotos/01_balanca/takes/02_entrada.mp4"
        videoRealLoopFrames={90}
        videoRealObjectPosition="center 40%"
        linhasTitulo={[
          {segmentos: [{texto: 'HOJE CHEIA'}]},
          {
            segmentos: [
              {texto: 'AMANHÃ'},
              {texto: 'RASA', destaque: 'vermelho'},
            ],
          },
        ]}
      >
        <MovimentoConfrontoDuplo
          esquerdaSrc="assets/balanca/colher_cheia.png"
          direitaSrc="assets/balanca/colher_rasa.png"
          simbolo="≠"
          espelharEsquerda
        />
      </PainelTecnico>
    </Sequence>

    {/* CENA 4 (270-360) — A ESTIMATIVA MUDA / DE UM DIA PRO OUTRO */}
    <Sequence from={270} durationInFrames={DURACAO_CENA}>
      <PainelTecnico
        modo="split_padrao"
        tema="claro"
        largura={LARGURA}
        altura={ALTURA}
        alturaSuperiorSplit={960}
        duracaoCena={DURACAO_CENA}
        paddingTop={152}
        tamanhoTitulo={62}
        rotuloBarra="RAIO-X"
        porcentagemInicio={75}
        porcentagemFim={100}
        videoRealSrc="pilotos/01_balanca/takes/03_prato_tara.mp4"
        videoRealLoopFrames={90}
        videoRealObjectPosition="center 42%"
        linhasTitulo={[
          {
            segmentos: [
              {texto: 'A ESTIMATIVA'},
              {texto: 'MUDA', destaque: 'vermelho'},
            ],
          },
          {segmentos: [{texto: 'DE UM DIA PRO OUTRO'}]},
        ]}
      >
        <MovimentoSequenciaProgresso
          medidorSrc="assets/balanca/medidor.png"
          marcadores={[
            {
              rotulo: 'SEG',
              left: '24%',
              top: 44,
              rotate: -14,
              frameAtivacao: 4,
              status: 'verde',
            },
            {
              rotulo: 'TER',
              left: '50%',
              top: 14,
              rotate: 0,
              frameAtivacao: 9,
              status: 'ambar',
            },
            {
              rotulo: 'QUA',
              left: '76%',
              top: 44,
              rotate: 14,
              frameAtivacao: 14,
              status: 'vermelho',
              alerta: true,
            },
          ]}
        />
      </PainelTecnico>
    </Sequence>
  </AbsoluteFill>
);
