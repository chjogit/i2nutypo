import type { CueEffect, LookPresetId, LyricLine, StyleSettings, SubtitleSettings } from "@/types/project";
import type { Ctx2D } from "../motifs";
import type { TextBounds } from "../text-bounds";
import type { CameraPose } from "../kinetic/camera";
import {
  drawCharacter,
  drawImageRect,
  kenBurnsSource,
  type IllustrationImages,
  type Rect,
} from "./illustration";
import { clipReveal, revealAlpha } from "./cues";
import { blockedCells, freeSpan, pickCell } from "./layout";
import { hash01 } from "./noise";
import type { PropLayer } from "./props";
import { getLookElement, lookElementAmount } from "./presets";
import { clipDrawOn, elementPose, type HopClock } from "./element-motion";

/** Everything a look preset needs for one frame. */
export interface LookFrame {
  preset: Exclude<LookPresetId, "classic">;
  ctx: Ctx2D;
  W: number;
  H: number;
  timeSec: number;
  line: LyricLine | null;
  nextLine: LyricLine | null;
  /** Overlapping ("&") lines sung over `line` this frame, drawn smaller beside it. */
  overlaps?: readonly LyricLine[];
  /**
   * For each of overlaps, the main line it is sung over (the last plain line
   * before it), or null. Its resting place, not its motion, sets where the
   * overlapping line sits.
   */
  overlapParents?: readonly (LyricLine | null)[];
  /** For each of overlaps, its index in the project's lines (for the preview's drag boxes). */
  overlapIndices?: readonly number[];
  lineElapsed: number;
  /** 0..1 through the active line. */
  lineProgress: number;
  /** End of the last lyric line, used for song-progress decorations. */
  songEnd: number;
  /** Start of the first lyric line (Infinity without lines); missing in older callers. */
  songStart?: number;
  /** Length of the song's audio in seconds; missing in older callers. */
  songLength?: number;
  style: StyleSettings;
  subtitles: SubtitleSettings;
  energy: number;
  images: IllustrationImages;
  /** True when subtitles are drawn at the bottom this frame, so lyrics keep clear of them. */
  subtitleVisible: boolean;
  /** True when subtitles moved to the top because the character stands at the bottom center. */
  subtitleTop: boolean;
  /** Character on screen, or null when none is drawn. */
  charRect: Rect | null;
  /** How much of the character shows while it leaves or comes back (cues); missing means fully. */
  charReveal?: { reveal: number; effect: CueEffect };
  /** Props on the timeline (drawn by renderLookFrame, not by the themes). */
  props?: readonly PropLayer[];
  /** 4x4 cells the lyrics should avoid (all false when avoidance is off). */
  blocked: readonly boolean[];
  /** Detail-tab multipliers, 1 = the look's own default. */
  glitch: number;
  shake: number;
  /** Extra beat jolt applied to the whole picture. */
  frameShake: { x: number; y: number };
  /** Global plus per-line lyric shift in pixels. */
  lyricShift: { x: number; y: number };
  subtitleShift: { x: number; y: number };
  /** When set, the lyric renderer records where it drew text this frame (for the preview's text box). */
  textBounds?: TextBounds;
  /** True while drawing a theme mixed over another one: it draws only its decor and overlay. */
  mixed?: boolean;
  /** Which lyric line the song is on, for elements that move or redraw as the lines change. */
  hop?: HopClock;
  /** Between lines: when the last line ended (or -1 before the first) and when the next one starts. */
  gap?: { from: number; to: number } | null;
  /** Virtual camera of the motion styles (kinetic/camera.ts); missing or identity means none. */
  camera?: CameraPose;
  /**
   * Lines already sung before this one (main lines only, oldest first, at most
   * RECENT_LINES), for themes that keep a history on screen such as a chat.
   */
  recent?: readonly LyricLine[];
  /** Drawn once right before the character (theme extras that belong behind it); see render-look. */
  beforeCharacter?: () => void;
}

export interface LookRenderer {
  /** Background, illustration and character. */
  scene: (f: LookFrame) => void;
  /** Lyric text; also used alone for the transparent text layer. */
  lyrics: (f: LookFrame) => void;
  /**
   * Lyric text drawn after the illustrations set in front of the lyrics, so they
   * never cover it (a small line under a giant word). Only for the lyric theme.
   */
  over?: (f: LookFrame) => void;
  /** Additive scene layers (no background or character), drawn when the theme is mixed into another. */
  decor?: (f: LookFrame) => void;
  /** Screen effects over everything except the bottom subtitles. */
  overlay: (f: LookFrame) => void;
  /** True when letterbox bars are drawn, so the subtitles sit above them. */
  letterbox?: (f: LookFrame) => boolean;
}

