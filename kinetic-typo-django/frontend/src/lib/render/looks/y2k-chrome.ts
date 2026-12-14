import { amt, drawCharacterLayer, minSide, withMoved, type LookFrame, type LookRenderer } from "./frame";
import { drawBackdrop, drawWordLyrics, washFrame } from "./kit";
import { drawShine } from "./extras";
import { hash01, mixHex, withAlpha } from "./noise";

// Z. Y2K chrome: an icy iridescent backdrop, a flowing chrome ribbon, glossy
// glass orbs, four-point sparkles that twinkle, and polished metal lettering
// with a shine that sweeps across. Colors come from the theme's four.

const LYRIC_CELLS = [5, 6, 9, 10, 1, 2, 13, 14];

/** A deep base color brightening diagonally into the secondary, with an accent bloom low right. */
function drawIridescent(f: LookFrame, amount: number): void {
  const { ctx, W, H, style } = f;
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, style.bgColor);
  g.addColorStop(0.55, mixHex(style.bgColor, style.secondaryColor, 0.35 * amount));
  g.addColorStop(1, mixHex(style.bgColor, style.accentColor, 0.45 * amount));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  const s = minSide(f);
  const x = W * (0.8 + 0.05 * Math.sin(f.timeSec * 0.2));
  const y = H * 0.85;
  const r = s * 0.8;
  const b = ctx.createRadialGradient(x, y, 0, x, y, r);
  b.addColorStop(0, withAlpha(style.accentColor, 0.35 * amount));
  b.addColorStop(1, withAlpha(style.accentColor, 0));
  ctx.fillStyle = b;
  ctx.fillRect(0, 0, W, H);
}

/** A metal gradient running across a band: white, the secondary, a dark mid line, then white again. */
function chromeGradient(
  ctx: LookFrame["ctx"],
  y0: number,
  y1: number,
  style: LookFrame["style"],
): CanvasGradient {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.38, mixHex("#ffffff", style.secondaryColor, 0.6));
  g.addColorStop(0.5, mixHex(style.bgColor, "#000000", 0.2));
  g.addColorStop(0.56, mixHex(style.secondaryColor, "#ffffff", 0.3));
  g.addColorStop(1, "#ffffff");
  return g;
}

/** A wide chrome ribbon waving across the frame behind everything else. */
function drawRibbon(f: LookFrame, amount: number): void {
  const { ctx, W, H, style } = f;
  const s = minSide(f);
  const band = s * 0.09;
  const t = f.timeSec * 0.35;
  const yAt = (x: number) => H * 0.62 + Math.sin((x / W) * Math.PI * 2 + t) * H * 0.12;
  ctx.save();
  ctx.globalAlpha = 0.55 * amount;
  ctx.beginPath();
  const step = W / 40;
  for (let x = 0; x <= W + step; x += step) ctx.lineTo(x, yAt(x) - band / 2);
  for (let x = W + step; x >= -step; x -= step)
    ctx.lineTo(x, yAt(x) + band / 2 + Math.cos((x / W) * 6 + t) * band * 0.3);
  ctx.closePath();
  ctx.fillStyle = chromeGradient(ctx, H * 0.5 - band, H * 0.74 + band, style);
  ctx.fill();
  ctx.restore();
}

/** Glossy glass marbles floating slowly, each with a white highlight and a colored rim. */
function drawOrbs(f: LookFrame, amount: number): void {
  const { ctx, W, H, style } = f;
  const s = minSide(f);
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const r = s * (0.025 + 0.05 * hash01(i, 501)) * (0.6 + 0.4 * amount);
    const x = W * hash01(i, 502) + Math.sin(f.timeSec * 0.3 + i) * s * 0.03;
    const y = H * (0.1 + 0.8 * hash01(i, 503)) + Math.cos(f.timeSec * 0.25 + i * 2) * s * 0.04;
    const tint = i % 2 ? style.accentColor : style.secondaryColor;
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
    g.addColorStop(0, withAlpha("#ffffff", 0.9 * amount));
    g.addColorStop(0.35, withAlpha(tint, 0.35 * amount));
    g.addColorStop(0.9, withAlpha(tint, 0.6 * amount));
    g.addColorStop(1, withAlpha("#ffffff", 0.8 * amount));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** One four-point sparkle: long thin arms and a bright core. */
function sparkle(ctx: LookFrame["ctx"], x: number, y: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r * 0.55, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r * 0.55, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

/** Sparkles that swell and vanish in turn; a beat brightens them. */
function drawSparkles(f: LookFrame, amount: number): void {
  const { ctx, W, H } = f;
  const s = minSide(f);
  ctx.save();
  ctx.fillStyle = withAlpha("#ffffff", Math.min(1, (0.8 + f.energy * 0.2) * amount));
  for (let i = 0; i < 14; i++) {
    const period = 1.6 + hash01(i, 511) * 1.8;
    const ph = ((f.timeSec + hash01(i, 512) * period) % period) / period;
    const k = Math.sin(ph * Math.PI);
    if (k < 0.05) continue;
    const cycle = Math.floor((f.timeSec + hash01(i, 512) * period) / period);
    const x = W * hash01(i * 31 + cycle, 513);
    const y = H * hash01(i * 31 + cycle, 514);
    sparkle(ctx, x, y, s * (0.012 + 0.025 * hash01(i, 515)) * k);
  }
  ctx.restore();
}

function decor(f: LookFrame): void {
  const ribbon = amt(f, "ribbon");
  if (ribbon > 0 && !f.mixed) drawRibbon(f, ribbon);
  const orbs = amt(f, "orbs");
  if (orbs > 0) withMoved(f, "orbs", { x: f.W / 2, y: f.H / 2 }, () => drawOrbs(f, orbs));
  const sparkles = amt(f, "sparkles");
  if (sparkles > 0) drawSparkles(f, sparkles);
}

function scene(f: LookFrame): void {
  const back = amt(f, "backdrop");
  drawBackdrop(f, "saturate(1.3) contrast(1.05)", (g) => drawIridescent(g, Math.max(0.3, back)));
  if (f.images.background) washFrame(f, f.style.secondaryColor, 0.3 * back, "soft-light");
  decor(f);
  drawCharacterLayer(f, { bounce: f.energy * 0.4, tilt: 0 });
}

function lyrics(f: LookFrame): void {
  const { style } = f;
  const chrome = amt(f, "chrome");
  drawWordLyrics(f, {
    cells: LYRIC_CELLS,
    size: [0.08, 0.115],
    weight: 900,
    font: "main",
    motion: "pop",
    motionAmount: amt(f, "pop"),
    color: style.textColor,
    accentColor: style.accentColor,
    stroke: chrome > 0 ? [mixHex(style.bgColor, "#000000", 0.2), 0.05] : undefined,
    glow: chrome > 0 ? [withAlpha(style.secondaryColor, 0.4 * chrome), 0.15] : undefined,
    tracking: -0.01,
    // Marked words keep the accent color so they stand out from the metal
    fill:
      chrome > 0
        ? (ctx, w) =>
            w.accent ? style.accentColor : chromeGradient(ctx, -w.size * 0.85, w.size * 0.1, style)
        : undefined,
  });
}

function overlay(f: LookFrame): void {
  drawShine(f, amt(f, "shine"), "#ffffff", 1.4);
}

export const y2kChrome: LookRenderer = { scene, lyrics, overlay, decor };
