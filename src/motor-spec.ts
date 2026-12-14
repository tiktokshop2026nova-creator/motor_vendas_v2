import type {ProdutoConfig, TimestampsFile, EventoSfxPorPalavra} from './types';

export type MotorArchetype =
  | 'EDITORIAL_FASHION'
  | 'DIRECT_UTILITY'
  | 'TECH_SPEC';

export interface MotorSpec extends ProdutoConfig {
  archetype?: MotorArchetype;
  videoSrc?: string;
  /** Flag: quando true, render usa takeArquivo por cena. Padrão false (visual idêntico). */
  usarTakesPorCena?: boolean;
  /** Caminho opcional para timestamps de voz (JSON words[] para sync palavra-frame). */
  timestampsPath?: string;
  /** Fase 2: ativa overlap, SFX por palavra e legenda karaoke. Padrão false (baseline intacto). */
  usarSincronizacaoFase2?: boolean;
  /** Timestamps de voz (objeto) para sync palavra-frame. Passar via import estático JSON. */
  timestamps?: TimestampsFile;
  /** Exibe legenda karaoke sincronizada por palavra. Padrão false. */
  mostrarLegendaKaraoke?: boolean;
  /** Eventos de SFX disparados por palavra falada. */
  eventosSfxPorPalavra?: EventoSfxPorPalavra[];
  /** Fase 3: cards 3D, barra linear sincronizada e transição espacial no overlap. Padrão false (baseline intacto). */
  estiloFase3?: boolean;
  /** Fase 4: Cena de Ouro — coreografia palavra-a-palavra no gancho 0–3,5s. Padrão false (baseline intacto). */
  ganchoOuroFase4?: boolean;
  /** Fase 4B: Palco Cinema 3D, janelas translúcidas, ondinha reativa e HUD. Padrão false (baseline intacto). */
  estiloCinema3D?: boolean;
}

export const DEFAULT_MOTOR_ARCHETYPE: MotorArchetype = 'DIRECT_UTILITY';

export const resolveMotorArchetype = (spec: MotorSpec): MotorArchetype =>
  spec.archetype ?? DEFAULT_MOTOR_ARCHETYPE;
