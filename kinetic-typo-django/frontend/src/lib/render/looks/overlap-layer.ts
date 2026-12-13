import type { LyricLine } from "@/types/project";
import type { Ctx2D } from "../motifs";
import { effectiveStyle } from "../style-mode";
import { recordTextBounds, type Box } from "../text-bounds";
import type { LookFrame } from "./frame";
import { keepOffCells } from "./keep-off";
import { withAlpha } from "./noise";

// Overlapping ("&") lines are drawn by the lyric theme like any line, with
// their own motion and timing, on a scratch canvas, then copied smaller with
// a tint of the accent color, so a chorus or second voice reads as a second
// layer. Where one sits comes from where its main line rests, never from how
// that line is moving: the main line flying in, bouncing or leaving does not
// carry the overlapping line with it. Dragging the main line does not move it
// either; each line keeps its own position offset.

/** Size of an overlapping line next to the main one. */
const OVERLAP_SCALE = 0.6;
/** Widest an overlapping line may be, as a share of the frame. */
const MAX_WIDTH_SHARE = 0.9;
const TINT_ALPHA = 0.35;
const LAYER_ALPHA = 0.92;
/** Share of a line's length at which it is measured as it stands once sung. */
const REST_SHARE = 0.9;

let scratch: OffscreenCanvas | null = null;

function scratchContext(w: number, h: number): OffscreenCanvasRenderingContext2D | null {
  if (typeof OffscreenCanvas === "undefined") return null;
  if (!scratch || scratch.width !== w || scratch.height !== h) scratch = new OffscreenCanvas(w, h);
  return scratch.getContext("2d");
}

/** How a line is drawn: as it moves at the frame's time, or at rest once sung. */
export interface OverlapDraw {
  moving(g: LookFrame): () => void;
  resting(g: LookFrame): () => void;
}

/** The frame for drawing one line on its own, `elapsed` seconds after it starts. */
export function lineFrame(f: LookFrame, line: LyricLine, ctx: Ctx2D, elapsed: number): LookFrame {
  const dur = Math.max(0.01, line.endTime - line.startTime);
  return {
    ...f,
    ctx,
    line,
    nextLine: null,
    overlaps: [],
    overlapParents: [],
    overlapIndices: [],
    timeSec: line.startTime + elapsed,
    lineElapsed: elapsed,
    lineProgress: Math.min(1, Math.max(0, elapsed / dur)),
    style: effectiveStyle(f.style, line),
    textBounds: undefined,
  };
}

/** Seconds into a line at which it stands whole (all words in, before it leaves). */
export function restElapsed(line: LyricLine): number {
  const dur = Math.max(0.01, line.endTime - line.startTime);
  return Math.max(0, Math.min(dur - 0.3, dur * REST_SHARE));
}

/**
 * Where an overlapping line goes, in canvas pixels: its resting box `own`
 * scaled down and set under the main line's resting box `anchor` (or above
 * it when there is no room below), then moved by its own offset. `below` and
 * `above` stack several overlapping lines away from the main one.
 */
export function placeOverlap(
  own: Box,
  anchor: Box | null,
  slot: { below: number; above: number },
  o: { cw: number; ch: number; offsetX: number; offsetY: number; bottomLimit: number; topLimit: number },
): { scale: number; x: number; y: number } {
  const { cw, ch } = o;
  const gap = Math.min(cw, ch) * 0.025;
  const bw = Math.max(1, own.x1 - own.x0);
  const bh = Math.max(1, own.y1 - own.y0);
  const scale = Math.min(OVERLAP_SCALE, (cw * MAX_WIDTH_SHARE) / bw);
  const dw = bw * scale;
  const dh = bh * scale;
  let y: number;
  if (slot.below + dh <= o.bottomLimit || slot.above - dh < o.topLimit) {
    y = Math.min(slot.below, o.bottomLimit - dh);
    slot.below = y + dh + gap;
  } else {
    y = slot.above - dh;
    slot.above = y - gap;
  }
  const centerX = anchor ? (anchor.x0 + anchor.x1) / 2 : cw / 2;
  const margin = cw * 0.03;
  const x = Math.min(cw - margin - dw, Math.max(margin, centerX - dw / 2)) + o.offsetX * cw;
  return { scale, x, y: y + o.offsetY * ch };
}

/**
 * Draws f.overlaps, each with its own motion, beside where its main line
 * rests. Without OffscreenCanvas nothing is drawn; the subtitles still show
 * the line.
 */
