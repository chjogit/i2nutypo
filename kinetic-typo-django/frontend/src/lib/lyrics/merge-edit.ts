import { MIN_LINE_DURATION, type TimedLyric } from "./parse";
import type { LyricTriplet } from "./triplet";

/** Longest a new line runs when it lands in an empty stretch. */
const NEW_LINE_SEC = 4.2;
/** Text a line added from the timeline starts with, until the user types its words. */
export const NEW_LINE_TEXT = "새 가사";

const keyOf = (text: string) => text.replace(/\s+/g, " ").trim();

const blankLine = (b: LyricTriplet): TimedLyric => ({
  startTime: NaN,
  endTime: NaN,
  rawText: b.mainRaw,
  pronText: b.pronText,
  transText: b.transText,
  offsetX: 0,
  offsetY: 0,
  lineStyle: {},
  overlap: b.overlap,
});

type Op =
  { kind: "keep"; from: number; to: number } | { kind: "del"; from: number } | { kind: "ins"; to: number };

/** Edit script from the old lines' text to the new blocks' text (longest common subsequence). */
function diff(a: readonly string[], b: readonly string[]): Op[] {
  const n = a.length;
  const m = b.length;
  const lcs: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
  const ops: Op[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) ops.push({ kind: "keep", from: i++, to: j++ });
    else if (lcs[i + 1][j] >= lcs[i][j + 1]) ops.push({ kind: "del", from: i++ });
    else ops.push({ kind: "ins", to: j++ });
  }
  while (i < n) ops.push({ kind: "del", from: i++ });
  while (j < m) ops.push({ kind: "ins", to: j++ });
  return ops;
}

/**
 * Lines after the lyrics box was edited. A line whose text is unchanged keeps
 * everything the user did to it (times, position, style, word timing). A line
 * whose text was rewritten in place (as many lines removed as typed at that
 * spot) keeps its time and style with the new words. Only lines that are
 * really new get times, fitted between their neighbours; removed lines go.
 */
export function mergeEditedLines(
  old: readonly TimedLyric[],
  blocks: readonly LyricTriplet[],
  opts: { duration: number; introGateSec: number },
): TimedLyric[] {
  const ops = diff(
    old.map((l) => keyOf(l.rawText)),
    blocks.map((b) => keyOf(b.mainRaw)),
  );
  const out: Array<TimedLyric | null> = new Array(blocks.length).fill(null);
  const isNew: boolean[] = new Array(blocks.length).fill(false);
  const withText = (l: TimedLyric, b: LyricTriplet, rewritten: boolean): TimedLyric => ({
    ...l,
    rawText: b.mainRaw,
    pronText: b.pronText,
    transText: b.transText,
    // Word timing belongs to the old words
    timing: rewritten ? undefined : l.timing,
  });
  // Runs of removed and typed lines between two kept ones pair up as rewritten lines
  let dels: number[] = [];
  let ins: number[] = [];
  const flush = () => {
    const pairs = Math.min(dels.length, ins.length);
    for (let k = 0; k < pairs; k++) out[ins[k]] = withText(old[dels[k]], blocks[ins[k]], true);
    for (let k = pairs; k < ins.length; k++) {
      out[ins[k]] = blankLine(blocks[ins[k]]);
      isNew[ins[k]] = true;
    }
    dels = [];
    ins = [];
  };
  for (const op of ops) {
    if (op.kind === "keep") {
      flush();
      out[op.to] = withText(old[op.from], blocks[op.to], false);
    } else if (op.kind === "del") dels.push(op.from);
    else ins.push(op.to);
  }
  flush();
  const lines = out as TimedLyric[];
  lines.forEach((l, i) => {
    // The first line has nothing to sing over
    l.overlap = blocks[i].overlap && i > 0;
  });
  placeNewLines(lines, isNew, opts);
  return lines;
}

