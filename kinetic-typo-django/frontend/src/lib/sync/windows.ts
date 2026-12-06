import type { TranscriptChunk } from "./align";

// The worker cuts the song into its own fixed windows and transcribes each
// one on its own, instead of letting the pipeline chunk and stitch long audio.
// Each window's times are relative to its own start, so adding the window's
// offset is exact; a long interlude can no longer shift everything after it.

/** Whisper hears 30 s at a time. */
export const WINDOW_SEC = 30;
/** Neighbouring windows overlap so a word cut at one edge is heard whole in the other. */
export const OVERLAP_SEC = 4;
/** RMS under this is silence; such windows are skipped (Whisper invents text in silence). */
const SILENCE_RMS = 0.003;

export interface AudioWindow {
  /** Window span in song seconds. */
  start: number;
  end: number;
  /** Words whose middle falls in [keepFrom, keepTo) belong to this window. */
  keepFrom: number;
  keepTo: number;
}

export function planWindows(durationSec: number): AudioWindow[] {
  const step = WINDOW_SEC - OVERLAP_SEC;
  const windows: AudioWindow[] = [];
  for (let start = 0; start < durationSec; start += step) {
    const end = Math.min(durationSec, start + WINDOW_SEC);
    windows.push({ start, end, keepFrom: start === 0 ? 0 : start + OVERLAP_SEC / 2, keepTo: end });
    if (end >= durationSec) break;
  }
  // Each overlap is split down the middle between its two windows
  for (let i = 0; i < windows.length - 1; i++) windows[i].keepTo = windows[i + 1].keepFrom;
  windows[windows.length - 1].keepTo = Infinity;
  return windows;
}

/** Moves a window's chunks to song time and keeps the ones that belong to it. */
export function placeWindowChunks(relative: readonly TranscriptChunk[], w: AudioWindow): TranscriptChunk[] {
  return relative
    .map((c) => ({ text: c.text, start: c.start + w.start, end: Math.min(c.end, w.end - w.start) + w.start }))
    .filter((c) => {
      const mid = (c.start + c.end) / 2;
      return mid >= w.keepFrom && mid < w.keepTo;
    });
}

/**
 * Whisper often stops early in a sung window: it writes the first phrase or
 * two, decides the rest is music and ends, and the lines after that are never
 * heard. Like Whisper's own long-form decoding, the rest of the window is
 * then decoded again from where the text stopped. Unheard audio shorter than
 * this is left alone.
 */
export const RESUME_GAP_SEC = 4;
/** Mix audio heard before an unheard stretch, so Whisper hears the music lead into the singing. */
export const MIX_LEAD_SEC = 9;
/** A window that yields no text at all is tried again this much later (past an intro or a shout). */
export const EMPTY_STEP_SEC = 8;
/** Fewer good words than this before a loop: the plain retry starts the window over. */
const MIN_GOOD_WORDS = 3;
/** Decoding passes per window, the first included. */
export const MAX_WINDOW_PASSES = 4;
/** The resumed pass starts this much before the last word's end, so a clipped word is heard again. */
const RESUME_BACK_SEC = 0.3;

/**
 * Where to decode a window again, in song seconds, after a pass that started
 * at `from` and gave `heard` (song time); null when the pass reached the end
 * of the part of the window that is kept.
 */
export function resumePoint(heard: readonly TranscriptChunk[], from: number, w: AudioWindow): number | null {
  const until = Number.isFinite(w.keepTo) ? Math.min(w.keepTo, w.end) : w.end;
  const lastEnd = heard.reduce((t, c) => Math.max(t, c.end), -Infinity);
  const next = Number.isFinite(lastEnd)
    ? Math.max(from + 1, lastEnd - RESUME_BACK_SEC)
    : from + EMPTY_STEP_SEC;
  if (until - Math.max(next, Number.isFinite(lastEnd) ? lastEnd : next) < RESUME_GAP_SEC) return null;
  return next;
}

/** Repeats in a row that mark a decoding loop: one word, or a run of 2 to 8 words. */
const LOOP_WORD_REPEATS = 4;
const LOOP_RUN_REPEATS = 3;
const LOOP_MAX_RUN = 8;

const loopKey = (c: TranscriptChunk) => c.text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

