import type { LyricLine } from "@/types/project";
import type { Ctx2D } from "../motifs";
import { minSide, type LookFrame } from "./frame";
import type { Rect } from "./illustration";
import { clamp01 } from "./noise";
import type { LaidText } from "./screen-kit";
import { gapAfter, rowWidth, type PlacedWord } from "./words";

// Shared parts of the themes that draw their own lyrics (OWN_LYRIC_THEMES): word
// timing per placed item, and a karaoke fill that colors words in as they are sung.

/** How long one placed item (a word, or a character of a word timed by character) takes to sing, in seconds. */
export function itemSpan(line: LyricLine, it: PlacedWord): number {
  const word = line.words[it.index];
  if (!word) return 0.3;
  const whole = Math.max(0.08, word.endOffset - word.startOffset);
  if (!word.chars || word.chars.length < 2) return Math.min(1.6, whole);
  return Math.min(1.6, Math.max(0.05, whole / word.chars.length));
}

/** 0..1 of a placed item sung by now: 0 before it starts, 1 once its time is over. */
export function itemProgress(line: LyricLine, it: PlacedWord): number {
  if (it.e <= 0) return 0;
  return clamp01(it.e / itemSpan(line, it));
}

export interface SungOptions {
  /** Color of the part already sung. */
  sung: string;
  /** Color of the part still to come. */
  waiting: string;
  /** Color of a marked word once sung (defaults to sung). */
  accent?: string;
  align?: "left" | "center" | "right";
  /** Width the rows are aligned in (defaults to the widest row). */
  width?: number;
  /** Below 0.5 whole words switch color at once; from 0.5 the fill sweeps across each word as it is sung. */
  sweep?: number;
  /** Drawn behind each word before its text (shadows, glows, boxes). */
  under?: (ctx: Ctx2D, it: PlacedWord, x: number, baseline: number, sung: number) => void;
}

/**
 * Draws laid text with its top-left at (x, y), each word in the waiting color
 * with the sung color swept over it from the left as it is sung (karaoke
 * style). Leaves ctx state as it found it.
 */
export function drawSung(ctx: Ctx2D, t: LaidText, line: LyricLine, x: number, y: number, o: SungOptions): void {
  const sweep = o.sweep ?? 1;
  ctx.save();
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  t.rows.forEach((row, ri) => {
    const rw = rowWidth(row, t.gap);
    const span = o.width ?? t.widest;
    let cx = o.align === "center" ? x + (span - rw) / 2 : o.align === "right" ? x + span - rw : x;
    const by = y + ri * t.rowH + t.size * 0.98;
    for (const it of row) {
      const raw = itemProgress(line, it);
      // Below half a sweep, a word switches color whole as soon as it starts
      const p = sweep >= 0.5 ? raw : raw > 0 ? 1 : 0;
      o.under?.(ctx, it, cx, by, p);
      const done = it.accent && o.accent ? o.accent : o.sung;
      if (p < 1) {
        ctx.fillStyle = o.waiting;
        ctx.fillText(it.text, cx, by);
      }
      if (p > 0) {
        ctx.save();
        if (p < 1) {
          ctx.beginPath();
          ctx.rect(cx - t.size * 0.1, by - t.size * 1.2, it.w * p + t.size * 0.1, t.size * 1.6);
          ctx.clip();
        }
        ctx.fillStyle = done;
        ctx.fillText(it.text, cx, by);
        ctx.restore();
      }
      cx += it.w + gapAfter(row, it, t.gap);
    }
  });
  ctx.restore();
}

/** Where each item of laid text sits: left edge, baseline and its row, for drawing words one by one. */
export function placeItems(
  t: LaidText,
  x: number,
  y: number,
  align: "left" | "center" | "right" = "left",
  width?: number,
): { it: PlacedWord; x: number; baseline: number; row: number }[] {
  const out: { it: PlacedWord; x: number; baseline: number; row: number }[] = [];
  t.rows.forEach((row, ri) => {
    const rw = rowWidth(row, t.gap);
    const span = width ?? t.widest;
    let cx = align === "center" ? x + (span - rw) / 2 : align === "right" ? x + span - rw : x;
    const by = y + ri * t.rowH + t.size * 0.98;
    for (const it of row) {
      out.push({ it, x: cx, baseline: by, row: ri });
      cx += it.w + gapAfter(row, it, t.gap);
    }
  });
  return out;
}

/**
 * The frame minus margins, kept clear of the bottom subtitles when they show
 * (or the top when they moved there).
 */
export function textArea(f: LookFrame, margin = 0.07): Rect {
  const s = minSide(f);
  const m = s * margin;
  let top = m;
  let bottom = f.H - m;
  if (f.subtitleVisible) {
    if (f.subtitleTop) top = Math.max(top, f.H * 0.16);
    else bottom = Math.min(bottom, f.H * 0.8);
  }
  return { x: m, y: top, w: f.W - m * 2, h: Math.max(s * 0.2, bottom - top) };
}
