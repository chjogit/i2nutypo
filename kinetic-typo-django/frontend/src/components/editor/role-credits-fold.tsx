import type { CreditLayout, RoleCredits } from "@/types/project";
import {
  CREDIT_LAYOUTS,
  CREDIT_SEC_RANGE,
  CREDIT_TEMPLATES,
  templateCredits,
} from "@/lib/credits/role-credits";
import { useProjectStore } from "@/store/project-store";
import { Tip } from "@/components/ui/tip";
import { Fold } from "./fold";
import {
  FIELD_LABEL,
  FIELD_ROW,
  SEGMENTS,
  SLIDER_CELL,
  SLIDER_VALUE,
  segmentClass,
} from "./readability-controls";

const INPUT =
  "h-7 w-full min-w-0 rounded-md border border-zinc-800 bg-zinc-950 px-2 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-tide-500 focus:outline-none";

const WHEN: readonly { id: RoleCredits["at"]; label: string }[] = [
  { id: "start", label: "처음" },
  { id: "end", label: "끝" },
];

/** Credits by role: pick a template, type the names, choose how and when they show. */
export function RoleCreditsFold() {
  const rc = useProjectStore((s) => s.style.roleCredits);
  const setStyle = useProjectStore((s) => s.setStyle);
  const set = (next: RoleCredits | undefined) => setStyle({ roleCredits: next });
  const patch = (p: Partial<RoleCredits>) => rc && set({ ...rc, ...p });

  /** A template keeps the names already typed for roles it also has. */
  const applyTemplate = (id: string) => {
    const t = templateCredits(id, rc?.layout);
    if (!rc) return set(t);
    const typed = new Map(rc.items.map((r) => [r.role, r.name]));
    set({ ...rc, items: t.items.map((r) => ({ ...r, name: typed.get(r.role) ?? "" })) });
  };

  return (
    <Fold
      className="space-y-2 border-t border-zinc-800/70 pt-3"
      title="역할별 크레딧"
      right={
        <Tip>
          노래·믹싱·일러스트처럼 맡은 일과 이름을 줄마다 적으면 영상 처음이나 끝에 보여 줍니다. 이름을 비운
          줄은 그리지 않습니다. &quot;목록&quot;과 &quot;올라감&quot;은 화면 가운데에 곡 제목과 함께,
          &quot;구석&quot;은 왼쪽 아래(하단 자막이 있으면 왼쪽 위)에 작게 나옵니다. 끝에 두면 마지막 가사 뒤에
          나오고, 곡이 그전에 끝나면 끝나기 전에 다 보이도록 당겨집니다. 색과 글꼴은 테마를 따릅니다.
        </Tip>
      }
    >
      <div className="flex flex-wrap gap-1.5">
        {CREDIT_TEMPLATES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => applyTemplate(t.id)}
            title={t.roles.join(" · ")}
            className="rounded-md border border-zinc-700 px-2 py-0.5 text-xs text-zinc-200 hover:border-tide-500"
          >
            {t.label}
          </button>
        ))}
        {rc && (
          <button
            type="button"
            onClick={() => set(undefined)}
            className="ml-auto text-xs text-zinc-500 hover:text-zinc-300"
          >
            지우기
          </button>
        )}
      </div>
      {!rc ? (
        <p className="text-xs text-zinc-500">위에서 틀을 고르면 역할 줄이 생깁니다.</p>
      ) : (
        <>
          <ol className="space-y-1">
            {rc.items.map((row, i) => (
              <li key={i} className="grid grid-cols-[5.5rem_minmax(0,1fr)_1.5rem] items-center gap-1.5">
                <input
                  value={row.role}
                  onChange={(e) =>
                    patch({ items: rc.items.map((r, n) => (n === i ? { ...r, role: e.target.value } : r)) })
                  }
                  placeholder="역할"
                  aria-label={`${i + 1}번 역할`}
                  className={INPUT}
                />
                <input
                  value={row.name}
                  onChange={(e) =>
                    patch({ items: rc.items.map((r, n) => (n === i ? { ...r, name: e.target.value } : r)) })
                  }
                  placeholder="이름"
                  aria-label={`${row.role || `${i + 1}번`} 이름`}
                  className={INPUT}
                />
                <button
                  type="button"
                  onClick={() => patch({ items: rc.items.filter((_, n) => n !== i) })}
                  aria-label={`${row.role || `${i + 1}번`} 줄 지우기`}
                  className="h-7 rounded-md text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
                >
                  ×
                </button>
              </li>
            ))}
          </ol>
          {rc.items.length < 16 && (
            <button
              type="button"
              onClick={() => patch({ items: [...rc.items, { role: "", name: "" }] })}
              className="text-xs text-tide-400 hover:underline"
            >
              + 줄 추가
            </button>
          )}
          <div className={FIELD_ROW}>
            <span className={FIELD_LABEL}>모양</span>
            <div className={`${SEGMENTS} grid-cols-3`} role="radiogroup" aria-label="크레딧 모양">
              {CREDIT_LAYOUTS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  role="radio"
                  aria-checked={rc.layout === l.id}
                  onClick={() => patch({ layout: l.id as CreditLayout })}
                  className={segmentClass(rc.layout === l.id)}
                >
                  {l.label}
                </button>
              ))}
            </div>
            <span className={FIELD_LABEL}>때</span>
            <div className={`${SEGMENTS} grid-cols-2`} role="radiogroup" aria-label="크레딧 나오는 때">
              {WHEN.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  role="radio"
                  aria-checked={rc.at === w.id}
                  onClick={() => patch({ at: w.id })}
                  className={segmentClass(rc.at === w.id)}
                >
                  {w.label}
                </button>
              ))}
            </div>
            <span className={FIELD_LABEL}>길이</span>
            <span className={SLIDER_CELL}>
              <input
                type="range"
                min={CREDIT_SEC_RANGE[0]}
                max={CREDIT_SEC_RANGE[1]}
                step={1}
                value={rc.sec}
                onChange={(e) => patch({ sec: Number(e.target.value) })}
                aria-label="크레딧 보이는 시간"
                className="min-w-0 flex-1 accent-tide-500"
              />
              <span className={SLIDER_VALUE}>{rc.sec}초</span>
            </span>
          </div>
        </>
      )}
    </Fold>
  );
}
