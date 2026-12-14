import { easeOutExpo } from "../easing";
import { amt, type LookFrame } from "./frame";
import { hash01 } from "./noise";
import type { ThemedPresetId } from "./presets";

// Line-change wipes: a quick cover that sweeps across the frame each time the
// song moves to the next line, in the theme's own manner (a color block, a
// panel slide, channel noise, a film burn …). They sit over the picture and
// under the lyrics, and finish within WIPE_SEC so the new line reads at once.

const WIPE_SEC = 0.4;

/** 0..1 through the wipe after a line change, or -1 when none is running. */
function wipeProgress(f: LookFrame): number {
  const hop = f.hop;
  if (!hop || hop.index < 1 || hop.elapsed < 0 || hop.elapsed > WIPE_SEC) return -1;
  return hop.elapsed / WIPE_SEC;
}

/** A band that crosses the frame: covers in the first half, uncovers in the second. */
function band(p: number): { from: number; to: number } {
  const e = easeOutExpo(Math.min(1, p * 2));
  const l = p < 0.5 ? 0 : easeOutExpo((p - 0.5) * 2);
  return { from: l, to: e };
}

type Wipe = (f: LookFrame, p: number, a: number) => void;

const blockWipe =
  (color: (f: LookFrame) => string, angle = 0): Wipe =>
  (f, p, a) => {
    const { ctx, W, H } = f;
    const { from, to } = band(p);
    if (to <= from) return;
    const span = Math.hypot(W, H) * 1.2;
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(angle);
    ctx.globalAlpha *= a;
    ctx.fillStyle = color(f);
    ctx.fillRect(-span / 2 + span * from, -span / 2, span * (to - from), span);
    ctx.restore();
  };

const WIPES: Partial<Record<ThemedPresetId, Wipe>> = {
  flat_type: blockWipe((f) => f.style.textColor, -0.35),
  mono_accent: blockWipe((f) => f.style.accentColor, -0.2),
  mono_grid: blockWipe((f) => f.style.textColor, 0),
  digital_crt: (f, p, a) => {
    // Channel noise for a moment
    const { ctx, W, H } = f;
    const k = Math.sin(p * Math.PI) * a;
    const tick = Math.floor(f.timeSec * 30);
    const rows = 60;
    ctx.save();
    for (let i = 0; i < rows; i++) {
      const v = Math.floor(hash01(tick, i) * 255);
      ctx.fillStyle = `rgba(${v},${v},${v},${(0.5 * k).toFixed(3)})`;
      ctx.fillRect(0, (H / rows) * i, W, H / rows + 0.5);
    }
    ctx.restore();
  },
};

/** Themes that have a line-change wipe. */
export const WIPE_THEMES = Object.keys(WIPES) as ThemedPresetId[];

/** The theme's line-change wipe, when its "wipe" element is on. */
export function drawLineWipe(f: LookFrame): void {
  const wipe = WIPES[f.preset];
  if (!wipe) return;
  const a = amt(f, "wipe");
  if (a <= 0) return;
  const p = wipeProgress(f);
  if (p < 0) return;
  wipe(f, p, Math.min(1, 0.3 + a));
}
