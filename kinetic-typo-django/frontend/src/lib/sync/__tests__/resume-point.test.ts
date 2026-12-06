import { describe, expect, it } from "vitest";
import { decodeWindow, EMPTY_STEP_SEC, resumePoint, type AudioWindow } from "../windows";

const w: AudioWindow = { start: 10, end: 40, keepFrom: 10, keepTo: 39.5 };
const said = (start: number, end: number) => ({ text: "말", start, end });

describe("resumePoint", () => {
  it("decodes the rest of a window when Whisper stopped after the first phrase", () => {
    // Text only up to 15 s of a window kept to 39.5 s
    const next = resumePoint([said(10.5, 12), said(12, 15)], 10, w);
    expect(next).toBeCloseTo(14.7);
  });

  it("stops when the text reaches the end of the kept part", () => {
    expect(resumePoint([said(10.5, 20), said(20, 37)], 10, w)).toBeNull();
  });

  it("steps past a stretch that gave no text at all", () => {
    expect(resumePoint([], 10, w)).toBe(10 + EMPTY_STEP_SEC);
    // Too little left after the step
    expect(resumePoint([], 30, w)).toBeNull();
  });

  it("always moves forward", () => {
    const next = resumePoint([said(10, 10.2)], 10, w);
    expect(next).not.toBeNull();
    expect(next!).toBeGreaterThanOrEqual(11);
  });

  it("uses the window's end for the last window", () => {
    const last: AudioWindow = { start: 150, end: 177, keepFrom: 150, keepTo: Infinity };
    expect(resumePoint([said(151, 160)], 150, last)).toBeCloseTo(159.7);
    expect(resumePoint([said(151, 174)], 150, last)).toBeNull();
  });
});

describe("decodeWindow", () => {
  it("hears the lines after an early stop, once each", async () => {
    // Sung words every 2 s from 11 to 37; the recognizer stops after 2 words per pass
    const words = Array.from({ length: 14 }, (_, k) => said(11 + 2 * k, 12.5 + 2 * k));
    const calls: number[] = [];
    const heard = await decodeWindow(w, async (from) => {
      calls.push(from);
      return words.filter((c) => c.start >= from - 0.3).slice(0, 4);
    });
    expect(calls.length).toBe(4);
    // 4 passes of 4 words, without the seam word twice
    expect(new Set(heard.map((c) => c.start)).size).toBe(heard.length);
    expect(heard.length).toBeGreaterThan(4);
    expect(Math.max(...heard.map((c) => c.end))).toBeGreaterThan(30);
  });

  it("drops the lyric bias after a pass that wrote nothing", async () => {
    const plain: boolean[] = [];
    const heard = await decodeWindow(w, async (from, _to, p) => {
      plain.push(p);
      return p ? [said(from + 1, 38)] : [];
    });
    expect(plain).toEqual([false, true]);
    expect(heard).toHaveLength(1);
  });

  it("decodes once when the first pass covers the window", async () => {
    let n = 0;
    await decodeWindow(w, async () => {
      n++;
      return [said(11, 20), said(20, 38)];
    });
    expect(n).toBe(1);
  });
});