export function drawOverlapLines(f: LookFrame, draw: OverlapDraw): void {
  const overlaps = f.overlaps ?? [];
  if (overlaps.length === 0) return;
  const { ctx } = f;
  const base = ctx.getTransform();
  const canvas = (ctx as CanvasRenderingContext2D).canvas as { width: number; height: number } | undefined;
  const cw = canvas && canvas.width > 0 ? canvas.width : Math.round(f.W * (Math.hypot(base.a, base.b) || 1));
  const ch =
    canvas && canvas.height > 0 ? canvas.height : Math.round(f.H * (Math.hypot(base.c, base.d) || 1));
  const sctx = scratchContext(cw, ch);
  if (!sctx) return;
  const sc: Ctx2D = sctx;

  // The whole video's lyric offset, without the main line's own one: moving the main line leaves these alone
  const own = f.line;
  const shift = {
    x: f.lyricShift.x - (own?.offsetX ?? 0) * f.W,
    y: f.lyricShift.y - (own?.offsetY ?? 0) * f.H,
  };
  const paint = (make: () => () => void): Box | null => {
    sctx.setTransform(1, 0, 0, 1, 0, 0);
    sctx.clearRect(0, 0, cw, ch);
    sctx.setTransform(base);
    sctx.translate(shift.x, shift.y);
    return recordTextBounds(sc, make());
  };
  const resting = (line: LyricLine) => paint(() => draw.resting(lineFrame(f, line, sc, restElapsed(line))));

  const bottomLimit = ch * (f.subtitleVisible ? 0.8 : 0.95);
  const topLimit = ch * (f.subtitleTop ? 0.2 : 0.04);
  const slots = new Map<LyricLine | null, { below: number; above: number; anchor: Box | null }>();

  overlaps.forEach((line, k) => {
    const parent = f.overlapParents?.[k] ?? null;
    let slot = slots.get(parent);
    if (!slot) {
      let anchor = parent ? resting(parent) : null;
      // The main line is moved off red cells as it stands; its resting box moves the same way
      const off = anchor ? keepOffCells(anchor, f.blocked, cw, ch) : null;
      if (anchor && off) {
        anchor = {
          x0: anchor.x0 * off.scale + off.dx,
          y0: anchor.y0 * off.scale + off.dy,
          x1: anchor.x1 * off.scale + off.dx,
          y1: anchor.y1 * off.scale + off.dy,
        };
      }
      const gap = Math.min(cw, ch) * 0.025;
      slot = {
        anchor,
        below: anchor ? anchor.y1 + gap : ch * 0.5,
        above: anchor ? anchor.y0 - gap : ch * 0.5,
      };
      slots.set(parent, slot);
    }

    const rest = resting(line);
    if (!rest) return;
    const at = placeOverlap(rest, slot.anchor, slot, {
      cw,
      ch,
      offsetX: line.offsetX,
      offsetY: line.offsetY,
      bottomLimit,
      topLimit,
    });
    let scale = at.scale;
    let dx = at.x - at.scale * rest.x0;
    let dy = at.y - at.scale * rest.y0;
    const placed = (): Box => ({
      x0: rest.x0 * scale + dx,
      y0: rest.y0 * scale + dy,
      x1: rest.x1 * scale + dx,
      y1: rest.y1 * scale + dy,
    });
    // Like the main line, an overlapping one stays off the red cells
    const off = keepOffCells(placed(), f.blocked, cw, ch);
    if (off) {
      scale *= off.scale;
      dx = dx * off.scale + off.dx;
      dy = dy * off.scale + off.dy;
    }

    // The line as it moves now, in its own time, where it would stand at full size
    const drawn = paint(() => draw.moving(lineFrame(f, line, sc, f.timeSec - line.startTime)));
    if (drawn) {
      // Tint only what the theme drew
      sctx.setTransform(1, 0, 0, 1, 0, 0);
      sctx.globalCompositeOperation = "source-atop";
      sctx.fillStyle = withAlpha(f.style.accentColor, TINT_ALPHA);
      sctx.fillRect(0, 0, cw, ch);
      sctx.globalCompositeOperation = "source-over";

      ctx.save();
      ctx.setTransform(scale, 0, 0, scale, dx, dy);
      ctx.globalAlpha = LAYER_ALPHA;
      ctx.drawImage(scratch as OffscreenCanvas, 0, 0);
      ctx.restore();
    }
    const index = f.overlapIndices?.[k];
    if (f.textBounds && index !== undefined && index >= 0) {
      (f.textBounds.overlaps ??= []).push({ index, box: placed() });
    }
  });
}
