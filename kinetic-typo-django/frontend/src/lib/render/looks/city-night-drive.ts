import {
  amt,
  drawCharacterLayer,
  drawScanlines,
  drawVignette,
  minSide,
  withMoved,
  type LookFrame,
  type LookRenderer,
} from "./frame";
import { drawBackdrop, drawWordLyrics, washFrame } from "./kit";
import { hash01, mixHex, withAlpha } from "./noise";

// X. City night drive: a dusk sky going from night blue to a warm horizon, a
// striped low sun, a skyline with lit windows, and a road below where lane
// marks and car lights run toward the viewer. Leaning type with a striped
// drop shadow. Colors come from the theme's four.

const LYRIC_CELLS = [1, 2, 5, 6, 0, 3, 4, 7];
/** The horizon, as a share of the frame height. */
const HORIZON = 0.64;

function horizonY(f: LookFrame): number {
  return f.H * HORIZON;
}

/** Night blue at the top through the accent to a pale glow at the horizon. */
function drawSky(f: LookFrame, amount: number): void {
  const { ctx, W, style } = f;
  const hy = horizonY(f);
  const g = ctx.createLinearGradient(0, 0, 0, hy);
  g.addColorStop(0, style.bgColor);
  g.addColorStop(0.55, mixHex(style.bgColor, style.accentColor, 0.45 * amount));
  g.addColorStop(0.85, mixHex(style.accentColor, style.textColor, 0.15));
  g.addColorStop(1, mixHex(style.accentColor, style.textColor, 0.45 * amount));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, hy + 1);
}

