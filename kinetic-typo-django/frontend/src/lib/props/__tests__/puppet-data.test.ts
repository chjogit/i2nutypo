import { describe, expect, it } from "vitest";
import type { LyricLine } from "@/types/project";
import {
  beatNod,
  blinkAt,
  defaultPuppet,
  guessRole,
  mouthAt,
  puppetPose,
  sanitizePuppet,
} from "../puppet-data";

const line = (start: number, end: number, words: Array<[string, number, number]>): LyricLine =>
  ({
    startTime: start,
    endTime: end,
    words: words.map(([text, s, e]) => ({
      text,
      startOffset: s,
      endOffset: e,
      isFirstWord: false,
      effect: "normal",
      isAccent: false,
    })),
  }) as unknown as LyricLine;

describe("guessRole", () => {
  it("reads Korean, English and Japanese layer names", () => {
    expect(guessRole(["얼굴"], false)).toBe("head");
    expect(guessRole(["눈"], false)).toBe("eyesOpen");
    expect(guessRole(["눈 감음"], true)).toBe("eyesClosed");
    expect(guessRole(["mouth_open"], true)).toBe("mouthOpen");
    expect(guessRole(["口"], false)).toBe("mouthClosed");
    expect(guessRole(["앞머리"], false)).toBe("hairFront");
    expect(guessRole(["back hair"], false)).toBe("hairBack");
    expect(guessRole(["後ろ髪"], false)).toBe("hairBack");
    expect(guessRole(["눈썹"], false)).toBe("head");
    expect(guessRole(["옷"], false)).toBe("body");
  });
  it("falls back to the group name and hides hidden layers that are not swap-ins", () => {
    expect(guessRole(["머리", "눈", "레이어 3"], false)).toBe("eyesOpen");
    expect(guessRole(["팔 다른 포즈"], true)).toBe("off");
  });
});

describe("blinkAt", () => {
  it("never blinks at rate 0 and blinks now and then at rate 1", () => {
    let shut = 0;
    for (let t = 0; t < 30; t += 0.01) {
      expect(blinkAt(t, 3, 0)).toBe(0);
      if (blinkAt(t, 3, 1) >= 1) shut++;
    }
    expect(shut).toBeGreaterThan(5);
    expect(shut).toBeLessThan(150);
  });
  it("is the same for the same time", () => {
    expect(blinkAt(12.34, 5, 0.5)).toBe(blinkAt(12.34, 5, 0.5));
  });
});

describe("mouthAt", () => {
  const lines = [
    line(10, 14, [
      ["사랑해", 0, 1.5],
      ["너를", 2, 3],
    ]),
  ];
  it("stays shut outside words and moves inside them", () => {
    expect(mouthAt(lines, 5)).toBe(0);
    expect(mouthAt(lines, 11.75)).toBe(0);
    let open = 0;
    for (let t = 10; t < 11.5; t += 0.02) open = Math.max(open, mouthAt(lines, t));
    expect(open).toBeGreaterThan(0.9);
  });
});

describe("beatNod", () => {
  it("dips right after a beat and comes back", () => {
    const beats = { bpm: 90, times: [1, 1.667, 2.333], downbeat: 0 };
    expect(beatNod(0.5, beats, 90)).toBe(0);
    expect(beatNod(1.06, beats, 90)).toBeCloseTo(1, 2);
    expect(beatNod(1.6, beats, 90)).toBeLessThan(0.1);
  });
  it("falls back to the BPM and does nothing without one", () => {
    expect(beatNod(0.03, null, 0)).toBe(0);
    expect(beatNod(0.03, null, 100)).toBeGreaterThan(0.4);
  });
});

describe("puppetPose", () => {
  it("holds still when vibration is off, but still blinks", () => {
    const p = defaultPuppet("", []);
    const pose = puppetPose({ ...p, blink: 1 }, 3, {
      lines: [],
      beats: null,
      bpm: 120,
      still: true,
      seed: 1,
    });
    expect(Math.abs(pose.headDeg)).toBe(0);
    expect(Math.abs(pose.hairDeg(0, false))).toBe(0);
  });
});

describe("sanitizePuppet", () => {
  it("keeps good values and drops bad ones", () => {
    const ok = sanitizePuppet({
      poster: "x",
      parts: [{ name: "a", role: "zzz" }],
      nod: 3,
      blink: 0.2,
      talk: "x",
      sway: 0,
    });
    expect(ok).toEqual({
      poster: "x",
      parts: [{ name: "a", role: "body" }],
      nod: 1,
      blink: 0.2,
      talk: 0.7,
      sway: 0,
    });
    expect(sanitizePuppet({ parts: [] })).toBeUndefined();
  });
});
