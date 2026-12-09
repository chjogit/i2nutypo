import type { ElementMotion } from "@/types/project";
import type { Ctx2D } from "../motifs";
import { textSeed } from "@/lib/random";
import { hash01, hashSigned } from "./noise";

// Movement the themes' elements make on their own, so a theme does not show
// the same picture in the same place for the whole song: they float, slide to
// a new place when the line changes, and ("draw") are drawn on again each line.
//
// Nothing here may make an element vanish from one frame to the next: a
// drawn-on element is first wiped off before the line ends, so the picture
// never blinks at a line change.

/** Which lyric line the song is on (counting the gaps after a line as part of it). */
export interface HopClock {
  /** Index of the latest line that has started, -1 before the first. */
  index: number;
  /** Seconds since that line started. */
  elapsed: number;
  /** Seconds until the next ordinary line starts (Infinity when none is left). */
  untilNext: number;
  /** Seconds from the previous line's start to this one's (Infinity when there is none). */
  prevSpan: number;
}

export interface ElementPose {
  dx: number;
  dy: number;
  rot: number;
  /** 0..1, how much of the element is drawn so far; 1 is whole. */
  reveal: number;
  /** Shape the element is drawn on with. */
  revealShape: number;
}

const ease = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

const HOP_SEC = 0.9;
const DRAW_SEC = 0.7;
/** Seconds an element takes to be wiped off before the next line draws it on again. */
const UNDRAW_SEC = 0.3;

/** Where element `id` sits now relative to its own place, and how much of it shows. */
export function elementPose(
  motion: ElementMotion | undefined,
  id: string,
  timeSec: number,
  hop: HopClock | undefined,
  W: number,
  H: number,
): ElementPose {
  const still = { dx: 0, dy: 0, rot: 0, reveal: 1, revealShape: 0 };
  if (!motion || motion.mode === "still" || motion.amount <= 0) return still;
  const a = motion.amount;
  const k = textSeed(id) % 1000;
  const drifts = motion.mode === "drift" || motion.mode === "organic";
  const hops = motion.mode === "hop" || motion.mode === "organic";
  // Only "draw" draws on again; mixed in with the others it made elements blink out at random lines
  const draws = motion.mode === "draw";
  const pose = { ...still };
  if (drifts) {
    pose.dx += (Math.sin(timeSec * 0.23 + k) * 0.03 + Math.sin(timeSec * 0.61 + k * 2) * 0.01) * a * W;
    pose.dy += (Math.cos(timeSec * 0.19 + k * 3) * 0.025 + Math.sin(timeSec * 0.47 + k) * 0.008) * a * H;
    pose.rot += Math.sin(timeSec * 0.17 + k) * a * 4;
  }
  if (hops && hop) {
    const at = (i: number) =>
      i < 0
        ? { x: 0, y: 0, r: 0 }
        : { x: hashSigned(i, k) * 0.2, y: hashSigned(i, k + 1) * 0.14, r: hashSigned(i, k + 2) * 12 };
    // Starts from where the last slide had got to, so a line shorter than a slide does not jump
    const before = at(hop.index - 2);
    const last = at(hop.index - 1);
    const got = ease(hop.prevSpan / HOP_SEC);
    const from = {
      x: before.x + (last.x - before.x) * got,
      y: before.y + (last.y - before.y) * got,
      r: before.r + (last.r - before.r) * got,
    };
    const to = at(hop.index);
    const e = ease(hop.elapsed / HOP_SEC);
    pose.dx += (from.x + (to.x - from.x) * e) * a * W;
    pose.dy += (from.y + (to.y - from.y) * e) * a * H;
    pose.rot += (from.r + (to.r - from.r) * e) * a;
  }
  if (draws && hop) {
    // Drawn on after the line starts and wiped off before the next one, so it fades through nothing
    // instead of disappearing at once
    const on = hop.index >= 0 ? ease(hop.elapsed / DRAW_SEC) : 1;
    const off = Number.isFinite(hop.untilNext) ? ease(hop.untilNext / UNDRAW_SEC) : 1;
    pose.reveal = Math.min(on, off);
    // Shape of the wipe that is running: the coming line's while wiping off
    const shapeOf = on <= off && hop.index >= 0 ? hop.index : hop.index + 1;
    pose.revealShape = Math.floor(hash01(shapeOf, k + 5) * 3);
  }
  return pose;
}

/** Clips ctx to the part of an element around `pivot` drawn so far (iris, left-to-right, top-down). */
export function clipDrawOn(
  ctx: Ctx2D,
  pivot: { x: number; y: number },
  W: number,
  H: number,
  pose: ElementPose,
) {
  if (pose.reveal >= 1) return;
  // The wipe crosses a band about the element's own size, not the whole frame, so it takes its
  // full time over the element instead of passing it in a frame or two
  const r = Math.min(W, H) * 0.5;
  ctx.beginPath();
  if (pose.revealShape === 0) ctx.arc(pivot.x, pivot.y, Math.max(0.5, pose.reveal * r * 1.2), 0, Math.PI * 2);
  else if (pose.revealShape === 1) ctx.rect(pivot.x - r, pivot.y - r * 4, r * 2 * pose.reveal, r * 8);
  else ctx.rect(pivot.x - r * 4, pivot.y - r, r * 8, r * 2 * pose.reveal);
  ctx.clip();
}

/** The line clock at timeSec from the song's lines (overlapping "&" lines left out). */
export function hopClock(
  lines: ReadonlyArray<{ startTime: number; overlap: boolean }>,
  timeSec: number,
): HopClock {
  let index = -1;
  let start = 0;
  let prevStart = -Infinity;
  let next = Infinity;
  let n = 0;
  for (const l of lines) {
    if (l.overlap) continue;
    if (l.startTime <= timeSec) {
      index = n;
      prevStart = n === 0 ? -Infinity : start;
      start = l.startTime;
    } else next = Math.min(next, l.startTime);
    n++;
  }
  return {
    index,
    elapsed: index < 0 ? 0 : timeSec - start,
    untilNext: next - timeSec,
    prevSpan: index < 0 ? Infinity : start - prevStart,
  };
}
