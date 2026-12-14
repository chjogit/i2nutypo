import { amt, minSide, type LookFrame } from "./frame";
import type { Rect } from "./illustration";
import { hash01, withAlpha } from "./noise";
import type { ThemedPresetId } from "./presets";

// Built-in scenery: when no background picture is loaded, a theme paints a
// simple landscape of its own (ink mountains, a snowy village, a rainy city,
// a seabed …) over its fallback gradient, so a first video already has a
// place to happen in. Everything is drawn from fixed hashes; only a slow pan
// and a few swaying parts move.

/** A rolling ridge line filled to the bottom of r. */
function ridge(
  f: LookFrame,
  r: Rect,
  base: number,
  amp: number,
  waves: number,
  color: string,
  seed: number,
  pan = 0,
): void {
  const { ctx } = f;
  const step = Math.max(4, r.w / 120);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(r.x, r.y + r.h);
  for (let x = 0; x <= r.w + step; x += step) {
    const u = x / r.w + pan;
    const y =
      base +
      Math.sin(u * Math.PI * waves + seed) * amp * 0.6 +
      Math.sin(u * Math.PI * waves * 2.3 + seed * 3) * amp * 0.3 +
      Math.sin(u * Math.PI * waves * 5.1 + seed * 7) * amp * 0.1;
    ctx.lineTo(r.x + x, r.y + r.h * y);
  }
  ctx.lineTo(r.x + r.w, r.y + r.h);
  ctx.closePath();
  ctx.fill();
}

/** Building silhouettes along a ground line, with some windows lit. */
function skyline(
  f: LookFrame,
  r: Rect,
  ground: number,
  height: number,
  color: string,
  windows: string | null,
  seed: number,
): void {
  const { ctx } = f;
  const s = minSide(f);
  let x = r.x - s * 0.02;
  let i = 0;
  while (x < r.x + r.w) {
    const w = s * (0.05 + hash01(i, seed) * 0.08);
    const h = r.h * height * (0.35 + hash01(i, seed + 1) * 0.65);
    const top = r.y + r.h * ground - h;
    ctx.fillStyle = color;
    ctx.fillRect(x, top, w + 1, h + r.h);
    if (windows) {
      const cell = s * 0.012;
      for (let wy = top + cell; wy < r.y + r.h * ground - cell; wy += cell * 2.2)
        for (let wx = x + cell * 0.8; wx < x + w - cell; wx += cell * 1.9) {
          const k = Math.floor(wx * 7 + wy * 13);
          if (hash01(k, seed + 2) > 0.35) continue;
          ctx.fillStyle = withAlpha(windows, 0.5 + hash01(k, seed + 3) * 0.5);
          ctx.fillRect(wx, wy, cell, cell * 1.2);
        }
    }
    x += w + s * 0.004;
    i++;
  }
}

/** Soft vertical gradient band (mist) at y. */
function mist(f: LookFrame, r: Rect, y: number, color: string, alpha: number): void {
  const { ctx } = f;
  const g = ctx.createLinearGradient(0, r.y + r.h * (y - 0.12), 0, r.y + r.h * (y + 0.12));
  g.addColorStop(0, withAlpha(color, 0));
  g.addColorStop(0.5, withAlpha(color, alpha));
  g.addColorStop(1, withAlpha(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(r.x, r.y + r.h * (y - 0.12), r.w, r.h * 0.24);
}

type Painter = (f: LookFrame, r: Rect) => void;

const pan = (f: LookFrame, speed: number) => f.timeSec * speed;

const SCENERY: Partial<Record<ThemedPresetId, Painter>> = {
  digital_crt: (f, r) => {
    // A retro sunset: striped sun over a scrolling perspective grid
    const { ctx, style } = f;
    const horizon = r.y + r.h * 0.62;
    const sunR = r.h * 0.28;
    const cx = r.x + r.w / 2;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, horizon - sunR * 0.25, sunR, Math.PI, 0);
    ctx.lineTo(cx + sunR, horizon);
    ctx.lineTo(cx - sunR, horizon);
    ctx.closePath();
    ctx.clip();
    const sun = ctx.createLinearGradient(0, horizon - sunR * 1.25, 0, horizon);
    sun.addColorStop(0, "#ffe66d");
    sun.addColorStop(1, style.accentColor);
    ctx.fillStyle = sun;
    ctx.fillRect(cx - sunR, horizon - sunR * 1.3, sunR * 2, sunR * 1.3);
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    for (let i = 0; i < 6; i++) {
      const y = horizon - sunR * 0.15 - i * sunR * 0.16;
      ctx.fillRect(cx - sunR, y, sunR * 2, sunR * 0.03 * (6 - i) * 0.5 + 1);
    }
    ctx.restore();
    ctx.fillStyle = "rgba(10,2,20,0.85)";
    ctx.fillRect(r.x, horizon, r.w, r.y + r.h - horizon);
    ctx.strokeStyle = withAlpha(style.secondaryColor, 0.8);
    ctx.lineWidth = 1;
    const vanish = { x: cx, y: horizon };
    for (let i = -12; i <= 12; i++) {
      ctx.beginPath();
      ctx.moveTo(vanish.x + i * r.w * 0.01, horizon);
      ctx.lineTo(vanish.x + i * r.w * 0.12, r.y + r.h);
      ctx.stroke();
    }
    const scroll = (f.timeSec * 0.5) % 1;
    for (let i = 0; i < 10; i++) {
      const d = (i + scroll) / 10;
      const y = horizon + (r.y + r.h - horizon) * d * d;
      ctx.beginPath();
      ctx.moveTo(r.x, y);
      ctx.lineTo(r.x + r.w, y);
      ctx.stroke();
    }
  },
  mono_accent: (f, r) => {
    skyline(f, r, 0.88, 0.5, "#1c1c1c", "#3a3a3a", 730);
    skyline(f, r, 0.95, 0.32, "#0a0a0a", "#555555", 740);
  },
  mono_grid: (f, r) => {
    // Plain geometry on the paper: a large black disc cut by the frame edge, with a hairline ring
    const { ctx, style } = f;
    const s = minSide(f);
    ctx.save();
    ctx.fillStyle = withAlpha(style.textColor, 0.9);
    ctx.beginPath();
    ctx.arc(r.x + r.w * 0.9, r.y + r.h * 0.82, s * 0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = withAlpha(style.textColor, 0.5);
    ctx.lineWidth = Math.max(1, s * 0.002);
    ctx.beginPath();
    ctx.arc(r.x + r.w * 0.9, r.y + r.h * 0.82, s * 0.42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  },
  ballad_hud: (f, r) => {
    mist(f, r, 0.55, "#ffffff", 0.35);
    ridge(f, r, 0.72, 0.06, 1.3, "rgba(200,180,230,0.55)", 15, pan(f, 0.002));
    ridge(f, r, 0.84, 0.05, 2.1, "rgba(170,150,210,0.6)", 16, pan(f, 0.004));
  },
};

/** Paints the theme's built-in scenery into r when its "scenery" element is on. */
export function drawScenery(f: LookFrame, r: Rect): void {
  const paint = SCENERY[f.preset];
  if (!paint) return;
  const a = amt(f, "scenery");
  if (a <= 0) return;
  f.ctx.save();
  f.ctx.globalAlpha *= Math.min(1, 0.3 + a);
  paint(f, r);
  f.ctx.restore();
}

export const SCENERY_THEMES = Object.keys(SCENERY) as ThemedPresetId[];
