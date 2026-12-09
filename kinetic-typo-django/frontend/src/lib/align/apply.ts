import type { LyricLine } from "@/types/project";
import { lineEnds } from "@/lib/lyrics/parse";
import { sanitizeTiming } from "@/lib/lyrics/line-options";

// Turns forced-alignment results into new line starts and per-character
// detail timing (";t=" shares), the same form the detail timeline writes.

/** Below this mean character probability a line's alignment is not trusted and the line keeps its times. */
export const MIN_ALIGN_SCORE = 0.25;

/** What the model is asked to spell for a line, and which character of it each timing mark is. */
export function alignText(line: Pick<LyricLine, "words">): { text: string; marks: number[] } {
  let text = "";
  const marks: number[] = [];
  line.words.forEach((w, i) => {
    if (i > 0) text += " ";
    for (const ch of Array.from(w.text)) {
      marks.push(Array.from(text).length);
      text += ch;
    }
  });
  return { text, marks };
}

/** Per line: each character's start in song seconds (null where the line was not aligned) and how sure. */
export type LineAlignResult = { charTimes: number[]; score: number } | null;

export interface AlignPlan {
  startTimes: number[];
  /** Detail timing per line; undefined keeps the line's own. */
  timings: (number[] | undefined)[];
  /** Lines that took the alignment. */
  aligned: number;
  /** Mean score of the lines that were aligned at all. */
  meanScore: number;
}

/**
 * New starts and character timing from the alignment. A line takes it when
 * its score is high enough and its start stays after the line before;
 * overlapping ("&") lines and lines that miss keep their times.
 */
export function planAlignment(
  lines: readonly LyricLine[],
  results: readonly LineAlignResult[],
  duration: number,
  minScore = MIN_ALIGN_SCORE,
): AlignPlan {
  const startTimes = lines.map((l) => l.startTime);
  const marksAt: (number[] | null)[] = lines.map(() => null);
  let prev = -Infinity;
  let aligned = 0;
  let scoreSum = 0;
  let scored = 0;
  lines.forEach((line, i) => {
    const r = results[i];
    if (r) {
      scoreSum += r.score;
      scored++;
    }
    if (line.overlap) return;
    const { marks } = alignText(line);
    const ok = r && r.score >= minScore && marks.length > 0 && marks.every((m) => m < r.charTimes.length);
    const start = ok ? r.charTimes[marks[0]] : null;
    if (ok && start !== null && start > prev + 0.05 && start < duration) {
      startTimes[i] = Math.round(start * 100) / 100;
      marksAt[i] = marks.map((m) => r.charTimes[m]);
      aligned++;
    }
    prev = startTimes[i];
  });
  const ends = lineEnds(
    lines.map((l, i) => ({ startTime: startTimes[i], endTime: null, overlap: l.overlap })),
    duration,
  );
  const timings = lines.map((_, i) => {
    const marks = marksAt[i];
    if (!marks) return undefined;
    const span = Math.max(0.01, ends[i] - startTimes[i]);
    return sanitizeTiming(marks.map((t) => Math.round(((t - startTimes[i]) / span) * 1000) / 1000));
  });
  return { startTimes, timings, aligned, meanScore: scored ? scoreSum / scored : 0 };
}
