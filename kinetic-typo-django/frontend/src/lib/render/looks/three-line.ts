import type { LyricLine } from "@/types/project";
import { amt, backgroundSource, drawGrain, isPortrait, minSide, type LookFrame, type LookRenderer } from "./frame";
import { drawImageRect } from "./illustration";
import { clamp01, mixHex, withAlpha } from "./noise";
import { easeOut, layLine, type LaidText } from "./screen-kit";
import { drawSung, textArea } from "./text-kit";

// Three lines: the picture dimmed (and softened) behind, and three lines of the
// song centered a little below the middle: the one just sung, the one being
// sung and the next. Only the middle line is bold and bright, filling in word by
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
    // Darker toward the lyric band, so the lines read on any picture
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, withAlpha(style.bgColor, 0.25 * dim));
    g.addColorStop(0.55, withAlpha(style.bgColor, 0.55 * dim));
    g.addColorStop(1, withAlpha(style.bgColor, 0.7 * dim));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
}

interface Row {
  line: LyricLine;
  laid: LaidText;
  h: number;
  now: boolean;
}

function lyrics(f: LookFrame): void {
  const { ctx, W, style } = f;
  const a = textArea(f, 0.08);
  const u = minSide(f) * 0.01;
  const context = amt(f, "context");
  const fill = amt(f, "fill");
  const glow = amt(f, "glow");
  const size = u * (isPortrait(f) ? 6.6 : 7.4) * style.fontScale;
  const maxW = Math.min(a.w, W * (isPortrait(f) ? 0.88 : 0.7));
  const lay = (line: LyricLine, now: boolean): LaidText =>
    layLine(f, ctx, line, f.timeSec - line.startTime, {
      size: now ? size : size * 0.82,
      weight: now ? 700 : 400,
      family: style.mainFont,
      maxW,
      maxRows: now ? 2 : 1,
      leading: 1.2,
    });

  const past = (f.recent ?? []).slice(-1);
  const now = f.line ?? past.pop() ?? null;
  const rows: Row[] = [];
  if (context > 0 && past.length && past[0] !== now) rows.push({ line: past[0], laid: lay(past[0], false), h: 0, now: false });
  if (now) rows.push({ line: now, laid: lay(now, !!f.line), h: 0, now: !!f.line });
  if (context > 0 && f.nextLine && f.nextLine !== now) rows.push({ line: f.nextLine, laid: lay(f.nextLine, false), h: 0, now: false });
  if (!rows.length) return;
  for (const r of rows) r.h = r.laid.rows.length * r.laid.rowH;
  const gap = size * 0.55;
  const at = Math.max(0, rows.findIndex((r) => r.line === now));
  // The current line's middle sits a little below the frame's middle
  let y = a.y + a.h * 0.64 - rows[at].h / 2;
  for (let i = at - 1; i >= 0; i--) y -= rows[i].h + gap;
  const prev = at > 0 ? rows[at - 1] : null;
  y += f.line && prev ? (1 - easeOut(f.lineElapsed / 0.45)) * (prev.h + gap) : 0;

  ctx.save();
  ctx.shadowColor = withAlpha(style.bgColor, 0.55);
  ctx.shadowBlur = u * 1.2;
  for (const r of rows) {
    const top = y;
    y += r.h + gap;
    const x = (W - r.laid.widest) / 2;
    ctx.font = `${r.now ? 700 : 400} ${r.laid.size.toFixed(2)}px ${style.mainFont}`;
    if (!r.now) {
      ctx.globalAlpha = 0.42 * Math.max(0.4, context);
      drawSung(ctx, r.laid, r.line, x, top, { sung: style.textColor, waiting: style.textColor, align: "center" });
      continue;
    }
    const out = clamp01((r.line.endTime - f.timeSec) / 0.3);
    ctx.globalAlpha = Math.max(0.6, out);
    if (glow > 0) {
      ctx.shadowColor = withAlpha(style.textColor, 0.4 * glow);
      ctx.shadowBlur = u * 2 * glow;
    }
    drawSung(ctx, r.laid, r.line, x, top, {
      sung: style.textColor,
      waiting: fill > 0 ? withAlpha(style.textColor, 0.6 - 0.3 * fill) : style.textColor,
      accent: style.accentColor,
      align: "center",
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
