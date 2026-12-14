import {
  amt,
  drawCharacterLayer,
  drawGrain,
  lyricRegion,
  minSide,
  withMoved,
  type LookFrame,
  type LookRenderer,
} from "./frame";
import { drawBackdrop, drawWordLyrics } from "./kit";
import { hash01, mixHex, withAlpha } from "./noise";

// V. Aura gradient: a few large blurred color fields that drift and melt into
// each other on soft paper, a hairline circle, and thin type that comes into
// focus. All colors come from the theme's four colors.

const LYRIC_CELLS = [5, 6, 9, 10, 1, 2, 13, 14];

/** The orbs' colors: accent, secondary and a blend of the two leaning to the text color. */
function auraColors(f: LookFrame): string[] {
  const { accentColor: a, secondaryColor: b, textColor: t } = f.style;
  return [a, b, mixHex(a, b, 0.5), mixHex(b, t, 0.25)];
}

/** Big soft color fields on slow, looping paths; a beat swells them a little. */
function drawOrbs(f: LookFrame, amount: number): void {
  const { ctx, W, H, timeSec } = f;
  const s = minSide(f);
  const colors = auraColors(f);
  const swell = 1 + f.energy * 0.12 * amt(f, "bloom");
  ctx.save();
  for (let i = 0; i < 5; i++) {
    const sp = 0.05 + hash01(i, 11) * 0.06;
    const ph = hash01(i, 12) * Math.PI * 2;
    const x = W * (0.15 + 0.7 * hash01(i, 13)) + Math.sin(timeSec * sp + ph) * W * 0.18;
    const y = H * (0.15 + 0.7 * hash01(i, 14)) + Math.cos(timeSec * sp * 0.8 + ph) * H * 0.16;
    const r = s * (0.45 + 0.35 * hash01(i, 15)) * swell;
    const c = colors[i % colors.length];
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, withAlpha(c, 0.85 * amount));
    g.addColorStop(0.45, withAlpha(c, 0.45 * amount));
    g.addColorStop(1, withAlpha(c, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.restore();
}

/** A pale glow behind where the lyrics sit, so thin type keeps its edge over the colors. */
function drawHalo(f: LookFrame, amount: number): void {
  if (!f.line) return;
  const { ctx } = f;
  const { rect } = lyricRegion(f, LYRIC_CELLS);
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  const r = minSide(f) * 0.55;
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  g.addColorStop(0, withAlpha(f.style.bgColor, 0.55 * amount));
  g.addColorStop(1, withAlpha(f.style.bgColor, 0));
  ctx.save();
  ctx.fillStyle = g;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.restore();
}

/** One hairline circle and a short tick, like a mark left on a poster. */
function drawRing(f: LookFrame, amount: number): void {
  const { ctx, W, H, style } = f;
  const s = minSide(f);
  const cx = W * 0.74;
  const cy = H * 0.36;
  const r = s * 0.3;
  withMoved(f, "ring", { x: cx, y: cy }, () => {
    ctx.save();
    ctx.strokeStyle = withAlpha(style.textColor, 0.55 * amount);
    ctx.lineWidth = Math.max(1, s * 0.0016);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    const a = f.timeSec * 0.15;
    ctx.fillStyle = withAlpha(style.textColor, 0.8 * amount);
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, s * 0.006, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

function decor(f: LookFrame): void {
  const orbs = amt(f, "orbs");
  // Over another theme's picture the fields only tint it
  if (orbs > 0) drawOrbs(f, f.mixed ? orbs * 0.45 : orbs);
  const ring = amt(f, "ring");
  if (ring > 0) drawRing(f, ring);
}

function scene(f: LookFrame): void {
  const photo = amt(f, "photo");
  drawBackdrop(f, `blur(${Math.round(minSide(f) * 0.03 * photo)}px) saturate(1.4)`, (g, r) => {
    g.ctx.fillStyle = g.style.bgColor;
    g.ctx.fillRect(r.x, r.y, r.w, r.h);
  });
  if (f.images.background) {
    // The photo melts toward the paper so the color fields lead
    const { ctx, W, H } = f;
    ctx.save();
    ctx.fillStyle = withAlpha(f.style.bgColor, 0.35 + 0.3 * photo);
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
  decor(f);
  const halo = amt(f, "halo");
  if (halo > 0) drawHalo(f, halo);
  drawCharacterLayer(f, { bounce: f.energy * 0.2, tilt: 0 });
}

function lyrics(f: LookFrame): void {
  const { style } = f;
  drawWordLyrics(f, {
    cells: LYRIC_CELLS,
    size: [0.066, 0.096],
    weight: 500,
    font: "main",
    motion: "blur",
    motionAmount: amt(f, "focus"),
    color: style.textColor,
    accentColor: style.accentColor,
    tracking: -0.02,
  });
}

function overlay(f: LookFrame): void {
  drawGrain(f, 0.7 * amt(f, "grain"), false);
}

export const auraGradient: LookRenderer = { scene, lyrics, overlay, decor };
