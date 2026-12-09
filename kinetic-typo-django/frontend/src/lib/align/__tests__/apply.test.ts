import { describe, expect, it } from "vitest";
import { parseLyrics } from "@/lib/lyrics/parse";
import { alignText, planAlignment } from "../apply";
import { normalizeAudio, planSegments, PAD_BEFORE, MAX_SEGMENT_SEC } from "../segments";

const lines = parseLyrics(
  ["[00:10.00] 너를 봐", "[00:15.00] 하늘", "[00:15.00] & 우우", "[00:40.00] 끝"].join("\n"),
  {
    duration: 60,
    introGateSec: 0,
  },
);

describe("alignText", () => {
  it("joins words with spaces and marks every character", () => {
    expect(alignText(lines[0])).toEqual({ text: "너를 봐", marks: [0, 1, 3] });
  });
});

describe("planSegments", () => {
  const segs = planSegments(lines, 60);
  it("skips overlapping lines and pads each line", () => {
    expect(segs.map((s) => s.lineIdx)).toEqual([0, 1, 3]);
    expect(segs[0].start).toBeCloseTo(10 - PAD_BEFORE);
    expect(segs[0].end).toBeCloseTo(15.5);
  });
  it("caps a long line", () => {
    expect(segs[1].end - segs[1].start).toBeCloseTo(MAX_SEGMENT_SEC);
  });
  it("stops at the song end", () => {
    expect(planSegments(lines, 45)[2].end).toBe(45);
  });
});

describe("planAlignment", () => {
  it("moves a line to its first character and writes shares of the line", () => {
    const results = [{ charTimes: [10.4, 10.9, 11.2, 11.6], score: 0.8 }, null, null, null];
    const plan = planAlignment(lines, results, 60);
    expect(plan.startTimes[0]).toBe(10.4);
    expect(plan.aligned).toBe(1);
    const span = 15 - 10.4;
    expect(plan.timings[0]).toEqual([
      0,
      Math.round((0.5 / span) * 1000) / 1000,
      Math.round((1.2 / span) * 1000) / 1000,
    ]);
    expect(plan.timings[1]).toBeUndefined();
  });

  it("keeps a line whose score is low", () => {
    const results = [{ charTimes: [10.4, 10.9, 11.2, 11.6], score: 0.1 }, null, null, null];
    const plan = planAlignment(lines, results, 60);
    expect(plan.startTimes[0]).toBe(10);
    expect(plan.aligned).toBe(0);
  });

  it("refuses a start that would go before the previous line", () => {
    const results = [null, { charTimes: [9, 9.5], score: 0.9 }, null, null];
    const plan = planAlignment(lines, results, 60);
    expect(plan.startTimes[1]).toBe(15);
  });
});

describe("normalizeAudio", () => {
  it("gives zero mean and unit variance", () => {
    const out = normalizeAudio(new Float32Array([1, 2, 3, 4]));
    const mean = out.reduce((a, b) => a + b, 0) / 4;
    const variance = out.reduce((a, b) => a + (b - mean) ** 2, 0) / 4;
    expect(mean).toBeCloseTo(0);
    expect(variance).toBeCloseTo(1, 3);
  });
});
