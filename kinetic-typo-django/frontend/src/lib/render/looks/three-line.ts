import type { LyricLine } from "@/types/project";
import {
  amt,
  backgroundSource,
  drawGrain,
  isPortrait,
  minSide,
  type LookFrame,
  type LookRenderer,
} from "./frame";
import { drawImageRect } from "./illustration";
import { clamp01, mixHex, withAlpha } from "./noise";
import { easeOut, layLine, type LaidText } from "./screen-kit";
import { getLookElement } from "./presets";
import { drawSung } from "./text-kit";

// Three lines: the picture dimmed (and softened) behind, and three lines of the
// song in a fixed box in the middle of the frame: the one just sung, the one
// being sung and the next, always at the same font size. Only the middle line is bold and bright, filling in word by
// word as it is sung; the sheet glides up by one line when the next line starts.

function scene(f: LookFrame): void {
  const { ctx, W, H, style } = f;
  const u = minSide(f) * 0.01;
  const soft = amt(f, "blur");
  const dim = amt(f, "dim");
  const img = f.images.background;
  const src = img ? backgroundSource(f, { x: 0, y: 0, w: W, h: H }) : null;
  if (img && src) {
    ctx.save();
    if (soft > 0) ctx.filter = `blur(${(u * 1.6 * soft).toFixed(1)}px)`;
    // A little larger than the frame, so the blur has no soft edge
    const pad = soft > 0 ? u * 3 : 0;
    drawImageRect(ctx, img, src, { x: -pad, y: -pad, w: W + pad * 2, h: H + pad * 2 });
    ctx.restore();
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, mixHex(style.bgColor, style.secondaryColor, 0.35));
    g.addColorStop(1, style.bgColor);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  f.beforeCharacter?.();
  if (dim > 0) {
    // Darkest across the middle, where the lyric box sits, so the lines read on any picture
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, withAlpha(style.bgColor, 0.3 * dim));
    g.addColorStop(0.5, withAlpha(style.bgColor, 0.62 * dim));
    g.addColorStop(1, withAlpha(style.bgColor, 0.4 * dim));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
}

/**
 * The fixed box the three lines sit in: centered on the frame, the same for
 * every line. `size` is the sung line's font size and never shrinks for a long
 * line (a long line wraps to more rows instead); `pitch` is the distance
 * between the middles of neighbouring lines, set by the "줄 간격" element.
 */
export function threeLineBox(
  W: number,
  H: number,
  portrait: boolean,
  fontScale = 1,
  spacing = 0.5,
): { x: number; y: number; w: number; h: number; size: number; ctxSize: number; pitch: number } {
  const u = Math.min(W, H) * 0.01;
  const size = u * (portrait ? 6.6 : 7.4) * fontScale;
  const ctxSize = size * 0.82;
  const w = W * (portrait ? 0.86 : 0.7);
  // At the default spacing (0.5) there is room for a two-row sung line between the context lines;
  // 0 brings the lines to 0.6x of that, 1 spreads them to 1.4x
  const pitch = (size * 1.2 * 1.5 + size * 0.55) * (0.6 + 0.8 * Math.min(1, Math.max(0, spacing)));
  const h = pitch * 2 + ctxSize * 1.2;
  return { x: (W - w) / 2, y: (H - h) / 2, w, h, size, ctxSize, pitch };
}

function lyrics(f: LookFrame): void {
  const { ctx, W, H, style } = f;
  const u = minSide(f) * 0.01;
  const context = amt(f, "context");
  const fill = amt(f, "fill");
  const glow = amt(f, "glow");
  // "줄 간격": switched off means the default spacing
  const sp = getLookElement(style.lookElements, f.preset, "spacing");
  const box = threeLineBox(W, H, isPortrait(f), style.fontScale, sp.on ? sp.amount : 0.5);
  const cy = box.y + box.h / 2;
  const lay = (line: LyricLine, now: boolean): LaidText => {
    // maxRows is high enough that layLine never shrinks the size: every line gets the same size
    const laid = layLine(f, ctx, line, f.timeSec - line.startTime, {
      size: now ? box.size : box.ctxSize,
      weight: now ? 700 : 400,
      family: style.mainFont,
      maxW: box.w,
      maxRows: 99,
      leading: 1.2,
    });
    // A context line keeps its one row in the box; the rest shows once it is sung
    return now ? laid : { ...laid, rows: laid.rows.slice(0, 1) };
  };

  const past = (f.recent ?? []).slice(-1);
  const now = f.line ?? past.pop() ?? null;
  // Fixed slots: the line before above the middle, the sung line in the middle, the next below
  const rows: { line: LyricLine; laid: LaidText; slot: number; now: boolean }[] = [];
  if (context > 0 && past.length && past[0] !== now)
    rows.push({ line: past[0], laid: lay(past[0], false), slot: -1, now: false });
  if (now) rows.push({ line: now, laid: lay(now, !!f.line), slot: 0, now: !!f.line });
  if (context > 0 && f.nextLine && f.nextLine !== now)
    rows.push({ line: f.nextLine, laid: lay(f.nextLine, false), slot: 1, now: false });
  if (!rows.length) return;
  // The sheet glides up by one slot when a new line starts
  const glide = f.line && rows[0].slot === -1 ? (1 - easeOut(f.lineElapsed / 0.45)) * box.pitch : 0;
  const mid = rows.find((r) => r.slot === 0);
  // A sung line too tall for its slot pushes the context lines out instead of shrinking
  const need = mid ? (mid.laid.rows.length * mid.laid.rowH) / 2 + box.ctxSize * 0.6 + box.size * 0.25 : 0;
  const extra = Math.max(0, need - box.pitch);

  ctx.save();
  ctx.shadowColor = withAlpha(style.bgColor, 0.55);
  ctx.shadowBlur = u * 1.2;
  for (const r of rows) {
    const h = r.laid.rows.length * r.laid.rowH;
    const center = cy + r.slot * (box.pitch + extra) + glide;
    const top = center - h / 2;
    ctx.font = `${r.now ? 700 : 400} ${r.laid.size.toFixed(2)}px ${style.mainFont}`;
    if (!r.now) {
      ctx.globalAlpha = 0.42 * Math.max(0.4, context);
      drawSung(ctx, r.laid, r.line, box.x, top, {
        sung: style.textColor,
        waiting: style.textColor,
        align: "center",
        width: box.w,
      });
      continue;
    }
    const out = clamp01((r.line.endTime - f.timeSec) / 0.3);
    ctx.globalAlpha = Math.max(0.6, out);
    if (glow > 0) {
      ctx.shadowColor = withAlpha(style.textColor, 0.4 * glow);
      ctx.shadowBlur = u * 2 * glow;
    }
    drawSung(ctx, r.laid, r.line, box.x, top, {
      sung: style.textColor,
      waiting: fill > 0 ? withAlpha(style.textColor, 0.6 - 0.3 * fill) : style.textColor,
      accent: style.accentColor,
      align: "center",
      width: box.w,
      sweep: fill > 0 ? 1 : 0,
    });
    ctx.shadowColor = withAlpha(style.bgColor, 0.55);
    ctx.shadowBlur = u * 1.2;
  }
  ctx.restore();
}

function overlay(f: LookFrame): void {
  drawGrain(f, 0.4 * amt(f, "grain"), true);
}

export const threeLine: LookRenderer = { scene, lyrics, overlay };
