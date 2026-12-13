import type { ModelLayer } from "@/types/project";
import { SPIN_RANGE, TILT_RANGE } from "@/lib/props/model-data";
import { Fold } from "./fold";
import { FIELD_LABEL, FIELD_ROW, SLIDER_CELL, SLIDER_VALUE } from "./readability-controls";

interface Row {
  key: "spin" | "tilt" | "float";
  label: string;
  range: readonly [number, number];
  step: number;
  /** Value a double click puts back. */
  reset: number;
  show: (v: number) => string;
}

const ROWS: readonly Row[] = [
  { key: "spin", label: "회전", range: SPIN_RANGE, step: 1, reset: 0, show: (v) => `${v}/분` },
  { key: "tilt", label: "기울기", range: TILT_RANGE, step: 1, reset: 0, show: (v) => `${v}°` },
  {
    key: "float",
    label: "떠오름",
    range: [0, 1],
    step: 0.01,
    reset: 0,
    show: (v) => `${Math.round(v * 100)}%`,
  },
];

/** Turn speed, lean and float of a 3D model layer. */
export function ModelFold({ model, onChange }: { model: ModelLayer; onChange: (m: ModelLayer) => void }) {
  return (
    <Fold title="3D 모델" className="space-y-2 border-t border-zinc-800/70 pt-2">
      <div className={FIELD_ROW}>
        {ROWS.map((r) => (
          <Slider
            key={r.key}
            row={r}
            value={model[r.key]}
            onChange={(v) => onChange({ ...model, [r.key]: v })}
          />
        ))}
      </div>
    </Fold>
  );
}

function Slider({ row, value, onChange }: { row: Row; value: number; onChange: (v: number) => void }) {
  return (
    <>
      <span className={FIELD_LABEL}>{row.label}</span>
      <span className={SLIDER_CELL}>
        <input
          type="range"
          min={row.range[0]}
          max={row.range[1]}
          step={row.step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          onDoubleClick={() => onChange(row.reset)}
          aria-label={`3D ${row.label}`}
          className="min-w-0 flex-1 accent-tide-500"
        />
        <span className={SLIDER_VALUE} title={row.key === "spin" ? "1분에 도는 바퀴 수" : undefined}>
          {row.show(value)}
        </span>
      </span>
    </>
  );
}
