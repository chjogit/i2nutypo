import type { LyricLine, StyleSettings } from "@/types/project";
import { namedRows } from "@/lib/credits/role-credits";
import { withAlpha } from "@/lib/render/looks/noise";
import { creditLabelColor } from "@/lib/render/looks/role-credits";

// Thumbnails: one frame of the video, picked automatically or at the playhead,
// with the song title laid on top if wanted, saved as JPG (under YouTube's
// 2 MB) or PNG. Everything is drawn in this browser.

export type ThumbText = "none" | "big" | "band";

export const THUMB_TEXTS: readonly { id: ThumbText; label: string }[] = [
  { id: "big", label: "큰 제목" },
  { id: "band", label: "아래 띠" },
  { id: "none", label: "글자 없음" },
];

/** YouTube's thumbnail size limit. */
export const THUMB_MAX_BYTES = 2 * 1024 * 1024;

/**
 * A good moment for the thumbnail: well into the first line marked to stand
 * out (` !` at the end, then a marked word), else the first line after a third
 * of the song, so the words are fully on screen.
 */
export function pickThumbTime(lines: readonly LyricLine[], duration: number): number {
  const main = lines.filter((l) => !l.overlap && l.endTime > l.startTime);
  if (main.length === 0) return Math.max(0, duration * 0.3);
  const songEnd = main[main.length - 1].endTime;
  const line =
    main.find((l) => l.lineStyle?.flash) ??
    main.find((l) => l.words.some((w) => w.isAccent)) ??
    main.find((l) => l.startTime >= songEnd * 0.33) ??
    main[0];
  const dur = line.endTime - line.startTime;
  return line.startTime + Math.min(Math.max(0.6 * dur, Math.min(1, dur * 0.9)), dur - 0.05);
}

/** The small line under the title: the singer from the role credits, else the one-line credit. */
export function thumbCredit(style: Pick<StyleSettings, "roleCredits" | "coverCredit">): string {
  const rows = namedRows(style.roleCredits);
  const singer = rows.find((r) => /노래|보컬|vocal|歌/i.test(r.role));
  if (singer) return singer.name.trim();
  if (style.coverCredit.trim()) return style.coverCredit.trim();
  return rows[0] ? `${rows[0].role} ${rows[0].name}`.trim() : "";
}

function fitFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  weight: number,
  family: string,
  size: number,
  maxW: number,
) {
  ctx.font = `${weight} ${size}px ${family}`;
  const w = ctx.measureText(text).width;
  const s = w > maxW && w > 0 ? (size * maxW) / w : size;
  ctx.font = `${weight} ${s}px ${family}`;
  return s;
}

/** Lays the title (and credit) over a finished frame on `canvas`. */
export function drawThumbText(
  canvas: HTMLCanvasElement,
  style: Pick<StyleSettings, "mainFont" | "accentFont" | "textColor" | "accentColor" | "bgColor">,
  text: { title: string; credit: string; layout: ThumbText },
): void {
  const ctx = canvas.getContext("2d");
  const title = text.title.trim();
  if (!ctx || text.layout === "none" || (!title && !text.credit)) return;
  const W = canvas.width;
  const H = canvas.height;
  const s = Math.min(W, H);
  const x = W * 0.06;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.lineJoin = "round";
  if (text.layout === "band") {
    const band = ctx.createLinearGradient(0, H * 0.55, 0, H);
    band.addColorStop(0, withAlpha(style.bgColor, 0));
    band.addColorStop(0.45, withAlpha(style.bgColor, 0.75));
    band.addColorStop(1, withAlpha(style.bgColor, 0.92));
    ctx.fillStyle = band;
    ctx.fillRect(0, H * 0.55, W, H * 0.45);
    const size = title ? fitFont(ctx, title, 800, style.mainFont, s * 0.12, W * 0.88) : 0;
    const base = H - s * 0.08;
    if (title) {
      ctx.fillStyle = style.textColor;
      ctx.fillText(title, x, base);
    }
    if (text.credit) {
      fitFont(ctx, text.credit, 600, style.accentFont, s * 0.045, W * 0.88);
      ctx.fillStyle = creditLabelColor(style);
      ctx.fillText(text.credit, x, base - size - s * 0.025);
    }
    ctx.restore();
    return;
  }
  // Big: heavy title with a thick outline in the background color, readable over anything
  const size = title ? fitFont(ctx, title, 900, style.mainFont, s * 0.2, W * 0.88) : 0;
  const base = H - s * 0.09;
  if (title) {
    ctx.lineWidth = Math.max(4, size * 0.14);
    ctx.strokeStyle = withAlpha(style.bgColor, 0.95);
    ctx.strokeText(title, x, base);
    ctx.fillStyle = style.textColor;
    ctx.fillText(title, x, base);
  }
  if (text.credit) {
    const cs = fitFont(ctx, text.credit, 700, style.accentFont, s * 0.055, W * 0.88);
    const cy = base - size - s * 0.03;
    ctx.lineWidth = Math.max(3, cs * 0.18);
    ctx.strokeStyle = withAlpha(style.bgColor, 0.95);
    ctx.strokeText(text.credit, x, cy);
    ctx.fillStyle = creditLabelColor(style);
    ctx.fillText(text.credit, x, cy);
  }
  ctx.restore();
}

const toBlob = (canvas: HTMLCanvasElement, type: string, q?: number) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("그림 파일로 바꾸지 못했습니다."))), type, q),
  );

/** The thumbnail as a file: JPG stepped down in quality until under 2 MB, or PNG as is. */
export async function encodeThumb(canvas: HTMLCanvasElement, format: "jpg" | "png"): Promise<Blob> {
  if (format === "png") return toBlob(canvas, "image/png");
  let blob = await toBlob(canvas, "image/jpeg", 0.92);
  for (const q of [0.85, 0.75, 0.65]) {
    if (blob.size <= THUMB_MAX_BYTES) break;
    blob = await toBlob(canvas, "image/jpeg", q);
  }
  return blob;
}
