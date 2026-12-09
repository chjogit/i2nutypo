import type { MadeFont, MadeLayer, MadeShape } from "@/types/project";
import type { LoadedImage } from "@/lib/render/looks/illustration";

// Text and shape layers made in the app. Each is drawn once into a picture,
// then placed, timed and animated like an uploaded illustration, so the
// preview and the exported video use the same picture.

export const MADE_FONTS: ReadonlyArray<readonly [MadeFont, string]> = [
  ["sans", "본문"],
  ["display", "제목"],
  ["mono", "고정폭"],
];

const FAMILY: Record<MadeFont, string> = {
  sans: '"Pretendard", "Noto Sans KR", sans-serif',
  display: '"Black Han Sans", "Pretendard", sans-serif',
  mono: '"JetBrains Mono", ui-monospace, monospace',
};

/**
 * Weights each bundled font really has. The browser fakes a missing bold by
 * smearing the glyphs, which turns heavy Hangul into blocks, so a weight a
 * font lacks is drawn at the nearest one it has.
 */
export const FONT_WEIGHTS: Record<MadeFont, ReadonlyArray<400 | 700 | 900>> = {
  sans: [400, 700, 900],
  display: [400],
  mono: [400, 700],
};

/** The weight a text layer is drawn at: its own, or the nearest its font has. */
export function drawnWeight(font: MadeFont, weight: 400 | 700 | 900): 400 | 700 | 900 {
  const have = FONT_WEIGHTS[font];
  return have.reduce((best, w) => (Math.abs(w - weight) < Math.abs(best - weight) ? w : best), have[0]);
}

export const MADE_SHAPES: ReadonlyArray<readonly [MadeShape, string]> = [
  ["rect", "네모"],
  ["ellipse", "원"],
  ["triangle", "세모"],
  ["star", "별"],
  ["bar", "막대"],
];

export const MAX_TEXT_LENGTH = 200;

/** Type size the picture is drawn at, in px; big enough to stay sharp at 4K. */
export const TEXT_PX = 240;
const LINE_HEIGHT = 1.2;
/** Long side of a shape's picture, in px. */
export const SHAPE_PX = 768;

export function defaultText(): MadeLayer {
  return {
    kind: "text",
    text: "제목",
    font: "display",
    weight: 400,
    color: "#F5EFEB",
    outline: 0,
    outlineColor: "#2F4156",
  };
}

export function defaultShape(shape: MadeShape = "rect"): MadeLayer {
  return { kind: "shape", shape, color: "#567C8D", stroke: 0, radius: 0 };
}

/** The name shown in the layer list and on the timeline lane. */
export function madeLayerName(made: MadeLayer): string {
  if (made.kind === "shape") return `도형 · ${MADE_SHAPES.find(([id]) => id === made.shape)?.[1] ?? "도형"}`;
  const first = made.text.split("\n")[0]?.trim() ?? "";
  const short = Array.from(first).slice(0, 12).join("");
  return `글자 · ${short || "(빈 글자)"}${Array.from(first).length > 12 ? "…" : ""}`;
}

/** Width to height of a shape's box. */
export function shapeAspect(shape: MadeShape): number {
  switch (shape) {
    case "bar":
      return 5;
    case "triangle":
      return 1 / 0.866;
    default:
      return 1;
  }
}

/** Corners of a five-pointed star centered on (cx, cy), point up. */
export function starPoints(cx: number, cy: number, outer: number, inner: number): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return pts;
}

export const textFont = (made: Extract<MadeLayer, { kind: "text" }>): string =>
  `${drawnWeight(made.font, made.weight)} ${TEXT_PX}px ${FAMILY[made.font]}`;

/** Picture size for a text layer, given a way to measure one line's width. */
export function textBox(
  made: Extract<MadeLayer, { kind: "text" }>,
  measure: (line: string) => number,
): { w: number; h: number; lines: string[]; pad: number } {
  const lines = made.text.split("\n");
  const pad = Math.ceil(TEXT_PX * (0.12 + made.outline));
  const widest = Math.max(1, ...lines.map((l) => measure(l)));
  return {
    w: Math.ceil(widest + pad * 2),
    h: Math.ceil(lines.length * TEXT_PX * LINE_HEIGHT + pad * 2),
    lines,
    pad,
  };
}

