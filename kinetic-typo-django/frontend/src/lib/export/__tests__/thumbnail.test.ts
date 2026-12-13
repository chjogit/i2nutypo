import { describe, expect, it } from "vitest";
import type { LyricLine } from "@/types/project";
import { pickThumbTime, thumbCredit } from "../thumbnail";

const line = (start: number, end: number, extra: Partial<LyricLine> = {}): LyricLine =>
  ({ startTime: start, endTime: end, words: [], overlap: false, ...extra }) as unknown as LyricLine;

describe("pickThumbTime", () => {
  it("prefers a line marked with ` !`, well into it", () => {
    const lines = [line(1, 4), line(10, 14, { lineStyle: { flash: 1 } }), line(20, 24)];
    const t = pickThumbTime(lines, 30);
    expect(t).toBeGreaterThan(11.5);
    expect(t).toBeLessThan(14);
  });
  it("takes a line after a third of the song when nothing is marked", () => {
    const lines = [line(1, 4), line(5, 8), line(12, 16), line(20, 24)];
    const t = pickThumbTime(lines, 30);
    expect(t).toBeGreaterThanOrEqual(12);
    expect(t).toBeLessThan(16);
  });
  it("works with no lyrics", () => {
    expect(pickThumbTime([], 100)).toBe(30);
  });
});

describe("thumbCredit", () => {
  it("uses the singer from the role credits first", () => {
    expect(
      thumbCredit({
        coverCredit: "Mix A",
        roleCredits: {
          items: [
            { role: "믹싱", name: "A" },
            { role: "노래", name: "B" },
          ],
          layout: "list",
          at: "end",
          sec: 8,
        },
      }),
    ).toBe("B");
    expect(thumbCredit({ coverCredit: "Mix A" })).toBe("Mix A");
    expect(thumbCredit({ coverCredit: "" })).toBe("");
  });
});
