import { describe, expect, it } from "vitest";
import { createGifWriter, gifDelayMs, gifSize } from "../gif";

describe("GIF export", () => {
  it("keeps the song's time in hundredths of a second", () => {
    for (const fps of [10, 15, 20]) {
      const total = Array.from({ length: fps * 3 }, (_, i) => gifDelayMs(i, fps)).reduce((a, b) => a + b, 0);
      expect(total).toBe(3000);
    }
    expect([0, 1, 2].map((i) => gifDelayMs(i, 15))).toEqual([70, 60, 70]);
    expect(gifDelayMs(5, 10)).toBe(100);
  });

  it("sizes the GIF by its short side, even on both sides", () => {
    expect(gifSize("16:9", 480)).toMatchObject({ width: 854, height: 480 });
    expect(gifSize("9:16", 360)).toMatchObject({ width: 360, height: 640 });
    const { width, height } = gifSize("21:9", 360);
    expect(width % 2).toBe(0);
    expect(height % 2).toBe(0);
  });

  it("writes a looping GIF that starts with the GIF89a header", async () => {
    const w = 8;
    const h = 4;
    const gif = createGifWriter(w, h);
    for (let f = 0; f < 3; f++) {
      const rgba = new Uint8ClampedArray(w * h * 4);
      for (let p = 0; p < w * h; p++) rgba.set([f * 80, 120, 255 - f * 80, 255], p * 4);
      gif.add(rgba, 70);
    }
    const blob = gif.finish();
    expect(blob.type).toBe("image/gif");
    const bytes = new Uint8Array(await blob.arrayBuffer());
    expect(new TextDecoder().decode(bytes.slice(0, 6))).toBe("GIF89a");
    expect(new TextDecoder().decode(bytes)).toContain("NETSCAPE2.0");
    expect(bytes[bytes.length - 1]).toBe(0x3b);
  });
});
