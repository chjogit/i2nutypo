import type { LyricLine } from "@/types/project";
import { css, parseColor, readableOn } from "../kinetic/color";
import { amt, drawCharacterLayer, drawGrain, isPortrait, minSide, type LookFrame, type LookRenderer } from "./frame";
import { drawBackdrop, gradientFallback } from "./kit";
import { clamp01, withAlpha } from "./noise";
import { textArea } from "./text-kit";

// Character tiles: every character of the line sits on its own small square
// tile (a cushion), translucent with a thin border. Tiles pop in one by one as
// the characters are sung, set in a serif, left of the middle and a little low.
// Marked words take the accent color on their tiles.

interface Tile {
  ch: string;
  /** Seconds from the start of the line at which this character is sung. */
  at: number;
  accent: boolean;
  /** A gap (between words) rather than a tile. */
  space: boolean;
  /** A row break before this tile. */
  br: boolean;
  /** Characters left in this word from here (1 on its last one). */
  left: number;
}

/** The line as tiles: one per character, word timing spread over the characters. */
export function tilesOf(line: LyricLine): Tile[] {
  const out: Tile[] = [];
  line.words.forEach((w, wi) => {
    const chars = Array.from(w.text);
    if (wi > 0 && (w.breakBefore ?? false)) out.push({ ch: "", at: w.startOffset, accent: false, space: false, br: true, left: 0 });
    else if (wi > 0 && /\s/.test(line.cleanText) && out.length) out.push({ ch: " ", at: w.startOffset, accent: false, space: true, br: false, left: 0 });
    const span = Math.max(0.05, w.endOffset - w.startOffset);
    chars.forEach((ch, ci) => {
      const at = w.chars && w.chars.length === chars.length ? w.chars[ci] : w.startOffset + (span * ci) / chars.length;
      out.push({ ch, at, accent: w.isAccent, space: /\s/.test(ch), br: false, left: chars.length - ci });
    });
  });
  return out;
}

function scene(f: LookFrame): void {
  drawBackdrop(f, "", gradientFallback(f.style.bgColor, f.style.secondaryColor));
  drawCharacterLayer(f, { bounce: f.energy * 0.2, tilt: 0 });
}

function lyrics(f: LookFrame): void {
  const line = f.line;
  if (!line) return;
  const { ctx, W, style } = f;
  const s = minSide(f);
  const a = textArea(f, 0.07);
  const fill = amt(f, "tiles");
  const border = amt(f, "border");
  const pop = amt(f, "pop");
  const all = tilesOf(line);
  // Rows: manual breaks first, then wrap to the tile count that fits
  let side = s * (isPortrait(f) ? 0.1 : 0.125) * style.fontScale * (line.isBigLine ? 1.08 : 1);
  const step = () => side * 1.1;
  const maxW = Math.min(a.w, W * (isPortrait(f) ? 0.86 : 0.62));
  const wrap = (): Tile[][] => {
    const rows: Tile[][] = [[]];
    const per = Math.max(3, Math.floor(maxW / step()));
    for (const t of all) {
      const row = rows[rows.length - 1];
      // Break between words: before a word that would not fit on this row (unless it alone is too long)
      const fresh = !t.space && !t.br && (row.length === 0 || row[row.length - 1].space);
      const full = fresh ? row.length + t.left > per && t.left <= per : row.length >= per && !t.space;
      if (t.br || (row.length > 0 && full)) rows.push([]);
      if (t.br) continue;
      if (t.space && rows[rows.length - 1].length === 0) continue;
      rows[rows.length - 1].push(t);
    }
    return rows.filter((r) => r.length);
  };
  let rows = wrap();
  // At most two rows: shrink the tiles until the line fits
  for (let i = 0; i < 6 && rows.length > 2; i++) {
    side *= 0.86;
    rows = wrap();
  }
  const w = (r: Tile[]) => r.reduce((x, t) => x + (t.space ? side * 0.4 : step()), 0);
  const x0 = a.x + (isPortrait(f) ? (a.w - Math.max(...rows.map(w))) / 2 : a.w * 0.04);
  const block = rows.length * step();
  const y0 = Math.min(a.y + a.h - block, a.y + a.h * 0.62 - block / 2);
  const exit = clamp01((line.endTime - f.timeSec) / 0.35);
  const ac = parseColor(style.accentColor) ?? { r: 255, g: 255, b: 255 };
  const onAccent = css(readableOn(ac));
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `500 ${(side * 0.66).toFixed(2)}px ${style.mainFont}`;
  rows.forEach((row, ri) => {
    let x = x0;
    const y = y0 + ri * step();
    for (const t of row) {
      if (t.space) {
        x += side * 0.4;
        continue;
      }
      const e = f.lineElapsed - t.at;
      if (e >= 0) {
        const k = clamp01(e / 0.22);
        const ease = 1 - Math.pow(1 - k, 3);
        // A little overshoot when "pop" is up
        const scale = 0.6 + 0.4 * ease + pop * 0.12 * Math.sin(Math.PI * k);
        const cx = x + side / 2;
        const cy = y + side / 2;
        ctx.save();
        ctx.globalAlpha = ease * exit;
        ctx.translate(cx, cy);
        ctx.scale(scale, scale);
        if (fill > 0) {
          ctx.fillStyle = t.accent ? withAlpha(style.accentColor, 0.55 + 0.4 * fill) : withAlpha(style.bgColor, 0.35 + 0.4 * fill);
          ctx.fillRect(-side / 2, -side / 2, side, side);
        }
        if (border > 0) {
          ctx.strokeStyle = withAlpha(t.accent ? style.accentColor : style.textColor, 0.35 + 0.5 * border);
          ctx.lineWidth = Math.max(1, side * 0.03);
          ctx.strokeRect(-side / 2 + 0.5, -side / 2 + 0.5, side - 1, side - 1);
        }
        ctx.fillStyle = t.accent && fill > 0 ? onAccent : t.accent ? style.accentColor : style.textColor;
        ctx.fillText(t.ch, 0, side * 0.03);
        ctx.restore();
      }
      x += step();
    }
  });
  ctx.restore();
}

function overlay(f: LookFrame): void {
  drawGrain(f, 0.5 * amt(f, "grain"), true);
}

export const charTiles: LookRenderer = { scene, lyrics, overlay };
