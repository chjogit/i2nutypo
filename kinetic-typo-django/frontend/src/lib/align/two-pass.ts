import { charStartTimes, forcedAlign, tokenizeForVocab } from "./ctc-align";

// Two passes over the lyrics, the way WhisperX aligns a transcript:
// 1. each line on its own, around where it is now;
// 2. the other lines, together, between the sure lines around them
//    (anchors): the lines speech recognition confirmed when that is known,
//    else the lines pass 1 was sure of. Alignment only places known text, so a stretch
//    the recognizer filled with credits or "음 음 음" gets its lines back.

/** A line to align: its text as the model spells it, and where it starts now. */
export interface AlignLine {
  lineIdx: number;
  text: string;
  start: number;
  /** Speech recognition already confirmed this start (90%+ of its sounds heard there): it anchors pass 2. */
  sure?: boolean;
}

/** Frame log-probabilities for a stretch of the song. */
export interface Emissions {
  logProbs: Float32Array;
  frames: number;
  vocabSize: number;
  /** Song seconds the first frame starts at, and the length of one frame. */
  startSec: number;
  frameSec: number;
}

export type EmitFn = (startSec: number, endSec: number) => Promise<Emissions | null>;

export interface LineAlignment {
  lineIdx: number;
  /** Song seconds each character starts at. */
  charTimes: number[];
  /** Where the last character found ends. */
  endSec: number;
  /** Mean peak probability of the characters found, 0..1. */
  score: number;
  pass: 1 | 2;
  /** The stretch of the song the line was aligned in, and how many lines shared it. */
  from: number;
  to: number;
  together: number;
}

/** Seconds heard before a line's current start in pass 1. */
export const PAD_BEFORE = 1.5;
/** Seconds heard past the next line's start in pass 1. */
export const PAD_AFTER = 0.5;
/** Longest stretch for one line in pass 1; a held last note past it is cut. */
export const MAX_SEGMENT_SEC = 20;
/** Pass 1 lines this sure (and in order) hold their place in pass 2; sung lines rarely pass 45%. */
export const ANCHOR_SCORE = 0.3;
/** Longest stretch pass 2 aligns at once (a whole late half of a song with no sure line). */
export const MAX_GAP_SEC = 240;

/** Aligns several lines' text in one stretch; per line, or null where none of its characters were found. */
export async function alignStretch(
  pieces: readonly AlignLine[],
  from: number,
  to: number,
  vocab: ReadonlyMap<string, number>,
  blank: number,
  emit: EmitFn,
  pass: 1 | 2,
): Promise<(LineAlignment | null)[]> {
  const none = pieces.map(() => null);
  const ranges: [number, number][] = [];
  let text = "";
  for (const p of pieces) {
    if (text) text += " ";
    const at = Array.from(text).length;
    text += p.text;
    ranges.push([at, Array.from(text).length]);
  }
  const tokens = tokenizeForVocab(text, vocab);
  if (tokens.length === 0 || to - from < 0.2) return none;
  const em = await emit(from, to);
  if (!em) return none;
  const aligned = forcedAlign(em.logProbs, em.frames, em.vocabSize, tokens, blank);
  if (!aligned) return none;
  const times = charStartTimes(Array.from(text).length, aligned.spans, em.startSec, em.frameSec);
  if (!times) return none;
  return pieces.map((p, k) => {
    const [a, b] = ranges[k];
    const spans = aligned.spans.filter((s) => s.charIndex >= a && s.charIndex < b);
    if (spans.length === 0) return null;
    return {
      lineIdx: p.lineIdx,
      charTimes: times.slice(a, b),
      endSec: em.startSec + spans[spans.length - 1].endFrame * em.frameSec,
      score: spans.reduce((sum, s) => sum + s.score, 0) / spans.length,
      pass,
      from,
      to,
      together: pieces.length,
    };
  });
}

/** Pass 1 stretch for each line: a little before its start to a little past the next line's. */
export function lineStretch(lines: readonly AlignLine[], i: number, duration: number): [number, number] {
  const line = lines[i];
  let next = duration;
  for (let k = i + 1; k < lines.length; k++) {
    if (lines[k].start > line.start) {
      next = lines[k].start;
      break;
    }
  }
  const from = Math.max(0, line.start - PAD_BEFORE);
  return [from, Math.min(duration, next + PAD_AFTER, from + MAX_SEGMENT_SEC)];
}

/** Indices of pass 1 results sure enough, and in time order, to hold their place. */
export function pickAnchors(results: readonly (LineAlignment | null)[]): boolean[] {
  const out = results.map(() => false);
  let last = -Infinity;
  results.forEach((r, i) => {
    if (r && r.score >= ANCHOR_SCORE && r.charTimes[0] > last + 0.05) {
      out[i] = true;
      last = r.charTimes[0];
    }
  });
  return out;
}

/**
 * Where an anchor line is sung: its pass 1 alignment when that stayed near
 * the line's start, else from its start for about a quarter second a character.
 */
export function anchorBounds(line: AlignLine, r: LineAlignment | null, nextStart: number): [number, number] {
  if (r && Math.abs(r.charTimes[0] - line.start) <= PAD_BEFORE) return [r.charTimes[0], r.endSec];
  const guess = line.start + 0.25 * Array.from(line.text.replace(/\s/g, "")).length;
  return [line.start, Math.max(line.start, Math.min(guess, nextStart))];
}

/**
 * Both passes. Lines are the main (non-overlapping) lines in order. Returns
 * one result per line, the better of the two passes.
 */
export async function alignLines(
  lines: readonly AlignLine[],
  duration: number,
  vocab: ReadonlyMap<string, number>,
  blank: number,
  emit: EmitFn,
  onProgress?: (share: number) => void,
): Promise<(LineAlignment | null)[]> {
  const results: (LineAlignment | null)[] = [];
  for (let i = 0; i < lines.length; i++) {
    const [from, to] = lineStretch(lines, i, duration);
    const [r] = await alignStretch([lines[i]], from, to, vocab, blank, emit, 1);
    results.push(r);
    onProgress?.(((i + 1) / lines.length) * 0.6);
  }
  // Lines speech recognition confirmed anchor pass 2 when known; otherwise the sure pass 1 lines do
  const known = lines.some((l) => l.sure !== undefined);
  const anchors = known ? lines.map((l) => Boolean(l.sure)) : pickAnchors(results);
  const bounds = lines.map((l, i): [number, number] => {
    const r = results[i];
    if (known) return anchorBounds(l, r, lines[i + 1]?.start ?? duration);
    return r ? [r.charTimes[0], r.endSec] : [l.start, l.start];
  });
  // Runs of lines between anchors
  const runs: [number, number][] = [];
  for (let i = 0; i < lines.length; i++) {
    if (anchors[i]) continue;
    const a = i;
    while (i + 1 < lines.length && !anchors[i + 1]) i++;
    runs.push([a, i]);
  }
  for (const [k, [a, b]] of runs.entries()) {
    const from = a > 0 ? bounds[a - 1][1] : 0;
    const to = b + 1 < lines.length ? bounds[b + 1][0] : duration;
    if (to - from <= MAX_GAP_SEC && to - from > 0.3 * (b - a + 1)) {
      const found = await alignStretch(lines.slice(a, b + 1), from, to, vocab, blank, emit, 2);
      found.forEach((r, j) => {
        const old = results[a + j];
        if (r && (!old || r.score > old.score)) results[a + j] = r;
      });
    }
    onProgress?.(0.6 + ((k + 1) / runs.length) * 0.4);
  }
  onProgress?.(1);
  return results;
}
