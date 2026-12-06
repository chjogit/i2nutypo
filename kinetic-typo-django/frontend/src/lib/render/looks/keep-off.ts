import type { Box } from "../text-bounds";
import { GRID } from "./layout";

/** Moves and shrinks drawn lyrics: p' = scale * p + (dx, dy), in canvas pixels. */
export interface KeepOffMove {
  scale: number;
  dx: number;
  dy: number;
}

/** A red cell may be grazed by this share of its width or height (glyph overhang, glow) before the lyrics move. */
const GRAZE = 0.06;
/** Room kept between the lyrics and the edges of the free area (red cells and the frame), as a share of a cell. */
const MARGIN = 0.08;
/** The lyrics are never shrunk below this; a smaller free area is filled as far as it goes. */
const MIN_SCALE = 0.3;

/** A middle that keeps a half-size `half` span inside 0..size where it fits. */
const clampMid = (mid: number, half: number, size: number): number =>
  half * 2 >= size ? size / 2 : Math.min(Math.max(mid, half), size - half);

const overlapsCell = (b: Box, cw: number, ch: number, cell: number): boolean => {
  const x0 = (cell % GRID) * cw;
  const y0 = Math.floor(cell / GRID) * ch;
  const ox = Math.min(b.x1, x0 + cw) - Math.max(b.x0, x0);
  const oy = Math.min(b.y1, y0 + ch) - Math.max(b.y0, y0);
  return ox > cw * GRAZE && oy > ch * GRAZE;
};

/** True when the box covers part of a cell the lyrics must keep out of. */
export function touchesBlocked(
  box: Box,
  blocked: readonly boolean[],
  width: number,
  height: number,
): boolean {
  const cw = width / GRID;
  const ch = height / GRID;
  return blocked.some((on, c) => on && overlapsCell(box, cw, ch, c));
}

/**
 * Where to put lyrics whose box (canvas pixels on a width x height canvas)
 * lands on blocked cells: into the free block of cells that keeps them
 * largest and moves them least, shrunk only when the block is too small.
 * Null when the box is already clear, or when every cell is blocked.
 */
export function keepOffCells(
  box: Box,
  blocked: readonly boolean[],
  width: number,
  height: number,
): KeepOffMove | null {
  if (!blocked.some(Boolean) || !touchesBlocked(box, blocked, width, height)) return null;
  const cw = width / GRID;
  const ch = height / GRID;
  const bw = Math.max(1, box.x1 - box.x0);
  const bh = Math.max(1, box.y1 - box.y0);
  const cx = (box.x0 + box.x1) / 2;
  const cy = (box.y0 + box.y1) / 2;
  const diag = Math.hypot(width, height);
  const free = (c0: number, c1: number, r0: number, r1: number) => {
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (blocked[r * GRID + c]) return false;
    return true;
  };

  let best: (KeepOffMove & { score: number }) | null = null;
  for (let r0 = 0; r0 < GRID; r0++)
    for (let r1 = r0; r1 < GRID; r1++)
      for (let c0 = 0; c0 < GRID; c0++)
        for (let c1 = c0; c1 < GRID; c1++) {
          if (!free(c0, c1, r0, r1)) continue;
          const pad = Math.min(cw, ch) * MARGIN;
          const x0 = c0 * cw + pad;
          const x1 = (c1 + 1) * cw - pad;
          const y0 = r0 * ch + pad;
          const y1 = (r1 + 1) * ch - pad;
          const fit = Math.min(1, (x1 - x0) / bw, (y1 - y0) / bh);
          const scale = Math.max(MIN_SCALE, fit);
          const hw = (bw * scale) / 2;
          const hh = (bh * scale) / 2;
          // The closest spot to where the lyrics were that keeps them inside the block, and on the frame
          const nx = clampMid(
            x1 - x0 >= hw * 2 ? Math.min(Math.max(cx, x0 + hw), x1 - hw) : (x0 + x1) / 2,
            hw,
            width,
          );
          const ny = clampMid(
            y1 - y0 >= hh * 2 ? Math.min(Math.max(cy, y0 + hh), y1 - hh) : (y0 + y1) / 2,
            hh,
            height,
          );
          const score = fit - (0.35 * Math.hypot(nx - cx, ny - cy)) / diag;
          if (!best || score > best.score + 1e-9)
            best = { scale, dx: nx - scale * cx, dy: ny - scale * cy, score };
        }
  if (!best) return null;
  return { scale: best.scale, dx: best.dx, dy: best.dy };
}
