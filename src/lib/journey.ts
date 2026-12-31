import type { ModelValues } from '@/lib/models/stage';

export interface JourneyBox { left: number; top: number; width: number; height: number; x: number; y: number }

/** Where the reader is, and where the model may go. Pixels are measured from the corner of the canvas. */
export interface JourneyFrame {
  /** Beside the title. */
  rest: JourneyBox;
  /** Beside the steps. */
  bay: JourneyBox;
  /** The matching object in the photo that ends the sequence. */
  photo: { x: number; y: number; length: number } | null;
  /** 0 at the title, 1 once the steps are in place. */
  arrive: number;
  /** Position in the steps. 1.5 is halfway through the second one. */
  step: number;
  /** 0 at the end of the steps, 1 once the photo has taken over. */
  dock: number;
  /** The step in view, or -1. */
  active: number;
  /** Pixels scrolled since the sequence began. */
  scrolled: number;
}

export interface JourneyScene {
  direct(frame: JourneyFrame): void;
  setVisible(visible: boolean): void;
  /** Settings from controls on the page, for models that have them. */
  set?(values: ModelValues): void;
  turn?(yaw: number, pitch?: number): void;
  dispose(): void;
}

export type JourneySceneFactory = (
  canvas: HTMLCanvasElement,
  labels: (HTMLElement | null)[],
  onReady: () => void,
  onSlow: () => void,
  options: {
    /** Roll in from the side. */
    enter: boolean;
    overlay: HTMLElement;
    output: HTMLElement | null;
    values: ModelValues;
  },
) => JourneyScene;

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
export const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
/** Eased 0 to 1 as `value` passes between two points. */
export const ramp = (value: number, from: number, to: number) => {
  const t = clamp01((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};
