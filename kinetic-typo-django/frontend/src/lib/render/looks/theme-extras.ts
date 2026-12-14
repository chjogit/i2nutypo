import { amt, minSide, type LookFrame } from "./frame";
import {
  drawFireflies,
  drawFloatingShapes,
  drawGiantWord,
  drawGodRays,
  drawMarquee,
  drawPulseRings,
  drawShine,
  drawSpeedStreaks,
  drawStarField,
  withEcho,
} from "./extras";
import { withAlpha } from "./noise";
import { LOOK_ELEMENTS, type ThemedPresetId } from "./presets";
import { drawClimax } from "./climax";
import { drawKeywordScenes } from "./keyword-scenes";
import { drawLineWipe, WIPE_THEMES } from "./line-wipes";
import { drawBeatPulse } from "./beat-pulse";
import { drawBgPattern } from "./generative-bg";

// The extra elements each theme got for a richer picture, kept apart from the
// theme files: `back` is drawn behind the character (or over the background
// theme when the theme is mixed in), `front` over the lyrics but under the
// theme's own overlay (letterbox, vignette), and `lyrics` wraps the lyric
// drawing (echoes, printed shadows). Each reads its element strength with amt,
// so a switched-off element draws nothing.

export interface ThemeExtras {
  back?: (f: LookFrame) => void;
  /** Over the picture and the illustrations behind the lyrics, under the lyrics. */
  mid?: (f: LookFrame) => void;
  front?: (f: LookFrame) => void;
  lyrics?: (f: LookFrame, draw: () => void) => void;
}

/** A printed drop shadow under whatever `draw` paints (themes without their own glow). */
function blockShadow(f: LookFrame, amount: number, color: string, draw: () => void): void {
  if (amount <= 0) {
    draw();
    return;
  }
  const { ctx } = f;
  const d = minSide(f) * 0.008 * (0.5 + amount);
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = d;
  ctx.shadowOffsetY = d;
  draw();
  ctx.restore();
}

const echo = (f: LookFrame, draw: () => void, dir?: { x: number; y: number }) =>
  withEcho(f, amt(f, "echo"), draw, dir);

export const THEME_EXTRAS: Partial<Record<ThemedPresetId, ThemeExtras>> = {
  album_jacket: {
    back: (f) => {
      drawGodRays(f, amt(f, "rays"), f.style.secondaryColor, { x: 0.08, y: -0.1 }, 6, Math.PI * 0.3, 1.1);
      drawGiantWord(f, amt(f, "giant"), f.style.textColor);
    },
    front: (f) => {
      drawShine(f, amt(f, "shine"));
      drawMarquee(f, amt(f, "marquee"), {
        y: 0.9,
        band: withAlpha(f.style.accentColor, 0.85),
        ink: "#ffffff",
        angle: -0.03,
      });
    },
    lyrics: (f, draw) => echo(f, draw),
  },
  ballad_hud: {
    back: (f) => {
      drawGodRays(f, amt(f, "rays"), "#ffffff", { x: 0.2, y: -0.15 }, 6, Math.PI * 0.4, 0.9);
      drawFireflies(f, amt(f, "motes"), "#ffffff", [0.1, 0.9]);
    },
    front: (f) => drawShine(f, amt(f, "shine"), "#ffffff", 1.6),
    lyrics: (f, draw) => echo(f, draw, { x: 0, y: -1 }),
  },
  digital_crt: {
    back: (f) => drawStarField(f, amt(f, "stars"), f.style.secondaryColor, 1),
    front: (f) => {
      drawPulseRings(f, amt(f, "rings"), f.style.secondaryColor);
      drawMarquee(f, amt(f, "marquee"), {
        y: 0.94,
        band: "rgba(0,0,0,0.75)",
        ink: f.style.secondaryColor,
        angle: 0,
        font: "'JetBrains Mono', monospace",
        speed: 1.4,
      });
    },
    lyrics: (f, draw) => echo(f, draw, { x: 1, y: 0 }),
  },
  flat_type: {
    back: (f) => {
      drawGiantWord(f, amt(f, "giant"), f.style.accentColor, { outline: true });
      drawFloatingShapes(f, amt(f, "shapes"), [
        f.style.accentColor,
        f.style.secondaryColor,
        f.style.textColor,
      ]);
    },
    front: (f) =>
      drawMarquee(f, amt(f, "marquee"), {
        y: 0.88,
        band: f.style.textColor,
        ink: f.style.accentColor,
        angle: -0.07,
        font: f.style.mainFont,
        speed: 1.2,
      }),
    lyrics: (f, draw) => blockShadow(f, amt(f, "shadow"), f.style.secondaryColor, draw),
  },
  mono_accent: {
    back: (f) => {
      drawGiantWord(f, amt(f, "giant"), "#ffffff");
      drawSpeedStreaks(f, amt(f, "streaks"), "#ffffff");
    },
    front: (f) =>
      drawMarquee(f, amt(f, "marquee"), {
        y: 0.12,
        band: f.style.accentColor,
        ink: "#111111",
        angle: 0.05,
        font: f.style.mainFont,
      }),
    lyrics: (f, draw) => blockShadow(f, amt(f, "shadow"), f.style.accentColor, draw),
  },
  mono_grid: {
    back: (f) => drawGiantWord(f, amt(f, "giant"), f.style.textColor, { outline: true }),
    front: (f) =>
      drawMarquee(f, amt(f, "marquee"), {
        y: 0.9,
        band: f.style.textColor,
        ink: f.style.bgColor,
        angle: 0,
        font: f.style.mainFont,
        speed: 0.8,
      }),
    lyrics: (f, draw) => blockShadow(f, amt(f, "shadow"), withAlpha(f.style.secondaryColor, 0.6), draw),
  },
  // The own-lyric themes carry only the shared extras
  corner_mincho: {},
  giant_behind: {},
  char_tiles: {},
  scrapbook_diary: {},
  three_line: {},
};

// Every theme lands its own hit when a big line starts, and shows what the
// line's words name (stars, rain, flowers …), behind the lyrics
for (const id of Object.keys(LOOK_ELEMENTS) as ThemedPresetId[]) {
  const extras = (THEME_EXTRAS[id] ??= {});
  const back = extras.back;
  extras.back = (f) => {
    // The generated pattern lies under the theme's other extras
    drawBgPattern(f);
    back?.(f);
    // Word pictures and big-line hits come once, from the main theme
    if (f.mixed) return;
    drawKeywordScenes(f);
    drawClimax(f);
  };
  // The beat pulse sits over the lyrics with the other front extras
  const front = extras.front;
  extras.front = (f) => {
    front?.(f);
    if (!f.mixed) drawBeatPulse(f);
  };
}

// Some themes cover the change from one line to the next with a quick wipe
for (const id of WIPE_THEMES) {
  (THEME_EXTRAS[id] ??= {}).mid = (f) => {
    if (!f.mixed) drawLineWipe(f);
  };
}
