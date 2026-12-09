// Forced alignment of known lyrics to a wav2vec2 CTC model's output, the
// step that makes WhisperX's word times exact. The model gives, for every
// 20 ms frame, how likely each character (or blank) is; the lyrics are
// already known, so the best path that spells them out in order is found
// with dynamic programming (Viterbi over a CTC trellis), and each character
// gets the frames it was sung over. Pure functions: no model, no audio here.

/** Seconds per output frame of a wav2vec2 model at 16 kHz (stride 320 samples). */
export const FRAME_SEC = 0.02;

/** A character of the lyrics the model can spell, with where it sits in the text. */
export interface AlignToken {
  /** Index in the model's vocabulary. */
  id: number;
  /** Position of the character in the line's text (code points). */
  charIndex: number;
}

/** Frames one character was sung over, end exclusive. */
export interface TokenSpan {
  charIndex: number;
  startFrame: number;
  endFrame: number;
  /** Highest probability of the character over its frames, 0..1. */
  score: number;
}

export interface AlignResult {
  spans: TokenSpan[];
  /** Mean of the spans' scores; how sure the alignment is. */
  score: number;
}

/**
 * Turns the line's text into vocabulary ids. Characters the model does not
 * know (spaces, punctuation, letters of another script) are skipped; they get
 * times from their neighbours later. When the vocabulary spells Hangul as
 * jamo instead of syllables, syllables are taken apart first.
 */
export function tokenizeForVocab(text: string, vocab: ReadonlyMap<string, number>): AlignToken[] {
  const chars = Array.from(text);
  const out: AlignToken[] = [];
  chars.forEach((ch, charIndex) => {
    const lower = ch.toLowerCase();
    const id = vocab.get(ch) ?? vocab.get(lower);
    if (id !== undefined) {
      out.push({ id, charIndex });
      return;
    }
    // Jamo vocabulary: one syllable becomes two or three tokens on the same character
    const parts = Array.from(ch.normalize("NFD"));
    if (parts.length > 1 && parts.every((p) => vocab.has(p))) {
      for (const p of parts) out.push({ id: vocab.get(p) as number, charIndex });
    }
  });
  return out;
}

/** Log-softmax of each frame's logits, in place-safe new array. */
export function logSoftmaxRows(logits: Float32Array, frames: number, vocabSize: number): Float32Array {
  const out = new Float32Array(frames * vocabSize);
  for (let t = 0; t < frames; t++) {
    const o = t * vocabSize;
    let max = -Infinity;
    for (let v = 0; v < vocabSize; v++) max = Math.max(max, logits[o + v]);
    let sum = 0;
    for (let v = 0; v < vocabSize; v++) sum += Math.exp(logits[o + v] - max);
    const lse = max + Math.log(sum);
    for (let v = 0; v < vocabSize; v++) out[o + v] = logits[o + v] - lse;
  }
  return out;
}

/**
 * Best path through the frames that spells `tokens` in order, with blanks
 * allowed anywhere (the trellis of torchaudio's forced-alignment recipe,
 * which WhisperX uses). Returns null when there are fewer frames than tokens.
 *
 * @param logProbs frames × vocabSize log-probabilities, row by row
 */
export function forcedAlign(
  logProbs: Float32Array,
  frames: number,
  vocabSize: number,
  tokens: readonly AlignToken[],
  blank: number,
): AlignResult | null {
  const n = tokens.length;
  if (n === 0 || frames < n) return null;
  const W = n + 1;
  // trellis[t][j]: best log-prob of having spelled the first j tokens after t frames;
  // how[t][j]: what frame t did on that path (0 blank, 1 token j held on, 2 token j started)
  const trellis = new Float64Array((frames + 1) * W).fill(-Infinity);
  const how = new Uint8Array(frames * W);
  trellis[0] = 0;
  const lp = (t: number, v: number) => logProbs[t * vocabSize + v];
  for (let t = 0; t < frames; t++) {
    const b = lp(t, blank);
    const row = t * W;
    const next = (t + 1) * W;
    // Leave enough frames for the tokens still to come
    const jMin = Math.max(0, n - (frames - t - 1));
    for (let j = jMin; j <= Math.min(n, t + 1); j++) {
      let best = trellis[row + j] + b;
      let choice = 0;
      if (j > 0) {
        const tok = lp(t, tokens[j - 1].id);
        const held = trellis[row + j] + tok;
        if (held > best) {
          best = held;
          choice = 1;
        }
        // A token repeated in the text needs a blank between (CTC collapses repeats)
        const sameAsPrev = j > 1 && tokens[j - 2].id === tokens[j - 1].id;
        const moved = trellis[row + j - 1] + tok;
        if (moved > best && !(sameAsPrev && how[(t - 1) * W + j - 1] !== 0 && t > 0)) {
          best = moved;
          choice = 2;
        }
      }
      trellis[next + j] = best;
      how[row + j] = choice;
    }
  }
  if (!Number.isFinite(trellis[frames * W + n])) return null;

  const first = new Int32Array(n).fill(-1);
  const last = new Int32Array(n).fill(-1);
  // Peak probability per token: a sung vowel is held for many frames whose
  // probabilities fall off, so the clearest frame says more than the mean
  const peak = new Float64Array(n);
  let j = n;
  for (let t = frames - 1; t >= 0; t--) {
    const c = how[t * W + j];
    if (c !== 0 && j > 0) {
      const k = j - 1;
      if (last[k] < 0) last[k] = t;
      first[k] = t;
      peak[k] = Math.max(peak[k], Math.exp(lp(t, tokens[k].id)));
    }
    if (c === 2) j--;
  }
  if (j !== 0) return null;

  const spans: TokenSpan[] = [];
  for (let k = 0; k < n; k++) {
    const charIndex = tokens[k].charIndex;
    const span = {
      charIndex,
      startFrame: first[k],
      endFrame: last[k] + 1,
      score: peak[k],
    };
    // Jamo of one syllable share one character: merge them
    const prev = spans[spans.length - 1];
    if (prev && prev.charIndex === charIndex) {
      prev.endFrame = span.endFrame;
      prev.score = Math.min(prev.score, span.score);
    } else spans.push(span);
  }
  const score = spans.reduce((a, s) => a + s.score, 0) / spans.length;
  return { spans, score };
}

/**
 * Start time in seconds of every character of the text, from the spans of
 * the characters the model knew. A character it skipped starts where the
 * next known one does (or where the last known one ended, at the end).
 *
 * @param offsetSec where the aligned audio starts in the song
 * @param frameSec length of one frame (audio cut into chunks gives slightly other than FRAME_SEC)
 */
export function charStartTimes(
  charCount: number,
  spans: readonly TokenSpan[],
  offsetSec: number,
  frameSec = FRAME_SEC,
): number[] | null {
  if (spans.length === 0) return null;
  const at = new Array<number | null>(charCount).fill(null);
  for (const s of spans) at[s.charIndex] = offsetSec + s.startFrame * frameSec;
  const end = offsetSec + spans[spans.length - 1].endFrame * frameSec;
  let next = end;
  for (let i = charCount - 1; i >= 0; i--) {
    const v = at[i];
    if (v === null) at[i] = next;
    else next = v;
  }
  return at.map((v) => Math.round((v as number) * 1000) / 1000);
}
