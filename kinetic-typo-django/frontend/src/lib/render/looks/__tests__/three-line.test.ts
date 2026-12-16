import { describe, expect, it } from "vitest";
import { threeLineBox } from "../three-line";

describe("three-line lyric box", () => {
  it("sits centered in the frame", () => {
    for (const [W, H, portrait] of [
      [1920, 1080, false],
      [1080, 1920, true],
    ] as const) {
      const b = threeLineBox(W, H, portrait);
      expect(b.x + b.w / 2).toBeCloseTo(W / 2);
      expect(b.y + b.h / 2).toBeCloseTo(H / 2);
      expect(b.y).toBeGreaterThan(0);
    }
  });

  it("has room for a two-row sung line between the context lines", () => {
    const b = threeLineBox(1920, 1080, false);
    expect(b.pitch - b.size * 1.2 - b.ctxSize * 0.6).toBeGreaterThan(0);
  });

  it("scales only with the frame and the font scale", () => {
    expect(threeLineBox(3840, 2160, false).size).toBeCloseTo(threeLineBox(1920, 1080, false).size * 2);
    expect(threeLineBox(1920, 1080, false, 1.5).size).toBeCloseTo(threeLineBox(1920, 1080, false).size * 1.5);
  });

  it("spreads or tightens the lines with the spacing setting", () => {
    const base = threeLineBox(1920, 1080, false).pitch;
    expect(threeLineBox(1920, 1080, false, 1, 0).pitch).toBeCloseTo(base * 0.6);
    expect(threeLineBox(1920, 1080, false, 1, 1).pitch).toBeCloseTo(base * 1.4);
    const wide = threeLineBox(1920, 1080, false, 1, 1);
    expect(wide.y + wide.h / 2).toBeCloseTo(540);
  });
});
