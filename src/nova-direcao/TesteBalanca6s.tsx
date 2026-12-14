import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {
  BlocosEtapasAnimados,
  PainelTecnico,
} from '../presets/PainelTecnico';

/**
 * Teste de calibração do chassi (180 frames @30fps, 1080x1920).
 * 3 batidas: tela_cheia_real → split_padrao → tela_cheia_real.
 * Zero CSS inline / animate solto: tudo é prop de PainelTecnico + BlocosEtapasAnimados.
 */
export const TesteBalanca6s: React.FC = () => (
  <AbsoluteFill>
    {/* CENA 1 — Hook do Criador (globais 0-60, locais 0-59) */}
    <Sequence from={0} durationInFrames={60}>
      <PainelTecnico
        modo="tela_cheia_real"
        tema="escuro"
        largura={1080}
        altura={1920}
        duracaoCena={60}
        intensidadeCamera={1.15}
        videoRealSrc="pilotos/01_balanca/takes/01_gancho.mp4"
        videoRealLoopFrames={90}
        videoRealObjectPosition="center 30%"
        pilulaImpacto={{
          texto: 'ERRO SILENCIOSO',
          subtexto: 'VOCÊ ERRA TODO DIA NO OLHO',
          animacao: 'seco',
          variante: 'alerta',
          posicao: 'centro',
          inicio: 2,
          corDestaque: '#EF4444',
        }}
      />
    </Sequence>

    {/* CENA 2 — Virada Técnica em Split (globais 60-135, locais 0-74) */}
    <Sequence from={60} durationInFrames={75}>
      <PainelTecnico
        modo="split_padrao"
        tema="claro"
        largura={1080}
        altura={1920}
        duracaoCena={75}
        paddingTop={156}
        tamanhoTitulo={62}
        intensidadeCamera={1.2}
        rotuloBarra="RAIO-X"
        porcentagemInicio={15}
        porcentagemFim={85}
        objetoSrc="nova-direcao/balanca.png"
        videoRealSrc="pilotos/01_balanca/takes/03_prato_tara.mp4"
        videoRealLoopFrames={90}
        videoRealObjectPosition="center 45%"
        etiquetaReal="TESTE REAL • FUNÇÃO TARA"
        linhasTitulo={[
          {segmentos: [{texto: 'ZERO CHUTE'}]},
          {
            segmentos: [
              {texto: 'PRECISÃO'},
              {texto: 'EXATA 1G', destaque: 'verde'},
            ],
          },
        ]}
      >
        <BlocosEtapasAnimados
          tema="claro"
          largura={860}
          corAtiva="#10B981"
          etapas={[
            {texto: 'APOIA O PRATO', frameAtivacao: 6},
            {texto: 'TOCA TARA', frameAtivacao: 24},
            {texto: 'EXATO 1G', frameAtivacao: 42},
          ]}
        />
      </PainelTecnico>
    </Sequence>

    {/* CENA 3 — Respiro de Benefício Real (globais 135-180, locais 0-44) */}
    <Sequence from={135} durationInFrames={45}>
      <PainelTecnico
        modo="tela_cheia_real"
        tema="escuro"
        largura={1080}
        altura={1920}
        duracaoCena={45}
        intensidadeCamera={1.1}
        videoRealSrc="pilotos/01_balanca/takes/04_precisao.mp4"
        videoRealLoopFrames={90}
        videoRealObjectPosition="center 42%"
        pilulaImpacto={{
          texto: '1G DE PRECISÃO',
          subtexto: 'DO CHUTE PRA MEDIDA EXATA',
          animacao: 'respiro',
          variante: 'beneficio',
          posicao: 'inferior',
          inicio: 3,
          corDestaque: '#10B981',
        }}
      />
    </Sequence>
  </AbsoluteFill>
);
