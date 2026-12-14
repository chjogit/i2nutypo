import { describe, expect, it } from "vitest";
import { bubblePath, planePath } from "../social-feed";

/** Records the points a path visits and the arc it draws. */
function recorder() {
  const pts: [number, number][] = [];
  const arcs: number[][] = [];
  const ctx = {
    beginPath: () => {},
    closePath: () => {},
    moveTo: (x: number, y: number) => pts.push([x, y]),
    lineTo: (x: number, y: number) => pts.push([x, y]),
    arc: (...a: number[]) => arcs.push(a),
  } as unknown as CanvasRenderingContext2D;
  return { ctx, pts, arcs };
}

describe("feed action icons", () => {
  it("draws the paper plane with its nose up and to the right, inside its box", () => {
    const { ctx, pts } = recorder();
    planePath(ctx, 100, 100, 10);
    for (const [x, y] of pts) {
      expect(Math.abs(x - 100)).toBeLessThanOrEqual(11);
      expect(Math.abs(y - 100)).toBeLessThanOrEqual(11);
    }
    const nose = pts[0];
    expect(nose[0]).toBe(Math.max(...pts.map((p) => p[0])));
    expect(nose[1]).toBe(Math.min(...pts.map((p) => p[1])));
  });

  it("leaves the bubble's gap where its tail is, at the lower left", () => {
    const { ctx, pts, arcs } = recorder();
    bubblePath(ctx, 0, 0, 10);
    const [, , r, from, to] = arcs[0];
    // The arc goes all the way round but for the gap between its ends
    const gap = 2 * Math.PI - (to - from);
    expect(gap).toBeGreaterThan(0);
    expect(gap).toBeLessThan(Math.PI / 4);
    const mid = (from + to) / 2 + Math.PI; // middle of the gap
    expect(Math.cos(mid)).toBeLessThan(0); // left
    expect(Math.sin(mid)).toBeGreaterThan(0); // below (canvas y grows down)
    const [tx, ty] = pts[0];
    expect(tx).toBeLessThan(-r);
    expect(ty).toBeGreaterThan(r);
  });
});