/**
 * Where a decoding loop starts: the index of the first repeat of a word or a
 * run of words that comes back LOOP_*_REPEATS times in a row, or -1. With the
 * lyric bias pushing whole lyric phrases, Whisper can fall into writing one
 * phrase over and over to the end of the window; the copies are dropped later
 * (cleanTranscript), and everything sung after the loop started was lost.
 */
export function loopStart(chunks: readonly TranscriptChunk[]): number {
  const keys = chunks.map(loopKey);
  for (let i = 0; i < keys.length; i++) {
    for (let len = 1; len <= LOOP_MAX_RUN; len++) {
      const need = len === 1 ? LOOP_WORD_REPEATS : LOOP_RUN_REPEATS;
      if (i + need * len > keys.length) break;
      const run = keys.slice(i, i + len).join(" ");
      if (!run) continue;
      let reps = 1;
      while (reps < need && keys.slice(i + reps * len, i + (reps + 1) * len).join(" ") === run) reps++;
      if (reps >= need) return i + len;
    }
  }
  return -1;
}

/**
 * Decodes one window, resuming where the text stopped (see resumePoint).
 * `decode(from, to, plain)` returns text in song time (`plain`: without the
 * lyric bias, tried after a pass that wrote nothing or fell into a loop, see
 * loopStart); a word heard again at a seam is kept once.
 */
export interface PassLog {
  from: number;
  plain: boolean;
  /** Decoded with segment timestamps, split into words (see splitSegmentWords). */
  segments?: boolean;
  /** Listened to the original mix instead of the separated vocals. */
  mix?: boolean;
  /** A few of the words written, with their times, when none could be kept. */
  sample?: string;
  /** Words written, before a loop was cut. */
  written: number;
  /** Index where a loop was cut, or -1. */
  loop: number;
  /** Span of the words kept from this pass, in song time. */
  first: number | null;
  last: number | null;
}

/** How a decoding pass listens. */
export interface DecodeOptions {
  /** Without the lyric bias. */
  plain: boolean;
  /** Segment timestamps, split into words (see splitSegmentWords). */
  segments?: boolean;
  /** The original mix instead of the separated vocals. */
  mix?: boolean;
}

