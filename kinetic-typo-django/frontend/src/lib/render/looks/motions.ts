import type { LyricLine, StyleSettings } from "@/types/project";
import { mulberry32, pickSome } from "@/lib/random";
import type { Ctx2D } from "../motifs";
import { clamp01, hash01, hashSigned } from "./noise";
import { capture, cloudAt, dotsOf, drawDots, drawShards, shardsOf } from "./pieces";
import { lyricLookOf, type ThemedPresetId } from "./presets";

// Whole-line lyric motions ("techniques") drawn around a theme's own lyrics:
// how the line comes in, and how it moves while it is sung. Each theme offers
// nineteen that suit it, and a song uses six of them (see pickMotions).

export interface MotionFrame {
  ctx: Ctx2D;
  W: number;
  H: number;
  /** Seconds since the line started, and its length. */
  elapsed: number;
  dur: number;
  energy: number;
  /** Where the lyrics sit (the frame's middle plus the lyric shift). */
  cx: number;
  cy: number;
  seed: number;
  /**
   * Draws the same lyrics, at rest, on another context (with ctx's transform
   * already copied onto it). Lets a motion break the line into pieces.
   */
  capture?: (c: Ctx2D) => void;
}

interface MotionDef {
  id: string;
  label: string;
  /** Draws the lyrics (`draw`) with this motion applied. */
  apply: (m: MotionFrame, draw: () => void) => void;
}

const IN = 0.42;
const cubicOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);

/**
 * How a theme's lines settle: a ballad drifts in softly, a glitch theme steps,
 * a pop theme snaps, and heavy cinematic themes arrive with weight. Set around
 * each line's motion (see applyMotion), so the motions themselves stay as they are.
 */
const THEME_EASE: Partial<Record<ThemedPresetId, (x: number) => number>> = {
  ballad_hud: (x) => Math.sin((clamp01(x) * Math.PI) / 2),
  pastel_dream: (x) => Math.sin((clamp01(x) * Math.PI) / 2),
  sakura_breeze: (x) => Math.sin((clamp01(x) * Math.PI) / 2),
  snow_night: (x) => Math.sin((clamp01(x) * Math.PI) / 2),
  deep_sea: (x) => Math.sin((clamp01(x) * Math.PI) / 2),
  vintage_paper: (x) => Math.sin((clamp01(x) * Math.PI) / 2),
  dark_glitch: (x) => Math.round(cubicOut(x) * 7) / 7,
  digital_crt: (x) => Math.round(cubicOut(x) * 7) / 7,
  neon_sign: (x) => Math.round(cubicOut(x) * 9) / 9,
  mono_grid: (x) => 1 - Math.pow(1 - clamp01(x), 5),
  aura_gradient: (x) => Math.sin((clamp01(x) * Math.PI) / 2),
  notebook_diary: (x) => Math.sin((clamp01(x) * Math.PI) / 2),
  riso_print: (x) => (clamp01(x) >= 1 ? 1 : 1 - Math.pow(2, -9 * clamp01(x))),
  y2k_chrome: (x) => (clamp01(x) >= 1 ? 1 : 1 - Math.pow(2, -9 * clamp01(x))),
  city_night_drive: (x) => 1 - Math.pow(1 - clamp01(x), 4),
  pop_cutout: (x) => (clamp01(x) >= 1 ? 1 : 1 - Math.pow(2, -9 * clamp01(x))),
  flat_type: (x) => (clamp01(x) >= 1 ? 1 : 1 - Math.pow(2, -9 * clamp01(x))),
  manga_panel: (x) => (clamp01(x) >= 1 ? 1 : 1 - Math.pow(2, -9 * clamp01(x))),
  cinematic_fantasy: (x) => 1 - Math.pow(1 - clamp01(x), 4),
  crimson_ink: (x) => 1 - Math.pow(1 - clamp01(x), 4),
  eclipse_nebula: (x) => 1 - Math.pow(1 - clamp01(x), 4),
};
let currentEase = cubicOut;
const easeOut = (x: number) => currentEase(x);
const easeOutBack = (x: number) => {
  const t = clamp01(x) - 1;
  return 1 + 2.7 * t * t * t + 1.7 * t * t;
};
const bounceOut = (x: number) => {
  const t = clamp01(x);
  if (t < 1 / 2.75) return 7.5625 * t * t;
  if (t < 2 / 2.75) return 7.5625 * (t - 1.5 / 2.75) ** 2 + 0.75;
  if (t < 2.5 / 2.75) return 7.5625 * (t - 2.25 / 2.75) ** 2 + 0.9375;
  return 7.5625 * (t - 2.625 / 2.75) ** 2 + 0.984375;
};
const inP = (m: MotionFrame, len = IN) => clamp01(m.elapsed / len);
const minSide = (m: MotionFrame) => Math.min(m.W, m.H);

/** Runs `draw` scaled/rotated about the lyric centre. */
function about(m: MotionFrame, sx: number, sy: number, rot: number, draw: () => void): void {
  const { ctx } = m;
  ctx.save();
  ctx.translate(m.cx, m.cy);
  ctx.rotate(rot);
  ctx.scale(sx, sy);
  ctx.translate(-m.cx, -m.cy);
  draw();
  ctx.restore();
}

function moved(m: MotionFrame, dx: number, dy: number, alpha: number, draw: () => void): void {
  const { ctx } = m;
  ctx.save();
  ctx.globalAlpha *= clamp01(alpha);
  ctx.translate(dx, dy);
  draw();
  ctx.restore();
}

function clipped(m: MotionFrame, path: (ctx: Ctx2D) => void, draw: () => void): void {
  const { ctx } = m;
  ctx.save();
  ctx.beginPath();
  path(ctx);
  ctx.clip();
  draw();
  ctx.restore();
}

/** Penner's elastic out: overshoots and rings before settling. */
const elasticOut = (x: number) => {
  const t = clamp01(x);
  if (t === 0 || t === 1) return t;
  return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;
};

type StaggerFrom = "start" | "end" | "center" | "edges" | "random";

/**
 * When piece i of n starts, as a share 0..1 of the whole stagger: in order
 * from one end, from the middle out, from both ends in, or shuffled.
 */
function staggerAt(i: number, n: number, from: StaggerFrom, seed: number): number {
  if (n <= 1) return 0;
  const mid = (n - 1) / 2;
  switch (from) {
    case "start":
      return i / (n - 1);
    case "end":
      return 1 - i / (n - 1);
    case "center":
      return Math.abs(i - mid) / mid;
    case "edges":
      return 1 - Math.abs(i - mid) / mid;
    case "random":
      return hash01(i, seed + 977);
  }
}

/**
 * Draws the lyrics in n vertical strips across the frame, each moved by
 * `piece` (dx, dy, scaleY about the lyric line, alpha) so the line seems to
 * come in letter by letter without the theme having to split its text.
 */
function inStrips(
  m: MotionFrame,
  n: number,
  piece: (i: number) => { dx: number; dy: number; sy: number; a: number },
  draw: () => void,
  rows = false,
): void {
  const { ctx } = m;
  const size = (rows ? m.H : m.W) / n;
  for (let i = 0; i < n; i++) {
    const { dx, dy, sy, a } = piece(i);
    if (a <= 0.001 || Math.abs(sy) < 0.01) continue;
    ctx.save();
    ctx.beginPath();
    if (rows) ctx.rect(-m.W, i * size, m.W * 3, size + 0.5);
    else ctx.rect(i * size, -m.H, size + 0.5, m.H * 3);
    ctx.clip();
    ctx.globalAlpha *= clamp01(a);
    ctx.translate(dx, dy);
    if (sy !== 1) {
      ctx.translate(0, m.cy);
      ctx.scale(1, sy);
      ctx.translate(0, -m.cy);
    }
    draw();
    ctx.restore();
  }
}

/** 0..1 progress of a staggered piece: the pieces start over `spread` seconds, each taking `each`. */
const staggered = (m: MotionFrame, at: number, spread: number, each: number) =>
  clamp01((m.elapsed - at * spread) / each);

