export * from './shared';
export * from './textoCinetico';
export * from './transicoes';
export * from './destaqueProduto';
export * from './PainelTecnico';
export * from './movimentos';

export type PresetCategoria =
  | 'texto_cinetico'
  | 'transicao'
  | 'destaque_produto';

export interface PresetCatalogEntry {
  nome: string;
  categoria: PresetCategoria;
  descricao: string;
}

export const PRESETS_CATALOG: readonly PresetCatalogEntry[] = [
  {
    nome: 'TextoMascaraSlide',
    categoria: 'texto_cinetico',
    descricao: 'Revelação de texto/bloco por máscara rígida direcional com saída antecipada.',
  },
  {
    nome: 'MancheteCaixaDestaque',
    categoria: 'texto_cinetico',
    descricao: 'Tipografia Anton gigante com caixa semântica de destaque e pílula open loop.',
  },
  {
    nome: 'CarimboImpacto',
    categoria: 'texto_cinetico',
    descricao: 'Carimbo/selo, número gigante ou texto riscado com mola seca e glow opcional.',
  },
  {
    nome: 'LegendaKaraokePalavra',
    categoria: 'texto_cinetico',
    descricao: 'Legenda cinética palavra a palavra guiada por timestamps reais e barra de bloco.',
  },
  {
    nome: 'TransicaoCortina5050',
    categoria: 'transicao',
    descricao: 'Abertura de tela cheia para 50/50 com cortina, flash ciano e divisória • RAIO-X.',
  },
  {
    nome: 'TransicaoScannerRaioX',
    categoria: 'transicao',
    descricao: 'Scanner • RAIO-X em tela cheia varrendo o produto e retornando ao palco 50/50.',
  },
  {
    nome: 'TransicaoVarreduraLuz',
    categoria: 'transicao',
    descricao: 'Feixe de luz inclinado para virada claro/escuro ou brilho periódico em vitrine.',
  },
  {
    nome: 'TransicaoDeslizeEditorial',
    categoria: 'transicao',
    descricao: 'Deslize direcional suave + crossfade e perspectiva 2.5D entre sub-cenas.',
  },
  {
    nome: 'ProdutoPalcoFlutuante',
    categoria: 'destaque_produto',
    descricao: 'PNG recortado com entrada (drop/squash/slide/scale), flutuação, sombra e halo.',
  },
  {
    nome: 'DestaqueCotasTecnicas',
    categoria: 'destaque_produto',
    descricao: 'Cotas técnicas horizontais/verticais animadas e anel giratório ao redor do produto.',
  },
  {
    nome: 'VitrineVidro3D',
    categoria: 'destaque_produto',
    descricao: 'Vitrine 3D translúcida (sem blur) com selos, chips satélites e varredura Raio-X.',
  },
  {
    nome: 'PulsoRadarDestaque',
    categoria: 'destaque_produto',
    descricao: 'Anéis concêntricos pulsantes determinísticos atrás de produto, selo ou gancho.',
  },
  {
    nome: 'IndicadorCarrinhoNativo',
    categoria: 'destaque_produto',
    descricao: 'Seta laranja animada no quadrante inferior esquerdo apontando ao carrinho TikTok Shop.',
  },
  {
    nome: 'PainelTecnico',
    categoria: 'destaque_produto',
    descricao: 'Painel técnico travado (claro/escuro) com FundoVivo 3D, mira giratória, títulos com paddingBottom seguro, UI animada em código, BotaoCarrinhoLaranja e barra RAIO-X contínua.',
  },
  {
    nome: 'FundoVivo',
    categoria: 'destaque_produto',
    descricao: 'Fundo vivo único (claro/escuro) com grid técnico em perspectiva e movimento suave de câmera 3D.',
  },
  {
    nome: 'CalendarioSemanalAnimado',
    categoria: 'destaque_produto',
    descricao: 'Calendário (S, T, Q, Q, S, D) em código com acendimento sequencial no tempo da locução e carimbo.',
  },
  {
    nome: 'BlocosEtapasAnimados',
    categoria: 'destaque_produto',
    descricao: 'Blocos/chips de etapas em código acendendo em sequência na locução.',
  },
  {
    nome: 'ChecklistAnimado',
    categoria: 'destaque_produto',
    descricao: 'Etiquetas de checklist (✓/✕) em código acendendo em sequência no tempo da fala.',
  },
  {
    nome: 'BotaoCarrinhoLaranja',
    categoria: 'destaque_produto',
    descricao: 'Botão CTA CARRINHO LARANJA ↓ em código com pulso contínuo de escala e varredura especular.',
  },
  {
    nome: 'CardFlutuante',
    categoria: 'destaque_produto',
    descricao: 'Cartão flutuante branco puro (#FFFFFF) com inclinação -1.5deg, borda 2px e spring firme para Prova/Resumo.',
  },
] as const;
