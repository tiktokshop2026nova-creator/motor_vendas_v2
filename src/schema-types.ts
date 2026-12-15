/**
 * Schema tipado — MotorVendasV2, Script-Driven por JSON.
 * Apenas tipos e interfaces. JSX está em MotorVendasV2.tsx.
 */

export interface CalloutProps {
  dotX: number;
  dotY: number;
  labelX: number;
  labelY: number;
  line1: string;
  line2: string;
}

export interface SceneConfig {
  startFrame: number;
  durationInFrames: number;
  widget: string;
  valence: string;
  energy: number;
  props: Record<string, any>;
}

export interface MotorVendasV2Config {
  videoSrc: string;
  rulerLabel: string; // validation: proibir rótulo de transmissão em tempo real
  callout?: CalloutProps;
  scenes: SceneConfig[];
  durationSec?: number;
  fps?: number;
}

/** Valida se o rulerLabel contém termo proibido de transmissão em tempo real. */
export function validateRulerLabel(label: string): void {
  if (label.toUpperCase().includes('AO' + ' VIVO')) {
    throw new Error(
      'Ruler label proibido: termo de transmissão nao pode aparecer na regra. Use ANSI REAL ou TESTE PRATICO.',
    );
  }
}