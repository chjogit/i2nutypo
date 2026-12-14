import type { LyricLine } from "@/types/project";
import type { Ctx2D } from "../motifs";
import { amt, backgroundSource, drawCharacterLayer, drawGrain, isPortrait, minSide, type LookFrame, type LookRenderer } from "./frame";
import { drawImageRect, kenBurnsSource, type Rect } from "./illustration";
import { drawPaper } from "./kit";
import { clamp01, hash01, hashSigned, withAlpha } from "./noise";
import { layLine } from "./screen-kit";
import { itemSpan, placeItems, textArea } from "./text-kit";

// Scrapbook diary: a white diary page with the song's picture taped on as a
// slightly crooked photo, strips of masking tape and a date-stamp of the song
// time. Each line is written onto the page a character at a time as it is sung
// in a handwriting face, the earlier lines staying above it. Marked words get a
// hand-drawn circle once written, a " !" line a scribbled underline.

interface Ruling {
  left: number;
  right: number;
  top: number;
  gap: number;
  rows: number;
}

function ruling(f: LookFrame): Ruling {
  const a = textArea(f, 0.08);
  const u = minSide(f) * 0.01;
  const gap = u * (isPortrait(f) ? 8.4 : 9.6) * f.style.fontScale;
  const photo = photoRect(f);
  // Wide frames keep the photo's side of the page free
  const right = photo && !isPortrait(f) ? photo.x - u * 5 : a.x + a.w;
  const left = a.x + u * (isPortrait(f) ? 8 : 10);
  const top = photo && isPortrait(f) ? photo.y + photo.h + u * 6 : a.y + u * 2;
  const rows = Math.max(2, Math.floor((a.y + a.h - top) / gap));
  return { left, right, top, gap, rows };
}

function photoRect(f: LookFrame): Rect | null {
  if (amt(f, "photo") <= 0 || !f.images.background) return null;
  const { W, H } = f;
  const s = minSide(f);
  if (isPortrait(f)) {
    const w = W * 0.56;
    return { x: W - w - s * 0.08, y: s * 0.12, w, h: w * 1.12 };
  }
  const w = Math.min(W * 0.3, H * 0.56);
  return { x: W - w - s * 0.12, y: H * 0.16, w, h: w * 1.12 };
}

function scene(f: LookFrame): void {
  const { ctx, W, H, style } = f;
  ctx.fillStyle = style.bgColor;
  ctx.fillRect(0, 0, W, H);
  drawPaper(f, 0.6, style.textColor);
  const R = ruling(f);
  const u = minSide(f) * 0.01;
  const lines = amt(f, "lines");
  if (lines > 0) {
    ctx.save();
    ctx.strokeStyle = withAlpha(style.secondaryColor, 0.5 * lines);
    ctx.lineWidth = Math.max(1, u * 0.12);
    ctx.beginPath();
    for (let y = R.top + R.gap; y < H - u * 2; y += R.gap) {
      ctx.moveTo(0, Math.round(y) + 0.5);
      ctx.lineTo(W, Math.round(y) + 0.5);
    }
    ctx.stroke();
    ctx.restore();
  }
  const margin = amt(f, "margin");
  if (margin > 0) {
    ctx.save();
    ctx.strokeStyle = withAlpha(style.accentColor, 0.55 * margin);
    ctx.lineWidth = Math.max(1, u * 0.2);
    ctx.beginPath();
    const x = R.left - u * 3;
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
    ctx.restore();
  }
  drawPhoto(f);
  drawPageTape(f);
  drawStamp(f);
  drawCharacterLayer(f, { bounce: f.energy * 0.3, tilt: 0.2 });
}

/** Two strips of masking tape on the page corners, torn ends and all. */
function drawPageTape(f: LookFrame): void {
  const tape = amt(f, "tape");
  if (tape <= 0) return;
  const { ctx, W, H, style } = f;
  const u = minSide(f) * 0.01;
  const strips: [number, number, number][] = [
    [u * 6, u * 5, -0.7],
    [W - u * 7, H - u * 6, -0.65],
  ];
  strips.forEach(([x, y, rot], i) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    const w = u * 22;
    const h = u * 4.2;
    ctx.beginPath();
    // Torn ends: small zigzags instead of straight cuts
    ctx.moveTo(-w / 2, -h / 2);
    ctx.lineTo(w / 2, -h / 2);
    for (let k = 0; k <= 6; k++) ctx.lineTo(w / 2 + (k % 2 ? u * 0.5 : 0), -h / 2 + (h * k) / 6);
    ctx.lineTo(-w / 2, h / 2);
    for (let k = 6; k >= 0; k--) ctx.lineTo(-w / 2 - (k % 2 ? u * 0.5 : 0), -h / 2 + (h * k) / 6);
    ctx.closePath();
    ctx.fillStyle = withAlpha(i ? style.accentColor : style.secondaryColor, 0.42 * tape);
    ctx.fill();
    ctx.restore();
  });
}