export const minSide = (f: LookFrame): number => Math.min(f.W, f.H);
export const isPortrait = (f: LookFrame): boolean => f.H > f.W;

/** Strength of one of this theme's elements; 0 when switched off. */
export function amt(f: LookFrame, id: string): number {
  return lookElementAmount(f.style.lookElements, f.preset, id);
}

/** Source rect of the background at the user's framing (still when locked). */
export function backgroundSource(f: LookFrame, dest: Rect): Rect | null {
  const img = f.images.background;
  if (!img) return null;
  const ill = f.style.illustration;
  return kenBurnsSource(
    img,
    dest,
    f.timeSec,
    { panX: ill.bgX, panY: ill.bgY, zoom: ill.bgZoom, motion: ill.bgLocked ? 0 : ill.motion },
    ill.bgLocked ? 0 : f.energy,
  );
}

/** Draws the background illustration. Returns the source rect, or null without an image. */
export function drawIllustration(f: LookFrame, dest: Rect): Rect | null {
  const src = backgroundSource(f, dest);
  if (!src || !f.images.background) return null;
  drawImageRect(f.ctx, f.images.background, src, dest);
  return src;
}

/**
 * Draws the character at its placement. bounce and tilt are ignored while it is
 * locked, and scaled by the character shake setting (0.5 = as given); above that
 * it also sways sideways. A leaving or returning character is masked by its cue.
 */
export function drawCharacterLayer(
  f: LookFrame,
  opts: { bounce: number; tilt: number; alpha?: number },
): void {
  f.beforeCharacter?.();
  const img = f.images.character;
  if (!img || !f.charRect) return;
  const reveal = f.charReveal?.reveal ?? 1;
  if (reveal <= 0) return;
  const effect = f.charReveal?.effect ?? "fade";
  const ill = f.style.illustration;
  const still = ill.charLocked;
  const k = still ? 0 : (ill.charShake ?? 0.5) * 2;
  const sway = Math.max(0, k - 1) * f.charRect.w * 0.035;
  const rect = {
    ...f.charRect,
    x: f.charRect.x + Math.sin(f.timeSec * 1.7) * sway,
    y: f.charRect.y + Math.sin(f.timeSec * 2.3 + 1) * sway * 0.3,
  };
  f.ctx.save();
  clipReveal(f.ctx, rect, effect, reveal);
  drawCharacter(f.ctx, img, rect, {
    bounce: !ill.beatBounce ? 0 : Math.min(1.5, opts.bounce * k),
    tilt: opts.tilt * f.shake * k,
    flip: ill.charFlip,
    alpha: (opts.alpha ?? 1) * revealAlpha(effect, reveal),
  });
  f.ctx.restore();
}

/**
 * Draws a movable element moved, turned and sized by the user (its x, y, rot and size),
 * turning around pivot, the element's own center in frame pixels. On top of
 * that it floats, moves to a new place each line, or is drawn on again, as
 * the theme element motion setting says.
 */
export function withMoved(
  f: LookFrame,
  id: string,
  pivot: { x: number; y: number },
  draw: () => void,
  /** Placed by the user only: the elements' drifting and hopping (elementMotion) leave it alone. */
  fixed = false,
  /** Drifts and hops with this element instead of its own (pieces that belong together, like title and credit). */
  driftWith = id,
): void {
  const st = getLookElement(f.style.lookElements, f.preset, id);
  const pose = fixed
    ? { dx: 0, dy: 0, rot: 0, reveal: 1, revealShape: 0 }
    : elementPose(f.style.elementMotion, `${f.preset}.${driftWith}`, f.timeSec, f.hop, f.W, f.H);
  const dx = (st.x ?? 0) * f.W + pose.dx;
  const dy = (st.y ?? 0) * f.H + pose.dy;
  const rot = (((st.rot ?? 0) + pose.rot) * Math.PI) / 180;
  const size = st.size ?? 1;
  if (f.textBounds?.elements) {
    const p = f.ctx.getTransform().transformPoint({ x: pivot.x + dx, y: pivot.y + dy });
    f.textBounds.elements.push({ preset: f.preset, id, x: p.x, y: p.y });
  }
  if (dx === 0 && dy === 0 && rot === 0 && size === 1 && pose.reveal >= 1) {
    draw();
    return;
  }
  const { ctx } = f;
  ctx.save();
  ctx.translate(pivot.x + dx, pivot.y + dy);
  ctx.rotate(rot);
  ctx.scale(size, size);
  ctx.translate(-pivot.x, -pivot.y);
  if (pose.reveal < 1) {
    ctx.globalAlpha *= Math.min(1, 0.15 + pose.reveal * 1.5);
    clipDrawOn(ctx, pivot, f.W, f.H, pose);
  }
  draw();
  ctx.restore();
}

