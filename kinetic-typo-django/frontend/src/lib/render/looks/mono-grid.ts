import { easeOutExpo } from "../easing";
import {
  amt,
  drawCharacterLayer,
  drawGrain,
  minSide,
  withMoved,
  type LookFrame,
  type LookRenderer,
} from "./frame";
import { drawBackdrop, drawWordLyrics, gradientFallback } from "./kit";
import { hash01, withAlpha } from "./noise";

// U. Modern monochrome grid: white paper and black type, nothing else. Hairline
// columns, a line number and time code set small in the corners, a heavy rule
// that runs with the line, crop marks, and a panel that turns the frame inside
// out (black for white) and moves to a new edge on every line.

const COLUMNS = 12;

/** Thin column and baseline lines, like a layout grid left showing. */
function drawGrid(f: LookFrame, amount: number): void {
  const { ctx, W, H, style } = f;
  const s = minSide(f);
  const margin = s * 0.06;
  const colW = (W - margin * 2) / COLUMNS;
  ctx.save();
  ctx.strokeStyle = withAlpha(style.textColor, 0.12 * amount);
  ctx.lineWidth = Math.max(1, s * 0.0012);
  ctx.beginPath();
  for (let i = 0; i <= COLUMNS; i++) {
    const x = Math.round(margin + colW * i) + 0.5;
    ctx.moveTo(x, margin);
    ctx.lineTo(x, H - margin);
  }
  // A few rows across: thirds and the margins
  for (const y of [margin, H / 3, (H * 2) / 3, H - margin]) {
    ctx.moveTo(margin, Math.round(y) + 0.5);
    ctx.lineTo(W - margin, Math.round(y) + 0.5);
  }
  ctx.stroke();
  ctx.restore();
}

const two = (n: number): string => String(Math.max(0, Math.floor(n))).padStart(2, "0");

/** Line number top left and running time code top right, in small tabular type. */
function drawIndex(f: LookFrame, amount: number): void {
  const { ctx, W, style } = f;
  const s = minSide(f);
  const margin = s * 0.06;
  const size = s * 0.022;
  const n = (f.hop?.index ?? -1) + 1;
  const t = Math.max(0, f.timeSec);
  // Set on the grid: it stays put while other elements drift or hop (the user can still move it)
  withMoved(
    f,
    "index",
    { x: W / 2, y: margin + size },
    () => {
      ctx.save();
      ctx.globalAlpha = Math.min(1, 0.3 + amount * 0.7);
      ctx.fillStyle = style.textColor;
      ctx.font = `600 ${size}px ${style.accentFont}`;
      ctx.textBaseline = "bottom";
      ctx.textAlign = "left";
      ctx.fillText(n > 0 ? `No. ${two(n)}` : "No. 00", margin, margin + size * 1.6);
      ctx.textAlign = "right";
      ctx.fillText(`${two(t / 60)}:${two(t % 60)}`, W - margin, margin + size * 1.6);
      ctx.restore();
    },
    true,
  );
}

/** A heavy black rule along the bottom margin that fills as the line is sung. */
function drawRule(f: LookFrame, amount: number): void {
  const { ctx, W, H, style } = f;
  const s = minSide(f);
  const margin = s * 0.06;
  const y = H - margin + s * 0.012;
  const full = W - margin * 2;
  ctx.save();
  ctx.fillStyle = withAlpha(style.textColor, 0.15 * amount);
  ctx.fillRect(margin, y, full, Math.max(1, s * 0.0015));
  if (f.line) {
    const p = Math.min(1, Math.max(0, f.lineProgress));
    ctx.fillStyle = withAlpha(style.textColor, Math.min(1, 0.4 + amount * 0.6));
    ctx.fillRect(margin, y - s * 0.004, full * p, Math.max(2, s * 0.008));
  }
  ctx.restore();
}