/** A date-stamp in the corner, set to the song time (mm:ss) like a dater. */
function drawStamp(f: LookFrame): void {
  const stamp = amt(f, "stamp");
  if (stamp <= 0) return;
  const { ctx, W, H, style } = f;
  const u = minSide(f) * 0.01;
  const t = Math.max(0, Math.floor(f.timeSec));
  const text = `${String(Math.floor(t / 60)).padStart(2, "0")}.${String(t % 60).padStart(2, "0")}`;
  const portrait = isPortrait(f);
  const x = portrait ? u * 10 : W - u * 26;
  const y = portrait ? H - u * 12 : H - u * 14;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.08);
  ctx.strokeStyle = withAlpha(style.accentColor, 0.7 * stamp);
  ctx.fillStyle = withAlpha(style.accentColor, 0.75 * stamp);
  ctx.lineWidth = Math.max(1, u * 0.3);
  ctx.strokeRect(0, 0, u * 18, u * 7);
  ctx.font = `700 ${(u * 4).toFixed(1)}px "JetBrains Mono", monospace`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.fillText(text, u * 9, u * 3.7);
  ctx.restore();
}

function drawPhoto(f: LookFrame): void {
  const r = photoRect(f);
  const img = f.images.background;
  if (!r || !img) return;
  const { ctx, style } = f;
  const u = minSide(f) * 0.01;
  const pad = r.w * 0.06;
  const inner: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - pad * 2, h: r.w - pad * 2 };
  const src = backgroundSource(f, inner) ?? kenBurnsSource(img, inner, 0, { panX: 0, panY: 0, zoom: 1, motion: 0 }, 0);
  ctx.save();
  ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
  ctx.rotate(-0.045 + f.energy * 0.004);
  ctx.translate(-(r.x + r.w / 2), -(r.y + r.h / 2));
  ctx.shadowColor = "rgba(0,0,0,0.22)";
  ctx.shadowBlur = u * 1.6;
  ctx.shadowOffsetY = u * 0.5;
  ctx.fillStyle = "#fbfaf6";
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.shadowColor = "rgba(0,0,0,0)";
  ctx.save();
  ctx.beginPath();
  ctx.rect(inner.x, inner.y, inner.w, inner.h);
  ctx.clip();
  ctx.filter = "saturate(0.85) contrast(1.05)";
  drawImageRect(ctx, img, src, inner);
  ctx.restore();
  const title = style.coverTitle?.trim();
  if (title) {
    ctx.fillStyle = "#2b2b2b";
    ctx.font = `400 ${(r.w * 0.075).toFixed(1)}px ${style.accentFont}`;
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillText(title, r.x + r.w / 2, inner.y + inner.h + (r.y + r.h - inner.y - inner.h) / 2, r.w * 0.85);
  }
  const tape = amt(f, "tape");
  if (tape > 0) {
    for (const [tx, rot] of [
      [r.x + r.w * 0.18, -0.5],
      [r.x + r.w * 0.82, 0.45],
    ] as const) {
      ctx.save();
      ctx.translate(tx, r.y);
      ctx.rotate(rot);
      ctx.fillStyle = withAlpha(style.secondaryColor, 0.55 * tape);
      ctx.fillRect(-r.w * 0.13, -u * 1.4, r.w * 0.26, u * 2.8);
      ctx.restore();
    }
  }
  ctx.restore();
}

