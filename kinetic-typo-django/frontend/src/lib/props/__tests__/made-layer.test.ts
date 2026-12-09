import { describe, expect, it } from "vitest";
import {
  TEXT_PX,
  defaultShape,
  defaultText,
  madeLayerName,
  sanitizeMadeLayer,
  shapeAspect,
  starPoints,
  textBox,
} from "../made-layer";
import type { MadeLayer } from "@/types/project";

type Text = Extract<MadeLayer, { kind: "text" }>;
const text = (patch: Partial<Text> = {}): Text => ({ ...(defaultText() as Text), ...patch });

describe("text and shape layers", () => {
  it("names a layer by what it shows", () => {
    expect(madeLayerName(text({ text: "첫 소절\n둘째 줄" }))).toBe("글자 · 첫 소절");
    expect(madeLayerName(text({ text: "열두 글자를 넘는 아주 긴 제목" }))).toBe(
      "글자 · 열두 글자를 넘는 아주…",
    );
    expect(madeLayerName(text({ text: "  " }))).toBe("글자 · (빈 글자)");
    expect(madeLayerName(defaultShape("star"))).toBe("도형 · 별");
  });

  it("sizes the text picture to its widest line and its line count, with room for the outline", () => {
    const measure = (l: string) => l.length * 100;
    const one = textBox(text({ text: "abc" }), measure);
    const two = textBox(text({ text: "abc\nabcdef" }), measure);
    expect(two.w).toBeGreaterThan(one.w);
    expect(two.w - one.w).toBe(300);
    expect(two.h - one.h).toBeCloseTo(TEXT_PX * 1.2, 0);
    const outlined = textBox(text({ text: "abc", outline: 0.1 }), measure);
    expect(outlined.pad).toBeGreaterThan(one.pad);
    expect(outlined.w).toBeGreaterThan(one.w);
  });

  it("keeps an empty text layer a drawable size", () => {
    const box = textBox(text({ text: "" }), () => 0);
    expect(box.w).toBeGreaterThan(0);
    expect(box.h).toBeGreaterThan(0);
  });

  it("gives each shape its box and the star ten corners inside it", () => {
    expect(shapeAspect("bar")).toBe(5);
    expect(shapeAspect("rect")).toBe(1);
    const pts = starPoints(50, 50, 50, 20);
    expect(pts).toHaveLength(10);
    expect(pts[0][0]).toBeCloseTo(50);
    expect(pts[0][1]).toBeCloseTo(0);
    for (const [x, y] of pts) {
      expect(Math.hypot(x - 50, y - 50)).toBeLessThanOrEqual(50 + 1e-9);
    }
  });

  it("clamps stored layers and drops anything that is not one", () => {
    expect(sanitizeMadeLayer(null)).toBeNull();
    expect(sanitizeMadeLayer({ kind: "video" })).toBeNull();
    const t = sanitizeMadeLayer({
      kind: "text",
      text: "가".repeat(500),
      weight: 500,
      outline: 3,
      color: "red",
    });
    expect(t?.kind).toBe("text");
    if (t?.kind !== "text") return;
    expect(Array.from(t.text)).toHaveLength(200);
    expect(t.weight).toBe(400);
    expect(t.outline).toBe(0.2);
    expect(t.color).toMatch(/^#[0-9a-f]{6}$/i);
    const s = sanitizeMadeLayer({ kind: "shape", shape: "hexagon", stroke: -1, radius: 9 });
    expect(s).toEqual({ kind: "shape", shape: "rect", color: "#567C8D", stroke: 0, radius: 0.5 });
  });
});

describe("font weights", () => {
  it("draws a weight the font lacks at the nearest one it has", async () => {
    const { drawnWeight } = await import("../made-layer");
    expect(drawnWeight("display", 900)).toBe(400);
    expect(drawnWeight("mono", 900)).toBe(700);
    expect(drawnWeight("sans", 900)).toBe(900);
  });
});
