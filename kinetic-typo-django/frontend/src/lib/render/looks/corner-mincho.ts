import { amt, drawCharacterLayer, drawGrain, minSide, type LookFrame, type LookRenderer } from "./frame";
import { drawBackdrop, gradientFallback } from "./kit";
import { withAlpha } from "./noise";
import { layLine } from "./screen-kit";
import { itemProgress, placeItems, textArea } from "./text-kit";

// Corner mincho: the illustration left as it is, and the line set in a large,
// thin serif split into two phrases at opposite corners, both running off the
// frame edge. Each line takes the other diagonal. Words come out of a soft blur
// as they are sung. Seen in illustrated cover MVs, not in short-form captions.

function scene(f: LookFrame): void {
  drawBackdrop(f, "", gradientFallback(f.style.bgColor, f.style.secondaryColor));
  drawCharacterLayer(f, { bounce: f.energy * 0.2, tilt: 0 });
}

function lyrics(f: LookFrame): void {
  const line = f.line;
  if (!line) return;
  const { ctx, W, style } = f;
  const s = minSide(f);
  const big = 0.6 + amt(f, "size") * 0.8;
  const bleed = amt(f, "bleed");
  const soft = amt(f, "fade");
  // A share of the frame height, like a quarter of it at the default
  const size = s * 0.19 * big * style.fontScale * (line.isBigLine ? 1.08 : 1);
  const laid = layLine(f, ctx, line, f.lineElapsed, {
    size,
    weight: 500,
    family: style.mainFont,
    maxW: W * (0.92 + bleed * 0.25),
    maxRows: 2,
    leading: 1.05,
  });
  // Always two phrases, one per corner: a line that fits on one row is split near its middle
  if (laid.rows.length === 1 && laid.rows[0].length >= 2) {
    const row = laid.rows[0];
    const total = row.reduce((w, it) => w + it.w, 0);
    let acc = 0;
    let cut = 1;
    for (let i = 0; i < row.length - 1; i++) {
      acc += row[i].w;
      cut = i + 1;
      if (acc >= total / 2) break;
    }
    laid.rows = [row.slice(0, cut), row.slice(cut)];
  }
  // Clear of the bottom subtitles when they show
  const area = textArea(f, 0.04);
  const index = f.hop?.index ?? 0;
  // Even lines: top left and bottom right; odd lines: top right and bottom left
  const flip = index % 2 === 1;
  const over = laid.size * 0.22 * bleed;
  const exit = Math.min(1, Math.max(0, (line.endTime - f.timeSec) / 0.35));
  ctx.save();
  ctx.font = `500 ${laid.size.toFixed(2)}px ${style.mainFont}`;
  ctx.textBaseline = "alphabetic";
  laid.rows.forEach((row, ri) => {
    const one = { ...laid, rows: [row] };
    const width = row.reduce((w, it) => w + it.w, 0) + laid.gap * Math.max(0, row.length - 1);
    const topRow = ri === 0;
    const leftSide = topRow !== flip;
    const x = leftSide ? -over : W - width + over;
    const y = topRow ? area.y - laid.size * 0.12 : area.y + area.h - laid.size * 1.02;
    for (const p of placeItems(one, x, y)) {
      const k = itemProgress(line, p.it);
      if (p.it.e < 0) continue;
      ctx.save();
      ctx.globalAlpha = Math.min(1, 0.15 + k * 1.2) * exit;
      if (soft > 0 && k < 1) ctx.filter = `blur(${((1 - k) * laid.size * 0.06 * soft).toFixed(1)}px)`;
      ctx.shadowColor = withAlpha(style.bgColor, 0.65);
      ctx.shadowBlur = laid.size * 0.12;
      ctx.fillStyle = p.it.accent ? style.accentColor : style.textColor;
      ctx.fillText(p.it.text, p.x, p.baseline);
      ctx.restore();
    }
  });
  ctx.restore();
}

function overlay(f: LookFrame): void {
  drawGrain(f, 0.5 * amt(f, "grain"), true);
}

export const cornerMincho: LookRenderer = { scene, lyrics, overlay };
