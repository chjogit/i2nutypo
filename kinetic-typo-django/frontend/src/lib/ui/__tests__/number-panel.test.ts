import { describe, expect, it } from "vitest";
import { makeClip } from "@/lib/props/clips";
import { NUMBER_FIELDS, patchOfView, viewOfClip } from "../number-panel";

describe("number panel", () => {
  it("shows shares as percent and keeps degrees and seconds", () => {
    const clip = { ...makeClip(2, 30), x: 0.723, scale: 0.3, rot: 12.4, enterSec: 0.55 };
    const v = viewOfClip(clip);
    expect(v.x).toBe(72);
    expect(v.scale).toBe(30);
    expect(v.rot).toBe(12);
    expect(v.enterSec).toBe(0.6);
    expect(v.start).toBe(2);
  });

  it("turns a shown value back into the stored unit", () => {
    expect(patchOfView("x", 50, 30)).toEqual({ x: 0.5 });
    expect(patchOfView("rot", 90, 30)).toEqual({ rot: 90 });
  });

  it("keeps typed values in range, times within the song", () => {
    expect(patchOfView("opacity", 140, 30)).toEqual({ opacity: 1 });
    expect(patchOfView("scale", 0, 30)).toEqual({ scale: 0.03 });
    expect(patchOfView("end", 99, 30)).toEqual({ end: 30 });
    expect(patchOfView("enterSec", 0, 30)).toEqual({ enterSec: 0.1 });
    expect(patchOfView("x", Number.NaN, 30)).toEqual({});
  });

  it("covers each number field once", () => {
    const keys = NUMBER_FIELDS.map((f) => f.key);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