/** Printer's crop marks just outside the margin at each corner. */
function drawCropMarks(f: LookFrame, amount: number): void {
  const { ctx, W, H, style } = f;
  const s = minSide(f);
  const m = s * 0.06;
  const arm = s * 0.03;
  const gap = s * 0.008;
  ctx.save();
  ctx.strokeStyle = withAlpha(style.textColor, 0.7 * amount);
  ctx.lineWidth = Math.max(1, s * 0.0015);
  ctx.beginPath();
  for (const [x, y, dx, dy] of [
    [m, m, -1, -1],
    [W - m, m, 1, -1],
    [m, H - m, -1, 1],
    [W - m, H - m, 1, 1],
  ]) {
    ctx.moveTo(x + dx * gap, y);
    ctx.lineTo(x + dx * (gap + arm), y);
    ctx.moveTo(x, y + dy * gap);
    ctx.lineTo(x, y + dy * (gap + arm));
  }
  ctx.stroke();
  ctx.restore();
}

/** Where this line's inverted panel sits: one of four edges, and how far in it reaches. */
export function invertPanel(
  f: Pick<LookFrame, "W" | "H" | "hop">,
  amount: number,
): { x: number; y: number; w: number; h: number } | null {
  const hop = f.hop;
  if (!hop || hop.index < 0 || amount <= 0) return null;
  const { W, H } = f;
  const reach = 0.22 + 0.26 * amount;
  const open = easeOutExpo(Math.min(1, Math.max(0, hop.elapsed) / 0.5));
  // Side panels and top/bottom bands take turns (the edge number's parity flips every line),
  // and which side or which band is picked from the line number
  const edge = (hop.index + 2 * Math.floor(hash01(hop.index, 913) * 2)) % 4;
  const wide = W * reach * open;
  const tall = H * reach * open;
  switch (edge) {
    case 0:
      return { x: 0, y: 0, w: wide, h: H };
    case 1:
      return { x: 0, y: H - tall, w: W, h: tall };
    case 2:
      return { x: W - wide, y: 0, w: wide, h: H };
    default:
      return { x: 0, y: 0, w: W, h: tall };
  }
}

/** Turns everything under the panel inside out, lyrics included (white paper goes black, black type goes white). */
function drawInvert(f: LookFrame, amount: number): void {
  // Only over this theme's own white and black: on another theme's picture it would shift every color
  if (f.mixed || f.style.lookPreset !== "mono_grid") return;
  const r = invertPanel(f, amount);
  if (!r || r.w <= 0 || r.h <= 0) return;
  const { ctx } = f;
  ctx.save();
  ctx.globalCompositeOperation = "difference";
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.restore();
}

function decor(f: LookFrame): void {
  const grid = amt(f, "grid");
  if (grid > 0) drawGrid(f, grid);
  const crop = amt(f, "crop");
  if (crop > 0) drawCropMarks(f, crop);
  const rule = amt(f, "rule");
  if (rule > 0) drawRule(f, rule);
  const index = amt(f, "index");
  if (index > 0) drawIndex(f, index);
}

function scene(f: LookFrame): void {
  const paper = amt(f, "paper");
  // A picture turns black and white and fades toward the paper, so black type stays on top of it
  drawBackdrop(
    f,
    `grayscale(1) contrast(${(1.1 + paper * 0.2).toFixed(2)}) brightness(${(1 + paper * 0.35).toFixed(2)})`,
    gradientFallback(f.style.bgColor, f.style.bgColor),
  );
  if (f.images.background && paper > 0) {
    const { ctx, W, H } = f;
    ctx.save();
    ctx.fillStyle = withAlpha(f.style.bgColor, 0.55 * paper);
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
  decor(f);
  drawCharacterLayer(f, { bounce: f.energy * 0.3, tilt: 0 });
}

function lyrics(f: LookFrame): void {
  const { style } = f;
  drawWordLyrics(f, {
    cells: [5, 6, 9, 10, 4, 8, 1, 2, 13, 14],
    size: [0.064, 0.092],
    weight: 800,
    font: "main",
    motion: "slide",
    motionAmount: amt(f, "slide"),
    color: style.textColor,
    accentColor: style.accentColor,
    align: "left",
    tracking: -0.03,
  });
}

function overlay(f: LookFrame): void {
  const invert = amt(f, "invert");
  if (invert > 0) drawInvert(f, invert);
  drawGrain(f, 0.6 * amt(f, "grain"), false);
}

export const monoGrid: LookRenderer = { scene, lyrics, overlay, decor };
