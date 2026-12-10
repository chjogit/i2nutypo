import type { AlignLanguage, AlignPrecision } from "./models";
import type { AlignLine, LineAlignment } from "./two-pass";

/** wav2vec2 hears 16 kHz mono. */
export const ALIGN_SAMPLE_RATE = 16000;

export type AlignRequest = {
  type: "align";
  language: AlignLanguage;
  precision: AlignPrecision;
  /** Whole song (or its separated vocals), mono 16 kHz. */
  audio: Float32Array;
  duration: number;
  lines: AlignLine[];
};

export type AlignResponse =
  | { type: "status"; status: "loading-model" | "aligning" }
  /** The GPU model could not start; the int8 CPU model is used instead. */
  | { type: "fallback"; reason: string }
  | { type: "load-progress"; progress: number }
  | { type: "align-progress"; progress: number }
  /** One result per requested line, in order; null where nothing was found. */
  | { type: "aligned"; lines: (LineAlignment | null)[] }
  | { type: "error"; message: string };
