import type { PropClip } from "@/types/project";
import { MAX_CUE_FADE, MIN_CUE_FADE } from "@/lib/render/looks/cues";

// The numbers the number panel beside the preview shows for the picked
// layer clip: which clip fields, in which units, within which ranges.

export type NumberKey = keyof Pick<
  PropClip,
  "start" | "end" | "x" | "y" | "scale" | "rot" | "opacity" | "shake" | "beat" | "enterSec" | "exitSec"
>;

export interface NumberField {
  key: NumberKey;
  label: string;
  /** Range and step in the shown unit. */
  min: number;
  max: number;
  step: number;
  /** Stored value → shown value (shares are shown as percent). */
  scale: number;
  unit: string;
}

export interface NumberGroup {
  title: string;
  fields: readonly NumberField[];
}

const pctField = (key: NumberKey, label: string, min: number, max: number): NumberField => ({
  key,
  label,
  min,
  max,
  step: 1,
  scale: 100,
  unit: "%",
});

export const NUMBER_GROUPS: readonly NumberGroup[] = [
  {
    title: "위치 · 크기",
    fields: [
      pctField("x", "가로", -20, 120),
      pctField("y", "세로", -20, 120),
      pctField("scale", "크기", 3, 150),
      { key: "rot", label: "회전", min: -180, max: 180, step: 1, scale: 1, unit: "°" },
      pctField("opacity", "투명도", 0, 100),
    ],
  },
  {
    title: "움직임",
    fields: [
      pctField("shake", "흔들림", 0, 100),
      pctField("beat", "비트", 0, 100),
      {
        key: "enterSec",
        label: "나타남",
        min: MIN_CUE_FADE,
        max: MAX_CUE_FADE,
        step: 0.1,
        scale: 1,
        unit: "s",
      },
      {
        key: "exitSec",
        label: "사라짐",
        min: MIN_CUE_FADE,
        max: MAX_CUE_FADE,
        step: 0.1,
        scale: 1,
        unit: "s",
      },
    ],
  },
  {
    title: "시간",
    fields: [
      { key: "start", label: "시작", min: 0, max: Infinity, step: 0.01, scale: 1, unit: "s" },
      { key: "end", label: "끝", min: 0, max: Infinity, step: 0.01, scale: 1, unit: "s" },
    ],
  },
];

export const NUMBER_FIELDS: readonly NumberField[] = NUMBER_GROUPS.flatMap((g) => g.fields);

const round = (v: number, step: number) => {
  const digits = Math.max(0, Math.ceil(-Math.log10(step)));
  return Number(v.toFixed(digits));
};

/** The clip's numbers in the units the panel shows. */
export function viewOfClip(clip: PropClip): Record<NumberKey, number> {
  const out = {} as Record<NumberKey, number>;
  for (const f of NUMBER_FIELDS) out[f.key] = round(clip[f.key] * f.scale, f.step);
  return out;
}

/**
 * The clip change for a number typed or dragged in the panel, kept in its
 * range; times are capped at the song length (the store keeps clips apart).
 */
export function patchOfView(key: NumberKey, shown: number, duration: number): Partial<PropClip> {
  const f = NUMBER_FIELDS.find((x) => x.key === key);
  if (!f || !Number.isFinite(shown)) return {};
  const max = Math.min(f.max, key === "start" || key === "end" ? duration : Infinity);
  const v = Math.min(max, Math.max(f.min, shown)) / f.scale;
  return { [key]: v };
}
