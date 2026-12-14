import React from 'react';
import {AbsoluteFill, Sequence, staticFile} from 'remotion';
import {
  PainelTecnico,
  CalendarioSemanalAnimado,
  BotaoCarrinhoLaranja,
} from '../presets/PainelTecnico';

// Teste-ponte 6s (180 frames @30fps, 1080x1920): 100% codigo deterministico.
// Cena 1 (0-90) = PainelTecnico claro + CalendarioSemanalAnimado.
// Cena 2 (90-180) = PainelTecnico escuro + BotaoCarrinhoLaranja.
const FontesLocal: React.FC = () => (
  <style>
    {`@font-face {font-family: 'Anton'; src: url('${staticFile('fonts/Anton.ttf')}') format('truetype'); font-weight: 400;}` +
      `@font-face {font-family: 'Anton'; src: url('${staticFile('fonts/Anton.ttf')}') format('truetype'); font-weight: 700;}` +
      `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-Regular.ttf')}') format('truetype'); font-weight: 400;}` +
      `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-SemiBold.ttf')}') format('truetype'); font-weight: 600;}` +
      `@font-face {font-family: 'Inter'; src: url('${staticFile('fonts/Inter-ExtraBold.ttf')}') format('truetype'); font-weight: 800;}`}
  </style>
);

export const TestePonte6s: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: '#080E16'}}>
      <FontesLocal />

      {/* CENA 1 — Dor / Conta nao fecha (globais 0-90, locais 0-89) */}
      <Sequence from={0} durationInFrames={90}>
        <PainelTecnico
          tema="claro"
          largura={1080}
          altura={1920}
          paddingTop={160}
          tamanhoTitulo={72}
          duracaoCena={90}
          rotuloBarra="RAIO-X"
          porcentagemInicio={0}
          porcentagemFim={50}
          linhasTitulo={[
            {segmentos: [{texto: 'NO FIM DA SEMANA'}]},
            {
              segmentos: [
                {texto: 'A CONTA'},
                {texto: 'NÃO FECHA', destaque: 'vermelho'},
              ],
            },
          ]}
        >
          <CalendarioSemanalAnimado tema="claro" largura={820} />
        </PainelTecnico>
      </Sequence>

      {/* CENA 2 — Virada / CTA (globais 90-180, locais 0-89) */}
      <Sequence from={90} durationInFrames={90}>
        <PainelTecnico
          tema="escuro"
          largura={1080}
          altura={1920}
          paddingTop={160}
          tamanhoTitulo={72}
          duracaoCena={90}
          rotuloBarra="RAIO-X"
          porcentagemInicio={50}
          porcentagemFim={100}
          linhasTitulo={[
            {segmentos: [{texto: 'CHEGA DE ERRAR'}]},
            {segmentos: [{texto: 'NO OLHÔMETRO'}]},
          ]}
        >
          <BotaoCarrinhoLaranja
            texto="CARRINHO LARANJA"
            seta="↓"
            inicio={4}
            cor="#FF6A00"
            tamanhoFonte={36}
            amplitudePulso={0.045}
          />
        </PainelTecnico>
      </Sequence>
    </AbsoluteFill>
  );
};
