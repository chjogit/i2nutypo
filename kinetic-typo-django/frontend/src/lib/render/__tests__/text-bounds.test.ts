import { describe, expect, it } from "vitest";
import type { Ctx2D } from "../motifs";
import { recordTextBounds } from "../text-bounds";

/** A context that measures every glyph as 100 x 20 and keeps a translate-only transform. */
class FakeCtx {
  canvas = { width: 1280, height: 720 };
  globalAlpha = 1;
  shadowOffsetX = 0;
  shadowOffsetY = 0;
  private e = 0;
  fillText(): void {}
  strokeText(): void {}
  measureText() {
    return {
      width: 100,
      actualBoundingBoxLeft: 0,
      actualBoundingBoxRight: 100,
      actualBoundingBoxAscent: 20,
      actualBoundingBoxDescent: 0,
    };
  }
  getTransform() {
    const e = this.e;
    return {
      a: 1,
      b: 0,
      c: 0,
      d: 1,
      e,
      f: 0,
      transformPoint: (p: { x: number; y: number }) => ({ x: p.x + e, y: p.y }),
    };
  }
  shift(x: number): void {
    this.e = x;
  }
}
const fakeCtx = () => new FakeCtx();

describe("recordTextBounds", () => {
  it("measures the text drawn", () => {
    const ctx = fakeCtx();
    expect(recordTextBounds(ctx as unknown as Ctx2D, () => {})).toBeNull();
    const box2 = recordTextBounds(ctx as unknown as Ctx2D, () =>
      (ctx as unknown as Ctx2D).fillText("a", 50, 100),
    );
    expect(box2).toEqual({ x0: 50, y0: 80, x1: 150, y1: 100 });
  });

  it("counts a glow drawn off the canvas where its shadow lands, not where the glyph is", () => {
    const ctx = fakeCtx();
    const far = 1280 * 2 + 2000;
    const box = recordTextBounds(ctx as unknown as Ctx2D, () => {
      (ctx as unknown as Ctx2D).fillText("a", 50, 100);
      ctx.shift(far);
      ctx.shadowOffsetX = -far;
      (ctx as unknown as Ctx2D).fillText("b", 300, 100);
      ctx.shift(0);
      ctx.shadowOffsetX = 0;
    });
    expect(box).toEqual({ x0: 50, y0: 80, x1: 400, y1: 100 });
  });
});
