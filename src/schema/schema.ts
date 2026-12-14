import { z } from 'zod';

// Meta no topo
export const MetaSchema = z.object({
  produto: z.string().min(1),
  motor: z.string().min(1),
  arquetipo: z.enum(['EDITORIAL_FASHION', 'DIRECT_UTILITY', 'TECH_SPEC']),
  fps: z.number().int().positive(),
  duracaoSegundos: z.number().positive(),
  /** Caminho opcional para timestamps de voz (JSON words[]). */
  timestampsPath: z.string().optional(),
});

// takeSegmento: arquivo e trecho
export const TakeSegmentoSchema = z.object({
  arquivo: z.string().min(1),
  inicioSeg: z.number().nonnegative(),
  duracaoSeg: z.number().positive(),
});

// assets opcional
export const AssetSchema = z.object({
  prompt: z.string().min(1),
  estado: z.string().min(1),
  arquivo: z.string().min(1),
});

// fonteDoDado estruturada
export const FonteDoDadoSchema = z.object({
  tipo: z.enum(['medicao', 'fornecedor', 'ficha_tecnica', 'avaliacoes', 'estimativa_propria']),
  descricao: z.string().min(10),
});

// Schemas de dados por widget (refletindo types.ts)
const ImpactoDuploDados = z.object({
  frasePrincipal: z.string(),
  pilula: z.string(),
  corPilula: z.enum(['alerta', 'primaria', 'solucao']).optional(),
});

const NumeroComBarraDados = z.object({
  prefixo: z.string().optional(),
  valorFinal: z.number(),
  sufixo: z.string().optional(),
  subtitulo: z.string(),
  etiquetaBarra: z.string().optional(),
  percentualBarra: z.number(),
});

const ListaBlurItem = z.object({
  numero: z.string(),
  texto: z.string(),
  detalhe: z.string().optional(),
});

const ListaBlurDados = z.object({
  titulo: z.string().optional(),
  itens: z.array(ListaBlurItem),
});

const ComparativoDuploDados = z.object({
  titulo: z.string().optional(),
  ruimTitulo: z.string(),
  ruimDetalhe: z.string(),
  bomTitulo: z.string(),
  bomDetalhe: z.string(),
});

const CadeiaAtravessadorDados = z.object({
  etapas: z.array(z.string()),
  intermediariosIndices: z.array(z.number()),
  destaqueFinal: z.string(),
});

const AncoraPrecoDados = z.object({
  titulo: z.string().optional(),
  precoAntigo: z.string(),
  precoAtual: z.string(),
  seloEconomia: z.string(),
});

const ChecklistAtritoDados = z.object({
  titulo: z.string(),
  itens: z.array(z.string()),
  viradaTexto: z.string(),
});

const FechamentoCTADados = z.object({
  frase: z.string(),
  pilula: z.string().optional(),
  subtexto: z.string().optional(),
});

const AlertaEditorialDados = z.object({
  etiqueta: z.string().optional(),
  tituloPrincipal: z.string(),
  seloPulsante: z.string(),
  corDestaque: z.enum(['alerta', 'primaria', 'solucao']).optional(),
});

const BarraQuebradaDados = z.object({
  numeroGigante: z.string(),
  etiquetaBarra: z.string(),
  subtitulo: z.string(),
  pontoQuebraFrac: z.number().optional(),
});

const OsciladorNivelDados = z.object({
  titulo: z.string(),
  rotuloCentro: z.string().optional(),
  subtitulo: z.string(),
  desvioLabel: z.string().optional(),
});

const CurvaBezierImpactoDados = z.object({
  etiquetaEixo: z.string().optional(),
  valorPico: z.string(),
  subtitulo: z.string(),
  linhaReferencia: z.string().optional(),
});

const GradeSemanalCarimboDados = z.object({
  titulo: z.string(),
  dias: z.array(z.string()),
  seloCarimbo: z.string(),
  carimboSegRel: z.number().optional(),
});

const ViradaProdutoDados = z.object({
  kicker: z.string(),
  tituloProduto: z.string(),
  subtitulo: z.string().optional(),
});

const MicroBeatItem = z.object({
  icone: z.enum(['erro', 'solucao']),
  texto: z.string(),
  detalhe: z.string().optional(),
  inicioSegRel: z.number(),
});

const MicroBeatsSequenciaDados = z.object({
  titulo: z.string().optional(),
  itens: z.array(MicroBeatItem),
});

const PrecisaoAnelDados = z.object({
  valorCentro: z.string(),
  etiqueta: z.string(),
  subtitulo: z.string(),
});

// Widgets numéricos (exigem fonteDoDado)
export const WIDGETS_NUMERICOS = new Set([
  'NumeroComBarra',
  'BarraQuebrada',
  'CurvaBezierImpacto',
  'OsciladorNivel',
  'GradeSemanalCarimbo',
  'PrecisaoAnel',
  'AncoraPreco',
  'MicroBeatsSequencia',
  'ComparativoDuplo',
  'CadeiaAtravessador',
  'ChecklistAtrito',
  'ListaBlur',
]);