/** A hand-drawn loop around a box, drawn on over `p` 0..1. */
function circleAround(ctx: Ctx2D, x: number, y: number, w: number, h: number, p: number, seed: number): void {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const rx = w / 2 + h * 0.35;
  const ry = h * 0.72;
  const start = -0.6 + hashSigned(seed, 61) * 0.3;
  const sweep = Math.PI * 2.15 * p;
  ctx.beginPath();
  const steps = Math.max(2, Math.ceil(40 * p));
  for (let i = 0; i <= steps; i++) {
    const a = start + (sweep * i) / steps;
    const wob = 1 + 0.06 * Math.sin(a * 3 + seed) + (a - start) * 0.012;
    const px = cx + Math.cos(a) * rx * wob;
    const py = cy + Math.sin(a) * ry * wob;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
}

interface Typed {
  line: LyricLine;
  rows: number;
}

function lyrics(f: LookFrame): void {
  const { ctx, style } = f;
  const R = ruling(f);
  const u = minSide(f) * 0.01;
  const size = R.gap * 0.92;
  const family = style.mainFont;
  const maxW = Math.max(u * 20, R.right - R.left);
  const circle = amt(f, "circle");
  const lay = (line: LyricLine) =>
    layLine(f, ctx, line, f.timeSec - line.startTime, { size, weight: 400, family, maxW, maxRows: 4, leading: 1 });

  // The page: the latest lines that fit on the ruling, oldest at the top
  const all = [...(f.recent ?? []).slice(-6), ...(f.line ? [f.line] : [])];
  const page: Typed[] = [];
  let used = 0;
  for (let i = all.length - 1; i >= 0; i--) {
    const rows = lay(all[i]).rows.length;
    if (used + rows > R.rows && page.length) break;
    page.unshift({ line: all[i], rows });
    used += rows;
  }
  let row = 0;
  ctx.save();
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  for (const { line, rows } of page) {
    const live = line === f.line;
    const laid = lay(line);
    ctx.font = `400 ${laid.size.toFixed(2)}px ${family}`;
    const rowTop = R.top + row * R.gap;
    // Baselines sit just above each ruled line
    const y = rowTop + R.gap * 0.8 - laid.size * 0.98;
    row += rows;
    const items = placeItems({ ...laid, rowH: R.gap }, R.left, y, "left", maxW);
    for (const p of items) {
      const { it } = p;
      if (it.e < 0) continue;
      const chars = Array.from(it.text);
      const n = live ? Math.min(chars.length, Math.ceil((it.e / itemSpan(line, it)) * chars.length)) : chars.length;
      if (n <= 0) continue;
      const shown = chars.slice(0, n).join("");
      // Pen ink: each word a little darker or lighter, a hair off the line
      const ink = 0.82 + 0.18 * hash01(it.index, line.index);
      ctx.fillStyle = withAlpha(it.accent ? style.accentColor : style.textColor, live ? ink : ink * 0.8);
      ctx.fillText(shown, p.x, p.baseline + hashSigned(it.index, line.index + 7) * u * 0.12);
      if (it.accent && circle > 0 && n === chars.length) {
        const age = it.e - itemSpan(line, it);
        const k = clamp01(age / 0.35);
        if (k > 0) {
          ctx.save();
          ctx.strokeStyle = withAlpha(style.accentColor, 0.85 * circle);
          ctx.lineWidth = Math.max(1, u * 0.35);
          ctx.lineCap = "round";
          circleAround(ctx, p.x, p.baseline - laid.size * 0.8, it.w, laid.size, k, it.index + line.index * 13);
          ctx.restore();
        }
      }
    }
    if ((line.lineStyle.flash ?? 0) > 0 && circle > 0 && items.length) {
      // " !" line: a quick double scribble under the last row
      const last = items.filter((p) => p.row === items[items.length - 1].row);
      const x0 = last[0].x;
      const x1 = last[last.length - 1].x + last[last.length - 1].it.w;
      const k = clamp01((f.timeSec - line.startTime - 0.2) / 0.5);
      const by = last[0].baseline + u * 1.1;
      ctx.save();
      ctx.strokeStyle = withAlpha(style.accentColor, 0.8 * circle);
      ctx.lineWidth = Math.max(1, u * 0.3);
      ctx.beginPath();
      ctx.moveTo(x0, by);
      ctx.lineTo(x0 + (x1 - x0) * k, by + u * 0.2);
      if (k > 0.5) {
        ctx.moveTo(x0 + u, by + u * 0.8);
        ctx.lineTo(x0 + u + (x1 - x0 - u) * ((k - 0.5) * 2), by + u * 0.6);
      }
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
}

function overlay(f: LookFrame): void {
  drawGrain(f, 0.4 * amt(f, "grain"), false);
}

export const scrapbookDiary: LookRenderer = { scene, lyrics, overlay };
