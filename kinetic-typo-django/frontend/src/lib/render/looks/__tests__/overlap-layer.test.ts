import { describe, expect, it } from "vitest";
import { parseLyrics } from "@/lib/lyrics/parse";
import { overlapParent } from "@/lib/render/render-frame";
import { placeOverlap, restElapsed } from "../overlap-layer";

const opts = { duration: 40, introGateSec: 6 };
const limits = { cw: 1920, ch: 1080, bottomLimit: 1080 * 0.95, topLimit: 1080 * 0.04 };

describe("overlapping (&) line placement", () => {
  it("anchors each & line to the plain line it is sung over", () => {
    const lines = parseLyrics(
      "[00:10.00] 하나\n[00:10.00] & 코러스\n[00:12.00~00:16.00] & 둘\n[00:14.00] 셋",
      opts,
    );
    const [one, chorus, two] = lines;
    expect(overlapParent(lines, chorus)?.cleanText).toBe(one.cleanText);
    // Still the first line once the next plain line has started: it does not jump to the new one
    expect(overlapParent(lines, two)?.cleanText).toBe("하나");
  });

  it("sits under the main line's resting box, the same whatever that line is doing now", () => {
    const own = { x0: 700, y0: 500, x1: 1220, y1: 580 };
    const anchor = { x0: 600, y0: 400, x1: 1320, y1: 520 };
    const a = placeOverlap(
      own,
      anchor,
      { below: anchor.y1 + 27, above: anchor.y0 - 27 },
      {
        ...limits,
        offsetX: 0,
        offsetY: 0,
      },
    );
    expect(a.scale).toBeCloseTo(0.6);
    expect(a.y).toBeCloseTo(547);
    expect(a.x + (520 * a.scale) / 2).toBeCloseTo(960);
  });

  it("moves by its own offset only", () => {
    const own = { x0: 700, y0: 500, x1: 1220, y1: 580 };
    const anchor = { x0: 600, y0: 400, x1: 1320, y1: 520 };
    const slot = () => ({ below: anchor.y1 + 27, above: anchor.y0 - 27 });
    const base = placeOverlap(own, anchor, slot(), { ...limits, offsetX: 0, offsetY: 0 });
    const moved = placeOverlap(own, anchor, slot(), { ...limits, offsetX: 0.1, offsetY: -0.2 });
    expect(moved.x - base.x).toBeCloseTo(192);
    expect(moved.y - base.y).toBeCloseTo(-216);
  });

  it("goes above when there is no room below, and stacks several", () => {
    const own = { x0: 700, y0: 500, x1: 1220, y1: 580 };
    const anchor = { x0: 600, y0: 900, x1: 1320, y1: 1000 };
    const slot = { below: anchor.y1 + 27, above: anchor.y0 - 27 };
    const first = placeOverlap(own, anchor, slot, { ...limits, offsetX: 0, offsetY: 0 });
    const second = placeOverlap(own, anchor, slot, { ...limits, offsetX: 0, offsetY: 0 });
    expect(first.y + 80 * first.scale).toBeLessThanOrEqual(anchor.y0);
    expect(second.y + 80 * second.scale).toBeLessThanOrEqual(first.y);
  });

  it("measures a line once it stands whole", () => {
    const [line] = parseLyrics("[00:10.00~00:14.00] 하나", opts);
    expect(restElapsed(line)).toBeCloseTo(3.6);
  });
});

describe("album jacket sound line and play bar", () => {
  it("can be moved like the other placed elements", async () => {
    const { LOOK_ELEMENTS } = await import("../presets");
    const byId = new Map(LOOK_ELEMENTS.album_jacket.map((d) => [d.id, d]));
    expect(byId.get("wave")?.move).toBe(true);
    expect(byId.get("progress")?.move).toBe(true);
    expect(byId.get("wave")?.label).toBe("소리 선");
  });
});