export const MOTIONS: readonly MotionDef[] = [
  {
    id: "slide_side",
    label: "옆에서 밀려오기",
    apply: (m, d) => {
      const p = easeOut(inP(m));
      const dir = m.seed % 2 === 0 ? -1 : 1;
      moved(m, dir * (1 - p) * m.W * 0.25, 0, p * 1.4, d);
    },
  },
  {
    id: "slide_up",
    label: "아래에서 떠오르기",
    apply: (m, d) => {
      const p = easeOut(inP(m, 0.55));
      moved(m, 0, (1 - p) * m.H * 0.14, p * 1.3, d);
    },
  },
  {
    id: "drop",
    label: "위에서 떨어져 튕기기",
    apply: (m, d) => moved(m, 0, -(1 - bounceOut(inP(m, 0.6))) * m.H * 0.35, inP(m, 0.12), d),
  },
  {
    id: "zoom_punch",
    label: "크게 들이치기",
    apply: (m, d) => {
      const p = easeOut(inP(m, 0.3));
      const s = 1.7 - 0.7 * p;
      m.ctx.save();
      m.ctx.globalAlpha *= clamp01(p * 2);
      about(m, s, s, 0, d);
      m.ctx.restore();
    },
  },
  {
    id: "zoom_out",
    label: "작게 시작해 펼치기",
    apply: (m, d) => {
      const p = easeOutBack(inP(m, 0.5));
      const s = 0.35 + 0.65 * p;
      m.ctx.save();
      m.ctx.globalAlpha *= clamp01(inP(m, 0.25));
      about(m, s, s, 0, d);
      m.ctx.restore();
    },
  },
  {
    id: "spin_in",
    label: "돌며 나타나기",
    apply: (m, d) => {
      const p = easeOut(inP(m, 0.55));
      const s = 0.6 + 0.4 * p;
      m.ctx.save();
      m.ctx.globalAlpha *= p;
      about(m, s, s, (1 - p) * (m.seed % 2 === 0 ? -0.9 : 0.9), d);
      m.ctx.restore();
    },
  },
  {
    id: "tilt_swing",
    label: "기울며 흔들리기",
    apply: (m, d) => {
      const swing =
        Math.sin(m.elapsed * 7) * Math.exp(-m.elapsed * 2.2) * 0.16 + Math.sin(m.elapsed * 1.6) * 0.012;
      about(m, 1, 1, swing, d);
    },
  },
  {
    id: "wipe_side",
    label: "옆으로 닦아내며 드러내기",
    apply: (m, d) => {
      const p = easeOut(inP(m, 0.5));
      clipped(m, (c) => c.rect(-m.W, -m.H, m.W + p * m.W * 2, m.H * 3), d);
    },
  },
  {
    id: "wipe_down",
    label: "위에서 아래로 드러내기",
    apply: (m, d) => {
      const p = easeOut(inP(m, 0.55));
      clipped(m, (c) => c.rect(-m.W, -m.H, m.W * 3, m.H + p * m.H * 2), d);
    },
  },
  {
    id: "iris",
    label: "원형으로 열리기",
    apply: (m, d) => {
      const p = easeOut(inP(m, 0.6));
      clipped(m, (c) => c.arc(m.cx, m.cy, Math.max(1, p * Math.hypot(m.W, m.H) * 0.6), 0, Math.PI * 2), d);
    },
  },
  {
    id: "shutter",
    label: "블라인드처럼 열리기",
    apply: (m, d) => {
      const p = easeOut(inP(m, 0.5));
      const bands = 9;
      const bh = m.H / bands;
      clipped(
        m,
        (c) => {
          for (let i = 0; i < bands; i++) c.rect(-m.W, i * bh + (bh * (1 - p)) / 2, m.W * 3, bh * p);
        },
        d,
      );
    },
  },
  {
    id: "split_slide",
    label: "위아래 반쪽이 엇갈려 모이기",
    apply: (m, d) => {
      const off = (1 - easeOut(inP(m, 0.45))) * m.W * 0.3;
      clipped(
        m,
        (c) => c.rect(-m.W, -m.H, m.W * 3, m.cy + m.H),
        () => moved(m, -off, 0, 1, d),
      );
      clipped(
        m,
        (c) => c.rect(-m.W, m.cy, m.W * 3, m.H * 2),
        () => moved(m, off, 0, 1, d),
      );
    },
  },
  {
    id: "glitch_slices",
    label: "가로 조각 어긋나기",
    apply: (m, d) => {
      const settle = 1 - inP(m, 0.4);
      const beat = m.energy > 0.55 ? 0.35 : 0;
      const amt = Math.max(settle, beat);
      if (amt <= 0.01) return d();
      const frame = Math.floor((m.elapsed + m.seed) * 24);
      const slices = 7;
      const sh = (m.H * 0.5) / slices;
      const top = m.cy - m.H * 0.25;
      clipped(m, (c) => c.rect(-m.W, -m.H, m.W * 3, top + m.H), d);
      clipped(m, (c) => c.rect(-m.W, top + slices * sh, m.W * 3, m.H * 2), d);
      for (let i = 0; i < slices; i++) {
        const dx = hashSigned(frame, i) * m.W * 0.06 * amt;
        clipped(
          m,
          (c) => c.rect(-m.W, top + i * sh, m.W * 3, sh + 0.5),
          () => moved(m, dx, 0, 1, d),
        );
      }
    },
  },
  {
    id: "stamp",
    label: "쾅 찍히기",
    apply: (m, d) => {
      const p = inP(m, 0.18);
      const s = p < 1 ? 2.4 - 1.4 * easeOut(p) : 1 + Math.exp(-(m.elapsed - 0.18) * 18) * 0.06;
      const jolt = p >= 1 ? Math.exp(-(m.elapsed - 0.18) * 14) * minSide(m) * 0.02 : 0;
      m.ctx.save();
      m.ctx.globalAlpha *= clamp01(p * 3);
      m.ctx.translate(
        hashSigned(Math.floor(m.elapsed * 40), 3) * jolt,
        hashSigned(Math.floor(m.elapsed * 40), 4) * jolt,
      );
      about(m, s, s, (m.seed % 2 === 0 ? -1 : 1) * 0.03, d);
      m.ctx.restore();
    },
  },
  {
    id: "flip",
    label: "카드처럼 뒤집히기",
    apply: (m, d) => {
      const p = easeOut(inP(m, 0.5));
      about(m, Math.max(0.02, Math.cos(((1 - p) * Math.PI) / 2)), 1, 0, d);
    },
  },
  {
    id: "skew_rush",
    label: "기울어진 채 달려오기",
    apply: (m, d) => {
      const p = easeOut(inP(m, 0.4));
      const dir = m.seed % 2 === 0 ? 1 : -1;
      const { ctx } = m;
      ctx.save();
      ctx.globalAlpha *= clamp01(p * 1.5);
      ctx.translate(dir * (1 - p) * m.W * 0.35, 0);
      ctx.translate(m.cx, m.cy);
      ctx.transform(1, 0, -dir * 0.45 * (1 - p), 1, 0, 0);
      ctx.translate(-m.cx, -m.cy);
      d();
      ctx.restore();
    },
  },
  {
    id: "elastic",
    label: "고무줄처럼 늘었다 돌아오기",
    apply: (m, d) => {
      const w = Math.sin(m.elapsed * 16) * Math.exp(-m.elapsed * 5) * 0.35;
      about(m, 1 + w, 1 - w * 0.6, 0, d);
    },
  },
  {
    id: "blur_in",
    label: "흐릿하다 선명해지기",
    apply: (m, d) => {
      const p = inP(m, 0.6);
      const { ctx } = m;
      ctx.save();
      if (p < 1) ctx.filter = `blur(${((1 - easeOut(p)) * minSide(m) * 0.02).toFixed(1)}px)`;
      ctx.globalAlpha *= clamp01(p * 1.6);
      d();
      ctx.restore();
    },
  },
  {
    id: "breathe",
    label: "비트에 맞춰 숨쉬기",
    apply: (m, d) => {
      const s = 1 + m.energy * 0.07 + Math.sin(m.elapsed * 2.4) * 0.012;
      about(m, s, s, 0, d);
    },
  },
  {
    id: "drift",
    label: "천천히 흘러가기",
    apply: (m, d) => {
      const dir = m.seed % 2 === 0 ? 1 : -1;
      const p = clamp01(m.elapsed / Math.max(0.5, m.dur));
      moved(m, dir * (p - 0.5) * m.W * 0.05, -(p - 0.5) * m.H * 0.025, inP(m, 0.4), d);
    },
  },
  {
    id: "push_in",
    label: "천천히 다가오기",
    apply: (m, d) => {
      const p = clamp01(m.elapsed / Math.max(0.5, m.dur));
      const s = 0.96 + 0.1 * p;
      m.ctx.save();
      m.ctx.globalAlpha *= inP(m, 0.35);
      about(m, s, s, 0, d);
      m.ctx.restore();
    },
  },
  {
    id: "strobe",
    label: "깜빡이며 켜지기",
    apply: (m, d) => {
      if (m.elapsed < 0.36 && Math.floor(m.elapsed * 22) % 2 === 1) return;
      d();
    },
  },
  {
    id: "echo",
    label: "잔상 남기기",
    apply: (m, d) => {
      const p = easeOut(inP(m, 0.7));
      const gap = (1 - p) * minSide(m) * 0.05 + minSide(m) * 0.004;
      for (let k = 3; k >= 1; k--) moved(m, -gap * k, gap * k * 0.4, 0.16 * (1 - p * 0.6), d);
      d();
    },
  },
  {
    id: "shake_hit",
    label: "부딪히며 떨리기",
    apply: (m, d) => {
      const amp = Math.exp(-m.elapsed * 6) * minSide(m) * 0.03 + m.energy * minSide(m) * 0.004;
      const f = Math.floor(m.elapsed * 30);
      moved(m, hashSigned(f, 21) * amp, hashSigned(f, 22) * amp, 1, d);
    },
  },
  {
    id: "double",
    label: "두 겹이 하나로 모이기",
    apply: (m, d) => {
      const off = (1 - easeOut(inP(m, 0.5))) * minSide(m) * 0.06;
      moved(m, off, 0, 0.5, d);
      moved(m, -off, 0, off > 0.5 ? 0.6 : 1, d);
    },
  },
  {
    id: "scroll",
    label: "세로로 흘러 지나가기",
    apply: (m, d) => {
      const p = clamp01(m.elapsed / Math.max(0.5, m.dur));
      moved(m, 0, (0.5 - p) * m.H * 0.12, inP(m, 0.3), d);
    },
  },
  {
    id: "pop_bounce",
    label: "통통 튀며 등장",
    apply: (m, d) => {
      const s = m.elapsed < 0.6 ? 1 - Math.cos(m.elapsed * 22) * Math.exp(-m.elapsed * 7) * 0.4 : 1;
      m.ctx.save();
      m.ctx.globalAlpha *= inP(m, 0.08);
      about(m, s, s, 0, d);
      m.ctx.restore();
    },
  },
  // Added later: numbers stay stable because lines store a motion by its place in this list
  {
    id: "type_steps",
    label: "타자 치듯 끊어 드러내기",
    apply: (m, d) => {
      const steps = 9;
      const p = Math.floor(inP(m, 0.7) * steps) / steps;
      if (p >= 1) return d();
      clipped(m, (c) => c.rect(-m.W, -m.H, m.W + p * m.W * 2 + m.W * 0.02, m.H * 3), d);
    },
  },
  {
    id: "swing_in",
    label: "그네처럼 매달려 흔들리기",
    apply: (m, d) => {
      const a = Math.sin(m.elapsed * 9) * Math.exp(-m.elapsed * 3.2) * 0.5;
      const { ctx } = m;
      ctx.save();
      ctx.globalAlpha *= inP(m, 0.15);
      ctx.translate(m.cx, m.cy - m.H * 0.25);
      ctx.rotate(a);
      ctx.translate(-m.cx, -(m.cy - m.H * 0.25));
      d();
      ctx.restore();
    },
  },
  {
    id: "slam_down",
    label: "내리꽂혀 찌그러지기",
    apply: (m, d) => {
      const fall = inP(m, 0.22);
      const y = -(1 - fall * fall) * m.H * 0.4;
      const t = m.elapsed - 0.22;
      const squash = t > 0 ? Math.exp(-t * 9) * Math.cos(t * 30) * 0.28 : 0;
      const { ctx } = m;
      ctx.save();
      ctx.translate(0, y);
      ctx.translate(m.cx, m.cy);
      ctx.scale(1 + squash, 1 - squash);
      ctx.translate(-m.cx, -m.cy);
      d();
      ctx.restore();
    },
  },
  {
    id: "zoom_through",
    label: "카메라가 뚫고 들어오기",
    apply: (m, d) => {
      const p = easeOut(inP(m, 0.45));
      const s = 4 - 3 * p;
      const { ctx } = m;
      ctx.save();
      ctx.globalAlpha *= clamp01(p * 1.5);
      if (p < 1) ctx.filter = `blur(${((1 - p) * minSide(m) * 0.03).toFixed(1)}px)`;
      about(m, s, s, 0, d);
      ctx.restore();
    },
  },
  {
    id: "wave",
    label: "물결치며 출렁이기",
    apply: (m, d) => {
      const amp = (Math.exp(-m.elapsed * 2.5) * 0.9 + 0.1) * minSide(m) * 0.02;
      const slices = 10;
      const top = m.cy - m.H * 0.3;
      const sh = (m.H * 0.6) / slices;
      clipped(m, (c) => c.rect(-m.W, -m.H, m.W * 3, top + m.H), d);
      clipped(m, (c) => c.rect(-m.W, top + slices * sh, m.W * 3, m.H * 2), d);
      for (let i = 0; i < slices; i++) {
        const dx = Math.sin(m.elapsed * 6 + i * 0.7) * amp;
        clipped(
          m,
          (c) => c.rect(-m.W, top + i * sh, m.W * 3, sh + 0.5),
          () => moved(m, dx, 0, 1, d),
        );
      }
    },
  },
  {
    id: "jitter_hold",
    label: "코마 떨림",
    apply: (m, d) => {
      const f = Math.floor((m.elapsed + m.seed) * 12);
      const amp = minSide(m) * 0.004;
      m.ctx.save();
      m.ctx.globalAlpha *= inP(m, 0.1);
      about(m, 1, 1, hashSigned(f, 61) * 0.012, () =>
        moved(m, hashSigned(f, 62) * amp, hashSigned(f, 63) * amp, 1, d),
      );
      m.ctx.restore();
    },
  },
  {
    id: "spiral_in",
    label: "소용돌이치며 모이기",
    apply: (m, d) => {
      const p = easeOut(inP(m, 0.7));
      const s = 0.2 + 0.8 * p;
      m.ctx.save();
      m.ctx.globalAlpha *= clamp01(p * 1.4);
      about(m, s, s, (1 - p) * Math.PI * 2 * (m.seed % 2 ? 1 : -1), d);
      m.ctx.restore();
    },
  },
  {
    id: "split_vertical",
    label: "좌우 반쪽이 위아래에서 모이기",
    apply: (m, d) => {
      const off = (1 - easeOut(inP(m, 0.5))) * m.H * 0.3;
      clipped(
        m,
        (c) => c.rect(-m.W, -m.H, m.cx + m.W, m.H * 3),
        () => moved(m, 0, -off, 1, d),
      );
      clipped(
        m,
        (c) => c.rect(m.cx, -m.H, m.W * 2, m.H * 3),
        () => moved(m, 0, off, 1, d),
      );
    },
  },
  {
    id: "diagonal_wipe",
    label: "사선으로 쓸어 드러내기",
    apply: (m, d) => {
      const p = easeOut(inP(m, 0.5));
      const x = -m.H + p * (m.W + m.H * 2);
      clipped(
        m,
        (c) => {
          c.moveTo(-m.W, -m.H);
          c.lineTo(x + m.H, -m.H);
          c.lineTo(x - m.H, m.H * 2);
          c.lineTo(-m.W, m.H * 2);
          c.closePath();
        },
        d,
      );
    },
  },
  {
    id: "blinds_vertical",
    label: "세로 블라인드로 열리기",
    apply: (m, d) => {
      const p = easeOut(inP(m, 0.5));
      const bands = 12;
      const bw = m.W / bands;
      clipped(
        m,
        (c) => {
          for (let i = 0; i < bands; i++) c.rect(i * bw + (bw * (1 - p)) / 2, -m.H, bw * p, m.H * 3);
        },
        d,
      );
    },
  },
  {
    id: "ink_reveal",
    label: "잉크가 번지듯 드러내기",
    apply: (m, d) => {
      const p = easeOut(inP(m, 0.7));
      if (p >= 1) return d();
      clipped(
        m,
        (c) => {
          for (let i = 0; i < 6; i++) {
            const x = m.cx + hashSigned(m.seed, i * 2) * m.W * 0.3;
            const y = m.cy + hashSigned(m.seed, i * 2 + 1) * m.H * 0.15;
            c.moveTo(x, y);
            c.arc(x, y, Math.max(0.5, p * minSide(m) * (0.3 + 0.2 * hash01(m.seed, i))), 0, Math.PI * 2);
          }
        },
        d,
      );
    },
  },
  {
    id: "glow_flash",
    label: "빛나며 켜지기",
    apply: (m, d) => {
      const glow = Math.exp(-m.elapsed * 5);
      const { ctx } = m;
      ctx.save();
      ctx.globalAlpha *= inP(m, 0.1);
      d();
      if (glow > 0.02) {
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha *= glow * 0.8;
        ctx.filter = `blur(${(minSide(m) * 0.012).toFixed(1)}px)`;
        d();
      }
      ctx.restore();
    },
  },
  {
    id: "squash_stretch",
    label: "젤리처럼 출렁이기",
    apply: (m, d) => {
      const w = Math.sin(m.elapsed * 13) * Math.exp(-m.elapsed * 4) * 0.25 + m.energy * 0.03;
      about(m, 1 - w * 0.6, 1 + w, 0, d);
    },
  },
  {
    id: "camera_pan",
    label: "카메라가 크게 훑고 지나가기",
    apply: (m, d) => {
      const dir = m.seed % 2 === 0 ? 1 : -1;
      const p = clamp01(m.elapsed / Math.max(0.5, m.dur));
      const s = 1.12 - 0.08 * p;
      m.ctx.save();
      m.ctx.globalAlpha *= inP(m, 0.25);
      about(m, s, s, 0, () => moved(m, dir * (0.5 - p) * m.W * 0.12, 0, 1, d));
      m.ctx.restore();
    },
  },
  {
    id: "beat_jump",
    label: "비트마다 껑충",
    apply: (m, d) => {
      const jump = -m.energy * m.energy * minSide(m) * 0.05;
      m.ctx.save();
      m.ctx.globalAlpha *= inP(m, 0.12);
      moved(m, 0, jump, 1, d);
      m.ctx.restore();
    },
  },
  {
    id: "stretch_wide",
    label: "옆으로 길게 늘었다 모이기",
    apply: (m, d) => {
      const p = easeOutBack(inP(m, 0.45));
      m.ctx.save();
      m.ctx.globalAlpha *= clamp01(inP(m, 0.2) * 1.5);
      about(m, 1 + (1 - p) * 2.2, Math.max(0.05, 0.3 + 0.7 * p), 0, d);
      m.ctx.restore();
    },
  },
  {
    id: "slice_fall",
    label: "세로 조각이 차례로 떨어지기",
    apply: (m, d) => {
      const cols = 8;
      const cw = m.W / cols;
      for (let i = 0; i < cols; i++) {
        const p = bounceOut(clamp01((m.elapsed - i * 0.035) / 0.45));
        if (p <= 0) continue;
        clipped(
          m,
          (c) => c.rect(i * cw, -m.H, cw + 0.5, m.H * 3),
          () => moved(m, 0, -(1 - p) * m.H * 0.3, clamp01(p * 3), d),
        );
      }
    },
  },
  {
    id: "orbit",
    label: "작게 맴돌기",
    apply: (m, d) => {
      const r = minSide(m) * 0.012;
      const a = m.elapsed * 2.2 + m.seed;
      m.ctx.save();
      m.ctx.globalAlpha *= inP(m, 0.3);
      moved(m, Math.cos(a) * r, Math.sin(a) * r * 0.6, 1, d);
      m.ctx.restore();
    },
  },
  {
    id: "ripple_in",
    label: "물결치며 맺히기",
    apply: (m, d) => {
      // Horizontal strips swaying apart, settling into the line
      const p = easeOut(inP(m, 0.8));
      const rows = 12;
      const rh = m.H / rows;
      const amp = (1 - p) * minSide(m) * 0.04;
      m.ctx.save();
      m.ctx.globalAlpha *= clamp01(p * 2);
      for (let i = 0; i < rows; i++) {
        const dx = Math.sin(m.elapsed * 9 + i * 0.9) * amp;
        clipped(
          m,
          (c) => c.rect(-m.W, i * rh, m.W * 3, rh + 0.5),
          () => moved(m, dx, 0, 1, d),
        );
      }
      m.ctx.restore();
    },
  },
  {
    id: "flicker_on",
    label: "깜빡이며 켜지기",
    apply: (m, d) => {
      const t = m.elapsed;
      const on =
        t > 0.5 || (t > 0.04 && t < 0.09) || (t > 0.16 && t < 0.2) || (t > 0.28 && t < 0.36) || t > 0.42;
      m.ctx.save();
      m.ctx.globalAlpha *= on ? 1 : 0.12;
      d();
      m.ctx.restore();
    },
  },
  {
    id: "petal_whirl",
    label: "꽃잎처럼 돌며 내려앉기",
    apply: (m, d) => {
      const p = easeOut(inP(m, 0.9));
      const dir = m.seed % 2 === 0 ? 1 : -1;
      const a = (1 - p) * Math.PI * 0.6 * dir;
      const r = (1 - p) * minSide(m) * 0.3;
      m.ctx.save();
      m.ctx.globalAlpha *= clamp01(p * 1.6);
      moved(m, Math.sin(a) * r, -Math.cos(a) * r * 0.7 + (1 - p) * minSide(m) * 0.05, 1, () =>
        about(m, 0.8 + 0.2 * p, 0.8 + 0.2 * p, a * 0.4, d),
      );
      m.ctx.restore();
    },
  },
  {
    id: "film_jump",
    label: "필름이 튀며 자리 잡기",
    apply: (m, d) => {
      // A few frame jumps down, then still
      const t = m.elapsed;
      const step = Math.floor(t * 16);
      const jump = t < 0.3 ? (hash01(step, m.seed) - 0.3) * m.H * 0.06 : 0;
      m.ctx.save();
      m.ctx.globalAlpha *= t < 0.3 && step % 3 === 1 ? 0.55 : clamp01(t * 8);
      moved(m, 0, jump, 1, d);
      m.ctx.restore();
    },
  },
  {
    id: "heartbeat",
    label: "두근두근 고동치기",
    apply: (m, d) => {
      // Two quick beats a cycle, stronger as it comes in
      const t = m.elapsed % 0.9;
      const beat = Math.exp(-((t - 0.05) ** 2) / 0.002) + 0.7 * Math.exp(-((t - 0.25) ** 2) / 0.002);
      const s = 1 + beat * 0.06 + (1 - easeOut(inP(m, 0.3))) * 0.3;
      m.ctx.save();
      m.ctx.globalAlpha *= inP(m, 0.15);
      about(m, s, s, 0, d);
      m.ctx.restore();
    },
  },
  {
    id: "scan_reveal",
    label: "주사선이 훑으며 그리기",
    apply: (m, d) => {
      const p = inP(m, 0.5);
      if (p >= 1) {
        d();
        return;
      }
      const y = m.cy - m.H * 0.4 + p * m.H * 0.8;
      clipped(m, (c) => c.rect(-m.W, -m.H, m.W * 3, y + m.H), d);
      // The bright scan line
      m.ctx.save();
      m.ctx.globalCompositeOperation = "lighter";
      m.ctx.fillStyle = "rgba(160,255,255,0.35)";
      m.ctx.fillRect(0, y - 1, m.W, Math.max(2, minSide(m) * 0.004));
      m.ctx.restore();
    },
  },
  {
    id: "curtain_open",
    label: "가운데서 막이 열리듯",
    apply: (m, d) => {
      const p = easeOut(inP(m, 0.6));
      const half = p * m.W * 0.6;
      clipped(m, (c) => c.rect(m.cx - half, -m.H, half * 2, m.H * 3), d);
    },
  },
  {
    id: "pendulum",
    label: "매달려 흔들리다 멈추기",
    apply: (m, d) => {
      // Swings from a point above the line, dying out
      const a = Math.sin(m.elapsed * 7) * Math.exp(-m.elapsed * 3) * 0.35 * (m.seed % 2 === 0 ? 1 : -1);
      const { ctx } = m;
      const py = m.cy - m.H * 0.35;
      ctx.save();
      ctx.globalAlpha *= inP(m, 0.12);
      ctx.translate(m.cx, py);
      ctx.rotate(a);
      ctx.translate(-m.cx, -py);
      d();
      ctx.restore();
    },
  },
  {
    id: "fold_open",
    label: "접힌 종이가 펼쳐지듯",
    apply: (m, d) => {
      const p = easeOutBack(inP(m, 0.5));
      const sy = Math.max(0.02, p);
      m.ctx.save();
      m.ctx.globalAlpha *= clamp01(inP(m, 0.15) * 2);
      about(m, 1, sy, 0, d);
      m.ctx.restore();
    },
  },
  {
    id: "zoom_blur",
    label: "줌 잔상과 함께 꽂히기",
    apply: (m, d) => {
      const p = easeOut(inP(m, 0.35));
      const { ctx } = m;
      if (p < 1) {
        for (let i = 3; i >= 1; i--) {
          const s = 1 + (1 - p) * i * 0.25;
          ctx.save();
          ctx.globalAlpha *= 0.18 * (1 - p);
          about(m, s, s, 0, d);
          ctx.restore();
        }
      }
      ctx.save();
      ctx.globalAlpha *= clamp01(p * 2);
      d();
      ctx.restore();
    },
  },
  {
    id: "drip_reveal",
    label: "물감이 흘러내리듯 드러나기",
    apply: (m, d) => {
      const cols = 14;
      const cw = m.W / cols;
      for (let i = 0; i < cols; i++) {
        const p = easeOut(clamp01((m.elapsed - hash01(i, m.seed) * 0.25) / 0.5));
        if (p <= 0) continue;
        const bottom = m.cy - m.H * 0.4 + p * m.H * 0.9;
        clipped(m, (c) => c.rect(i * cw, -m.H, cw + 0.5, bottom + m.H), d);
      }
    },
  },
  {
    id: "tide",
    label: "파도처럼 밀려왔다 빠지기",
    apply: (m, d) => {
      const p = easeOut(inP(m, 0.7));
      const sway = Math.sin(m.elapsed * 1.6) * minSide(m) * 0.012;
      const lean = Math.sin(m.elapsed * 1.6 + 1) * 0.015;
      m.ctx.save();
      m.ctx.globalAlpha *= clamp01(p * 1.5);
      moved(m, (1 - p) * m.W * 0.12 + sway, (1 - p) * m.H * 0.05, 1, () => about(m, 1, 1, lean, d));
      m.ctx.restore();
    },
  },
  {
    id: "settle",
    label: "눈송이처럼 천천히 내려앉기",
    apply: (m, d) => {
      const p = easeOut(inP(m, 1.1));
      const sway = Math.sin(m.elapsed * 2.4 + m.seed) * (1 - p) * minSide(m) * 0.03;
      moved(m, sway, -(1 - p) * m.H * 0.12, p * 1.2, d);
    },
  },
  {
    id: "stagger_center",
    label: "가운데부터 차례로 솟아오르기",
    apply: (m, d) => {
      if (m.elapsed > 0.9) return d();
      inStrips(
        m,
        16,
        (i) => {
          const p = staggered(m, staggerAt(i, 16, "center", m.seed), 0.35, 0.5);
          return { dx: 0, dy: (1 - easeOutBack(p)) * m.H * 0.12, sy: 1, a: p * 2 };
        },
        d,
      );
    },
  },
  {
    id: "stagger_edges",
    label: "양끝에서 안쪽으로 차례로 내려앉기",
    apply: (m, d) => {
      if (m.elapsed > 1) return d();
      inStrips(
        m,
        16,
        (i) => {
          const p = staggered(m, staggerAt(i, 16, "edges", m.seed), 0.4, 0.55);
          return { dx: 0, dy: -(1 - bounceOut(p)) * m.H * 0.18, sy: 1, a: p * 3 };
        },
        d,
      );
    },
  },
  {
    id: "stagger_random",
    label: "조각이 무작위 순서로 뒤집혀 나타나기",
    apply: (m, d) => {
      if (m.elapsed > 0.85) return d();
      inStrips(
        m,
        18,
        (i) => {
          const p = staggered(m, staggerAt(i, 18, "random", m.seed), 0.4, 0.4);
          return { dx: 0, dy: 0, sy: easeOutBack(p), a: p * 2 };
        },
        d,
      );
    },
  },
  {
    id: "stagger_wave",
    label: "물결처럼 출렁이며 노래하기",
    apply: (m, d) => {
      const amp = minSide(m) * 0.018 * (0.6 + m.energy * 0.6);
      const p = easeOut(inP(m, 0.5));
      inStrips(
        m,
        12,
        (i) => ({
          dx: 0,
          dy: Math.sin(m.elapsed * 4 - i * 0.55) * amp + (1 - p) * m.H * 0.06,
          sy: 1,
          a: p * 1.5,
        }),
        d,
      );
    },
  },
  {
    id: "stagger_rows",
    label: "가로 띠가 엇갈려 맞춰지기",
    apply: (m, d) => {
      if (m.elapsed > 0.8) return d();
      inStrips(
        m,
        10,
        (i) => {
          const p = easeOut(staggered(m, staggerAt(i, 10, "start", m.seed), 0.25, 0.5));
          return { dx: (i % 2 ? 1 : -1) * (1 - p) * m.W * 0.3, dy: 0, sy: 1, a: p * 1.5 };
        },
        d,
        true,
      );
    },
  },
  {
    id: "elastic_snap",
    label: "고무줄처럼 늘었다 튕겨 맞춰지기",
    apply: (m, d) => {
      const p = elasticOut(inP(m, 0.9));
      m.ctx.save();
      m.ctx.globalAlpha *= clamp01(inP(m, 0.12));
      about(m, Math.max(0.02, p), 1 + (1 - p) * 0.3, 0, d);
      m.ctx.restore();
    },
  },
  {
    id: "rough_in",
    label: "거칠게 떨다 자리 잡기",
    apply: (m, d) => {
      const p = inP(m, 0.6);
      const k = (1 - easeOut(p)) * minSide(m) * 0.04;
      const tick = Math.floor(m.elapsed * 24);
      moved(m, hashSigned(tick, m.seed) * k, hashSigned(tick, m.seed + 5) * k, p * 2, d);
    },
  },
  {
    id: "shatter_gather",
    label: "조각나 흩어졌다 모여 글자 되기",
    apply: (m, d) => {
      const cap = m.elapsed < SHARD_SEC && m.capture ? capture(m.ctx, m.capture) : null;
      if (!cap) return moved(m, 0, 0, inP(m, 0.3), d);
      const unit = deviceUnit(m);
      const bx = (cap.box.x0 + cap.box.x1) / 2;
      const by = (cap.box.y0 + cap.box.y1) / 2;
      drawShards(m.ctx, cap, shardsOf(cap.box, m.seed), (s) => {
        const p = easeOut(clamp01((m.elapsed - s.r * 0.35) / 0.55));
        const far = 1 - p;
        const [ux, uy] = away(s.mx - bx, s.my - by, s.r);
        const reach = far * unit * (0.2 + s.r * 0.25);
        return {
          p,
          dx: ux * reach,
          dy: uy * reach + far * far * unit * 0.08,
          rot: far * hashSigned(Math.floor(s.r * 1e6), m.seed) * 2.6,
          scale: 1 - far * 0.35,
          alpha: p * 2.2,
        };
      });
    },
  },
  {
    id: "dust_gather",
    label: "흩어진 점이 모여 글자 되기",
    apply: (m, d) => {
      const cap = m.elapsed < DUST_SEC && m.capture ? capture(m.ctx, m.capture) : null;
      if (!cap) return moved(m, 0, 0, inP(m, 0.3), d);
      const { W, H } = deviceSize(m);
      const { dots, size } = dotsOf(cap.box, m.seed, deviceUnit(m) * 0.011);
      drawDots(m.ctx, cap, dots, size, (q) => {
        const p = easeOut(clamp01((m.elapsed - q.r * 0.4) / 0.7));
        const [fx, fy] = cloudAt(q.r, W, H, 0);
        const hx = q.x + size / 2;
        const hy = q.y + size / 2;
        // A little sideways on the way in, so the dots swirl rather than fly straight
        const swirl = Math.sin(p * Math.PI) * deviceUnit(m) * 0.06 * (q.r < 0.5 ? 1 : -1);
        const vx = hx - fx;
        const vy = hy - fy;
        const len = Math.hypot(vx, vy) || 1;
        return {
          x: fx + vx * p - (vy / len) * swirl,
          y: fy + vy * p + (vx / len) * swirl,
          scale: DOT_FAR + (1 - DOT_FAR) * p,
          alpha: DOT_FAR_ALPHA + (1 - DOT_FAR_ALPHA) * p,
        };
      });
    },
  },
];

