import type { PuppetLayer, PuppetRole } from "@/types/project";
import { PUPPET_ROLES } from "@/lib/props/puppet-data";
import { Tip } from "@/components/ui/tip";
import { Fold } from "./fold";
import { FIELD_LABEL, FIELD_ROW_WIDE, SLIDER_CELL, SLIDER_VALUE } from "./readability-controls";

type Amount = "nod" | "blink" | "talk" | "sway";

const ROWS: readonly { key: Amount; label: string; reset: number; tip: string }[] = [
  {
    key: "nod",
    label: "고개 까딱",
    reset: 0.5,
    tip: "비트에 맞춰 고개를 까딱이고, 숨 쉬듯 몸이 살짝 커졌다 작아집니다.",
  },
  { key: "blink", label: "눈 깜빡임", reset: 0.5, tip: "높을수록 자주 깜빡입니다. 0이면 깜빡이지 않습니다." },
  {
    key: "talk",
    label: "입 벙긋",
    reset: 0.7,
    tip: "가사 단어를 부르는 동안 글자 수만큼 입이 열렸다 닫힙니다.",
  },
  { key: "sway", label: "머리카락", reset: 0.4, tip: "머리카락 레이어가 바람에 날리듯 흔들립니다." },
];

/** How a layered (PSD) illustration moves, and which layer is which part. */
export function PuppetFold({
  puppet,
  onChange,
}: {
  puppet: PuppetLayer;
  onChange: (p: PuppetLayer) => void;
}) {
  const setRole = (i: number, role: PuppetRole) =>
    onChange({ ...puppet, parts: puppet.parts.map((p, n) => (n === i ? { ...p, role } : p)) });
  const roles = new Set(puppet.parts.map((p) => p.role));
  return (
    <Fold title="파츠 애니메이션" className="space-y-2 border-t border-zinc-800/70 pt-2">
      <div className={FIELD_ROW_WIDE}>
        {ROWS.map((r) => (
          <Row
            key={r.key}
            row={r}
            value={puppet[r.key]}
            onChange={(v) => onChange({ ...puppet, [r.key]: v })}
          />
        ))}
      </div>
      {!roles.has("eyesClosed") && puppet.blink > 0 && (
        <p className="text-xs text-zinc-500">감은 눈 레이어가 없어 뜬 눈을 위아래로 눌러 깜빡입니다.</p>
      )}
      <Fold title={`레이어 ${puppet.parts.length}개 · 역할`} className="space-y-1">
        <p className="flex items-center gap-1.5 text-xs text-zinc-400">
          레이어 이름으로 역할을 짐작했습니다
          <Tip>
            이름에 눈·eye·目, 입·mouth·口, 머리카락·앞머리·hair·髪, 얼굴·머리·head·顔이 들어가면 그 역할로
            정합니다. "눈 감음", "입 벌림"처럼 감은 눈·벌린 입 레이어를 따로 두면 그 그림으로 바뀌고, 없으면
            뜬 눈·다문 입을 늘이고 줄여 움직입니다. 머리 역할(눈·입·머리카락 포함)은 얼굴 아래쪽을 축으로 함께
            기울고, 머리카락은 저마다 윗부분을 축으로 흔들립니다. 파일에서 숨긴 레이어는 감은 눈·벌린 입이
            아니면 그리지 않습니다.
          </Tip>
        </p>
        <ol className="max-h-56 space-y-1 overflow-y-auto pr-1">
          {puppet.parts
            .map((p, i) => ({ p, i }))
            .reverse()
            .map(({ p, i }) => (
              <li key={i} className="grid grid-cols-[minmax(0,1fr)_7.5rem] items-center gap-2 text-xs">
                <span className="truncate text-zinc-300" title={p.name}>
                  {p.name}
                </span>
                <select
                  value={p.role}
                  onChange={(e) => setRole(i, e.target.value as PuppetRole)}
                  aria-label={`${p.name} 역할`}
                  className="h-7 rounded-md border border-zinc-800 bg-zinc-900 px-1 text-zinc-200"
                >
                  {PUPPET_ROLES.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </li>
            ))}
        </ol>
      </Fold>
    </Fold>
  );
}

function Row({
  row,
  value,
  onChange,
}: {
  row: (typeof ROWS)[number];
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <>
      <span className={FIELD_LABEL} title={row.tip}>
        {row.label}
      </span>
      <span className={SLIDER_CELL}>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          onDoubleClick={() => onChange(row.reset)}
          aria-label={row.label}
          className="min-w-0 flex-1 accent-tide-500"
        />
        <span className={SLIDER_VALUE}>{Math.round(value * 100)}%</span>
      </span>
    </>
  );
}
