import type { LyricLine } from "@/types/project";
import { amt, drawCharacterLayer, drawGrain, drawVignette, minSide, type LookFrame, type LookRenderer } from "./frame";
import { drawBackdrop, gradientFallback } from "./kit";
import { withAlpha } from "./noise";
import { layLine } from "./screen-kit";
import { drawSung } from "./text-kit";

// Giant word: one word of the line set larger than the frame, its letters
// dropping in one by one, and the whole line small along the bottom, filling in
// as it is sung. Whether an illustration stands in front of the word or behind
// it is the illustration's own "in front of the lyrics" setting.

/** The word to blow up: the first marked word, else the longest one. */
export function giantWordOf(line: LyricLine): string {
  const marked = line.words.find((w) => w.isAccent);
  if (marked) return marked.text;
  return line.words.reduce((best, w) => (w.text.length > best.length ? w.text : best), "");
}

function drawGiant(f: LookFrame, amount: number): void {
  const line = f.line;
  if (!line || f.lineElapsed < 0) return;
  const word = giantWordOf(line);
  if (!word) return;
  const { ctx, W, H, style } = f;
  const glow = amt(f, "glow");
  const exit = Math.min(1, Math.max(0, (line.endTime - f.timeSec) / 0.4));
  const chars = Array.from(word);
  ctx.save();
  let size = H * 0.6;
  ctx.font = `800 ${size}px ${style.accentFont}`;
  // Wider than the frame is fine (it is cut at the edges), but not by much
  const w = ctx.measureText(word).width;
  if (w > W * 1.08) size *= (W * 1.08) / w;
  ctx.font = `800 ${size.toFixed(1)}px ${style.accentFont}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  const total = ctx.measureText(word).width;
  // A little above the middle, so the character in front covers its lower half
  const cy = H * 0.42;
  let x = (W - total) / 2;
  ctx.globalAlpha = Math.min(1, 0.4 + 0.6 * amount) * exit;
  if (glow > 0) {
    ctx.shadowColor = withAlpha(style.secondaryColor, 0.8);
    ctx.shadowBlur = size * 0.06 * glow;
  }
  ctx.fillStyle = style.textColor;
  chars.forEach((ch, i) => {
    const cw = ctx.measureText(ch).width;
    // Each character drops in, one after another, and lands crisp
    const k = Math.min(1, Math.max(0, (f.lineElapsed - i * 0.06) / 0.35));
    const e = 1 - Math.pow(1 - k, 3);
    if (k > 0) {
      ctx.save();
      ctx.translate(x + cw / 2, cy + (1 - e) * size * 0.12);
      const sc = 1.12 - 0.12 * e;
      ctx.scale(sc, sc);
      ctx.globalAlpha *= e;
      ctx.fillText(ch, -cw / 2, 0);
      ctx.restore();
    }
    x += cw;
  });
  ctx.restore();
}

function scene(f: LookFrame): void {
  drawBackdrop(f, "", gradientFallback(f.style.bgColor, f.style.secondaryColor));
  drawCharacterLayer(f, { bounce: f.energy * 0.2, tilt: 0 });
}

function lyrics(f: LookFrame): void {
  const line = f.line;
  if (!line) return;
  // The giant word is part of the lyrics, so an illustration set "in front of the
  // lyrics" in the illustration panel stands in front of it, and one left behind them
  // sits behind it: the user picks the order per illustration
  // Always drawn; the element only sets how strongly it shows
  drawGiant(f, amt(f, "giant"));
}

/** The whole line, small along the bottom: drawn over the front illustrations so it always reads. */
function over(f: LookFrame): void {
  const line = f.line;
  if (!line) return;
  // The line always shows; the element only sets how strongly it reads
  const small = amt(f, "small");
  const { ctx, W, H, style } = f;
  const s = minSide(f);
  const laid = layLine(f, ctx, line, f.lineElapsed, {
    size: s * 0.058 * style.fontScale,
    weight: 600,
    family: style.mainFont,
    maxW: W * 0.7,
    maxRows: 2,
    leading: 1.3,
  });
  const exit = Math.min(1, Math.max(0, (line.endTime - f.timeSec) / 0.3));
  const y = (f.subtitleVisible && !f.subtitleTop ? H * 0.78 : H * 0.9) - laid.rows.length * laid.rowH;
  ctx.save();
  ctx.globalAlpha = (0.55 + 0.45 * small) * exit;
  ctx.font = `600 ${laid.size.toFixed(2)}px ${style.mainFont}`;
  ctx.letterSpacing = `${(laid.size * 0.04).toFixed(1)}px`;
  ctx.shadowColor = withAlpha(style.bgColor, 0.85);
  ctx.shadowBlur = laid.size * 0.4;
  drawSung(ctx, laid, line, (W - laid.widest) / 2, y, {
    sung: style.textColor,
    waiting: withAlpha(style.textColor, 0.45),
    accent: style.accentColor,
    align: "center",
  });
  ctx.restore();
}

function overlay(f: LookFrame): void {
  const v = amt(f, "vignette");
  if (v > 0) drawVignette(f, 0.5 * v);
  drawGrain(f, 0.5 * amt(f, "grain"), true);
}

export const giantBehind: LookRenderer = { scene, lyrics, over, overlay };
