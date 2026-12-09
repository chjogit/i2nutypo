import type { LyricLine } from "@/types/project";
import { alignText } from "./apply";
import type { AlignLine } from "./two-pass";

/** The lines the aligner places: main lines with text; overlapping ("&") lines follow their main line. */
export function alignLinesOf(lines: readonly LyricLine[]): AlignLine[] {
  const out: AlignLine[] = [];
  lines.forEach((line, i) => {
    if (line.overlap || line.words.length === 0) return;
    const { text } = alignText(line);
    if (text.trim()) out.push({ lineIdx: i, text, start: line.startTime });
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
