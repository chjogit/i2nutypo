import { describe, expect, it } from "vitest";
import type { ElementMotion } from "@/types/project";
import { elementPose, hopClock } from "../element-motion";
import { exitFor } from "../motions";

describe("element motion", () => {
  it("counts ordinary lines only and times from the current line's start", () => {
    const lines = [
      { startTime: 1, overlap: false },
      { startTime: 1.5, overlap: true },
      { startTime: 4, overlap: false },
    ];
    expect(hopClock(lines, 0.5)).toEqual({ index: -1, elapsed: 0, untilNext: 0.5, prevSpan: Infinity });
    expect(hopClock(lines, 2)).toEqual({ index: 0, elapsed: 1, untilNext: 2, prevSpan: Infinity });
    expect(hopClock(lines, 5)).toEqual({ index: 1, elapsed: 1, untilNext: Infinity, prevSpan: 3 });
  });

  it("gives every motion an exit, falling back to a fade", () => {
    expect(typeof exitFor("stamp")).toBe("function");
    expect(exitFor("nope")).toBe(exitFor(undefined));
  });

  // Lines at 1, 4, 4.5 (a short one), 8 seconds
  const song = [1, 4, 4.5, 8].map((startTime) => ({ startTime, overlap: false }));
  const poseAt = (motion: ElementMotion, id: string, t: number) =>
    elementPose(motion, id, t, hopClock(song, t), 1920, 1080);
  const frames = (from: number, to: number, fps = 60) =>
    Array.from({ length: Math.round((to - from) * fps) + 1 }, (_, i) => from + i / fps);

  it("never blinks an element out in the default mixed motion", () => {
    const motion: ElementMotion = { mode: "organic", amount: 0.5 };
    for (const id of ["album_jacket.record", "neon_sign.tube", "summer_film.cloud"])
      for (const t of frames(0, 10)) expect(poseAt(motion, id, t).reveal).toBe(1);
  });

  it("wipes a drawn-on element off before the line changes instead of cutting it", () => {
    const motion: ElementMotion = { mode: "draw", amount: 0.5 };
    const ts = frames(0, 10);
    const reveals = ts.map((t) => poseAt(motion, "album_jacket.record", t).reveal);
    for (let i = 1; i < reveals.length; i++) expect(Math.abs(reveals[i] - reveals[i - 1])).toBeLessThan(0.2);
    // Gone at the line change, whole in the middle of a long line
    expect(poseAt(motion, "album_jacket.record", 4).reveal).toBe(0);
    expect(poseAt(motion, "album_jacket.record", 6).reveal).toBe(1);
  });

  it("slides on from where it was when a line is shorter than a slide", () => {
    const motion: ElementMotion = { mode: "hop", amount: 1 };
    const ts = frames(3, 9, 120);
    for (let i = 1; i < ts.length; i++) {
      const a = poseAt(motion, "album_jacket.record", ts[i - 1]);
      const b = poseAt(motion, "album_jacket.record", ts[i]);
      // One 120 fps frame never moves it more than 2% of the width
      expect(Math.abs(b.dx - a.dx)).toBeLessThan(1920 * 0.02);
      expect(Math.abs(b.dy - a.dy)).toBeLessThan(1080 * 0.02);
    }
  });
});
