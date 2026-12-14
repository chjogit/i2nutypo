import {
  amt,
  drawCharacterLayer,
  drawGrain,
  minSide,
  withMoved,
  type LookFrame,
  type LookRenderer,
} from "./frame";
import { drawBackdrop, drawWordLyrics } from "./kit";
import { hash01, hashSigned, withAlpha } from "./noise";

// W. Riso print poster: two spot inks on warm paper. A photo turns into one ink,
// big shapes overprint in the other, a halftone disc fades out at the edge, and
// the lyrics carry a second-ink copy a little off register.

const LYRIC_CELLS = [5, 6, 9, 10, 4, 8, 1, 2];

/** Where a line's overprinted shapes sit: hashed from the line number, so each line rearranges them. */
function shapeSlot(index: number, k: number): { x: number; y: number; r: number } {
  return {
    x: 0.12 + 0.76 * hash01(index, 40 + k),
    y: 0.14 + 0.72 * hash01(index, 50 + k),
    r: 0.22 + 0.18 * hash01(index, 60 + k),
  };
}

/** A circle, a half circle and a bar in the two inks, overprinted (multiply), easing to new spots each line. */
function drawShapes(f: LookFrame, amount: number): void {
  const { ctx, W, H, style } = f;
  const s = minSide(f);
  const idx = Math.max(0, f.hop?.index ?? 0);
  const ease = Math.min(1, Math.max(0, f.hop?.elapsed ?? 1) / 0.6);
  const k = 1 - Math.pow(1 - ease, 3);
  const inks = [style.accentColor, style.secondaryColor, style.accentColor];
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  for (let i = 0; i < 3; i++) {
    const a = shapeSlot(Math.max(0, idx - 1), i);
    const b = shapeSlot(idx, i);
    const x = W * (a.x + (b.x - a.x) * k);
    const y = H * (a.y + (b.y - a.y) * k);
    const r = s * (a.r + (b.r - a.r) * k);
    ctx.save();
    ctx.fillStyle = withAlpha(inks[i], 0.75 * amount);
    ctx.beginPath();
    if (i === 0) ctx.arc(x, y, r, 0, Math.PI * 2);
    else if (i === 1) ctx.arc(x, y, r, Math.PI, Math.PI * 2);
    else {
      ctx.translate(x, y);
      ctx.rotate(hashSigned(idx, 70) * 0.5);
      ctx.rect(-r, -r * 0.18, r * 2, r * 0.36);
    }
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/** A disc of halftone dots, big in the middle and shrinking to nothing at the rim. */
function drawHalftone(f: LookFrame, amount: number): void {
  const { ctx, W, H, style } = f;
  const s = minSide(f);
  const cx = W * 0.18;
  const cy = H * 0.78;
  const R = s * 0.42;
  const step = s * 0.022;
  withMoved(f, "halftone", { x: cx, y: cy }, () => {
    ctx.save();
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = withAlpha(style.textColor, 0.8 * amount);
    ctx.beginPath();
    for (let y = cy - R; y <= cy + R; y += step) {
      for (let x = cx - R; x <= cx + R; x += step) {
        const d = Math.hypot(x - cx, y - cy) / R;
        if (d >= 1) continue;
        const r = step * 0.5 * (1 - d);
        if (r < 0.4) continue;
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, Math.PI * 2);
      }
    }
    ctx.fill();
    ctx.restore();
  });
}

/** Registration marks (a circle and a cross) at two corners, and a thin paper margin. */
function drawMarks(f: LookFrame, amount: number): void {
  const { ctx, W, H, style } = f;
  const s = minSide(f);
  const m = s * 0.045;
  const r = s * 0.014;
  ctx.save();
  ctx.strokeStyle = withAlpha(style.textColor, 0.8 * amount);
  ctx.lineWidth = Math.max(1, s * 0.0016);
  for (const [x, y] of [
    [m, m],
    [W - m, H - m],
  ]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.moveTo(x - r * 1.7, y);
    ctx.lineTo(x + r * 1.7, y);
    ctx.moveTo(x, y - r * 1.7);
    ctx.lineTo(x, y + r * 1.7);
    ctx.stroke();
  }
  // Two small ink swatches, like a printer's color bar
  ctx.fillStyle = withAlpha(style.accentColor, amount);
  ctx.fillRect(W - m - r * 5, m - r * 0.6, r * 2, r * 1.2);
  ctx.fillStyle = withAlpha(style.secondaryColor, amount);
  ctx.fillRect(W - m - r * 2.6, m - r * 0.6, r * 2, r * 1.2);
  ctx.fillStyle = withAlpha(style.textColor, amount);
  ctx.fillRect(W - m - r * 0.2, m - r * 0.6, r * 2, r * 1.2);
  ctx.restore();
}

function decor(f: LookFrame): void {
  const shapes = amt(f, "shapes");
  if (shapes > 0) drawShapes(f, f.mixed ? shapes * 0.6 : shapes);
  const halftone = amt(f, "halftone");
  if (halftone > 0) drawHalftone(f, halftone);
  const marks = amt(f, "marks");
  if (marks > 0) drawMarks(f, marks);
}

function scene(f: LookFrame): void {
  const photo = amt(f, "photo");
  const { ctx, W, H, style } = f;
  drawBackdrop(f, `grayscale(1) contrast(${(1.2 + photo * 0.4).toFixed(2)})`, (g, r) => {
    g.ctx.fillStyle = g.style.bgColor;
    g.ctx.fillRect(r.x, r.y, r.w, r.h);
  });
  if (f.images.background) {
    // One-ink photo: black becomes the text ink, white stays paper
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = withAlpha(style.textColor, 0.35 + 0.65 * photo);
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = style.bgColor;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
  decor(f);
  drawCharacterLayer(f, { bounce: f.energy * 0.4, tilt: 0.02 });
}

function lyrics(f: LookFrame): void {
  const { style } = f;
  const off = amt(f, "misreg");
  drawWordLyrics(f, {
    cells: LYRIC_CELLS,
    size: [0.074, 0.11],
    weight: 900,
    font: "main",
    motion: "pop",
    motionAmount: amt(f, "pop"),
    color: style.textColor,
    accentColor: style.accentColor,
    tracking: -0.02,
    under:
      off > 0
        ? (ctx, w) => {
            // The second ink, slipped off register and drifting a hair, printed under the first
            const jitter = Math.sin(f.timeSec * 1.3 + w.width) * 0.01;
            ctx.globalCompositeOperation = "multiply";
            ctx.fillStyle = withAlpha(w.accent ? style.secondaryColor : style.accentColor, 0.9);
            ctx.fillText(w.text, -w.width / 2 + w.size * (0.05 + jitter) * off, w.size * 0.04 * off);
          }
        : undefined,
  });
}

function overlay(f: LookFrame): void {
  drawGrain(f, 0.9 * amt(f, "grain"), false);
}

export const risoPrint: LookRenderer = { scene, lyrics, overlay, decor };