/** How long the pieces take to come together; after that the line is drawn as it is. */
const SHARD_SEC = 0.35 + 0.55;
const DUST_SEC = 0.4 + 0.7;
/** How small and faint a dot is while it waits in the cloud between lines. */
const DOT_FAR = 0.4;
const DOT_FAR_ALPHA = 0.35;

/** The frame's shorter side in device pixels (the pieces are placed there). */
function deviceUnit(m: MotionFrame): number {
  const t = m.ctx.getTransform();
  return minSide(m) * Math.hypot(t.a, t.b);
}

function deviceSize(m: MotionFrame): { W: number; H: number } {
  const canvas = (m.ctx as CanvasRenderingContext2D).canvas as { width: number; height: number } | undefined;
  const k = Math.hypot(m.ctx.getTransform().a, m.ctx.getTransform().b);
  return { W: canvas?.width ?? m.W * k, H: canvas?.height ?? m.H * k };
}

/** A unit direction mostly away from the line's middle, turned a little by r. */
function away(dx: number, dy: number, r: number): [number, number] {
  const a = Math.atan2(dy * 2.2, dx) + (r - 0.5) * 1.4;
  return [Math.cos(a), Math.sin(a)];
}

export const MOTION_BY_ID = new Map(MOTIONS.map((x) => [x.id, x]));