/** A big low sun cut by horizontal gaps that widen toward the horizon. */
function drawSun(f: LookFrame, amount: number): void {
  const { ctx, W, style } = f;
  const s = minSide(f);
  const hy = horizonY(f);
  const r = s * 0.26;
  const cx = W * 0.5;
  const cy = hy - r * 0.35;
  withMoved(
    f,
    "sun",
    { x: cx, y: cy },
    () => {
      ctx.save();
      // The sun shows through bands that thin out toward the horizon, sliding slowly down
      ctx.beginPath();
      const top = cy - r;
      const cut = cy - r * 0.1;
      ctx.rect(cx - r, top, r * 2, cut - top);
      const slide = (f.timeSec * 0.08) % 1;
      let y = cut;
      for (let i = 0; i < 8 && y < hy; i++) {
        const k = (i + slide) / 7;
        const gap = r * 0.02 + k * r * 0.07;
        const band = Math.max(r * 0.02, r * 0.16 - k * r * 0.1);
        y += gap;
        ctx.rect(cx - r, y, r * 2, Math.min(band, hy - y));
        y += band;
      }
      ctx.clip();
      const g = ctx.createLinearGradient(0, cy - r, 0, cy + r);
      g.addColorStop(0, mixHex(style.textColor, style.accentColor, 0.25));
      g.addColorStop(1, style.accentColor);
      ctx.fillStyle = g;
      ctx.globalAlpha = 0.9 * amount;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
    true,
  );
}

/** Building blocks along the horizon with windows that turn on and off now and then. */
function drawSkyline(f: LookFrame, amount: number): void {
  const { ctx, W, style } = f;
  const s = minSide(f);
  const hy = horizonY(f);
  const ink = mixHex(style.bgColor, "#000000", 0.45);
  const lit = mixHex(style.textColor, style.accentColor, 0.3);
  const win = s * 0.008;
  const tick = Math.floor(f.timeSec * 0.7);
  let x = -s * 0.02;
  let i = 0;
  ctx.save();
  while (x < W) {
    const w = s * (0.05 + 0.07 * hash01(i, 301));
    const h = s * (0.06 + 0.24 * hash01(i, 302) * hash01(i, 303)) * (0.4 + 0.6 * amount);
    ctx.fillStyle = ink;
    ctx.fillRect(x, hy - h, w, h + 1);
    // Windows on a grid inside the block
    ctx.fillStyle = withAlpha(lit, 0.85 * amount);
    for (let wy = hy - h + win * 2; wy < hy - win * 2; wy += win * 2.4) {
      for (let wx = x + win; wx < x + w - win * 1.5; wx += win * 2.2) {
        const n = Math.floor(wx * 7 + wy * 13);
        const on = hash01(n, 304 + (hash01(n, 305) < 0.08 ? tick : 0)) < 0.38;
        if (on) ctx.fillRect(wx, wy, win, win * 1.2);
      }
    }
    x += w + s * 0.004;
    i++;
  }
  ctx.restore();
}

/** The road below the horizon: dark ground, lane marks rushing in, and car lights. */
function drawRoad(f: LookFrame, amount: number): void {
  const { ctx, W, H, style } = f;
  const s = minSide(f);
  const hy = horizonY(f);
  const ground = ctx.createLinearGradient(0, hy, 0, H);
  ground.addColorStop(0, mixHex(style.bgColor, "#000000", 0.3));
  ground.addColorStop(1, mixHex(style.bgColor, "#000000", 0.7));
  ctx.save();
  ctx.fillStyle = ground;
  ctx.fillRect(0, hy, W, H - hy);
  const vx = W * 0.5;
  const depth = H - hy;
  // Road edges fanning out from the vanishing point
  ctx.strokeStyle = withAlpha(style.secondaryColor, 0.5 * amount);
  ctx.lineWidth = Math.max(1, s * 0.002);
  ctx.beginPath();
  for (const side of [-1, 1]) {
    ctx.moveTo(vx + side * s * 0.01, hy);
    ctx.lineTo(vx + side * W * 0.7, H);
  }
  ctx.stroke();
  // Lane dashes: perspective spacing (1/z), moving toward the viewer
  ctx.fillStyle = withAlpha(style.textColor, 0.75 * amount);
  const flow = (f.timeSec * 1.6) % 1;
  for (let i = 0; i < 9; i++) {
    const z0 = (i + flow) / 9;
    const z1 = z0 + 0.045;
    const y0 = hy + depth * z0 * z0;
    const y1 = Math.min(H, hy + depth * z1 * z1);
    const w0 = s * 0.003 + z0 * z0 * s * 0.02;
    ctx.fillRect(vx - w0 / 2, y0, w0, Math.max(1, y1 - y0));
  }
  // Car lights: warm tails going away on the left, white heads coming on the right
  for (let c = 0; c < 6; c++) {
    const away = c % 2 === 0;
    const speed = 0.18 + 0.12 * hash01(c, 320);
    const p = (f.timeSec * speed + hash01(c, 321)) % 1;
    const z = away ? 1 - p : p;
    const y = hy + depth * z * z;
    const lane = (away ? -1 : 1) * (0.18 + 0.16 * hash01(c, 322));
    const x = vx + (lane * (y - hy) * (W * 0.7)) / depth;
    const r = s * (0.002 + 0.012 * z * z);
    const color = away ? style.accentColor : "#ffffff";
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4);
    g.addColorStop(0, withAlpha(color, 0.95 * amount));
    g.addColorStop(1, withAlpha(color, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
  }
  ctx.restore();
}

function decor(f: LookFrame): void {
  // Over another theme only the skyline silhouette and its windows come along
  const skyline = amt(f, "skyline");
  if (skyline > 0) drawSkyline(f, f.mixed ? skyline * 0.7 : skyline);
}

function scene(f: LookFrame): void {
  const sky = amt(f, "sky");
  drawBackdrop(f, "saturate(1.2) contrast(1.05)", (g) => {
    g.ctx.fillStyle = g.style.bgColor;
    g.ctx.fillRect(0, 0, g.W, g.H);
    drawSky(g, Math.max(0.3, sky));
    const sun = amt(g, "sun");
    if (sun > 0) drawSun(g, sun);
  });
  if (f.images.background) {
    // A dusk wash over the picture: night above, warm low
    const { ctx, W, H, style } = f;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, withAlpha(style.bgColor, 0.55 * sky));
    g.addColorStop(1, withAlpha(style.accentColor, 0.3 * sky));
    ctx.save();
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
  decor(f);
  const road = amt(f, "road");
  if (road > 0 && !f.images.background) drawRoad(f, road);
  drawCharacterLayer(f, { bounce: f.energy * 0.3, tilt: 0 });
}

function lyrics(f: LookFrame): void {
  const { style } = f;
  const stripes = amt(f, "stripes");
  // Light to dark away from the letters: cyan, sunset, then the night color
  const inks = [style.secondaryColor, style.accentColor, mixHex(style.bgColor, "#000000", 0.3)];
  drawWordLyrics(f, {
    cells: LYRIC_CELLS,
    size: [0.07, 0.1],
    weight: 900,
    font: "main",
    motion: "slide",
    motionAmount: amt(f, "slide"),
    color: style.textColor,
    accentColor: style.accentColor,
    skew: 0.18,
    tracking: -0.01,
    under:
      stripes > 0
        ? (ctx, w) => {
            // Three offset copies stepping down and right, the retro striped shadow
            for (let i = 3; i >= 1; i--) {
              ctx.fillStyle = withAlpha(inks[i - 1], Math.min(1, 0.4 + stripes * 0.6));
              const d = w.size * 0.06 * i;
              ctx.fillText(w.text, -w.width / 2 + d, d);
            }
          }
        : undefined,
  });
}

function overlay(f: LookFrame): void {
  const vhs = amt(f, "vhs");
  if (vhs > 0) {
    drawScanlines(f, 0.1 * vhs, Math.max(2, Math.round(minSide(f) * 0.004)));
    washFrame(f, f.style.accentColor, 0.06 * vhs, "soft-light");
    drawVignette(f, 0.45 * vhs);
  }
}

export const cityNightDrive: LookRenderer = { scene, lyrics, overlay, decor };
