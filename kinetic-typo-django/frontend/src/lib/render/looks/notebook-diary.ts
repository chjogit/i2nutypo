import {
  amt,
  backgroundSource,
  drawCharacterLayer,
  drawGrain,
  isPortrait,
  minSide,
  withMoved,
  type LookFrame,
  type LookRenderer,
} from "./frame";
import { drawImageRect, type Rect } from "./illustration";
import { drawWordLyrics } from "./kit";
import { blockedCells, mergeCells } from "./layout";
import { hash01, hashSigned, mixHex, withAlpha } from "./noise";

// Y. Notebook diary: ruled paper with a margin line and punched holes, a photo
// taped on the page, masking tape, pen doodles that draw themselves when a line
// starts, handwritten lyrics, and a highlighter swipe under the marked words only.

const LYRIC_CELLS = [5, 6, 9, 10, 4, 7, 8, 11];

/** Light rules, the margin line, and holes along the bound edge. */
function drawRuledPaper(f: LookFrame, amount: number): void {
  const { ctx, W, H, style } = f;
  const s = minSide(f);
  const gap = s * 0.055;
  ctx.save();
  ctx.fillStyle = style.bgColor;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = withAlpha(mixHex(style.textColor, style.bgColor, 0.7), 0.6 * amount);
  ctx.lineWidth = Math.max(1, s * 0.0014);
  ctx.beginPath();
  for (let y = gap * 2; y < H; y += gap) {
    ctx.moveTo(0, Math.round(y) + 0.5);
    ctx.lineTo(W, Math.round(y) + 0.5);
  }
  ctx.stroke();
  const mx = s * 0.13;
  ctx.strokeStyle = withAlpha(style.accentColor, 0.55 * amount);
  ctx.beginPath();
  ctx.moveTo(mx, 0);
  ctx.lineTo(mx, H);
  ctx.stroke();
  ctx.fillStyle = mixHex(style.bgColor, "#000000", 0.12);
  for (let y = gap * 1.5; y < H; y += gap * 3) {
    ctx.beginPath();
    ctx.arc(s * 0.045, y, s * 0.013, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Where the taped photo sits: right side on wide frames, top on tall ones. */
function photoRect(f: LookFrame): Rect {
  const { W, H } = f;
  if (isPortrait(f)) return { x: W * 0.16, y: H * 0.08, w: W * 0.72, h: H * 0.34 };
  return { x: W * 0.56, y: H * 0.14, w: W * 0.36, h: H * 0.62 };
}

function drawTapeStrip(f: LookFrame, x: number, y: number, len: number, angle: number, amount: number): void {
  const { ctx, style } = f;
  const s = minSide(f);
  const h = s * 0.045;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = withAlpha(mixHex(style.secondaryColor, style.bgColor, 0.35), 0.75 * amount);
  ctx.fillRect(-len / 2, -h / 2, len, h);
  // Thin diagonal stripes and torn ends
  ctx.strokeStyle = withAlpha(style.accentColor, 0.25 * amount);
  ctx.lineWidth = Math.max(1, s * 0.002);
  ctx.beginPath();
  for (let i = -len / 2; i < len / 2; i += h * 0.5) {
    ctx.moveTo(i, h / 2);
    ctx.lineTo(i + h * 0.4, -h / 2);
  }
  ctx.stroke();
  ctx.restore();
}

/** The background picture as a photo with a white border, tilted and taped to the page. */
function drawTapedPhoto(f: LookFrame, amount: number): void {
  const img = f.images.background;
  if (!img) return;
  const { ctx } = f;
  const s = minSide(f);
  const r = photoRect(f);
  const tilt = 0.035 * (0.4 + amount);
  const pad = s * 0.018;
  ctx.save();
  ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
  ctx.rotate(tilt);
  ctx.shadowColor = "rgba(0,0,0,0.18)";
  ctx.shadowBlur = s * 0.02;
  ctx.shadowOffsetY = s * 0.006;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(-r.w / 2 - pad, -r.h / 2 - pad, r.w + pad * 2, r.h + pad * 2);
  ctx.shadowColor = "transparent";
  const dest: Rect = { x: -r.w / 2, y: -r.h / 2, w: r.w, h: r.h };
  const src = backgroundSource(f, dest);
  if (src) drawImageRect(ctx, img, src, dest);
  ctx.restore();
  drawTapeStrip(f, r.x + r.w * 0.5, r.y - pad * 0.5, s * 0.16, -0.06 + tilt, Math.max(0.5, amount));
}

/** Pieces of masking tape stuck at a few corners of the page. */
function drawTape(f: LookFrame, amount: number): void {
  const { W, H } = f;
  const s = minSide(f);
  withMoved(f, "tape", { x: W * 0.5, y: H * 0.5 }, () => {
    drawTapeStrip(f, W * 0.06, H * 0.08, s * 0.2, -0.7, amount);
    drawTapeStrip(f, W * 0.94, H * 0.9, s * 0.2, -0.7, amount);
    drawTapeStrip(f, W * 0.9, H * 0.06, s * 0.14, 0.5, amount * 0.8);
  });
}

type Doodle = "star" | "heart" | "spiral" | "arrow" | "circle";
const DOODLES: readonly Doodle[] = ["star", "heart", "spiral", "arrow", "circle"];

/** Points along a doodle (unit size, centered), so it can be drawn on bit by bit. */
function doodlePath(kind: Doodle, seed: number): { x: number; y: number }[] {
  const pts: { x: number; y: number }[] = [];
  const wob = (i: number) => hashSigned(seed, i) * 0.04;
  switch (kind) {
    case "star":
      for (let i = 0; i <= 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI * 4) / 5;
        pts.push({ x: Math.cos(a) + wob(i), y: Math.sin(a) + wob(i + 20) });
      }
      break;
    case "heart":
      for (let i = 0; i <= 40; i++) {
        const t = (i / 40) * Math.PI * 2;
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        pts.push({ x: x / 17 + wob(i), y: y / 17 + wob(i + 50) });
      }
      break;
    case "spiral":
      for (let i = 0; i <= 50; i++) {
        const t = (i / 50) * Math.PI * 5;
        const r = (i / 50) * 1;
        pts.push({ x: Math.cos(t) * r, y: Math.sin(t) * r });
      }
      break;
    case "arrow":
      for (let i = 0; i <= 20; i++) {
        const t = i / 20;
        pts.push({ x: -1 + t * 2, y: Math.sin(t * Math.PI) * -0.4 });
      }
      pts.push({ x: 0.65, y: -0.3 }, { x: 1, y: 0 }, { x: 0.6, y: 0.2 });
      break;
    default:
      for (let i = 0; i <= 36; i++) {
        const t = (i / 36) * Math.PI * 2.15;
        pts.push({ x: Math.cos(t) * (1 + wob(i)), y: Math.sin(t) * 0.75 * (1 + wob(i + 9)) });
      }
  }
  return pts;
}

/** Two pen doodles per line, drawn on over half a second when the line starts. */
function drawDoodles(f: LookFrame, amount: number): void {
  const hop = f.hop;
  if (!hop || hop.index < 0) return;
  const { ctx, W, H, style } = f;
  const s = minSide(f);
  const grow = Math.min(1, Math.max(0, hop.elapsed) / 0.6);
  ctx.save();
  ctx.strokeStyle = withAlpha(style.accentColor, 0.85 * amount);
  ctx.lineWidth = Math.max(1.5, s * 0.004);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (let k = 0; k < 2; k++) {
    const seed = hop.index * 7 + k;
    const kind = DOODLES[Math.floor(hash01(seed, 401) * DOODLES.length)];
    // Along the edges, out of the lyrics' way
    const edge = hash01(seed, 402);
    const x = k === 0 ? W * (0.18 + 0.2 * edge) : W * (0.72 + 0.2 * edge);
    const y = k === 0 ? H * (0.8 + 0.1 * hash01(seed, 403)) : H * (0.1 + 0.1 * hash01(seed, 404));
    const size = s * (0.05 + 0.035 * hash01(seed, 405));
    const pts = doodlePath(kind, seed);
    const n = Math.max(2, Math.ceil(pts.length * grow));
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const px = x + p.x * size;
      const py = y + p.y * size;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function decor(f: LookFrame): void {
  const tape = amt(f, "tape");
  if (tape > 0) drawTape(f, tape);
  const doodles = amt(f, "doodles");
  if (doodles > 0) drawDoodles(f, doodles);
}

function scene(f: LookFrame): void {
  drawRuledPaper(f, Math.max(0.2, amt(f, "paper")));
  const photo = amt(f, "photo");
  if (photo > 0) drawTapedPhoto(f, photo);
  decor(f);
  drawCharacterLayer(f, { bounce: f.energy * 0.3, tilt: 0.03 });
}

function lyrics(f: LookFrame): void {
  const { style } = f;
  const marker = amt(f, "marker");
  // With a photo taped on the page its cells count as taken, so the lyrics keep to the other side
  const photo = Boolean(f.images.background) && amt(f, "photo") > 0;
  const g = photo ? { ...f, blocked: mergeCells(f.blocked, blockedCells(photoRect(f), f.W, f.H)) } : f;
  drawWordLyrics(g, {
    cells: LYRIC_CELLS,
    // The pen face runs small for its size
    size: [0.1, 0.135],
    weight: 400,
    font: "main",
    motion: "type",
    motionAmount: amt(f, "write"),
    color: style.textColor,
    accentColor: style.accentColor,
    align: photo ? "left" : "center",
    under:
      marker > 0
        ? (ctx, w) => {
            // Highlighter under marked words only, swiped left to right as the word is sung
            if (!w.accent || w.elapsed < 0) return;
            const p = Math.min(1, w.elapsed / 0.35);
            const h = w.size * 0.5;
            ctx.fillStyle = withAlpha(style.secondaryColor, 0.75 * marker);
            ctx.globalCompositeOperation = "multiply";
            ctx.rotate(-0.02);
            ctx.fillRect(-w.width / 2 - w.size * 0.08, -h * 0.85, (w.width + w.size * 0.16) * p, h);
          }
        : undefined,
  });
}

function overlay(f: LookFrame): void {
  drawGrain(f, 0.5 * amt(f, "grain"), false);
}

export const notebookDiary: LookRenderer = { scene, lyrics, overlay, decor };
