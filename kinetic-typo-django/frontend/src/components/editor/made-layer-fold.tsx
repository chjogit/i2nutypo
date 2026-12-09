import { useEffect, useRef } from "react";
import type { MadeLayer } from "@/types/project";
import {
  FONT_WEIGHTS,
  MADE_FONTS,
  MADE_SHAPES,
  MAX_TEXT_LENGTH,
  drawnWeight,
  madeLayerImage,
} from "@/lib/props/made-layer";
import type { LoadedImage } from "@/lib/render/looks/illustration";
import { Fold } from "./fold";
import {
  FIELD_LABEL,
  FIELD_ROW,
  SEGMENTS,
  SLIDER_CELL,
  SLIDER_VALUE,
  SWATCH,
  segmentClass,
} from "./readability-controls";

type Text = Extract<MadeLayer, { kind: "text" }>;
type Shape = Extract<MadeLayer, { kind: "shape" }>;

const WEIGHTS: ReadonlyArray<readonly [Text["weight"], string]> = [
  [400, "보통"],
  [700, "굵게"],
  [900, "아주 굵게"],
];

const pct = (v: number) => `${Math.round(v * 100)}%`;

/** A small square picture of a made layer, for the layer list. */
export function MadeThumb({ made }: { made: MadeLayer }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const img: LoadedImage | null = madeLayerImage(made);
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !img || img.width <= 0 || img.height <= 0) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k = Math.min(canvas.width / img.width, canvas.height / img.height);
    const w = img.width * k;
    const h = img.height * k;
    ctx.drawImage(img.source, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
  }, [made]);
  return (
    <canvas
      ref={ref}
      width={56}
      height={56}
      aria-hidden
      className="h-7 w-7 rounded border border-zinc-800 bg-zinc-900"
    />
  );
}

function Slider({
  label,
  value,
  max,
  onChange,
}: {
  label: string;
  value: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <>
      <span className={FIELD_LABEL}>{label}</span>
      <span className={SLIDER_CELL}>
        <input
          type="range"
          min={0}
          max={max}
          step={0.01}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          onDoubleClick={() => onChange(0)}
          aria-label={label}
          className="min-w-0 flex-1 accent-tide-500"
        />
        <span className={SLIDER_VALUE}>{pct(value)}</span>
      </span>
    </>
  );
}

/** Look of a text or shape layer: its words or shape, type, colors and outline. */
export function MadeLayerFold({ made, onChange }: { made: MadeLayer; onChange: (made: MadeLayer) => void }) {
  if (made.kind === "text") {
    const set = (patch: Partial<Text>) => onChange({ ...made, ...patch });
    return (
      <Fold title="글자" className="space-y-2 border-t border-zinc-800/70 pt-2">
        <textarea
          value={made.text}
          maxLength={MAX_TEXT_LENGTH}
          rows={2}
          onChange={(e) => set({ text: e.target.value })}
          aria-label="글자 내용"
          placeholder="화면에 넣을 글자 (Enter로 줄바꿈)"
          className="block w-full resize-y rounded-md border border-zinc-800 bg-zinc-950 px-2 py-1.5 text-sm text-zinc-100 placeholder:text-zinc-500"
        />
        <div className={FIELD_ROW}>
          <span className={FIELD_LABEL}>글꼴</span>
          <div role="radiogroup" aria-label="글꼴" className={`${SEGMENTS} grid-cols-3`}>
            {MADE_FONTS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={made.font === id}
                onClick={() => set({ font: id })}
                className={segmentClass(made.font === id)}
              >
                {label}
              </button>
            ))}
          </div>
          <span className={FIELD_LABEL}>굵기</span>
          <div role="radiogroup" aria-label="굵기" className={`${SEGMENTS} grid-cols-3`}>
            {WEIGHTS.filter(([w]) => FONT_WEIGHTS[made.font].includes(w)).map(([w, label]) => (
              <button
                key={w}
                type="button"
                role="radio"
                aria-checked={drawnWeight(made.font, made.weight) === w}
                onClick={() => set({ weight: w })}
                className={segmentClass(drawnWeight(made.font, made.weight) === w)}
              >
                {label}
              </button>
            ))}
          </div>
          <span className={FIELD_LABEL}>색</span>
          <span className="grid grid-cols-2 gap-2">
            <input
              type="color"
              value={made.color}
              onChange={(e) => set({ color: e.target.value })}
              aria-label="글자 색"
              className={SWATCH}
            />
            <input
              type="color"
              value={made.outlineColor}
              onChange={(e) => set({ outlineColor: e.target.value })}
              aria-label="테두리 색"
              title="테두리 색"
              className={SWATCH}
            />
          </span>
          <Slider label="테두리" value={made.outline} max={0.2} onChange={(outline) => set({ outline })} />
        </div>
      </Fold>
    );
  }
  const set = (patch: Partial<Shape>) => onChange({ ...made, ...patch });
  const rounded = made.shape === "rect" || made.shape === "bar";
  return (
    <Fold title="도형" className="space-y-2 border-t border-zinc-800/70 pt-2">
      <div className={FIELD_ROW}>
        <span className={FIELD_LABEL}>모양</span>
        <div role="radiogroup" aria-label="도형 모양" className={`${SEGMENTS} grid-cols-5`}>
          {MADE_SHAPES.map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={made.shape === id}
              onClick={() => set({ shape: id })}
              className={segmentClass(made.shape === id)}
            >
              {label}
            </button>
          ))}
        </div>
        <span className={FIELD_LABEL}>색</span>
        <input
          type="color"
          value={made.color}
          onChange={(e) => set({ color: e.target.value })}
          aria-label="도형 색"
          className={SWATCH}
        />
        <Slider label="선 굵기" value={made.stroke} max={0.3} onChange={(stroke) => set({ stroke })} />
        {rounded && (
          <Slider label="둥글게" value={made.radius} max={0.5} onChange={(radius) => set({ radius })} />
        )}
      </div>
    </Fold>
  );
}
