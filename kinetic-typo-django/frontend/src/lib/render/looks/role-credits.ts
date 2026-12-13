import { easeOutExpo } from "../easing";
import { creditWindow, namedRows } from "@/lib/credits/role-credits";
import { minSide, type LookFrame } from "./frame";
import { clamp01, withAlpha } from "./noise";
import { contrastOf, parseColor } from "../kinetic/color";

/**
 * Color for the small role labels: the theme's accent when it stands out
 * from the background (3:1), else the text color, so a blue accent on a blue
 * theme does not vanish.
 */
export function creditLabelColor(style: { accentColor: string; textColor: string; bgColor: string }): string {
  const a = parseColor(style.accentColor);
  const bg = parseColor(style.bgColor);
  return a && bg && contrastOf(a, bg) >= 3 ? style.accentColor : style.textColor;
}

// Role credits on screen: a still list or a roll in the middle, or a small
// block in a corner, in the theme's colors and fonts.

/** The credits' window and rows when they show this frame. */
function creditsNow(f: LookFrame) {
  const rc = f.style.roleCredits;
  const rows = namedRows(rc);
  if (!rc || rows.length === 0) return null;
  const w = creditWindow(rc, f.songEnd, f.songLength);
  if (f.timeSec < w.from || f.timeSec >= w.to) return null;
  return { rc, rows, ...w };
}

/**
 * True while a list or roll fills the middle at the start (ending false) or
 * the end (ending true); the title card stays away from it then.
 */
export function roleCreditsCover(f: LookFrame, ending: boolean): boolean {
  const now = creditsNow(f);
  return !!now && now.rc.layout !== "corner" && (now.rc.at === "end") === ending;
}

function fit(
  ctx: LookFrame["ctx"],
  text: string,
  weight: number,
  family: string,
  size: number,
  maxW: number,
) {
  ctx.font = `${weight} ${size}px ${family}`;
  const w = ctx.measureText(text).width;
  if (w > maxW && w > 0) ctx.font = `${weight} ${(size * maxW) / w}px ${family}`;
}

export function drawRoleCredits(f: LookFrame): void {
  const now = creditsNow(f);
  if (!now) return;
  const { ctx, W, H, style } = f;
  const { rc, rows } = now;
  const s = minSide(f);
  const local = f.timeSec - now.from;
  const dur = now.to - now.from;
  const alpha = clamp01(local / 0.6) * clamp01((dur - local) / 0.6);
  if (alpha <= 0) return;
  // The album jacket shows the title in its own column already
  const title = rc.layout === "corner" || f.preset === "album_jacket" ? "" : style.coverTitle.trim();
  const label = creditLabelColor(style);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.textBaseline = "middle";
  // A soft shadow in the background color keeps the type readable over pictures
  ctx.shadowColor = withAlpha(style.bgColor, 0.85);
  ctx.shadowBlur = s * 0.02;
  if (rc.layout === "corner") {
    const roleSize = s * 0.024;
    const nameSize = s * 0.032;
    const gap = nameSize * 1.45;
    const x = W * 0.05;
    const top = f.subtitleVisible ? H * 0.08 : H * 0.92 - gap * (rows.length - 1);
    ctx.textAlign = "left";
    rows.forEach((row, i) => {
      const e = easeOutExpo(clamp01((local - i * 0.08) / 0.6));
      const y = top + i * gap;
      ctx.save();
      ctx.globalAlpha *= e;
      ctx.translate((1 - e) * -s * 0.04, 0);
      let cx = x;
      if (row.role.trim()) {
        ctx.font = `600 ${roleSize}px ${style.accentFont}`;
        ctx.fillStyle = label;
        ctx.fillText(row.role, cx, y);
        cx += ctx.measureText(row.role).width + roleSize * 0.8;
      }
      fit(ctx, row.name, 700, style.mainFont, nameSize, W * 0.5);
      ctx.fillStyle = style.textColor;
      ctx.fillText(row.name, cx, y);
      ctx.restore();
    });
    ctx.restore();
    return;
  }
  const roleSize = s * 0.032;
  const nameSize = s * 0.055;
  const titleSize = s * 0.07;
  const cx = W / 2;
  if (rc.layout === "list") {
    const rowH = nameSize * 1.55;
    const titleH = title ? titleSize * 1.9 : 0;
    const total = titleH + rows.length * rowH;
    let y = H / 2 - total / 2;
    // Dim band behind the list
    ctx.save();
    ctx.shadowBlur = 0;
    const band = ctx.createLinearGradient(0, y - rowH, 0, y + total + rowH);
    band.addColorStop(0, withAlpha(style.bgColor, 0));
    band.addColorStop(0.2, withAlpha(style.bgColor, 0.55));
    band.addColorStop(0.8, withAlpha(style.bgColor, 0.55));
    band.addColorStop(1, withAlpha(style.bgColor, 0));
    ctx.fillStyle = band;
    ctx.fillRect(0, y - rowH, W, total + rowH * 2);
    ctx.restore();
    if (title) {
      ctx.textAlign = "center";
      fit(ctx, title, 800, style.mainFont, titleSize, W * 0.8);
      ctx.fillStyle = style.textColor;
      ctx.fillText(title, cx, y + titleSize * 0.6);
      y += titleH;
    }
    const gutter = s * 0.025;
    rows.forEach((row, i) => {
      const e = easeOutExpo(clamp01((local - 0.15 - i * 0.08) / 0.7));
      const ry = y + rowH * (i + 0.5) + (1 - e) * s * 0.03;
      ctx.save();
      ctx.globalAlpha *= e;
      ctx.textAlign = "right";
      fit(ctx, row.role, 600, style.accentFont, roleSize, W * 0.3);
      ctx.fillStyle = label;
      ctx.fillText(row.role, cx - gutter, ry);
      ctx.textAlign = "left";
      fit(ctx, row.name, 700, style.mainFont, nameSize, W * 0.42);
      ctx.fillStyle = style.textColor;
      ctx.fillText(row.name, cx + gutter, ry);
      ctx.restore();
    });
    ctx.restore();
    return;
  }
  // Roll: role over name, rising from below the frame to above it over the window
  const block = nameSize * 2.6;
  const titleH = title ? titleSize * 2.2 : 0;
  const total = titleH + rows.length * block;
  const y0 = H + nameSize - (local / dur) * (H + total + nameSize * 2);
  ctx.textAlign = "center";
  if (title) {
    fit(ctx, title, 800, style.mainFont, titleSize, W * 0.8);
    ctx.fillStyle = style.textColor;
    ctx.fillText(title, cx, y0 + titleSize * 0.6);
  }
  rows.forEach((row, i) => {
    const y = y0 + titleH + i * block;
    if (y < -block || y > H + block) return;
    if (row.role.trim()) {
      fit(ctx, row.role, 600, style.accentFont, roleSize, W * 0.7);
      ctx.fillStyle = label;
      ctx.fillText(row.role, cx, y);
    }
    fit(ctx, row.name, 700, style.mainFont, nameSize, W * 0.8);
    ctx.fillStyle = style.textColor;
    ctx.fillText(row.name, cx, y + nameSize * 1.05);
  });
  ctx.restore();
}
