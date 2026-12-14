import { describe, expect, it } from "vitest";
import { invertPanel } from "../mono-grid";
import { LOOK_ELEMENTS, getLookPreset } from "../presets";
import { THEME_CONTRAST_DEFAULTS } from "../theme-contrast";

const at = (index: number, elapsed = 1) => ({
  W: 1920,
  H: 1080,
  hop: { index, elapsed, untilNext: 2, prevSpan: 2 },
});

describe("modern monochrome grid theme", () => {
  it("is white paper with black type", () => {
    const p = getLookPreset("mono_grid").palette;
    expect(p.bgColor.toLowerCase()).toBe("#f4f4f1");
    expect(p.textColor.toLowerCase()).toBe("#111111");
    expect(THEME_CONTRAST_DEFAULTS.mono_grid.mode).toBe("color");
  });

  it("leaves the inverted panel off unless the user turns it on (its hard edge read as a stray line)", () => {
    const invert = LOOK_ELEMENTS.mono_grid.find((e) => e.id === "invert")!;
    expect(invert.on).toBe(false);
  });

  it("shows no inverted panel before the first line or when switched off", () => {
    expect(invertPanel(at(-1), 1)).toBeNull();
    expect(invertPanel({ W: 100, H: 100 }, 1)).toBeNull();
    expect(invertPanel(at(0), 0)).toBeNull();
  });

  it("opens the panel at each line start and moves it to another edge on the next line", () => {
    for (const i of [2, 3]) {
      const r = invertPanel(at(i, 0), 1)!;
      expect(r.w * r.h).toBe(0);
    }
    const edgeOf = (r: ReturnType<typeof invertPanel>) =>
      r && (r.h === 1080 ? (r.x === 0 ? "left" : "right") : r.y === 0 ? "top" : "bottom");
    for (let i = 0; i < 30; i++) {
      const a = invertPanel(at(i), 0.6);
      const b = invertPanel(at(i + 1), 0.6);
      expect(edgeOf(a)).not.toBe(edgeOf(b));
      const r = a!;
      expect(r.w * r.h).toBeLessThan(1920 * 1080 * 0.4);
    }
  });

  it("keeps its element ids unique and has a decor element to mix in", () => {
    const ids = LOOK_ELEMENTS.mono_grid.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(LOOK_ELEMENTS.mono_grid.some((d) => d.role === "decor" || d.role === "overlay")).toBe(true);
  });
});