export async function decodeWindow(
  w: AudioWindow,
  decode: (from: number, to: number, opts: DecodeOptions) => Promise<TranscriptChunk[]>,
  log?: PassLog[],
  hasMix = false,
): Promise<TranscriptChunk[]> {
  const sampleOf = (all: readonly TranscriptChunk[]) =>
    all
      .slice(0, 3)
      .map((c) => `${c.text.trim()}@${clock(c.start)}`)
      .join(" ");

  /** One decoding pass over [from, end): loops cut, words timed outside the audio dropped. */
  const pass = async (from: number, end: number, opts: DecodeOptions) => {
    const all = await decode(from, end, opts);
    const loop = loopStart(all);
    // A word timed outside the audio it came from (a loop's first word is put at the clip's end) was not heard
    const got = (loop >= 0 ? all.slice(0, loop) : all).filter(
      (c) => c.start >= from - 0.05 && c.start < end - 0.05 && c.end >= c.start,
    );
    log?.push({
      from,
      plain: opts.plain,
      ...(opts.segments ? { segments: true } : {}),
      ...(opts.mix ? { mix: true } : {}),
      ...(got.length === 0 && all.length > 0 ? { sample: sampleOf(all) } : {}),
      written: all.length,
      loop,
      first: got.length ? got[0].start : null,
      last: got.length ? got[got.length - 1].end : null,
    });
    return { got, loop };
  };

  /** Word-timed passes over a span, resuming where the text stops (see resumePoint). */
  const listen = async (span: AudioWindow, mix: boolean) => {
    const heard: TranscriptChunk[] = [];
    let from = span.start;
    let heardUntil = -Infinity;
    let plain = false;
    for (let n = 0; n < MAX_WINDOW_PASSES && from < span.end; n++) {
      const { got, loop } = await pass(from, span.end, { plain, mix });
      heard.push(...got.filter((c) => (c.start + c.end) / 2 >= heardUntil));
      for (const c of got) heardUntil = Math.max(heardUntil, c.end);
      const failed = got.length === 0 || loop >= 0;
      if (failed && !plain) {
        // The lyric bias can tip Whisper into a loop from its first word; the span is then
        // decoded again without it, from where the good words end, or from the same start
        plain = true;
        const next = got.length >= MIN_GOOD_WORDS ? resumePoint(got, from, span) : from;
        if (next === null) break;
        from = next;
        continue;
      }
      plain = failed;
      const next = resumePoint(got, from, span);
      if (next === null) break;
      from = next;
    }
    return heard;
  };

  const heard = await listen(w, false);
  if (!hasMix) {
    if (heard.length === 0) {
      // Word timing can fail on a whole window (every word timed outside it) while the
      // text is right; segment timing, split into words, still places the lines
      const { got } = await pass(w.start, w.end, { plain: true, segments: true });
      heard.push(...got);
    }
    return heard;
  }
  // Separation can leave a stretch Whisper takes for no speech (it writes stock phrases timed
  // past the clip). The mix is heard fine there only when the clip starts a few seconds before
  // the singing, as the fixed windows of a run without separation do; a clip that starts right
  // at a sung entrance fails in the mix too. So an unheard stretch is listened to again in the
  // mix from MIX_LEAD_SEC before it, and only the words inside the stretch are kept.
  const fromMix = async (gapFrom: number, gapTo: number) => {
    const lead = Math.max(0, gapFrom - MIX_LEAD_SEC);
    const end = Math.min(w.end, gapTo + EDGE_SEC, lead + WINDOW_SEC);
    if (end - gapFrom < 1) return [];
    const inGap = (c: TranscriptChunk) => {
      const mid = (c.start + c.end) / 2;
      return mid >= gapFrom && mid < gapTo;
    };
    const span: AudioWindow = { start: lead, end, keepFrom: gapFrom, keepTo: gapTo };
    const words = (await listen(span, true)).filter(inGap);
    if (words.length > 0) return words;
    // Segment timing, split into words, when every word was timed outside the clip
    const { got } = await pass(lead, end, { plain: true, segments: true, mix: true });
    return got.filter(inGap);
  };
  const firstHeard = heard.length ? heard[0].start : w.end;
  if (firstHeard - w.start >= RESUME_GAP_SEC) heard.unshift(...(await fromMix(w.start, firstHeard)));
  const lastHeard = heard.length ? heard[heard.length - 1].end : w.start;
  if (w.end - lastHeard >= RESUME_GAP_SEC + EDGE_SEC) heard.push(...(await fromMix(lastHeard, w.end)));
  return heard;
}

/**
 * Splits segment-timed text into words spread over the segment by length,
 * so it reads like word-timed output (cleanTranscript would otherwise take a
 * whole segment for one stretched word).
 */
export function splitSegmentWords(segments: readonly TranscriptChunk[]): TranscriptChunk[] {
  const out: TranscriptChunk[] = [];
  for (const s of segments) {
    const parts = s.text.split(/\s+/).filter(Boolean);
    if (parts.length === 0) continue;
    const total = parts.reduce((n, p) => n + Math.max(1, p.length), 0);
    const span = Math.max(0, s.end - s.start);
    let at = s.start;
    for (const p of parts) {
      const end = at + (span * Math.max(1, p.length)) / total;
      out.push({ text: ` ${p}`, start: at, end });
      at = end;
    }
  }
  return out;
}

export function isSilent(samples: Float32Array): boolean {
  let sum = 0;
  for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i];
  return Math.sqrt(sum / Math.max(1, samples.length)) < SILENCE_RMS;
}

// With the vocals separated out, quiet means nobody is singing, so windows can
// follow the singing: silence is skipped, and each window ends at the quietest
// moment of its last stretch instead of a fixed point that may cut a word.

const FRAME_SEC = 0.02;
/** A frame is voiced above this share of the song's loud level (95th percentile of frame levels). */
const VOICED_SHARE = 0.08;
const MIN_VOICED_RMS = 0.002;
/** Windows end at the quietest point in this range after their start. */
const MIN_WINDOW_SEC = 18;
const MAX_KEEP_SEC = WINDOW_SEC - 1;
/** Heard audio around the kept span, so words at the edges are heard whole. */
const EDGE_SEC = 0.5;
/** Silence shorter than this is not skipped. */
const SKIP_GAP_SEC = 2;
const SMOOTH_FRAMES = 15;

