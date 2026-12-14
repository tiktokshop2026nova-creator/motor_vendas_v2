// Configuração única da abertura Nova Direção (0–2,5s).
// Textos provisórios e caminhos ficam aqui para troca rápida sem tocar no layout.
// SFX fisicos secos/adultos (V3, sintese deterministica sem reverb/sci-fi): public/nova-direcao/sfx_{baque_seco,clique_mecanico,ar_limpo}.mp3.
// Take placeholder reaproveitado: public/pilotos/01_balanca/takes/01_gancho.mp4.
// Objeto: PNG real recortado (scripts/recortar-branco.py, flood+decontaminacao) de Gemini_Generated_Image_h1ajs5h1ajs5h1aj.jpeg; teste 1-shot Nano Banana deu HTTP 429 (cota).
export const NOVA_DIRECAO_CONFIG = {
  fps: 30,
  width: 1080,
  height: 1920,
  durationInFrames: 76,
  corteY: 900,
  textos: {
    seloRegua: 'ANÁLISE REAL',
    numeroFinal: '-50%',
    numeroSequencia: ['-12%', '-38%', '-07%', '-91%', '-24%', '-63%', '-31%', '-50%'],
    objetoDisplay: '0.00 kg',
    objetoRotulo: 'PRECISÃO DIGITAL',
  },
  objetoSrc: 'nova-direcao/balanca.png',
  takePlaceholderSrc: 'pilotos/01_balanca/takes/01_gancho.mp4',
  sfx: {
    impacto: 'nova-direcao/sfx_baque_seco.mp3',
    trava: 'nova-direcao/sfx_clique_mecanico.mp3',
    corte: 'nova-direcao/sfx_ar_limpo.mp3',
  },
  marcos: {
    impactoFrame: 9,
    travaFrame: 48,
    corteFrame: 60,
  },
  cores: {
    fundoEscuro: '#050914',
    azul: '#1D4EFF',
    verdeClaro: '#00B84C',
    verdeRegua: '#00E660',
    alerta: '#E11D48',
    neutro: '#F59E0B',
    painelBranco: '#F8FAFC',
    tinta: '#0F172A',
  },
} as const;
