import type { Ctx2D } from "./motifs";

/** An area of the canvas in canvas pixels. */
export interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** Where the last frame drew its lyrics, for the preview's text box handles. */
export interface TextBounds {
  lyrics: Box | null;
  /** Movable theme elements drawn this frame, at their pivot (canvas pixels), for the preview's drag handles. */
  elements?: ElementSpot[];
  /** Overlapping ("&") lines drawn this frame (canvas pixels), each with its index in the project's lines. */
  overlaps?: { index: number; box: Box }[];
}

export interface ElementSpot {
  preset: string;
  id: string;
  x: number;
  y: number;
}

/** Text drawn fainter than this (ghost words, fades) does not grow the box. */
const MIN_ALPHA = 0.05;

/**
 * Runs draw and returns the canvas area covered by every fillText and
 * strokeText it made, through whatever transform was current, or null when it
 * drew no text. ctx's own methods are put back afterwards.
 */
export function recordTextBounds(ctx: Ctx2D, draw: () => void): Box | null {
  const box: Box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  const fillText = ctx.fillText;
  const strokeText = ctx.strokeText;

  const add = (text: string, x: number, y: number, maxWidth?: number) => {
    if (ctx.globalAlpha < MIN_ALPHA || !text) return;
    const m = ctx.measureText(text);
    const squeeze = maxWidth !== undefined && m.width > maxWidth ? maxWidth / m.width : 1;
    const left = x - m.actualBoundingBoxLeft * squeeze;
    const right = x + m.actualBoundingBoxRight * squeeze;
    const top = y - m.actualBoundingBoxAscent;
    const bottom = y + m.actualBoundingBoxDescent;
    const t = ctx.getTransform();
    const glyph: Box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
    for (const [px, py] of [
      [left, top],
      [right, top],
      [left, bottom],
      [right, bottom],
    ]) {
      const p = t.transformPoint({ x: px, y: py });
      glyph.x0 = Math.min(glyph.x0, p.x);
      glyph.y0 = Math.min(glyph.y0, p.y);
      glyph.x1 = Math.max(glyph.x1, p.x);
      glyph.y1 = Math.max(glyph.y1, p.y);
    }
    // Glows are drawn as a glyph far off the canvas whose shadow lands in place: count the shadow, not the glyph
    const k = Math.sqrt(Math.abs(t.a * t.d - t.b * t.c)) || 1;
    const sx = (Number(ctx.shadowOffsetX) || 0) * k;
    const sy = (Number(ctx.shadowOffsetY) || 0) * k;
    const canvas = (ctx as { canvas?: { width?: number; height?: number } }).canvas;
    const cw = canvas?.width ?? Infinity;
    const chh = canvas?.height ?? Infinity;
    const onCanvas = (b: Box) => b.x1 > 0 && b.y1 > 0 && b.x0 < cw && b.y0 < chh;
    const marks = [glyph];
    if (sx !== 0 || sy !== 0) {
      const shadow = { x0: glyph.x0 + sx, y0: glyph.y0 + sy, x1: glyph.x1 + sx, y1: glyph.y1 + sy };
      if (!onCanvas(glyph) && onCanvas(shadow)) marks[0] = shadow;
      else marks.push(shadow);
    }
    for (const m of marks) {
      box.x0 = Math.min(box.x0, m.x0);
      box.y0 = Math.min(box.y0, m.y0);
      box.x1 = Math.max(box.x1, m.x1);
      box.y1 = Math.max(box.y1, m.y1);
    }
  };

  ctx.fillText = (text: string, x: number, y: number, maxWidth?: number) => {
    add(text, x, y, maxWidth);
    fillText.call(ctx, text, x, y, maxWidth);
  };
  ctx.strokeText = (text: string, x: number, y: number, maxWidth?: number) => {
    add(text, x, y, maxWidth);
    strokeText.call(ctx, text, x, y, maxWidth);
  };
  try {
    draw();
  } finally {
    Reflect.deleteProperty(ctx, "fillText");
    Reflect.deleteProperty(ctx, "strokeText");
  }
  return Number.isFinite(box.x0) ? box : null;
}