function frameLevels(samples: Float32Array, sampleRate: number): Float32Array {
  const size = Math.round(FRAME_SEC * sampleRate);
  const levels = new Float32Array(Math.ceil(samples.length / size));
  for (let f = 0; f < levels.length; f++) {
    let sum = 0;
    const end = Math.min(samples.length, (f + 1) * size);
    for (let i = f * size; i < end; i++) sum += samples[i] * samples[i];
    levels[f] = Math.sqrt(sum / Math.max(1, end - f * size));
  }
  return levels;
}

/** Windows over the stretches where the (separated) vocals are heard. */
export function planVoicedWindows(samples: Float32Array, sampleRate: number): AudioWindow[] {
  const duration = samples.length / sampleRate;
  const levels = frameLevels(samples, sampleRate);
  if (levels.length === 0) return [];
  const sorted = Float32Array.from(levels).sort();
  const loud = sorted[Math.floor(0.95 * (sorted.length - 1))];
  const threshold = Math.max(MIN_VOICED_RMS, loud * VOICED_SHARE);
  const voiced = Array.from(levels, (l) => l >= threshold);
  const smooth = levels.map((_, f) => {
    let s = 0;
    let n = 0;
    for (let k = Math.max(0, f - SMOOTH_FRAMES); k <= Math.min(levels.length - 1, f + SMOOTH_FRAMES); k++) {
      s += levels[k];
      n++;
    }
    return s / n;
  });
  const nextVoiced = (from: number) => {
    for (let f = Math.max(0, from); f < voiced.length; f++) if (voiced[f]) return f;
    return -1;
  };

  const windows: AudioWindow[] = [];
  let cursor = 0; // frame
  for (;;) {
    const v = nextVoiced(cursor);
    if (v < 0) break;
    if ((v - cursor) * FRAME_SEC >= SKIP_GAP_SEC) cursor = Math.max(0, v - Math.round(EDGE_SEC / FRAME_SEC));
    const startSec = cursor * FRAME_SEC;
    let endFrame: number;
    if (duration - startSec <= MAX_KEEP_SEC) {
      endFrame = levels.length;
    } else {
      endFrame = cursor + Math.round(MIN_WINDOW_SEC / FRAME_SEC);
      const last = cursor + Math.round(MAX_KEEP_SEC / FRAME_SEC);
      for (let f = endFrame; f <= last; f++) if (smooth[f] < smooth[endFrame]) endFrame = f;
    }
    const keepTo = Math.min(duration, endFrame * FRAME_SEC);
    windows.push({
      start: Math.max(0, startSec - EDGE_SEC),
      end: Math.min(duration, keepTo + EDGE_SEC),
      keepFrom: startSec,
      keepTo,
    });
    if (endFrame >= levels.length) break;
    cursor = endFrame;
  }
  if (windows.length) {
    windows[0].keepFrom = 0;
    windows[windows.length - 1].keepTo = Infinity;
  }
  return windows;
}

const clock = (sec: number) => {
  if (!Number.isFinite(sec)) return "끝";
  const m = Math.floor(sec / 60);
  const s = sec - m * 60;
  return `${m}:${s.toFixed(1).padStart(4, "0")}`;
};

/** One readable line per window: its span, every decoding pass, and how many words it kept. */
export function formatWindowLog(
  w: AudioWindow,
  passes: readonly PassLog[],
  heard: number,
  kept: number,
): string {
  const head = `${clock(w.start)}~${clock(w.end)} (맡은 구간 ${clock(w.keepFrom)}~${clock(w.keepTo)})`;
  const tries = passes.map((p, i) => {
    const what = p.written === 0 ? "글자 없음" : `${p.written}단어`;
    const span = p.first !== null && p.last !== null ? ` ${clock(p.first)}~${clock(p.last)}` : "";
    const loop = p.loop >= 0 ? `, ${p.loop}단어 뒤 반복 잘라냄` : "";
    const kind = (p.mix ? "(원곡)" : "") + (p.segments ? "(구간 시간)" : p.plain ? "(가중치 없음)" : "");
    const sample = p.sample ? ` [버림: ${p.sample}]` : "";
    return `${i + 1}차 ${clock(p.from)}부터${kind}: ${what}${span}${loop}${sample}`;
  });
  if (passes.length === 0) tries.push("조용해서 건너뜀");
  return `${head} | ${tries.join(" / ")} | 남김 ${kept}/${heard}`;
}
