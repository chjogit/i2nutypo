import type { AlignLanguage } from "./models";

/** wav2vec2 hears 16 kHz mono. */
export const ALIGN_SAMPLE_RATE = 16000;

export type AlignRequest = {
  type: "align";
  language: AlignLanguage;
  /** Whole song (or its separated vocals), mono 16 kHz. */
  audio: Float32Array;
  segments: { lineIdx: number; text: string; start: number; end: number }[];
};

export type AlignLineResult =
  { lineIdx: number; charTimes: number[]; score: number } | { lineIdx: number; failed: true };

export type AlignResponse =
  | { type: "status"; status: "loading-model" | "aligning" }
  | { type: "load-progress"; progress: number }
  | { type: "align-progress"; progress: number }
  | { type: "aligned"; lines: AlignLineResult[] }
  | { type: "error"; message: string };