// How a line leaves (style.exitMotion): over its last moments, matched to how it came in

export const EXIT_SEC = 0.22;

type ExitFn = (m: MotionFrame, draw: () => void, p: number) => void;

const EXITS: Record<string, ExitFn> = {
  fade: (m, d, p) => {
    const s = 1 - 0.08 * p;
    m.ctx.save();
    m.ctx.globalAlpha *= 1 - p;
    about(m, s, s, 0, d);
    m.ctx.restore();
  },
  rise: (m, d, p) => moved(m, 0, -p * p * m.H * 0.08, 1 - p, d),
  fall: (m, d, p) => moved(m, 0, p * p * m.H * 0.25, 1 - p * 0.6, d),
  slideOut: (m, d, p) => moved(m, (m.seed % 2 === 0 ? 1 : -1) * p * p * m.W * 0.3, 0, 1 - p, d),
  zoomIn: (m, d, p) => {
    const s = 1 + p * p * 0.8;
    m.ctx.save();
    m.ctx.globalAlpha *= 1 - p;
    about(m, s, s, 0, d);
    m.ctx.restore();
  },
  shrink: (m, d, p) => {
    const s = Math.max(0.02, 1 - p * p);
    about(m, s, s, 0, d);
  },
  wipeOut: (m, d, p) => clipped(m, (c) => c.rect(-m.W + p * m.W * 3, -m.H, m.W * 3, m.H * 3), d),
  irisOut: (m, d, p) =>
    clipped(
      m,
      (c) => c.arc(m.cx, m.cy, Math.max(0.5, (1 - p) * Math.hypot(m.W, m.H) * 0.6), 0, Math.PI * 2),
      d,
    ),
  glitchOut: (m, d, p) => {
    if (Math.floor(p * 9) % 2 === 1) return;
    moved(m, hashSigned(Math.floor(p * 20), m.seed) * m.W * 0.03 * p, 0, 1 - p * 0.5, d);
  },
  blurOut: (m, d, p) => {
    m.ctx.save();
    m.ctx.filter = `blur(${(p * minSide(m) * 0.02).toFixed(1)}px)`;
    m.ctx.globalAlpha *= 1 - p;
    d();
    m.ctx.restore();
  },
  spinOut: (m, d, p) => {
    const s = 1 - p * 0.5;
    m.ctx.save();
    m.ctx.globalAlpha *= 1 - p;
    about(m, s, s, p * (m.seed % 2 === 0 ? 0.9 : -0.9), d);
    m.ctx.restore();
  },
  flatten: (m, d, p) => about(m, 1, Math.max(0.02, 1 - p), 0, d),
  shatterOut: (m, d, p) => {
    const cap = m.capture ? capture(m.ctx, m.capture) : null;
    if (!cap) return EXITS.fade(m, d, p);
    const unit = deviceUnit(m);
    const bx = (cap.box.x0 + cap.box.x1) / 2;
    const by = (cap.box.y0 + cap.box.y1) / 2;
    drawShards(m.ctx, cap, shardsOf(cap.box, m.seed + 1), (s) => {
      const q = clamp01(p * 1.25 - s.r * 0.25);
      const [ux, uy] = away(s.mx - bx, s.my - by, s.r);
      const reach = q * unit * (0.12 + s.r * 0.18);
      return {
        p: 1 - q,
        dx: ux * reach,
        dy: uy * reach + q * q * unit * 0.22,
        rot: q * hashSigned(Math.floor(s.r * 1e6), m.seed + 1) * 2.2,
        scale: 1 - q * 0.3,
        alpha: 1 - q,
      };
    });
  },
  dustOut: (m, d, p) => {
    const cap = m.capture ? capture(m.ctx, m.capture) : null;
    if (!cap) return EXITS.fade(m, d, p);
    const { W, H } = deviceSize(m);
    const { dots, size } = dotsOf(cap.box, m.seed + 1, deviceUnit(m) * 0.011);
    drawDots(m.ctx, cap, dots, size, (q) => {
      const k = clamp01(p * 1.3 - q.r * 0.3);
      const e = k * k * (3 - 2 * k);
      const [tx, ty] = cloudAt(q.r, W, H, 0);
      const hx = q.x + size / 2;
      const hy = q.y + size / 2;
      return {
        x: hx + (tx - hx) * e,
        y: hy + (ty - hy) * e,
        scale: 1 - (1 - DOT_FAR) * e,
        alpha: 1 - (1 - DOT_FAR_ALPHA) * e,
      };
    });
  },
};

