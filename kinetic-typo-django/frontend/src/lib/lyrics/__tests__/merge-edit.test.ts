import { describe, expect, it } from "vitest";
import { parseLyrics, serializeTimedLyrics, type TimedLyric } from "../parse";
import { insertLineAt, mergeEditedLines, NEW_LINE_TEXT } from "../merge-edit";
import { splitLyricTriplet } from "../triplet";

const line = (start: number, end: number, rawText: string, extra: Partial<TimedLyric> = {}): TimedLyric => ({
  startTime: start,
  endTime: end,
  rawText,
  pronText: "",
  transText: "",
  offsetX: 0,
  offsetY: 0,
  lineStyle: {},
  overlap: false,
  ...extra,
});

const opts = { duration: 60, introGateSec: 2 };
const blocks = (...texts: string[]) => texts.map(splitLyricTriplet);

// A song the user has already worked on: dragged times, a moved line, a styled line, word timing
const worked = (): TimedLyric[] => [
  line(3, 6, "첫 줄", { offsetX: 0.1, lineStyle: { size: 1.4 } }),
  line(6, 9.5, "둘째 줄", { timing: [0, 0.5] }),
  line(14, 18, "셋째 줄", { lineStyle: { lock: 1 } }),
];

describe("mergeEditedLines", () => {
  it("keeps every unchanged line as it was when a line is added", () => {
    const out = mergeEditedLines(worked(), blocks("첫 줄", "둘째 줄", "새 줄", "셋째 줄"), opts);
    expect(out).toHaveLength(4);
    expect(out[0]).toEqual(worked()[0]);
    expect(out[1]).toEqual(worked()[1]);
    expect(out[3]).toEqual(worked()[2]);
    // The empty stretch after line 2 (9.5..14) takes the new line; nobody else moves
    expect(out[2].startTime).toBe(9.5);
    expect(out[2].endTime).toBeLessThanOrEqual(14);
    expect(out[2].rawText).toBe("새 줄");
  });

  it("shares the line before's time when there is no gap", () => {
    const out = mergeEditedLines(worked(), blocks("첫 줄", "끼운 줄", "둘째 줄", "셋째 줄"), opts);
    expect(out[0].startTime).toBe(3);
    expect(out[0].endTime).toBe(4.5);
    expect(out[0].lineStyle).toEqual({ size: 1.4 });
    expect(out[1].startTime).toBe(4.5);
    expect(out[2]).toEqual(worked()[1]);
  });

  it("keeps time and style when a line's words are rewritten in place", () => {
    const out = mergeEditedLines(worked(), blocks("첫 줄", "고친 둘째 줄", "셋째 줄"), opts);
    expect(out[1].startTime).toBe(6);
    expect(out[1].endTime).toBe(9.5);
    expect(out[1].rawText).toBe("고친 둘째 줄");
    // Word timing was for the old words
    expect(out[1].timing).toBeUndefined();
    expect(out[2]).toEqual(worked()[2]);
  });

  it("drops a removed line and leaves the rest", () => {
    const out = mergeEditedLines(worked(), blocks("첫 줄", "셋째 줄"), opts);
    expect(out).toEqual([worked()[0], worked()[2]]);
  });

  it("adds lines at the end after the last line", () => {
    const out = mergeEditedLines(worked(), blocks("첫 줄", "둘째 줄", "셋째 줄", "넷째", "다섯째"), opts);
    expect(out.slice(0, 3)).toEqual(worked());
    expect(out[3].startTime).toBe(18);
    expect(out[4].startTime).toBeGreaterThan(out[3].startTime);
    expect(out[4].endTime).toBeLessThanOrEqual(60);
  });

  it("adds a line before the first one in the intro", () => {
    const out = mergeEditedLines(worked(), blocks("인트로", "첫 줄", "둘째 줄", "셋째 줄"), opts);
    expect(out[0].startTime).toBeLessThan(3);
    expect(out[0].endTime).toBeLessThanOrEqual(3);
    expect(out[1]).toEqual(worked()[0]);
  });

  it("puts a new & line over the line before it", () => {
    const out = mergeEditedLines(worked(), blocks("첫 줄", "& 코러스", "둘째 줄", "셋째 줄"), opts);
    expect(out[1].overlap).toBe(true);
    expect(out[1].startTime).toBe(3);
    expect(out[0]).toEqual(worked()[0]);
    expect(out[2]).toEqual(worked()[1]);
  });

  it("round-trips through the lyrics text with styles intact", () => {
    const out = mergeEditedLines(worked(), blocks("첫 줄", "둘째 줄", "새 줄", "셋째 줄"), opts);
    const parsed = parseLyrics(serializeTimedLyrics(out, 60), { duration: 60, introGateSec: 2 });
    expect(parsed.map((l) => l.cleanText)).toEqual(["첫 줄", "둘째 줄", "새 줄", "셋째 줄"]);
    expect(parsed[0].offsetX).toBeCloseTo(0.1);
    expect(parsed[0].lineStyle.size).toBeCloseTo(1.4);
    expect(parsed[3].startTime).toBe(14);
    expect(parsed[3].lineStyle.lock).toBe(1);
  });
});

describe("insertLineAt", () => {
  it("adds a line in an empty stretch without moving the others", () => {
    const { lines, index } = insertLineAt(worked(), 11, 60);
    expect(index).toBe(2);
    expect(lines[index]).toMatchObject({ startTime: 11, rawText: NEW_LINE_TEXT });
    expect(lines[index].endTime).toBeLessThanOrEqual(14);
    expect(lines.filter((l) => l !== lines[index])).toEqual(worked());
  });

  it("splits a line it lands in: that line now ends where the new one starts", () => {
    const { lines, index } = insertLineAt(worked(), 7.5, 60);
    expect(index).toBe(2);
    expect(lines[1].startTime).toBe(6);
    expect(lines[1].endTime).toBe(7.5);
    expect(lines[1].timing).toEqual([0, 0.5]);
    expect(lines[2].startTime).toBe(7.5);
    expect(lines[2].endTime).toBe(9.5);
  });

  it("works on an empty song", () => {
    const { lines, index } = insertLineAt([], 5, 60);
    expect(index).toBe(0);
    expect(lines[0].startTime).toBe(5);
  });

  it("keeps the line it lands at the very start of visible", () => {
    const { lines, index } = insertLineAt(worked(), 6.1, 60);
    expect(lines[index].startTime).toBeCloseTo(6.6);
    expect(lines[index - 1].endTime).toBeCloseTo(6.6);
  });
});