/** Gives the new lines times between the kept lines around them. */
function placeNewLines(
  lines: TimedLyric[],
  isNew: boolean[],
  opts: { duration: number; introGateSec: number },
) {
  const { duration } = opts;
  const mainNew = (i: number) => isNew[i] && !lines[i].overlap;
  let i = 0;
  while (i < lines.length) {
    if (!mainNew(i)) {
      i++;
      continue;
    }
    // A run of new ordinary lines (new "&" lines inside it are placed afterwards)
    const run: number[] = [];
    let j = i;
    while (j < lines.length && (mainNew(j) || (isNew[j] && lines[j].overlap))) {
      if (mainNew(j)) run.push(j);
      j++;
    }
    const prev = findKept(lines, isNew, i, -1);
    const next = findKept(lines, isNew, j - 1, 1);
    const nextStart = next ? Math.min(duration, next.startTime) : duration;
    const k = run.length;
    if (prev) {
      const prevEnd = Math.min(prev.endTime, nextStart);
      const gap = nextStart - prevEnd;
      if (gap >= k * MIN_LINE_DURATION * 2) {
        // Room after the line before: the new lines go there and nothing else moves
        const len = Math.min(NEW_LINE_SEC, gap / k);
        run.forEach((idx, n) => setSpan(lines[idx], prevEnd + n * len, prevEnd + (n + 1) * len));
      } else {
        // No room: the line before shares its time with the new lines
        const piece = Math.max(MIN_LINE_DURATION, (nextStart - prev.startTime) / (k + 1));
        prev.endTime = round(prev.startTime + piece);
        run.forEach((idx, n) =>
          setSpan(lines[idx], prev.startTime + (n + 1) * piece, prev.startTime + (n + 2) * piece),
        );
      }
    } else {
      const room = nextStart - k * MIN_LINE_DURATION;
      const start = Math.max(0, Math.min(opts.introGateSec, nextStart - k * NEW_LINE_SEC, room));
      if (next && nextStart - start < k * MIN_LINE_DURATION) {
        // Before a first line at the very start: share the first line's time
        const end = Math.max(next.endTime, next.startTime + (k + 1) * MIN_LINE_DURATION);
        const piece = (end - start) / (k + 1);
        run.forEach((idx, n) => setSpan(lines[idx], start + n * piece, start + (n + 1) * piece));
        next.startTime = round(start + k * piece);
      } else {
        const len = Math.min(NEW_LINE_SEC, (nextStart - start) / Math.max(1, k));
        run.forEach((idx, n) => setSpan(lines[idx], start + n * len, start + (n + 1) * len));
      }
    }
    i = j;
  }
  // New "&" lines sing over the ordinary line before them
  lines.forEach((l, idx) => {
    if (!isNew[idx] || !l.overlap) return;
    let p = idx - 1;
    while (p >= 0 && lines[p].overlap) p--;
    const parent = lines[p] ?? lines[0];
    setSpan(l, parent.startTime, parent.endTime);
  });
  // Anything still without a time (no lines at all to fit around) is spread from the start
  lines.forEach((l, idx) => {
    if (!Number.isFinite(l.startTime)) setSpan(l, idx * NEW_LINE_SEC, (idx + 1) * NEW_LINE_SEC);
  });
}

function findKept(lines: TimedLyric[], isNew: boolean[], from: number, dir: 1 | -1): TimedLyric | null {
  for (let i = from + dir; i >= 0 && i < lines.length; i += dir) {
    if (!isNew[i] && !lines[i].overlap) return lines[i];
  }
  return null;
}

const round = (t: number) => Math.round(t * 100) / 100;

function setSpan(l: TimedLyric, start: number, end: number) {
  l.startTime = round(start);
  l.endTime = round(Math.max(end, start + MIN_LINE_DURATION));
}

/**
 * Adds one line at `at` seconds and leaves every other line as it is. Added
 * inside a line, that line ends where the new one starts; the new one runs to
 * the next line (at most a few seconds). Returns the lines and the new line's
 * index in start order.
 */
export function insertLineAt(
  old: readonly TimedLyric[],
  at: number,
  duration: number,
  text = NEW_LINE_TEXT,
): { lines: TimedLyric[]; index: number } {
  const lines = old.map((l) => ({ ...l }));
  const mains = lines.filter((l) => !l.overlap).sort((a, b) => a.startTime - b.startTime);
  let start = Math.max(0, Math.min(at, duration - MIN_LINE_DURATION));
  const before = [...mains].reverse().find((l) => l.startTime <= start + 1e-6);
  // Too close to the line before's start: start just after it, so that line stays visible
  if (before && start - before.startTime < MIN_LINE_DURATION) start = before.startTime + MIN_LINE_DURATION;
  const after = mains.find((l) => l.startTime > start + 1e-6);
  let limit = after ? Math.min(after.startTime, duration) : duration;
  // Landing inside a line splits it: the new line takes the rest of that line's time
  if (before && before.endTime > start) {
    limit = Math.min(limit, before.endTime);
    before.endTime = round(start);
  }
  const end = Math.min(start + NEW_LINE_SEC, Math.max(limit, start + MIN_LINE_DURATION));
  const line: TimedLyric = {
    startTime: round(start),
    endTime: round(end),
    rawText: text,
    pronText: "",
    transText: "",
    offsetX: 0,
    offsetY: 0,
    lineStyle: {},
    overlap: false,
  };
  lines.push(line);
  // Same order the lyrics are written back in (by start time)
  const sorted = lines
    .map((l, i) => ({ l, i }))
    .sort((a, b) => a.l.startTime - b.l.startTime || a.i - b.i)
    .map((x) => x.l);
  return { lines: sorted, index: sorted.indexOf(line) };
}
