import type { StyleSettings } from "@/types/project";
import { ensureLyricFont, findLyricFont } from "@/lib/fonts/catalog";

// Type for the kinetic engine. Every family here is served from static/fonts
// (frontend/scripts/vendor-fonts.mjs), so no system font (Malgun Gothic,
// Gulim, ...) is ever drawn: the stack ends in bundled Noto for kana and hangul.

/** Pretendard first (Hangul and Latin), Inter for Latin, Noto for whatever is left. */
export const KINETIC_FONT_STACK = "'Pretendard', 'Inter', 'Noto Sans KR', 'Noto Sans JP', sans-serif";

/** The families the stack needs loaded before the canvas may draw with it. */
const STACK_FAMILIES = ["Pretendard", "Inter", "Noto Sans KR", "Noto Sans JP"] as const;

/** The lyric font picked by the user (effectiveStyle puts it in mainFont), else the kinetic stack. */
export function kineticFontStack(style: Pick<StyleSettings, "lyricFont" | "mainFont">): string {
  return style.lyricFont ? style.mainFont : KINETIC_FONT_STACK;
}

let ready = false;
let pending: Promise<void> | null = null;
let sampled = "";

/** True once the kinetic fonts are loaded (or failed to load, offline), so the canvas may draw. */
export const kineticFontsReady = (): boolean => ready;

/**
 * Loads every family of the stack (and the user's lyric font) for the glyphs
 * in `sample`, then waits for document.fonts.ready. Resolves anyway when a
 * font cannot be fetched, so drawing is never held forever.
 */
export function ensureKineticFonts(sample = "가あA", lyricFont = ""): Promise<void> {
  if (typeof document === "undefined") {
    ready = true;
    return Promise.resolve();
  }
  const key = `${lyricFont}|${sample}`;
  if (pending && sampled === key) return pending;
  sampled = key;
  const text = sample.slice(0, 4000) || "가あA";
  pending = Promise.all([
    ...STACK_FAMILIES.map((fam) => ensureLyricFont(fam, text, true)),
    lyricFont ? ensureLyricFont(lyricFont, text) : Promise.resolve(),
  ])
    .then(() => document.fonts.ready)
    .then(() => undefined)
    .catch(() => undefined)
    .finally(() => {
      ready = true;
    });
  return pending;
}

/** Bundled families named anywhere in the theme's font stacks (mainFont, accentFont). */
export function styleFontFamilies(style: Pick<StyleSettings, "mainFont" | "accentFont">): string[] {
  const out = new Set<string>();
  for (const stack of [style.mainFont, style.accentFont]) {
    for (const part of stack.split(",")) {
      const family = part.trim().replace(/^['"]|['"]$/g, "");
      if (family && findLyricFont(family)) out.add(family);
    }
  }
  return [...out];
}

const styleFamiliesAsked = new Set<string>();

/**
 * Loads the theme's own faces (a handwriting or poster font), which are not in the
 * kinetic stack: their stylesheets are added only when asked for. Each family is asked
 * for once; the canvas draws a fallback until it arrives and picks it up on the next redraw.
 */
export function ensureStyleFonts(
  style: Pick<StyleSettings, "mainFont" | "accentFont">,
  sample = "가あA",
): Promise<void> {
  if (typeof document === "undefined") return Promise.resolve();
  const fresh = styleFontFamilies(style).filter((family) => !styleFamiliesAsked.has(family));
  if (fresh.length === 0) return Promise.resolve();
  for (const family of fresh) styleFamiliesAsked.add(family);
  const text = sample.slice(0, 4000) || "가あA";
  // Every weight: theme drawing uses weights (700, 800) other than the lyric picker's 400 and heaviest
  return Promise.all(fresh.map((family) => ensureLyricFont(family, text, true))).then(() => undefined);
}