const EXIT_OF: Record<string, keyof typeof EXITS> = {
  slide_side: "slideOut",
  slide_up: "rise",
  drop: "fall",
  zoom_punch: "zoomIn",
  zoom_out: "shrink",
  spin_in: "spinOut",
  wipe_side: "wipeOut",
  wipe_down: "wipeOut",
  iris: "irisOut",
  shutter: "flatten",
  split_slide: "slideOut",
  glitch_slices: "glitchOut",
  stamp: "zoomIn",
  flip: "flatten",
  skew_rush: "slideOut",
  blur_in: "blurOut",
  push_in: "zoomIn",
  strobe: "glitchOut",
  shake_hit: "glitchOut",
  pop_bounce: "shrink",
  type_steps: "wipeOut",
  slam_down: "fall",
  zoom_through: "zoomIn",
  spiral_in: "spinOut",
  split_vertical: "flatten",
  diagonal_wipe: "wipeOut",
  blinds_vertical: "flatten",
  ink_reveal: "irisOut",
  glow_flash: "blurOut",
  stretch_wide: "flatten",
  slice_fall: "fall",
  camera_pan: "slideOut",
  ripple_in: "blurOut",
  flicker_on: "glitchOut",
  petal_whirl: "spinOut",
  film_jump: "glitchOut",
  scan_reveal: "wipeOut",
  curtain_open: "flatten",
  fold_open: "flatten",
  zoom_blur: "zoomIn",
  drip_reveal: "fall",
  tide: "slideOut",
  settle: "fall",
  stagger_center: "rise",
  stagger_edges: "fall",
  stagger_random: "flatten",
  stagger_wave: "fade",
  stagger_rows: "slideOut",
  elastic_snap: "shrink",
  rough_in: "glitchOut",
  shatter_gather: "shatterOut",
  dust_gather: "dustOut",
};

