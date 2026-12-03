import { describe, expect, it } from "vitest";
import { CELLS, GRID } from "../layout";
import { keepOffCells, touchesBlocked } from "../keep-off";
import type { Box } from "../../text-bounds";

const W = 1280;
const H = 720;
const cells = (...on: number[]) => Array.from({ length: CELLS }, (_, c) => on.includes(c));
const moved = (b: Box, m: { scale: number; dx: number; dy: number }): Box => ({
  x0: b.x0 * m.scale + m.dx,
  y0: b.y0 * m.scale + m.dy,
  x1: b.x1 * m.scale + m.dx,
  y1: b.y1 * m.scale + m.dy,
});

describe("keepOffCells", () => {
  const line: Box = { x0: 200, y0: 200, x1: 700, y1: 300 }; // row 1, columns 0-2

  it("leaves lyrics alone when no red cell is under them", () => {
    expect(keepOffCells(line, cells(), W, H)).toBeNull();
    expect(keepOffCells(line, cells(15), W, H)).toBeNull();
  });

  it("moves lyrics off a red cell into free cells, at full size when they fit", () => {
    const red = cells(4, 5, 6);
    const m = keepOffCells(line, red, W, H)!;
    expect(m).not.toBeNull();
    expect(m.scale).toBe(1);
    expect(touchesBlocked(moved(line, m), red, W, H)).toBe(false);
  });

  it("moves as little as it can", () => {
    // Only the right column is red: the line slides left a little instead of jumping rows
    const red = cells(3, 7, 11, 15);
    const wide: Box = { x0: 500, y0: 200, x1: 1100, y1: 300 };
    const m = keepOffCells(wide, red, W, H)!;
    const b = moved(wide, m);
    expect(touchesBlocked(b, red, W, H)).toBe(false);
    expect(b.y0).toBeCloseTo(wide.y0);
  });

  it("shrinks lyrics that are too big for the free area and keeps them on the frame", () => {
    // Everything but the middle 2x2 is red
    const red = cells(0, 1, 2, 3, 4, 7, 8, 11, 12, 13, 14, 15);
    const big: Box = { x0: 100, y0: 100, x1: 1180, y1: 500 };
    const m = keepOffCells(big, red, W, H)!;
    const b = moved(big, m);
    expect(m.scale).toBeLessThan(1);
    expect(touchesBlocked(b, red, W, H)).toBe(false);
    expect(b.x0).toBeGreaterThanOrEqual(0);
    expect(b.y0).toBeGreaterThanOrEqual(0);
  });

  it("gives up when every cell is red", () => {
    expect(keepOffCells(line, cells(...Array.from({ length: GRID * GRID }, (_, i) => i)), W, H)).toBeNull();
  });

  it("ignores a box that only grazes a red cell", () => {
    const grazing: Box = { x0: 200, y0: 200, x1: 330, y1: 300 }; // 10px into column 1
    expect(keepOffCells(grazing, cells(5), W, H)).toBeNull();
  });
});
