import type { LyricLine } from "@/types/project";
import { alignText } from "./apply";

// Which stretch of the song each line is aligned in. The model hears one line
// at a time, from a little before its current start to a little after the
// next line's, so a start that is off by up to PAD_BEFORE seconds is found.

/** Seconds heard before a line's current start. */
export const PAD_BEFORE = 1.5;
/** Seconds heard past the next line's start. */
export const PAD_AFTER = 0.5;
/** Longest stretch heard for one line; a held last note past it is cut. */
export const MAX_SEGMENT_SEC = 20;

export interface AlignSegment {
  lineIdx: number;
  text: string;
  /** Song seconds the segment covers. */
  start: number;
  end: number;
}

/** One segment per line with words; overlapping ("&") lines follow their main line and are skipped. */
export function planSegments(lines: readonly LyricLine[], duration: number): AlignSegment[] {
  const out: AlignSegment[] = [];
  lines.forEach((line, i) => {
    if (line.overlap || line.words.length === 0) return;
    const { text } = alignText(line);
    if (!text.trim()) return;
    let next = duration;
    for (let k = i + 1; k < lines.length; k++) {
      if (!lines[k].overlap && lines[k].startTime > line.startTime) {
        next = lines[k].startTime;
        break;
      }
    }
    const start = Math.max(0, line.startTime - PAD_BEFORE);
    const end = Math.min(duration, next + PAD_AFTER, start + MAX_SEGMENT_SEC);
    if (end - start > 0.2) out.push({ lineIdx: i, text, start, end });
  });
  return out;
}

/** Zero mean, unit variance, as the wav2vec2 feature extractor does (do_normalize). */
export function normalizeAudio(samples: Float32Array): Float32Array {
  const n = samples.length;
  if (n === 0) return new Float32Array(0);
  let mean = 0;
  for (let i = 0; i < n; i++) mean += samples[i];
  mean /= n;
  let variance = 0;
  for (let i = 0; i < n; i++) variance += (samples[i] - mean) ** 2;
  const scale = 1 / Math.sqrt(variance / n + 1e-7);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = (samples[i] - mean) * scale;
  return out;
}