/** The exit that goes with a motion. */
export function exitFor(id: string | undefined): ExitFn {
  return EXITS[(id && EXIT_OF[id]) || "fade"];
}

/** Runs the line's motion and, in its last EXIT_SEC with exits on, its exit. */
export function applyMotion(
  motion: { id: string; apply: (m: MotionFrame, draw: () => void) => void } | null,
  m: MotionFrame,
  draw: () => void,
  exits: boolean,
  theme?: ThemedPresetId,
): void {
  const left = m.dur - m.elapsed;
  const exiting = exits && m.dur > EXIT_SEC * 2.5 && left < EXIT_SEC;
  const inner = exiting ? () => exitFor(motion?.id)(m, draw, 1 - Math.max(0, left) / EXIT_SEC) : draw;
  const before = currentEase;
  currentEase = (theme && THEME_EASE[theme]) || cubicOut;
  try {
    if (motion) motion.apply(m, inner);
    else inner();
  } finally {
    currentEase = before;
  }
}
export const motionLabel = (id: string): string => MOTION_BY_ID.get(id)?.label ?? id;

/** The nineteen motions that suit each theme, best first. */
export const THEME_MOTIONS: Record<ThemedPresetId, readonly string[]> = {
  album_jacket: [
    "slide_side",
    "slide_up",
    "zoom_out",
    "wipe_side",
    "push_in",
    "drift",
    "flip",
    "echo",
    "camera_pan",
    "type_steps",
    "orbit",
    "diagonal_wipe",
    "curtain_open",
    "zoom_blur",
    "stagger_center",
    "stagger_wave",
    "stagger_rows",
    "shatter_gather",
    "dust_gather",
  ],
  pop_cutout: [
    "stamp",
    "pop_bounce",
    "drop",
    "elastic",
    "spin_in",
    "skew_rush",
    "tilt_swing",
    "zoom_punch",
    "slam_down",
    "squash_stretch",
    "beat_jump",
    "stretch_wide",
    "pendulum",
    "heartbeat",
    "elastic_snap",
    "stagger_edges",
    "stagger_random",
    "shatter_gather",
    "dust_gather",
  ],
  tint_panels: [
    "wipe_side",
    "wipe_down",
    "shutter",
    "split_slide",
    "slide_side",
    "flip",
    "stamp",
    "skew_rush",
    "diagonal_wipe",
    "blinds_vertical",
    "split_vertical",
    "type_steps",
    "scan_reveal",
    "curtain_open",
    "stagger_rows",
    "stagger_center",
    "stagger_random",
    "shatter_gather",
    "dust_gather",
  ],
  ballad_hud: [
    "blur_in",
    "drift",
    "push_in",
    "slide_up",
    "iris",
    "breathe",
    "echo",
    "zoom_out",
    "glow_flash",
    "camera_pan",
    "orbit",
    "ink_reveal",
    "heartbeat",
    "settle",
    "stagger_center",
    "stagger_wave",
    "stagger_rows",
    "shatter_gather",
    "dust_gather",
  ],
  cinematic_fantasy: [
    "blur_in",
    "iris",
    "push_in",
    "zoom_out",
    "drift",
    "spin_in",
    "echo",
    "wipe_down",
    "zoom_through",
    "glow_flash",
    "spiral_in",
    "camera_pan",
    "curtain_open",
    "settle",
    "stagger_center",
    "stagger_wave",
    "stagger_edges",
    "shatter_gather",
    "dust_gather",
  ],
  digital_crt: [
    "glitch_slices",
    "strobe",
    "shutter",
    "double",
    "wipe_side",
    "shake_hit",
    "skew_rush",
    "scroll",
    "type_steps",
    "jitter_hold",
    "wave",
    "blinds_vertical",
    "scan_reveal",
    "flicker_on",
    "stagger_random",
    "rough_in",
    "stagger_rows",
    "shatter_gather",
    "dust_gather",
  ],
  dark_glitch: [
    "glitch_slices",
    "shake_hit",
    "strobe",
    "double",
    "split_slide",
    "zoom_punch",
    "stamp",
    "skew_rush",
    "jitter_hold",
    "zoom_through",
    "slice_fall",
    "wave",
    "zoom_blur",
    "flicker_on",
    "rough_in",
    "stagger_random",
    "stagger_rows",
    "shatter_gather",
    "dust_gather",
  ],
  summer_film: [
    "slide_side",
    "drift",
    "flip",
    "wipe_side",
    "pop_bounce",
    "push_in",
    "tilt_swing",
    "slide_up",
    "swing_in",
    "orbit",
    "camera_pan",
    "type_steps",
    "film_jump",
    "pendulum",
    "stagger_wave",
    "stagger_center",
    "elastic_snap",
    "shatter_gather",
    "dust_gather",
  ],
  flat_type: [
    "stamp",
    "skew_rush",
    "split_slide",
    "shutter",
    "slide_side",
    "drop",
    "flip",
    "zoom_punch",
    "slam_down",
    "slice_fall",
    "diagonal_wipe",
    "stretch_wide",
    "fold_open",
    "pendulum",
    "stagger_edges",
    "stagger_rows",
    "elastic_snap",
    "shatter_gather",
    "dust_gather",
  ],
  eclipse_nebula: [
    "iris",
    "spin_in",
    "blur_in",
    "zoom_out",
    "breathe",
    "echo",
    "drift",
    "push_in",
    "spiral_in",
    "glow_flash",
    "zoom_through",
    "orbit",
    "zoom_blur",
    "settle",
    "stagger_center",
    "stagger_wave",
    "stagger_random",
    "shatter_gather",
    "dust_gather",
  ],
  mono_accent: [
    "wipe_side",
    "shutter",
    "split_slide",
    "slide_up",
    "stamp",
    "skew_rush",
    "flip",
    "zoom_punch",
    "diagonal_wipe",
    "blinds_vertical",
    "type_steps",
    "slice_fall",
    "fold_open",
    "scan_reveal",
    "stagger_rows",
    "stagger_edges",
    "rough_in",
    "shatter_gather",
    "dust_gather",
  ],
  vintage_paper: [
    "blur_in",
    "wipe_down",
    "drift",
    "tilt_swing",
    "slide_up",
    "push_in",
    "iris",
    "echo",
    "ink_reveal",
    "jitter_hold",
    "swing_in",
    "type_steps",
    "film_jump",
    "fold_open",
    "rough_in",
    "stagger_center",
    "stagger_wave",
    "shatter_gather",
    "dust_gather",
  ],
  pastel_dream: [
    "pop_bounce",
    "elastic",
    "breathe",
    "drift",
    "zoom_out",
    "tilt_swing",
    "blur_in",
    "spin_in",
    "squash_stretch",
    "swing_in",
    "beat_jump",
    "orbit",
    "heartbeat",
    "petal_whirl",
    "stagger_wave",
    "elastic_snap",
    "stagger_center",
    "shatter_gather",
    "dust_gather",
  ],
  crimson_ink: [
    "wipe_side",
    "stamp",
    "blur_in",
    "shake_hit",
    "wipe_down",
    "zoom_punch",
    "split_slide",
    "iris",
    "ink_reveal",
    "slam_down",
    "diagonal_wipe",
    "jitter_hold",
    "drip_reveal",
    "curtain_open",
    "rough_in",
    "stagger_edges",
    "stagger_random",
    "shatter_gather",
    "dust_gather",
  ],
  sakura_breeze: [
    "drift",
    "slide_side",
    "tilt_swing",
    "blur_in",
    "push_in",
    "breathe",
    "spin_in",
    "wipe_side",
    "swing_in",
    "orbit",
    "wave",
    "camera_pan",
    "petal_whirl",
    "settle",
    "stagger_wave",
    "stagger_center",
    "stagger_edges",
    "shatter_gather",
    "dust_gather",
  ],
  snow_night: [
    "blur_in",
    "drift",
    "drop",
    "push_in",
    "breathe",
    "iris",
    "echo",
    "zoom_out",
    "glow_flash",
    "orbit",
    "ink_reveal",
    "swing_in",
    "settle",
    "ripple_in",
    "stagger_edges",
    "stagger_wave",
    "stagger_center",
    "shatter_gather",
    "dust_gather",
  ],
  rain_window: [
    "wipe_down",
    "blur_in",
    "scroll",
    "drift",
    "double",
    "echo",
    "shutter",
    "push_in",
    "wave",
    "ink_reveal",
    "blinds_vertical",
    "camera_pan",
    "drip_reveal",
    "ripple_in",
    "stagger_edges",
    "stagger_wave",
    "stagger_random",
    "shatter_gather",
    "dust_gather",
  ],
  manga_panel: [
    "stamp",
    "zoom_punch",
    "shake_hit",
    "skew_rush",
    "split_slide",
    "drop",
    "elastic",
    "flip",
    "slam_down",
    "slice_fall",
    "jitter_hold",
    "stretch_wide",
    "zoom_blur",
    "pendulum",
    "elastic_snap",
    "rough_in",
    "stagger_edges",
    "shatter_gather",
    "dust_gather",
  ],
  deep_sea: [
    "drift",
    "blur_in",
    "breathe",
    "scroll",
    "iris",
    "echo",
    "zoom_out",
    "tilt_swing",
    "wave",
    "orbit",
    "glow_flash",
    "ink_reveal",
    "ripple_in",
    "tide",
    "stagger_wave",
    "stagger_center",
    "stagger_random",
    "shatter_gather",
    "dust_gather",
  ],
  neon_sign: [
    "strobe",
    "glitch_slices",
    "double",
    "zoom_punch",
    "breathe",
    "shake_hit",
    "flip",
    "iris",
    "glow_flash",
    "jitter_hold",
    "beat_jump",
    "zoom_through",
    "flicker_on",
    "heartbeat",
    "stagger_random",
    "rough_in",
    "stagger_wave",
    "shatter_gather",
    "dust_gather",
  ],
  mono_grid: [
    "wipe_side",
    "slide_up",
    "shutter",
    "split_slide",
    "type_steps",
    "scan_reveal",
    "blinds_vertical",
    "diagonal_wipe",
    "fold_open",
    "curtain_open",
    "blur_in",
    "settle",
    "stagger_rows",
    "stagger_edges",
    "stagger_center",
    "elastic_snap",
    "slice_fall",
    "shatter_gather",
    "dust_gather",
  ],
  aura_gradient: [
    "blur_in",
    "breathe",
    "drift",
    "zoom_out",
    "settle",
    "tide",
    "fold_open",
    "curtain_open",
    "ripple_in",
    "wave",
    "orbit",
    "push_in",
    "zoom_blur",
    "glow_flash",
    "stagger_wave",
    "stagger_center",
    "elastic_snap",
    "shatter_gather",
    "dust_gather",
  ],
  riso_print: [
    "stamp",
    "slam_down",
    "pop_bounce",
    "drop",
    "skew_rush",
    "split_slide",
    "double",
    "shutter",
    "stretch_wide",
    "squash_stretch",
    "zoom_punch",
    "beat_jump",
    "diagonal_wipe",
    "rough_in",
    "stagger_edges",
    "stagger_random",
    "elastic_snap",
    "shatter_gather",
    "dust_gather",
  ],
  city_night_drive: [
    "slide_side",
    "skew_rush",
    "push_in",
    "camera_pan",
    "zoom_through",
    "wipe_side",
    "scroll",
    "drift",
    "glow_flash",
    "flicker_on",
    "echo",
    "scan_reveal",
    "swing_in",
    "zoom_blur",
    "stagger_wave",
    "stagger_rows",
    "elastic_snap",
    "shatter_gather",
    "dust_gather",
  ],
  notebook_diary: [
    "type_steps",
    "ink_reveal",
    "wipe_side",
    "drift",
    "tilt_swing",
    "pendulum",
    "drop",
    "pop_bounce",
    "rough_in",
    "swing_in",
    "slide_up",
    "settle",
    "wave",
    "flip",
    "stagger_wave",
    "stagger_rows",
    "stagger_random",
    "shatter_gather",
    "dust_gather",
  ],
  y2k_chrome: [
    "pop_bounce",
    "elastic",
    "spin_in",
    "zoom_punch",
    "glow_flash",
    "flip",
    "orbit",
    "heartbeat",
    "beat_jump",
    "squash_stretch",
    "stretch_wide",
    "zoom_through",
    "strobe",
    "spiral_in",
    "stagger_center",
    "stagger_edges",
    "elastic_snap",
    "shatter_gather",
    "dust_gather",
  ],
  // The screen themes move their lyrics as app pieces (bubbles, posts, windows), not with line motions
  chat_room: [],
  social_feed: [],
  desktop_screen: [],
};

