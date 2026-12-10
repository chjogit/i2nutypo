import type { LyricLine } from "@/types/project";
import { lineEnds } from "@/lib/lyrics/parse";
import { sanitizeTiming } from "@/lib/lyrics/line-options";

// Turns forced-alignment results into new line starts and per-character
// detail timing (";t=" shares), the same form the detail timeline writes.

/**
 * Below this mean peak character probability a line's own (pass 1)
 * alignment is not trusted and the line keeps its times. Sung lines that are
 * right measured 30~42% with the Korean model on one song, wrong ones 0~25%.
 */
export const MIN_ALIGN_SCORE = 0.3;
/**
 * The bar for a line placed in pass 2, between sure lines: it can only land
 * between them, so a lower score still beats the even guess it replaces.
 */
export const MIN_PASS2_SCORE = 0.15;
/**
 * A line speech recognition confirmed takes the character timing at any
 * score when the alignment puts its start within this many seconds of the
 * confirmed one: two methods agreeing says more than the model's own
 * confidence, which stays at 7~43% on sung lines.
 */
export const AGREE_SEC = 1;
/** Below this the alignment found nothing at all, agreement or not. */
export const MIN_AGREE_SCORE = 0.05;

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
export type LineAlignResult = { charTimes: number[]; score: number; pass?: 1 | 2 } | null;

/** Why a line took the alignment or kept its times. */
export type AlignOutcome = "applied" | "agreed" | "low" | "order" | "none" | "overlap";

export interface AlignPlan {
  startTimes: number[];
  /** Detail timing per line; undefined keeps the line's own. */
  timings: (number[] | undefined)[];
  /** Lines that took the alignment. */
  aligned: number;
  /** Mean score of the lines that were aligned at all. */
  meanScore: number;
  outcomes: AlignOutcome[];
}

/**
 * New starts and character timing from the alignment. A line takes it when
 * its score is high enough and its start stays between the lines around it;
 * overlapping ("&") lines and lines that miss keep their times.
 */
export function planAlignment(
  lines: readonly LyricLine[],
  results: readonly LineAlignResult[],
  duration: number,
  minScore = MIN_ALIGN_SCORE,
  /** Lines speech recognition confirmed at their current start. */
  confirmed?: ReadonlySet<number> | null,
): AlignPlan {
  const startTimes = lines.map((l) => l.startTime);
  const marksAt: (number[] | null)[] = lines.map(() => null);
  let prev = -Infinity;
  let aligned = 0;
  let scoreSum = 0;
  let scored = 0;
  const outcomes: AlignOutcome[] = lines.map(() => "none");
  lines.forEach((line, i) => {
    const r = results[i];
    if (r) {
      scoreSum += r.score;
      scored++;
    }
    if (line.overlap) {
      outcomes[i] = "overlap";
      return;
    }
    const { marks } = alignText(line);
    const bar = r?.pass === 2 ? Math.min(minScore, MIN_PASS2_SCORE) : minScore;
    const fits = r && marks.length > 0 && marks.every((m) => m < r.charTimes.length);
    const first = fits ? r.charTimes[marks[0]] : null;
    const agrees =
      fits &&
      first !== null &&
      Boolean(confirmed?.has(i)) &&
      r.score >= MIN_AGREE_SCORE &&
      Math.abs(first - line.startTime) <= AGREE_SEC;
    const ok = fits && (r.score >= bar || agrees);
    const start = ok ? first : null;
    if (ok && start !== null && start > prev + 0.05 && start < duration) {
      startTimes[i] = Math.round(start * 100) / 100;
      marksAt[i] = marks.map((m) => r.charTimes[m]);
      aligned++;
      outcomes[i] = r.score >= bar ? "applied" : "agreed";
    } else if (r) outcomes[i] = r.score < bar && !agrees ? "low" : "order";
    prev = startTimes[i];
  });
  // A line moved past the next one (which kept its time) would swap their order: undo it, until all are in order
  const main = lines.map((l, i) => i).filter((i) => !lines[i].overlap);
  for (let guard = 0; guard < main.length; guard++) {
    const k = main.findIndex((i, n) => {
      if (outcomes[i] !== "applied" && outcomes[i] !== "agreed") return false;
      const before = n > 0 ? startTimes[main[n - 1]] : -Infinity;
      const after = n + 1 < main.length ? startTimes[main[n + 1]] : Infinity;
      return !(startTimes[i] > before + 0.05 && startTimes[i] < after - 0.05);
    });
    if (k < 0) break;
    const i = main[k];
    startTimes[i] = lines[i].startTime;
    marksAt[i] = null;
    outcomes[i] = "order";
    aligned--;
  }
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
  return { startTimes, timings, aligned, meanScore: scored ? scoreSum / scored : 0, outcomes };
}