// Discriminated union por widget
const CenaBase = z.object({
  id: z.string().min(1),
  valencia: z.enum(['negative', 'positive', 'neutral', 'highlight']),
  energia: z.enum(['tense', 'clinical', 'playful', 'punchy']),
  palavraGatilho: z.string().min(1),
  conclusao: z.string().refine(
    (s) => s.trim().split(/\s+/).length >= 2 && s.trim().split(/\s+/).length <= 3,
    { message: 'conclusao deve ter 2 a 3 palavras' }
  ),
  fonteDoDado: FonteDoDadoSchema.optional(),
  takeSegmento: TakeSegmentoSchema,
  assets: z.array(AssetSchema).optional(),
  /** Overlap em frames entre cenas (opcional, 0..30). */
  overlapFrames: z.number().int().min(0).max(30).optional(),
  /** Gatilho por palavra falada para sync (opcional). */
  gatilhoPalavra: z.string().min(1).optional(),
});

const CenaImpactoDuplo = CenaBase.extend({ widget: z.literal('ImpactoDuplo'), dados: ImpactoDuploDados });
const CenaNumeroComBarra = CenaBase.extend({ widget: z.literal('NumeroComBarra'), dados: NumeroComBarraDados });
const CenaListaBlur = CenaBase.extend({ widget: z.literal('ListaBlur'), dados: ListaBlurDados });
const CenaComparativoDuplo = CenaBase.extend({ widget: z.literal('ComparativoDuplo'), dados: ComparativoDuploDados });
const CenaCadeiaAtravessador = CenaBase.extend({ widget: z.literal('CadeiaAtravessador'), dados: CadeiaAtravessadorDados });
const CenaAncoraPreco = CenaBase.extend({ widget: z.literal('AncoraPreco'), dados: AncoraPrecoDados });
const CenaChecklistAtrito = CenaBase.extend({ widget: z.literal('ChecklistAtrito'), dados: ChecklistAtritoDados });
const CenaFechamentoCTA = CenaBase.extend({ widget: z.literal('FechamentoCTA'), dados: FechamentoCTADados });
const CenaAlertaEditorial = CenaBase.extend({ widget: z.literal('AlertaEditorial'), dados: AlertaEditorialDados });
const CenaBarraQuebrada = CenaBase.extend({ widget: z.literal('BarraQuebrada'), dados: BarraQuebradaDados });
const CenaOsciladorNivel = CenaBase.extend({ widget: z.literal('OsciladorNivel'), dados: OsciladorNivelDados });
const CenaCurvaBezierImpacto = CenaBase.extend({ widget: z.literal('CurvaBezierImpacto'), dados: CurvaBezierImpactoDados });
const CenaGradeSemanalCarimbo = CenaBase.extend({ widget: z.literal('GradeSemanalCarimbo'), dados: GradeSemanalCarimboDados });
const CenaViradaProduto = CenaBase.extend({ widget: z.literal('ViradaProduto'), dados: ViradaProdutoDados });
const CenaMicroBeatsSequencia = CenaBase.extend({ widget: z.literal('MicroBeatsSequencia'), dados: MicroBeatsSequenciaDados });
const CenaPrecisaoAnel = CenaBase.extend({ widget: z.literal('PrecisaoAnel'), dados: PrecisaoAnelDados });

export const CenaSchema = z.discriminatedUnion('widget', [
  CenaImpactoDuplo,
  CenaNumeroComBarra,
  CenaListaBlur,
  CenaComparativoDuplo,
  CenaCadeiaAtravessador,
  CenaAncoraPreco,
  CenaChecklistAtrito,
  CenaFechamentoCTA,
  CenaAlertaEditorial,
  CenaBarraQuebrada,
  CenaOsciladorNivel,
  CenaCurvaBezierImpacto,
  CenaGradeSemanalCarimbo,
  CenaViradaProduto,
  CenaMicroBeatsSequencia,
  CenaPrecisaoAnel,
]).superRefine((cena, ctx) => {
  const needsFonte = WIDGETS_NUMERICOS.has(cena.widget) || /R\$/.test(JSON.stringify(cena.dados));
  if (needsFonte && !cena.fonteDoDado) {
    ctx.addIssue({ code: 'custom', path: ['fonteDoDado'], message: 'fonteDoDado é obrigatório para widgets numéricos ou dados com R$' });
  }
});

// Contrato completo
export const ContratoSchema = z.object({
  meta: MetaSchema,
  cenas: z.array(CenaSchema).min(1),
});

export type Contrato = z.infer<typeof ContratoSchema>;
export type Cena = z.infer<typeof CenaSchema>;

// Validação com erro por cena (id) e campo
export function validarContrato(data: unknown): Contrato {
  const result = ContratoSchema.safeParse(data);
  if (!result.success) {
    const erros = result.error.issues.map((issue) => {
      // issue.path: [meta, fps] ou [cenas, 0, id] ou [cenas, 0, dados, valorFinal]
      if (issue.path[0] === 'meta') {
        return `meta > ${issue.path.slice(1).join('.')}: ${issue.message}`;
      }
      if (issue.path[0] === 'cenas') {
        const idx = issue.path[1] as number;
        // tenta recuperar id da cena do input original
        let cenaId = `cena[${idx}]`;
        if (typeof data === 'object' && data !== null && 'cenas' in data) {
          const cenas = (data as { cenas: unknown[] }).cenas;
          if (Array.isArray(cenas) && cenas[idx] && typeof cenas[idx] === 'object' && cenas[idx] !== null && 'id' in cenas[idx]) {
            cenaId = `'${(cenas[idx] as { id: unknown }).id}'`;
          }
        }
        const campo = issue.path.slice(2).join('.') || issue.path[0];
        return `cena ${cenaId} > ${campo}: ${issue.message}`;
      }
      return `${issue.path.join('.')}: ${issue.message}`;
    });
    throw new Error(`Validação falhou:\n${erros.join('\n')}`);
  }
  return result.data;
}
