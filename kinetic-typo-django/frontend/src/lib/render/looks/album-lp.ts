import type { AlbumLpSettings, CreditPlacement, LookElementState } from "@/types/project";

// Album jacket extras: the record sliding out of the sleeve at the start of the
// song and back in at the end, and the credit line kept apart from the title.
// Everything here is a pure function of the saved settings and the time.

export const DEFAULT_ALBUM_LP: AlbumLpSettings = { on: false, lead: 1, speed: 1 };
export const LP_LEAD_RANGE = [0, 10] as const;
export const LP_SPEED_RANGE = [0.5, 1.5] as const;
/** Seconds one slide takes at speed 1. */
export const LP_SLIDE_SEC = 1.6;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const finite = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

export function sanitizeAlbumLp(v: unknown): AlbumLpSettings {
  if (!v || typeof v !== "object") return { ...DEFAULT_ALBUM_LP };
  const o = v as Record<string, unknown>;
  return {
    on: o.on === true,
    lead: finite(o.lead) ? clamp(o.lead, LP_LEAD_RANGE[0], LP_LEAD_RANGE[1]) : DEFAULT_ALBUM_LP.lead,
    speed: finite(o.speed) ? clamp(o.speed, LP_SPEED_RANGE[0], LP_SPEED_RANGE[1]) : DEFAULT_ALBUM_LP.speed,
  };
}

export const sanitizeCreditPlacement = (v: unknown): CreditPlacement =>
  v === "subtitle" ? "subtitle" : "fixed";

const easeInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/**
 * How far the record is out of the sleeve at `t` (0 = inside, 1 = fully out), eased.
 * It starts coming out `lead` seconds into the song and is back inside `lead`
 * seconds before `length` (the audio's length; not finite means it never goes back).
 */
export function lpOutAt(t: number, length: number, lp: AlbumLpSettings): number {
  if (!lp.on) return 1;
  const slide = LP_SLIDE_SEC / clamp(lp.speed, LP_SPEED_RANGE[0], LP_SPEED_RANGE[1]);
  const lead = clamp(lp.lead, LP_LEAD_RANGE[0], LP_LEAD_RANGE[1]);
  const out = clamp((t - lead) / slide, 0, 1);
  const back = Number.isFinite(length) && length > 0 ? clamp((length - lead - t) / slide, 0, 1) : 1;
  return easeInOutCubic(Math.min(out, back));
}

/**
 * Older saves had one "title" element for the title and the credit. When the
 * new "credit" element was never saved, it takes the title's switch and place
 * so an old video looks the same.
 */
export function splitAlbumCredit(
  elements: Record<string, LookElementState>,
): Record<string, LookElementState> {
  const title = elements["album_jacket.title"];
  if (!title || elements["album_jacket.credit"]) return elements;
  return { ...elements, "album_jacket.credit": { ...title } };
}
