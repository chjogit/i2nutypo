import { describe, expect, it } from "vitest";
import { parseLyrics } from "@/lib/lyrics/parse";
import { alignText, planAlignment } from "../apply";
import { alignLinesOf, normalizeAudio } from "../segments";
import { formatAlignLog } from "../log";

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

describe("alignLinesOf", () => {
  it("skips overlapping lines", () => {
    expect(alignLinesOf(lines).map((l) => [l.lineIdx, l.text, l.start])).toEqual([
      [0, "너를 봐", 10],
      [1, "하늘", 15],
      [3, "끝", 40],
    ]);
  });
});

describe("planAlignment", () => {
  it("moves a line to its first character and writes shares of the line", () => {
    const results = [{ charTimes: [10.4, 10.9, 11.2, 11.6], score: 0.8 }, null, null, null];
    const plan = planAlignment(lines, results, 60);
    expect(plan.startTimes[0]).toBe(10.4);
    expect(plan.aligned).toBe(1);
    expect(plan.outcomes).toEqual(["applied", "none", "overlap", "none"]);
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
    expect(plan.outcomes[0]).toBe("low");
  });

  it("refuses a start that would go before the previous line", () => {
    const results = [null, { charTimes: [9, 9.5], score: 0.9 }, null, null];
    const plan = planAlignment(lines, results, 60);
    expect(plan.startTimes[1]).toBe(15);
    expect(plan.outcomes[1]).toBe("order");
  });

  it("takes a pass 2 line at a lower score than a pass 1 line", () => {
    const at = [10.4, 10.9, 11.2, 11.6];
    expect(planAlignment(lines, [{ charTimes: at, score: 0.2 }, null, null, null], 60).outcomes[0]).toBe(
      "low",
    );
    expect(
      planAlignment(lines, [{ charTimes: at, score: 0.2, pass: 2 }, null, null, null], 60).outcomes[0],
    ).toBe("applied");
    expect(
      planAlignment(lines, [{ charTimes: at, score: 0.1, pass: 2 }, null, null, null], 60).outcomes[0],
    ).toBe("low");
  });

  it("takes a confirmed line at a low score when its start agrees within a second", () => {
    const near = { charTimes: [10.4, 10.9, 11.2, 11.6], score: 0.2 };
    const far = { charTimes: [11.5, 11.9, 12.2, 12.6], score: 0.2 };
    const sure = new Set([0]);
    const plan = planAlignment(lines, [near, null, null, null], 60, undefined, sure);
    expect(plan.outcomes[0]).toBe("agreed");
    expect(plan.startTimes[0]).toBe(10.4);
    expect(plan.timings[0]).toBeDefined();
    expect(planAlignment(lines, [far, null, null, null], 60, undefined, sure).outcomes[0]).toBe("low");
    expect(planAlignment(lines, [near, null, null, null], 60).outcomes[0]).toBe("low");
    const nothing = { ...near, score: 0.01 };
    expect(planAlignment(lines, [nothing, null, null, null], 60, undefined, sure).outcomes[0]).toBe("low");
  });

  it("refuses a start that would pass the next line", () => {
    const results = [{ charTimes: [16, 16.2, 16.5, 16.8], score: 0.9 }, null, null, null];
    const plan = planAlignment(lines, results, 60);
    expect(plan.startTimes[0]).toBe(10);
    expect(plan.outcomes[0]).toBe("order");
    expect(plan.aligned).toBe(0);
    expect(plan.timings[0]).toBeUndefined();
  });

  it("writes a record line per line", () => {
    const r = {
      lineIdx: 0,
      charTimes: [10.4, 10.9, 11.2, 11.6],
      endSec: 12,
      score: 0.8,
      pass: 2 as const,
      from: 9,
      to: 14.5,
      together: 2,
    };
    const plan = planAlignment(lines, [r, null, null, null], 60);
    const log = formatAlignLog(lines, [r, null, null, null], plan).split("\n");
    expect(log[0]).toBe("0:10.0 → 0:10.4 | 2차(0:09.0~0:14.5, 2줄 함께) 80% | 적용 | 너를 봐");
    expect(log[1]).toBe("0:15.0 | - | 글자를 못 찾음 | 하늘");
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