/** The free screen area for a lyric block: the first open cell in order of preference, widened over open neighbors. */
export function lyricRegion(f: LookFrame, preferred: readonly number[]): { cell: number; rect: Rect } {
  const cell = pickCell(f.blocked, preferred);
  return { cell, rect: freeSpan(f.blocked, cell, f.W, f.H) };
}

/**
 * A theme's own lyric area when it stays clear of the cells the lyrics must
 * avoid (red cells, illustrations, the cleared middle); otherwise the free
 * area lyricRegion finds from `preferred`.
 */
export function keepOffBlocked(f: LookFrame, rect: Rect, preferred: readonly number[]): Rect {
  const under = blockedCells(rect, f.W, f.H);
  if (!under.some((on, c) => on && f.blocked[c])) return rect;
  return lyricRegion(f, preferred).rect;
}

/** Film grain from hashed specks; changes every frame at 24fps. */
export function drawGrain(f: LookFrame, amount: number, light = true): void {
  if (amount <= 0) return;
  const { ctx, W, H } = f;
  const frame = Math.floor(f.timeSec * 24);
  const count = Math.round(((W * H) / 2200) * amount);
  ctx.save();
  ctx.fillStyle = light ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.12)";
  for (let i = 0; i < count; i++) {
    const x = hash01(frame, i * 2) * W;
    const y = hash01(frame, i * 2 + 1) * H;
    ctx.fillRect(x, y, 1.5, 1.5);
  }
  ctx.restore();
}

export function drawVignette(f: LookFrame, strength: number, color = "0,0,0"): void {
  const { ctx, W, H } = f;
  const g = ctx.createRadialGradient(
    W / 2,
    H / 2,
    Math.min(W, H) * 0.25,
    W / 2,
    H / 2,
    Math.hypot(W, H) * 0.55,
  );
  g.addColorStop(0, `rgba(${color},0)`);
  g.addColorStop(1, `rgba(${color},${strength})`);
  ctx.save();
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

export function drawScanlines(f: LookFrame, alpha: number, step: number): void {
  const { ctx, W, H } = f;
  ctx.save();
  ctx.fillStyle = `rgba(0,0,0,${alpha})`;
  for (let y = 0; y < H; y += step) ctx.fillRect(0, y, W, Math.max(1, step / 3));
  ctx.restore();
}

/** Fade-in factor 0..1 over `dur` seconds after `elapsed` reaches 0. */
export function fadeIn(elapsed: number, dur: number): number {
  return elapsed <= 0 ? 0 : elapsed >= dur ? 1 : elapsed / dur;
}

/** Fade-out near the end of the line, 1 until the last `tail` share. */
export function lineExit(f: LookFrame, tail = 0.1): number {
  return f.lineProgress < 1 - tail ? 1 : Math.max(0, (1 - f.lineProgress) / tail);
}

/** Side margin lyrics keep from the frame edges. */
export const lyricMargin = (f: LookFrame): number => minSide(f) * 0.04;

/** The line's own text box width, 1 = the theme's usual wrap width. */
export const boxWidth = (f: LookFrame): number => f.line?.lineStyle.width ?? 1;
/** The line's own text box height, 1 = the theme's usual row spacing. */
export const boxHeight = (f: LookFrame): number => f.line?.lineStyle.height ?? 1;

/** Most rows a lyric block may wrap into before its type shrinks; a narrowed text box allows more. */
export const rowLimit = (f: LookFrame, rows: number): number => Math.round(rows / Math.min(1, boxWidth(f)));

/**
 * Line width for a lyric block: `want` scaled by the line's own box width,
 * and never wider than the frame inside its margins.
 */
export function fitWidth(f: LookFrame, want: number): number {
  return Math.min(want * boxWidth(f), f.W - lyricMargin(f) * 2);
}

/** Left edge moved so a block w wide stays on screen after the lyric shift. */
export function clampLeft(f: LookFrame, left: number, w: number): number {
  const m = lyricMargin(f);
  return Math.max(m - f.lyricShift.x, Math.min(left, f.W - m - f.lyricShift.x - w));
}

/** Center moved so a block w wide stays on screen after the lyric shift. */
export function clampCenter(f: LookFrame, centerX: number, w: number): number {
  return clampLeft(f, centerX - w / 2, w) + w / 2;
}
