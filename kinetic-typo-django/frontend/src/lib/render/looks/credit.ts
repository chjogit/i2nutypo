import { REFERENCE_HEIGHT } from "../subtitles";
import { type LookFrame } from "./frame";

/** True when the credit goes where the subtitles sit instead of the theme's own place. */
export const creditAtSubtitle = (f: LookFrame): boolean => f.style.creditPlacement === "subtitle";

/**
 * How much the credit shows at the subtitle position this frame: it steps
 * aside while a line's subtitles are on screen there (fading out as they
 * come in) and is back as soon as they are gone.
 */
export function creditSubtitleAlpha(f: LookFrame): number {
  if (!f.subtitleVisible && !f.subtitleTop) return 1;
  return Math.max(0, 1 - f.lineElapsed / 0.25);
}

/** The credit in the subtitles' type and place (bottom, or top when they sit there). */
export function drawCreditAtSubtitle(f: LookFrame, alpha: number): void {
  const credit = f.style.coverCredit.trim();
  const a = alpha * creditSubtitleAlpha(f);
  if (!credit || a <= 0) return;
  const { ctx, W, H, subtitles } = f;
  const scale = H / REFERENCE_HEIGHT;
  const px = Math.max(12, Math.round(subtitles.pronFontSize * scale));
  const letterbox = f.style.letterbox ? Math.round(H * 0.085) : 0;
  const gap = Math.round(subtitles.bottomOffset * scale) + letterbox;
  const top = f.subtitleTop || subtitles.position === "top";
  const y = top ? gap + px / 2 + Math.round(12 * scale) : H - gap - px / 2 - Math.round(12 * scale);
  ctx.save();
  ctx.translate(f.subtitleShift.x, f.subtitleShift.y);
  ctx.globalAlpha *= a;
  ctx.font = `600 ${px}px ${subtitles.font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(3, Math.round(px * 0.16));
  ctx.strokeStyle = "rgba(0,0,0,0.85)";
  ctx.strokeText(credit, W / 2, y, W * 0.9);
  ctx.fillStyle = subtitles.pronColor;
  ctx.fillText(credit, W / 2, y, W * 0.9);
  ctx.restore();
}