/** How many of a theme's twelve motions a song uses. */
export const MOTIONS_PER_SONG = 6;

/** Six of each theme's twelve motions, picked from the song's seed. */
export function pickMotions(seed: number): Record<ThemedPresetId, string[]> {
  const rand = mulberry32(seed);
  const out = {} as Record<ThemedPresetId, string[]>;
  for (const id of Object.keys(THEME_MOTIONS) as ThemedPresetId[]) {
    const picked = new Set(pickSome(THEME_MOTIONS[id], MOTIONS_PER_SONG, rand));
    // Keep the theme's order so the chips read the same way every time
    out[id] = THEME_MOTIONS[id].filter((m) => picked.has(m));
  }
  return out;
}

/** The motions a theme uses now: the user's picks, or its first five. */
export function activeMotions(style: Pick<StyleSettings, "motionPicks">, theme: ThemedPresetId): string[] {
  const own = THEME_MOTIONS[theme];
  const picks = style.motionPicks?.[theme];
  if (!picks) return own.slice(0, MOTIONS_PER_SONG);
  return picks.filter((m) => own.includes(m));
}

/** Keeps only known theme ids and each theme's own motions. */
export function sanitizeMotionPicks(raw: unknown): Partial<Record<ThemedPresetId, string[]>> {
  const out: Partial<Record<ThemedPresetId, string[]>> = {};
  if (!raw || typeof raw !== "object") return out;
  for (const [id, list] of Object.entries(raw as Record<string, unknown>)) {
    if (!(id in THEME_MOTIONS) || !Array.isArray(list)) continue;
    const own = THEME_MOTIONS[id as ThemedPresetId];
    out[id as ThemedPresetId] = own.filter((m) => list.includes(m));
  }
  return out;
}

/** 1-based number of a motion as a line stores it (lineStyle.motion), 0 for none. */
export const motionNumber = (id: string): number => MOTIONS.findIndex((x) => x.id === id) + 1;

/**
 * The motion a line uses: its own (set by "다시 뽑기" on the line), or one of
 * the theme's active motions chosen from the line's number, never the same as
 * the line before it.
 */
export function motionForLine(style: StyleSettings, line: LyricLine): MotionDef | null {
  const own = Math.round(line.lineStyle.motion ?? 0);
  if (own > 0 && own <= MOTIONS.length) return MOTIONS[own - 1];
  const theme = lyricLookOf(style);
  if (theme === "classic") return null;
  const list = activeMotions(style, theme);
  if (list.length === 0) return null;
  const at = (i: number) => Math.floor(hash01(i, 77) * list.length);
  let k = at(line.index);
  if (list.length > 1 && k === at(line.index - 1)) k = (k + 1) % list.length;
  return MOTION_BY_ID.get(list[k]) ?? null;
}
