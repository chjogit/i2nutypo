import { describe, expect, it } from "vitest";
import { lottieFrameAt, readLottie } from "../lottie-data";

const sample = { v: "5.7.4", fr: 30, ip: 0, op: 90, w: 512, h: 256, layers: [] };

describe("Lottie files", () => {
  it("reads size and timing", () => {
    expect(readLottie(sample)).toEqual({
      width: 512,
      height: 256,
      fps: 30,
      inFrame: 0,
      outFrame: 90,
      duration: 3,
    });
  });

  it("turns away JSON that is not a Lottie", () => {
    expect(readLottie(null)).toBeNull();
    expect(readLottie({ hello: 1 })).toBeNull();
    expect(readLottie({ ...sample, layers: undefined })).toBeNull();
    expect(readLottie({ ...sample, op: 0 })).toBeNull();
    expect(readLottie({ ...sample, w: 0 })).toBeNull();
    expect(readLottie({ ...sample, fr: "30" })).toBeNull();
  });

  it("loops the frame with the clip time", () => {
    const info = { fps: 30, inFrame: 10, outFrame: 70 };
    expect(lottieFrameAt(info, 0)).toBe(10);
    expect(lottieFrameAt(info, 1)).toBeCloseTo(40);
    // 2 s is exactly one loop (60 frames): back to the start
    expect(lottieFrameAt(info, 2)).toBeCloseTo(10);
    expect(lottieFrameAt(info, 1.999)).toBeLessThan(70);
  });
});