/** Keeps a stored layer within its ranges; returns null for anything that is not one. */
export function sanitizeMadeLayer(raw: unknown): MadeLayer | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const color = (v: unknown, fb: string) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : fb);
  const num = (v: unknown, lo: number, hi: number, fb: number) =>
    typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : fb;
  if (r.kind === "text") {
    const d = defaultText() as Extract<MadeLayer, { kind: "text" }>;
    return {
      kind: "text",
      text: typeof r.text === "string" ? Array.from(r.text).slice(0, MAX_TEXT_LENGTH).join("") : d.text,
      font: MADE_FONTS.some(([id]) => id === r.font) ? (r.font as MadeFont) : d.font,
      weight: r.weight === 400 || r.weight === 700 || r.weight === 900 ? r.weight : d.weight,
      color: color(r.color, d.color),
      outline: num(r.outline, 0, 0.2, 0),
      outlineColor: color(r.outlineColor, d.outlineColor),
    };
  }
  if (r.kind === "shape") {
    const shape = MADE_SHAPES.some(([id]) => id === r.shape) ? (r.shape as MadeShape) : "rect";
    const d = defaultShape(shape) as Extract<MadeLayer, { kind: "shape" }>;
    return {
      kind: "shape",
      shape,
      color: color(r.color, d.color),
      stroke: num(r.stroke, 0, 0.3, 0),
      radius: num(r.radius, 0, 0.5, 0),
    };
  }
  return null;
}

// ── Drawing ────────────────────────────────────────────────────────────────

/** Bumped when a web font finishes loading, so text drawn with a fallback is drawn again. */
let fontEpoch = 0;
let fontWatch = false;
const requested = new Set<string>();

/**
 * Asks the browser for the font files that cover `text` (web fonts are split
 * by character range, and canvas text never triggers a download by itself).
 */
function watchFonts(font: string, text: string): void {
  if (typeof document === "undefined" || !document.fonts) return;
  if (!fontWatch) {
    fontWatch = true;
    document.fonts.addEventListener("loadingdone", () => {
      fontEpoch++;
    });
  }
  const key = `${font}|${text}`;
  if (requested.has(key)) return;
  requested.add(key);
  document.fonts.load(font, text || " ").then(
    () => {
      fontEpoch++;
    },
    () => {},
  );
}

const cache = new Map<string, LoadedImage>();
const CACHE_LIMIT = 48;

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawShape(made: Extract<MadeLayer, { kind: "shape" }>): HTMLCanvasElement {
  const aspect = shapeAspect(made.shape);
  const w = aspect >= 1 ? SHAPE_PX : Math.round(SHAPE_PX * aspect);
  const h = aspect >= 1 ? Math.round(SHAPE_PX / aspect) : SHAPE_PX;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const short = Math.min(w, h);
  const lw = made.stroke * short;
  // An outline stays inside the box
  const i = lw / 2;
  const [x, y, bw, bh] = [i, i, w - lw, h - lw];
  switch (made.shape) {
    case "rect":
    case "bar":
      roundRect(ctx, x, y, bw, bh, made.radius * short);
      break;
    case "ellipse":
      ctx.beginPath();
      ctx.ellipse(w / 2, h / 2, bw / 2, bh / 2, 0, 0, Math.PI * 2);
      break;
    case "triangle":
      ctx.beginPath();
      ctx.moveTo(w / 2, y);
      ctx.lineTo(x + bw, y + bh);
      ctx.lineTo(x, y + bh);
      ctx.closePath();
      break;
    case "star": {
      const pts = starPoints(w / 2, h / 2 + bh * 0.03, bh / 2, bh / 5);
      ctx.beginPath();
      pts.forEach(([px, py], n) => (n === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      ctx.closePath();
      break;
    }
  }
  if (lw > 0) {
    ctx.lineJoin = "round";
    ctx.lineWidth = lw;
    ctx.strokeStyle = made.color;
    ctx.stroke();
  } else {
    ctx.fillStyle = made.color;
    ctx.fill();
  }
  return canvas;
}

function drawText(made: Extract<MadeLayer, { kind: "text" }>): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  const font = textFont(made);
  let ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  ctx.font = font;
  const box = textBox(made, (l) => ctx!.measureText(l).width);
  canvas.width = box.w;
  canvas.height = box.h;
  // Resizing resets the context state
  ctx = canvas.getContext("2d")!;
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  const lh = TEXT_PX * LINE_HEIGHT;
  box.lines.forEach((line, n) => {
    const cy = box.pad + lh * n + lh / 2;
    if (made.outline > 0) {
      ctx!.lineWidth = made.outline * TEXT_PX * 2;
      ctx!.strokeStyle = made.outlineColor;
      ctx!.strokeText(line, box.w / 2, cy);
    }
    ctx!.fillStyle = made.color;
    ctx!.fillText(line, box.w / 2, cy);
  });
  return canvas;
}

/** The layer's picture, drawn on first use and kept while the layer is unchanged. */
export function madeLayerImage(made: MadeLayer): LoadedImage | null {
  if (typeof document === "undefined") return null;
  if (made.kind === "text") watchFonts(textFont(made), made.text);
  const key = `${fontEpoch}|${JSON.stringify(made)}`;
  let img = cache.get(key);
  if (!img) {
    const canvas = made.kind === "text" ? drawText(made) : drawShape(made);
    img = { source: canvas, width: canvas.width, height: canvas.height };
    if (cache.size >= CACHE_LIMIT) {
      const oldest = cache.keys().next().value;
      if (oldest !== undefined) cache.delete(oldest);
    }
    cache.set(key, img);
  }
  return img;
}
